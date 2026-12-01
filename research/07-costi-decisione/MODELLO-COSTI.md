# 07 — MODELLO-COSTI (generato da `model_07.py`)

> File generato automaticamente: non modificare a mano. Euro IVA esclusa, cambio 1 € = 1,11 USD. Ogni numero è ricalcolabile con `python3 research/07-costi-decisione/model_07.py`.

## 1. Costi una tantum M0 → M1 → M2 (de-duplicati)

### 1.1 Bundle legali/fiscali delle fonti e de-duplicazione

| Bundle | Tipo | # deliv. | Min | Max | Fonte |
|---|:---:|---:|---:|---:|---|
| 01-A Parere MDR/AI Act + Intended Purpose + prompt/UI + Art.50 + Non-MDSW | V | 5 | 4.000 € | 10.000 € | [01] REPORT §6 |
| 01-B ToS SaaS B2B + clausole L.24/D.Lgs.211 + informativa IA paziente | D | 3 | 3.000 € | 7.000 € | [01] REPORT §6 |
| 02-A Validazione privacy + giuslavorista (Art.4 L.300, Art.11 L.132, base giur. Scribe, TIA) | V | 4 | 3.000 € | 7.000 € | [02] REPORT §8.1 |
| 02-B Kit privacy: DPA, DPIA-template, Reg. Art.30, TOMs, informative paz./lav., clausole Data Act | D | 6 | 3.500 € | 8.000 € | [02] REPORT §8.1 |
| 03-A Validazione commercialista (B2C/B2B, bollo, deleghe STS, export) | V | 4 | 2.000 € | 5.000 € | [03] REPORT §6.1 |
| 03-B Validazione medico-legale (cartella, consenso FEA, FSE 2.0) | V | 3 | 2.000 € | 4.500 € | [03] REPORT §6.1 |
| 03-C Setup intermediario SDI+STS+Cons. | D | 1 | 0 € | 1.500 € | [03] REPORT §6.1 |
| **Somma lorda (= `06` «17,5–43 k€ lordo»)** |  |  | 17.500 € | 43.000 € | [06] §4.4 |
| − De-dup 1: setup intermediario 03-C → €0 ([05b]: A-Cube/Openapi setup €0) |  |  | −0 € | −1.500 € | [05b] §1.3 |
| − De-dup 2: informativa paziente in 02-B già in 01-B (quota 1/6 di 02-B) |  |  | −583,33 € | −1.333,33 € | regola §1.2 |
| **Netto Team (redazione completa)** |  |  | **16.916,67 €** | **40.166,67 €** |  |
| **Netto Lean (V = min…mid; D = 0,5 × min…mid)** |  |  | **13.958,33 €** | **23.645,83 €** | [P-1] |


Voci contate **una sola volta** pur citate in più filoni: Pentest terzo (`02`=`06`), RC Prodotto (`01`=`06`), DPO (`02`=`06`, ricorrente), Google CASA AL1 (`05b`=`06`, ricorrente nei connettori), validazione STS (`03`=`06`).


Durata Lean (founder 1,2 FTE, effort AI-assisted `06`): M1 = 6,61–8,95 mesi; M2 = +2,59–3,61 mesi.

### 1.2 Fabbisogno una tantum per modalità


**Modalità Lean**

| Voce | Min | Max |
|---|---:|---:|
| M1: Sviluppo (founder + agenti AI, cassa) | 0,00 € | 0,00 € |
| M1: Strumenti AI di sviluppo (Max→Ultra) x mesi M1 | 595,82 € | 1.613,43 € |
| M1: Legale/privacy/fiscale ⚖️ (de-duplicato, bozze AI + revisione) | 13.958,33 € | 23.645,83 € |
| M1: RC Prodotto / Tech E&O (1° premio annuo) | 1.500,00 € | 5.000,00 € |
| M1: Migrazione 10 studi pilota (founder, 57 h) | 0,00 € | 0,00 € |
| M2: Strumenti AI di sviluppo x mesi M2 | 233,42 € | 651,11 € |
| M2: Penetration Test terzo (incomprimibile) | 4.000,00 € | 9.000,00 € |
| M2: Migrazione studi 11→50 (Data Ops interno/esterno) | 9.120,00 € | 13.680,00 € |
| M2: Migrazione studi 51→200 (fase matura) | 16.500,00 € | 24.750,00 € |
| **Totale pre-M1 (10 studi)** | **16.054,16 €** | **30.259,26 €** |
| **Totale M1→M2 (fino a 50 studi)** | **13.353,42 €** | **23.331,11 €** |
| **Totale M1→M2 (fino a 200 studi)** | **29.853,42 €** | **48.081,11 €** |
| **Cumulato M0→M2 (50 studi)** | **29.407,57 €** | **53.590,37 €** |
| **Cumulato M0→M2 (200 studi)** | **45.907,57 €** | **78.340,37 €** |


**Modalità Team**

