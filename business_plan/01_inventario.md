# Passo 1 — Inventario delle informazioni esistenti e delle lacune

Data: 3 dicembre 2026 · Stato: **consegnato, da discutere** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md)

Fonti lette: `research/00`–`07` (report, sintesi, fonti, `model_07.py`), `pivano_usa_dati/01`–`05` e SINTESI, `PLAN.md`, `STATE.md`, `00-codebase-snapshot.md`. Verifiche esterne fatte in questo passo: due (§3, C-16 e lacuna L-05). Il repository `AI_dentist` non è stato aperto.

**Legenda dello stato dell'evidenza**
- **V** = verificato su fonte primaria o normativa citata con data.
- **S** = stima con formula o range di mercato (ricalcolabile, ma non misurata su Toof).
- **I** = ipotesi o parametro di scenario senza fonte.
- **A** = decisione aperta (founder, tecnica o commerciale).
- **R** = base fissata nella roadmap del 3/12/2026.

---

## 1. Sintesi

**Cosa abbiamo.** La repo copre bene il **lato tecnico-regolatorio dei costi**, con fonti datate tra il 30/11 e il 2/12/2026:
- obblighi legali, fiscali e privacy (`01`–`03`) con i relativi costi una tantum e ricorrenti;
- costo AI per studio con 9 alternative API/self-hosting (`04`);
- infrastruttura con 7 provider, da 10 a 20.000 studi (`05a`);
- connettori (`05b`) e migrazione dati per studio (`05c`);
- backlog di 36 epic con effort in giorni-persona per M1/M2/M3 (`06`);
- un modello di costi e cassa parametrico (`07`);
- un benchmark recente di prezzi dei concorrenti e dell'economia dello studio (`pivano_usa_dati/05`).

**Cosa impedisce di procedere con basi solide.** Mancano quasi tutte le informazioni sul **lato ricavi e organizzazione**. Proprio queste muovono di più il fabbisogno. In `07`, a parità di tutto il resto, il picco di cassa va da **41 k€** a **oltre 900 k€** solo cambiando chi sviluppa e quanto costa acquisire uno studio (`07/SINTESI §4`).

In particolare mancano:
1. **Organizzazione dei tre founder**: ruoli, tempo dedicato, data di uscita dagli impieghi attuali, compensi dopo la raccolta. `07` modella **un solo** founder a 1,2 FTE.
2. **Vendita, onboarding, assistenza e costi aziendali generali (G&A)**: sono **esclusi per costruzione** da `07`, che calcola solo un «EBITDA tecnico».
3. **Trazione reale e ritmo di acquisizione**: nessun cliente pagante documentato. Studi/mese, conversioni, churn e rinnovi sono parametri senza fonte.
4. **Regole commerciali della base aggiornata**: prezzo per poltrona con incasso annuale, referral, distribuzione delle poltrone nel target 1–3, IVA. Tutti i modelli esistenti usano invece **100 €/studio/mese incassati mese per mese**, senza IVA.
5. **Perimetro del prodotto al lancio** ed **esito della validazione MDR**. L'esito MDR può aggiungere 47–125 k€ una tantum e 23–55 k€/anno.

I costi tecnici sono riutilizzabili come tabelle di partenza. I risultati di cassa, pareggio e payback di `07` **non** sono riutilizzabili come risultati: hanno prezzo, segmento, organizzazione e perimetro di costi diversi dalla base attuale.

---

## 2. Informazioni riutilizzabili

Colonne: **Dato** · **Fonte** (file e sezione, data) · **Stato** · **Limiti d'uso nel nuovo modello**. Importi IVA esclusa.

