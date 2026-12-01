# 07 — Modello dei costi · REPORT

**Versione:** v2 (revisione di neutralità: nessuna raccomandazione, nessuna ipotesi su chi finanzia) · **Data:** 2026-12-01 · **Basi:** `PLAN.md` v2 §5 (filone 07), `ASSUNZIONI.md` v1, `DECISIONI.md` (D-000…D-008), SINTESI e REPORT di `01`, `02`, `03`, `04`, `05a`, `05b`, `05c`, `06` · **Calcoli:** [`model_07.py`](./model_07.py) → [`MODELLO-COSTI.md`](./MODELLO-COSTI.md) (tutte le tabelle complete) · **Fonti:** [`fonti.md`](./fonti.md)

> Tutti i valori sono in **euro IVA esclusa**, cambio **1 € = 1,11 USD** (D-007). Ogni numero di questo report è prodotto da `python3 research/07-costi-decisione/model_07.py`, che prima esegue verifiche automatiche di coerenza con le fonti (es. la somma lorda legale deve dare esattamente i 17.500–43.000 € di `06`; il costo AI B1 per profilo deve ridare 17,50 € sul Mix). Se un controllo fallisce lo script si ferma.

---

## 0. Metodo, convenzioni e cosa NON è nel modello

### 0.1 Natura dei numeri

| Marca | Significato | Esempi |
|---|---|---|
| `[01]`…`[06]` | Dato preso tale e quale da un filone a monte | Infra OVH HDS, costo AI B1/B2, effort `06` |
| `[EXT-x]` | Fonte esterna primaria (vedi `fonti.md`) | Listini Infodent 2025, prezzi Claude |
| `[S-07]` | Stima di 07 con **formula esplicita** derivata solo da dati di fonte | Estrapolazione compliance oltre 1.000 studi; ripartizione fisso/variabile per profilo |
| `[P-x]` | **Parametro di scenario**: non esiste un dato, è una leva di decisione mostrata sempre con sensitività | Ritmo di acquisizione, churn, CAC commerciale, quota di sola revisione legale |

### 0.2 Parametri di scenario (gli unici numeri non di fonte)

| ID | Parametro | Valore base | Sensitività | Perché serve |
|---|---|---|---|---|
| P-1 | Costo di sola revisione/firma su bozza AI rispetto alla redazione professionale | 50% | 30–100% (al 100% Lean = Team sulle voci D) | Modalità Lean, voci documentali `⚖️` |
| P-2 | Churn mensile studi | 1%/mese | 3%/mese | Rimpiazzo migrazioni, cassa |
| P-3 | Nuovi studi/mese dopo M2 | 10 · 20 · 40 (griglia §7) | −50% (§8) | Cassa, tempo per 1.000 studi |
| P-4 | CAC commerciale (vendite/marketing) per studio | 0 € | 500 · 1.000 € (griglia §7; 2.000 € in `MODELLO-COSTI.md` §7) | Fabbisogno di cassa |
| P-5 | ARPA | 100 €/mese (= 1.200 €/anno, `ASSUNZIONI` §12) | 83,33 · 125 €/mese | Ricavi |

### 0.3 Fuori dal modello (dichiarato)
- **Vendite, marketing, supporto clienti di 1° livello, G&A, stipendio del founder in Lean, imposte, commissioni d'incasso**: nessuna fonte nei filoni 01–06 e fuori perimetro `PLAN.md` §0. L'EBITDA calcolato è quindi un **EBITDA tecnico**; per ogni scala si riporta lo **spazio €/studio/mese** che resta per coprirli.
- **Capitale disponibile, fonti di finanziamento, valutazioni, diluizione**: fuori dal modello. Il documento riporta solo fabbisogni di cassa e tempi in funzione di parametri espliciti, senza raccomandazioni né classifiche tra modalità.

---

## 1. Costi una tantum consolidati e de-duplicati (M0 → M1 → M2)

### 1.1 Inventario delle voci una tantum nei filoni

| Filone | Voci una tantum dichiarate | Range fonte |
|---|---|---:|
| `01` | Parere MDR/AI Act + Intended Purpose (4–10 k€); ToS SaaS + clausole responsabilità + informativa IA (3–7 k€) | 7.000–17.000 € |
| `02` | Validazione privacy+giuslavorista (3–7 k€); Kit privacy DPA/DPIA/Art.30/TOMs/informative/Data Act (3,5–8 k€); Pentest iniziale (4–9 k€) | 10.500–24.000 € |
| `03` | Commercialista (2–5 k€); Medico-legale (2–4,5 k€); Setup intermediario SDI/STS (0–1,5 k€) | 4.000–11.000 € |
| `05b` | Setup connettori (OAuth Google Sensitive, MCPP, Meta Tech Provider, sandbox A-Cube/Openapi, accreditamento WS MEF) | **0 €** |
| `05c` | Migrazione chiavi in mano (costo per studio, variabile) | 228–342 € → 110–165 €/studio |
| `06` | Ripete le voci 01–03 come «17,5–43 k€ lordo, sinergie in 07»; Pentest 4–9 k€; RC Prodotto; CASA AL1 | — (duplicati) |

### 1.2 Regole di de-duplicazione (esplicite e riproducibili)

