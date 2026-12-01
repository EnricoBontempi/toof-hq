# 07 — Modello dei costi · SINTESI

**Versione:** v2 (revisione di neutralità) · **Data:** 2026-12-01 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, SINTESI `01`–`06` · **Calcoli:** [`model_07.py`](./model_07.py) → [`MODELLO-COSTI.md`](./MODELLO-COSTI.md) · **Dettaglio:** [`REPORT.md`](./REPORT.md)

Tutti gli importi sono in euro, IVA esclusa, con cambio 1 € = 1,11 USD e Mix Reale IT 74/20/6.

> **Natura del documento.**
> - Il documento riporta solo quantità, tempi e relazioni input → output.
> - Non contiene raccomandazioni, classifiche tra modalità operative o ipotesi su chi finanzia il progetto.
> - S1, S2 e S3 sono modalità di **esecuzione** (chi sviluppa e quando), non modalità di finanziamento.
> - I parametri senza fonte primaria sono marcati `[P-x]` e mostrati sempre su più valori.

## 1. Fabbisogno una tantum M0 → M1 → M2 (de-duplicato)

**De-duplicazione delle voci presenti in più filoni:**
- Pentest, RC Prodotto, DPO, CASA e validazione STS sono contati una sola volta.
- Il setup dell'intermediario SDI/STS vale 0 €: il dato di `05b` sostituisce quello di `03`.
- L'informativa al paziente compare sia in `01` sia in `02`: si toglie la quota di `02` (−583,33 / −1.333,33 €).

**Legale netto:**
- Redazione professionale completa: **16.916,67–40.166,67 €**.
- Bozza AI con revisione e firma: **13.958,33–23.645,83 €**. I pareri restano a prezzo pieno; i documenti sono al 50% (`[P-1]`).

| Fase | Modalità Lean (founder + agenti AI; sviluppo 0 € di cassa) | Modalità Team (2,5–2,75 FTE dipendenti, tariffe `06`) |
|---|---:|---:|
| Pre-M1 (10 studi) | 16.054,16 – 30.259,26 € | 80.261,08 – 142.521,35 € |
| M1 → M2 (fino a 50 studi) | 13.353,42 – 23.331,11 € | 46.156,37 – 74.459,84 € |
| Cumulato M0 → M2 (50 studi) | 29.407,57 – 53.590,37 € | 126.417,45 – 216.981,19 € |
| Cumulato M0 → M2 (200 studi, migrazioni incluse) | 45.907,57 – 78.340,37 € | 142.917,45 – 241.731,19 € |
| Durata M0 → M2 | 9,2 – 12,6 mesi | 6 – 7,5 mesi |

## 2. Mappa cronologica «Cosa · Quanto · Quando»

Ogni riga riporta la voce, l'importo minimo–massimo della fonte e il momento in cui il costo si attiva:
- **Pre-M1:** prima di trattare dati reali dei pazienti.
- **M1:** pilota con 10 studi.
- **M2:** vendita a 50–200 studi.
- **Trigger:** soglie di scala da `05a`, `05b` e `04`.

Le voci «incluso nella curva» sono già dentro i costi ricorrenti del §3 e non vanno sommate una seconda volta.

| Quando | Cosa | Tipo | Quanto (min – max) | Fonte |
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

## 3. Costi, ricavi e margini in funzione degli studi paganti (a regime)

**Ricavi.** Ci sono due strutture di prezzo:
- 100 €/studio/mese (flat medio, `ASSUNZIONI` §12);
- **46,08 €/poltrona/mese**, che con 2,17 poltrone medie dà ARPA 99,99 €.

**Costi:**
- **Variabili:** AI (`04`: B1 17,50 €/studio, B2 da 660 studi), infrastruttura cloud (`05a` OVH HDS), connettori (`05b`; WhatsApp e FEA pass-through a 0 €), migrazione di rimpiazzo del churn 1%/mese (`05c`).
- **Fissi o semi-fissi:** compliance (`01` + `02` + `03`), SRE (`05a`), team tecnico di prodotto (2,0 / 3,0 / 4,0 FTE, `06` e `[S-07]`).

