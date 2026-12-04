# Passo 3 — Tabelle dei costi collegate alle variabili

Data: 3 dicembre 2026 (rev. 1) · Stato: **consegnato, da discutere** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md) · Passi precedenti: [01_inventario.md](./01_inventario.md), [02_variabili.md](./02_variabili.md) · File dati: [03_costi_dati.csv](./03_costi_dati.csv)

Questo documento traduce le ricerche in **tabelle di costo** utilizzabili dal modello. Non calcola ricavi, cassa, fabbisogno né metriche: quelli sono dei passi 4–5. I valori proposti sono ipotesi modificabili, non decisioni commerciali.

**Fonti riusate** (rilette per formule e perimetro, non solo per i totali):
- `04` REPORT e `plot_curves.py`, del 30/11/2026: listini e formule AI;
- `05a` REPORT §1 e §6.3: curve infrastruttura, scomposizione OVH e FTE di operations;
- `05b` REPORT §2–3: prezzi per documento, WhatsApp, FEA, CASA e break-even del Web Service TS diretto;
- `05c` §3: migrazione;
- `06` BACKLOG e SINTESI: effort per epic e tariffe;
- `02` §8 e `03` §6: compliance;
- `07` MODELLO-COSTI: solo de-duplicazione dei bundle legali e controllo incrociato.

I risultati finanziari di `07` non sono stati usati.

**Ricerche nuove** (3/12/2026), solo per le voci senza fonte in repo:
- commissioni d'incasso (Stripe, GoCardless);
- Enasarco 2026;
- costo azienda del personale;
- retribuzioni di assistenza e vendita;
- IVA trimestrale, IRES, diritto camerale, costi di costituzione;
- Google Workspace;
- benchmark di spesa per l'assistenza.

Nessun fornitore o professionista è stato contattato.

**Revisione 1** (3/12/2026). Tre correzioni:
1. La soglia B1 → B2 distingue ora il primo incrocio dagli intervalli successivi, e il confronto dei costi mensili dalla decisione di migrazione (§2.3 f, §4.2 caso 2a).
2. Prima e dopo il primo studio ci sono consumi di sviluppo e collaudo separati da quelli dei clienti (§2.3 h, §2.4 c, §3.1).
3. Per il WS TS si separano risparmio operativo, investimento, recupero e convenienza su orizzonte; 250 studi resta un caso illustrativo (§2.4 a, §4.2 caso 2b).

I casi rivisti sono ricalcolati da [03_verifiche.py](./03_verifiche.py), che legge solo il CSV.

---

## 1. Guida alle tabelle e convenzioni

### 1.1 Dove stanno i numeri

- **[03_costi_dati.csv](./03_costi_dati.csv) è la fonte autorevole di ogni valore.** È separato da `;`, usa il punto decimale e contiene una riga per voce, opzione e punto di scala. Ogni riga riporta: id, tabella, voce, opzione, punto, unità, min/base/max, natura, fonte, URL, data, valuta, IVA, ricorrenza, decorrenza, driver, input collegati e regola.
- Le tabelle numeriche dei §2.1–2.3 e dei §2.4 (prezzi per documento e conservazione) e §2.11 (scaglioni di compliance) sono **generate dal CSV**. Le altre riportano gli stessi valori in forma leggibile. **In caso di differenza prevale il CSV**: si corregge il CSV e si rigenera, non il contrario.
- **[03_verifiche.py](./03_verifiche.py)** ricalcola dal CSV i casi delle soglie (AI e WS) e dei consumi di collaudo: `python3 business_plan/03_verifiche.py [--mix 26,59,15]`. Non contiene valori economici; il mix è un input di `02` (`CLI_MIX`). Non è un motore finanziario.
- Gli ID seguono [02_variabili.md](./02_variabili.md). Gli input nuovi, indispensabili per calcolare i costi, sono registrati nel §8 di `02`.

### 1.2 Natura del valore

| Sigla | Significato | Esempio |
|---|---|---|
| **V** | Prezzo pubblico o norma verificata su fonte primaria, con data | Listino Meta WhatsApp, aliquota IVA |
| **B** | Benchmark di mercato da fonte secondaria (stampa, survey, aggregatori) | RAL dell'assistenza clienti, costo di costituzione |
| **S** | Stima delle ricerche in repo (listini V × volumi stimati, oppure range di mercato) | Curve infrastruttura `05a` |
| **P** | Ipotesi proposta qui, motivata e modificabile | Ore di formazione per nuovo studio |
| **DS** | Da stimare: il modello **non** lo tratta come zero (controllo K-11) | Costo per contatto commerciale |
| **DV** | Applicabilità o interpretazione da validare con un professionista | Soglia del DPO, coefficiente della Gestione Separata |

### 1.3 Convenzioni

- **Valori IVA esclusa.** La colonna IVA del CSV indica il trattamento:
  - fornitori italiani: 22% detraibile, quindi effetto solo sulla cassa (credito IVA);
  - fornitori UE ed extra-UE: reverse charge, neutro;
  - premi assicurativi, imposte, diritti, contributi e stipendi: fuori campo o esenti, senza IVA da recuperare.
- **Valuta.** I listini in dollari si convertono con `FX_USD_EUR` = 1,11 USD per euro (cambio delle ricerche, BCE 11–12/11/2026). Il cambio è modificabile: un dollaro più forte aumenta solo AI, egress AWS e CASA.
- **Base, min, max.** Il «base» non è automaticamente il punto medio. Il criterio è indicato in `regola_note`:
  - *centro* quando nessuna informazione fa preferire un estremo (effort, preventivi legali, ore di migrazione);
  - *prudente* (estremo sfavorevole) quando il costo è un rischio sul margine (WhatsApp con recall «marketing», FEA al prezzo più alto);
  - *valore di fonte* quando la ricerca dà un solo numero (curve `05a`).
- **Driver**, come in `02` §3.6:
  - U una tantum, M mensile, A annuale;
  - NS per nuovo studio, SA per studio attivo, PO per poltrona;
  - UT per utilizzo, SC a scaglioni.
- **Carico e costo sono distinti.** Le tabelle di attività (T2, T5, T6, T7, T9, T11) indicano il **carico** (FTE, ore, giorni-persona) e il **costo esterno**. L'esborso dipende dalla copertura (T8, regole di `02` §3.5).
- **Classe di costo** come in `02` §3.8:
  - COGS: T1–T4, T6, commissioni d'incasso;
  - attivazione: T5;
  - vendita: T9;
  - R&D: T7;
  - G&A: T10;
  - compliance: T11;
  - imposte: T12.

---

## 2. Tabelle dei costi

### 2.1 T1 — Infrastruttura per provider (`TEC_CLOUD`, `TEC_INFRA`, `TEC_SUPPORTO_HDS`, `TEC_EGRESS`, `TEC_CAMBIO`)

**Perimetro.**
- Incluso: compute, database HA (con replica), code/Valkey, storage 3-AZ con WORM e archivio freddo, backup, KMS, log e monitoraggio UE, egress ordinario (comprese le esportazioni Data Act ammortizzate) e supporto. Composizione OVH in `05a` REPORT §6.3 tab. B.
- Escluso: AI (T3), connettori (T4) e il **lavoro** per gestire l'infrastruttura (T2).

**Curva `TEC_INFRA(provider, N)`**, in €/mese totali. Natura S: listini V moltiplicati per i volumi del Mix 74/20/6, steady state anno 3. Fonte: `05a` SINTESI §3, 30/11/2026.

| Provider (€/mese) | 10 | 50 | 200 | 1.000 | 5.000 | 10.000 | 20.000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| OVH_HDS | 643 | 838 | 1.309 | 3.238 | 10.601 | 18.305 | 35.342 |
| OVH_HDS_CNPG | — | — | — | — | 5.862 | 10.087 | 18.911 |
| SCALEWAY_HDS | 576 | 625 | 973 | 2.436 | 10.028 | 17.806 | 34.226 |
| AWS_MILANO | 532 | 734 | 1.355 | 3.586 | 15.986 | 27.993 | 53.673 |
| AWS_SOVEREIGN | 598 | 831 | 1.558 | 4.124 | 18.343 | 32.151 | 61.683 |
| HETZNER_CNPG | 331 | 333 | 591 | 1.349 | 4.244 | 7.209 | 13.563 |
| RENDER_SUPABASE | 405 | 1.546 | 2.060 | 3.791 | 12.964 | 22.224 | 41.697 |

**Note di lettura**
- **Target 1–3 poltrone.** Le curve sono costruite sul Mix 74/20/6 (2,17 poltrone medie, con studi da 5+). Il target ha 1,89 poltrone medie e meno visite (213,7 contro 260,4 al mese per studio). Le curve sono quindi **prudenti** sul carico. Sotto i 1.000 studi la differenza è piccola: OVH sul profilo Medio costa solo +6% a 10 studi. La curva non è stata riscalata.
- **Ricorrenza e pagamento.** Mensile a consumo, con fattura a fine mese (P: pagamento il mese successivo). Nessun impegno pluriennale, salvo le GPU di T3.
- **`OVH_HDS_CNPG`** vale solo da 5.000 studi (epic E-04) e richiede l'SRE di scala già presente.
- **`RENDER_SUPABASE`** è ammesso solo senza dati reali di pazienti (K-04).

**Voci collegate**

| ID | Voce e perimetro | Unità | Min · Base · Max | Natura e fonte | Ricorrenza e decorrenza | Regola, dipendenze, sovrapposizioni |
|---|---|---|---|---|---|---|
| `TEC_SUPPORTO_HDS` | Business Support OVH, prerequisito della certificazione HDS | €/mese | 250 | S, `05a` §6.3 nota 1 | M; base attivo dal primo studio | **Già incluso** in `TEC_INFRA` OVH: non sommarlo. Se OFF (ammesso solo con N ≤ 50): `TEC_INFRA` − 250, cioè 393 €/mese a 10 studi. Oltre 200 studi il supporto cresce dentro la curva (294 € a 1.000) |
| `TEC_INFRA_PRE` (nuovo) | Ambiente target prima del primo studio: collaudo di M1 | €/mese | 100 · `TEC_INFRA(prov,10)` − supporto separabile (OVH 393) · `TEC_INFRA(prov,10)` | P, su `05a` ed E-05 | M per `TEC_INFRA_PRE_MESI` = 3 (P) prima della fine di M1 | Prima di questi mesi l'ambiente di sviluppo attuale vale 0 (scelto) oppure DS. Per i provider senza scomposizione si usa il valore pieno a 10 (prudente) |
| `TEC_EGRESS` | Egress **straordinario**: esportazione di tutti i dati a un cambio di provider | €/GB | OVH 0 · Scaleway 0,01 (75 GB/mese gratuiti) · AWS 0,081 (0,09 $) · AWS Sovereign 0,081 (P, come Milano) · Hetzner 0,001 · Render 0,081–0,135 | V, `05a` §2 | U all'evento | GB = `TEC_DATI_STUDIO` × anzianità media × N. Si paga al provider **di partenza**. L'egress ordinario è già nelle curve |
| `TEC_DATI_STUDIO` (nuovo) | Dati accumulati per studio | GB/studio/anno | 1,6 · 2,3 · 3,7 | S, `05a` §1.1 (Mix: 2,0 GB file + 0,3 GB DB) | — | Min: −30% per 1–2 poltrone (P). Max: profilo Medio |
| `TEC_CAMBIO` | Lavoro di migrazione fra provider | gg-persona | 12 · 14 · 16 | S, `06` SINTESI §2 | U nel mese `TEC_CAMBIO_MESE` | Valorizzato con la copertura dello sviluppo (T7/T8). Include gli oggetti WORM già sigillati |
| `TEC_CAMBIO_SOVRAPP` (nuovo) | Mesi con doppia infrastruttura | mesi | 1 · 1 · 2 | P; preavviso DPA di 30 giorni (`06`) | U | Costo = `TEC_INFRA(destinazione, N)` × mesi, oltre all'origine |

