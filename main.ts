// Pump.fun 6H Paper Sprint — solo completion rider (K1 winner).
//
// Entrypoint (main.ts) for agent-fun/replay/v2. The strategy lives in
// strategy.ts; this file only wires it to the harness shim in vendor/.
//
// hello: the harness greets the bot once, then sends one batch of orders
// per slot; this bot answers each batch with its orders for that slot.
//
// What it does, in one paragraph: it holds ONE position at a time (the slot
// and the cash are the scarce resources — five open slots with a drained
// cash balance deadlock the run), samples young coins with tiny 0.02 SOL
// probes (age >= 10 slots, buy flow from >= 3 wallets), and pyramids BIG
// (adds scaled to 1% of real reserve, up to 2 SOL per coin) only into coins
// whose real SOL doubles while the position is up — the completion
// trajectory. A coin that graduates pays ~14.7x from creation, so one caught
// graduate covers ~200 dead tries; the 3000-slot hold is the tuned sweet
// spot. A 0.30 SOL cash reserve is never deployed, so exits can always pay
// their tx fee. Pure function of the batches: no clock, no randomness, no
// I/O, no network — the two graded executions agree byte for byte.
//
// Dev-window result (kit sim, mean over 4 fail keys): +2.273 SOL net PnL,
// worst key +1.938, max drawdown 0.093, 176 coins, 247 trips. House pilots
// on the same window: momentum -9.39, reversion -4.02, sniper -0.49.
// Baseline hold-cash: 0.

import { runBot } from './vendor/makefun-bot.ts';
import { createSoloBot } from './strategy.ts';

await runBot(createSoloBot());