| Voce | Min | Max |
|---|---:|---:|
| M1: Sviluppo 2,5 FTE (2 FS + 0,5 DevOps) x 4–5 mesi | 58.483,33 € | 92.583,33 € |
| M1: Strumenti AI (3 posti Team Premium) x mesi M1 | 1.081,08 € | 1.351,35 € |
| M1: Legale/privacy/fiscale ⚖️ (de-duplicato, redazione completa) | 16.916,67 € | 40.166,67 € |
| M1: RC Prodotto / Tech E&O (1° premio annuo) | 1.500,00 € | 5.000,00 € |
| M1: Migrazione 10 studi pilota | 2.280,00 € | 3.420,00 € |
| M2: Sviluppo 2,75 FTE (2 FS + 0,75 DevOps/SRE) x 2–2,5 mesi | 32.495,83 € | 51.104,17 € |
| M2: Strumenti AI x mesi M2 | 540,54 € | 675,68 € |
| M2: Penetration Test terzo (incomprimibile) | 4.000,00 € | 9.000,00 € |
| M2: Migrazione studi 11→50 | 9.120,00 € | 13.680,00 € |
| M2: Migrazione studi 51→200 (fase matura) | 16.500,00 € | 24.750,00 € |
| **Totale pre-M1 (10 studi)** | **80.261,08 €** | **142.521,35 €** |
| **Totale M1→M2 (fino a 50 studi)** | **46.156,37 €** | **74.459,84 €** |
| **Totale M1→M2 (fino a 200 studi)** | **62.656,37 €** | **99.209,84 €** |
| **Cumulato M0→M2 (50 studi)** | **126.417,45 €** | **216.981,19 €** |
| **Cumulato M0→M2 (200 studi)** | **142.917,45 €** | **241.731,19 €** |


*Esclusi dal fabbisogno una tantum (sono ricorrenti, nel §2 e nella cassa §6): infrastruttura, AI, connettori, DPO, pentest annuale, CASA AL1.*

## 2. Costi ricorrenti consolidati 10 → 20.000 studi (Mix Reale IT 74/20/6)

Formule: `AI(N)` = B1 17,50 €/studio per N < 660, poi B2 interpolato su [04]; `Infra(N)`, `Conn(N)` = interpolazione lineare delle tabelle [05a]/[05b]; `SRE(N)` = FTE [05a] × 6.500 €/mese; `Compliance(N)` = ([02] + [03] + RC [01]) / 12, media min–max, oltre 1.000 studi legge di potenza [S-07].

| Studi | AI | Infra OVH HDS | Connettori | SRE | **COGS diretti/mese** | COGS €/studio | Compliance/mese | **Costo ricorrente €/studio** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 175,00 € | 643,00 € | 116,00 € | 975,00 € | **1.909,00 €** | 190,90 € | 708,33 € | **261,73 €** |
| 50 | 875,00 € | 838,00 € | 259,00 € | 1.300,00 € | **3.272,00 €** | 65,44 € | 1.479,17 € | **95,02 €** |
| 200 | 3.500,00 € | 1.309,00 € | 637,00 € | 2.275,00 € | **7.721,00 €** | 38,60 € | 2.166,67 € | **49,44 €** |
| 1.000 | 16.001,00 € | 3.238,00 € | 601,00 € | 4.875,00 € | **24.715,00 €** | 24,71 € | 3.430,38 € | **28,15 €** |
| 5.000 | 68.543,00 € | 10.601,00 € | 1.882,00 € | 9.750,00 € | **90.776,00 €** | 18,16 € | 5.434,28 € | **19,24 €** |
| 10.000 | 134.670,00 € | 18.305,00 € | 2.989,00 € | 11.916,67 € | **167.880,67 €** | 16,79 € | 6.626,24 € | **17,45 €** |
| 20.000 | 262.159,00 € | 35.342,00 € | 4.161,00 € | 16.250,00 € | **317.912,00 €** | 15,90 € | 8.080,48 € | **16,30 €** |


**Delta di sensitività infrastruttura (AWS Milano vs OVHcloud HDS) e opzione CNPG [05a]:**

| Studi | OVH HDS | AWS Milano | Δ AWS/mese | Δ €/studio | OVH + CNPG (≥5k) |
|---|---:|---:|---:|---:|---:|
| 10 | 643 € | 532 € | -111 € | -11,10 € | — |
| 50 | 838 € | 734 € | -104 € | -2,08 € | — |
| 200 | 1.309 € | 1.355 € | +46 € | 0,23 € | — |
| 1.000 | 3.238 € | 3.586 € | +348 € | 0,35 € | — |
| 5.000 | 10.601 € | 15.986 € | +5.385 € | 1,08 € | 5.862 € |
| 10.000 | 18.305 € | 27.993 € | +9.688 € | 0,97 € | 10.087 € |
| 20.000 | 35.342 € | 53.673 € | +18.331 € | 0,92 € | 18.911 € |


**Compliance ricorrente annua per componente (min–max):**

| Studi | 02 DPO+pentest+legale privacy | 03 manut. fiscale | 01 RC Prodotto | Totale/anno | Natura |
|---|---:|---:|---:|---:|---:|
| 10 | 1.000 €–6.000 € | 1.000 €–2.500 € | 1.500 €–5.000 € | 3.500 €–13.500 € | fonte |
| 50 | 8.500 €–16.000 € | 1.500 €–3.000 € | 1.500 €–5.000 € | 11.500 €–24.000 € | fonte |
| 200 | 13.500 €–26.000 € | 2.000 €–4.000 € | 1.500 €–5.000 € | 17.000 €–35.000 € | fonte |
| 1.000 | 22.000 €–41.000 € | 3.000 €–6.000 € | 2.444 €–7.885 € | 27.444 €–54.885 € | fonte |
| 5.000 | 35.852 €–64.654 € | 4.500 €–9.000 € | 3.984 €–12.433 € | 44.335 €–86.087 € | [S-07] estrap. |
| 10.000 | 44.244 €–78.666 € | 5.359 €–10.717 € | 4.916 €–15.128 € | 54.518 €–104.511 € | [S-07] estrap. |
| 20.000 | 54.600 €–95.715 € | 6.381 €–12.762 € | 6.067 €–18.407 € | 67.048 €–126.883 € | [S-07] estrap. |


