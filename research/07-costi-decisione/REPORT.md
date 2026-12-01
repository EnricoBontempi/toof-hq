# 07 — Modello dei costi e verdetto · REPORT

**Versione:** v1 · **Data:** 2026-12-01 · **Basi:** `PLAN.md` v2 §5 (filone 07), `ASSUNZIONI.md` v1, `DECISIONI.md` (D-000…D-008), SINTESI e REPORT di `01`, `02`, `03`, `04`, `05a`, `05b`, `05c`, `06` · **Calcoli:** [`model_07.py`](./model_07.py) → [`MODELLO-COSTI.md`](./MODELLO-COSTI.md) (tutte le tabelle complete) · **Fonti:** [`fonti.md`](./fonti.md)

> Tutti i valori sono in **euro IVA esclusa**, cambio **1 € = 1,11 USD** (D-007). Ogni numero di questo report è prodotto da `python3 research/07-costi-decisione/model_07.py`, che prima esegue 13 verifiche automatiche di coerenza con le fonti (es. la somma lorda legale deve dare esattamente i 17.500–43.000 € di `06`; il costo AI B1 per profilo deve ridare 17,50 € sul Mix). Se un controllo fallisce lo script si ferma.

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
| P-3 | Nuovi studi/mese dopo M2 | Lean 10 · Raccolta 40 | −50% | Cassa, tempo per 1.000 studi |
| P-4 | CAC commerciale (vendite/marketing) per studio | 0 € | 500 · 1.000 · 2.000 € | Fabbisogno della raccolta |
| P-5 | ARPA | 100 €/mese (= 1.200 €/anno, `ASSUNZIONI` §12) | 83,33 · 125 €/mese | Ricavi |

### 0.3 Fuori dal modello (dichiarato)
- **Vendite, marketing, supporto clienti di 1° livello, G&A, stipendio del founder in Lean, imposte, commissioni d'incasso**: nessuna fonte nei filoni 01–06 e fuori perimetro `PLAN.md` §0. L'EBITDA calcolato è quindi un **EBITDA tecnico**; per ogni scala si riporta lo **spazio €/studio/mese** che resta per coprirli.
- **Valutazione pre-money e diluizione %**: non stimabili senza dati di mercato (fuori perimetro). Il confronto Bootstrap vs Raccolta è fatto sul **capitale necessario** e sui **tempi**.
- **Capitale del founder**: non noto (D-004). Il verdetto è espresso come **soglie di capitale**.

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

**Lettura.** La modalità Lean riduce il fabbisogno una tantum fino a 50 studi del **76,7% (minimo) e 75,3% (massimo)** (29,4–53,6 k€ contro 126,4–217,0 k€). La differenza è quasi tutta stipendi: le voci esterne incomprimibili (RC Prodotto, Pentest, validazioni `⚖️`) pesano 19,5–37,6 k€ in Lean contro 22,4–54,2 k€ in Team. Il prezzo della Lean è il **tempo**: M2 al mese ~12 invece che ~8, e il rischio «founder unico» sulle parti critiche (RLS, KMS, fiscale) che `06` segnala.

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

AWS costa meno solo fino a ~50 studi (−104/−111 €/mese) e meno di 1,1 €/studio in più oltre: **la scelta di cloud non sposta il verdetto economico** (la decisione resta di compliance: CLOUD Act, HDS, egress Data Act, `05a`/`06`). CNPG su OVH a ≥5.000 studi vale −0,95 €/studio/mese a 5.000 e −0,82 € a 20.000.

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

## 3. Pricing: flat 100 €/mese vs struttura per profilo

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

### 3.2 Costo per profilo: il flat regge sugli studi Grandi?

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

**Risposta netta: il flat ~100 €/mese NON regge sugli studi Grandi.** Il solo costo AI di uno studio Grande è 77,23 € (B1) / 69,63 € (B2 a 1.000 studi): a 200 studi uno studio Grande costa più di quanto paga (GM −16,6%), a 1.000 studi lascia il 16,2%. Il flat funziona sul Mix solo perché il 74% dei clienti è Piccolo e sussidia il 6% Grande; è esposto alla **selezione avversa** (gli studi grandi, a maggior carico AI, sono i più attratti da un flat «all you can eat»).

**Struttura che regge, neutra sui ricavi:** prezzo **per poltrona**. Con 2,17 poltrone medie sul Mix, `100 € / 2,17 = 46,08 €/poltrona/mese` dà lo stesso ricavo medio del flat (Piccolo 69,12 € · Medio 161,29 € · Grande 276,50 €) e porta tutti i profili a **GM pieno ≥ 69,7% già a 1.000 studi**. Il Piccolo a 69,12 € si allinea all'ingresso di AlfaDocs (69 €) e OrisDent Air (71,50 €). Alternativa equivalente: flat con **ore Scribe incluse** (fair use) e sovrapprezzo a consumo — la leva di costo è lo STT, 41–54% della bolletta AI (`04`).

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