### 2.1 Mercato e cliente

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| 46.953 studi attivi in Italia | `00/ASSUNZIONI §1` (ANDI 2024), 30/11 | V | Totale nazionale, nessun dato per numero di poltrone |
| 39.972 soggetti ISA odontoiatrici (30.590 persone fisiche, circa 1.100 STP) | `pivano/05 §1.1` (ANDI 2026), 2/12 | V | Conta i contribuenti, non gli studi |
| Studi per riuniti: 1 = 23%, 2 = 51%, 3+ = 26%; media 2,2 | `00/ASSUNZIONI §1` (Key-Stone circa 2015–16) | V, **datato** | Unico dato sulla distribuzione. La quota con esattamente 3 riuniti non esiste |
| Mix «74/20/6» (Piccolo/Medio/Grande, 2,17 poltrone medie) | `04/REPORT §1.2`, `07` | S | La ripartizione 20/6 del 26% «3+» **non ha fonte**. Include studi da 5+ poltrone, fuori dal target |
| Fatturato medio dell'odontoiatra 234 k€; reddito 72,3 k€ | `pivano/05 §1.1` (ISA 2023), 2/12 | V (stampa su dato fiscale) | Utile per il peso del canone sul fatturato e per il ROI, non per stimare la domanda |
| Ricavo medio per studio circa 213 k€/anno (stima top-down) | `00/ASSUNZIONI §1` | S | Media nazionale |
| Spesa IT/software degli studi | `pivano/05 §1.4` | **Assente** (`[nv]`) | Restano solo i listini d'ingresso dei concorrenti |
| Gestionali di provenienza (XDENT, OrisDent, Windent, AlfaDocs, UNO e coda lunga) | `00/ASSUNZIONI §10`, `05c §1` | S | Quote di mercato non pubbliche |
| Volumi d'uso per profilo (visite, minuti audio, turni agente, fatture, messaggi) | `00/ASSUNZIONI §0–7` | S, **mai validato** | Nessuna telemetria `toof_turni` reale. Profili costruiti su poltrone frazionarie (1,5 / 3,5 / 6) |

### 2.2 Prezzo e concorrenza

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| **Prezzo base 89 €/poltrona/mese, fatturazione annuale** | Roadmap, «Base di partenza», 3/12 | R | Sostituisce tutti i prezzi precedenti (vedi C-01) |
| Listini di 15 concorrenti IT/EU/USA, con modello di pricing e TCO per profilo | `pivano/05 §2.1–2.2`, 2/12 | V (autodichiarati) | Incumbent IT: solo prezzo d'ingresso (29–71,50 €/mese, Infodent 2025); TCO reale `[nv]` |
| Nessun concorrente italiano con prezzo pubblico fa pagare per poltrona; per poltrona: Aivory (NL) 150 €, Dentally (UK) a scaglioni | `pivano/05 §2.2, §3.4` | V | Il prezzo per poltrona è un elemento di posizionamento da spiegare |
| La fascia intorno a 89 €/poltrona corrisponde allo scenario «B — Mid-Market» (85–92 €) | `pivano/05 §3.2` | S | Calcolato col Mix 74/20/6, ricavi mensili e team `07`: va rifatto |
| Protocollo Van Westendorp per 15–20 dentisti in demo | `pivano/05 §4` | Metodo | Nessuna risposta ancora raccolta |
| Funzioni presenti o assenti rispetto ai concorrenti (SDI, TS, FEA, WhatsApp automatico, segreteria vocale, voice charting) | `pivano/04 §1, §3.1, §4` | V (siti dei rivali), snapshot 29/11 | Incide sul perimetro di lancio (vedi C-09) |

### 2.3 Lavoro necessario prima e dopo il lancio

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Gap: 1 requisito pronto su 73; il prototipo non può trattare dati reali prima di M1 | `06/SINTESI §1` | S (analisi dello snapshot) | Codice non rivisto in questo passo |
| M1, pilota con 10 studi (22 epic, tutti bloccanti): 211–283 gg-persona classici; **145,5–197** con assistenza AI | `06/BACKLOG §1, §5` | S | La compressione AI (−28,7%) è una stima dell'agente, mai validata da chi sviluppa |
| M2, 50–200 studi: 77–108 / **57–79,5** gg; M3, su trigger: 79–115 / 57,5–83,5; v2: 45–65 / 33–48 | `06/BACKLOG §2–5` | S | M3 e v2 partono solo al superamento di soglie |
| Durata M1: 4–5 mesi con 2,5 FTE; circa 7,5–9 mesi col founder da solo (1,2 FTE). Variante «M1-Alpha» per un solo design partner: 95–125 gg | `06/SINTESI §2` nota 1; `07/REPORT §1.3` | S | Dipende dalla capacità reale dei tre founder |
| Tariffe 2026: full-stack dipendente 310–400 €/gg (RAL 50–65 k€), freelance 400–600; DevOps 355–420 / 500–700; Data Ops 280–360 / 440–560 | `06/REPORT §7.2` | S (range di mercato) | Costo azienda da confermare con il commercialista |
| Strumenti AI di sviluppo: 90–180 €/mese per posto | `07/REPORT §1.3` | V (listino) | Piccolo |

