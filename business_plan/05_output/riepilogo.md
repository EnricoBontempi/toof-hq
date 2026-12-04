# Passo 5 — Riepilogo dei risultati (generato da 05_modello.py)

Scenari costruiti su ipotesi dichiarate (P, S, ILL del passo 4 e PROP del passo 5): **non sono previsioni**. Importi in euro, IVA esclusa salvo flussi di cassa.

## 1. Capitale necessario (modalità fabbisogno)

| Scenario | Lancio | Deficit massimo | Mese del minimo | Riserva | Capitale K | Primo mese in deficit senza capitale | Cassa a fine piano | Pareggio EBITDA | Pareggio di cassa | Avvisi bloccanti |
|---|---|---:|---|---:|---:|---|---:|---|---|---|
| prudente | m10 | 1.523.383 | m60 | 522.811 | **2.046.194** | m1 | 522.811 | non raggiunto | non raggiunto | nessuno · fabbisogno limitato all orizzonte |
| base | m8 | 959.367 | m41 | 542.193 | **1.501.560** | m1 | 1.091.886 | m54 | m50 | nessuno |
| espansivo | m7 | 692.205 | m29 | 484.184 | **1.176.390** | m1 | 3.735.251 | m45 | m36 | nessuno |

Riserva = 6 mesi di uscite lorde medie dei 12 mesi che terminano al minimo di cassa (FIN_RISERVA). K = riserva − minimo della cassa senza raccolta, disponibile al mese di raccolta.

## 2. prudente: conto economico, cassa e metriche per anno

| Grandezza | A1 | A2 | A3 | A4 | A5 |
|---|---:|---:|---:|---:|---:|
| Ricavi | 6.166 | 61.756 | 168.535 | 338.773 | 623.986 |
| COGS | 20.715 | 64.731 | 137.208 | 215.954 | 370.945 |
| Margine lordo | -14.549 | -2.975 | 31.326 | 122.819 | 253.041 |
| Attivazione | 7.256 | 19.955 | 60.691 | 65.280 | 92.480 |
| Vendita e marketing | 41.857 | 79.940 | 89.240 | 106.940 | 161.743 |
| Sviluppo | 191.511 | 160.184 | 160.180 | 160.178 | 160.176 |
| G&A | 127.431 | 117.710 | 118.519 | 118.833 | 120.046 |
| Legale e compliance | 39.104 | 10.092 | 17.605 | 22.296 | 26.628 |
| Perdite su crediti | 0 | 526 | 1.718 | 3.493 | 6.555 |
| **EBITDA** | -421.709 | -391.382 | -416.626 | -354.202 | -314.587 |
| Imposte | 0 | 0 | 0 | 0 | 0 |
| Risultato netto | -421.709 | -391.382 | -416.626 | -354.434 | -315.380 |
| Flusso operativo di cassa | -393.007 | -357.247 | -347.762 | -259.508 | -165.860 |
| Studi serviti a fine anno | 8 | 39 | 86 | 161 | 299 |
| MRR a fine anno | 1.246 | 6.408 | 14.329 | 26.700 | 49.573 |
| Margine lordo % | -236% | -5% | 19% | 36% | 41% |
| Margine dopo attivazione % | -354% | -37% | -17% | 17% | 26% |
| CAC commerciale per firma | 3.808 | 2.112 | 1.311 | 853 | 757 |
| Acquisizione + attivazione per nuovo cliente (B) | 3.763 | 3.065 | 2.583 | 1.620 | 1.379 |
| Cassa a fine anno (con capitale K) | 1.653.187 | 1.295.940 | 948.178 | 688.670 | 522.811 |

Coorti commerciali (anno di attivazione; convenzione B = premio referral come minor ricavo; A = come costo di acquisizione):

| Coorte | Studi iniziali | LTV | LTV B | LTV/CAC B | LTV/CAC A | Payback economico | Payback di cassa |
|---|---:|---|---:|---:|---:|---|---|
| A1 | 2 | LTV_36 | 1.612 | 0.4 | 0.4 | non raggiunto | non raggiunto |
| A2 | 33 | LTV_36 | 2.971 | 1.0 | 1.0 | 39 mesi | 38 mesi |
| A3 | 60 | LTV_PIANO | 2.459 | 1.0 | 1.0 | non raggiunto | 26 mesi |
| A4 | 108 | LTV_PIANO | 1.719 | 1.1 | 1.1 | 20 mesi | 14 mesi |
| A5 | 193 | LTV_PIANO | 622 | 0.5 | 0.4 | non raggiunto | non raggiunto |
| ex piloti | 10 | LTV_36 | 1.897 | non definito | non definito | non definito (nessun CAC attribuibile) | non definito (nessun CAC attribuibile) |