Formule: promo −50% → contribuzione nei primi 12 mesi = 68,13 − 50 = 18,13 €/mese; referral → ogni nuovo studio costa in più 1/3 di 12 mesi di canone del referente = 400 € di ricavo perso (i COGS del referente restano). **La migrazione gratuita si ripaga in 2–5 mesi; la promo −50% anno 1 porta il payback a 4–14 mesi; il referral a 7–11 mesi.** Tutte le leve restano sotto i 24 mesi anche con 1.000 € di CAC commerciale. Il vero rischio di payback è il **CAC commerciale** (non modellabile da fonti, `[P-4]`).

---

## 5. Fabbisogno di cassa: Bootstrap Lean vs Fundraising

### 5.1 Regole della simulazione mensile (mese 1 = gennaio 2027)
- **M1** e **M2** dal calendario `06` (arrotondato per eccesso): Lean M1 = mese 8, M2 = mese 12; Team M1 = mese 5, M2 = mese 8; Raccolta post-M1: Lean fino al mese 8, Team da mese 9, M2 = mese 11.
- 10 studi pilota paganti dal mese M1+1; dopo M2 +10 studi/mese (Lean) o +40 (Raccolta) `[P-3]`; churn 1%/mese dopo M2 `[P-2]`; ARPA 100 €.
- Una tantum: legale/fiscale nei mesi 1–2; RC Prodotto al mese 1 e ogni 12 mesi; Pentest al mese M2−1; migrazione per ogni nuovo studio (i 10 pilota gratis per il founder nelle strade Lean).
- Ricorrenti: infrastruttura pilota 393 €/mese + connettori 52 €/mese da M1 a M2, poi tabelle §2; AI 17,50 €/studio (B2 da 660); manutenzione fiscale da M1; DPO + pentest annuale + legale privacy da M2; in Lean oltre 200 studi entra l'SRE pagato.
- Team dopo M2: FTE di prodotto e SRE come §4.1.

### 5.2 Risultati (CAC commerciale = 0)

| Strada | M1 | M2 | Studi/mese post-M2 | Studi al mese 18 | **Picco di cassa negativo (18 mesi)** | Picco 48 mesi | Primo mese flusso ≥ 0 | Mese 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **A — Bootstrap Lean** | 8 | 12 | 10 | 68 | **40.989 €** | 40.989 € | 17 | > 48 (311 studi al mese 48) |
| **B — Raccolta subito** (Team da M0) | 5 | 8 | 40 | 392 | **274.807 €** | 274.807 € | 17 | 37 |
| **B' — Raccolta post-M1** (10 paganti) | 8 | 11 | 40 | 281 | **178.020 €** | 179.103 € | 20 | 40 |

Cassa cumulata (studi · €):

| Mese | A — Bootstrap Lean | B — Raccolta subito | B' — Raccolta post-M1 |
|---:|---:|---:|---:|
| 3 | 0 · −22.457 € | 0 · −82.309 € | 0 · −22.457 € |
| 6 | 0 · −22.863 € | 10 · −137.663 € | 0 · −22.863 € |
| 9 | 10 · −23.479 € | 50 · −207.229 € | 10 · −41.959 € |
| 12 | 10 · −29.682 € | 167 · −251.292 € | 50 · −111.525 € |
| 15 | 39 · −39.770 € | 281 · −273.724 € | 167 · −158.839 € |
| 18 | 68 · −38.606 € | 392 · −269.166 € | 281 · −178.020 € |
| 24 | 122 · −15.064 € | 603 · −192.360 € | 499 · −145.871 € |
| 30 | 174 · +28.061 € | 801 · −34.711 € | 704 · −29.927 € |
| 36 | 222 · +89.248 € | 989 · +208.641 € | 896 · +172.544 € |
| 48 | 311 · +256.739 € | 1.331 · +937.243 € | 1.249 · +820.022 € |

### 5.3 Il fattore che domina la raccolta: il CAC commerciale `[P-4]`

| CAC commerciale per studio | A picco 48m | B picco 48m | B' picco 48m |
|---:|---:|---:|---:|
| 0 € | 40.989 € | 274.807 € | 179.103 € |
| 500 € | 77.133 € | 514.597 € | 419.907 € |
| 1.000 € | 152.867 € | 923.160 € | 829.004 € |
| 2.000 € | 463.261 € | 2.262.757 € | 2.139.978 € |