**Migrazione chiavi in mano gratuita ([05c], costo variabile per nuovo studio):** fase iniziale (≤50 studi) 228 €–342 €; fase matura 110 €–165 €. Cumulato: 10 studi 2.280 €–3.420 € · 50 11.400 €–17.100 € · 200 27.900 €–41.850 € · 1.000 115.900 €–173.850 €.

## 3. Ricavi, Margine lordo, EBITDA tecnico a regime (ARPA 100 €/mese, modalità Team/Scala)

EBITDA tecnico = Ricavi − COGS diretti − Compliance − Team fisso di prodotto − migrazioni di rimpiazzo churn (1%/mese). **Non include** vendite, marketing, supporto clienti, G&A (fuori perimetro `PLAN.md` §0): l'ultima colonna è lo spazio per coprirli.

| Studi | Ricavi/mese | COGS diretti | Margine lordo | **GM%** | Compliance | Team fisso | Migr. rimpiazzo | **EBITDA tecnico/mese** | EBITDA % | Spazio GTM+supporto €/studio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € | 1.909 € | -909 € | **-90,9%** | 708 € | 15.773 € | 28 € | **-17.419 €** | -1.741,9% | -1.741,92 € |
| 50 | 5.000 € | 3.272 € | 1.728 € | **34,6%** | 1.479 € | 15.418 € | 142 € | **-15.312 €** | -306,2% | -306,24 € |
| 200 | 20.000 € | 7.721 € | 12.279 € | **61,4%** | 2.167 € | 14.353 € | 275 € | **-4.515 €** | -22,6% | -22,58 € |
| 1.000 | 100.000 € | 24.715 € | 75.285 € | **75,3%** | 3.430 € | 19.795 € | 1.375 € | **50.684 €** | 50,7% | 50,68 € |
| 5.000 | 500.000 € | 90.776 € | 409.224 € | **81,8%** | 5.434 € | 26.304 € | 6.875 € | **370.611 €** | 74,1% | 74,12 € |
| 10.000 | 1.000.000 € | 167.881 € | 832.119 € | **83,2%** | 6.626 € | 34.439 € | 13.750 € | **777.304 €** | 77,7% | 77,73 € |
| 20.000 | 2.000.000 € | 317.912 € | 1.682.088 € | **84,1%** | 8.080 € | 50.710 € | 27.500 € | **1.595.798 €** | 79,8% | 79,79 € |


**Modalità Lean fino a M2 (founder non pagato, SRE svolto dal founder, strumenti AI 135,14 €/mese):**

| Studi | Ricavi/mese | COGS diretti (senza SRE) | GM% | Compliance | Strumenti AI | **EBITDA Lean/mese** |
|---|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € | 934 € | 6,6% | 708 € | 135 € | **-806 €** |
| 50 | 5.000 € | 1.972 € | 60,6% | 1.479 € | 135 € | **1.271 €** |
| 200 | 20.000 € | 5.446 € | 72,8% | 2.167 € | 135 € | **11.977 €** |


**Sensitività prezzo (GM% e EBITDA tecnico/mese):**

| Studi | 83,33 €/m (1.000 €/a) | 100 €/m (1.200 €/a) | 125 €/m (1.500 €/a) |
|---|---:|---:|---:|
| 10 | -129,1% · -17.586 € | -90,9% · -17.419 € | -52,7% · -17.169 € |
| 50 | 21,5% · -16.145 € | 34,6% · -15.312 € | 47,6% · -14.062 € |
| 200 | 53,7% · -7.849 € | 61,4% · -4.515 € | 69,1% · 485 € |
| 1.000 | 70,3% · 34.018 € | 75,3% · 50.684 € | 80,2% · 75.684 € |
| 5.000 | 78,2% · 287.278 € | 81,8% · 370.611 € | 85,5% · 495.611 € |
| 10.000 | 79,9% · 610.637 € | 83,2% · 777.304 € | 86,6% · 1.027.304 € |
| 20.000 | 80,9% · 1.262.464 € | 84,1% · 1.595.798 € | 87,3% · 2.095.798 € |

## 4. Sensitività per profilo (Piccolo / Medio / Grande)

Costo variabile del profilo = AI del profilo ([04]) + quota variabile di Infra (driver: visite) e Connettori (driver: fatture), ricavata dalle due equazioni Mix/Medio di [05a]/[05b] [S-07]. Quota fissi = parte fissa di Infra e Connettori + SRE + Compliance, ripartita in parti uguali tra gli N studi. GM contribuzione = (prezzo − costo variabile)/prezzo; GM pieno = (prezzo − costo pieno)/prezzo.


**N = 200 studi**