1. **Stessa voce citata in più filoni → contata una volta.** Pentest terzo (`02` = `06`), RC Prodotto (`01` = `06`), DPO (`02` = `06`, ricorrente), Google CASA AL1 (`05b` = `06`, ricorrente nei connettori), validazione STS (`03` = `06`).
2. **Voce superata da un filone più recente → si usa il più recente.** Setup intermediario SDI+STS: `03` lo stimava 0–1.500 €, `05b` (provider scelto: A-Cube, setup e sandbox gratuiti) lo porta a **0 €** → de-dup 0–1.500 €.
3. **Stesso deliverable dentro due bundle → si elimina la quota minore.** Ogni bundle è ripartito in parti uguali tra i deliverable che la fonte elenca. L'informativa al paziente compare sia in `01-B` (informativa IA, quota 1/3 = 1.000–2.333 €) sia in `02-B` (informative pazienti, quota 1/6 = 583–1.333 €): si elimina la quota di `02-B`.
4. **Sovrapposizioni parziali non quantificabili → non si de-duplica** (scelta prudente): clausole Data Act (`02-B`) dentro il contratto SaaS (`01-B`); validazione medico-legale (`03-B`) «coordinabile» con il parere `01-A`; sconto per incarico unico allo stesso studio legale (citato da `02` senza importo).

| Bundle | Tipo | Min | Max |
|---|:---:|---:|---:|
| 01-A Parere MDR/AI Act + Intended Purpose + prompt/UI + Art.50 + Non-MDSW | V | 4.000 € | 10.000 € |
| 01-B ToS SaaS B2B + clausole L.24/D.Lgs.211 + informativa IA paziente | D | 3.000 € | 7.000 € |
| 02-A Validazione privacy + giuslavorista | V | 3.000 € | 7.000 € |
| 02-B Kit privacy: DPA, DPIA-template, Reg. Art.30, TOMs, informative, clausole Data Act | D | 3.500 € | 8.000 € |
| 03-A Validazione commercialista | V | 2.000 € | 5.000 € |
| 03-B Validazione medico-legale | V | 2.000 € | 4.500 € |
| 03-C Setup intermediario SDI+STS+Cons. | D | 0 € | 1.500 € |
| **Somma lorda (= `06` «17,5–43 k€»)** | | **17.500 €** | **43.000 €** |
| − De-dup regola 2 (03-C → 0 € da `05b`) | | −0 € | −1.500 € |
| − De-dup regola 3 (informativa paziente, 1/6 di 02-B) | | −583,33 € | −1.333,33 € |
| **Netto Team (redazione professionale completa)** | | **16.916,67 €** | **40.166,67 €** |
| **Netto Lean** (V = min…media della fonte; D = 50% × min…media, `[P-1]`) | | **13.958,33 €** | **23.645,83 €** |

*V = validazione/parere (non comprimibile: serve la firma e la responsabilità del professionista, coerente con `06` che applica 0% di compressione AI alle voci `⚖️`). D = redazione documentale (comprimibile: bozza generata da agenti AI, il professionista rivede e firma).*

### 1.3 Fabbisogno una tantum per modalità

**Modalità Lean (Founder + agenti AI).** Sviluppo = 0 € di cassa. Durata ricavata dall'effort AI-assisted di `06` diviso per la capacità del founder (1,2 FTE × 18,33 gg/mese): **M1 = 6,61–8,95 mesi; M2 = +2,59–3,61 mesi**. Strumenti di sviluppo multi-agente: Claude Max $100 → Ultra $200/mese = 90,09–180,18 €/mese `[EXT-6]`. Migrazione dei 10 pilota fatta dal founder (10 × 5,7 h = 57 h); dall'11° studio Data Ops pagato a tariffa `05c`.

| Voce | Min | Max |
|---|---:|---:|
| M1: Sviluppo (founder + agenti AI, cassa) | 0,00 € | 0,00 € |
| M1: Strumenti AI di sviluppo × mesi M1 | 595,82 € | 1.613,43 € |
| M1: Legale/privacy/fiscale ⚖️ (de-duplicato, bozze AI + revisione) | 13.958,33 € | 23.645,83 € |
| M1: RC Prodotto / Tech E&O (1° premio annuo, incomprimibile) | 1.500,00 € | 5.000,00 € |
| M1: Migrazione 10 studi pilota (founder) | 0,00 € | 0,00 € |
| **Totale pre-M1 (10 studi)** | **16.054,16 €** | **30.259,26 €** |
| M2: Strumenti AI × mesi M2 | 233,42 € | 651,11 € |
| M2: Penetration Test terzo (incomprimibile) | 4.000,00 € | 9.000,00 € |
| M2: Migrazione studi 11→50 | 9.120,00 € | 13.680,00 € |
| **Totale M1→M2 (fino a 50 studi)** | **13.353,42 €** | **23.331,11 €** |
| M2: Migrazione studi 51→200 (fase matura) | 16.500,00 € | 24.750,00 € |
| **Cumulato M0→M2 — 50 studi** | **29.407,57 €** | **53.590,37 €** |
| **Cumulato M0→M2 — 200 studi** | **45.907,57 €** | **78.340,37 €** |

**Modalità Team Standard (da `06`).** M1 = 2,5 FTE (2 Full-Stack incl. founder + 0,5 DevOps) × 4–5 mesi; M2 = 2,75 FTE (+0,25 SRE) × 2–2,5 mesi; costo azienda dipendente `06` §7.2 (FS 310–400 €/gg, DevOps 355–420 €/gg) × 18,33 gg/mese. Data Ops pagato a studio migrato (tariffa interna `05c`, nessuna duplicazione con gli FTE).