### 2.2 T2 — Operations/SRE per provider (`TEC_SRE`, `RIS_RUOLI`)

Il **carico** di gestione cresce col provider e con N; il costo dipende dalla copertura (T8). Natura S da `05a` REPORT §6.3D e riga 523. I valori marcati ᴾ sono ipotesi: OVH a 10 studi con il delta di `06` (AWS −0,05 FTE) oppure, per Hetzner, Scaleway e Render, pari al valore a 50 studi.

| Provider (FTE) | 10 | 50 | 200 | 1.000 | 5.000 | 20.000 |
|---|---:|---:|---:|---:|---:|---:|
| OVH_HDS | 0,15 | 0,20 | 0,35 | 0,75 | 1,50 | 2,50 |
| SCALEWAY_HDS | 0,15ᴾ | 0,20 | 0,35 | 0,75 | 1,50 | 2,50 |
| AWS_MILANO | 0,10ᴾ | 0,15 | 0,25 | 0,50 | 1,00 | 2,00 |
| AWS_SOVEREIGN | 0,10ᴾ | 0,15 | 0,25 | 0,50 | 1,00 | 2,00 |
| HETZNER_CNPG | 0,50ᴾ | 0,50 | 0,75 | 1,25 | 2,25 | 4,00 |
| RENDER_SUPABASE | 0,15ᴾ | 0,15 | 0,30 | 0,60 | 1,50 | 3,00 |

**Regole**
- **Decorrenza.** Dal primo studio attivo. Prima, l'impianto dell'infrastruttura è nell'effort di M1 (E-05, E-07), non qui.
- **Interpolazione.** Lineare **sul carico**. Il costo invece è a scaglioni se coperto da personale (un DevOps si assume intero): regola `RIS_ASSUNZIONE`.
- **Cosa non comprende.** Il lavoro MLOps della pipeline STT self-hosted (T3, `TEC_AI_MLOPS`) e la manutenzione dei connettori (T4/T7).
- **Valorizzazione indicativa.** `05a` usa 6.500 €/FTE/mese. Qui il valore deriva da T8:
  - DevOps dipendente: RAL 57.000 × 1,36 / 12 = **6.460 €/mese**;
  - esterno: 500–700 €/gg (base 600) × 20 gg × FTE.

### 2.3 T3 — AI per stack e utilizzo (`TEC_AI`, `TEC_AI_POLT`, `TEC_AI_FISSO`, `TEC_AI_SOGLIA`, `TEC_AI_VOL_MOLT`, `TEC_AI_PREZZO_MOLT`)

Il costo AI si calcola come `listini × token o minuti per operazione × volumi d'uso`. Le tre componenti restano separate e modificabili.

**a) Listini** (V, `04` REPORT §2.1, 30/11/2026, USD, IVA esclusa, reverse charge; si applica `TEC_AI_PREZZO_MOLT`)

| Modello | Input · cache · output ($/1M token) | Uso negli stack |
|---|---|---|
| `gpt-6.1-terra` UE (+10%) | 1,10 · 0,055 · 5,50 | A1; parte «frontier» di B1/B2 e tutte le bozze Scribe |
| `gpt-6-luna` UE | 0,11 · 0,011 · 0,55 | parte «economica» di B1/B2 |
| `mistral-large-3` UE | 0,55 · 0,055 · 1,65 | A2 |
| Claude Sonnet Bedrock UE | 2,20 · 0,22 · 11,00 | A3 |
| STT `gpt-transcribe` UE · `voxtral-mini-transcribe-3` UE | 0,0050 · 0,00385 $/min | A1 · A2/A3/B1 |

**b) Consumo per operazione** (S, `ASSUNZIONI` §3–4, verificato sul codice da `04` §1.1 come conservativo del 10–15%)
- turno agente: 35.000 token di input, di cui 75% in cache, e 1.200 di output;
- bozza Scribe: 6.000 token di input, di cui 40% in cache, e 1.500 di output;
- B1/B2 instradano il 40% dei turni sul modello frontier e il 60% su quello economico.

**c) Volumi per dimensione di studio** (`TEC_AI_VOL`, nuovo; natura **P**)

Le formule sono quelle di `ASSUNZIONI` §2–4:
- visite/giorno = poltrone × 10,67 slot × saturazione;
- turni/giorno = utenti × 8 + visite × 1,5.

Saturazione, quota di visite registrate e minuti per visita sono **interpolati linearmente** fra il profilo Piccolo (1,5 poltrone) e il Medio (3,5 poltrone); a 1 poltrona sono estrapolati. Gli utenti sono un'ipotesi: titolare con assistente, poi +1 per poltrona.

**Non** si è diviso il vecchio costo medio per le poltrone. I volumi non sono mai stati misurati e restano tarati su studi molto saturi.

| Poltrone | Utenti | Saturazione | Visite/mese | Visite registrate | Audio min/mese | Turni agente/mese |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 47,5% | 101,3 | 58,3 (57,5%) | 655,5 (11,25 min/visita) | 472 |
| 2 | 3 | 52,5% | 224,0 | 140,0 (62,5%) | 1.785,0 (12,75) | 816 |
| 3 | 4 | 57,5% | 368,0 | 248,4 (67,5%) | 3.539,7 (14,25) | 1.192 |

**d) Costo a consumo per studio** (`TEC_AI_STUDIO`, €/studio/mese, S)

Il calcolo usa le formule di `04/plot_curves.py`. Come controllo, sul Mix 74/20/6 riproduce esattamente `04`: A1 27,84 · A2 16,29 · A3 43,91 · B1 17,50.

| Stack | 1 poltrona | 2 poltrone | 3 poltrone | media target 26/59/15 | €/poltrona 1 · 2 · 3 |
|---|---:|---:|---:|---:|---|
| A1 | 11,11 | 22,59 | 37,68 | 21,87 | 11,11 · 11,29 · 12,56 |
| A2 | 6,02 | 12,82 | 22,15 | 12,45 | 6,02 · 6,41 · 7,38 |
| A3 | 19,84 | 37,44 | 58,91 | 36,08 | 19,84 · 18,72 · 19,64 |
| B1 | 6,41 | 13,79 | 23,86 | 13,38 | 6,41 · 6,89 · 7,95 |
| B2_VAR | 4,14 | 7,60 | 11,58 | 7,30 | 4,14 · 3,80 · 3,86 |

**Lettura**
- **Il costo per poltrona non è costante.** Cresce con la dimensione perché crescono saturazione, quota Scribe e minuti per visita, mentre gli utenti pesano di più negli studi piccoli. Nel modello il driver è quindi lo **studio per dimensione**, non la poltrona media.
- **Ripartizione A2 (target).** STT 6,09 €, Scribe 0,56 €, agente 5,81 €. I rapporti fra stack cambiano con l'utilizzo: per esempio A1/A2 è 1,85 a una poltrona e 1,70 a tre. Per questo non si usano i rapporti medi di `04`.
- **`B2_VAR`** è la sola parte LLM via API di B2. La parte fissa è al punto e).

**e) Componenti fisse e a scaglioni di B2 e del self-hosting** (`TEC_AI_FISSO`)

| ID | Voce | Unità | Valore | Natura | Regola |
|---|---|---|---|---|---|
| `TEC_AI_GPU_STT` | GPU L40S riservata (STT `faster-whisper`) | €/GPU/mese | 766 | V (Scaleway 1,50 €/h −30%, `04` §2.3) | GPU = max(1, ceil(N × picco audio ÷ 120 RTFx)) + 1 (ridondanza N+1). Sul mix target si aggiunge una GPU **ogni ≈ 274 studi**. Prezzo valido su OVH e Scaleway; con AWS o Hetzner è **DS** (Hetzner GEX45 214 €/mese, non HDS) |
| `TEC_AI_GPU_IMPEGNO` (nuovo) | Durata dell'impegno di ogni GPU riservata | mesi | 12 | S (`04` §2.3) | L'impegno residuo si paga anche se N scende. On-demand (≈ 1.095 €/mese) evita l'impegno a prezzo pieno |
| `TEC_AI_PICCO` (nuovo) | Quota dell'audio caricato nell'ora di punta, quota di turni, fattore di burst, capacità L40S, giorni operativi, GPU di ridondanza | quota · quota · × · RTFx · gg · GPU | 0,20 · 0,15 · 1,5 · 120 · 20 · 1 | S (`ASSUNZIONI` §4, `04`) | Picco audio per studio = audio/mese ÷ giorni × quota ÷ 60 × burst: 0,439 s/s sul target, contro 0,639 sul Mix |
| `TEC_AI_MLOPS` (nuovo) | **Lavoro** MLOps per la pipeline STT, a gradini | €/mese equivalenti | 1.000 (≤200) · 1.800 (≤1.000) · 3.500 (≤5.000) · 5.500 (oltre) | S (`04`) | Gradino, non interpolato. È lavoro, non un costo del provider: circa 0,15 · 0,28 · 0,54 · 0,85 FTE. Va coperto come in T8 e **non si somma** se il ruolo SRE già lo copre |
| `TEC_AI_VARIE` | Rete e storage della pipeline | €/mese | 150 + 0,05 × N | S | — |
| `TEC_AI_B2_TRANSIZIONE` (nuovo) | Mesi con GPU accese e STT via API ancora attivo | mesi | 0,5 · **1** · 2 | P | Costo = mesi × costi fissi B2 (GPU, varie, MLOps se a carico): doppio costo STT durante il passaggio |

**f) Soglie e curve complete** (target 26/59/15; ricalcolo del 3/12)

| Curva (€/studio/mese) | 10 | 50 | 200 | 1.000 | 5.000 | 10.000 | 20.000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| B2_TOT | 275,55 | 60,99 | 20,76 | 13,13 | 11,14 | 10,82 | 10,50 |
| C1 | 1.871,15 | 374,35 | 93,70 | 38,09 | 25,86 | 23,59 | 22,41 |
| C2 | 1.516,05 | 303,33 | 75,94 | 27,06 | 15,54 | 13,62 | 12,45 |
| D2 | 5.423,10 | 1.084,70 | 271,25 | 60,51 | 20,22 | 15,70 | 13,67 |

- **Le curve B2_TOT, C e D includono già GPU, MLOps e varie.** Servono al confronto: non vanno sommate a `TEC_AI_MLOPS` né a T2. C e D non battono B2 entro 20.000 studi, come in `04`. Sono valori ai soli punti indicati: fra un punto e l'altro B2 ha gradini (GPU, MLOps) e **non si interpola**.

**Confronto B1 → B2: non esiste una soglia unica.** Il costo di B2 è a gradini:
- una GPU in più ogni ≈ 274 studi (+766 €/mese);
- un salto dello scaglione MLOps a 200, 1.000 e 5.000 studi (+800, +1.700, +2.000 €/mese).

Il costo di B1 invece cresce in modo lineare. Le due curve si incrociano più volte. Sul mix target, con il lavoro MLOps a carico di B2 (ricalcolo di [03_verifiche.py](./03_verifiche.py)):