Saldi e impegni a fine piano (m60):

- cassa: 522.811
- crediti verso clienti (IVA inclusa): 108.247
- credito IVA riportato (non è cassa): 0
- risconti attivi (polizze e canoni pagati in anticipo): 578
- debiti verso fornitori, personale ed enti: 64.518
- TFR maturato: 79.227
- debito IVA: 33.109
- debito per imposte: 0
- risconti passivi (servizio già fatturato da erogare): 308.118
- impegno GPU residuo stimato: 0
- personale in organico (FTE) da retribuire oltre l'orizzonte: 8

Uso dei fondi (uscite di cassa per area, IVA inclusa):

| Periodo | COGS | Attivazione | Vendita | Sviluppo | G&A | Compliance | IVA e imposte | Rimborsi | Uscite | Incassi | Assorbimento netto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pre-lancio | 8.545 | 7.377 | 18.061 | 126.530 | 97.327 | 38.071 | 0 | 0 | 295.911 | 1.498 | 294.412 |
| A1 | 20.890 | 7.377 | 39.050 | 169.497 | 126.783 | 46.662 | 0 | 0 | 410.259 | 17.252 | 393.007 |
| A2 | 71.144 | 22.869 | 82.804 | 151.700 | 119.329 | 11.505 | 0 | 0 | 459.352 | 102.105 | 357.247 |
| A3 | 148.904 | 58.897 | 94.150 | 151.695 | 120.182 | 20.154 | 0 | 0 | 593.982 | 246.221 | 347.762 |
| A4 | 234.193 | 61.724 | 114.646 | 151.692 | 120.609 | 26.245 | 23.467 | 0 | 732.577 | 473.069 | 259.508 |
| A5 | 400.483 | 86.255 | 173.629 | 151.689 | 121.995 | 31.542 | 80.028 | 0 | 1.045.621 | 879.761 | 165.860 |
| fino al minimo di cassa | 875.614 | 237.123 | 504.280 | 776.274 | 608.898 | 136.108 | 103.495 | 0 | 3.241.791 | 1.718.408 | 1.523.383 |

Traguardi (mese e capitale assorbito fino a quel mese, senza raccolta):

- fine M1 (prodotto pronto per i dati reali): m6 · capitale assorbito 184.415
- inizio piloti: m7 · capitale assorbito 218.729
- fine M2: m9 · capitale assorbito 294.412
- lancio commerciale: m10 · capitale assorbito 335.607
- primo cliente commerciale pagante: m10 · capitale assorbito 335.607
- 50 studi serviti: m28 · capitale assorbito 869.754
- 100 studi serviti: m39 · capitale assorbito 1.176.647
- 200 studi serviti: m53 · capitale assorbito 1.447.872
- 400 studi serviti: non raggiunto
- 1000 studi serviti: non raggiunto
- MRR ≥ 50.000 €: non raggiunto
- MRR ≥ 100.000 €: non raggiunto
- pareggio EBITDA (3 mesi consecutivi): non raggiunto
- pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente): non raggiunto
- minimo di cassa: m60 · capitale assorbito 1.523.383

Avvisi: a fine orizzonte la cassa operativa è ancora negativa: il fabbisogno è limitato all'orizzonte

## 2. base: conto economico, cassa e metriche per anno

