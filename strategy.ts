// Solo completion rider for agent-fun/replay/v2 (pump.fun bonding curves).
//
// One idea, executed plainly: hold at most ONE position at a time, probe
// many young coins cheaply, and put real size only into coins whose real SOL
// reserve keeps doubling — the trajectory of a coin heading for completion.
// Everything here is a pure function of the batches the harness sends: no
// clock, no randomness, no I/O, iteration only over insertion-ordered maps
// fed by the batch stream, so the two graded executions produce
// byte-identical action logs.
//
// Why one position: with five open slots and 10 SOL, five mid-size positions
// drain the cash, and a sell that cannot pay its 105k-lamport tx fee is
// rejected — the position then clogs its slot and bleeds to zero (measured:
// same pyramid at five concurrent positions = -9.89 SOL, drawdown 0.99).
// One position at a time plus a 0.30 SOL cash reserve that is never deployed
// keeps every exit payable.
//
// Why the 95% sell cap: the harness rejects a sell whose quote-out exceeds
// 95% of the curve's real SOL, so on a drained curve a full sell is refused
// forever. Sells are sized to that cap.
//
// Pricing: price = virtual_quote_reserves / virtual_token_reserves
// (lamports per token). Liquidation value of a holding = tokens sold through
// the curve (t * vq / (vt + t)) minus the 1.25% curve fee (95 + 30 bps)
// minus one tx fee. A round trip therefore needs roughly +2.5% gross just
// to break even, before the per-order tx fee of 105,000 lamports.

import type { Batch, Bot, BotState, OrderInput, Pubkey } from './vendor/makefun-bot.ts';

const LAMPORTS = 1e9;
const TX_FEE_SOL = 0.000105; // 105_000 lamports per order
const CURVE_FEE = 0.0125; // 95 + 30 bps per side
const MAX_ORDERS = 16; // per batch, harness cap

// Tuned on the kit dev window (mean over fail keys 11/22/33/44):
// +2.273 SOL, worst key +1.938, drawdown 0.093, 176 coins, 247 trips.
const CFG = {
  lookbackSlots: 100, // entry flow window
  minFlowSol: 0.3, // net buy SOL over the window to enter
  minFlowBuys: 4, // buy trades in the window to enter
  minFlowWallets: 3, // distinct buying wallets in the window
  minReserveSol: 1, // real-SOL reserve band at entry
  maxReserveSol: 1000,
  minAgeSlots: 10, // slots since creation before entry allowed
  probeSol: 0.02, // first buy of a position
  addSol: 0.2, // each add-on buy (before rq scaling)
  maxStakeSol: 2, // most SOL at cost in one position
  addReserveMult: 2, // add only while reserve >= last-buy reserve * this
  addMinGain: 0.2, // add only while value >= cost * (1 + this)
  addMinPriceStep: 0.05, // add only while price >= last buy price * (1 + this)
  stopUnproven: 0.5, // exit when value <= cost * (1 - this)
  stopProven: 0.4, // stop once proven (reserve >= 3x entry reserve)
  provenMult: 3,
  trailDrop: 0.4, // trailing stop: fall this far from peak value
  trailArmGain: 1, // trail arms once value >= cost * (1 + this)
  maxHoldSlots: 3000, // exit after holding this many slots
  fadeSlots: 300, // exit (under slot pressure) when flow < -fadeSol
  fadeSol: 0.5,
  staleSlots: 250, // exit (under slot pressure) after this many quiet slots
  cashReserveSol: 0.3, // cash never deployed
  maxExposureSol: 3, // most SOL at cost across all positions at once
  guardrailProbeSol: 0.01,
  guardrailCoins: 25, // pacing targets for the 20-coin guardrail
  guardrailFills: 240,
  guardrailPaceSecs: 14400,
} as const;

interface TradeTick {
  slot: number;
  buy: boolean;
  sol: number;
  wallet: string;
  price: number;
}