### 2.4 Legale, compliance e assicurazioni

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Pareri e documenti legali/privacy/fiscali al netto dei doppioni: **16,9–40,2 k€** con redazione professionale; **14,0–23,6 k€** con bozza AI e revisione | `07/REPORT §1.2` (da `01 §6`, `02 §8.1`, `03 §6.1`) | S (range di professionisti) | La variante «bozza AI» usa P-1 = 50%, un'ipotesi. Servono preventivi |
| RC Prodotto / Tech E&O: 1,5–5 k€/anno, **obbligatoria prima di dati reali** | `01/SINTESI` R-13 | S; norma **V** (verificata il 3/12, C-16) | Nessun preventivo di broker |
| Pentest terzo prima di M2: 4–9 k€; DPO obbligatorio da circa 50 studi | `02/SINTESI §7`, P-19, P-20 | S; obbligo V | Soglia «larga scala» da validare ⚖️ |
| Compliance ricorrente: 3,5–13,5 k€/anno (10 studi) → 17–35 k€ (200) → 27–55 k€ (1.000) | `07/MODELLO-COSTI §2` | S | Oltre 1.000 studi è un'estrapolazione |
| ISO 27001 facoltativa: 12–25 k€ + 3–6 k€/anno | `02/SINTESI` | S | Solo se richiesta commercialmente |
| **Scenario MDR Classe IIa**: 47–125 k€ una tantum + 23–55 k€/anno, 12–24 mesi | `01/SINTESI §2` | S | Condizionale all'esito del parere ⚖️ (4–10 k€) |
| Obblighi del giorno 1: fatture B2C, bollo, SDI B2B, Sistema TS annuale, cartella immodificabile, impianti/UDI, radioprotezione | `03/SINTESI` F-01…F-08, C-01…C-06 | V (norme) | Determinano il perimetro minimo di M1 |

### 2.5 Costi ricorrenti tecnici (alternative da mantenere)

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| **AI** per studio/mese (Mix): A1 OpenAI UE 27,84 € · A2 Mistral UE 16,29 € · A3 Bedrock UE 43,91 € · B1 ibrida 17,50 € · B2 ibrida con STT in casa 16,00 € (1.000 studi) → 13,11 € (20.000) · full self-hosting C/D | `04/SINTESI` tabella, 30/11 | S (listini V × volumi S) | Volumi non validati. Costo per profilo: Piccolo 9,21 €, Medio 30,25 € (B1). Va convertito **per poltrona** |
| Soglie di convenienza AI: B2 conviene su B1 da 660 studi (Mix) o 365 (Medio); il self-hosting completo dell'LLM non batte mai B2 entro 20.000 studi | `04/SINTESI` | S | Dipendono dal picco diurno ipotizzato |
| OpenAI UE e Azure UE richiedono approvazione commerciale per la residenza UE e la zero data retention; Mistral e Bedrock sono disponibili subito | `02/SINTESI §4`, `04` | V | Vincolo di compatibilità tra opzioni |
| **Infrastruttura** €/mese, OVH HDS (Mix): 643 (393 senza supporto HDS) · 838 · 1.309 · 3.238 a 10/50/200/1.000 studi; alternative Scaleway, AWS Milano, AWS Sovereign, Hetzner, Render+Supabase | `05a/SINTESI §3` | S (listini V) | `05a` e `06` «raccomandano» OVH: qui resta un'opzione. Render/Supabase va escluso con dati reali (P-02) |
| Ore SRE/DevOps per provider (FTE a 50 / 1.000 studi): OVH 0,20/0,75 · AWS 0,15/0,50 · Hetzner 0,50/1,25 | `05a/SINTESI §2` | S | `07` applica l'alternativa AWS solo al costo infra, non alle ore SRE |
| Cambio provider: AWS −3/−3,5 gg di effort in M1 ma +12–16 gg se si migra dopo; egress 0,09 $/GB | `06/SINTESI §2` | S | Conseguenza da modellare come variabile |
| **Connettori** per studio/mese: 11,63 € (10 studi, CASA inclusa) → 3,19 € (200) → 0,60 € (1.000); +conservazione gestita 0,25–1 € | `05b/SINTESI §3` | S (listini V) | WhatsApp (8,72–10,32 €/studio/mese) e FEA (0,85 €/firma) sono a carico dello studio: decisione commerciale aperta |
| Setup dei connettori: 0 €; tempi di approvazione esterni 1–4 settimane (Google, Microsoft, Meta) | `05b`, `06/SINTESI §3` | V | Pesano sui tempi, non sui costi |