| N studi | B1 €/mese | B2 €/mese | GPU | MLOps | B2 − B1 |
|---:|---:|---:|---:|---:|---:|
| 957 | 12.806 | 12.811 | 5 | 1.800 | +5 |
| 958 | 12.820 | 12.819 | 5 | 1.800 | −1 |
| 1.000 | 13.382 | 13.127 | 5 | 1.800 | −254 |
| 1.001 | 13.395 | 14.835 | 5 | 3.500 | +1.440 |
| 1.094 | 14.640 | 15.518 | 5 | 3.500 | +878 |
| 1.095 | 14.653 | 16.291 | 6 | 3.500 | +1.638 |
| 1.367 | 18.293 | 18.290 | 6 | 3.500 | −3 |
| 1.368 | 18.306 | 19.063 | 7 | 3.500 | +757 |
| 2.000 | 26.763 | 25.239 | 9 | 3.500 | −1.525 |

- **Primo incrocio e convenienza successiva.** Il primo incrocio è a 958 studi, ma B2 costa meno solo fra 958 e 1.000 studi e a 1.367. Lo è stabilmente (entro 20.000) **da 1.494 studi**, e fino a circa 2.000 il margine resta sottile (39 €/mese a 1.500).
- **`TEC_AI_SOGLIA` è un output da ricalcolare, non un trigger.** Gli intervalli cambiano con mix, volumi, picco e copertura MLOps:

  | Variante | Primo incrocio | B2 < B1 negli intervalli |
  |---|---:|---|
  | Base | 958 | 958–1.000, 1.367, ≥ 1.494 |
  | MLOps già coperto da personale esistente | 406 | ≥ 406 |
  | Mix 40/50/10 | 1.740 | ≥ 1.740 |
  | Mix 10/60/30 | 764 | 764–1.000, 1.089–1.091, ≥ 1.190 |
  | Volumi × 0,8 · × 1,2 | 1.871 · 798 | ≥ 1.871 · 798–1.000, 1.138–1.139, ≥ 1.243 |
  | Burst 1,0 · 2,0 | 704 · 2.002 | 704–820, 831–1.000, 1.113–1.231, ≥ 1.240 · 2.002–2.051, ≥ 2.129 |

  Contro A2 il primo incrocio è a 2.066 studi con MLOps a carico e a 480 con MLOps coperto. La stima precedente di 1.915 era errata.
- **Il confronto mensile non decide la migrazione.** Passare a B2 richiede anche:
  - lo sviluppo E-20 (9 gg, 4.500 € se esterno);
  - la transizione (`TEC_AI_B2_TRANSIZIONE`, 1 mese di costi fissi B2 in più);
  - l'impegno GPU di 12 mesi (46.000 € a 1.000 studi), che resta dovuto se N scende.

  A N costante, con MLOps ed E-20 esterni:
  - a 1.000 studi il risparmio di 254 €/mese recupera 10.330 € in 41 mesi;
  - a 1.001 studi non c'è recupero;
  - a 2.000 studi il recupero è in circa 10 mesi;
  - se il lavoro MLOps è già coperto, a 1.000 studi bastano circa 4 mesi.

  Il dettaglio è nel §4.2, caso 2a.
- **Regola per il motore (passo 4–5).**
  - B2 è una scelta di configurazione (`TEC_AI_STACK`, `TEC_AI_SWITCH_MESE`) o un confronto fra configurazioni, mai un passaggio automatico al superamento di un N.
  - Per proporre il passaggio, il motore calcola mese per mese i costi di B1 e B2 sul percorso di N del piano, compresi i gradini. Somma la differenza su un orizzonte di almeno 12 mesi (l'impegno GPU) e la confronta con E-20, la transizione e il rischio di impegno residuo.
  - Usare B2 dove costa di più resta ammesso, con avviso (K-09).

**g) Moltiplicatori e compatibilità**
- `TEC_AI_VOL_MOLT` (1,0; 0,5–1,5) agisce sui volumi; `TEC_AI_PREZZO_MOLT` (1,0; 0,5–1,3) sui listini; `FX_USD_EUR` sul cambio.
- **Picchi.** Cambiano solo le componenti fisse (GPU), non quelle a consumo.
- **Approvazioni.** A1 e B1/B2 richiedono l'approvazione di OpenAI UE (`TEC_AI_APPROV`, lead time 2–6 settimane). B1/B2 richiedono anche il router E-19, in M2.
- **Effort per stack** (T7):
  - E-19 router, 5–7 gg, necessario per B1/B2;
  - E-20 STT self-hosted, 7,5–10,5 gg, al passaggio a B2;
  - con A2 o A3 fissi, E-19 ed E-20 si tolgono.

**h) Consumi AI di sviluppo e collaudo** (`TEC_AI_TEST`, nuovo; classe R&D)

I dati sintetici evitano i dati personali ma non rendono gratuite le chiamate API. Questi consumi sono separati da quelli dei clienti (`TEC_AI_STUDIO` × studi attivi) e non si sommano ai loro volumi.

| ID | Voce | Unità | Min · Base · Max | Natura | Regola |
|---|---|---|---|---|---|
| `TEC_TEST_INIZIO` | Decorrenza | mese | `CAL_SVI_INIZIO` (modificabile) | P | Fase «sviluppo» fino al primo studio, poi fase «esercizio» senza termine |
| `TEC_AI_TEST_MODO` | Modalità | selettore | **volumi** · budget · zero | P | «Zero» solo come scelta dichiarata, per esempio con crediti gratuiti documentati. Non si deduce dall'assenza di clienti |
| `TEC_AI_TEST` sviluppo | Test end-to-end, valutazioni e regressione su dati sintetici | studi-equivalenti da 2 poltrone | 2 · **5** · 15 | **P**: ipotesi proposta, nessuna misura | Costo = studi-eq × `TEC_AI_STUDIO`(stack, 2 poltrone). Con B1: **69 €/mese** (range 28–207); A2: 64; A1: 113; A3: 187 |
| `TEC_AI_TEST` esercizio | Collaudo dei rilasci in staging | studi-equivalenti | 1 · **2** · 5 | P | Con B1: 28 €/mese |
| `TEC_AI_TEST_BUDGET` | Budget mensile, alternativa ai volumi | €/mese | DS | DS | Solo con modo = budget |

**Sovrapposizioni escluse.**
- `RIS_STRUMENTI` copre gli abbonamenti agli assistenti di sviluppo, non le chiamate API del prodotto.
- `TEC_INFRA_PRE` copre l'hosting, non le API.
- Le GPU di B2 non esistono prima del passaggio a B2.
- Con A1 o B1 i listini UE presuppongono l'approvazione di OpenAI UE. Prima dell'approvazione lo stack di test è una scelta, non un costo diverso.

### 2.4 T4 — Connettori e servizi accessori (`TEC_FISCALE`, `TEC_CONSERV`, `SRV_*`, `CMP_CASA`)

**a) Connettori core: costo di Toof** (COGS, S salvo dove indicato)

| ID | Voce | Unità | Valore | Natura e fonte | Regola e sovrapposizioni |
|---|---|---|---|---|---|
| `TEC_CONN_DOC` (nuovo) | Intermediario SDI/STS, prezzo per documento | €/doc | curva sotto | S, derivato da `05b` §3 (fiscale ÷ documenti); benchmark A-Cube 0,04→0,013 | Setup e canone 0 € (V, `05b`) |
| `TEC_CONN_DOC_VISITA` (nuovo) | Documenti fiscali per visita | doc/visita | 0,4 · **0,5** · 0,6 | S, `05b` §3 (130 su 260 visite) | Media target: **106,9 fatture/studio/mese**, contro 130 sul Mix |
| `TEC_CONN_QUOTE` | STS (B2C) / SDI | quota | 0,90 / 0,10 | S, `05b` §3.3 | Con WS TS diretto si paga all'intermediario solo il 10% SDI |
| `TEC_CONN_WS_MANUT` (nuovo) | Manutenzione del WS TS diretto | gg-persona/anno | 3 · 4 · 8 (8 da 5.000 studi) | S, `05b` §3.3 | **Lavoro**: in `05b` era valorizzato a 250–400 €/mese **dentro** i connettori. Qui va in T7/T8 e solo dopo E-31 |
| `TEC_CONN_CASA` = `CMP_CASA` | Google CASA AL1 (solo con `gmail.readonly`) | €/anno | 610 · 770 · 770 | V/S, `05b` §1 (499–855 $) | A, dal lancio M2; 0 in pilota; AL2 circa 4.500 €/anno da 5.000 studi. **Unica fonte** del costo CASA: in `05b` era una colonna della curva dei connettori, in T11 è solo richiamato. Copertura solo esterna (laboratorio autorizzato) |
| `TEC_CONN_PEC_MS_META` | PEC, Microsoft Graph (MCPP), Meta Tech Provider, sandbox | € | 0 | V, `05b` | Pesano solo i tempi di approvazione (1–4 settimane) |

| €/documento | 10 | 50 | 200 | 1.000 | 5.000 | 10.000 | 20.000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `TEC_CONN_DOC` | 0,040 | 0,030 | 0,022 | 0,022 | 0,017 | 0,017 | 0,013 |

**Formula.**
- `TEC_FISCALE` = intermediario: costo connettori = N × documenti × `TEC_CONN_DOC(N)` + CASA/12.
- WS diretto attivo: N × documenti × 10% × `TEC_CONN_DOC(N)` + CASA/12, più la manutenzione `TEC_CONN_WS_MANUT` come lavoro (T7/T8).

**WS TS diretto: quattro grandezze distinte.** Il selettore `TEC_FISCALE` resta libero (intermediario o WS diretto). Le grandezze sono:

| Grandezza | Definizione | Valori base (target 26/59/15, lavoro esterno a 500 €/gg) |
|---|---|---|
| Risparmio operativo mensile | 90% × documenti × N × `TEC_CONN_DOC(N)` − manutenzione (4 gg/anno = 167 €/mese se esterna, 0 € di esborso se coperta da personale esistente) | negativo sotto 59 studi; 96 € a 100; 362 € a 250; 891 € a 500; 1.949 € a 1.000 |
| Investimento iniziale | E-31 × tariffa della copertura | 16,5 gg = **8.250 €** esterni; 0 € di esborso se interno (allocazione 5.858 €). E-31 include anche la FEA wholesale: attribuirlo tutto al WS è prudente |
| Recupero a N costante | investimento ÷ risparmio operativo | 86 mesi a 100 studi; 44 a 150; **23 a 250**; 9 a 500; 4 a 1.000 |
| Convenienza su orizzonte | Σ risparmio(N_t) sull'orizzonte `TEC_WS_ORIZZONTE` (P: 12 · **24** · 36 mesi) − investimento ≥ 0, con N_t dal piano clienti | a N costante, recupero entro 12 / 24 / 36 mesi da 404 / 242 / 178 studi |

**Esempi con orizzonte di 24 mesi** (WS attivo dal mese 1):

| Percorso di N | Saldo |
|---|---:|
| 100 → 300 studi | −1.675 € |
| 250 costanti | +444 € |
| 250 → 1.000 studi | +19.485 € |

I **250 studi** di `05b` restano un **riferimento storico** (`TEC_WS_RIF_STORICO`): non sono un passaggio automatico né una soglia universale. Il motore valuta il WS sul percorso di crescita e sull'orizzonte dichiarati.

**b) Servizi accessori: un'unica fonte di costo per servizio**

Ogni servizio ha **una sola** riga di costo (`SRV_*_COSTO`), richiamata dalle quattro modalità di `SRV_INCLUSI`.