Spingere verso 1.000 studi a 40 studi/mese è **economicamente sano** (payback < 20 mesi anche con 1.000 € di CAC commerciale), ma il fabbisogno di cassa cresce in modo più che proporzionale al CAC commerciale: per la strada B **+239,8 k€ con 500 €, +648,4 k€ con 1.000 €, +1,99 M€ con 2.000 €** per studio. Oltre 1.000 studi l'EBITDA tecnico (50,7 k€/mese a 1.000) autofinanzia la crescita successiva solo se il CAC commerciale × studi/mese resta sotto il margine mensile.

### 5.4 Confronto oggettivo

| Criterio | A — Bootstrap Lean | B — Raccolta subito | B' — Raccolta post-M1 |
|---|---|---|---|
| Capitale necessario (CAC comm. 0) | **41,0 k€** | 274,8 k€ | 179,1 k€ (di cui 23,6 k€ del founder fino a M1, 155,5 k€ raccolti) |
| Capitale con CAC comm. 500–1.000 € | 77–153 k€ | 515–923 k€ | 420–829 k€ |
| Diluizione | 0% | sì, su valutazione pre-prodotto | sì, su valutazione con 10 paganti e `⚖️` chiusi |
| M2 (pronto a vendere) | mese 12 | mese 8 | mese 11 |
| 1.000 studi | oltre il mese 48 | mese 37 | mese 40 |
| Rischio principale | founder unico sul percorso critico (`06`: 7,5–9 mesi M1); 0 stipendio per ~17 mesi | bruciare 207 k€ prima di avere 50 studi; raccolta senza prova di domanda | 3 mesi più lento di B |

**B costa 95.704 € di cassa in più di B' (274.807 − 179.103) per guadagnare 3 mesi** sia su M2 sia su 1.000 studi. B' raccoglie dopo aver eliminato i rischi che pesano di più su una valutazione pre-seed: MDR/`⚖️` validati, 10 studi paganti, prodotto in regola.

---

## 6. Sensitività sui rischi

| Scenario | A picco 18m | A picco 48m | B picco 48m | B' picco 48m | B: mese 1.000 studi | N* Team | GM% a 1.000 studi |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Base** | 40.989 € | 40.989 € | 274.807 € | 179.103 € | 37 | 266 | 75,3% |
| Churn 3%/mese | 41.202 € | 41.202 € | 280.224 € | 184.520 € | > 48 | 277 | 75,3% |
| AI +30% | 41.924 € | 41.924 € | 283.088 € | 187.385 € | 37 | 288 | 70,5% |
| Acquisizione lenta (−50%) | 38.978 € | 39.086 € | 333.063 € | 240.100 € | > 48 | 266 | 75,3% |
| Effort reale +30% (`06`) | 38.330 € | 41.296 € | 291.646 € | 179.509 € | 38 | 266 | 75,3% |
| Prezzo 83,33 €/mese | 44.154 € | 44.154 € | 307.287 € | 211.583 € | 37 | 350 | 70,3% |
| Promo −50% anno 1 su tutti i nuovi | 53.830 € | 62.544 € | 452.833 € | 357.129 € | 37 | 266 | 75,3% |
| **Esito MDR Classe IIa** (`01`, valori medi 86 k€ + 39 k€/anno) | **157.106 €** | 158.382 € | 398.279 € | 302.575 € | 37 | 266 | 75,3% |

*Nota «Effort +30%» in A a 18 mesi:* il picco a 18 mesi scende perché M1 slitta e con esso i costi ricorrenti; a 48 mesi il picco sale (41.296 €). Il costo vero dello slittamento è il **tempo** (M1 al mese 11 invece che 8, M2 al mese 16 invece che 12).

**Variabili che ribaltano il verdetto:**
1. **Esito MDR** (`01` ⚖️): se lo Scribe strutturato fosse Classe IIa, il fabbisogno Lean quadruplica (41 → 157 k€) e la strada Lean pura diventa improbabile. È il primo punto da validare (già in `06` Giorno 1).
2. **CAC commerciale**: decide l'importo della raccolta (×2–×5), non la sua convenienza.
3. **Promo aggressive**: −50% anno 1 su tutti i nuovi aggiunge 178 k€ al fabbisogno B e 178 k€ a B'; usarle solo come leva mirata (es. pilota/referral), non come prezzo di lancio generalizzato.
4. **AI +30%** e **churn 3%**: effetto di cassa < 10 k€ sui picchi; incidono sul GM (−4,8 punti a 1.000 studi con AI +30%) e, il churn, sul tempo per raggiungere 1.000 studi.

---

## 7. Verdetto e raccomandazioni numeriche per il founder (G3)