| Grandezza | A1 | A2 | A3 | A4 | A5 |
|---|---:|---:|---:|---:|---:|
| Ricavi | 17.962 | 159.324 | 441.437 | 978.793 | 1.977.462 |
| COGS | 31.206 | 122.093 | 260.226 | 502.222 | 929.589 |
| Margine lordo | -13.244 | 37.231 | 181.211 | 476.572 | 1.047.873 |
| Attivazione | 16.327 | 62.263 | 81.600 | 152.320 | 244.800 |
| Vendita e marketing | 56.730 | 95.240 | 151.797 | 269.347 | 351.560 |
| Sviluppo | 184.786 | 160.181 | 160.177 | 160.176 | 160.176 |
| G&A | 127.431 | 118.429 | 119.597 | 121.664 | 124.989 |
| Legale e compliance | 39.732 | 17.221 | 24.786 | 31.033 | 37.736 |
| Perdite su crediti | 6 | 1.413 | 4.408 | 9.981 | 21.013 |
| **EBITDA** | -438.256 | -417.515 | -361.153 | -267.949 | 107.600 |
| Imposte | 0 | 0 | 0 | 0 | 8.408 |
| Risultato netto | -438.256 | -417.515 | -361.686 | -268.225 | 99.191 |
| Flusso operativo di cassa | -387.142 | -318.129 | -200.005 | -11.604 | 507.206 |
| Studi serviti a fine anno | 25 | 103 | 250 | 534 | 991 |
| MRR a fine anno | 4.094 | 17.088 | 41.563 | 88.110 | 165.362 |
| Margine lordo % | -74% | 23% | 41% | 49% | 53% |
| Margine dopo attivazione % | -165% | -16% | 23% | 33% | 41% |
| CAC commerciale per firma | 1.930 | 1.022 | 756 | 658 | 638 |
| Acquisizione + attivazione per nuovo cliente (B) | 2.351 | 1.904 | 1.336 | 1.199 | 1.124 |
| Cassa a fine anno (con capitale K) | 1.114.418 | 796.289 | 596.284 | 584.680 | 1.091.886 |

Coorti commerciali (anno di attivazione; convenzione B = premio referral come minor ricavo; A = come costo di acquisizione):

| Coorte | Studi iniziali | LTV | LTV B | LTV/CAC B | LTV/CAC A | Payback economico | Payback di cassa |
|---|---:|---|---:|---:|---:|---|---|
| A1 | 17 | LTV_36 | 3.631 | 1.5 | 1.6 | 24 mesi | 26 mesi |
| A2 | 85 | LTV_36 | 3.506 | 1.8 | 1.9 | 20 mesi | 14 mesi |
| A3 | 172 | LTV_PIANO | 2.910 | 2.2 | 2.2 | 13 mesi | 14 mesi |
| A4 | 345 | LTV_PIANO | 1.882 | 1.6 | 1.6 | 11 mesi | 5 mesi |
| A5 | 580 | LTV_PIANO | 703 | 0.6 | 0.6 | non raggiunto | non raggiunto |
| ex piloti | 10 | LTV_36 | 2.505 | non definito | non definito | non definito (nessun CAC attribuibile) | non definito (nessun CAC attribuibile) |

Saldi e impegni a fine piano (m60):

- cassa: 1.091.886
- crediti verso clienti (IVA inclusa): 316.618
- credito IVA riportato (non è cassa): 0
- risconti attivi (polizze e canoni pagati in anticipo): 449
- debiti verso fornitori, personale ed enti: 120.209
- TFR maturato: 129.927
- debito IVA: 41.564
- debito per imposte: 8.408
- risconti passivi (servizio già fatturato da erogare): 993.774
- impegno GPU residuo stimato: 0
- personale in organico (FTE) da retribuire oltre l'orizzonte: 18

Uso dei fondi (uscite di cassa per area, IVA inclusa):

| Periodo | COGS | Attivazione | Vendita | Sviluppo | G&A | Compliance | IVA e imposte | Rimborsi | Uscite | Incassi | Assorbimento netto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pre-lancio | 8.082 | 7.377 | 16.231 | 97.246 | 77.725 | 38.071 | 0 | 0 | 244.733 | 1.152 | 243.580 |
| A1 | 30.948 | 16.230 | 53.225 | 163.601 | 126.783 | 47.380 | 0 | 0 | 438.167 | 51.024 | 387.142 |
| A2 | 130.032 | 63.441 | 100.372 | 151.696 | 120.075 | 19.587 | 0 | 0 | 585.203 | 267.075 | 318.129 |
| A3 | 274.218 | 76.759 | 158.455 | 151.691 | 121.409 | 29.159 | 53.823 | 0 | 865.513 | 665.507 | 200.005 |
| A4 | 531.735 | 143.231 | 280.508 | 151.689 | 123.755 | 36.462 | 187.931 | 0 | 1.455.311 | 1.443.707 | 11.604 |
| A5 | 975.625 | 228.696 | 389.777 | 151.689 | 127.701 | 44.458 | 367.974 | 0 | 2.285.920 | 2.793.127 | -507.206 |
| fino al minimo di cassa | 614.651 | 207.868 | 404.878 | 530.192 | 420.299 | 108.565 | 126.592 | 0 | 2.413.045 | 1.453.677 | 959.367 |

Traguardi (mese e capitale assorbito fino a quel mese, senza raccolta):