### 2.6 Migrazione, onboarding e assistenza

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Migrazione per studio: livello 1 self-service 9–35 €; assistita 70–1.260 €. Media **228–342 €** (primi 50 studi), **110–165 €** (oltre 200) | `05c/SINTESI §3.2` | S | Le quote per livello (20/30/35/15%) sono ipotesi. «Migrazione gratuita» non è una decisione presa |
| Tempo migrazione: livello 1 meno di 30 min; assistita 2–5 giorni lavorativi | `05c §2` | S | Base per la capacità di onboarding |
| Formazione all'avvio, assistenza di primo livello, customer success | — | **Assente** | Nessuna fonte nella repo |
| Vendita (canali, ciclo, demo, CAC) | `07` parametro P-4: 0 / 500 / 1.000 € | I | Nessuna fonte |

### 2.7 Tempi e scadenze che incidono sul piano

| Dato | Fonte | Stato | Uso |
|---|---|---|---|
| D.Lgs. 211/2026 sulla responsabilità per software difettoso, applicabile dal 9/12/2026 | `01/SINTESI`; verifica esterna del 3/12 | V | La polizza RC va attivata prima dei dati reali |
| Data Act: export gratuito obbligatorio dal 12/1/2027 | `02/SINTESI`, `SCADENZE` S-07 | V | Requisito di M1; facilita anche le migrazioni dai gestionali cloud |
| Sistema TS annuale: spese 2026 entro il 1/2/2027 | `03/SINTESI` S-12 | V | I piloti del 2027 inviano le spese del 2027 a inizio 2028 |
| DPO e pentest prima di circa 50 studi; CBCT entro 31/12/2027 | `02`, `03` | V | Trigger di costo |
| `07` fissa il mese 1 a gennaio 2027 | `07/REPORT §7.1` | I | Data d'inizio e data della raccolta da decidere |

### 2.8 Modello di cassa esistente (solo confronto storico)

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Tre modalità di esecuzione: S1 tutto in Lean; S2 team da subito; S3 Lean fino a M1 poi team. Picco di cassa a 48 mesi (CAC 0): 41 k€ / 275 k€ / 179 k€ | `07/SINTESI §4` | S | Prezzo 100 €/studio, un founder, nessuna vendita/G&A/IVA, incassi mensili |
| Il picco è sensibile soprattutto a: CAC commerciale, modalità di sviluppo, esito MDR, promo; molto meno a costo AI e churn | `07/SINTESI §5` | S | Ordine di priorità utile per le lacune |
| Script `model_07.py`, con controlli di coerenza delle fonti | `07` | Codice | Riusabile come controllo incrociato dei costi tecnici, non come base del nuovo modello (roadmap: ricostruire da zero) |

---

## 3. Contraddizioni, dati superati e differenze di perimetro

