# CANDIDATES — Pump.fun 6H Paper Sprint: Free Entry, Top 10 Paid (K1)

Slug: `u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e`
Dev window: kit 24h (2–3 Nov 2026), 1222 coins, 126.801 trades, 35 completes
(7 catchable). All scores = kit `sim.ts` backtest, mean over 4 fail keys
(11/22/33/44), unless noted. House pilots on the same window: momentum
−9.39, reversion −4.02, sniper −0.49 SOL. Dataset IDENTIK dengan kit kakak
ac241ad8 (sha b661ceee…); sim engine IDENTIK.

## Duel akhir (11 mode, default params, 4 fail keys)

| # | Kandidat | Mean (SOL) | Worst | exBest | Fills | Koin | Trips | Win | dd | Putusan |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **solo** (pemenang — lihat §Pemenang) | **+2.273** | +1.938 | +0.287 | 526 | 176 | 247 | 20 | 0.093 | **DIBANGUN** |
| 2 | trawler (replica kakak) | +0.473 | +0.395 | −0.552 | 1279 | 552 | 591 | 98 | 0.139 | Runner-up: positif tapi mean 4,8x lebih kecil; wilayah datar |
| 3 | sniper2 (launch sniper) | −0.710 | −0.721 | −0.751 | 727 | 296 | 359 | 51 | 0.081 | Eliminasi — edge terlalu tipis |
| 4 | bandrider (rq 40–50 crossers) | −1.085 | −1.095 | −1.186 | 326 | 82 | 163 | 15 | 0.122 | Eliminasi — terlalu sedikit peluang |
| 5 | dip (pullback 15–35%) | −1.690 | −1.848 | −1.795 | 761 | 215 | 347 | 68 | 0.194 | Eliminasi — dip = adverse selection |
| 6 | equalweight (baseline) | −2.012 | −2.064 | −2.081 | 1355 | 624 | 670 | 141 | 0.209 | Eliminasi — sanity baseline, bukan strategi |
| 7 | widenet (momentum-flow wide net) | −2.081 | −2.092 | −2.185 | 1498 | 544 | 749 | 191 | 0.219 | Eliminasi — volume besar tanpa edge |
| 8 | burst (burst momentum TP +50%) | −2.243 | −2.292 | −2.333 | 1004 | 369 | 502 | 94 | 0.239 | Eliminasi — beli burst = beli puncak |
| 9 | mature (mature-curve momentum) | −3.475 | −3.511 | −3.833 | 601 | 172 | 291 | 53 | 0.396 | Eliminasi — sedikit peluang + beli puncak |
| 10 | cppi (CPPI surge scout) | −3.861 | −4.040 | −5.154 | 1062 | 391 | 492 | 73 | 0.537 | Eliminasi — CPPI sizing tidak menolong |
| 11 | bigpyramid (maxMain 5, stake 3 SOL) | −9.892 | −9.894 | −10.575 | 1082 | 422 | 443 | 30 | 0.990 | Eliminasi — cash-deadlock, dd 0,99 |

Catatan: mode `trawler` di tabel duel di atas mereproduksi PERSIS angka kakak
(mean +0.473, worst +0.395, exBest −0.552, 1279 fills, 552 koin, 591 trips,
dd 0.139) — validasi bahwa engine screening ini setara dengan kakak.

## Temuan forensik yang membentuk pemenang

1. **Cash-deadlock adalah pembunuh utama (bukan fee):** bigpyramid maxMain 5
   = −9,89 SOL / dd 0,99. Begitu cash ≈ 0, sell keluar tidak bisa bayar tx
   fee 105.000 lamport, posisi macet dan bleed ke nol. Perbaikan yang
   bekerja: maxMain 1 (satu posisi dalam satu waktu) + reserve kas 0,3 SOL +
   maxExposure 3 SOL — bukan stop yang lebih ketat.
2. **Sellable cap:** sell yang quote-out-nya melebihi 95% real SOL ditolak
   harness; sell full pada kurva kering = posisi macet. Semua sell di-cap
   95% real reserve (bug pertama di engine v1: hanya 5 koin masuk karena
   slot macet).
3. **Slot, bukan modal, adalah sumber daya langka:** 5 slot terbuka vs 1222
   koin. Stale/fade exit hanya di bawah slot pressure; kalau slot longgar,
   koin mati ditahan untuk opsionalitas.
4. **Ekonomi completion:** koin complete membayar ~14,7x dari creation.
   Solo menangkap 4 trips >0,2 SOL (top +1,99 / +0,86 / +0,83 / +0,51,
   hold 333–1518 slot). exBest +0,287 — profit TIDAK hanya dari 1 trip.
5. **Wilayah parametrik curam (kejujuran):** solo (addRqMult 2, maxHold
   3000, stopLoss 0,5) = +2,273; tetangga (2,2 / 3600 / 0,4) = −0,4…−1,2.
   Tapi baris maxHold 3000 sebagian besar positif (5/6) dan stakeSol 1–3
   datar (+2,25…+2,27); initialSol 0,05 lebih buruk (+1,82); stakeSol 0,3
   jauh lebih buruk (+0,69) — adds BESAR adalah edge-nya, bukan clip awal.

## Pemenang: solo (solo completion rider)

**Konfigurasi:** probe 0,02 SOL pada koin umur ≥10 slot dengan buy flow dari
≥3 wallet (window 100 slot, minNetSol 0,3, minRqSol 1) → maxMain 1 (satu
posisi) → adds min(0,2 SOL, 1% rq) tiap rq berlipat 2× dan posisi naik ≥20%
(s.d. 2 SOL/koin) → stop −50% (unproven) / −40% (proven, rq ≥3× entry) →
trail −40% armed +100% → hold maks 3000 slot → reserve kas 0,3 SOL,
maxExposure 3 SOL → probe 0,01 SOL bila koin <25 (pace-based).

**Hasil dev (4 fail keys):** mean **+2,273 SOL**, worst +1,938, dd 0,093,
526 fills, 176 koin, 247 trips, 20 win. Single-key: net +1,542, top trips
+1,99 / +0,86 / +0,83 / +0,51 SOL.

**Sweep yang mengunci parameter:**
- stakeSol × initialSol: 2–3 / 0,02 = +2,273 (terbaik); 1 / 0,02 = +2,246
  (datar); 0,3 / 0,02 = +0,686; 0,02→0,05 initial = +1,82.
- addRqMult × maxHold × stopLoss: (2, 3000, 0,5) = +2,273; (2, 3000, 0,6)
  = +1,776; (1,8, 3000, 0,5) = +1,479; (2,2, 3000, 0,5) = −0,433;
  maxHold 3600 semua negatif; maxHold 2400 semua < −1,2.
- maxMain: 1 = +2,273; 2 (addRqMult 1,5) = +1,229; 2 (addRqMult 2) = −0,709;
  5 = −9,892 (deadlock).

**Kejujuran batas:** profit dev terkonsentrasi di 4 trips completes; target
dev ≥1,0 SOL TERCAPAI (+2,273). Final window 6 jam mengharapkan ~1,75
catchable completes di ~300 koin — varians tinggi, tapi ini konfigurasi
terbaik yang terukur di semua kandidat dan satu-satunya dengan worst key
>+1,9 dan exBest positif.