- fine M1 (prodotto pronto per i dati reali): m4 · capitale assorbito 132.508
- inizio piloti: m5 · capitale assorbito 169.713
- fine M2: m6 · capitale assorbito 208.743
- lancio commerciale: m8 · capitale assorbito 285.448
- primo cliente commerciale pagante: m8 · capitale assorbito 285.448
- 50 studi serviti: m17 · capitale assorbito 537.632
- 100 studi serviti: m24 · capitale assorbito 705.271
- 200 studi serviti: m33 · capitale assorbito 860.318
- 400 studi serviti: m44 · capitale assorbito 946.738
- 1000 studi serviti: non raggiunto
- MRR ≥ 50.000 €: m40 · capitale assorbito 953.127
- MRR ≥ 100.000 €: m51 · capitale assorbito 870.118
- pareggio EBITDA (3 mesi consecutivi): m54 · capitale assorbito 739.033
- pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente): m50 · capitale assorbito 905.353
- minimo di cassa: m41 · capitale assorbito 959.367

Avvisi: nessuno

## 2. espansivo: conto economico, cassa e metriche per anno

| Grandezza | A1 | A2 | A3 | A4 | A5 |
|---|---:|---:|---:|---:|---:|
| Ricavi | 31.738 | 275.752 | 907.784 | 2.461.835 | 5.278.091 |
| COGS | 39.710 | 181.738 | 458.374 | 1.063.500 | 2.080.893 |
| Margine lordo | -7.972 | 94.015 | 449.409 | 1.398.334 | 3.197.197 |
| Attivazione | 32.651 | 81.600 | 179.520 | 402.560 | 522.240 |
| Vendita e marketing | 65.667 | 146.097 | 321.277 | 714.520 | 851.000 |
| Sviluppo | 181.423 | 160.178 | 160.176 | 160.176 | 160.175 |
| G&A | 127.476 | 119.462 | 122.518 | 129.752 | 135.729 |
| Legale e compliance | 40.159 | 21.448 | 30.740 | 41.501 | 61.270 |
| Perdite su crediti | 9 | 2.438 | 8.675 | 24.191 | 57.226 |
| **EBITDA** | -455.357 | -437.209 | -373.496 | -74.365 | 1.409.557 |
| Imposte | 0 | 0 | 0 | 1.312 | 75.186 |
| Risultato netto | -455.357 | -437.442 | -374.991 | -76.407 | 1.334.371 |
| Flusso operativo di cassa | -377.541 | -260.459 | 22.821 | 775.939 | 2.398.100 |
| Studi serviti a fine anno | 43 | 200 | 583 | 1.528 | 2.754 |
| MRR a fine anno | 7.120 | 31.773 | 96.031 | 250.090 | 450.874 |
| Margine lordo % | -25% | 34% | 50% | 57% | 61% |
| Margine dopo attivazione % | -128% | 5% | 30% | 40% | 51% |
| CAC commerciale per firma | 1.310 | 769 | 658 | 609 | 612 |
| Acquisizione + attivazione per nuovo cliente (B) | 2.100 | 1.383 | 1.192 | 1.080 | 1.026 |
| Cassa a fine anno (con capitale K) | 798.849 | 538.391 | 561.212 | 1.337.151 | 3.735.251 |

Coorti commerciali (anno di attivazione; convenzione B = premio referral come minor ricavo; A = come costo di acquisizione):

| Coorte | Studi iniziali | LTV | LTV B | LTV/CAC B | LTV/CAC A | Payback economico | Payback di cassa |
|---|---:|---|---:|---:|---:|---|---|
| A1 | 35 | LTV_36 | 3.591 | 1.7 | 1.8 | 22 mesi | 15 mesi |
| A2 | 167 | LTV_36 | 3.756 | 2.7 | 2.8 | 14 mesi | 14 mesi |
| A3 | 421 | LTV_PIANO | 3.219 | 2.7 | 2.7 | 11 mesi | 3 mesi |
| A4 | 1.050 | LTV_PIANO | 1.977 | 1.8 | 1.8 | 10 mesi | 2 mesi |
| A5 | 1.440 | LTV_PIANO | 747 | 0.7 | 0.7 | non raggiunto | 2 mesi |
| ex piloti | 10 | LTV_36 | 3.252 | non definito | non definito | non definito (nessun CAC attribuibile) | non definito (nessun CAC attribuibile) |

Saldi e impegni a fine piano (m60):

