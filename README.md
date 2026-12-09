# Pump.fun 6H Paper Sprint — Solo Completion Rider

[![make.fun](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![make.fun rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/myfufufafa/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![make.fun reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/myfufufafa/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)

Deterministic paper-trading bot for the [Pump.fun 6H Paper Sprint: Free Entry, Top 10 Paid](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
(`u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e`, harness `pumpfun-replay/v2`,
ranked by `net_pnl`, 10 SOL paper capital, top 10 share $2.00 USDC).

## Strategy (K1 winner: "solo completion rider")

A graduating pump.fun coin pays ~14.7x from its creation price — but only 7 of
35 completes in the dev window are catchable (the rest graduate in 0–1 slots),
and the best entry filter tops out at 6.2% precision. So entry filtering alone
cannot win. This bot inverts the problem:

1. **One position at a time** — five concurrent mid-size positions drain the
   cash, and a sell that cannot pay its 105,000-lamport tx fee is rejected, so
   the position clogs its slot and bleeds to zero (measured: the same pyramid
   at five concurrent positions = −9.89 SOL, drawdown 0.99). One position plus
   a 0.30 SOL cash reserve that is never deployed keeps every exit payable.
2. **Sample broadly, cheaply** — 0.02 SOL probes on any young coin (age ≥ 10
   slots) with buy flow from ≥ 3 distinct wallets. 176 coins traded on the dev
   window.
3. **Pyramid big only into proven runners** — adds scaled to 1% of real SOL
   reserve each time it doubles while the position is up ≥ 20%, up to 2 SOL
   per coin. One caught graduate covers ~200 dead tries.
4. **Ride growers to completion** — max hold 3000 slots, stop −50% (unproven) /
   −40% once real SOL has grown 3× past entry, trailing stop −40% armed at
   +100%.

Pure function of the replay batches: no clock, no randomness, no I/O, no network.
The two graded executions agree byte for byte.

## Measured results (kit dev window, 24h 2–3 Nov 2026)

| | net PnL | worst fail key | drawdown | fills | coins | trips |
|---|---|---|---|---|---|---|
| **This bot** | **+2.273 SOL** (mean, 4 fail keys) | +1.938 | 0.093 | 526 | 176 | 247 |

Top trips +1.99 / +0.86 / +0.83 / +0.51 SOL; net-ex-best-trip +0.287 SOL.
House pilots on the same window: momentum −9.39, reversion −4.02, sniper
−0.49 SOL. Honest limit: the parameter region is steep — neighbours at
(addRqMult 2.2 / maxHold 3600 / stopLoss 0.4) fall to −0.4…−1.2 SOL — and the
final 6h window is fresh data, so this dev score is a signal, not a promise.
See `CANDIDATES.md` for the full 11-mode duel and the parameter sweeps, and
`BRIEF.md` for the board benchmark.

## Files

- `main.ts` — entrypoint wired to the harness shim (`vendor/makefun-bot.ts`,
  the kit SDK, copied per the SDK's own header).
- `strategy.ts` — the solo completion rider (single mode, fresh implementation).
- `BRIEF.md` — board research, benchmark, gap analysis, QC rubric.
- `CANDIDATES.md` — K1 duel table, elimination reasons, forensic findings, sweeps.
- `LICENSE` — MIT.

## Verify locally

```sh
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot <repo> --driver process
```

## License

MIT — see `LICENSE`.