1. **Strada consigliata: A fino a M1, poi B' (raccolta post-M1 con 10 studi paganti).**
   - Fase A (mesi 1–8, fino a M1): capitale proprio necessario **23,6 k€** (cassa cumulata al mese 8: −23.578 €). La raccolta B' copre il resto del picco: 179.103 − 23.578 = **155.525 €** con CAC commerciale 0.
   - Fase B': raccolta pre-seed dimensionata sul picco B' **+ CAC commerciale misurato sui primi 10–50 studi**: **0,18 M€** (CAC comm. 0) · **0,42 M€** (500 €) · **0,83 M€** (1.000 €). Con un margine di sicurezza del 25% `[parametro]`: **0,22 / 0,52 / 1,04 M€**.
2. **Soglie di capitale del founder (D-004):**
   - **≥ 65 k€ liquidi + sostentamento personale per ~17 mesi** → Bootstrap Lean fino a M2 e oltre è fattibile (flusso ≥ 0 dal mese 17, cassa cumulata positiva dal mese 27; buffer: picco A con promo −50% = 53,8 k€ a 18 mesi, 62,5 k€ a 48) senza diluizione; la raccolta diventa opzionale e serve solo per la velocità (1.000 studi al mese ~40 invece che oltre 48).
   - **24–65 k€** → Lean fino a M1 (23,6 k€) e raccolta B' subito dopo.
   - **< 24 k€** → serve capitale esterno già prima di M1 (friends & family o pre-seed piccolo pari alla differenza), oppure ridurre il perimetro M1 alla variante «M1-Alpha» di `06`.
   - **Se l'esito ⚖️ MDR è Classe IIa** → raccolta necessaria in ogni caso (+86 k€ una tantum medi, +39 k€/anno, +12–24 mesi).
3. **Pricing:** abbandonare il flat puro. **46,08 €/poltrona/mese** (Piccolo 69,12 € · Medio 161,29 € · Grande 276,50 €) è neutro sui ricavi del Mix e porta tutti i profili a GM pieno ≥ 69,7% a 1.000 studi; il flat 100 € dà GM pieno −16,6% (200 studi) e 16,2% (1.000 studi) sugli studi Grandi.
4. **Unit economics:** GM 61,4% a 200 studi, 75,3% a 1.000, 84,1% a 20.000; payback della migrazione gratuita 2–5 mesi; N* operativo **26 studi** (Lean, founder non pagato) · **123** (Lean con founder pagato) · **266** (Team).
5. **Da fare subito (non spostano il fabbisogno ma bloccano i ricavi):** RC Prodotto (D.Lgs. 211/2026 dal 9/12/2026), validazioni `⚖️` MDR / Art. 4 Statuto / STS, sandbox A-Cube, pratiche Meta/MCPP (`06` §4.4).

---

## 8. Proposte per `ASSUNZIONI.md` e `STATE.md` (da applicare a cura del coordinamento)

| Parametro | Valore attuale | Valore proposto | Fonte |
|---|---|---|---|
| Tariffa giornaliera (`ASSUNZIONI` §13) | aperto | 355 €/gg FS · 387,5 €/gg DevOps (dipendente, media) · 6.500 €/mese/FTE SRE | `06` §7.2, `05a` |
| Prezzo di riferimento | 1.000/1.200/1.500 €/anno flat | Aggiungere variante **46,08 €/poltrona/mese** (neutra sul Mix) | §3.2 |
| Benchmark prezzi competitor | assente | XDENT da 29 · OrisDent Q da 35,50 · UNO da 60 · AlfaDocs da 69 · OrisDent Air da 71,50 €/mese (Infodent 8-9/2025) | `[EXT-1]` |
| Costo migrazione 200 studi | 22,1–33,1 k€ (`05c`) | 27,9–41,9 k€ (primi 50 a tariffa iniziale) | §2.1 |

`STATE.md` non è modificato da questo filone (vincolo di perimetro: scrittura solo in `research/07-costi-decisione/`); il coordinamento lo aggiorna al G3.

## 9. Limiti

- Gli unici numeri non di fonte sono i parametri `[P-1]`…`[P-5]` e le estrapolazioni `[S-07]`, tutti con sensitività. Nessuno di essi, entro i range testati, cambia l'ordine delle strade (A < B' < B per fabbisogno) né la risposta sul pricing per profilo.
- L'EBITDA è **tecnico**: mancano vendite, marketing, supporto, G&A. Lo spazio residuo (50,68 €/studio/mese a 1.000 studi; 79,79 € a 20.000) è il budget massimo per queste funzioni a EBITDA zero.
- I volumi per profilo sono ancora stime `[S, V]` di `ASSUNZIONI.md`: la telemetria `toof_turni` del design partner può spostare il costo AI per profilo (sensitività AI +30% in §6).
- I listini dei competitor sono prezzi d'ingresso: confrontano il posizionamento, non il costo totale per lo studio.