| # | Tema | Cosa diverge | Incide sul modello? | Come risolvere |
|---|---|---|---|---|
| C-01 | **Prezzo** | `ASSUNZIONI §12` e `D-008`: 1.000–1.500 €/studio/anno. `07`: 100 €/studio/mese o 46,08 €/poltrona. `pivano/05`: scenari A–D. Roadmap: **89 €/poltrona/mese, annuale**. Il «prezzo del deck» di `PLAN §2` non è in repo | **Sì, forte.** Con 89 €/poltrona uno studio da 1, 2 o 3 poltrone paga 1.068 / 2.136 / 3.204 €/anno, fino a 2,7 volte la base di `07` | Usare la roadmap. Tenere i vecchi prezzi solo come sensibilità. Rifare margini, pareggio e payback |
| C-02 | **Segmento** | Target 1–3 poltrone (roadmap) contro profilo base Medio 3,5 (`ASSUNZIONI`), Mix 74/20/6 con studi da 5+ (`04`, `07`) e poltrone frazionarie. Il 20/6 non ha fonte | **Sì.** Determina il ricavo medio per studio e il costo AI per poltrona | Variabile «distribuzione 1/2/3 poltrone» (vedi L-05). Ricalcolare i costi d'uso per poltrona, non per profilo |
| C-03 | **Founder** | `07` (Lean): un founder a 1,2 FTE, mai pagato. `06` (Team): founder + Sr backend + 0,5 DevOps. Roadmap: tre founder, nessuno stipendio prima della raccolta, poi compensi variabili | **Sì, il driver principale.** S1 contro S2: 41 k€ contro 275 k€ di picco | Domande ai founder (§5, Q-1/Q-2) |
| C-04 | **Durata di M1** | `06`: 4–5 mesi (2,5 FTE). `07`: 6,6–9 mesi (Lean). Le due stime sono coerenti tra loro, ma nessuna corrisponde a tre founder | Sì (tempi e mesi senza ricavi) | Derivare la durata da effort ÷ capacità reale; validare l'effort con chi sviluppa |
| C-05 | **Incasso e IVA** | `07`: ricavi mensili, nessuna IVA, nessun anticipo. Roadmap: annuale, IVA separata, ricavi maturati distinti dagli incassi | Sì, sulla cassa (l'anticipo annuale riduce il fabbisogno ma crea risconti) | Nuova logica nel passo 4. Gli studi sono esenti IVA (art. 10 n. 18): l'IVA del 22% per loro è un **costo non detraibile** (prezzo effettivo 108,58 €/poltrona) ⚖️ commercialista |
| C-06 | **Promo e referral** | `07` simula una promo −50% il primo anno (non prevista dalla roadmap). Il referral è solo nel payback, come 400 € di ricavo perso del presentatore; non è nella cassa | Sì | Eliminare la promo dalla base (al più sensibilità). Modellare il referral con regole esplicite (L-06) |
| C-07 | **Stack AI del pilota** | `07` usa B1 (17,50 €), che richiede router (E-19, M2, opzionale) e approvazione OpenAI UE. `06` per M1 indica Mistral UE (A2, 16,29 €). `06 §5` indica AI a 163–278 €/mese per 10 studi | Poco (circa 1 €/studio) | Variabile «provider AI» con compatibilità per fase |
| C-08 | **Perimetro connettori** | `07`: 637 €/mese a 200 studi (conservazione via AdE, gratis). `06`: fino a 797 € (conservazione gestita). WhatsApp e FEA a carico dello studio in entrambi | Poco sui costi; **sì sull'offerta** se 89 € includesse WhatsApp | Decisione commerciale: incluso, a consumo o add-on |
| C-09 | **Prodotto al lancio** | Roadmap: «gestionale completo con AI agents». `06` M1 = minimo legale. I concorrenti dichiarano già WhatsApp automatico, segreteria vocale, voice charting, booking online (`pivano/04 §4`): WhatsApp è in M2, gli altri **non sono in nessun backlog** | Sì (effort aggiuntivo e tempi) | Founder: lista delle funzioni del lancio; poi stima dell'effort mancante |
| C-10 | **Raccomandazioni nei vecchi report** | `05a`, `05b`, `06` danno «verdetti» (OVH, Mistral, A-Cube, «abbandonare Render»); `04` dichiara un vincitore per fascia | Rischio di vincolare il modello | Riusare i costi di **tutte** le alternative; scartare solo le opzioni vietate da vincoli verificati (P-02, P-03) |
| C-11 | **AWS contro OVH** | `07` cambia solo il costo infra. `05a` e `06` indicano anche meno SRE (−0,05/−0,25 FTE), meno effort in M1 e costi di migrazione futura | Sì, moderato | Variabile provider che aggiorna infra, FTE, effort ed egress |
| C-12 | **Piloti** | `07`: 10 studi paganti a prezzo pieno dal mese M1+1, poi churn 1% | Sì | Nessuna evidenza: trattare piloti gratuiti, scontati o paganti come ipotesi esplicita |
| C-13 | **Documenti di stato superati** | `STATE.md` è fermo all'Ondata 0. `ASSUNZIONI` v1 è ancora «da validare». Le proposte di `04`/`05b`/`07` (tariffe WhatsApp, tariffe giornaliere, prezzi dei concorrenti) non sono mai state applicate | Indiretta | Considerare le SINTESI più recenti come riferimento; aggiornare `STATE` fuori da questo passo |
| C-14 | **Prezzi dei concorrenti** | `07 §3.1` (Infodent 2025, 6 incumbent) contro `pivano/05` (2/12/2026, 15 prodotti, TCO) | No | Usare `pivano/05` |
| C-15 | **Costi legali «Lean»** | Il 50% di sola revisione su bozze AI (P-1) è un'ipotesi; `06` applica 0% di compressione alle voci ⚖️ | Poco (−3 / −16 k€) | Preventivi da studio legale e commercialista |
| C-16 | **Norma sulla responsabilità** | Il D.Lgs. 211/2026 era citato solo da `01` | Era dubbio, ora **confermato** | Verificato il 3/12/2026: GU 21/11/2026, in vigore dal 6/12, applicabile ai prodotti immessi dal 9/12/2026; il software è prodotto ([testo](https://www.dirittobancario.it/wp-content/uploads/2026/11/Decreto-Legislativo-6-novembre-2026-n.-211.pdf), [CMS](https://cms.law/it/ita/publication/recepimento-della-product-liability-directive-in-italia-le-novita-del-d.-lgs.-211-2026)) |
| C-17 | **Materiali citati ma assenti** | `TOOF_Fundraising_Intelligence_Master.xlsx` (citato in `pivano/fonti.md`), pitch deck, vecchi Excel del business plan: nessuno è in repo | No sui calcoli | Se servono come confronto storico, caricarli in repo |

---

## 4. Lacune, in ordine di impatto sul fabbisogno

«Blocca il passo 2» significa che senza risposta non si può nemmeno definire la **struttura** della variabile. Le altre lacune possono partire con un valore ipotetico modificabile.

| # | Lacuna | Perché pesa | Come colmarla | Blocca il passo 2? |
|---|---|---|---|---|
| L-01 | **Organizzazione dei tre founder**: ruoli, competenze (chi sviluppa?), FTE disponibili, date di dedizione piena, compensi dopo la raccolta | È il driver principale del picco (C-03); fissa capacità di sviluppo, vendita e assistenza | Risposta dei founder | **Sì** (struttura). I compensi possono restare variabili |
| L-02 | **Vendita, onboarding, assistenza**: canali (diretto, agenti, partner, associazioni), chi vende, ciclo dalla demo al contratto, capacità di demo/onboarding per persona, carico di assistenza per studio, costi di marketing | Esclusi da `07`; il CAC da 0 a 1.000 € moltiplica il picco fino a 20 volte | Founder (modello di vendita) + benchmark/ipotesi (costi, conversioni) + misura sulle prime demo | **Sì** per la scelta dei canali e la struttura dell'imbuto; i valori restano ipotesi |
| L-03 | **Trazione reale**: design partner (paga? da quando?), demo fatte, lettere d'intenti, lista d'attesa | Distingue risultati e ipotesi (regola della roadmap) | Founder, con evidenze | No; senza dati tutto resta ipotesi dichiarata |
| L-04 | **Perimetro di lancio ed esito MDR**: quali funzioni servono per vendere (C-09); lo Scribe con bozza strutturata resta? | MDR IIa: +47–125 k€ e 12–24 mesi; funzioni in più = effort non stimato | Decisione dei founder + parere legale ⚖️ (4–10 k€, 4–6 settimane) | No. Si modella come scenario condizionale (con/senza MDR, con/senza moduli extra) |
| L-05 | **Distribuzione delle poltrone nel target**: quote di studi con 1, 2, 3 poltrone; definizione di «poltrona» fatturabile (riunito installato? in uso?) | Fissa il ricavo per studio con il prezzo per poltrona | Il dato pubblico più recente è Key-Stone circa 2015 (1 = 23%, 2 = 51%; quota «3» non nota). La ricerca del 3/12 non ha trovato dati più recenti. Fonti: Key-Stone/UNIDI a pagamento, sondaggio nelle demo | No (variabile con default Key-Stone) — la **definizione** di poltrona va però decisa |
| L-06 | **Regole del referral** | Può portare un cliente a costo zero; interagisce con il pagamento annuale | Founder: decorrenza; se lo sconto è un credito al rinnovo o un rimborso; requisiti (pagamento effettivo, permanenza minima); cumulabilità oltre 3; se lo sconto vale anche per il nuovo studio; cosa succede al rinnovo | **Sì** (struttura del calcolo) |
| L-07 | **Condizioni di incasso**: solo annuale anticipato o anche mensile? Prezzo dei piloti, setup o migrazione a pagamento, WhatsApp/FEA inclusi o a consumo, sconti di lancio, rimborsi in caso di recesso | Cassa e ricavi | Founder | **Sì** per le opzioni ammesse; i valori sono modificabili |
| L-08 | **Costi aziendali generali**: costituzione e forma societaria (Srl/startup innovativa), commercialista e paghe, banca e commissioni d'incasso (SEPA/carte), assicurazioni cyber e D&O, software interni, legale per la raccolta (patti parasociali), sede | Assenti in tutte le fonti | Preventivi (notaio, commercialista, broker, banca/PSP) | No (ipotesi con range) |
| L-09 | **Piano di assunzioni**: chi e quando (sviluppo, DevOps/SRE, vendita, assistenza, Data Ops), dipendenti o freelance | `06` dà tariffe e FTE per milestone, ma non per funzioni commerciali | Founder + tariffe `06` | No (regole di scaglione nel passo 3) |
| L-10 | **Validazione dell'effort `06`** | Stima di un agente con compressione AI non misurata; ±30% sposta i tempi | Revisione da parte del founder tecnico, epic per epic | No (range e sensibilità) |
| L-11 | **Ritmo di acquisizione, churn, rinnovi, conversioni demo → clienti** | Muovono pareggio e fabbisogno | Nessun dato: ipotesi con range; misura sulle prime demo (Van Westendorp + conversione) | No |
| L-12 | **Volumi d'uso reali** (telemetria `toof_turni`, design partner) | Costo AI per poltrona; ma AI +30% sposta il picco solo di 1–8 k€ | Misura sul design partner | No |
| L-13 | **Preventivi dei fornitori**: OVH/AWS (supporto HDS), approvazione OpenAI UE e residenza dei dati, A-Cube a volume, broker RC | Contenuto prima della scala | Richieste di preventivo | No |
| L-14 | **Tempistica**: data d'inizio del piano, data della raccolta, orizzonte (`07` usava 48 mesi da gennaio 2027) | Allinea scadenze normative e calendario | Founder | **Sì** (orizzonte e mese 1) |
| L-15 | **Fonti non equity** (bandi, Smart&Start, crediti d'imposta R&S, agevolazioni da startup innovativa) e fisco (IRES/IRAP, credito IVA) | Riducono o spostano il fabbisogno | Founder (se considerarle) + commercialista | No (voce opzionale, 0 di default) |

---

## 5. Domande indispensabili per i founder

Ho escluso tutto ciò che la repo già risponde.

1. **Q-1 Ruoli e tempo.** Chi dei tre fa sviluppo, prodotto, vendita, assistenza, amministrazione? Con quanto tempo ciascuno, oggi e dopo la raccolta? Da quando a tempo pieno?
2. **Q-2 Compensi.** Dopo la raccolta: importo e decorrenza dei compensi, uguali o diversi tra i tre? Prima, i costi vivi personali restano fuori dal piano?
3. **Q-3 Sviluppo.** La base è che i founder costruiscano M1 con agenti AI, o si assume subito (quanti sviluppatori, dipendenti o freelance)? Chi può validare le stime di effort di `06`?
4. **Q-4 Vendita.** Come pensate di vendere: diretto, agenti a provvigione, distributori, associazioni (ANDI), passaparola/referral? Chi fa le demo e quante a settimana sono realistiche?
5. **Q-5 Trazione.** Cosa esiste oggi di concreto: design partner (paga? da quando?), demo, interessi scritti?
6. **Q-6 Lancio.** Con quali funzioni si va sul mercato? In particolare: WhatsApp automatico, segreteria vocale, dettatura sull'odontogramma, prenotazione online — sono necessari al lancio? E lo Scribe con bozza strutturata, considerato il rischio MDR?
7. **Q-7 Prezzo.** Cosa si intende per «poltrona» fatturabile? Esiste un'opzione mensile? Ci sono sconti di lancio o prezzi per i piloti? WhatsApp, firme FEA e migrazione sono inclusi nei 89 € o a parte?
8. **Q-8 Referral.** Lo sconto di un terzo per 12 mesi parte dal pagamento del nuovo studio? Su un canone annuale già incassato è un credito al rinnovo o un rimborso? Serve una permanenza minima? Oltre tre presentazioni cosa succede? Anche il nuovo studio ha uno sconto?
9. **Q-9 Avvio.** Data di partenza del piano e periodo in cui volete raccogliere. Società già costituita? Che forma?
10. **Q-10 Altre fonti.** Volete considerare bandi e crediti d'imposta, o solo equity?

---

## 6. Passaggio di consegne al passo 2

**Da usare come base:** i costi tecnici di `01`–`06` (tabelle in §2), con stato e fonte. I risultati di `07` servono solo come controllo incrociato.

**Alternative da conservare come variabili, con le dipendenze note:**
- **Provider cloud** (OVH HDS, Scaleway, AWS Milano/Sovereign, Hetzner): aggiorna costo infra per scaglione, FTE SRE, effort M1 (AWS −3/−3,5 gg), costo di migrazione futura (+12–16 gg) ed egress. Render/Supabase è ammesso solo fino al primo dato reale (P-02).
- **Stack AI** (A1/A2/A3/B1/B2/C/D): aggiorna il costo per poltrona e i trigger (B2 da circa 660 studi; GPU = costo fisso). Compatibilità: OpenAI e Azure UE solo dopo approvazione commerciale; B1 richiede il router (E-19).
- **Connettori**: intermediario A-Cube contro WS TS diretto (trigger circa 250 studi, +14–19 gg); conservazione AdE o gestita; CASA AL1 da M2; WhatsApp e FEA inclusi o a consumo.
- **Modalità di sviluppo**: founder con AI, team, misto. Genera durata di M1/M2 = effort ÷ capacità, e costo.
- **Scenario MDR**: sì/no, con costo, tempi e possibile esclusione dello Scribe strutturato.
- **Migrazione**: gratuita o a pagamento; mix di livelli.

**Dipendenze da rispettare:**
- Prezzo × poltrone (distribuzione 1/2/3) × incasso annuale → ricavi maturati contro incassi; IVA sempre separata (e non detraibile per lo studio).
- Referral: da applicare sul ricavo del presentatore, senza contare due volte l'acquisizione del nuovo studio.
- Costi d'uso (AI, connettori, migrazione) espressi per poltrona o per studio a seconda del driver, non sul Mix 74/20/6.
- Soglie normative come trigger: RC prima dei dati reali; DPO e pentest prima di circa 50 studi; CBCT entro il 2027.
- Capacità commerciale e di onboarding che limita la crescita: nessuna curva di clienti senza le persone che la producono.

**Prima di avviare il passo 2 servono le risposte a:** L-01, L-02 (struttura), L-06, L-07, L-14. Il resto può partire come ipotesi marcata.
