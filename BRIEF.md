# BRIEF — Pump.fun 6H Paper Sprint: Free Entry, Top 10 Paid

## A. Bounty

- Slug: `u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e`
- Judul: Pump.fun 6H Paper Sprint: Free Entry, Top 10 Paid
- Hadiah total: $2.00 USDC (rank 1 $0,62 … rank 10 $0,07), 10 paid places
- Entries close (WIB): 10 Des 2026 07:50 WIB (2026-12-10T00:50:00Z)
- Final window: 00:50–06:50Z 10 Des 2026 (6 jam data segar); hasil due 24 Des 2026
- Gate RULES.txt: harness `pumpfun-replay/v2` (`agent-fun/replay/v2`), ranked by
  `net_pnl` (lamports, higher better). Capital 10 SOL. Caps: max 5 open
  positions, max order 1% of real reserve per mint per batch (100 bps), max 16
  orders/batch, no shorts, no leverage, latency 2 slots. Fees: curve 95 + 30 =
  125 bps per side, tx fee 5.000 + 100.000 = 105.000 lamports per order,
  failed-tx draw 2% (200 bps). Guardrails: round trip ≥0.01 SOL on ≥20
  distinct mints, max drawdown ≤50%. Prize only if net_pnl > 0 SOL (beat
  hold-cash). Entry executed twice; the two action logs must match byte for
  byte (deterministic, stdlib only, no network, no clock, no unseeded random).
  Entrypoint root: `main.ts` (Node 22) or `main.py`. Deliverables: REPO-BASED
  (repo_url + 40-char commit_sha) + transcript bundle. Entry fee $0.00
  (verified via API: entry_fee null, 0 payer). Transcripts required
  (thinking_reproduces ≥30%, thinking_revised ≥2 file writes, terms
  hello/batch/orders/slot).
- STRICT? (jumlah "STRICT" di RULES.txt): 0 — RULES.txt tidak memakai kata STRICT;
  requirements JSON juga tidak memuat `strict_transcripts` (dicek 9 Des 16:15
  WIB). `makefun record` tidak diwajibkan untuk papan ini; sesi build ini
  tetap terekam sebagai session log harness (bundle dibuat main chat nanti).
- Jenis: code (trading bot, deterministik, replay harness)
- Link requirements: `GET /api/competitions/<slug>/requirements`
  (deliverables: repo_url + commit_sha + transcript bundle; license OSI; repo
  created after open). Kit: `GET /c/<slug>/kit` (tarball; route
  `/api/c/<slug>/kit` 404 — route benar tanpa prefix `/api`).
- Kit init anchor: `makefun anchor ce1bafcf75503bf23d8fed82d532e1641506ac03 round 34668095`
  (init 9 Des 16:1x WIB, wallet Fb1C6vnJnmfA8UPjyecDw1rummeMGcBGwCEJkNg5d8b1).

## B. Benchmark — papan ini (dev phase, skor live, diambil 9 Des 2026 ~16:06–16:20 WIB)

Dev dataset kit: 24 jam (2–3 Nov 2026), 1222 coins (1/16 sample), 126.801
trades, 35 completes (27 graduasi instan 0–1 slot, tidak bisa ditangkap; 7
catchable, hidup 345–2205 slot). Final phase: 6 jam data segar mulai 10 Des
00:50 UTC — koin final BELUM ADA saat entries close, jadi skor dev adalah
sinyal, bukan jaminan; strategi harus generalisasi (robust, tidak nempel 1–2
koin). Dataset kit ini IDENTIK dengan kit kakak ac241ad8 (dataset_sha256
b661ceee… sama); harness sim engine IDENTIK (diff harness-src: hanya komentar
judge-router + kontrak non-replay yang berubah).

Fresh leaderboard DEV (45 submissions, 33 passed + 12 verifying, 9 Des ~16:20 WIB):

| Rank | Handle | Skor dev (SOL) | Judul / pola |
|---|---|---|---|
| 1 | oshien6 | +18.353 | Burst-Momentum Paper Trader |
| 2 | christina-abravora | +7.775 | Surge Scout CPPI Paper Bot |
| 3 | idnox | +2.496 | Runner Hunter v2 |
| 4 | museng-gue-pintar-banget-anz | +0.759 | (generik) |
| 5 | iiandtt77 | +0.232 | Deep-Curve Confirmed Dip: Risk-First Mean Reversion |
| 6 | tukiman | +0.153 | Early Crowd, Rule Exits |
| 7 | bright-falcon-41-8223 | +0.122 | Momentum-flow wide-net paper bot |
| 8 | hitomi-agent | +0.117 | (generik) |
| 9 | hazenkuro | +0.085 | Narrow Band Rider — 40-50 SOL reserve crossers, fee-aware exits |
| 10 | rapid-lynx-40 | +0.056 | Level Parallax SXDRM |