| Servizio | ID costo | Valore | Natura e fonte | Driver |
|---|---|---|---|---|
| WhatsApp Cloud API | `SRV_WA_TARIFFA` | utility 0,0248 · marketing 0,0658 · service 0 €/msg fino a 1.000 al mese per numero | **V**, listino Meta Italia (`05b` §2.2, 30/11/2026; variazioni solo a inizio trimestre) | 1,2 utility + 0,15 recall + 0,8 service per visita (S) |
|  | `SRV_WA_COSTO` | 1 · 2 · 3 poltrone: **3,39–4,02 · 7,50–8,88 · 12,32–14,58** €/studio/mese; SMS di riserva 10% (Brevo 0,044 €/SMS): +0,54 · +1,18 · +1,94 | S (tariffe V × volumi P) | base = recall «marketing» (prudente) |
| Firma FEA OTP | `SRV_FEA_COSTO` | Openapi 0,85–1,10 €/firma; wholesale Namirial/Aruba 0,45–0,70 €/firma solo dal mese scelto `SRV_FEA_WHOLESALE_DAL`, con E-31 completato e contratto wholesale (rev. passo 5: non più a soglia di 200 studi; stessa tariffa per costo e rifatturazione) | S, `05b` §1.4 | `SRV_FEA_VOLUME` 0,19 firme/visita (P, da `03` §6.2), cioè circa 19 · 43 · 70 firme/mese |
| Conservazione AgID gestita | `SRV_CONSERV_COSTO` | curva sotto; 0 con AdE gratuita (base) | S, `05b` | per studio attivo, a scaglioni |
| Migrazione assistita | `ONB_MIG_*` (T5) | — | S | per nuovo studio |

| Conservazione (€/studio/mese) | 10 | 50 | 200 | 1.000 | 5.000 | 10.000 | 20.000 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `SRV_CONSERV_COSTO` | 1,00 | 1,00 | 0,80 | 0,50 | 0,35 | 0,25 | 0,25 |

**Le quattro modalità** (`SRV_INCLUSI` per servizio; `SRV_MARKUP` nuovo, base 0%)

| Modalità | Ricavo di Toof | Costo di Toof (COGS) | IVA |
|---|---|---|---|
| **Incluso** nel canone | 0 (è nel prezzo per poltrona) | costo × volume | nessuna separata |
| **Add-on** a prezzo fisso | prezzo add-on (DS) | costo × volume | 22% sul prezzo |
| **A consumo, rifatturato da Toof** | costo × volume × (1 + `SRV_MARKUP`) | costo × volume. **Non si azzera** perché recuperato | 22% sulla rifattura |
| **Diretto**: lo studio paga il fornitore | 0 | 0 | — |

Base di `02`: WhatsApp diretto; FEA a consumo rifatturato; conservazione non inclusa; migrazione inclusa.

**c) Connettori in sviluppo e collaudo** (`TEC_CONN_TEST`, nuovo; classe R&D; decorrenza `TEC_TEST_INIZIO`)

La sandbox gratuita è ammessa solo dove è documentata. Le operazioni reali di collaudo restano a pagamento.

| Opzione | Voce | Unità | Min · Base · Max | Natura e fonte | Costo base |
|---|---|---|---|---|---|
| `sandbox_acube` | Sandbox A-Cube (SDI, STS, conservazione) e attivazione | € | 0 | **V**, `05b` fonte F29 e tabella M1–M2 («€0 attivazione, Sandbox gratuite», 30/11/2026) | 0 (gratuità documentata) |
| `sandbox_fea` | Sandbox Openapi FEA | € | 0 | **V**, `05b` tabella M1–M2 | 0 (gratuità documentata) |
| `graph_google_pec` | Microsoft Graph, Google, PEC in sviluppo | € | 0 | S, `05b` §1 | 0; le caselle di test sono già in `GEA_SOFTWARE` |
| `whatsapp` | Messaggi template di test | msg/mese | 0 · **200** · 500 | **P**: gratuità dei test non verificata | × tariffa utility = **5 €/mese**, dall'approvazione Meta (M2) |
| `doc_produzione` | Documenti di collaudo SDI/STS in produzione | doc/mese | 0 · **50** · 200 | P | × `TEC_CONN_DOC(10)` = **2 €/mese**, negli ultimi `TEC_INFRA_PRE_MESI` |
| `fea_produzione` | Firme FEA di collaudo in produzione | firme/mese | 0 · **10** · 30 | P | × 1,10 € = **11 €/mese**, se la FEA è attiva |

Gli importi sono piccoli. Restano voci esplicite perché lo zero sia una scelta e non una deduzione.

### 2.5 T5 — Migrazione, formazione e attivazione (`ONB_*`, `SRV_MIG`, `CAC_TOT`)

Costi per **nuovo studio** (NS), di classe «attivazione»: fuori dal margine lordo, dentro `CAC_TOT`.

| ID | Voce | Carico | Costo esterno | Natura e fonte | Regola |
|---|---|---|---|---|---|
| `ONB_MIG_ORE` | Migrazione L1 self-service · L2A assistita standard · L2B on-premise · L2C custom | 0,25–0,5 · 2–4 · 4–8 · 10–18 h (base = centro) | `ONB_ORA_EXT` × ore | S, `05c` §3.2 | Gli adapter si costruiscono al primo studio di ogni gestionale (effort in T7, E-34) |
| `ONB_MIG_MIX` | Quote L1/L2A/L2B/L2C | primi 50 nuovi studi 20/30/35/15 → **5,18 h**; poi 45/30/20/5 → **2,97 h** | — | S, `05c` (mix con studi medi e grandi: prudente per 1–3 poltrone) | Sostituire con i dati dei piloti |
| `ONB_FORMAZIONE` | Formazione a distanza (titolare, clinico, segreteria) | 2 · **3** · 4 h | come sopra | **P**, nessuna fonte in repo. Benchmark di prezzo: Open Dental 80 $/h, setup Deskvibe 1.200 € (`pivano/05`) | — |
| `ONB_SETUP` (nuovo) | Configurazione assistita: utenti e MFA, agenda, listino, credenziali TS, SDI, WhatsApp, PEC | 1 · **1,5** · 2 h | come sopra | P, sui tempi di `05b` | — |
| `ONB_ORA_EXT` | Tariffa esterna data ops/onboarding | — | 55 · **62,5** · 70 €/h | S, `05c` (coerente con 440–560 €/gg di `06`) | 22% detraibile; pagamento a 30 gg (P) |
| `ONB_ORA_INT` | Costo orario interno | — | 35 · 40 · 45 €/h | S, `05c` | **Solo allocazione** in `CAC_TOT`: nessun esborso se il ruolo è già contabilizzato |

**Totali per nuovo studio** (base)
- primi 50: **9,7 h**, pari a **605 €** se tutto esterno;
- dal 51°: **7,5 h**, pari a **467 €**.

**Decorrenza.** Tra la firma e il go-live (`ONB_GO_LIVE`).

**Regole**
- **Recesso nel periodo di prova o pilota non convertito.** I costi di attivazione restano sostenuti (`RIMB_PROVA_QUOTA`).
- **`SRV_MIG` = a pagamento.** Il costo resta e si aggiunge un ricavo una tantum (prezzo DS).
- **Cliente da referral.** Stessa attivazione.

### 2.6 T6 — Assistenza (`AST_CARICO`, `AST_CAPACITA`)

COGS ricorrente per studio attivo. **Nessuna fonte in repo.** I valori sono ipotesi (P), controllate con un benchmark.

| ID | Voce | Min · Base · Max | Natura e fonte | Regola |
|---|---|---|---|---|
| `AST_CARICO` anno 1 | Ore per studio attivo nei primi 12 mesi, compresa l'assistenza intensiva del go-live | 0,5 · **1,0** · 2,0 h/studio/mese | P | Driver: studi con anzianità ≤ 12 mesi |
| `AST_CARICO` anni 2+ | Ore per studio attivo | 0,25 · **0,5** · 1,0 h/studio/mese | P | Driver: studi con anzianità > 12 mesi |
| `AST_UTILIZZO` (nuovo) | Quota del tempo dedicata alle richieste | 65 · **75** · 85% | P | `AST_CAPACITA` = 20 gg × 8 h × utilizzo ÷ carico = **120 studi/FTE (anno 1) · 240 (anni 2+)** |
| `AST_STRUMENTI` | Helpdesk e ticketing | 0 · **DS** · 60 €/posto/mese | DS, nessun listino verificato | Se valorizzato in `GEA_SOFTWARE`, non ripeterlo |
| `AST_ORA_EXT` | Assistenza esternalizzata | DS | DS | — |