- cassa: 3.735.251
- crediti verso clienti (IVA inclusa): 846.585
- credito IVA riportato (non è cassa): 0
- risconti attivi (polizze e canoni pagati in anticipo): 385
- debiti verso fornitori, personale ed enti: 229.838
- TFR maturato: 247.836
- debito IVA: 117.836
- debito per imposte: 73.874
- risconti passivi (servizio già fatturato da erogare): 2.746.273
- impegno GPU residuo stimato: 0
- personale in organico (FTE) da retribuire oltre l'orizzonte: 39

Uso dei fondi (uscite di cassa per area, IVA inclusa):

| Periodo | COGS | Attivazione | Vendita | Sviluppo | G&A | Compliance | IVA e imposte | Rimborsi | Uscite | Incassi | Assorbimento netto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pre-lancio | 7.774 | 7.377 | 12.937 | 82.604 | 67.914 | 38.071 | 0 | 0 | 216.677 | 922 | 215.755 |
| A1 | 39.059 | 32.834 | 61.594 | 160.652 | 126.783 | 47.844 | 0 | 0 | 468.766 | 91.225 | 377.541 |
| A2 | 185.798 | 82.661 | 150.769 | 151.693 | 121.195 | 24.489 | 23.596 | 0 | 740.201 | 479.742 | 260.459 |
| A3 | 479.490 | 167.762 | 327.877 | 151.689 | 124.555 | 36.002 | 151.056 | 0 | 1.438.430 | 1.461.251 | -22.821 |
| A4 | 1.081.014 | 373.508 | 736.226 | 151.689 | 132.767 | 48.540 | 583.802 | 0 | 3.107.547 | 3.883.486 | -775.939 |
| A5 | 2.180.364 | 493.796 | 939.307 | 151.688 | 140.392 | 72.364 | 1.044.956 | 0 | 5.022.867 | 7.420.967 | -2.398.100 |
| fino al minimo di cassa | 370.015 | 166.933 | 317.484 | 375.550 | 300.170 | 84.556 | 77.206 | 0 | 1.691.913 | 999.708 | 692.205 |

Traguardi (mese e capitale assorbito fino a quel mese, senza raccolta):

- fine M1 (prodotto pronto per i dati reali): m3 · capitale assorbito 105.164
- inizio piloti: m4 · capitale assorbito 145.270
- fine M2: m5 · capitale assorbito 184.141
- lancio commerciale: m7 · capitale assorbito 258.327
- primo cliente commerciale pagante: m7 · capitale assorbito 258.327
- 50 studi serviti: m13 · capitale assorbito 421.065
- 100 studi serviti: m18 · capitale assorbito 533.522
- 200 studi serviti: m24 · capitale assorbito 637.999
- 400 studi serviti: m32 · capitale assorbito 680.615
- 1000 studi serviti: m43 · capitale assorbito 337.696
- MRR ≥ 50.000 €: m29 · capitale assorbito 692.205
- MRR ≥ 100.000 €: m37 · capitale assorbito 593.508
- pareggio EBITDA (3 mesi consecutivi): m45 · capitale assorbito 158.150
- pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente): m36 · capitale assorbito 615.178
- minimo di cassa: m29 · capitale assorbito 692.205

Avvisi: K-17: compliance oltre 1.000 studi estrapolata dalle ultime due fasce

## 3. Capitale disponibile (modalità B): fin dove si arriva