**Spazio residuo** = Ricavi − tutti i costi sopra. È l'importo disponibile per Sales, Marketing, Supporto e G&A, che non sono modellati.

| Studi | Ricavi/mese (100 € · 46,08 €/poltr.) | ARR (100 € · poltr.) | AI | Infra cloud | Connettori | Compliance | SRE | Team tecnico | Migr. rimpiazzo churn 1% | Margine lordo € (GM%) (100 € · poltr.) | Spazio residuo/mese (100 € · poltr.) | Spazio €/studio/mese (100 € · poltr.) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € · 1.000 € | 12.000 € · 11.999 € | 175 € | 643 € | 116 € | 708 € | 975 € | 15.773 € | 28 € | -909 € (-90,9%) · -909 € (-90,9%) | **-17.419 €** · -17.419 € | -1.741,92 € · -1.741,93 € |
| 50 | 5.000 € · 5.000 € | 60.000 € · 59.996 € | 875 € | 838 € | 259 € | 1.479 € | 1.300 € | 15.418 € | 142 € | 1.728 € (34,6%) · 1.728 € (34,6%) | **-15.312 €** · -15.312 € | -306,24 € · -306,24 € |
| 200 | 20.000 € · 19.999 € | 240.000 € · 239.985 € | 3.500 € | 1.309 € | 637 € | 2.167 € | 2.275 € | 14.353 € | 275 € | 12.279 € (61,4%) · 12.278 € (61,4%) | **-4.515 €** · -4.517 € | -22,58 € · -22,58 € |
| 1.000 | 100.000 € · 99.994 € | 1.200.000 € · 1.199.923 € | 16.001 € | 3.238 € | 601 € | 3.430 € | 4.875 € | 19.795 € | 1.375 € | 75.285 € (75,3%) · 75.279 € (75,3%) | **50.684 €** · 50.678 € | 50,68 € · 50,68 € |
| 5.000 | 500.000 € · 499.968 € | 6.000.000 € · 5.999.616 € | 68.543 € | 10.601 € | 1.882 € | 5.434 € | 9.750 € | 26.304 € | 6.875 € | 409.224 € (81,8%) · 409.192 € (81,8%) | **370.611 €** · 370.579 € | 74,12 € · 74,12 € |
| 10.000 | 1.000.000 € · 999.936 € | 12.000.000 € · 11.999.232 € | 134.670 € | 18.305 € | 2.989 € | 6.626 € | 11.917 € | 34.439 € | 13.750 € | 832.119 € (83,2%) · 832.055 € (83,2%) | **777.304 €** · 777.240 € | 77,73 € · 77,72 € |
| 20.000 | 2.000.000 € · 1.999.872 € | 24.000.000 € · 23.998.464 € | 262.159 € | 35.342 € | 4.161 € | 8.080 € | 16.250 € | 50.710 € | 27.500 € | 1.682.088 € (84,1%) · 1.681.960 € (84,1%) | **1.595.798 €** · 1.595.670 € | 79,79 € · 79,78 € |

Costo per **nuovo** studio migrato (`05c`): 228–342 € per i primi 50 studi, 110–165 € oltre.

**Per profilo** (costo pieno €/studio/mese · GM pieno):

| Profilo | Ricavo a 100 € flat | Ricavo a 46,08 €/poltrona | Costo pieno a 200 studi | Costo pieno a 1.000 studi | Costo pieno a 20.000 studi | GM a 1.000 studi (100 € flat · per poltrona) |
|---|---:|---:|---:|---:|---:|---:|
| Piccolo (1,5 poltrone) | 100,00 € | 69,12 € | 39,97 € | 20,37 € | 9,86 € | 79,6% · 70,5% |
| Medio (3,5) | 100,00 € | 161,28 € | 64,29 € | 40,24 € | 26,49 € | 59,8% · 75,1% |
| Grande (6) | 100,00 € | 276,48 € | 116,65 € | 83,75 € | 61,68 € | 16,2% · 69,7% |

**Listini d'ingresso dei competitor** (Infodent 8-9/2025, «a partire da», IVA esclusa):