| Voce | Min | Max |
|---|---:|---:|
| M1: Sviluppo 2,5 FTE × 4–5 mesi | 58.483,33 € | 92.583,33 € |
| M1: Strumenti AI (3 posti Team Premium) | 1.081,08 € | 1.351,35 € |
| M1: Legale/privacy/fiscale ⚖️ (de-duplicato, redazione completa) | 16.916,67 € | 40.166,67 € |
| M1: RC Prodotto / Tech E&O | 1.500,00 € | 5.000,00 € |
| M1: Migrazione 10 studi pilota | 2.280,00 € | 3.420,00 € |
| **Totale pre-M1 (10 studi)** | **80.261,08 €** | **142.521,35 €** |
| M2: Sviluppo 2,75 FTE × 2–2,5 mesi | 32.495,83 € | 51.104,17 € |
| M2: Strumenti AI | 540,54 € | 675,68 € |
| M2: Penetration Test terzo | 4.000,00 € | 9.000,00 € |
| M2: Migrazione studi 11→50 | 9.120,00 € | 13.680,00 € |
| **Totale M1→M2 (fino a 50 studi)** | **46.156,37 €** | **74.459,84 €** |
| M2: Migrazione studi 51→200 | 16.500,00 € | 24.750,00 € |
| **Cumulato M0→M2 — 50 studi** | **126.417,45 €** | **216.981,19 €** |
| **Cumulato M0→M2 — 200 studi** | **142.917,45 €** | **241.731,19 €** |

**Differenze numeriche tra le due modalità.**
- **Fabbisogno una tantum fino a 50 studi:** Lean 29,4–53,6 k€, Team 126,4–217,0 k€ (−76,7% sul minimo, −75,3% sul massimo).
- **Voci esterne incomprimibili** (RC Prodotto, Pentest, validazioni `⚖️`): Lean 19,5–37,6 k€, Team 22,4–54,2 k€.
- **Durata M0 → M2:** Lean 9,2–12,6 mesi, Team 6–7,5 mesi.
- **Concentrazione delle attività critiche:** `06` registra che in Lean RLS, KMS e fiscale ricadono su una sola persona.

*Variante con freelance (sensitività, non nel caso base):* con tariffe freelance `06` (FS 400–600, DevOps 500–700 €/gg) gli stipendi M1+M2 Team salgono di circa il 35–55%.

---

## 2. Costi ricorrenti consolidati da 10 a 20.000 studi (Mix Reale IT 74/20/6)

### 2.1 Formule
- **AI** `[04]`: `AI(N) = N × 17,50 €` (B1 ibrida API UE) per N < 660; da 660 studi stack B2 (LLM routing API + STT `faster-whisper` su GPU UE): interpolazione lineare del costo per studio tra (660; 17,50 €) e i valori di `04` a 1.000/5.000/10.000/20.000 studi. Variante bassa A2 Mistral 16,29 €; alta A1 Terra 27,84 €.
- **Infrastruttura** `[05a]`: OVHcloud HDS Milano 3-AZ, tabella Mix; interpolazione lineare tra i punti. Pilota M1 senza Business Support HDS: 393 €/mese.
- **Connettori** `[05b]`: core Lean (Conservazione AdE 0 €, Google CASA AL1/AL2 incluso, WS SOAP STS diretto da ~250 studi); WhatsApp e FEA OTP pass-through allo studio = **0 € COGS**; pilota senza CASA 52 €/mese.
- **SRE** `[05a]`: FTE 0,15 (10) · 0,20 (50) · 0,35 (200) · 0,75 (1.000) · 1,50 (5.000) · 2,50 (20.000) × 6.500 €/mese; 10.000 studi interpolato (1,83 FTE).
- **Compliance ricorrente** `[01][02][03]`: DPO + pentest annuale + manutenzione legale privacy (`02`) + manutenzione fiscale (`03`) + RC Prodotto (`01`), media min–max / 12. **Nessuna fonte oltre 1.000 studi** → `[S-07]`: `X(N) = X(1000) × (N/1000)^e`, con `e = ln(X₁₀₀₀/X₂₀₀)/ln 5` = elasticità implicita nella fonte stessa (es. `02` minimo: e = 0,303). RC Prodotto oltre 200 studi con la stessa elasticità di `02`.
- **Migrazione gratuita** `[05c]`: costo una tantum per nuovo studio, 228–342 € per i primi 50, 110–165 € oltre. *Nota:* `05c` calcola i 200 studi tutti a tariffa matura (22,1–33,1 k€); 07 applica la tariffa iniziale ai primi 50 → **27,9–41,9 k€** (più prudente).

### 2.2 Tabella consolidata (€/mese, IVA esclusa)