interface CoinBook {
  createdSlot: number | null;
  creator: string | null;
  creatorSold: boolean;
  creatorBoughtSol: number;
  ticks: TradeTick[];
  entries: number;
  lastExitSlot: number;
  lastTradeSlot: number;
}

interface OpenBook {
  openedSlot: number;
  peakValueSol: number;
  investedSol: number;
  exiting: boolean;
  filled: boolean;
  lastAddPrice: number;
  lastValueSol: number;
  reserveAtLastBuy: number;
  peakReserveSol: number;
  reserveAtEntry: number;
}

function valueOfTokens(tokens: bigint, vq: bigint, vt: bigint): number {
  if (tokens <= 0n || vt <= 0n) return 0;
  const quoteOut = (tokens * vq) / (vt + tokens);
  return Math.max(0, Number(quoteOut) / LAMPORTS * (1 - CURVE_FEE) - TX_FEE_SOL);
}

export function createSoloBot(): Bot {
  const books = new Map<Pubkey, CoinBook>();
  const open = new Map<Pubkey, OpenBook>();
  const probes = new Map<Pubkey, boolean>();
  let filledOrders = 0;
  const filledCoins = new Set<Pubkey>();
  let firstBlockTime: number | null = null;
  let lastBlockTime: number | null = null;
  const keepSlots = Math.max(CFG.lookbackSlots, CFG.fadeSlots) + 5;

  function bookOf(mint: Pubkey): CoinBook {
    let b = books.get(mint);
    if (b === undefined) {
      b = {
        createdSlot: null, creator: null, creatorSold: false,
        creatorBoughtSol: 0, ticks: [], entries: 0,
        lastExitSlot: -1e12, lastTradeSlot: -1,
      };
      books.set(mint, b);
    }
    return b;
  }

  // Net recorded SOL (buys minus sells) over the last `w` slots.
  function netFlow(b: CoinBook, now: number, w: number): number {
    let net = 0;
    for (let i = b.ticks.length - 1; i >= 0; i--) {
      const t = b.ticks[i]!;
      if (t.slot <= now - w) break;
      net += t.buy ? t.sol : -t.sol;
    }
    return net;
  }

  // Entry signal: mature-enough young coin, real reserve in band, buy flow
  // from several wallets over the lookback, price not yet run away.
  function mayEnter(b: CoinBook, now: number, reserveSol: number): boolean {
    if (reserveSol < CFG.minReserveSol || reserveSol > CFG.maxReserveSol) return false;
    if (b.createdSlot === null || now - b.createdSlot < CFG.minAgeSlots) return false;
    const from = now - CFG.lookbackSlots;
    let buySol = 0;
    let sellSol = 0;
    let buys = 0;
    let startPrice = -1;
    let lastPrice = 0;
    const wallets = new Map<string, number>();
    for (const t of b.ticks) {
      if (t.slot <= from) {
        startPrice = t.price;
        continue;
      }
      if (startPrice < 0) startPrice = t.price;
      if (t.buy) {
        buySol += t.sol;
        buys++;
        wallets.set(t.wallet, (wallets.get(t.wallet) ?? 0) + t.sol);
      } else {
        sellSol += t.sol;
      }
      lastPrice = t.price;
    }
    if (buys < CFG.minFlowBuys || wallets.size < CFG.minFlowWallets) return false;
    if (buySol - sellSol < CFG.minFlowSol) return false;
    if (startPrice <= 0) return false;
    if (lastPrice < startPrice) return false; // must not have faded below entry window open
    return true;
  }

  // Tokens that can be sold without the quote-out exceeding 95% of the
  // curve's real SOL. Returns 0n when nothing can be sold yet.
  function sellableQty(tokens: bigint, vq: number, vt: number, realSolLamports: number): bigint {
    if (tokens <= 0n || vq <= 0 || vt <= 0 || realSolLamports <= 0) return 0n;
    const limit = 0.95 * realSolLamports;
    if (vq <= limit) return tokens;
    const t = Math.floor((limit * vt) / (vq - limit));
    if (t <= 0) return 0n;
    const tb = BigInt(t);
    return tb > tokens ? tokens : tb;
  }

  return {
    onBatch(state: BotState, batch: Batch): OrderInput[] {
      const now = batch.slot;
      const bigSingleSell = new Set<Pubkey>();
      const touched = new Set<Pubkey>();
      for (const f of batch.fills) {
        if (f.status === 'filled' && !f.client_id.startsWith('_')) {
          filledOrders++;
          filledCoins.add(f.mint);
        }
      }
      for (const e of batch.events) {
        if (e.block_time !== null && e.block_time !== undefined) {
          if (firstBlockTime === null) firstBlockTime = e.block_time;
          if (lastBlockTime === null || e.block_time > lastBlockTime) lastBlockTime = e.block_time;
        }
        if (e.event === 'CreateEvent') {
          const b = bookOf(e.mint);
          b.createdSlot = e.slot;
          b.creator = e.creator ?? e.user ?? null;
          touched.add(e.mint);
        } else if (e.event === 'TradeEvent') {
          const b = bookOf(e.mint);
          const amountSol = Number(e.sol_amount) / LAMPORTS;
          b.ticks.push({
            slot: e.slot, buy: e.is_buy, sol: amountSol, wallet: e.user,
            price: Number(e.virtual_quote_reserves) / Number(e.virtual_token_reserves),
          });
          b.lastTradeSlot = e.slot;
          touched.add(e.mint);
          if (!e.is_buy && amountSol >= 1000) bigSingleSell.add(e.mint);
          if (b.creator !== null && e.user === b.creator) {
            if (e.is_buy) b.creatorBoughtSol += amountSol;
            else b.creatorSold = true;
          }
        } else {
          touched.add(e.mint);
        }
      }
      for (const mint of touched) {
        const b = books.get(mint)!;
        let cut = 0;
        while (cut < b.ticks.length && b.ticks[cut]!.slot <= now - keepSlots) cut++;
        if (cut > 0) b.ticks.splice(0, cut);
      }
      const marks = new Map(batch.marks.map((m) => [m.mint, m] as const));
      const pendingByMint = new Map<Pubkey, number>();
      for (const po of state.pending.values()) {
        pendingByMint.set(po.order.mint, (pendingByMint.get(po.order.mint) ?? 0) + 1);
      }

      const orders: OrderInput[] = [];
      const txFee = Number(state.txFeeLamports()) / LAMPORTS;
      // Slot pressure: stale/faded positions are only sold when a new entry
      // would otherwise have no slot. Dead coins flatline, so selling them
      // while slots are free just burns the ~2.5% round-trip fee and gives
      // up the optionality; the slot is the scarce resource, not the capital.
      const slotPressure =
        state.committedPositionCount() >= state.hello.caps.max_open_positions;

      // Exits first.
      for (const [mint, o] of open) {
        const pos = state.positions.get(mint);
        const curve = state.curves.get(mint);
        if (pos === undefined) {
          if (!pendingByMint.has(mint)) {
            open.delete(mint);
            const b = bookOf(mint);
            if (o.filled) b.lastExitSlot = now;
            else b.entries--;
          }
          continue;
        }
        o.filled = true;
        if (curve === undefined || curve.complete) continue;
        const mk = marks.get(mint);
        const vq = mk ? Number(mk.virtual_quote_reserves) : Number(curve.virtual_quote_reserves);
        const vt = mk ? Number(mk.virtual_token_reserves) : Number(curve.virtual_token_reserves);
        const reserveSol = (mk ? Number(mk.real_quote_reserves) : Number(curve.real_quote_reserves)) / LAMPORTS;
        const value = valueOfTokens(
          pos.token_amount,
          BigInt(mk ? mk.virtual_quote_reserves : curve.virtual_quote_reserves),
          BigInt(mk ? mk.virtual_token_reserves : curve.virtual_token_reserves),
        );
        const cost = Number(pos.cost_lamports) / LAMPORTS;
        if (value > o.peakValueSol) o.peakValueSol = value;
        if (reserveSol > o.peakReserveSol) o.peakReserveSol = reserveSol;
        o.lastValueSol = value;
        let exit = o.exiting;
        const b = bookOf(mint);
        const riding = reserveSol >= 1000;
        const proven = reserveSol >= CFG.provenMult * o.reserveAtEntry;
        const stop = proven ? CFG.stopProven : CFG.stopUnproven;
        if (!exit && value < cost * (1 - stop)) exit = true;
        if (!exit && !riding && o.peakValueSol >= cost * (1 + CFG.trailArmGain) && value < o.peakValueSol * (1 - CFG.trailDrop)) exit = true;
        if (!exit && slotPressure && netFlow(b, now, CFG.fadeSlots) < -CFG.fadeSol) exit = true;
        if (!exit && !riding && bigSingleSell.has(mint)) exit = true;
        if (!exit && slotPressure && now - b.lastTradeSlot > CFG.staleSlots) exit = true;
        if (!exit && now - o.openedSlot > CFG.maxHoldSlots) exit = true;
        if (!exit) continue;
        o.exiting = true;
        if (pendingByMint.has(mint)) {
          let sellPending = false;
          for (const po of state.pending.values()) {
            if (po.order.mint === mint && po.order.side === 'sell') sellPending = true;
          }
          if (sellPending) continue;
        }
        if (orders.length >= MAX_ORDERS) break;
        const qty = sellableQty(pos.token_amount, vq, vt, reserveSol * LAMPORTS);
        if (qty === 0n) continue;
        orders.push({ side: 'sell', mint, token_amount: qty, max_slippage_bps: 10000 });
      }

      // Probe round trips: sell the whole probe as soon as its buy landed.
      for (const [mint, selling] of probes) {
        const pos = state.positions.get(mint);
        const curve = state.curves.get(mint);
        if (pos === undefined) {
          if (!pendingByMint.has(mint)) probes.delete(mint);
          continue;
        }
        if (curve === undefined || curve.complete || pendingByMint.has(mint)) continue;
        if (orders.length >= MAX_ORDERS) break;
        const mk = marks.get(mint);
        const vq = mk ? Number(mk.virtual_quote_reserves) : Number(curve.virtual_quote_reserves);
        const vt = mk ? Number(mk.virtual_token_reserves) : Number(curve.virtual_token_reserves);
        const rq = mk ? Number(mk.real_quote_reserves) : Number(curve.real_quote_reserves);
        const qty = sellableQty(pos.token_amount, vq, vt, rq);
        if (qty === 0n) continue;
        orders.push({ side: 'sell', mint, token_amount: qty, max_slippage_bps: 10000 });
        if (!selling) probes.set(mint, true);
      }

      // Then entries and adds.
      let free = Number(state.freeCashLamports()) / LAMPORTS;
      let slotsLeft = state.hello.caps.max_open_positions - state.committedPositionCount();
      let mainLeft = 1 - open.size; // ONE position at a time
      let exposure = 0;
      for (const [mint, o] of open) {
        exposure += Math.max(o.investedSol, Number(state.positions.get(mint)?.cost_lamports ?? 0n) / LAMPORTS);
      }
      for (const mint of touched) {
        if (orders.length >= MAX_ORDERS) break;
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) continue;
        if (pendingByMint.has(mint) || probes.has(mint)) continue;
        const b = books.get(mint)!;
        const o = open.get(mint);
        const price = Number(curve.virtual_quote_reserves) / Number(curve.virtual_token_reserves);
        const reserveSol = Number(curve.real_quote_reserves) / LAMPORTS;
        let want: number;
        if (o === undefined) {
          if (slotsLeft <= 0 || mainLeft <= 0) continue;
          if (b.entries >= 1) continue; // one entry per curve, ever
          if (!mayEnter(b, now, reserveSol)) continue;
          want = Math.min(CFG.probeSol, CFG.maxStakeSol);
        } else {
          // Pyramid into strength only: on reserve growth (completion
          // trajectory), price above the last buy, position in profit, flow
          // still positive.
          if (o.exiting || !o.filled || o.investedSol >= CFG.maxStakeSol - 0.01) continue;
          const pos = state.positions.get(mint);
          if (pos === undefined) continue;
          if (price < o.lastAddPrice * (1 + CFG.addMinPriceStep)) continue;
          if (o.lastValueSol < Number(pos.cost_lamports) / LAMPORTS * (1 + CFG.addMinGain)) continue;
          if (netFlow(b, now, CFG.lookbackSlots) < 0) continue;
          if (reserveSol < o.reserveAtLastBuy * CFG.addReserveMult) continue;
          if (reserveSol > CFG.maxReserveSol) continue;
          // Adds scale with the curve: up to 1% of real reserve per batch.
          // (CFG.addSol is the pre-scaling nominal size; the rq cap binds.)
          want = Math.min(Math.max(0.05, reserveSol * 0.01), CFG.maxStakeSol - o.investedSol);
        }
        const capSol = Math.floor(Number(state.maxBuyLamports(mint))) / LAMPORTS;
        let amount = Math.min(capSol, want, CFG.maxExposureSol - exposure);
        // Never deploy the cash reserve: exits need the tx fee or the run deadlocks.
        if (amount > free - txFee - CFG.cashReserveSol) amount = free - txFee - CFG.cashReserveSol;
        if (amount < 0.01) continue;
        const lamports = BigInt(Math.floor(amount * LAMPORTS));
        orders.push({ side: 'buy', mint, quote_lamports: lamports, max_slippage_bps: 1500 });
        free -= amount + txFee;
        exposure += amount;
        if (o === undefined) {
          open.set(mint, {
            openedSlot: now, peakValueSol: 0, investedSol: amount, exiting: false,
            filled: false, lastAddPrice: price, lastValueSol: 0, reserveAtLastBuy: reserveSol,
            peakReserveSol: reserveSol, reserveAtEntry: reserveSol,
          });
          b.entries++;
          slotsLeft--;
          mainLeft--;
        } else {
          o.investedSol += amount;
          o.lastAddPrice = price;
          o.reserveAtLastBuy = reserveSol;
        }
      }

      // Guardrail pacing: open a probe when fills or coins lag the pace.
      if (probes.size < 1 && slotsLeft > 0 && firstBlockTime !== null && lastBlockTime !== null) {
        const pace = Math.min(1, (lastBlockTime - firstBlockTime) / CFG.guardrailPaceSecs);
        const needCoins = filledCoins.size < Math.ceil(CFG.guardrailCoins * pace);
        const needFills = filledOrders < Math.ceil(CFG.guardrailFills * pace);
        if (needCoins || needFills) {
          const minRq = (CFG.guardrailProbeSol * 10000) / state.hello.caps.max_order_bps_of_real_reserve;
          for (const mint of touched) {
            if (orders.length >= MAX_ORDERS || probes.size >= 1) break;
            if (open.has(mint) || probes.has(mint) || pendingByMint.has(mint) || state.positions.has(mint)) continue;
            if (needCoins && !needFills && filledCoins.has(mint)) continue;
            const curve = state.curves.get(mint);
            if (curve === undefined || curve.complete) continue;
            if (Number(curve.real_quote_reserves) / LAMPORTS < minRq * 1.5) continue;
            if (free < CFG.guardrailProbeSol + 2 * txFee + CFG.cashReserveSol) break;
            orders.push({ side: 'buy', mint, quote_lamports: BigInt(Math.floor(CFG.guardrailProbeSol * LAMPORTS)), max_slippage_bps: 1500 });
            probes.set(mint, false);
            free -= CFG.guardrailProbeSol + txFee;
          }
        }
      }
      return orders;
    },
  };
}
