# 07 — Modello dei costi e verdetto · SINTESI

**Versione:** v1 · **Data:** 2026-12-01 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, SINTESI `01`–`06` · **Calcoli:** [`model_07.py`](./model_07.py) (13 verifiche automatiche) → [`MODELLO-COSTI.md`](./MODELLO-COSTI.md) · **Dettaglio:** [`REPORT.md`](./REPORT.md) · €, IVA esclusa, 1 € = 1,11 USD, Mix Reale IT 74/20/6.

## 1. Fabbisogno una tantum M0 → M1 → M2 (de-duplicato)

De-duplicazione: Pentest, RC Prodotto, DPO, CASA e validazione STS contati una volta sola; setup dell'intermediario SDI/STS 0 € (`05b` supera `03`); informativa paziente presente sia in `01` sia in `02` (−583 / −1.333 €). Legale netto: **Team 16.917–40.167 €** · **Lean 13.958–23.646 €** (pareri al prezzo pieno; documenti come bozza AI con revisione al 50%, parametro P-1).

| Fase | **Lean** (founder + agenti AI, sviluppo 0 € di cassa) | **Team Standard** (2,5–2,75 FTE, tariffe `06`) |
|---|---:|---:|
| Pre-M1 (10 studi) | **16.054 – 30.259 €** | **80.261 – 142.521 €** |
| M1 → M2 (fino a 50 studi) | 13.353 – 23.331 € | 46.156 – 74.460 € |
| **Cumulato M0 → M2 (50 studi)** | **29.408 – 53.590 €** | **126.417 – 216.981 €** |
| Cumulato M0 → M2 (200 studi, migrazioni incluse) | 45.908 – 78.340 € | 142.917 – 241.731 € |
| Durata M0 → M2 | 9,2 – 12,6 mesi (M1 6,6–9,0) | 6 – 7,5 mesi |
| Voci incomprimibili incluse (⚖️ + RC + Pentest) | 19.458 – 37.646 € | 22.417 – 54.167 € |

## 2. COGS consolidati, ricavi, margine lordo ed EBITDA (ARPA 100 €/mese, modalità Team/Scala)

AI: `04` B1 17,50 €/studio, poi B2 da 660 studi. Infra: `05a` OVH HDS. Connettori: `05b` Lean (WhatsApp e FEA pass-through, 0 €). SRE: `05a` (FTE × 6.500 €). Compliance: `01` + `02` + `03`, con estrapolazione oltre 1.000 studi. L'EBITDA è **tecnico**: esclude vendite, marketing, supporto e G&A; l'ultima colonna è lo spazio che resta per coprirli.

| Studi | AI | Infra | Connett. | SRE | **COGS diretti** | Compliance | **Costo ricorr. €/studio** | **Ricavi** | **Margine lordo (GM%)** | Team fisso | **EBITDA tecnico** | Spazio €/studio |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 175 € | 643 € | 116 € | 975 € | **1.909 €** | 708 € | **261,73 €** | 1.000 € | −909 € (−90,9%) | 15.773 € | **−17.419 €** | −1.741,92 € |
| 50 | 875 € | 838 € | 259 € | 1.300 € | **3.272 €** | 1.479 € | **95,02 €** | 5.000 € | 1.728 € (34,6%) | 15.418 € | **−15.312 €** | −306,24 € |
| 200 | 3.500 € | 1.309 € | 637 € | 2.275 € | **7.721 €** | 2.167 € | **49,44 €** | 20.000 € | 12.279 € (61,4%) | 14.353 € | **−4.515 €** | −22,58 € |
| 1.000 | 16.001 € | 3.238 € | 601 € | 4.875 € | **24.715 €** | 3.430 € | **28,15 €** | 100.000 € | 75.285 € (75,3%) | 19.795 € | **50.684 €** | 50,68 € |
| 5.000 | 68.543 € | 10.601 € | 1.882 € | 9.750 € | **90.776 €** | 5.434 € | **19,24 €** | 500.000 € | 409.224 € (81,8%) | 26.304 € | **370.611 €** | 74,12 € |
| 10.000 | 134.670 € | 18.305 € | 2.989 € | 11.917 € | **167.881 €** | 6.626 € | **17,45 €** | 1.000.000 € | 832.119 € (83,2%) | 34.439 € | **777.304 €** | 77,73 € |
| 20.000 | 262.159 € | 35.342 € | 4.161 € | 16.250 € | **317.912 €** | 8.080 € | **16,30 €** | 2.000.000 € | 1.682.088 € (84,1%) | 50.710 € | **1.595.798 €** | 79,79 € |