| Studi | AI | Infra OVH HDS | Connettori | SRE | **COGS diretti/mese** | COGS €/studio | Compliance/mese | **Costo ricorrente €/studio** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 175,00 € | 643,00 € | 116,00 € | 975,00 € | **1.909,00 €** | 190,90 € | 708,33 € | **261,73 €** |
| 50 | 875,00 € | 838,00 € | 259,00 € | 1.300,00 € | **3.272,00 €** | 65,44 € | 1.479,17 € | **95,02 €** |
| 200 | 3.500,00 € | 1.309,00 € | 637,00 € | 2.275,00 € | **7.721,00 €** | 38,60 € | 2.166,67 € | **49,44 €** |
| 1.000 | 16.001,00 € | 3.238,00 € | 601,00 € | 4.875,00 € | **24.715,00 €** | 24,71 € | 3.430,38 € | **28,15 €** |
| 5.000 | 68.543,00 € | 10.601,00 € | 1.882,00 € | 9.750,00 € | **90.776,00 €** | 18,16 € | 5.434,28 € | **19,24 €** |
| 10.000 | 134.670,00 € | 18.305,00 € | 2.989,00 € | 11.916,67 € | **167.880,67 €** | 16,79 € | 6.626,24 € | **17,45 €** |
| 20.000 | 262.159,00 € | 35.342,00 € | 4.161,00 € | 16.250,00 € | **317.912,00 €** | 15,90 € | 8.080,48 € | **16,30 €** |

**Peso delle voci.** Fino a 50 studi il costo è dominato dai **fissi** (SRE + infrastruttura + compliance = 3.617 € su 4.751 €, cioè il 76% del costo ricorrente a 50 studi). Da 1.000 studi domina l'**AI** (65% dei COGS diretti a 1.000, 82% a 20.000). Il costo ricorrente per studio scende di **16 volte** da 10 a 20.000 studi (261,73 € → 16,30 €).

### 2.3 Sensitività infrastruttura AWS Milano e CloudNativePG `[05a]`

| Studi | OVH HDS | AWS Milano | Δ AWS €/mese | Δ €/studio | OVH + CNPG |
|---|---:|---:|---:|---:|---:|
| 10 | 643 € | 532 € | −111 € | −11,10 € | — |
| 50 | 838 € | 734 € | −104 € | −2,08 € | — |
| 200 | 1.309 € | 1.355 € | +46 € | +0,23 € | — |
| 1.000 | 3.238 € | 3.586 € | +348 € | +0,35 € | — |
| 5.000 | 10.601 € | 15.986 € | +5.385 € | +1,08 € | 5.862 € |
| 10.000 | 18.305 € | 27.993 € | +9.688 € | +0,97 € | 10.087 € |
| 20.000 | 35.342 € | 53.673 € | +18.331 € | +0,92 € | 18.911 € |

AWS costa meno solo fino a ~50 studi (−104/−111 €/mese) e meno di 1,1 €/studio in più oltre: la differenza tra i due provider è inferiore a 1,10 €/studio/mese in tutti i punti da 200 studi in su; i criteri di compliance che li distinguono (CLOUD Act, HDS, egress Data Act) sono in `05a`/`06`. CNPG su OVH a ≥5.000 studi vale −0,95 €/studio/mese a 5.000 e −0,82 € a 20.000.

### 2.4 Compliance ricorrente per componente (€/anno)

| Studi | 02 DPO+pentest+legale privacy | 03 manut. fiscale | 01 RC Prodotto | Totale/anno | Natura |
|---|---:|---:|---:|---:|---|
| 10 | 1.000–6.000 € | 1.000–2.500 € | 1.500–5.000 € | 3.500–13.500 € | fonte |
| 50 | 8.500–16.000 € | 1.500–3.000 € | 1.500–5.000 € | 11.500–24.000 € | fonte |
| 200 | 13.500–26.000 € | 2.000–4.000 € | 1.500–5.000 € | 17.000–35.000 € | fonte |
| 1.000 | 22.000–41.000 € | 3.000–6.000 € | 2.444–7.885 € | 27.444–54.885 € | fonte (RC `[S-07]`) |
| 5.000 | 35.852–64.654 € | 4.500–9.000 € | 3.984–12.433 € | 44.335–86.087 € | `[S-07]` |
| 10.000 | 44.244–78.666 € | 5.359–10.717 € | 4.916–15.128 € | 54.518–104.511 € | `[S-07]` |
| 20.000 | 54.600–95.715 € | 6.381–12.762 € | 6.067–18.407 € | 67.048–126.883 € | `[S-07]` |

Anche raddoppiando l'estrapolazione, a 20.000 studi la compliance resta < 1 €/studio/mese: **l'incertezza dell'estrapolazione non sposta alcun risultato**.

---

## 3. Prezzo: flat 100 €/mese e prezzo per poltrona

### 3.1 Listini pubblici dei competitor italiani `[EXT-1]` `[EXT-2]` `[EXT-3]`

| Gestionale | Prezzo d'ingresso pubblicato 2025 (IVA escl.) | 2024 | Toof flat 100 € = × ingresso | Toof per poltrona (Piccolo 69,12 €) = × ingresso |
|---|---|---|---:|---:|
| XDENT (CGM Italia) | da 29,00 €/mese (cloud e locale) | da 29,00 €/mese | 3,45× | 2,38× |
| OrisDent Q (Henry Schein One) | da 35,50 €/mese | da 34,00 €/mese | 2,82× | 1,95× |
| UNO (Dental Trey) | da 60,00 €/mese | da 950,00 € | 1,67× | 1,15× |
| AlfaDocs | da 69,00 €/mese (sito: solo «su preventivo», onboarding gratuito, AI Scribe modulo a parte) | da 59,00 € | 1,45× | 1,00× |
| OrisDent Air (Henry Schein One) | da 71,50 €/mese | da 69,00 €/mese | 1,40× | 0,97× |
| Windent (Quaderno Elettronico / Zucchetti) | 750,00 € (tipo di prezzo non specificato) | n.d. | n.c. | n.c. |