| Gestionale | Prezzo d'ingresso | Nota |
|---|---:|---|
| XDENT | 29,00 €/mese | |
| OrisDent Q | 35,50 €/mese | |
| UNO | 60,00 €/mese | |
| AlfaDocs | 69,00 €/mese | sito: «su preventivo»; AI Scribe è un modulo a parte |
| OrisDent Air | 71,50 €/mese | |
| Windent | 750,00 € | tipo di prezzo non specificato |

**Break-even operativo N\*** (spazio residuo ≥ 0; esclude Sales, Marketing, Supporto e G&A):

| Prezzo | Lean, founder non retribuito | Lean, founder a 355 €/gg | Team |
|---|---:|---:|---:|
| 83,33 € | 38 | 161 | 350 |
| 100 € | 26 | 123 | 266 |
| 125 € | 18 | 91 | 195 |

**Rientro del CAC tecnico** (migrazione gratuita; contribuzione = 100 € − costo marginale):

| Caso | Fase iniziale (N=50) | Fase matura (N=1.000) |
|---|---:|---:|
| Base | 4,18 mesi | 1,68 mesi |
| Promo −50% anno 1 | 12,99 | 4,30 |
| Referral «invita 3 = 1 anno gratis» | 10,05 | 6,56 |
| + CAC commerciale 1.000 € | 18,86 | 13,87 |

## 4. Scenari di cassa e crescita (input → output, orizzonte 48 mesi, mese 1 = gennaio 2027)

**Modalità operative:**
- **S1:** sviluppo Lean; founder non retribuito; SRE retribuito oltre 200 studi.
- **S2:** sviluppo Team da M0.
- **S3:** Lean fino a M1, poi Team.

**Ipotesi comuni:**
- 10 studi pilota da M1;
- churn 1%/mese dopo M2 (`[P-2]`);
- ARPA 100 €.

**Parametri variati:**
- studi/mese dopo M2 (`[P-3]`): 10, 20, 40;
- CAC commerciale (`[P-4]`): 0, 500, 1.000 €;
- promo di lancio: 0% oppure −50% nel primo anno.

**Picco = minimo della cassa cumulata.** Se il flusso diventa ≥ 0 solo dopo il mese 48 (riga «> 48» più sotto), la cassa a 48 mesi è ancora in discesa.

**Picco del fabbisogno di cassa a 48 mesi — senza promo**

| Modalità | Studi/mese post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
|---|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 40.989 € | 77.133 € | 152.867 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 42.086 € | 106.140 € | 259.578 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 43.621 € | 163.702 € | 437.715 € |
| S2 — Sviluppo Team da M0 | 10 | 466.820 € | 644.505 € | 844.505 € |
| S2 — Sviluppo Team da M0 | 20 | 333.063 € | 526.664 € | 811.547 € |
| S2 — Sviluppo Team da M0 | 40 | 274.807 € | 514.597 € | 923.160 € |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 371.117 € | 545.641 € | 730.641 € |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 240.100 € | 430.961 € | 715.844 € |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 179.103 € | 419.907 € | 829.004 € |

**Picco del fabbisogno di cassa a 48 mesi — promo −50% anno 1**

| Modalità | Studi/mese post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
|---|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 62.544 € | 150.277 € | 293.749 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 70.855 € | 238.040 € | 490.569 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 77.200 € | 380.566 € | 840.283 € |
| S2 — Sviluppo Team da M0 | 10 | 656.697 € | 856.697 € | 1.056.697 € |
| S2 — Sviluppo Team da M0 | 20 | 513.769 € | 818.214 € | 1.207.716 € |
| S2 — Sviluppo Team da M0 | 40 | 452.833 € | 895.064 € | 1.516.325 € |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 554.833 € | 739.833 € | 924.833 € |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 421.056 € | 722.511 € | 1.091.085 € |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 357.129 € | 802.610 € | 1.420.621 € |

**Picco del fabbisogno di cassa a 18 mesi — senza promo**