| Scenario | Capitale alla raccolta | Primo mese sotto riserva | Primo mese sotto zero | Studi serviti allora | MRR allora | Capitale aggiuntivo per mantenere la riserva | Ultimo traguardo prima di zero |
|---|---:|---|---|---:|---:|---:|---|
| prudente | 250.000 | m1 | m8 | 10 | 0 | 1.796.194 | inizio piloti |
| prudente | 500.000 | m1 | m16 | 17 | 2.670 | 1.546.194 | primo cliente commerciale pagante |
| prudente | 750.000 | m8 | m24 | 39 | 6.408 | 1.296.194 | primo cliente commerciale pagante |
| prudente | 1.000.000 | m15 | m33 | 72 | 11.837 | 1.046.194 | 50 studi serviti |
| prudente | 1.500.000 | m32 | m59 | 283 | 46.903 | 546.194 | 200 studi serviti |
| prudente | 2.000.000 | m56 | non raggiunto | 299 | 49.573 | 46.194 | 200 studi serviti |
| base | 250.000 | m1 | m8 | 8 | 1.335 | 1.251.560 | fine M2 |
| base | 500.000 | m1 | m16 | 46 | 7.565 | 1.001.560 | primo cliente commerciale pagante |
| base | 750.000 | m6 | m26 | 122 | 20.114 | 751.560 | 100 studi serviti |
| base | 1.000.000 | m15 | non raggiunto | 991 | 165.362 | 501.560 | pareggio EBITDA (3 mesi consecutivi) |
| base | 1.500.000 | m41 | non raggiunto | 991 | 165.362 | 1.560 | pareggio EBITDA (3 mesi consecutivi) |
| base | 2.000.000 | non raggiunto | non raggiunto | 991 | 165.362 | 0 | pareggio EBITDA (3 mesi consecutivi) |
| espansivo | 250.000 | m1 | m7 | 9 | 1.602 | 926.390 | fine M2 |
| espansivo | 500.000 | m1 | m17 | 92 | 15.308 | 676.390 | 50 studi serviti |
| espansivo | 750.000 | m8 | non raggiunto | 2.754 | 450.874 | 426.390 | pareggio EBITDA (3 mesi consecutivi) |
| espansivo | 1.000.000 | m18 | non raggiunto | 2.754 | 450.874 | 176.390 | pareggio EBITDA (3 mesi consecutivi) |
| espansivo | 1.500.000 | non raggiunto | non raggiunto | 2.754 | 450.874 | 0 | pareggio EBITDA (3 mesi consecutivi) |
| espansivo | 2.000.000 | non raggiunto | non raggiunto | 2.754 | 450.874 | 0 | pareggio EBITDA (3 mesi consecutivi) |

Dopo il primo mese sotto zero le proiezioni sono **non finanziate**: mostrano cosa servirebbe, non cosa accade.

## 4. Configurazioni tecniche sul percorso base

| Configurazione | Capitale K | COGS A5 | EBITDA A5 | Cassa fine | Non realizzabile |
|---|---:|---:|---:|---:|---|
| cfg_a: riferimento: OVH HDS, A2 → B1 al lancio, intermediario fiscale, FEA Openapi | 1.501.560 | 929.589 | 107.600 | 1.091.886 | — |
| cfg_b: AWS Milano, A3 Bedrock fisso (nessuna approvazione, nessun router E-19) | 1.866.669 | 1.143.020 | -106.399 | 1.135.765 | — |
| cfg_c: Scaleway HDS, A2 fisso | 1.486.284 | 912.806 | 124.406 | 1.110.573 | — |
| b2_m49: B2 (STT in casa) dal mese 49: GPU impegnate 12 mesi, E-20 e un mese di transizione | 1.501.560 | 920.838 | 116.351 | 1.098.632 | — |
| ws_fea_m37: WS TS diretto e FEA wholesale dal mese 37 (E-31 completato prima; contratto wholesale da verificare) | 1.485.889 | 758.007 | 128.675 | 1.106.372 | — |
| cambio_aws_m36: partenza su OVH, passaggio ad AWS Milano al mese 36: lavoro, doppia infrastruttura, egress | 1.455.564 | 930.740 | 106.449 | 1.062.957 | — |

## 5. Sensibilità (una variabile alla volta sul caso base), ordinate per effetto sul capitale