**Limite.** Sono prezzi **d'ingresso** dichiarati dai produttori (configurazione minima), non il costo di uno studio Medio con moduli, SMS, firme e AI. I due cloud (AlfaDocs, OrisDent Air) hanno alzato l'ingresso del +16,9% e del +3,6% in un anno. Toof flat a 100 €/mese si colloca **+40–45% sopra l'ingresso dei due cloud** e 3,45× sopra XDENT; è coerente solo se l'AI (Scribe + agente) è inclusa, mentre AlfaDocs la vende come modulo a parte.

### 3.2 Costo e margine per profilo

Metodo `[S-07]`: costo variabile del profilo = AI del profilo (`04`) + quota variabile di Infra (driver: visite/mese) e Connettori (driver: fatture/mese). La quota variabile si ricava risolvendo il sistema a due equazioni `Totale = F + v × w × N` sui due totali che la fonte pubblica (Mix e Medio): lo script verifica che F e v ridiano esattamente entrambi i totali. Quota fissi (F di Infra e Connettori + SRE + Compliance) divisa in parti uguali tra gli studi.

| N | Profilo | Costo variabile | Costo pieno | **GM pieno a 100 € flat** | Prezzo minimo per GM pieno 70% | GM pieno a 46,08 €/poltrona |
|---:|---|---:|---:|---:|---:|---:|
| 200 | Piccolo | 11,08 € | 39,97 € | **60,0%** | 133,25 € | 42,2% (69,12 €) |
| 200 | Medio | 35,39 € | 64,29 € | **35,7%** | 214,29 € | 60,1% (161,29 €) |
| 200 | Grande | 87,75 € | 116,65 € | **−16,6%** | 388,82 € | 57,8% (276,50 €) |
| 1.000 | Piccolo | 9,03 € | 20,37 € | **79,6%** | 67,89 € | 70,5% |
| 1.000 | Medio | 28,90 € | 40,24 € | **59,8%** | 134,13 € | 75,1% |
| 1.000 | Grande | 72,41 € | 83,75 € | **16,2%** | 279,17 € | 69,7% |
| 20.000 | Piccolo | 8,12 € | 9,86 € | **90,1%** | 32,88 € | 85,7% |
| 20.000 | Medio | 24,74 € | 26,49 € | **73,5%** | 88,31 € | 83,6% |
| 20.000 | Grande | 59,93 € | 61,68 € | **38,3%** | 205,61 € | 77,7% |

**Dati.**
- Il costo AI di uno studio Grande è 77,23 € (B1) e 69,63 € (B2 a 1.000 studi).
- Con prezzo flat 100 € il margine lordo pieno dello studio Grande è −16,6% a 200 studi, 16,2% a 1.000 e 38,3% a 20.000.
- Sul Mix 74/20/6 il margine complessivo resta 61,4% / 75,3% / 84,1%, perché il margine dei profili Piccoli compensa quello dei Grandi.
- Con un prezzo flat il margine complessivo dipende dalla composizione effettiva dei clienti per profilo.

**Prezzo per poltrona.**
- Con 2,17 poltrone medie sul Mix, `100 € / 2,17 = 46,08 €/poltrona/mese` dà lo stesso ricavo medio del flat: 99,99 €/studio.
- Ricavo per profilo: Piccolo 69,12 € · Medio 161,28 € · Grande 276,48 €.
- Margine lordo pieno a 1.000 studi: 70,5% · 75,1% · 69,7%.
- Prezzi d'ingresso pubblicati per confronto: AlfaDocs 69,00 €, OrisDent Air 71,50 €.
- Lo STT pesa il 41–54% del costo AI (`04`): è la componente che varia di più tra i profili.

---

## 4. Margini, CAC payback e break-even

### 4.1 Ricavi, margine lordo ed EBITDA tecnico (ARPA 100 €/mese, modalità Team/Scala)

COGS diretti = AI + Infra + Connettori + SRE. EBITDA tecnico = Ricavi − COGS diretti − Compliance − Team fisso di prodotto − migrazioni di rimpiazzo del churn (1%/mese × N × costo di migrazione). Team fisso di prodotto (incl. founder) = 2,0 FTE Full-Stack fino a 200 studi, 3,0 a 1.000 (`06` M3), 4,0 da 5.000 (`[S-07]`, nessuna fonte: tenuto fermo), più DevOps di piattaforma fino a coprire 0,5 FTE con l'SRE; tariffa media FS 355 €/gg; + strumenti AI.

| Studi | Ricavi/mese | COGS diretti | Margine lordo | **GM%** | Compliance | Team fisso | Migr. rimpiazzo | **EBITDA tecnico/mese** | Spazio GTM+supporto €/studio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € | 1.909 € | −909 € | **−90,9%** | 708 € | 15.773 € | 28 € | **−17.419 €** | −1.741,92 € |
| 50 | 5.000 € | 3.272 € | 1.728 € | **34,6%** | 1.479 € | 15.418 € | 142 € | **−15.312 €** | −306,24 € |
| 200 | 20.000 € | 7.721 € | 12.279 € | **61,4%** | 2.167 € | 14.353 € | 275 € | **−4.515 €** | −22,58 € |
| 1.000 | 100.000 € | 24.715 € | 75.285 € | **75,3%** | 3.430 € | 19.795 € | 1.375 € | **50.684 €** | 50,68 € |
| 5.000 | 500.000 € | 90.776 € | 409.224 € | **81,8%** | 5.434 € | 26.304 € | 6.875 € | **370.611 €** | 74,12 € |
| 10.000 | 1.000.000 € | 167.881 € | 832.119 € | **83,2%** | 6.626 € | 34.439 € | 13.750 € | **777.304 €** | 77,73 € |
| 20.000 | 2.000.000 € | 317.912 € | 1.682.088 € | **84,1%** | 8.080 € | 50.710 € | 27.500 € | **1.595.798 €** | 79,79 € |