| Profilo | AI | Infra+Conn. var. | **Costo variabile** | Quota fissi | **Costo pieno** | GM contrib. a 100 € flat | **GM pieno a 100 € flat** | Prezzo min GM pieno 70% | Prezzo per poltrona (46,08 €) | GM pieno per poltrona |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Piccolo | 9,21 € | 1,87 € | **11,08 €** | 28,89 € | **39,97 €** | 88,9% | **60,0%** | 133,25 € | 69,12 € | 42,2% |
| Medio | 30,25 € | 5,14 € | **35,39 €** | 28,89 € | **64,29 €** | 64,6% | **35,7%** | 214,29 € | 161,29 € | 60,1% |
| Grande | 77,23 € | 10,52 € | **87,75 €** | 28,89 € | **116,65 €** | 12,2% | **-16,6%** | 388,82 € | 276,50 € | 57,8% |


**N = 1.000 studi**

| Profilo | AI | Infra+Conn. var. | **Costo variabile** | Quota fissi | **Costo pieno** | GM contrib. a 100 € flat | **GM pieno a 100 € flat** | Prezzo min GM pieno 70% | Prezzo per poltrona (46,08 €) | GM pieno per poltrona |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Piccolo | 8,53 € | 0,50 € | **9,03 €** | 11,34 € | **20,37 €** | 91,0% | **79,6%** | 67,89 € | 69,12 € | 70,5% |
| Medio | 27,54 € | 1,36 € | **28,90 €** | 11,34 € | **40,24 €** | 71,1% | **59,8%** | 134,13 € | 161,29 € | 75,1% |
| Grande | 69,63 € | 2,79 € | **72,41 €** | 11,34 € | **83,75 €** | 27,6% | **16,2%** | 279,17 € | 276,50 € | 69,7% |


**N = 20.000 studi**

| Profilo | AI | Infra+Conn. var. | **Costo variabile** | Quota fissi | **Costo pieno** | GM contrib. a 100 € flat | **GM pieno a 100 € flat** | Prezzo min GM pieno 70% | Prezzo per poltrona (46,08 €) | GM pieno per poltrona |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Piccolo | 7,23 € | 0,89 € | **8,12 €** | 1,75 € | **9,86 €** | 91,9% | **90,1%** | 32,88 € | 69,12 € | 85,7% |
| Medio | 22,31 € | 2,44 € | **24,74 €** | 1,75 € | **26,49 €** | 75,3% | **73,5%** | 88,31 € | 161,29 € | 83,6% |
| Grande | 54,95 € | 4,98 € | **59,93 €** | 1,75 € | **61,68 €** | 40,1% | **38,3%** | 205,61 € | 276,50 € | 77,7% |


Prezzo per poltrona **neutro sui ricavi** rispetto a 100 € flat sul Mix: 100 / 2,17 poltrone medie = **46,08 €/poltrona/mese** (Piccolo 69,12 € · Medio 161,29 € · Grande 276,50 €).

## 5. Break-even operativo N* (EBITDA tecnico ≥ 0, a regime)

| ARPA | N* Lean (founder non pagato) | N* Lean (founder pagato 355 €/gg) | N* Team/Scala |
|---|---:|---:|---:|
| 83,33 € | 38 | 161 | 350 |
| 100,00 € | 26 | 123 | 266 |
| 125,00 € | 18 | 91 | 195 |

## 6. CAC payback (CAC tecnico = migrazione gratuita)

| Caso | CAC tecnico | Costo marginale/mese | Contribuzione/mese | Payback (mesi) | Promo −50% anno 1 | CAC con referral 3→1 anno gratis | Payback referral | Payback + CAC comm. 1.000 € |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Iniziale (N=50) | 285,00 € | 31,87 € | 68,13 € | 4,18 | 12,99 | 685,00 € | 10,05 | 18,86 |
| Iniziale max (N=50) | 342,00 € | 31,87 € | 68,13 € | 5,02 | 13,83 | 742,00 € | 10,89 | 19,70 |
| Matura (N=1.000) | 137,50 € | 18,01 € | 81,99 € | 1,68 | 4,30 | 537,50 € | 6,56 | 13,87 |
| Matura max (N=1.000) | 165,00 € | 18,01 € | 81,99 € | 2,01 | 5,16 | 565,00 € | 6,89 | 14,21 |

## 7. Simulazione di cassa (mese 1 = gennaio 2027; ritmi di default: S1 10, S2/S3 40 studi/mese post-M2)

| Modalità | Mese M1 | Mese M2 | Nuovi studi/mese post-M2 [P-3] | Studi al mese 18 | **Picco cassa 18 mesi** | Picco cassa 48 mesi | Mese flusso ≥ 0 | Mese 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 8 | 12 | 10 | 67,9 | **40.989 €** | 40.989 € | 17 | > 48 |
| S2 — Sviluppo Team da M0 | 5 | 8 | 40 | 391,5 | **274.807 €** | 274.807 € | 17 | 37 |
| S3 — Lean fino a M1, Team da M1+1 | 8 | 11 | 40 | 281,1 | **178.020 €** | 179.103 € | 20 | 40 |


**Serie trimestrale (cassa cumulata, €):**