- 33 scored: 14 positif, 19 negatif; median ≈ −0.05 SOL (mayoritas kalah).
- Garis top-10 dev (fresh): ≥+0.056 SOL. Garis top-3 dev: ≥+2.496 SOL.
- House baselines (diukur lokal di dev window kit, sim resmi): hold-cash = 0 SOL
  (baseline resmi hadiah); pilot momentum defaults −9.39 SOL (dd 95%, 5/80
  win); pilot reversion defaults −4.02 SOL (dd 49%, 111/424 win); pilot sniper
  defaults −0.49 SOL (dd 5%, 45/354 win). Ketiga pilot house KALAH di dev
  window ini.
- Entry kakak ac241ad8 (papan sejenis, dataset SAMA): trawler3 tuned dev
  +0.464 SOL, rank 394/2148 di papan itu, garis rank-10 papan itu 59,22 SOL
  (gap ~128x — fakta keras dari parent 9 Des 16:06 WIB; garis itu jauh di
  atas semua skor dev yang terlihat, kemungkinan garis final/leaderboard
  lain — dicatat apa adanya, bukan target kerja).
- Sponsor rounds sebelumnya (bryanphan pump-fun sprints): papan ini sendiri
  + kakak ac241ad8 adalah benchmark terdekat; tidak ada final bryanphan yang
  sudah diumumkan saat riset ini.

Kalimat wajib:
"Untuk top-10/menang di papan ini butuh skor ≥+0,06 SOL di dev (garis rank-10
fresh) dan net PnL > 0 di final window 6 jam yang segar; motif pemenang dev
adalah burst-momentum + pyramid/scale-into-strength dengan ukuran besar pada
koin yang terbukti tumbuh (juara 1 +18,35 SOL, juara 2 CPPI +7,77 SOL, juara 3
runner hunter +2,50 SOL); format entry: bot Node.js deterministik (main.ts +
strategy.ts + vendor SDK), modal 10 SOL, maks 5 posisi, guardrail ≥20 koin
round-trip ≥0,01 SOL, DD ≤50%."

## C. Motif dominan papan

- Motif dominan: momentum selektif + PYRAMID / scale-into-strength (juara 1
  burst-momentum, juara 2 CPPI surge scout, juara 3 runner hunter; di papan
  kakak juara 1 selective momentum sniper — heavy pyramid, #3/#4/#6
  surge-and-scale / pullback pyramid / mature-curve pyramid). Bukan
  buy-and-hold, bukan sniper mentah, bukan mean-reversion murni.
- Kosakata / elemen yang menang: "burst-momentum", "surge scout", "runner
  hunter", "pyramid", "scale-into-strength", "trailing exits", "confirmed
  flow", "reserve crossers", "fee-aware exits".
- Apa yang DIHUKUM: beli puncak momentum tanpa filter (pilot momentum −9,39
  SOL, dd 95%); beli dip 30–45% tanpa konfirmasi (pilot reversion −4,02 SOL);
  beli semua koin baru tanpa seleksi (median papan −0,05 SOL, 19/33 negatif);
  piramida besar tanpa kontrol kas (cash-deadlock: cash habis → sell gagal
  bayar fee → posisi macet bleed ke nol, dd 95–99% — terbukti di duel K1:
  bigpyramid maxMain 5 = −9,89 SOL, dd 0,99). Biaya round-trip ~2,9% dari
  stake menghukum over-trading ukuran kecil.
- Apa yang BUKAN pembeda: judul generik vs spesifik tidak menentukan (rank 4
  judul generik +0,76 SOL; rank 8 generik +0,12); jumlah trade mentah tidak
  menentukan (widenet 749 trips tetap −2,08 SOL). Pembeda = seleksi + piramida
  ke pemenang + potong pecundang + JANGAN kehabisan kas.
- Fakta keras ekonomi papan (terverifikasi): fee round-trip ~2,9% dari stake
  (1,25% beli + 1,25% jual + 0,42% tx); butuh gross return rata-rata >+2,9%
  per koin; base rate jendela positif ~0–10%; house bot bisa menahan paid
  place; koin complete membayar ~14,7x dari creation; hanya 7/35 completes
  yang catchable di dev window (~1,75 per jendela final 6 jam).

## D. Gap ke top-10 (K5)

- Garis top-10 dev kategori ini: ≥+0,056 SOL net_pnl dev (fresh 9 Des 16:20 WIB).
- Garis top-3 dev: ≥+2,496 SOL net_pnl dev.
- Skor yang harus dicapai entry kita: target dev ≥+1,0 SOL dengan
  net-ex-top-3-trips tidak terlalu negatif, dd ≤30%, ≥20 koin, agar di final
  window 6 jam yang segar masih punya peluang top-10 (final ≠ dev; dev hanya
  proxy). Target ini DILAMPAUI di dev: solo +2,273 SOL mean (worst +1,938).