- **Modalità Lean** (founder non pagato, SRE fatto dal founder): EBITDA −806 €/mese a 10 studi, **+1.271 €/mese a 50**, +11.977 €/mese a 200.
- **AWS Milano** invece di OVH: da −111 €/mese a 10 studi fino a +18.331 €/mese a 20.000 studi (+0,92 €/studio). Non cambia il verdetto.
- **Migrazione gratuita** (`05c`): 228–342 €/studio per i primi 50, poi 110–165 €. Cumulato: 2,3–3,4 k€ (10 studi) · 11,4–17,1 k€ (50) · 27,9–41,9 k€ (200) · 115,9–173,9 k€ (1.000).

## 3. Pricing per profilo, competitor e break-even

**Listini d'ingresso pubblicati** (Infodent 8-9/2025, IVA esclusa): XDENT da 29,00 €/mese · OrisDent Q da 35,50 · UNO da 60,00 · **AlfaDocs da 69,00** (sul sito solo preventivo, AI Scribe a parte) · **OrisDent Air da 71,50**. Il flat Toof a 100 € è +45% sopra AlfaDocs e +40% sopra OrisDent Air.

| Profilo | Costo pieno a 200 studi · GM a 100 € flat | Costo pieno a 1.000 studi · GM a 100 € flat | GM a 20.000 studi | **46,08 €/poltrona** (neutro sui ricavi) · GM a 1.000 studi |
|---|---|---|---:|---|
| Piccolo (1–2 poltrone) | 39,97 € · **60,0%** | 20,37 € · **79,6%** | 90,1% | **69,12 €** · 70,5% |
| Medio (3–4) | 64,29 € · **35,7%** | 40,24 € · **59,8%** | 73,5% | **161,29 €** · 75,1% |
| Grande (5+) | 116,65 € · **−16,6%** | 83,75 € · **16,2%** | 38,3% | **276,50 €** · 69,7% |

**Verdetto pricing.** Il flat a ~100 € **non regge sugli studi Grandi**: solo l'AI costa 77,23 € al mese, e il flat espone a selezione avversa, perché attira proprio gli studi con più carico AI. Il prezzo per poltrona di 46,08 € (100 € ÷ 2,17 poltrone medie) dà lo stesso ricavo medio. Porta tutti i profili a un margine lordo pieno di almeno il 69,7% a 1.000 studi, e il profilo Piccolo resta allineato ad AlfaDocs e OrisDent Air.

| Break-even operativo N* (studi paganti) | 83,33 €/mese | **100 €/mese** | 125 €/mese |
|---|---:|---:|---:|
| Lean, founder non pagato | 38 | **26** | 18 |
| Lean «sostenibile», founder pagato 355 €/gg | 161 | **123** | 91 |
| Team/Scala | 350 | **266** | 195 |

**Rientro del costo di acquisizione** (CAC = migrazione gratuita; contribuzione = 100 € − costo marginale):

| Caso | Mesi per rientrare |
|---|---:|
| Base | **4,2** (studi 1–50) · **1,7** (a 1.000 studi) |
| Promo −50% anno 1 | 13,0 · 4,3 |
| Referral «invita 3 = 1 anno gratis» (+400 € di ricavo perso per nuovo studio) | 10,1 · 6,6 |
| Con 1.000 € di CAC commerciale | 18,9 · 13,9 |

## 4. Cassa e verdetto Bootstrap vs Raccolta

Ipotesi della simulazione: mese 1 = gennaio 2027; 10 studi pilota paganti da M1; dopo M2 +10 studi/mese in Lean e +40 con raccolta (parametro P-3); churn 1%/mese; CAC commerciale 0.