| Gruppo | Variazione | Capitale K | Δ K vs base | Pareggio EBITDA | Pareggio cassa | EBITDA A5 | Non realizzabile |
|---|---|---:|---:|---|---|---:|---|
| incasso | impegno 12 mesi fatturato mensilmente | 2.334.395 | 832.835 | m53 | m60 | 93.797 | — |
| costo commerciale | costo commerciale ×2 (CAC_VAR 600, fisso 3.000, 6 demo/firma) | 2.325.581 | 824.021 | non raggiunto | m57 | -237.754 | — |
| coperture e compensi | sviluppo dai founder retribuiti (1 FTE ciascuno) | 888.050 | -613.510 | m50 | m42 | 265.078 | — |
| prezzo | prezzo 70 €/poltrona | 2.111.980 | 610.420 | non raggiunto | m59 | -221.682 | — |
| regolatorio | scenario MDR (classe IIa) | 2.097.825 | 596.264 | non raggiunto | non raggiunto | -307.459 | — |
| coperture e compensi | compensi founder 5.000 €/mese | 2.019.849 | 518.289 | m57 | m51 | 35.600 | — |
| coperture e compensi | compensi founder 0 | 1.051.789 | -449.771 | m51 | m44 | 217.217 | — |
| coperture e compensi | sviluppo esterno (500 €/gg) | 1.878.315 | 376.755 | m57 | m48 | 28.318 | — |
| provider | cfg B: AWS + A3 | 1.866.669 | 365.109 | m58 | m52 | -106.399 | — |
| lancio | lancio +6 mesi | 1.800.666 | 299.106 | non raggiunto | m55 | -129.259 | — |
| coperture e compensi | sviluppo dopo M2 1,0 FTE | 1.218.855 | -282.705 | m52 | m45 | 187.959 | — |
| acquisizione | firme −50% (2/mese, tetto 25) | 1.782.401 | 280.840 | non raggiunto | m59 | -150.858 | — |
| costo commerciale | costo commerciale minimo (CAC_VAR 0, fisso 0, 2 demo/firma) | 1.232.865 | -268.695 | m48 | m44 | 310.779 | — |
| prezzo | prezzo 110 €/poltrona | 1.271.477 | -230.083 | m48 | m42 | 471.542 | — |
| utilizzo AI | volumi d'uso ×1,5 | 1.612.475 | 110.915 | m57 | m51 | 32.340 | — |
| lancio | lancio +3 mesi | 1.570.082 | 68.522 | m57 | m53 | -32.617 | — |
| acquisizione | firme +50% (6/mese, tetto 75) | 1.471.201 | -30.360 | m51 | m43 | 429.660 | — |
| lancio | effort di sviluppo ×1,3 | 1.528.508 | 26.948 | m55 | m50 | 56.968 | — |
| referral | referral spento | 1.475.623 | -25.937 | m53 | m50 | 118.590 | — |
| rinnovi | rinnovo 75%, cessazioni 4% | 1.526.806 | 25.246 | m57 | m51 | 27.933 | — |
| utilizzo AI | listini AI ×1,3 | 1.524.160 | 22.600 | m57 | m50 | 69.970 | — |
| rinnovi | rinnovo 92%, cessazioni 1% | 1.485.451 | -16.109 | m52 | m47 | 186.647 | — |
| provider | cfg C: Scaleway + A2 | 1.486.284 | -15.276 | m53 | m49 | 124.406 | — |
| referral | quota referral 30% | 1.514.108 | 12.548 | m53 | m49 | 102.430 | — |

## 6. Caso con dati incompleti (dizionario del passo 5, nessun valore PROP)

Input DS mancanti, per area che resta incompleta:

- compliance: CMP_DPO_SOGLIA, CMP_RC_OLTRE_200
- coperture e personale: AST_ORA_EXT, AST_STRUMENTI, COP_ASSISTENZA, COP_MLOPS, COP_ONBOARDING, COP_SRE, COP_VENDITA, FON_COMP, FON_IMPUTAZIONE, FON_N, ONB_EXT_MAX_ORE, RIS_MENSILITA, RIS_RITENUTE, RIS_SDR_VARIABILE, RIS_TOLLERANZA, RIS_UTILIZZO
- finanziamento e calendario: CAL_PIL_DURATA_MIN, FIN_RACC_MESE
- generali e amministrative: GEA_ASSICURAZIONI, GEA_BANCA, GEA_COMMERCIALISTA, GEA_LEGALE_RACCOLTA, GEA_PAGHE, GEA_VARIE
- incassi: INC_METODO
- sviluppo: SVI_FTE_POST
- tecnologia: TEC_AI_APPROV
- vendita: ACQ_CAC_VAR, ACQ_FISSO, CAN_DEMO_PER_FIRMA

Nessun risultato numerico è esportato per questo caso: ogni DS sostituito con zero sottostimerebbe il fabbisogno.

## 7. Input proposti (PROP) usati dagli scenari