Modalità Lean fino a M2 (founder non pagato, SRE svolto dal founder): EBITDA **−806 €/mese a 10 studi**, **+1.271 €/mese a 50**, **+11.977 €/mese a 200** (GM 6,6% · 60,6% · 72,8%).

Sensitività prezzo (GM% · EBITDA tecnico/mese): a 1.000 studi **70,3% · 34.018 €** (83,33 €) · **75,3% · 50.684 €** (100 €) · **80,2% · 75.684 €** (125 €); a 200 studi l'EBITDA tecnico diventa positivo solo a 125 €/mese (+485 €).

### 4.2 Break-even operativo N* (EBITDA tecnico ≥ 0 a regime)

| ARPA | **N* Lean** (founder non pagato) | N* Lean «sostenibile» (founder pagato 355 €/gg) | **N* Team/Scala** |
|---|---:|---:|---:|
| 83,33 €/mese | 38 | 161 | 350 |
| **100,00 €/mese** | **26** | **123** | **266** |
| 125,00 €/mese | 18 | 91 | 195 |

N* esclude vendite/marketing/supporto (fuori perimetro): è un **limite inferiore** del vero punto di pareggio.

### 4.3 CAC payback

CAC tecnico = migrazione chiavi in mano gratuita (`05c`). Contribuzione unitaria = ARPA − **costo marginale** (derivata numerica dei COGS diretti in N: AI + Infra + Connettori + SRE; i costi fissi non dipendono dal singolo cliente).

| Caso | CAC tecnico | Costo marginale/mese | Contribuzione/mese | **Payback** | Promo −50% anno 1 | CAC con referral «invita 3 = 1 anno gratis» | Payback referral | Payback + CAC comm. 1.000 € |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Fase iniziale (N=50), CAC medio | 285,00 € | 31,87 € | 68,13 € | **4,18 mesi** | 12,99 | 685,00 € | 10,05 | 18,86 |
| Fase iniziale, CAC max | 342,00 € | 31,87 € | 68,13 € | 5,02 | 13,83 | 742,00 € | 10,89 | 19,70 |
| Fase matura (N=1.000), CAC medio | 137,50 € | 18,01 € | 81,99 € | **1,68 mesi** | 4,30 | 537,50 € | 6,56 | 13,87 |
| Fase matura, CAC max | 165,00 € | 18,01 € | 81,99 € | 2,01 | 5,16 | 565,00 € | 6,89 | 14,21 |

Formule: promo −50% → contribuzione nei primi 12 mesi = 68,13 − 50 = 18,13 €/mese; referral → ogni nuovo studio costa in più 1/3 di 12 mesi di canone del referente = 400 € di ricavo perso (i COGS del referente restano). Il payback è nell'intervallo 1,68–5,02 mesi nel caso base, 4,30–13,83 mesi con promo −50% anno 1, 6,56–10,89 mesi con referral e 13,87–19,70 mesi con 1.000 € di CAC commerciale (`[P-4]`).

---

## 5. Mappa cronologica «Cosa · Quanto · Quando»

Per ogni voce: importo minimo–massimo della fonte e momento in cui il costo si attiva.
- **Pre-M1:** prima di trattare dati reali dei pazienti.
- **M1:** pilota con 10 studi.
- **M2:** vendita a 50–200 studi.
- **Trigger M3:** soglie di scala di `04`, `05a`, `05b`.

Le voci «incluso nella curva» sono già dentro i costi ricorrenti del §2 e del §6 e non vanno sommate una seconda volta. Il valore dell'effort di sviluppo (gg-p × 310–400 €/gg) è un **valore economico**: l'esborso di cassa dipende dalla modalità di esecuzione (§1.3).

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

## 6. Costi, ricavi e margini in funzione degli studi paganti (a regime)

**Grandezze per numero di studi.**
- Ricavi e ARR con le due strutture di prezzo: 100 €/studio/mese oppure 46,08 €/poltrona/mese, cioè ARPA 99,99 €.
- Costi per categoria:
  - AI (`04`), infrastruttura cloud (`05a`), connettori (`05b`);
  - compliance (`01` + `02` + `03`) e SRE (`05a`);
  - team tecnico di prodotto: 2,0 FTE fino a 200 studi, 3,0 a 1.000, 4,0 da 5.000 (`06`, `[S-07]`);
  - migrazione di rimpiazzo del churn 1%/mese (`05c`).
- Margine lordo in € e %.
- **Spazio residuo per Sales, Marketing, Supporto e G&A**, in totale mensile e per studio.

Il dettaglio con una tabella separata per ciascun prezzo è in `MODELLO-COSTI.md` §10.