| Strada | M1 / M2 | Studi al mese 18 | **Picco di cassa negativo (18 mesi)** | Flusso ≥ 0 | 1.000 studi | Con CAC comm. 500 € / 1.000 € (48 mesi) |
|---|---|---:|---:|---|---|---|
| **A — Bootstrap Lean** (0% diluizione) | mese 8 / 12 | 68 | **40.989 €** | mese 17 | oltre il mese 48 (311 studi) | 77 k€ / 153 k€ |
| **B — Raccolta subito** (Team da M0) | 5 / 8 | 392 | **274.807 €** | mese 17 | mese 37 | 515 k€ / 923 k€ |
| **B' — Raccolta post-M1** (10 paganti) | 8 / 11 | 281 | **178.020 €** (179.103 € a 48 mesi) | mese 20 | mese 40 | 420 k€ / 829 k€ |

**Sensitività sui rischi.** Picco di cassa a 48 mesi; N* Team e margine lordo a 1.000 studi.

| Scenario | Strada A | Strada B | Strada B' | N* Team | GM% a 1.000 studi |
|---|---:|---:|---:|---:|---:|
| Base | 41,0 k€ | 274,8 k€ | 179,1 k€ | 266 | 75,3% |
| Churn 3% | 41,2 k€ | 280,2 k€ | 184,5 k€ | 277 | 75,3% |
| AI +30% | 41,9 k€ | 283,1 k€ | 187,4 k€ | 288 | 70,5% |
| Acquisizione −50% | 39,1 k€ | 333,1 k€ | 240,1 k€ | 266 | 75,3% |
| Effort +30% | 41,3 k€ | 291,6 k€ | 179,5 k€ | 266 | 75,3% |
| Prezzo 83,33 € | 44,2 k€ | 307,3 k€ | 211,6 k€ | 350 | 70,3% |
| Promo −50% anno 1 | 62,5 k€ | 452,8 k€ | 357,1 k€ | 266 | 75,3% |
| **MDR Classe IIa** | **158,4 k€** | 398,3 k€ | 302,6 k€ | 266 | 75,3% |

**VERDETTO NUMERICO**

1. **Bootstrap Lean fino a M1, poi raccolta post-M1 (strada B').** Il founder finanzia **23,6 k€** fino a M1 (mese 8). Poi raccoglie **155,5 k€** con CAC commerciale 0. Se il CAC commerciale, misurato sui primi studi, vale 500 € o 1.000 €, il picco B' sale a **0,42 M€ o 0,83 M€**. Con un buffer del 25%: **0,22 / 0,52 / 1,04 M€**.
2. **Raccogliere subito (strada B) costa 95,7 k€ di cassa in più** di B' e anticipa M2 e i 1.000 studi di soli 3 mesi. Inoltre si raccoglie senza prova di domanda e senza le validazioni ⚖️ chiuse.
3. **Soglie di capitale del founder:**

   | Capitale disponibile | Strada consigliata |
   |---|---|
   | ≥ 65 k€ più sostentamento personale per ~17 mesi | Strada A completa, 0% diluizione: flusso ≥ 0 dal mese 17, cassa cumulata positiva dal mese 27. La raccolta serve solo per la velocità. |
   | 24–65 k€ | Lean fino a M1, poi raccolta B'. |
   | < 24 k€ | Capitale esterno già prima di M1, oppure perimetro ridotto a M1-Alpha (`06`). |
   | Esito MDR Classe IIa | Raccolta obbligata in ogni caso. |

4. **Variabili che ribaltano il verdetto.**
   - L'**esito ⚖️ MDR** è da validare per primo, perché porta il fabbisogno Lean da 41 a 158 k€.
   - Il **CAC commerciale** moltiplica la raccolta da 2 a 5 volte.
   - Le **promo generalizzate** aggiungono 178 k€ alle strade B e B': vanno usate in modo mirato.
   - AI +30%, churn al 3% ed effort +30% spostano la cassa di meno di 17 k€ in tutte e tre le strade.

## Input e proposte per il coordinamento
- **`ASSUNZIONI.md` §13 (tariffe):** 355 €/gg per un Full-Stack dipendente, 387,5 €/gg per un DevOps dipendente, 6.500 €/mese/FTE per l'SRE.
- **`ASSUNZIONI.md` §12 (prezzo):** aggiungere la variante a 46,08 €/poltrona/mese e il benchmark dei competitor.
- **`05c`:** il costo di migrazione per 200 studi va corretto a 27,9–41,9 k€.
- **`STATE.md`:** non è stato toccato da questo filone (scrittura solo in `07`); lo aggiorna il coordinamento al G3.