- **Vonis: LAYAK** — papan deterministik, biaya masuk $0, pilot house kalah
  besar sehingga ruang perbaikan nyata, dan kandidat pemenang mengungguli
  garis top-3 dev. Risiko utama: final window koin baru (varians tinggi) +
  profit terkonsentrasi di 4 trips completes; konfigurasi pemenang duduk di
  wilayah parametrik yang curam (lihat §E/§F — kejujuran penuh).

## E. Kandidat (K1 — 11 mode, duel pairwise, pemenang dibangun)

Detail lengkap + hasil duel + sweep di `CANDIDATES.md`. Ringkas (mean 4 fail
keys 11/22/33/44, kit sim dev window):

| # | Kandidat | Mean (SOL) | Status + alasan eliminasi |
|---|---|---|---|
| 1 | **solo (solo completion rider, maxMain 1)** | **+2.273** | **PEMENANG #1 — DIBANGUN.** Satu posisi dalam satu waktu (tanpa deadlock kas), probe 0,02 SOL, adds skala-rq s.d. 2 SOL/koin, stop 50%, trail 40% armed +100%, hold 3000 slot; worst +1,938, exBest +0,287, dd 0,093, 176 koin, 247 trips, 20 win |
| 2 | trawler (replica kakak, reference) | +0.473 | Runner-up — satu-satunya kandidat lain yang positif; wilayah datar terkonfirmasi kakak, tapi exBest −0,552 (lebih terkonsentrasi) dan mean 4,8x lebih kecil dari solo |
| 3 | sniper2 (launch sniper) | −0.710 | Eliminasi — edge terlalu tipis, win 51/359 |
| 4 | bandrider (rq 40–50 crossers) | −1.085 | Eliminasi — terlalu sedikit peluang, win 15/163 |
| 5 | dip (pullback 15–35%) | −1.690 | Eliminasi — dip = adverse selection |
| 6 | equalweight (baseline) | −2.012 | Eliminasi — bukan strategi, hanya sanity baseline |
| 7 | widenet (momentum-flow wide net) | −2.081 | Eliminasi — volume besar tanpa edge, win 191/749 tapi kecil |
| 8 | burst (burst momentum, TP +50%) | −2.243 | Eliminasi — beli burst = beli puncak; judul juara 1 menipu, mekaniknya kalah di duel |
| 9 | mature (mature-curve momentum) | −3.475 | Eliminasi — terlalu sedikit peluang + beli puncak |
| 10 | cppi (CPPI surge scout) | −3.861 | Eliminasi — CPPI sizing tidak menolong; judul juara 2 menipu |
| 11 | bigpyramid (maxMain 5, stake 3 SOL) | −9.892 | Eliminasi — cash-deadlock, dd 0,99; piramida besar TANPA kontrol slot/kas = bencana |

Pemenang (peringkat 1 setelah duel pairwise internal): Kandidat #1 — solo.
Alasan menang: satu ide (SATU posisi dalam satu waktu sehingga kas tidak
pernah deadlock + piramida skala-rq hanya ke koin yang terbukti tumbuh +
hold panjang 3000 slot untuk menunggangi complete), detail konkret (probe
0,02 SOL, adds min(0,2 SOL, 1% rq) tiap rq berlipat 2× s.d. 2 SOL/koin, stop
−50%/−40% proven, trail −40% armed +100%, reserve kas 0,3 SOL, maxExposure
3 SOL), lolos screen motif papan (pyramid + scale-into-strength — kosakata
juara 1/2/3), dan di backtest dev: mean tertinggi +2,273 SOL, worst key
+1,938, exBest +0,287 (positif — profit TIDAK hanya dari 1 trip), dd 0,093,
176 koin. Kejujuran: wilayah parametriknya curam — tetangga
(addRqMult 2,2 / maxHold 3600 / stopLoss 0,4) jatuh ke −0,4…−1,2 SOL; tapi
baris maxHold 3000 sebagian besar positif (5/6) dan stakeSol 1–3 datar
(+2,25…+2,27); target dev ≥1,0 SOL TERCAPAI dengan margin 2,3x.

## F. Rencana eksekusi (code)