| Mese | S1 — Sviluppo Lean (founder + agenti AI) | S2 — Sviluppo Team da M0 | S3 — Lean fino a M1, Team da M1+1 |
|---|---:|---:|---:|
| 3 | 0 st · -22.457 € | 0 st · -82.309 € | 0 st · -22.457 € |
| 6 | 0 st · -22.863 € | 10 st · -137.663 € | 0 st · -22.863 € |
| 9 | 10 st · -23.479 € | 50 st · -207.229 € | 10 st · -41.959 € |
| 12 | 10 st · -29.682 € | 167 st · -251.292 € | 50 st · -111.525 € |
| 15 | 39 st · -39.770 € | 281 st · -273.724 € | 167 st · -158.839 € |
| 18 | 68 st · -38.606 € | 392 st · -269.166 € | 281 st · -178.020 € |
| 24 | 122 st · -15.064 € | 603 st · -192.360 € | 499 st · -145.871 € |
| 30 | 174 st · 28.061 € | 801 st · -34.711 € | 704 st · -29.927 € |
| 36 | 222 st · 89.248 € | 989 st · 208.641 € | 896 st · 172.544 € |
| 42 | 268 st · 161.413 € | 1.165 st · 530.988 € | 1.078 st · 453.523 € |
| 48 | 311 st · 256.739 € | 1.331 st · 937.243 € | 1.249 st · 820.022 € |


**CAC commerciale (parametro, non da fonte) → picco di fabbisogno a 48 mesi:**

| CAC commerciale/studio | S1 picco 48m | S2 picco 48m | S3 picco 48m |
|---|---:|---:|---:|
| 0 € | 40.989 € | 274.807 € | 179.103 € |
| 500 € | 77.133 € | 514.597 € | 419.907 € |
| 1.000 € | 152.867 € | 923.160 € | 829.004 € |
| 2.000 € | 463.261 € | 2.262.757 € | 2.139.978 € |

## 8. Sensitività (input → output)

| Scenario | S1 picco 18m | S1 picco 48m | S2 picco 48m | S3 picco 48m | S2 mese 1.000 st. | N* Team | GM% @1.000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Base | 40.989 € | 40.989 € | 274.807 € | 179.103 € | 37 | 266 | 75,3% |
| Churn 3%/mese | 41.202 € | 41.202 € | 280.224 € | 184.520 € | > 48 | 277 | 75,3% |
| AI +30% | 41.924 € | 41.924 € | 283.088 € | 187.385 € | 37 | 288 | 70,5% |
| Acquisizione lenta (−50% studi/mese) | 38.978 € | 39.086 € | 333.063 € | 240.100 € | > 48 | 266 | 75,3% |
| Effort reale +30% (06) | 38.330 € | 41.296 € | 291.646 € | 179.509 € | 38 | 266 | 75,3% |
| Prezzo 83,33 €/m | 44.154 € | 44.154 € | 307.287 € | 211.583 € | 37 | 350 | 70,3% |
| Promo −50% anno 1 su tutti i nuovi | 53.830 € | 62.544 € | 452.833 € | 357.129 € | 37 | 266 | 75,3% |
| Esito MDR Classe IIa (01, valori medi) | 157.106 € | 158.382 € | 398.279 € | 302.575 € | 37 | 266 | 75,3% |

## 9. Mappa cronologica «Cosa · Quanto · Quando»