| Studi | Ricavi/mese (100 € · 46,08 €/poltr.) | ARR (100 € · poltr.) | AI | Infra cloud | Connettori | Compliance | SRE | Team tecnico | Migr. rimpiazzo churn 1% | Margine lordo € (GM%) (100 € · poltr.) | Spazio residuo/mese (100 € · poltr.) | Spazio €/studio/mese (100 € · poltr.) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 1.000 € · 1.000 € | 12.000 € · 11.999 € | 175 € | 643 € | 116 € | 708 € | 975 € | 15.773 € | 28 € | -909 € (-90,9%) · -909 € (-90,9%) | **-17.419 €** · -17.419 € | -1.741,92 € · -1.741,93 € |
| 50 | 5.000 € · 5.000 € | 60.000 € · 59.996 € | 875 € | 838 € | 259 € | 1.479 € | 1.300 € | 15.418 € | 142 € | 1.728 € (34,6%) · 1.728 € (34,6%) | **-15.312 €** · -15.312 € | -306,24 € · -306,24 € |
| 200 | 20.000 € · 19.999 € | 240.000 € · 239.985 € | 3.500 € | 1.309 € | 637 € | 2.167 € | 2.275 € | 14.353 € | 275 € | 12.279 € (61,4%) · 12.278 € (61,4%) | **-4.515 €** · -4.517 € | -22,58 € · -22,58 € |
| 1.000 | 100.000 € · 99.994 € | 1.200.000 € · 1.199.923 € | 16.001 € | 3.238 € | 601 € | 3.430 € | 4.875 € | 19.795 € | 1.375 € | 75.285 € (75,3%) · 75.279 € (75,3%) | **50.684 €** · 50.678 € | 50,68 € · 50,68 € |
| 5.000 | 500.000 € · 499.968 € | 6.000.000 € · 5.999.616 € | 68.543 € | 10.601 € | 1.882 € | 5.434 € | 9.750 € | 26.304 € | 6.875 € | 409.224 € (81,8%) · 409.192 € (81,8%) | **370.611 €** · 370.579 € | 74,12 € · 74,12 € |
| 10.000 | 1.000.000 € · 999.936 € | 12.000.000 € · 11.999.232 € | 134.670 € | 18.305 € | 2.989 € | 6.626 € | 11.917 € | 34.439 € | 13.750 € | 832.119 € (83,2%) · 832.055 € (83,2%) | **777.304 €** · 777.240 € | 77,73 € · 77,72 € |
| 20.000 | 2.000.000 € · 1.999.872 € | 24.000.000 € · 23.998.464 € | 262.159 € | 35.342 € | 4.161 € | 8.080 € | 16.250 € | 50.710 € | 27.500 € | 1.682.088 € (84,1%) · 1.681.960 € (84,1%) | **1.595.798 €** · 1.595.670 € | 79,79 € · 79,78 € |

Costo per **nuovo** studio migrato (`05c`): 228–342 € per i primi 50, 110–165 € oltre (cumulato 1.000 studi: 115.900–173.850 €).

## 7. Scenari di cassa e crescita (parametrici: input → output)

### 7.1 Regole della simulazione mensile (mese 1 = gennaio 2027)

**Modalità di esecuzione** (non sono modalità di finanziamento):
- **S1:** sviluppo Lean. Founder non retribuito, strumenti AI 135,14 €/mese, SRE retribuito oltre 200 studi.
- **S2:** sviluppo Team da M0. 2,5 FTE in M1, 2,75 FTE in M2, poi team tecnico come §6.
- **S3:** Lean fino a M1, Team dal mese M1+1.

**Calendario `06`** (arrotondato per eccesso):

| Modalità | Mese M1 | Mese M2 |
|---|---:|---:|
| S1 | 8 | 12 |
| S2 | 5 | 8 |
| S3 | 8 | 11 |

**Studi e ricavi:**
- 10 studi pilota paganti dal mese M1+1;
- dopo M2 il ritmo di acquisizione è un parametro (`[P-3]`): 10, 20 o 40 studi/mese;
- churn 1%/mese dopo M2 (`[P-2]`);
- ARPA 100 €;
- CAC commerciale (`[P-4]`): 0, 500 o 1.000 € per nuovo studio dopo M2;
- promo di lancio: 0% oppure −50% sul primo anno di ogni nuovo studio.

**Costi una tantum:**
- legale e fiscale nei mesi 1–2 (Team: redazione completa; Lean: bozza AI con revisione);
- RC Prodotto al mese 1 e ogni 12 mesi;
- Pentest al mese M2−1;
- migrazione per ogni nuovo studio; in S1 e S3 i 10 pilota sono migrati dal founder.

**Costi ricorrenti:**
- infrastruttura pilota 393 €/mese e connettori 52 €/mese da M1 a M2, poi le curve del §2;
- AI 17,50 €/studio, B2 da 660 studi;
- manutenzione fiscale da M1;
- DPO, pentest annuale e legale privacy da M2.

**Definizione di picco.** Il picco è il minimo della cassa cumulata nell'orizzonte. Se il primo mese con flusso ≥ 0 è «> 48», la cassa a 48 mesi è ancora in discesa. La griglia completa, 54 combinazioni, è in `MODELLO-COSTI.md` §11.

### 7.2 Picco del fabbisogno di cassa a 48 mesi — senza promo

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

### 7.3 Picco del fabbisogno di cassa a 48 mesi — promo −50% anno 1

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

### 7.4 Picco del fabbisogno di cassa a 18 mesi — senza promo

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