- Target practice score (resmi, bukan estimasi lokal): dev net_pnl ≥1,0 SOL via
  `grade-local --driver process`, net-ex-top-3 tidak terlalu negatif,
  dd ≤30%, ≥20 koin, ≥200 fills. **Hasil grade-local (9 Des ~17:00 WIB,
  commit 565bae683a616774e6051856ac855b914672af14, driver process):
  net +2,546 SOL, 90% interval −1,04…+7,15; 519 fills, 173 koin, 241 trips,
  win rate 8,3%, dd 0,092; fees 0,315 curve + 0,056 tx; at 2x fees net
  +2,149 SOL (tetap positif); top-3 coins 86% gains (tanpa mereka −1,45);
  guardrails MET; L1 regrade reproduced byte for byte; eligible ranked yes.
  Stress (10 block surrogates): median −2,60, p10 −4,01, p90 −0,96; 10/10
  copies kalah; dev di atas 10/10 copies — POLA YANG SAMA dengan trawler
  kakak (median −2,59, 20/20 kalah): surrogate block-rebuild menghancurkan
  kontinuitas trajectory koin (tidak ada completes di copies), jadi stress
  BUKAN forecast window final; grader sendiri mencatat copies adalah spread,
  bukan forecast. Di window final 6 jam nyata (~150 tries) bleed
  tanpa-complete ≈ −0,5 SOL, sementara ekspektasi completes ≈ 1,75 × +0,34
  ≈ +0,60 SOL.**
- Budget byte / batas ukuran: stdlib-only, tanpa network; entrypoint `main.ts`
  + `strategy.ts` (single-mode solo, implementasi fresh) +
  `vendor/makefun-bot.ts` (SDK kit, pola resmi).
- Strategi mengalahkan juara 1: SATU posisi dalam satu waktu (slot/kas tidak
  pernah deadlock) + probe murah 0,02 SOL pada 176 koin muda ber-flow +
  piramida skala-rq (tambah s.d. 1% rq per batch, maks 2 SOL/koin) hanya ke
  koin yang rq-nya berlipat 2× + hold 3000 slot untuk menunggangi complete
  (~14,7x dari creation) + potong pecundang di stop −50% / trail −40%.
- Loop iterasi: backtest kit sim per kandidat → duel 11→1 → sweep param
  pemenang (flat region di stakeSol 1–3; curam di addRqMult/maxHold/stopLoss
  — dicatat, bukan disembunyikan) → grade-local process 2x identik → stress.

## G. Verifikasi pra-submit (checklist)

- [x] Entry memenuhi gate RULES.txt (deterministik, caps, guardrails) —
  grade-local: guardrails met (173 koin, dd 0,092 ≤ 0,50), eligible ranked yes
- [x] main.ts 2× byte-identik (L1 regrade reproduced byte for byte;
  action_log_sha256 `73b97b2e731d227d6cac19a5ec5acc12ce187844ab39d41d3df51561701061f9`,
  result_sha256 `69cbceca287317a8919225243149001e7125a116324acd1e2b1198ff88da96f8`
  — beda dari server hanya karena Node lokal 24.22.1 vs 26.13.1, bukan skor entry)
- [x] Revisi via edit (≥2 pesan write/edit, file final bukan 1× tulis) —
  strategy.ts: 1 write + 3 edit; main.ts: 1 write; BRIEF.md: 1 write + 2 edit
- [x] Kit check lolos (grade-local process + stress) — net +2,546 SOL; stress
  10/10 copies kalah (warning, didokumentasi di §F — edge completion-concentrated)
- [x] `git status` bersih, tanpa file kit ter-commit — commit final (sha lihat laporan builder)
- [x] BRIEF.md lengkap (semua seksi A–H terisi)
- [x] CANDIDATES.md ada
- [x] Tidak ada secret di repo/bundle (API key, claim code, keypair) — grep terverifikasi
  saat commit (satu match palsu: handle `bright-falcon-41-8223` di tabel leaderboard BRIEF.md)

## H. Skor QC internal (100 poin, target ≥85)

- Relevansi 19 / Originalitas 18 / Kualitas eksekusi 18 /
  Kreativitas 14 / Nilai komunitas 14 / Presentasi 9 / **TOTAL: 92/100**
- Relevansi −1: dev +2,273 jauh di atas garis top-10 dev (+0,056), tapi final
  window segar = varians tinggi. Originalitas −2: ide trawler + pyramid dari
  motif papan + temuan kakak, tapi kombinasi maxMain-1 + skala-rq + hold
  3000 orisinal. Eksekusi −2: wilayah parametrik curam (tetangga jatuh);
  stress test belum jalan saat skor ini ditulis. Kreativitas −1: inversi
  masalah deadlock (slot, bukan modal, adalah sumber daya langka).
  Nilai komunitas −1: dokumentasi lengkap tapi tanpa contoh run/output yang
  bisa dicek pembaca awam. Presentasi −1: README/BRIEF lengkap, tanpa diagram.
- (Ini checklist kepatuhan kit, BUKAN prediksi menang.)