| Quando | Cosa | Tipo | Quanto (min – max, IVA escl.) | Fonte |
|---|---|---|---:|---|
| Pre-M1 | 01-A Parere MDR/AI Act + Intended Purpose + prompt/UI + Art.50 + Non-MDSW | una tantum | 4.000 € – 10.000 € | [01] REPORT §6 |
| Pre-M1 | 01-B ToS SaaS B2B + clausole L.24/D.Lgs.211 + informativa IA paziente | una tantum | 3.000 € – 7.000 € | [01] REPORT §6 |
| Pre-M1 | 02-A Validazione privacy + giuslavorista (Art.4 L.300, Art.11 L.132, base giur. Scribe, TIA) | una tantum | 3.000 € – 7.000 € | [02] REPORT §8.1 |
| Pre-M1 | 02-B Kit privacy: DPA, DPIA-template, Reg. Art.30, TOMs, informative paz./lav., clausole Data Act | una tantum | 3.500 € – 8.000 € | [02] REPORT §8.1 |
| Pre-M1 | 03-A Validazione commercialista (B2C/B2B, bollo, deleghe STS, export) | una tantum | 2.000 € – 5.000 € | [03] REPORT §6.1 |
| Pre-M1 | 03-B Validazione medico-legale (cartella, consenso FEA, FSE 2.0) | una tantum | 2.000 € – 4.500 € | [03] REPORT §6.1 |
| Pre-M1 | 03-C Setup intermediario SDI+STS+Cons. → **0 €** (de-dup: setup gratuito) | una tantum | 0 € | [05b] |
| Pre-M1 | De-dup informativa paziente (quota 1/6 di 02-B) | una tantum | −583,33 € – −1.333,33 € | 07 §1.2 |
| Pre-M1 | **Totale legale/fiscale netto** (redazione professionale · bozza AI + revisione) | una tantum | 16.916,67 € – 40.166,67 € · 13.958,33 € – 23.645,83 € | 07 |
| Pre-M1 | RC Prodotto / Tech E&O (D.Lgs. 211/2026 applicabile dal 9/12/2026) | annuo | 1.500 € – 5.000 €/anno | [01] |
| Pre-M1 | Sviluppo M1: 145,5–197 gg-p AI-assisted, valore a 310–400 €/gg (esborso di cassa: S1 0 €; S2 vedi §1.3) | una tantum | 45.105 € – 78.800 € | [06] |
| Pre-M1 | Strumenti AI di sviluppo (1 posto Max/Ultra · 3 posti Team Premium) | mensile | 90,09 € – 180,18 € · 270,27 €/mese | [EXT-6] |
| Pre-M1 | Setup connettori (OAuth Google Sensitive, MCPP, Meta Tech Provider, sandbox A-Cube/Openapi) | una tantum | 0 € | [05b] |
| M1 (10 studi) | Infrastruttura OVH HDS pilota (senza · con Business Support HDS) | mensile | 393 € · 643 €/mese | [05a] |
| M1 (10 studi) | AI B1 (17,50 €/studio) | mensile | 175 €/mese | [04] |
| M1 (10 studi) | Connettori pilota (senza · con CASA) | mensile | 52 € · 116 €/mese | [05b] |
| M1 (10 studi) | Manutenzione normativa fiscale / commercialista | annuo | 1.000 € – 2.500 €/anno | [03] |
| M1 (10 studi) | Legale privacy ricorrente (DPO volontario facoltativo) | annuo | 1.000 € – 6.000 €/anno | [02] |
| M1 (10 studi) | Migrazione chiavi in mano 10 studi (228–342 €/studio) | per studio | 2.280 € – 3.420 € | [05c] |
| M1 (10 studi) | SRE 0,15 FTE | mensile | 975 €/mese | [05a] |
| M2 (50–200 studi) | Penetration Test terzo + remediation (P-20) | una tantum | 4.000 € – 9.000 € | [02] |
| M2 (50–200 studi) | Sviluppo M2: 57–79,5 gg-p AI-assisted (310–400 €/gg) | una tantum | 17.670 € – 31.800 € | [06] |
| M2 (50–200 studi) | DPO obbligatorio + pentest annuale + legale privacy (50 → 200 studi) | annuo | 8.500 € – 16.000 € → 13.500 € – 26.000 €/anno | [02] |
| M2 (50–200 studi) | Google CASA AL1 (scope gmail.readonly) | annuo | 610 € – 770 €/anno | [05b] |
| M2 (50–200 studi) | Infrastruttura OVH HDS con Business Support (50 → 200) | mensile | 838 € → 1.309 €/mese | [05a] |
| M2 (50–200 studi) | AI B1 (50 → 200) | mensile | 875 € → 3.500 €/mese | [04] |
| M2 (50–200 studi) | Connettori core incl. CASA (50 → 200) | mensile | 259 € → 637 €/mese | [05b] |
| M2 (50–200 studi) | SRE 0,20 → 0,35 FTE | mensile | 1.300 € → 2.275 €/mese | [05a] |
| M2 (50–200 studi) | Manutenzione fiscale (50 → 200) | annuo | 1.500 € – 3.000 € → 2.000 € – 4.000 €/anno | [03] |
| M2 (50–200 studi) | Migrazione nuovi studi 11→50 · 51→200 | per studio | 9.120 € – 13.680 € · 16.500 € – 24.750 € | [05c] |
| Trigger ≥ 250 | Switch StsPort su WS SOAP STS diretto (build in effort M3; manutenzione) | mensile | 250 € – 400 €/mese (già nella curva connettori) | [05b] |
| Trigger ≥ 200–250 | FEA OTP su Namirial / Aruba (pass-through allo studio) | per firma | 0 € COGS (0,45–0,70 €/firma allo studio) | [05b] |
| Trigger ~400 | Valkey HA + Read Replica | mensile | incluso nella curva infra (200 → 1.000: 1.309 € → 3.238 €/mese) | [05a] |
| Trigger 660 | STT self-hosted faster-whisper su GPU UE HDS (stack B2) | mensile | AI 17,50 € → 16,00 €/studio (660 → 1.000) | [04] |
| Trigger 1.500–2.000 | Cell-based sharding (celle DB aggiuntive) | mensile | incluso nella curva infra (3.238 € a 1.000 → 10.601 € a 5.000) | [05a] |
| Trigger ≥ 5.000 | Google CASA AL2 | annuo | 4.500 €/anno (375 €/mese nei connettori) | [05b] |
| Trigger ≥ 5.000 | Opzione CloudNativePG su OVH HDS (risparmio) | mensile | −4.739 € (5.000) · −16.431 €/mese (20.000) | [05a] |
| M3 (su trigger) | Sviluppo M3: 57,5–83,5 gg-p AI-assisted (310–400 €/gg) | una tantum | 17.825 € – 33.400 € | [06] |
| M3 (on-demand) | 4 adapter on-premise XDENT/OrisDent/Windent/UNO: 31–46 gg-p classici (310–400 €/gg) | una tantum | 9.610 € – 18.400 € | [05c] |
| Opzionale | ISO/IEC 27001 (setup · mantenimento) | una tantum + annuo | 12.000 € – 25.000 € · 3.000 € – 6.000 €/anno | [02] |
| Opzionale v2 | Moduli v2 (FSE 2.0, NRBE, FEQ, compensi, ciclo passivo, POS): 33–48 gg-p | una tantum | 10.230 € – 19.200 € | [06] |
| Condizionale | Scenario MDR Classe IIa (solo se l'esito ⚖️ lo richiede): una tantum · annuo · 12–24 mesi | una tantum + annuo | 47.000 € – 125.000 € · 23.000 € – 55.000 €/anno | [01] |

## 10. Costi, ricavi e margini in funzione degli studi paganti (Mix 74/20/6, a regime)

Prezzo per poltrona 46,08 € × 2,17 poltrone medie = ARPA 99,99 €. Spazio residuo = Ricavi − AI − Infra − Connettori − SRE − Compliance − Team tecnico di prodotto − migrazioni di rimpiazzo churn 1%/mese.


**Prezzo 100,00 €/studio/mese (flat medio)**

| Studi | Ricavi/mese | ARR | AI | Infra | Connettori | SRE | Compliance | Team tecnico | Migr. rimpiazzo | Margine lordo (GM%) | **Spazio residuo/mese** | Spazio €/studio/mese |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € | 12.000 € | 175 € | 643 € | 116 € | 975 € | 708 € | 15.773 € | 28 € | -909 € (-90,9%) | **-17.419 €** | -1.741,92 € |
| 50 | 5.000 € | 60.000 € | 875 € | 838 € | 259 € | 1.300 € | 1.479 € | 15.418 € | 142 € | 1.728 € (34,6%) | **-15.312 €** | -306,24 € |
| 200 | 20.000 € | 240.000 € | 3.500 € | 1.309 € | 637 € | 2.275 € | 2.167 € | 14.353 € | 275 € | 12.279 € (61,4%) | **-4.515 €** | -22,58 € |
| 1.000 | 100.000 € | 1.200.000 € | 16.001 € | 3.238 € | 601 € | 4.875 € | 3.430 € | 19.795 € | 1.375 € | 75.285 € (75,3%) | **50.684 €** | 50,68 € |
| 5.000 | 500.000 € | 6.000.000 € | 68.543 € | 10.601 € | 1.882 € | 9.750 € | 5.434 € | 26.304 € | 6.875 € | 409.224 € (81,8%) | **370.611 €** | 74,12 € |
| 10.000 | 1.000.000 € | 12.000.000 € | 134.670 € | 18.305 € | 2.989 € | 11.917 € | 6.626 € | 34.439 € | 13.750 € | 832.119 € (83,2%) | **777.304 €** | 77,73 € |
| 20.000 | 2.000.000 € | 24.000.000 € | 262.159 € | 35.342 € | 4.161 € | 16.250 € | 8.080 € | 50.710 € | 27.500 € | 1.682.088 € (84,1%) | **1.595.798 €** | 79,79 € |


**Prezzo 46,08 €/poltrona/mese**

| Studi | Ricavi/mese | ARR | AI | Infra | Connettori | SRE | Compliance | Team tecnico | Migr. rimpiazzo | Margine lordo (GM%) | **Spazio residuo/mese** | Spazio €/studio/mese |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € | 11.999 € | 175 € | 643 € | 116 € | 975 € | 708 € | 15.773 € | 28 € | -909 € (-90,9%) | **-17.419 €** | -1.741,93 € |
| 50 | 5.000 € | 59.996 € | 875 € | 838 € | 259 € | 1.300 € | 1.479 € | 15.418 € | 142 € | 1.728 € (34,6%) | **-15.312 €** | -306,24 € |
| 200 | 19.999 € | 239.985 € | 3.500 € | 1.309 € | 637 € | 2.275 € | 2.167 € | 14.353 € | 275 € | 12.278 € (61,4%) | **-4.517 €** | -22,58 € |
| 1.000 | 99.994 € | 1.199.923 € | 16.001 € | 3.238 € | 601 € | 4.875 € | 3.430 € | 19.795 € | 1.375 € | 75.279 € (75,3%) | **50.678 €** | 50,68 € |
| 5.000 | 499.968 € | 5.999.616 € | 68.543 € | 10.601 € | 1.882 € | 9.750 € | 5.434 € | 26.304 € | 6.875 € | 409.192 € (81,8%) | **370.579 €** | 74,12 € |
| 10.000 | 999.936 € | 11.999.232 € | 134.670 € | 18.305 € | 2.989 € | 11.917 € | 6.626 € | 34.439 € | 13.750 € | 832.055 € (83,2%) | **777.240 €** | 77,72 € |
| 20.000 | 1.999.872 € | 23.998.464 € | 262.159 € | 35.342 € | 4.161 € | 16.250 € | 8.080 € | 50.710 € | 27.500 € | 1.681.960 € (84,1%) | **1.595.670 €** | 79,78 € |


Migrazione per nuovo studio ([05c]): 228 € – 342 € (primi 50) · 110 € – 165 € (oltre).

## 11. Fabbisogno di cassa — griglia parametrica (input → output, 48 mesi)

Picco = minimo della cassa cumulata nell'orizzonte indicato. Se «Mese flusso ≥ 0» è «> 48», la cassa cumulata è ancora in discesa al mese 48 e il picco a 48 mesi non è il picco finale.

| Modalità | Studi/mese post-M2 | CAC comm./studio | Promo anno 1 | M1 / M2 | Picco 18m | Picco 48m | Mese flusso ≥ 0 | Studi m18 | Studi m48 | Mese 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 0 € | 0,0% | 8 / 12 | 40.989 € | 40.989 € | 17 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 0 € | 50,0% | 8 / 12 | 53.830 € | 62.544 € | 26 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 500 € | 0,0% | 8 / 12 | 68.606 € | 77.133 € | 24 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 500 € | 50,0% | 8 / 12 | 83.830 € | 150.277 € | 33 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 1.000 € | 0,0% | 8 / 12 | 98.606 € | 152.867 € | 32 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 1.000 € | 50,0% | 8 / 12 | 113.830 € | 293.749 € | 46 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 0 € | 0,0% | 8 / 12 | 42.086 € | 42.086 € | 15 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 0 € | 50,0% | 8 / 12 | 58.061 € | 70.855 € | 26 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 500 € | 0,0% | 8 / 12 | 92.510 € | 106.140 € | 24 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 500 € | 50,0% | 8 / 12 | 118.061 € | 238.040 € | 34 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 1.000 € | 0,0% | 8 / 12 | 152.510 € | 259.578 € | 32 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 1.000 € | 50,0% | 8 / 12 | 178.061 € | 490.569 € | 42 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 0 € | 0,0% | 8 / 12 | 43.621 € | 43.621 € | 15 | 243 | 1.221 | 41 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 0 € | 50,0% | 8 / 12 | 70.114 € | 77.200 € | 23 | 243 | 1.221 | 41 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 500 € | 0,0% | 8 / 12 | 143.911 € | 163.702 € | 23 | 243 | 1.221 | 41 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 500 € | 50,0% | 8 / 12 | 190.114 € | 380.566 € | 32 | 243 | 1.221 | 41 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 1.000 € | 0,0% | 8 / 12 | 263.911 € | 437.715 € | 30 | 243 | 1.221 | 41 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 1.000 € | 50,0% | 8 / 12 | 310.114 € | 840.283 € | 40 | 243 | 1.221 | 41 |
| S2 — Sviluppo Team da M0 | 10 | 0 € | 0,0% | 5 / 8 | 342.521 € | 466.820 € | 40 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 10 | 0 € | 50,0% | 5 / 8 | 375.213 € | 656.697 € | > 48 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 10 | 500 € | 0,0% | 5 / 8 | 392.521 € | 644.505 € | > 48 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 10 | 500 € | 50,0% | 5 / 8 | 425.213 € | 856.697 € | > 48 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 10 | 1.000 € | 0,0% | 5 / 8 | 442.521 € | 844.505 € | > 48 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 10 | 1.000 € | 50,0% | 5 / 8 | 475.213 € | 1.056.697 € | > 48 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 0 € | 0,0% | 5 / 8 | 317.948 € | 333.063 € | 24 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 0 € | 50,0% | 5 / 8 | 377.550 € | 513.769 € | 34 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 500 € | 0,0% | 5 / 8 | 417.948 € | 526.664 € | 32 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 500 € | 50,0% | 5 / 8 | 477.550 € | 818.214 € | 44 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 1.000 € | 0,0% | 5 / 8 | 517.948 € | 811.547 € | 42 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 1.000 € | 50,0% | 5 / 8 | 577.550 € | 1.207.716 € | > 48 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 40 | 0 € | 0,0% | 5 / 8 | 274.807 € | 274.807 € | 17 | 392 | 1.331 | 37 |
| S2 — Sviluppo Team da M0 | 40 | 0 € | 50,0% | 5 / 8 | 382.164 € | 452.833 € | 27 | 392 | 1.331 | 37 |
| S2 — Sviluppo Team da M0 | 40 | 500 € | 0,0% | 5 / 8 | 469.166 € | 514.597 € | 26 | 392 | 1.331 | 37 |
| S2 — Sviluppo Team da M0 | 40 | 500 € | 50,0% | 5 / 8 | 582.164 € | 895.064 € | 36 | 392 | 1.331 | 37 |
| S2 — Sviluppo Team da M0 | 40 | 1.000 € | 0,0% | 5 / 8 | 669.166 € | 923.160 € | 34 | 392 | 1.331 | 37 |
| S2 — Sviluppo Team da M0 | 40 | 1.000 € | 50,0% | 5 / 8 | 782.164 € | 1.516.325 € | 44 | 392 | 1.331 | 37 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 0 € | 0,0% | 8 / 11 | 207.962 € | 371.117 € | 43 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 0 € | 50,0% | 8 / 11 | 226.548 € | 554.833 € | > 48 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 500 € | 0,0% | 8 / 11 | 242.962 € | 545.641 € | > 48 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 500 € | 50,0% | 8 / 11 | 261.548 € | 739.833 € | > 48 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 1.000 € | 0,0% | 8 / 11 | 277.962 € | 730.641 € | > 48 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 1.000 € | 50,0% | 8 / 11 | 296.548 € | 924.833 € | > 48 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 0 € | 0,0% | 8 / 11 | 198.160 € | 240.100 € | 27 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 0 € | 50,0% | 8 / 11 | 230.470 € | 421.056 € | 38 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 500 € | 0,0% | 8 / 11 | 268.160 € | 430.961 € | 35 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 500 € | 50,0% | 8 / 11 | 300.470 € | 722.511 € | 47 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 1.000 € | 0,0% | 8 / 11 | 338.160 € | 715.844 € | 45 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 1.000 € | 50,0% | 8 / 11 | 370.470 € | 1.091.085 € | > 48 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 0 € | 0,0% | 8 / 11 | 178.020 € | 179.103 € | 20 | 281 | 1.249 | 40 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 0 € | 50,0% | 8 / 11 | 237.777 € | 357.129 € | 30 | 281 | 1.249 | 40 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 500 € | 0,0% | 8 / 11 | 318.020 € | 419.907 € | 28 | 281 | 1.249 | 40 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 500 € | 50,0% | 8 / 11 | 377.777 € | 802.610 € | 39 | 281 | 1.249 | 40 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 1.000 € | 0,0% | 8 / 11 | 458.020 € | 829.004 € | 38 | 281 | 1.249 | 40 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 1.000 € | 50,0% | 8 / 11 | 517.777 € | 1.420.621 € | 47 | 281 | 1.249 | 40 |