### 7.5 Picco del fabbisogno di cassa a 18 mesi — promo −50% anno 1

| Modalità | Studi/mese post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
|---|---:|---:|---:|---:|
| S1 — Sviluppo Lean (founder + agenti AI) | 10 | 53.830 € | 83.830 € | 113.830 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 20 | 58.061 € | 118.061 € | 178.061 € |
| S1 — Sviluppo Lean (founder + agenti AI) | 40 | 70.114 € | 190.114 € | 310.114 € |
| S2 — Sviluppo Team da M0 | 10 | 375.213 € | 425.213 € | 475.213 € |
| S2 — Sviluppo Team da M0 | 20 | 377.550 € | 477.550 € | 577.550 € |
| S2 — Sviluppo Team da M0 | 40 | 382.164 € | 582.164 € | 782.164 € |
| S3 — Lean fino a M1, Team da M1+1 | 10 | 226.548 € | 261.548 € | 296.548 € |
| S3 — Lean fino a M1, Team da M1+1 | 20 | 230.470 € | 300.470 € | 370.470 € |
| S3 — Lean fino a M1, Team da M1+1 | 40 | 237.777 € | 377.777 € | 517.777 € |

### 7.6 Primo mese con flusso mensile ≥ 0 — senza promo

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

### 7.7 Crescita risultante (CAC 0, senza promo)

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

## 8. Sensitività (input → output)

| Input variato | S1 picco 18m | S1 picco 48m | S2 picco 48m* | S3 picco 48m* | S2 mese 1.000 studi | N* Team | GM% a 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|
| Base | 40.989 € | 40.989 € | 274.807 € | 179.103 € | 37 | 266 | 75,3% |
| Churn 3%/mese | 41.202 € | 41.202 € | 280.224 € | 184.520 € | > 48 | 277 | 75,3% |
| Costo AI +30% | 41.924 € | 41.924 € | 283.088 € | 187.385 € | 37 | 288 | 70,5% |
| Studi/mese −50% | 38.978 € | 39.086 € | 333.063 € | 240.100 € | > 48 | 266 | 75,3% |
| Effort `06` +30% (S1: M1 mese 11, M2 mese 16) | 38.330 € | 41.296 € | 291.646 € | 179.509 € | 38 | 266 | 75,3% |
| Prezzo 83,33 €/mese | 44.154 € | 44.154 € | 307.287 € | 211.583 € | 37 | 350 | 70,3% |
| Promo −50% anno 1 | 53.830 € | 62.544 € | 452.833 € | 357.129 € | 37 | 266 | 75,3% |
| Esito MDR Classe IIa (`01`, valori medi: +86.000 € una tantum, +39.000 €/anno) | 157.106 € | 158.382 € | 398.279 € | 302.575 € | 37 | 266 | 75,3% |

\* S1 con 10 studi/mese; S2 e S3 con 40 studi/mese.

**Variazioni del picco a 48 mesi rispetto al caso base:**

| Input variato | S1 | S2 | S3 |
|---|---:|---:|---:|
| Esito MDR Classe IIa | +117.393 € | +123.472 € | +123.472 € |
| Promo −50% anno 1 | +21.555 € | +178.026 € | +178.026 € |
| Effort +30% | +307 € | +16.839 € | +406 € |
| Costo AI +30% | +935 € | +8.281 € | +8.282 € |
| Churn 3% | +213 € | +5.417 € | +5.417 € |

## 9. Proposte per `ASSUNZIONI.md` e `STATE.md` (da applicare a cura del coordinamento)

| Parametro | Valore attuale | Valore proposto | Fonte |
|---|---|---|---|
| Tariffa giornaliera (`ASSUNZIONI` §13) | aperto | 355 €/gg FS · 387,5 €/gg DevOps (dipendente, media) · 6.500 €/mese/FTE SRE | `06` §7.2, `05a` |
| Prezzo di riferimento | 1.000/1.200/1.500 €/anno flat | Aggiungere come parametro la variante 46,08 €/poltrona/mese (ricavo medio sul Mix = 99,99 €) | §3.2 |
| Benchmark prezzi competitor | assente | XDENT da 29 · OrisDent Q da 35,50 · UNO da 60 · AlfaDocs da 69 · OrisDent Air da 71,50 €/mese (Infodent 8-9/2025) | `[EXT-1]` |
| Costo migrazione 200 studi | 22,1–33,1 k€ (`05c`) | 27,9–41,9 k€ (primi 50 a tariffa iniziale) | §2.1 |

`STATE.md` non è modificato da questo filone (vincolo di perimetro: scrittura solo in `research/07-costi-decisione/`); il coordinamento lo aggiorna al G3.

## 10. Limiti

- Gli unici numeri non di fonte sono i parametri `[P-1]`…`[P-5]` e le estrapolazioni `[S-07]`, tutti mostrati su più valori.
- L'EBITDA è **tecnico**: mancano vendite, marketing, supporto, G&A. Lo spazio residuo (50,68 €/studio/mese a 1.000 studi; 79,79 € a 20.000) è l'importo massimo per queste funzioni con EBITDA pari a zero.
- I volumi per profilo sono ancora stime `[S, V]` di `ASSUNZIONI.md`: la telemetria `toof_turni` del design partner può spostare il costo AI per profilo (sensitività AI +30% in §8).
- I listini dei competitor sono prezzi d'ingresso: confrontano il posizionamento, non il costo totale per lo studio.