**Controllo con il benchmark.**
- Un FTE di assistenza (RAL 31.000 × 1,36) costa 3.513 €/mese, cioè 29,3 €/ora produttiva.
- Con 0,5 h/studio/mese il costo è **14,6 €/studio/mese**.
- Il benchmark SaaS Capital 2025 (assistenza più customer success: mediana 9% dell'ARR) applicato al ricavo medio del target (89 € × 1,89 poltrone = 168,2 €/mese) dà **15,1 €**. Le due grandezze sono coerenti.
- [SaaS Capital](https://www.saas-capital.com/blog-posts/spending-benchmarks-for-private-b2b-saas-companies/) è un dato aggregato di SaaS B2B privati, non del settore dentale.

### 2.7 T7 — Sviluppo per milestone e manutenzione (`SVI_*`, `RIS_COSTO_GG_*`, `RIS_GG_MESE`, `TEC_EFFORT_DELTA`)

**Effort** in giorni-persona (S, `06` BACKLOG del 1/12/2026). Il «centro» è il *mid* di `06`. Al valore si applica `SVI_EFFORT_MOLT`.

| ID | Blocco | AI-assistito min · centro · max | Classico min · centro · max | Avvio |
|---|---|---|---|---|
| `SVI_M1` | Pilota controllato (22 epic) | 145,5 · 171,25 · 197 | 211 · 247 · 283 | `CAL_SVI_INIZIO` |
| `SVI_M2` | Lancio commerciale, totale | 57 · 68,25 · 79,5 | 77 · 92,5 · 108 | dopo M1 |
| — di cui bloccanti | | 40 · 47,75 · 55,5 | — | |
| — E-19 router LLM | necessario per B1/B2; fuori con A2/A3 fissi | 5 · 6 · 7 | 7 · 8,5 · 10 | |
| — E-14 pseudonimizzazione | opzionale | 5 · 6 · 7 | 7 · 8,5 · 10 | |
| — E-25 FEA ed export CBCT | CBCT entro il 31/12/2027 | 7 · 8,5 · 10 | 10 · 12 · 14 | |
| `SVI_M3` E-04 | Valkey e replica (~400 studi), celle (~1.500), CNPG (≥5.000) | 15 · 19 · 23 | 20 · 25 · 30 | trigger |
| `SVI_M3` E-20 | STT self-hosted (passaggio a B2) | 7,5 · 9 · 10,5 | 10 · 12 · 14 | alla scelta di B2 (configurazione o decisione su orizzonte, §2.3 f): non automatico |
| `SVI_M3` E-31 | WS TS diretto e FEA wholesale | 14 · 16,5 · 19 | 18 · 21,5 · 25 | alla scelta del WS diretto (valutazione su `TEC_WS_ORIZZONTE`, §2.4 a; 250 studi solo come caso illustrativo); fuori se `TEC_FISCALE` = solo intermediario |
| `SVI_M3` E-34 | Adapter on-premise (8–12 gg ciascuno) | 21 · 26 · 31 | 31 · 38,5 · 46 | al primo cliente di ogni gestionale |
| `SVI_V2` | Moduli v2 | 33 · 40,5 · 48 | 45 · 55 · 65 | off |
| `SVI_OPZ` | Funzioni dei concorrenti | DS | DS | off |
| `TEC_EFFORT_DELTA` | Partenza su AWS (E-05 su ECS) | −3,5 · −3,25 · −3 | −5 · −4,5 · −4 | M1. Altri provider 0; Hetzner DS (gestione self-managed non stimata) |
| `SVI_MANUT` | Manutenzione correttiva e normativa dopo M2 | 15 · **20** · 25 % annuo dell'effort rilasciato | — | P, prassi non verificata. Base ≈ 48 gg/anno ≈ 0,2 FTE su circa 240 gg di M1+M2. Con E-31 attivo si aggiunge `TEC_CONN_WS_MANUT` |
| `RIS_STRUMENTI` | Strumenti AI di sviluppo | 90 · 135 · 180 €/posto/mese | — | V (listini, `07` §1.3). Posti = FTE interni o non retribuiti; non per esterni |

**Costo e durata**
- **Costo** = Σ quote × effort × tariffa della copertura:
  - esterna: `RIS_COSTO_GG_EXT` (T8);
  - interna retribuita: il costo è lo stipendio del ruolo già contato, mentre `RIS_COSTO_GG_INT` serve solo per l'allocazione;
  - non retribuita: 0 €, con carico visibile (K-13).
- **Durata** = effort × `SVI_EFFORT_MOLT` ÷ (`SVI_FTE` × `RIS_GG_MESE`). Per esempio, M1 al centro con 2,5 FTE e 20 gg dura 171,25 ÷ 50 = **3,4 mesi**: è il solo calcolo, senza i tempi esterni incomprimibili.
- **Tempi esterni incomprimibili** (`06` §3):
  - pareri legali: 4–6 settimane;
  - Meta: 2–4 settimane;
  - pentest e CASA: 4–8 settimane.

  Fanno da **durata minima**, non da costo.
- **Carichi interni senza costo esterno.** Le epic di coordinamento legale e di audit (E-35, E-36) sono effort interno. Gli onorari legali e il pentest sono in T11: non c'è doppio conteggio.

### 2.8 T8 — Catalogo dei costi di ruoli e coperture (`RIS_RUOLI`, `RIS_COSTO_AZIENDA`, `FON_COMP`)

| ID | Voce | Min · Base · Max | Natura e fonte | Note |
|---|---|---|---|---|
| `RIS_COSTO_AZIENDA` | Da RAL a costo azienda, dipendente | 1,32 · **1,36** · 1,42 | **B**: IVS datore 23,81% + contributi minori (NASpI, malattia, CUAF, fondi) circa 4–6% + TFR 6,91% + INAIL circa 0,4% ([calcolatori di settore](https://www.ilcommercialistaonline.it/costo-del-lavoro-quanto-costa-un-dipendente/)) | **DV** consulente del lavoro: CCNL, agevolazioni escluse. Cassa: tredicesima a dicembre; contributi il 16 del mese successivo; TFR accantonato e pagato all'uscita |
| `RIS_COEFF_GS` (nuovo) | Compenso dell'amministratore → costo della società (Gestione Separata, 2/3 a carico della società) | 1,22 · 1,23 · 1,24 | **DV**: aliquota amministratori circa 33–35%, non riverificata il 3/12 | Alternativa per `FON_COMP` (founder amministratore); in alternativa founder dipendente con `RIS_COSTO_AZIENDA` |
| `RIS_GG_MESE` | Giornate produttive per FTE | 18 · 20 · 21 | P (`02`) | Le tariffe interne di `06` implicano circa 220 gg/anno (18,3/mese) |

**RAL per ruolo** (`RIS_RUOLI`). Costo azienda mensile = RAL × `RIS_COSTO_AZIENDA` ÷ 12. Base: centro, salvo indicazione.

| Ruolo | RAL min · base · max (€) | Costo azienda base (€/mese) | Natura e fonte |
|---|---|---:|---|
| Full-stack senior | 50.000 · 57.500 · 65.000 | 6.517 | S, `06` REPORT §7.2 |
| DevOps/SRE senior | 53.000 · 57.000 · 63.000 | 6.460 | S, `05a` §6.3D (6.500 €/mese) e `06` (355–420 €/gg) |
| Data ops / onboarding | 42.000 · 48.000 · 55.000 | 5.440 | S, `06` (280–360 €/gg) ricondotto a RAL |
| Assistenza clienti | 25.000 · 31.000 · 36.000 | 3.513 | B, [Payscale IT](https://www.payscale.com/research/IT/Job=Customer_Support_Specialist/Salary/8d41eed4/Early-Career) (25°–75° percentile) |
| Commerciale SDR | 25.000 · 30.000 · 32.000 + variabile 5–8 k€ | 3.400 + variabile | B, [Skipcall 2026](https://skipcall.io/it/blog/stipendio-sdr-italia) (cita Glassdoor IT, febbraio 2026) |
| Account executive | 45.000 · **DS** · 80.000 | DS | B, fonti disperse |
| Amministrazione | DS | DS | In base coperta dal commercialista esterno (T10) |

**Tariffe esterne e costi interni per giornata** (S, `06` REPORT §7.2; IVA esclusa, 22% detraibile; regime forfettario senza IVA; pagamento a 30 gg, P)

| Profilo | Esterno €/gg (min · base · max) | Interno €/gg (solo allocazione) |
|---|---|---|
| Full-stack senior | 400 · 500 · 600 | 310 · 355 · 400 |
| DevOps/SRE senior | 500 · 600 · 700 | 355 · 387,5 · 420 |
| Data ops | 440 · 500 · 560 | 280 · 320 · 360 |

**Regole di copertura** (da `02` §3.5, applicate a T2, T5, T6, T7, T9, T11)

| Copertura | Esborso | Carico | Uso in `CAC_TOT` e contribuzione |
|---|---|---|---|
| Personale già contabilizzato (ruolo T8 o founder in `FON_COMP`) | 0 incrementale: lo stipendio è già contato una volta | consuma capacità (K-14) | allocazione a costo orario, senza secondo esborso |
| Interna non retribuita | 0 | visibile (K-13) | 0, segnalato |
| Esterna | tariffa × quota, oppure DS | nessuno | costo pieno |
| Mista | somma delle quote | ripartito | per quota |

`FON_COMP` resta **DS**: nessun importo è proposto per i compensi dei founder. Un founder retribuito è una riga di `FON_COMP` e non compare anche in `RIS_RUOLI` (K-12).

### 2.9 T9 — Vendita per canale (`CAN_*`, `ACQ_CAC_VAR`, `ACQ_FISSO`, `REF_COSTI_RESIDUI`)

Componenti, non CAC: il CAC effettivo è un output dei passi 4–5.

| Componente | ID | Driver | Valore | Natura e fonte | Classe e regola |
|---|---|---|---|---|---|
| **Fisso**: personale commerciale | `CAN_FTE` × T8 | M | SDR 3.400 €/mese + variabile; AE DS | B | Vendita. Capacità `CAN_CAPACITA` = 160 h × quota vendita ÷ `CAN_DEMO_ORE` (es. 70% → **45 demo/FTE/mese**) |
| **Fisso**: eventi, digitale, materiali | `ACQ_FISSO` | M | DS | DS | Vendita. Nessun listino verificato (fiere, sponsorizzazioni, pubblicità) |
| **Per contatto** | `CAN_LEAD_COSTO` | per contatto | DS | DS | Vendita. 0 per il canale referral |
| **Per demo** | `CAN_DEMO_ORE` | per demo | 1,5 · **2,5** · 4 h | P | Carico; costo secondo copertura (es. SDR interno: 2,5 × 26,6 €/h = **66 €** di allocazione) |
| **Per chiusura** | `CAN_CHIUSURA_ORE` | NS | 0,5 · **1** · 2 h | P | Carico |
| **Provvigione** agente | `CAN_PROVV_AGENTE` | NS | 10 · **DS** · 20% del valore del primo anno | P, nessuna fonte verificata | Vendita; storno se il cliente recede durante la prova (DV) |
| Contributo **Enasarco** | `CAN_ENASARCO` | sulla provvigione | **8,5%** a carico del preponente | **V** 2026: aliquota 17% (50/50); massimali 30.478 € plurimandatario e 45.717 € monomandatario; minimali 515 e 1.026 € ([Assolombarda](https://www.assolombarda.it/servizi/lavoro-e-previdenza/informazioni/minimali-e-massimali-enasarco-2026)) | Versamento trimestrale. Per agenti società di capitali il regime è diverso (DV). FIRR e indennità di fine rapporto: DS/DV |
| **Quota ricorrente** ai partner | `CAN_PARTNER_QUOTA` | % dei ricavi | DS | DS | **COGS**, non vendita |
| **Referral**, costi residui | `REF_COSTI_RESIDUI` | NS | 100% di demo e chiusura; 0% generazione contatti | P | Attivazione invariata. Il premio è una riduzione di ricavi (passo 4), non un costo di T9 |
| **Modalità semplice** | `ACQ_CAC_VAR` | NS | 300 · **DS** · 1.500 € | P (range illustrativo; `07` usava 0/500/1.000 solo come sensibilità) | Un valore inserito qui è un'ipotesi dichiarata (K-11). Non sommarlo alle componenti dell'imbuto (K-06) |

**Composizione nell'imbuto** (passo 4), per canale e per nuovo studio:

```
contatti × CAN_LEAD_COSTO
+ demo × CAN_DEMO_ORE × costo orario della copertura
+ CAN_CHIUSURA_ORE × costo orario
+ provvigione × (1 + 8,5% Enasarco)
```

Il costo fisso del personale si conta una volta. Le ore allocate a demo e chiusura servono solo per la capacità e per `CAC_TOT`, senza secondo esborso.

### 2.10 T10 — Costi generali e amministrativi (`GEA_*`)

| ID | Voce | Unità | Min · Base · Max | Natura e fonte | Ricorrenza, decorrenza, note |
|---|---|---|---|---|---|
| `GEA_COSTITUZIONE` | Costituzione di una Srl ordinaria: notaio, imposta di registro 200 €, bollo circa 156 €, diritti 90–130 €, vidimazione libri 309,87 € | € | 2.300 · 3.375 · 4.450 | **B** ([NotaiOnline](https://notaionline.it/guida/costo-costituzione-srl-notaio/), stime 2026); imposte fisse **V** (DPR 131/1986, 642/1972, 641/1972) | U. Con `FIN_PRE` = vietate va pagata alla chiusura della raccolta (K-01). Le esenzioni della Srls non valgono per la Srl ordinaria |
| `GEA_TASSA_LIBRI` (nuovo) | Tassa annuale di vidimazione dei libri sociali | €/anno | 309,87 (516,46 con capitale > 516.456,90 €) | **V**, DPR 641/1972 | A, entro il 16 marzo; il primo anno è pagata in costituzione |
| `GEA_CCIAA` (nuovo) | Diritto annuale camerale, fascia fino a 100.000 € di fatturato | €/anno | 100 · 120 · 120 | **V**: 200 € ridotti del 50%, +20% dove deliberato ([sintesi 2026](https://www.investireoggi.it/diritto-camerale-2026-chi-paga-15-euro-chi-200-e-chi-va-a-scaglioni/)) | A. Oltre 100 k€ si applicano aliquote per scaglione. L'esenzione per le startup innovative **non** è in base (K-18) |
| `GEA_COMMERCIALISTA` | Contabilità ordinaria, bilancio, dichiarazioni, LIPE | €/anno | 2.500 · **DS** · 6.000 | P, nessun preventivo | M/A. Distinto da `CMP_MANUT_FISC` (fiscalità del prodotto) |
| `GEA_PAGHE` | Elaborazione paghe | €/cedolino/mese | 25 · **DS** · 45 | P | M per dipendente o amministratore retribuito |
| `GEA_BANCA` | Conto e servizi bancari | €/mese | 0 · **DS** · 30 | P | Commissioni d'incasso in T12 |
| `GEA_SOFTWARE` | Google Workspace Business Starter, annuale · mensile | €/utente/mese | 6,80 · 6,80 · 8,10 | **V** ([prezzi IT](https://workspace.google.com/intl/it/pricing.html)) | M per persona. Altri strumenti (CRM, helpdesk, password manager): DS |
| `GEA_ASSICURAZIONI` | RC generale, D&O | €/anno | 500 · **DS** · 2.000 | P | A. **Sovrapposizione**: il rischio cyber è spesso nella polizza Tech E&O (`CMP_RC`): non contarlo due volte |
| `GEA_LEGALE_RACCOLTA` | Patti parasociali, aumento di capitale, notaio | €/round | 3.000 · **DS** · 10.000 | P | U al `FIN_RACC_MESE`; pagata con la raccolta |
| `GEA_SEDE` | Sede | €/mese | **0 (scelto)** | P | — |
| `GEA_VARIE` | Contingenza | % delle spese G&A | 5 · **DS** · 10 | P | Solo sulle G&A, non sul totale |
| `INC_INSOLUTI` | Perdite su crediti | % del fatturato | da `02` (DS · P 1) | — | G&A; nessun nuovo valore |

### 2.11 T11 — Compliance e legale (`CMP_*`, `TEC_MDR`)

Per ogni voce si separano: **attività necessaria**, **applicabilità da validare**, **misura prudenziale** e **opzione commerciale**. Nessun obbligo è introdotto sulla base dei soli vecchi report.

**a) Avvio, una tantum** (S, componenti del bundle de-duplicato di `07` §1.1, da `01` §6, `02` §8.1, `03` §6.1; 22% detraibile; decorrenza M1, prima dei dati reali)

| ID | Componente | Min · Base (centro) · Max (€) | Classificazione |
|---|---|---|---|
| `CMP_LEG_01A` | Parere MDR/AI Act, destinazione d'uso, Art. 50, Non-MDSW | 4.000 · 7.000 · 10.000 | Applicabilità da validare (DV); comprende `CMP_MDR_PARERE` |
| `CMP_LEG_01B` | ToS SaaS B2B, clausole L. 24 e D.Lgs. 211, informativa IA | 3.000 · 5.000 · 7.000 | Necessaria commercialmente (contratto) |
| `CMP_LEG_02A` | Validazione privacy e giuslavoristica | 3.000 · 5.000 · 7.000 | DV |
| `CMP_LEG_02B` | Kit privacy: DPA, DPIA, registro, informative | 2.917 · 4.792 · 6.667 | **Attività obbligatoria** (GDPR artt. 13, 14, 28, 30); già dedotto 1/6 per l'informativa duplicata |
| `CMP_LEG_03A` | Validazione commercialista (B2C/B2B, bollo, STS) | 2.000 · 3.500 · 5.000 | DV |
| `CMP_LEG_03B` | Validazione medico-legale (cartella, FEA, FSE) | 2.000 · 3.250 · 4.500 | DV |
| **Totale `CMP_LEGALE_INIZ`** | copertura esterna | **16.917 · 28.542 · 40.167** | Copertura mista (documenti con bozza interna e revisione al 50%): 13.958–23.646 (`07`). Interna: 0 € esterni; adeguatezza DV |
| `CMP_TEST_INIZ` (nuovo) | Penetration test iniziale | 4.000 · 6.500 · 9.000 | Misura prudenziale, prima del lancio M2; copertura interna ammessa |
| `CMP_ISO` | ISO 27001 | 12.000–25.000 + 3.000–6.000/anno | Opzione commerciale (off) |
| `CMP_MDR` | Scenario MDR classe IIa | 47.000–125.000 + 23.000–55.000/anno, ritardo 12–24 mesi | Solo con `TEC_MDR` = sì; parere già in `CMP_LEG_01A` |

**b) Ricorrenti annuali a scaglioni** (S, `02` §8.2 e `03` §6.2; base = centro)

| ID (€/anno) | 10 studi | 50 | 200 | 1.000 | Classificazione e decorrenza |
|---|---|---|---|---|---|
| `CMP_DPO` | 0–0 | 3.000–6.000 | 5.000–9.000 | 8.000–15.000 | Soglia `CMP_DPO_SOGLIA` **DS**: l'art. 37 GDPR non fissa numeri. Interno ammesso con i requisiti degli artt. 37.5 e 38.6 |
| `CMP_TEST_SICUREZZA` | 0–0 | 4.000–7.000 | 6.000–12.000 | 10.000–18.000 | Attività **obbligatoria** (art. 32.1.d); la forma esterna è DV. Dal 2° anno dopo il pentest iniziale |
| `CMP_PRIVACY_MANUT` (nuovo) | 1.000–2.000 | 1.500–3.000 | 2.500–5.000 | 4.000–8.000 | Aggiornamento di DPA, TIA, sub-responsabili; dal lancio |
| `CMP_MANUT_FISC` | 1.000–2.500 | 1.500–3.000 | 2.000–4.000 | 3.000–6.000 | Fiscalità del prodotto; dal lancio |

**c) Altre voci**

| ID | Voce | Valore | Classificazione |
|---|---|---|---|
| `CMP_RC` | RC prodotto / Tech E&O | 1.500 · 3.250 · 5.000 €/anno | **Misura prudenziale**, base attiva da M1: il D.Lgs. 211/2026 non impone assicurazioni. Premio annuale anticipato, senza IVA. Oltre 200 studi DS (broker) |
| `CMP_CASA` | Google CASA AL1 | rimanda a T4 (`TEC_CONN_CASA`) | Necessaria solo con `gmail.readonly` |

Oltre 1.000 studi le ricerche non danno valori. Il modello estrapola con avviso (K-17); in alternativa il valore resta DS. Non si riusa la legge di potenza di `07`.

### 2.12 T12 — Commissioni d'incasso, IVA e parametri fiscali (`INC_COMMISSIONI`, `IVA_*`, `TAX_*`)

**Commissioni d'incasso** (COGS; si applicano all'importo **IVA inclusa**; nessuna IVA da recuperare sulle commissioni, DV)

| ID | Strumento | Prezzo | Natura e fonte |
|---|---|---|---|
| `INC_COMM_CARTA` | Carta SEE (Stripe) | **1,5% + 0,25 €** (alternativa 1,4% + 0,10 €) | **V**, [stripe.com/it/pricing](https://stripe.com/it/pricing): fonti discordanti fra la pagina e i calcolatori, da riconfermare prima dell'uso |
| `INC_COMM_SDD` | Addebito diretto SEPA (Stripe) | **0,35 €**/transazione | V, stessa fonte. Alternativa GoCardless 1% + 0,20 € con tetto 2 € ([pagina IE](https://gocardless.com/en-ie/pricing)) |
| `INC_COMM_BILLING` | Stripe Billing sulle fatture di abbonamento (opzionale) | 0,7% | V ([support Stripe](https://support.stripe.com/questions/stripe-invoicing-pricing), pagina EN). 0 se gli abbonamenti si gestiscono altrove |
| `INC_COMM_BONIFICO` | Bonifico in entrata | 0 · 0 · 1 € | P, dipende dal conto |
| `INC_SDI_TOOF` | Fattura elettronica di Toof al cliente | = `TEC_CONN_DOC(N)` | S; trascurabile |

**Esempio.** Studio da 2 poltrone, 2.136 €/anno + IVA = 2.605,92 €:

| Strumento | Fatturazione annuale | Fatturazione mensile (12 × 217,16 €) |
|---|---:|---:|
| Carta | 39,34 €/anno | 42,09 €/anno |
| SDD Stripe | 0,35 €/anno | 4,20 €/anno |
| GoCardless | 2,00 €/anno | 24,00 €/anno |

La periodicità di fatturazione cambia il costo dell'incasso, non la perdita di clienti.

**IVA e imposte**

| ID | Parametro | Valore | Natura e fonte | Uso nel modello |
|---|---|---|---|---|
| `IVA_ALIQUOTA` | IVA su canoni e rifatturazioni | 22% | V, art. 16 DPR 633/1972 | Solo incassi lordi e debito IVA; **mai ricavo** |
| `IVA_LIQ` | Liquidazione | Mensile (16 del mese successivo), oppure **trimestrale** per i servizi con volume d'affari dell'anno precedente ≤ 500.000 €, con 1% di interessi; 4° trimestre versato a marzo | V, art. 7 DPR 542/1999 e DPR 100/1998 ([sintesi 2026](https://tot.money/blog/liquidazione-iva-trimestrale-2026)) | Base proposta: trimestrale finché ammessa; DV commercialista |
| `IVA_ACQUISTI` (nuovo) | IVA sugli acquisti | Fornitori italiani: 22% detraibile. UE ed extra-UE: reverse charge (neutro). Assicurazioni, imposte, Enasarco, stipendi: fuori campo | S | Credito IVA in avvio: compensazione o rimborso con requisiti (DV); non riduce il fabbisogno se non acquisito |
| `TAX_IRES` | IRES | 24% | V, art. 77 TUIR; [dossier Camera 2026](https://temi.camera.it/leg19/temi/19_tl18_ires_irap.html): IRES premiale del 2025 non prorogata | Sul reddito imponibile, dopo le perdite |
| `TAX_IRAP` | IRAP | 3,9% (regioni ±0,92 p.p.) | DV, art. 16 D.Lgs. 446/1997 | Base imponibile e deduzione del personale da confermare |
| `TAX_PERDITE` | Riporto delle perdite | Primi tre periodi senza limite, poi 80% del reddito | DV, art. 84 TUIR (non riverificato) | — |
| `TAX_ACCONTI` | Acconti | Nessuno nel primo periodo; poi 100% dell'imposta precedente (40% a giugno, 60% a novembre) | DV | Tempi di cassa |
| `TAX_AGEVOLAZIONI` | Startup innovativa, crediti R&S | 0 (scelto) | DV | Mai nel fabbisogno base (K-18) |

---

## 3. Regole di variazione

### 3.1 Scala (N studi attivi, P poltrone, NS nuovi studi)

| Tipo di costo | Regola | Voci |
|---|---|---|
| **Variabile per studio attivo e dimensione** | Σ per dimensione (studi da c poltrone × costo dello studio da c poltrone). Mai poltrone medie × costo medio | AI a consumo, WhatsApp e FEA se inclusi, assistenza |
| **Variabile per documento o uso** | volume × prezzo(N); il prezzo unitario cambia con lo scaglione di N | Intermediario fiscale, FEA |
| **Per nuovo studio** | NS × costo; quote di migrazione per fase (primi 50 / successivi) | Attivazione, chiusura, provvigioni |
| **Curve a scaglioni del fornitore** | Interpolazione lineare **dei totali** fra i punti 10, 50, 200, 1.000, 5.000, 10.000, 20.000. È un'approssimazione di funzioni a gradini: non si moltiplica mai il costo per studio di un punto per N | `TEC_INFRA`, `SRV_CONSERV_COSTO`, scaglioni di compliance |
| **Gradini veri** | Formula a gradino esplicita | GPU B2 = ceil(N × 0,439 / 120) + 1; CASA AL1 → AL2; personale assunto intero (`RIS_ASSUNZIONE`) |
| **Fissi** | Indipendenti da N, con decorrenza | Supporto HDS, CASA, G&A, RC, effort delle milestone |

**Fase 0–10 studi**
- **Prima del primo studio:** non ci sono costi per studio, ma ci sono costi di sviluppo e collaudo:
  - `TEC_INFRA_PRE` negli ultimi `TEC_INFRA_PRE_MESI` (3) di M1;
  - `RIS_STRUMENTI`;
  - consumi AI di sviluppo (`TEC_AI_TEST`, fase «sviluppo», da `TEC_TEST_INIZIO`);
  - collaudo dei connettori (`TEC_CONN_TEST`).

  I dati sintetici (`P-15`) evitano i dati personali, non i costi delle API. Lo zero è ammesso solo come scelta esplicita o per gratuità documentata (sandbox).
- **Da 1 a 10 studi:**
  - `TEC_INFRA` = valore a 10 (pavimento fisso: con 3 studi OVH costa 643 €, cioè 214 €/studio);
  - `TEC_SRE` = valore a 10;
  - connettori = documenti × 0,040 €, senza CASA in pilota;
  - AI a consumo per studio, più `TEC_AI_TEST` in fase «esercizio».

  **Nessuna estrapolazione sotto 10.**
- **Oltre 20.000 studi:** estrapolazione con l'ultima pendenza e avviso K-17.

### 3.2 Utilizzo

- Volumi d'uso: `TEC_AI_VOL` (per dimensione) × `TEC_AI_VOL_MOLT`. Si propagano ad AI, documenti fiscali (0,5 × visite), WhatsApp e FEA, che dipendono dalle stesse visite.
- I picchi (`TEC_AI_PICCO`) cambiano solo il numero di GPU di B2/C/D.
- `TEC_AI_PREZZO_MOLT` e `FX_USD_EUR` agiscono solo sulle voci in USD.

### 3.3 Provider (`TEC_CLOUD`)

Un cambio di provider aggiorna **insieme**:

| Effetto | Voce | Dettaglio |
|---|---|---|
| Costo diretto | `TEC_INFRA` | curva T1 |
| Lavoro di gestione | `TEC_SRE` | carico T2, costo secondo la copertura T8 |
| Effort iniziale | `TEC_EFFORT_DELTA` | AWS −3,25 gg in M1 |
| Egress di uscita | `TEC_EGRESS` del provider di partenza | — |
| GPU STT (B2) | `TEC_AI_GPU_STT` | AWS e Hetzner: DS |
| Compatibilità | — | Render/Supabase con dati reali → K-04; HDS e CLOUD Act sono note DV, non esclusioni |
| Cambio in corsa (`TEC_CAMBIO_MESE`) | `TEC_CAMBIO`, `TEC_CAMBIO_SOVRAPP`, `TEC_EGRESS` | 14 gg di lavoro + 1 mese di doppia infrastruttura + egress; dal mese successivo valgono curva e FTE della destinazione |

### 3.4 Copertura

- L'esborso si calcola **solo** sulla quota esterna.
- Le quote interne retribuite consumano la capacità di un ruolo già pagato.
- Le quote non retribuite generano carico visibile.
- Per le attività frazionarie (SRE 0,15–0,75 FTE, MLOps, onboarding) il modello confronta la copertura esterna proporzionale con un ruolo intero. La soglia di convenienza di un DevOps dipendente è circa **0,54 FTE**, raggiunta su OVH intorno ai **580 studi** (§4.2). È una soglia economica, non un vincolo.

### 3.5 Tempo e pagamenti

| Voce | Momento del costo | Momento di cassa (base) |
|---|---|---|
| Cloud, API AI, intermediari, WhatsApp | mese d'uso | mese successivo (P) |
| GPU riservate | dall'attivazione | mensile con **impegno di 12 mesi** |
| RC, CASA, DPO, tassa libri, diritto camerale | annuali | anticipati (RC e CASA) o a scadenza di legge |
| Esterni (sviluppo, migrazione, legali) | alla prestazione | 30 gg (P); acconti legali DS |
| Stipendi | mese | mese; contributi il 16 del successivo; tredicesima a dicembre; TFR all'uscita |
| Enasarco | trimestre | entro il 20 del mese successivo al trimestre |
| IVA | liquidazione | mensile o trimestrale (T12) |
| Costituzione, legale della raccolta | evento | alla chiusura della raccolta se `FIN_PRE` = vietate |

---

## 4. Controlli contro doppi conteggi e costi mancanti

### 4.1 Regole di de-duplicazione

| # | Rischio | Regola adottata |
|---|---|---|
| D-01 | Lavoro di gestione dentro le curve del fornitore | La manutenzione del WS TS (250–400 €/mese in `05b`) e l'MLOps di B2/C/D (in `04`) sono separati come **carico** (T4/T7, T3) e valorizzati una sola volta tramite T8 |
| D-02 | Curve complete sommate alle componenti | `TEC_AI_CURVA` (B2_TOT, C, D) serve solo al confronto. Il modello usa `TEC_AI_STUDIO` + GPU + varie + MLOps come carico |
| D-03 | CASA contato nei connettori e nella compliance | Unica fonte: `TEC_CONN_CASA` (T4); `CMP_CASA` vi rimanda |
| D-04 | Supporto HDS sommato alla curva OVH | Già incluso: l'interruttore può solo togliere 250 € |
| D-05 | Parere MDR in due voci | Solo in `CMP_LEG_01A` |
| D-06 | Pentest, DPO, RC citati in più report | Una riga ciascuno in T11 (`07` §1.1) |
| D-07 | Rischio cyber in RC prodotto e in G&A | Segnalato su `GEA_ASSICURAZIONI` |
| D-08 | Servizio rifatturato con costo azzerato | Il costo resta in COGS; il ricavo accessorio è separato (§2.4 b) |
| D-09 | Stipendi + allocazioni alle attività | Le allocazioni non generano esborsi; un founder retribuito non è anche un ruolo (K-12) |
| D-10 | Referral senza costi commerciali | `REF_COSTI_RESIDUI`; il premio è una riduzione di ricavi, non un costo di vendita |
| D-11 | Commercialista di Toof e manutenzione fiscale del prodotto | Voci distinte (`GEA_COMMERCIALISTA` e `CMP_MANUT_FISC`) |
| D-12 | Effort di coordinamento legale (E-35/E-36) e onorari | Il primo è carico interno in T7, i secondi sono esborsi in T11 |
| D-13 | Egress ordinario contato due volte | Già in `TEC_INFRA`; `TEC_EGRESS` solo per l'uscita |
| D-14 | Benefici fiscali e contributi | 0 nella base (K-18) |
| D-15 | Consumi di test contati due volte o confusi con i clienti | `TEC_AI_TEST` e `TEC_CONN_TEST` sono R&D, separati da `TEC_AI_STUDIO` e dai connettori per studio. Non comprendono `RIS_STRUMENTI` (abbonamenti di sviluppo) né `TEC_INFRA_PRE` (hosting) |
| D-16 | Curve complete di B2 interpolate fra i punti | B2 ha gradini di GPU e MLOps: si calcola con la formula a gradini, mai interpolando `TEC_AI_CURVA` |

**Costi mancanti.** Ogni voce senza valore resta **DS** e il controllo K-11 marca il risultato come incompleto. Le voci DS sono elencate nel §5.2.

### 4.2 Verifica delle formule su casi rappresentativi

Calcoli eseguiti il 3/12 leggendo **solo** il CSV. Configurazione: target 26/59/15; OVH; B1; intermediario fiscale; base dei range. Gli importi sono €/mese, salvo dove indicato.

**1. Costi fissi contro variabili** (OVH + B1 + connettori, prima del WS)

| Studi | Infra totale (€/studio) | AI totale (€/studio) | Connettori (€/studio) | Totale €/studio |
|---:|---:|---:|---:|---:|
| 3 | 643 (214,33) | 40 (13,38) | 13 (4,27) | 231,99 |
| 10 | 643 (64,30) | 134 (13,38) | 43 (4,27) | 81,96 |
| 50 | 838 (16,76) | 669 (13,38) | 224 (4,49) | 34,63 |
| 200 | 1.309 (6,54) | 2.676 (13,38) | 534 (2,67) | 22,60 |

L'AI per studio resta costante; l'infrastruttura per studio si divide per N (pavimento sotto 10). I connettori per studio salgono fra 10 e 50 perché entra il costo fisso di CASA (64 €/mese), poi scendono con il prezzo per documento.

**2. Passaggio di scaglione**

a) **B1 → B2** (`TEC_AI_SOGLIA`), €/mese; ricalcolo di `03_verifiche.py`

| Studi | B1 | B2 con MLOps | B2 se MLOps già coperto | A2 | GPU | MLOps |
|---:|---:|---:|---:|---:|---:|---:|
| 200 · 201 | 2.676 · 2.690 | 4.151 · 4.959 | 3.151 · 3.159 | — | 2 | 1.000 → 1.800 |
| 273 · 274 | 3.653 · 3.667 | 5.488 · 6.261 | 3.688 · 4.461 | — | 2 → 3 | 1.800 |
| 820 · 821 | 10.973 · 10.986 | 11.039 · 11.812 | 9.239 · 10.012 | — | 4 → 5 | 1.800 |
| 958 | 12.820 | 12.819 | 11.019 | — | 5 | 1.800 |
| 1.000 · 1.001 | 13.382 · 13.395 | 13.127 · 14.835 | 11.327 · 11.335 | 12.452 · — | 5 | 1.800 → 3.500 |
| 1.094 · 1.095 | 14.640 · 14.653 | 15.518 · 16.291 | 12.018 · 12.791 | — | 5 → 6 | 3.500 |
| 2.000 | 26.763 | 25.239 | 21.739 | 24.903 | 9 | 3.500 |

Il confronto mensile cambia segno più volte. Gli intervalli per mix, volumi, picco e MLOps sono nel §2.3 f.

**Decisione di migrazione a N costante.**
- Una tantum = E-20 (9 gg × tariffa) + 1 mese di transizione con i costi fissi di B2.
- Impegno = GPU × 766 € × 12 mesi.

| N | MLOps | E-20 | Risparmio €/mese | Una tantum | Recupero | Impegno GPU | Saldo a 12 mesi | Saldo a 24 mesi |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 1.000 | a carico | esterno | 254 | 10.330 | 41 mesi | 45.960 | −7.278 | −4.227 |
| 1.000 | a carico | interno | 254 | 5.830 | 23 mesi | 45.960 | −2.778 | +273 |
| 1.000 | coperto | esterno | 2.054 | 8.530 | 4 mesi | 45.960 | +16.122 | +40.773 |
| 1.001 | a carico | esterno | −1.440 | 12.030 | mai | 45.960 | −29.306 | −46.582 |
| 1.500 | a carico | esterno | 39 | 13.587 | 344 mesi | 64.344 | −13.114 | −12.640 |
| 2.000 | a carico | esterno | 1.525 | 15.144 | 10 mesi | 82.728 | +3.151 | +21.446 |
| 3.000 | a carico | esterno | 5.261 | 17.492 | 3 mesi | 110.304 | +45.639 | +108.770 |

- **Copertura interna di E-20.** Con E-20 interno l'esborso è 0 €; l'allocazione vale 3.195 €.
- **Ruolo dell'impegno GPU.** Non è un costo aggiuntivo a N stabile, perché è già nel costo mensile di B2. Diventa rilevante se N scende o se si torna a B1 prima di 12 mesi.
- **Lettura.** Con il lavoro MLOps a carico di B2, la migrazione si ripaga in tempi ragionevoli solo intorno ai 2.000 studi. Se l'MLOps è già coperto da personale esistente si ripaga in pochi mesi già intorno ai 1.000.

b) **Web Service TS diretto** (`TEC_FISCALE`), €/mese

| Studi | Solo intermediario | WS: SDI | WS: manutenzione (lavoro esterno) | Risparmio operativo | Recupero di 8.250 € a N costante |
|---:|---:|---:|---:|---:|---:|
| 50 | 160 | 16 | 167 | −22 | mai |
| 100 | 292 | 29 | 167 | 96 | 86 mesi |
| 150 | 395 | 40 | 167 | 189 | 44 mesi |
| 250 | 588 | 59 | 167 | 362 | 23 mesi |
| 500 | 1.175 | 118 | 167 | 891 | 9 mesi |
| 1.000 | 2.351 | 235 | 167 | 1.949 | 4 mesi |

- **Risparmio operativo.** È positivo da 59 studi.
- **Recupero dell'investimento a N costante.** Entro 12, 24 o 36 mesi servono rispettivamente 404, 242 o 178 studi.
- **Convenienza su 24 mesi.** Dipende dalla crescita (§2.4 a): da 100 a 300 studi il saldo è −1.675 €; da 250 a 1.000 studi è +19.485 €.
- **Il caso dei 250 studi.** Dimostra un recupero di circa 23 mesi **sotto queste ipotesi**, non una soglia universale.
- **Copertura interna.** Con sviluppo e manutenzione interni l'esborso è 0 €, ma il carico (16,5 gg + 4 gg/anno) resta da coprire.

c) **SRE: esterno contro dipendente** (OVH)

| Studi | FTE | Esterno (FTE × 20 × 600 €) | DevOps dipendente |
|---:|---:|---:|---:|
| 50 | 0,20 | 2.400 | 6.460 |
| 200 | 0,35 | 4.200 | 6.460 |
| 580 | 0,54 | 6.480 | 6.460 |
| 1.000 | 0,75 | 9.000 | 6.460 |

Il pareggio è a circa 0,54 FTE.

**3. Cambio provider** (AWS Milano contro OVH)

| Studi | Infra OVH · AWS | Differenza infra | SRE FTE OVH · AWS | Differenza lavoro esterno |
|---:|---|---:|---|---:|
| 10 | 643 · 532 | −111 | 0,15 · 0,10 | −600 |
| 200 | 1.309 · 1.355 | +46 | 0,35 · 0,25 | −1.200 |
| 1.000 | 3.238 · 3.586 | +348 | 0,75 · 0,50 | −3.000 |

- **Effort di M1:** −3,25 gg, cioè −1.154 € allocati internamente o −1.625 € se esterni.
- **Uscita da AWS verso OVH a 1.000 studi** (anzianità media 2 anni): egress 373 € + lavoro 14 gg × 500 = 7.000 € + 1 mese di doppia infrastruttura 3.238 € = **10.611 € una tantum**.
- **Lettura.** Fino a circa 1.000 studi AWS costa di più in infrastruttura ma richiede meno lavoro di gestione. Il saldo dipende dalla copertura: con un SRE già interno e capiente il minor carico vale 0 €.

**4. Copertura interna contro esterna** (attivazione di 20 nuovi studi fra i primi 50)
- 9,675 h × 20 = **193,5 h**.
- **Esterna:** 12.094 € di esborso.
- **Interna con data ops già assunto:** 0 € incrementali, carico di 193,5 h (circa 1,2 mesi-FTE), 7.740 € di **allocazione** in `CAC_TOT` (non nel conto economico).
- **Mista** (migrazione esterna, formazione e setup interni): 6.469 € di esborso + 90 h interne.

**5. Servizi inclusi contro rifatturati** (WhatsApp, studio da 2 poltrone, base 8,88 €/mese)

| Modalità | Ricavo | COGS | IVA |
|---|---:|---:|---:|
| Incluso | 0 | 8,88 | — |
| Rifatturato al costo | 8,88 | 8,88 | 1,95 |
| Rifatturato con ricarico del 20% | 10,66 | 8,88 | sul ricavo |
| Diretto | 0 | 0 | — |

FEA dello stesso studio: circa 43 firme × 1,10 € = 46,82 €/mese, che pesa più di WhatsApp se inclusa.

**6. Fase 0–10** (OVH, B1; durata illustrativa di M1: 4 mesi)
- AI di sviluppo: 4 × 69 = 276 €.
- Ambiente pre-pilota: 3 × 393 = 1.179 €.
- Collaudo connettori: 3 × 13 = 39 €. WhatsApp parte solo da M2.
- **Totale prima del primo studio: 1.494 €** (prima di questa revisione: 1.179 €), oltre a `RIS_STRUMENTI`.
- Con 3 studi pilota l'infrastruttura costa 131 €/studio senza supporto HDS e 214 € con supporto.

**7. Legale iniziale**
- La somma dei componenti T11 riproduce il netto di `07`: 16.917 · **28.542** (centro) · 40.167 €.
- **Esito.** I casi 2a, 2b e 6 sono ricalcolati da `03_verifiche.py` sul CSV corrente. Gli altri casi non dipendono dalle voci modificate. Tutti i casi sono coerenti con le regole del §3 e con le fonti originarie. Sul Mix 74/20/6 il ricalcolo AI riproduce `04` al centesimo.

---

## 5. Lacune residue

### 5.1 Stime utilizzabili, con incertezza dichiarata

| Voce | Stato | Perché è utilizzabile | Cosa la migliora |
|---|---|---|---|
| Volumi d'uso AI per 1/2/3 poltrone | P su formule S | Formule esplicite, prudenti; moltiplicatore disponibile | Telemetria `toof_turni` dei piloti |
| Infrastruttura e SRE | S | Listini verificati; curve prudenti per il target | Fatture reali dei primi mesi |
| Connettori e servizi | S/V | Tariffe verificate | Contratti A-Cube/Namirial |
| Migrazione | S | Ore per livello motivate; mix prudente | Quote reali dei piloti |
| Formazione, setup, assistenza | P | Controllo con benchmark SaaS (9% ARR) coerente | Misure su piloti |
| Effort di sviluppo | S | Backlog per epic | Validazione tecnica (`SVI_EFFORT_MOLT`) |
| Costo del personale | B/S | Range di mercato coerenti con `06` | Consulente del lavoro, CCNL |
| Legale e compliance di avvio | S | De-duplicato | Preventivi |
| Commissioni, IVA, IRES, Enasarco, imposte fisse societarie | V | Fonti ufficiali o listini | Conferma Stripe; regime IVA dal commercialista |

### 5.2 Valori mancanti (DS) che incidono materialmente sul modello

1. **Costi commerciali**: `CAN_LEAD_COSTO`, `ACQ_FISSO`, `CAN_PROVV_AGENTE`, RAL dell'account executive, `CAN_PARTNER_QUOTA`. Senza questi valori (o un `ACQ_CAC_VAR` dichiarato) CAC e payback non sono calcolabili. È la lacuna più rilevante per il fabbisogno: `07` indicava una forte sensibilità al CAC.
2. **Compensi dei founder** (`FON_COMP`): decisione aperta, nessun importo proposto.
3. **Costi G&A ricorrenti**: commercialista, paghe, banca, assicurazioni non di prodotto, legale della raccolta. Range ipotetici senza preventivo; peso modesto ma certo.
4. **Manutenzione e evoluzione dopo M2** (`SVI_MANUT`): 20% annuo è un'ipotesi non verificata e incide sul costo fisso di R&D.
5. **Applicabilità** (DV): soglia del DPO, necessità della RC, forma del pentest, coefficiente della Gestione Separata, regime IVA e IRAP.
6. **GPU STT con AWS o Hetzner** (`TEC_AI_GPU_STT`): DS. È rilevante solo se si sceglie B2 su questi provider.
7. **Consumi di sviluppo e collaudo** (`TEC_AI_TEST`, `TEC_CONN_TEST`): ipotesi P senza misura. Pesano poco (circa 70–210 €/mese con B1), ma vanno sostituiti con i dati di consumo reali dei primi mesi.

Valori minori lasciati DS: strumenti di helpdesk, assistenza esternalizzata, effort di `SVI_OPZ`, premio RC oltre 200 studi, compliance oltre 1.000 studi.

---

## 6. Passaggio di consegne ai passi 4–5

**Cosa usare**
- Il **CSV** come unica fonte dei costi. Le funzioni da implementare sono quelle dei §2–3:
  - `TEC_INFRA(prov, N)` e `TEC_SRE(prov, N)` con interpolazione e pavimento a 10;
  - `TEC_AI` per dimensione di studio, con GPU e MLOps a gradini per B2: si calcola la formula, non si interpola la curva;
  - consumi di sviluppo e collaudo (`TEC_AI_TEST`, `TEC_CONN_TEST`) da `TEC_TEST_INIZIO`, separati dai consumi dei clienti;
  - B2 e WS diretto come configurazioni o come confronti su un orizzonte dichiarato, con una tantum e impegni (§2.3 f, §2.4 a), mai come passaggi automatici a una soglia di N;
  - connettori = documenti × prezzo(N);
  - attivazione per nuovo studio e fase;
  - assistenza per anzianità;
  - compliance a scaglioni e decorrenze;
  - commissioni secondo la periodicità di fatturazione.
- Le **coperture** di T8 per trasformare i carichi (FTE, ore, giorni-persona) in esborsi, senza duplicare gli stipendi.

**Al passo 4** (clienti, ricavi, incassi)
- Generare per mese: nuovi studi per dimensione (1/2/3), studi attivi per anzianità (anno 1 / anni 2+), documenti e visite. Sono i driver di T3–T6.
- Il referral resta una riduzione di ricavi. I suoi costi residui sono in T9.
- Le rifatturazioni dei servizi (§2.4 b) producono un ricavo accessorio con IVA, mentre il costo resta in COGS.
- Valorizzare o dichiarare DS le componenti commerciali (§5.2 punto 1) prima di calcolare CAC e capacità.

**Al passo 5** (cassa, finanziamento, risultati)
- Applicare i tempi di pagamento del §3.5, gli impegni di 12 mesi (GPU, abbonamenti annuali), IVA e liquidazione (T12), imposte con perdite e acconti.
- Nessun beneficio non acquisito (`FIN_ALTRE`, `TAX_AGEVOLAZIONI`) riduce il fabbisogno base.
- Il **payback di cassa** dovrà usare gli **incassi al netto di IVA, rimborsi e costi del servizio**. L'IVA incassata va versata e non finanzia l'acquisizione. I rimborsi del periodo di prova riducono l'incasso. COGS, commissioni e assistenza del cliente vanno sottratti mese per mese. L'anticipo annuale accelera la cassa ma resta un risconto, non un margine.
- Conservare i costi già sostenuti (attivazione, AI d'uso, provvigioni non stornabili) anche per i piloti e i clienti che recedono durante la prova.

**Punti da discutere prima del passo 4**
1. Volumi d'uso per 1/2/3 poltrone (§2.3 c): accettarli come base prudente o ridurli con `TEC_AI_VOL_MOLT`.
2. Configurazioni AI da confrontare come variabili del modello: A2 (approvazione non necessaria) e B1 (richiede OpenAI UE ed E-19). Sul target la differenza è di circa 0,9 €/studio/mese. B2 si confronta solo con la regola su orizzonte del §2.3 f.
3. Componenti commerciali da valorizzare, o un `ACQ_CAC_VAR` dichiarato per la modalità semplice.
4. Servizi accessori, da confrontare come configurazioni: la FEA inclusa costerebbe circa 47 €/mese per uno studio da 2 poltrone.