| Modalità | Studi/mese post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
|---|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 40.989 € | 68.606 € | 98.606 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 42.086 € | 92.510 € | 152.510 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 43.621 € | 143.911 € | 263.911 € |
| S2 — Sviluppo Team da M0 | 10 | 342.521 € | 392.521 € | 442.521 € |
| S2 — Sviluppo Team da M0 | 20 | 317.948 € | 417.948 € | 517.948 € |
| S2 — Sviluppo Team da M0 | 40 | 274.807 € | 469.166 € | 669.166 € |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 207.962 € | 242.962 € | 277.962 € |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 198.160 € | 268.160 € | 338.160 € |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 178.020 € | 318.020 € | 458.020 € |

**Primo mese con flusso mensile ≥ 0 — senza promo**

| Modalità | Studi/mese post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
|---|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 17 | 24 | 32 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 15 | 24 | 32 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 15 | 23 | 30 |
| S2 — Sviluppo Team da M0 | 10 | 40 | > 48 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 24 | 32 | 42 |
| S2 — Sviluppo Team da M0 | 40 | 17 | 26 | 34 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 43 | > 48 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 27 | 35 | 45 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 20 | 28 | 38 |

**Crescita risultante (CAC 0, senza promo)**

| Modalità | Studi/mese post-M2 | M1 / M2 (mese) | Studi al mese 18 | Studi al mese 48 | Mese 1.000 studi |
|---|---:|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 8 / 12 | 68 | 311 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 8 / 12 | 126 | 614 | > 48 |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 8 / 12 | 243 | 1.221 | 41 |
| S2 — Sviluppo Team da M0 | 10 | 5 / 8 | 105 | 338 | > 48 |
| S2 — Sviluppo Team da M0 | 20 | 5 / 8 | 200 | 669 | > 48 |
| S2 — Sviluppo Team da M0 | 40 | 5 / 8 | 392 | 1.331 | 37 |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 8 / 11 | 77 | 317 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 8 / 11 | 145 | 628 | > 48 |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 8 / 11 | 281 | 1.249 | 40 |

## 5. Sensitività (input → output)

| Input variato | S1 picco 18m | S1 picco 48m | S2 picco 48m* | S3 picco 48m* | S2 mese 1.000 studi | N* Team | GM% a 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|
| Base | 40.989 € | 40.989 € | 274.807 € | 179.103 € | 37 | 266 | 75,3% |
| Churn 3%/mese | 41.202 € | 41.202 € | 280.224 € | 184.520 € | > 48 | 277 | 75,3% |
| Costo AI +30% | 41.924 € | 41.924 € | 283.088 € | 187.385 € | 37 | 288 | 70,5% |
| Studi/mese −50% | 38.978 € | 39.086 € | 333.063 € | 240.100 € | > 48 | 266 | 75,3% |
| Effort `06` +30% | 38.330 € | 41.296 € | 291.646 € | 179.509 € | 38 | 266 | 75,3% |
| Prezzo 83,33 €/mese | 44.154 € | 44.154 € | 307.287 € | 211.583 € | 37 | 350 | 70,3% |
| Promo −50% anno 1 | 53.830 € | 62.544 € | 452.833 € | 357.129 € | 37 | 266 | 75,3% |
| Esito MDR Classe IIa (`01`, medie: +86.000 € una tantum, +39.000 €/anno) | 157.106 € | 158.382 € | 398.279 € | 302.575 € | 37 | 266 | 75,3% |

\* S1 con 10 studi/mese; S2 e S3 con 40 studi/mese.

## 6. Parametri senza fonte primaria e limiti
- **Parametri `[P-x]`:**
  - P-1: revisione legale = 50% della redazione;
  - P-2: churn;
  - P-3: studi/mese;
  - P-4: CAC commerciale;
  - P-5: ARPA.
- **Estrapolazioni `[S-07]`:** compliance oltre 1.000 studi; team tecnico a ≥ 5.000 studi; ripartizione fisso/variabile per profilo.
- **Costi esclusi:** Sales, Marketing, Supporto, G&A, imposte e commissioni d'incasso. Lo «spazio residuo» li deve coprire.
- **Listini competitor:** sono prezzi d'ingresso dichiarati dai produttori, non costi totali per studio.
- **Non stimati:** capitale disponibile, fonti di finanziamento, valutazioni e diluizione sono fuori dal modello.