- `FIN_RACC_MESE` = 1 — raccolta chiusa a gennaio 2027, come negli esempi del passo 4: la data è un input, non un risultato
- `CAL_PIL_DURATA_MIN` = 3 — un trimestre di uso reale prima del lancio commerciale (coerente con l'esempio del passo 4)
- `SVI_FTE_POST` = 2.0 — manutenzione (≈0,2 FTE), M3, eventi tecnici ed evoluzione del prodotto; 1,0 in sensibilità
- `RIS_TOLLERANZA` = 0.1 — fino al 10% di FTE oltre la capacità prima di assumere una persona in più
- `RIS_MENSILITA` = 13 — 13 mensilità; 14 con CCNL commercio (DV)
- `RIS_RITENUTE` = 0.25 — IRPEF e contributi del lavoratore indicativi su RAL 30–60 k€; incide solo sul mese di pagamento
- `RIS_SDR_VARIABILE` = 6500 — centro del range 5–8 k€/anno di 03 T8, pagato con lo stipendio
- `RIS_UTILIZZO` = {'full-stack senior': 1.0, 'DevOps/SRE senior': 1.0, 'data ops / onboarding': 0.75, 'assistenza clienti': 0.75, 'commerciale SDR': 0.7, 'founder': 1.0} — ore utili per FTE: sviluppo e operations misurate già in giorni o FTE; onboarding come assistenza
- `FON_N` = 3 — founder retribuiti dopo la raccolta (roadmap: compensi possibili, importi variabili)
- `FON_COMP` = 3000 — €/mese costo per la società ciascuno (compenso amministratore ≈ 2.440 € × 1,23); 0 e 5.000 in sensibilità
- `FON_IMPUTAZIONE` = {'gea': 1.0} — direzione e coordinamento; nessuna attività coperta dai founder nella base (FON_CAPACITA_FTE = 0)
- `COP_SRE` = [{'quote': {'esterna': 1.0}}, {'dal_studi': 580, 'quote': {'DevOps/SRE senior': 1.0}}] — esterno frazionario finché costa meno di un DevOps (0,54 FTE ≈ 580 studi, 03 §4.2 c)
- `COP_MLOPS` = [{'quote': {'esterna': 1.0}}, {'dal_studi': 580, 'quote': {'DevOps/SRE senior': 1.0}}] — come SRE
- `COP_ONBOARDING` = [{'quote': {'esterna': 1.0}}, {'dal_studi': 50, 'quote': {'data ops / onboarding': 1.0}}] — fornitore esterno per piloti e primi studi, poi data ops interno (≈16 attivazioni/mese per FTE)
- `COP_ASSISTENZA` = [{'quote': {'esterna': 1.0}}, {'dal_studi': 60, 'quote': {'assistenza clienti': 1.0}}] — esterna finché il carico è sotto ½ FTE (≈60 studi nel primo anno), poi ruolo interno
- `COP_VENDITA` = [{'quote': {'commerciale SDR': 1.0}}] — SDR assunti sul carico di demo e chiusure (≈45 demo/FTE/mese, 03 T9)
- `AST_ORA_EXT` = 35 — assistenza di primo livello esternalizzata; il ruolo interno costa ≈29 €/h produttiva (03 T6)
- `AST_STRUMENTI` = 25 — helpdesk, metà del range 0–60 €/posto/mese di 03 T6, posti = FTE di assistenza interni
- `ONB_EXT_MAX_ORE` = 160 — un fornitore a tempo pieno: ≈16–30 attivazioni/mese
- `CAN_DEMO_PER_FIRMA` = 3 — conversione demo→contratto ≈33% (esempio dell'imbuto del passo 4: 30–50%)
- `ACQ_FISSO` = 1500 — digitale, materiali e 1–2 eventi di settore l'anno; da ACQ_LAG mesi prima del lancio
- `ACQ_CAC_VAR` = 300 — minimo del range 300–1.500 di 03 T9, perché personale e attivazione sono contati a parte; 0 per i referral (REF_COSTI_RESIDUI)
- `GEA_COMMERCIALISTA` = 4250 — centro del range 2.500–6.000 €/anno
- `GEA_PAGHE` = 35 — centro del range 25–45 €/cedolino
- `GEA_BANCA` = 15 — centro del range 0–30 €/mese
- `GEA_ASSICURAZIONI` = 1250 — centro del range 500–2.000 €/anno
- `GEA_LEGALE_RACCOLTA` = 6500 — centro del range 3.000–10.000 €/round
- `GEA_VARIE` = 0.075 — centro del range 5–10% delle G&A
- `CMP_DPO_SOGLIA` = 50 — interpretazione di 02 («da 50 studi»), DV
- `CMP_RC_OLTRE_200` = 5000 — massimo del range 1,5–5 k€/anno in attesa del broker
- `TEC_AI_APPROV` = lancio — richiesta durante M1 (lead time 2–6 settimane): disponibile al lancio, quando inizia B1
- `INC_METODO` = SDD — addebito SEPA: 0,35 €/incasso (03 T12), il più economico per canoni annuali

Riconciliazioni superate: 792 su 33 esecuzioni.
