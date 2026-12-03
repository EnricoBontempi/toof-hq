# Passo 1 — Inventario delle informazioni esistenti e delle lacune

Data: 3 dicembre 2026 (rev. 1) · Stato: **consegnato, da discutere** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md)

Fonti lette: `research/00`–`07` (report, sintesi, fonti, `model_07.py`), `pivano_usa_dati/01`–`05` e SINTESI, `PLAN.md`, `STATE.md`, `00-codebase-snapshot.md`. Il repository `AI_dentist` non è stato aperto.

Verifiche esterne mirate (3/12/2026):
- esistenza e decorrenza del D.Lgs. 211/2026;
- assenza, nel testo del decreto, di un obbligo assicurativo;
- dati recenti sulla distribuzione degli studi per numero di poltrone (non trovati).

**Rev. 1.** Rispetto alla prima versione:
- tolti i prerequisiti personali sui founder;
- le decisioni aperte diventano alternative o parametri del modello, senza bloccare il passo 2;
- corrette le affermazioni normative troppo categoriche (§2.4, §3);
- corretto il confronto tra gli scenari storici di `07` (§2.8, C-03);
- le funzioni dei concorrenti restano un elemento di confronto, non requisiti.

**Legenda dello stato dell'evidenza**
- **V** = verificato su fonte primaria (norma, listino, documento ufficiale) con data.
- **S** = stima con formula o range di mercato, non misurata su Toof.
- **I** = ipotesi o parametro senza fonte, modificabile.
- **DV** = da verificare (interpretazione o dato da confermare con un professionista, un preventivo o una misura).
- **A** = alternativa aperta, da rappresentare come scelta selezionabile.
- **R** = base fissata nella roadmap del 3/12/2026.

---

## 1. Sintesi

**Cosa abbiamo.** La repo copre bene i **costi tecnici e regolatori**, con fonti datate tra il 30/11 e il 2/12/2026:
- obblighi legali, fiscali e privacy, con costi una tantum e ricorrenti (`01`–`03`);
- costo AI per studio con nove alternative API/self-hosting (`04`);
- infrastruttura con sette provider, da 10 a 20.000 studi (`05a`);
- connettori (`05b`) e migrazione dati (`05c`);
- un backlog di 36 epic con effort in giorni-persona per milestone (`06`);
- un modello storico di costi e cassa (`07`);
- un benchmark recente dei prezzi dei concorrenti e dell'economia dello studio (`pivano_usa_dati/05`).

**Cosa manca o non è riutilizzabile.**
1. **Voci di costo intere assenti da tutte le fonti:** vendita e marketing, onboarding oltre la migrazione dati, assistenza, costi aziendali generali (società, commercialista, banca, commissioni di incasso, assicurazioni non tecniche), compensi, imposte. `07` calcola infatti solo un «EBITDA tecnico».
2. **Ricavi secondo la base aggiornata:** i modelli esistenti usano 100 €/studio/mese incassati ogni mese, senza IVA, su un mix di studi che include quelli da 5+ poltrone. La roadmap prevede 89 €/poltrona/mese con fatturazione annuale e target 1–3 poltrone.
3. **Dati di mercato operativi:** nessun cliente pagante documentato; nessun dato su conversioni, ritmo di acquisizione, churn, rinnovi; distribuzione delle poltrone ferma a una fonte del 2015 circa.
4. **Risultati di `07`:** picchi di cassa, pareggio e payback sono output di un modello con prezzo, segmento e perimetro di costi diversi. Servono solo come confronto storico, non come stima del capitale necessario oggi.

Nessuna di queste lacune impedisce di definire le variabili del passo 2. Le decisioni ancora aperte (§4) vanno rappresentate come alternative o parametri, con le regole indicate. Ai valori mancanti si dà un'etichetta di stato («ipotesi», «da verificare») e un valore modificabile, anche zero, senza inventarne uno.

---

## 2. Informazioni riutilizzabili

Colonne: **Dato** · **Fonte** (file e sezione, data) · **Stato** · **Limiti d'uso nel nuovo modello**. Importi IVA esclusa.

### 2.1 Mercato e cliente

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| 46.953 studi attivi in Italia | `00/ASSUNZIONI §1` (ANDI 2024), 30/11 | V | Totale nazionale; nessun dato per numero di poltrone |
| 39.972 soggetti ISA odontoiatrici (30.590 persone fisiche, circa 1.100 STP) | `pivano/05 §1.1` (ANDI 2026), 2/12 | V | Conta i contribuenti, non gli studi |
| Studi per riuniti: 1 = 23%, 2 = 51%, 3+ = 26%; media 2,2 | `00/ASSUNZIONI §1` (Key-Stone circa 2015–16) | V, **datato** | Unico dato sulla distribuzione. La quota con esattamente 3 riuniti non è nota. Nessuna fonte più recente trovata il 3/12 |
| Mix «74/20/6» (Piccolo/Medio/Grande, 2,17 poltrone medie) | `04/REPORT §1.2`, `07` | S | La ripartizione 20/6 del 26% «3+» **non ha fonte**. Include studi da 5+ poltrone, fuori dal target |
| Fatturato medio dell'odontoiatra 234 k€; reddito 72,3 k€ | `pivano/05 §1.1` (ISA 2023), 2/12 | V (stampa su dato fiscale) | Utile per il peso del canone e il ROI per il dentista, non per stimare la domanda |
| Ricavo medio per studio circa 213 k€/anno (stima top-down) | `00/ASSUNZIONI §1` | S | Media nazionale |
| Spesa IT/software degli studi | `pivano/05 §1.4` | **Assente** | Restano solo i listini d'ingresso dei concorrenti |
| Gestionali di provenienza (XDENT, OrisDent, Windent, AlfaDocs, UNO e coda lunga) | `00/ASSUNZIONI §10`, `05c §1` | S | Quote di mercato non pubbliche |
| Volumi d'uso per profilo (visite, minuti audio, turni agente, fatture, messaggi) | `00/ASSUNZIONI §0–7` | S, **mai misurato** | Nessuna telemetria reale. Profili su poltrone frazionarie (1,5 / 3,5 / 6) |

### 2.2 Prezzo e concorrenza

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| **89 €/poltrona/mese, fatturazione annuale; referral (un terzo di sconto per 12 mesi per ogni studio presentato che diventa cliente; tre = un anno gratis)** | Roadmap, «Base di partenza», 3/12 | R | Sostituisce tutti i prezzi precedenti (C-01). Le regole di dettaglio sono in §4 |
| Listini di 15 concorrenti IT/EU/USA, con modello di pricing e TCO per profilo | `pivano/05 §2.1–2.2`, 2/12 | V (autodichiarati) | Incumbent IT: solo prezzo d'ingresso (29–71,50 €/mese, Infodent 2025); TCO reale non verificato |
| Nessun concorrente italiano con prezzo pubblico fa pagare per poltrona; per poltrona: Aivory (NL) 150 €, Dentally (UK) a scaglioni | `pivano/05 §2.2, §3.4` | V | Elemento di posizionamento |
| La fascia 85–92 €/poltrona è lo scenario «B» di `pivano/05` | `pivano/05 §3.2` | S | Calcolato su Mix 74/20/6, ricavi mensili e costi team di `07`: da rifare |
| Protocollo Van Westendorp per 15–20 dentisti in demo | `pivano/05 §4` | Metodo | Nessuna risposta ancora raccolta |
| Funzioni dichiarate dai concorrenti (SDI, TS, FEA, WhatsApp automatico, segreteria vocale, voice charting, booking) | `pivano/04 §1, §3.1, §4` | V (siti dei rivali) | **Solo confronto.** Non sono requisiti del lancio (C-09) |

### 2.3 Sviluppo e lavoro prima e dopo il lancio

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Gap: 1 requisito pronto su 73 | `06/SINTESI §1` | S (analisi dello snapshot del 29/11) | Codice non rivisto in questo passo |
| M1, pilota con 10 studi (22 epic): 211–283 gg-persona classici; **145,5–197** con assistenza AI | `06/BACKLOG §1, §5` | S | La compressione AI (−28,7%) è una stima non misurata |
| M2, 50–200 studi: 77–108 / 57–79,5 gg; M3, su soglie di carico: 79–115 / 57,5–83,5; moduli v2: 45–65 / 33–48 | `06/BACKLOG §2–5` | S | M3 e v2 partono solo al superamento delle soglie |
| Durate indicate: M1 in 4–5 mesi con 2,5 FTE; 6,6–9 mesi con 1,2 FTE | `06/SINTESI §2`; `07/REPORT §1.3` | S | Le durate derivano da effort ÷ capacità ipotizzata |
| Tariffe 2026: full-stack dipendente 310–400 €/gg (RAL 50–65 k€), freelance 400–600; DevOps 355–420 / 500–700; Data Ops 280–360 / 440–560 | `06/REPORT §7.2` | S (range di mercato) | Costo azienda da confermare (DV) |
| Strumenti AI di sviluppo: 90–180 €/mese per posto | `07/REPORT §1.3` | V (listino) | Voce piccola |

### 2.4 Legale, compliance e assicurazioni

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Pareri e documenti legali/privacy/fiscali, senza doppioni: 16,9–40,2 k€ con redazione professionale; 14,0–23,6 k€ con bozza AI e revisione | `07/REPORT §1.2` (da `01 §6`, `02 §8.1`, `03 §6.1`) | S | La variante «bozza AI» assume il 50% di sola revisione (I). Servono preventivi |
| Responsabilità per software difettoso: D.Lgs. 6/11/2026 n. 211 (GU n. 272 del 21/11/2026), applicabile ai prodotti immessi dal 9/12/2026; il software è prodotto | Verifica esterna del 3/12 | V | Fonda la responsabilità, **non** un obbligo di assicurarsi (vedi riga seguente) |
| Polizza RC prodotto / Tech E&O: 1,5–5 k€/anno | `01/REPORT` R-13, `01/SINTESI` | S (costo); **DV** (necessità) | `01` la classifica MUST citando solo il D.Lgs. 211/2026, ma il testo del decreto non contiene obblighi assicurativi (verifica del 3/12). Va modellata come **misura prudenziale o richiesta contrattuale**, attivabile e con decorrenza modificabile; un eventuale obbligo va confermato da un legale o da un broker |
| DPO di Toof: 3–6 k€/anno (50 studi) → 8–15 k€ (1.000) | `02/REPORT §4.3`, tabella costi | S (costo); **DV** (soglia) | Base: GDPR art. 37(1)(c), che vale anche per i responsabili del trattamento quando l'attività principale è un trattamento «su larga scala» di dati art. 9. Il GDPR e le linee guida WP243 non fissano soglie numeriche. «Da 50 studi» è l'interpretazione di `02`. Nel modello: parametro con soglia o data di attivazione modificabile, da validare ⚖️ |
| Penetration test: 4–9 k€ iniziale; 4–18 k€/anno in seguito | `02/REPORT` P-20 e tabella | S (costo); **DV** (obbligo) | Il GDPR (art. 32(1)(d)) chiede di testare e valutare regolarmente l'efficacia delle misure, ma non impone un pentest né lo lega a 50 studi. Va trattato come **misura prudenziale** o richiesta contrattuale, con trigger modificabile |
| Altri costi ricorrenti di compliance, da riscomporre: manutenzione fiscale 1–6 k€/anno, legale privacy | `07/MODELLO-COSTI §2`; `02`, `03` | S | `07` li aggrega con DPO, pentest e RC: tenerli separati per poterli attivare a parte |
| ISO 27001 facoltativa: 12–25 k€ + 3–6 k€/anno | `02/SINTESI` | S | Opzione |
| **Scenario MDR Classe IIa**: 47–125 k€ una tantum + 23–55 k€/anno, 12–24 mesi | `01/SINTESI §2` | S | Condizionale all'esito di un parere ⚖️ (4–10 k€); qualificazione dello Scribe strutturato **DV** |
| Requisiti fiscali e clinici dello studio (fatture B2C, bollo, SDI B2B, Sistema TS, cartella, impianti/UDI, radioprotezione) | `03/SINTESI` F-, C- | V (norme citate da `03`) | Sono obblighi **dello studio**. Diventano requisiti di Toof nella misura in cui Toof sostituisce le funzioni del gestionale |

### 2.5 Costi ricorrenti tecnici (alternative da mantenere)

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| **AI** per studio/mese (Mix): A1 OpenAI UE 27,84 € · A2 Mistral UE 16,29 € · A3 Bedrock UE 43,91 € · B1 ibrida 17,50 € · B2 ibrida con STT in casa 16,00 € (1.000 studi) → 13,11 € (20.000) · C/D full self-hosting | `04/SINTESI`, 30/11 | S (listini V × volumi S) | Volumi non misurati. Va convertito per poltrona (Piccolo 9,21 €, Medio 30,25 € in B1) |
| Soglie di convenienza AI: B2 su B1 da circa 660 studi (Mix); il self-hosting completo dell'LLM non batte B2 entro 20.000 studi | `04/SINTESI` | S | Dipendono dal profilo di picco ipotizzato |
| Vincoli di compatibilità: OpenAI UE e Azure UE richiedono un'approvazione commerciale per residenza UE e zero data retention; Mistral UE e Bedrock UE sono disponibili da subito; Render/Supabase e il proxy Vercel sono esclusi per i dati sanitari reali | `02/SINTESI §4`, P-02, P-03 | V (condizioni dei fornitori); interpretazione GDPR di `02` | Regole di esclusione tra opzioni |
| **Infrastruttura** €/mese, OVH HDS (Mix): 643 (393 senza supporto HDS) · 838 · 1.309 · 3.238 a 10/50/200/1.000 studi; tabelle anche per Scaleway, AWS Milano, AWS Sovereign, Hetzner | `05a/SINTESI §3` | S (listini V) | `05a` e `06` «raccomandano» OVH: qui resta una delle opzioni |
| FTE SRE/DevOps per provider (50 / 1.000 studi): OVH 0,20/0,75 · AWS 0,15/0,50 · Hetzner 0,50/1,25 | `05a/SINTESI §2` | S | `07` applica l'alternativa AWS solo al costo infra |
| Effetti del cambio provider: AWS −3/−3,5 gg di effort in M1; +12–16 gg se si migra dopo; egress 0,09 $/GB | `06/SINTESI §2` | S | Da collegare alla variabile provider |
| **Connettori** per studio/mese: 11,63 € (10 studi) → 3,19 € (200) → 0,60 € (1.000); conservazione gestita +0,25–1 € | `05b/SINTESI §3` | S (listini V) | WhatsApp (8,72–10,32 €/studio/mese) e FEA (0,85 €/firma) sono a carico dello studio nelle fonti; se includerli nel canone è un'alternativa |
| Setup dei connettori: 0 €; approvazioni esterne 1–4 settimane | `05b`, `06/SINTESI §3` | V | Pesano sui tempi |
| Intermediario fiscale contro WS TS diretto: soglia circa 250 studi, +14–19 gg di sviluppo | `05b/SINTESI §1.3`, `06` E-31 | S | Alternativa con trigger |

### 2.6 Migrazione, onboarding, assistenza e vendita

| Dato | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Migrazione per studio: self-service 9–35 €; assistita 70–1.260 €. Media 228–342 € (primi 50 studi), 110–165 € (oltre 200) | `05c/SINTESI §3.2` | S | Le quote per livello sono ipotesi. «Migrazione gratuita» non è stata decisa |
| Tempi di migrazione: self-service meno di 30 min; assistita 2–5 giorni lavorativi | `05c §2` | S | Base possibile per la capacità di onboarding |
| Formazione, assistenza di primo livello, customer success | — | **Assente** | Nessuna fonte |
| Vendita e marketing (canali, ciclo, demo, CAC) | `07` P-4: 0 / 500 / 1.000 € | I | Nessuna fonte |
| Costi aziendali generali (costituzione, commercialista, banca e incassi, assicurazioni non tecniche, software interni, legale della raccolta) | — | **Assente** | Nessuna fonte |

### 2.7 Date che incidono sul piano

| Dato | Fonte | Stato | Uso |
|---|---|---|---|
| D.Lgs. 211/2026 applicabile dal 9/12/2026 | Verifica esterna del 3/12 | V | Regime di responsabilità (non un costo automatico) |
| Data Act, Reg. (UE) 2023/2854 art. 29: dal 12/1/2027 nessun onere di passaggio ad altro fornitore | `02/SINTESI`, `SCADENZE` S-07 | V | Export gratuito previsto in M1; facilita le migrazioni dai gestionali cloud |
| Sistema TS con cadenza annuale (spese 2026 entro il 1/2/2027) | `03/SINTESI` S-12 (D.Lgs. 81/2025, DM 29/10/2025) | V secondo `03` | Calendario delle funzioni fiscali |
| Export dosimetria CBCT entro il 31/12/2027 | `03/SINTESI` S-18 | V secondo `03` | Trigger di sviluppo |
| Mese 1 = gennaio 2027 in `07` | `07/REPORT §7.1` | I | Data d'inizio da parametrizzare |

### 2.8 Modello di cassa esistente (solo confronto storico)

`07` simula tre modalità di esecuzione su 48 mesi (`model_07.py`, funzione `simula`). I picchi riportati in `07/SINTESI §4` sono **risultati storici di quel modello, non stime del capitale necessario oggi**.

Ipotesi comuni a tutte le modalità:
- prezzo 100 €/studio/mese;
- incasso mensile, nessuna IVA;
- nessun costo di vendita, assistenza o G&A, nessun compenso fuori dallo sviluppo;
- 10 piloti paganti dopo M1.

Tra S1 (41 k€) e S2 (275 k€) cambiano **più variabili insieme**:

| Variabile | S1 (41 k€ di picco) | S2 (275 k€ di picco) |
|---|---|---|
| Costo dello sviluppo | 0 € di cassa | Stipendi di 2,5–2,75 FTE, poi team in crescita |
| Calendario | M1 al mese 8, M2 al mese 12 | M1 al mese 5, M2 al mese 8 |
| Nuovi studi/mese dopo M2 (valore di default) | **10** | **40** |
| Costi legali | Variante «bozza AI + revisione» | Redazione completa |
| Migrazione dei 10 piloti | Senza costo di cassa | Pagata |
| SRE | Pagato solo oltre 200 studi | Pagato da subito |

Anche a parità di ritmo di acquisizione e di CAC zero il divario resta: con 40 studi/mese è 43,6 k€ contro 274,8 k€; con 10 studi/mese 41,0 k€ contro 466,8 k€ (`07/SINTESI §4`). Il costo del lavoro di sviluppo è quindi la componente principale, ma non l'unica differenza.

| Altro dato storico | Fonte | Stato | Limiti d'uso |
|---|---|---|---|
| Sensibilità del picco: forte su CAC commerciale, costo dello sviluppo, esito MDR e promo; debole su costo AI (+30% → +1–8 k€) e churn | `07/SINTESI §5` | S | Ordine di priorità indicativo per le lacune |
| `model_07.py` con controlli di coerenza delle fonti | `07` | Codice | Utile come controllo incrociato dei costi tecnici, non come base (la roadmap chiede di ricostruire da zero) |

---

## 3. Contraddizioni, dati superati e differenze di perimetro

| # | Tema | Cosa diverge | Incide sul modello? | Come risolvere |
|---|---|---|---|---|
| C-01 | **Prezzo** | `ASSUNZIONI §12` e `D-008`: 1.000–1.500 €/studio/anno. `07`: 100 €/studio/mese o 46,08 €/poltrona. `pivano/05`: scenari A–D. Roadmap: **89 €/poltrona/mese, annuale**. Il «prezzo del deck» di `PLAN §2` non è in repo | **Sì.** Con 89 €/poltrona uno studio da 1, 2 o 3 poltrone paga 1.068 / 2.136 / 3.204 €/anno, fino a 2,7 volte la base di `07` | Base della roadmap; vecchi prezzi solo come sensibilità |
| C-02 | **Segmento** | Target 1–3 poltrone contro profilo base Medio 3,5 (`ASSUNZIONI`) e Mix 74/20/6 con studi da 5+ (`04`, `07`). Il 20/6 non ha fonte | **Sì** (ricavo per studio, costo d'uso per poltrona) | Variabile «distribuzione 1/2/3 poltrone»; costi d'uso per poltrona |
| C-03 | **Rappresentazione delle risorse** | `07` lega la durata delle milestone a una capacità di sviluppo non pagata (un founder a 1,2 FTE) o a FTE dipendenti; il confronto S1/S2 cambia più variabili insieme (§2.8) | **Sì.** Il costo dello sviluppo è la voce più grande | Rappresentare lo sviluppo come **budget**: spesa interna retribuita, spesa esterna o zero, con durata parametrica. Nessuna ipotesi su chi lavora |
| C-04 | **Durata di M1** | `06`: 4–5 mesi con 2,5 FTE. `07`: 6,6–9 mesi con 1,2 FTE. Stesse fonti, capacità ipotizzate diverse | Sì (mesi senza ricavi) | Durata come parametro, o calcolata da effort ÷ capacità finanziata |
| C-05 | **Incasso e IVA** | `07`: ricavi mensili, nessuna IVA, nessun anticipo. Roadmap: annuale, IVA separata, maturato e incassato distinti | Sì, sulla cassa (l'anticipo crea risconti) | Logica di incasso nel passo 4. Per lo studio, esente IVA (art. 10 n. 18 DPR 633/72), l'IVA sul canone potrebbe essere indetraibile (prezzo effettivo 108,58 €/poltrona): **DV** col commercialista; incide sul posizionamento, non sui ricavi di Toof |
| C-06 | **Promo e referral** | `07` simula una promo −50% il primo anno (non nella roadmap). Il referral entra solo nel payback, come 400 € di ricavo perso dal presentatore, non nella cassa | Sì | Promo solo come sensibilità opzionale; referral con le regole del §4 |
| C-07 | **Stack AI del pilota** | `07` usa B1 (17,50 €), che richiede router (E-19, M2) e approvazione OpenAI UE. `06` per M1 indica A2 Mistral (16,29 €) | Poco | Variabile «stack AI» con regole di compatibilità per fase |
| C-08 | **Connettori** | `07`: 637 €/mese a 200 studi (conservazione via AdE). `06`: fino a 797 € (conservazione gestita). WhatsApp e FEA a carico dello studio | Poco sui costi; sì sull'offerta | Alternativa «servizi inclusi o a consumo» |
| C-09 | **Funzioni dei concorrenti** | `pivano/04` mostra funzioni dichiarate dai rivali e assenti nel backlog (segreteria vocale, voice charting, booking online); WhatsApp automatico è in M2 | Solo se si sceglie di includerle | Elemento di confronto. Nel modello: moduli **opzionali** disattivati di default; se attivati, effort e costo vanno stimati (oggi mancano) |
| C-10 | **Raccomandazioni nei vecchi report** | `04`, `05a`, `05b`, `06` danno verdetti (OVH, Mistral, A-Cube) | Rischio di vincolare il modello | Riusare i costi di tutte le alternative; escludere solo le combinazioni vietate da vincoli verificati |
| C-11 | **AWS contro OVH** | `07` cambia solo il costo infra; `05a`/`06` indicano anche differenze di SRE, effort ed egress | Moderato | Variabile provider che aggiorna tutte le voci collegate |
| C-12 | **Piloti** | `07`: 10 studi paganti a prezzo pieno dal mese dopo M1 | Sì | Numero, prezzo e data d'inizio dei piloti come parametri |
| C-13 | **Documenti di stato superati** | `STATE.md` fermo all'Ondata 0; `ASSUNZIONI` v1 «da validare»; proposte di aggiornamento di `04`/`05b`/`07` mai applicate | Indiretta | Usare le SINTESI più recenti; aggiornare `STATE` fuori da questo passo |
| C-14 | **Prezzi dei concorrenti** | `07 §3.1` (Infodent 2025) contro `pivano/05` (2/12/2026, 15 prodotti) | No | Usare `pivano/05` |
| C-15 | **Costi legali «Lean»** | Il 50% di sola revisione su bozze AI è un'ipotesi; `06` applica 0% di compressione alle voci ⚖️ | Poco | Preventivi |
| C-16 | **Obblighi presentati come certi** | RC prodotto «MUST» per il D.Lgs. 211/2026 (`01`); DPO «obbligatorio da 50 studi» e pentest «MUST pre-M2» (`02`); «RC prima dei dati reali» (`06`) | Sì, su tempi e costi fissi | Il decreto non impone assicurazioni (testo verificato il 3/12). DPO e pentest dipendono da interpretazioni senza soglie numeriche (§2.4). Tutte e tre diventano voci attivabili con decorrenza o soglia modificabile, marcate «interpretazione da validare» o «misura prudenziale» |
| C-17 | **Materiali citati ma assenti** | `TOOF_Fundraising_Intelligence_Master.xlsx` (citato in `pivano/fonti.md`), pitch deck, vecchi Excel | No sui calcoli | Caricarli in repo se servono come confronto storico |

---

## 4. Lacune e regole di rappresentazione

Nessuna lacuna blocca il passo 2. Per ogni lacuna si indica la **natura** (risposta dei founder, preventivo, misura, verifica professionale, ipotesi), la **regola** per rappresentarla senza scegliere subito, e il **default neutro**. Ordine indicativo per impatto sul fabbisogno.

| # | Lacuna | Natura | Regola di rappresentazione nel modello | Default neutro (non è una stima) |
|---|---|---|---|---|
| L-01 | **Budget di sviluppo** (M1, M2, M3, moduli opzionali) | Decisione aperta + preventivi | Effort di `06` (gg-p, range) × costo/gg per modalità: **interna retribuita**, **esterna** (freelance/agenzia), **mista** o **spesa esterna zero**. Durata come parametro, o calcolata da effort ÷ capacità finanziata. Mese d'inizio modificabile | Range `06`; tariffe `06` |
| L-02 | **Compensi** dopo la raccolta | Decisione aperta | Importo mensile, numero di persone retribuite, decorrenza (data o evento, es. chiusura della raccolta) e crescita; zero ammesso | 0 prima della raccolta (roadmap) |
| L-03 | **Spesa commerciale** | Ipotesi + misura futura | Due modi selezionabili: (a) CAC per nuovo studio; (b) imbuto contatti → demo → clienti, con costi per canale e capacità commerciale finanziata (demo/mese per unità di spesa). Canali come voci attivabili (diretto, agenti a provvigione, partner, eventi, digitale) | Nessun valore: va indicato esplicitamente; `07` usava 0/500/1.000 € come sensibilità |
| L-04 | **Onboarding e assistenza** | Ipotesi + benchmark da cercare + misura futura | Onboarding = migrazione `05c` + formazione per nuovo studio (ore × costo, interno o esterno); assistenza = costo per studio attivo/mese o capacità (studi per unità di supporto) a scaglioni | Migrazione `05c`; formazione e assistenza senza fonte |
| L-05 | **Costi aziendali generali** | Preventivi | Voci una tantum e ricorrenti attivabili: costituzione, commercialista e paghe, banca e commissioni d'incasso (% o € per transazione), assicurazioni non tecniche, software interni, legale della raccolta, sede | Nessun valore in repo |
| L-06 | **Ricavi: prezzo e incasso** | Base R + alternative aperte | Prezzo per poltrona; definizione di poltrona fatturabile; incasso annuale anticipato (con opzione mensile e relativo prezzo); IVA separata; ricavo maturato mese per mese dai risconti; trattamento di recesso e rimborsi | 89 €/poltrona, annuale (roadmap) |
| L-07 | **Distribuzione delle poltrone nel target** | Dato da verificare | Quote di studi da 1, 2, 3 poltrone | Key-Stone circa 2015 (1 = 23%, 2 = 51%, 3+ = 26%), da sostituire con dati delle demo |
| L-08 | **Referral** | Regole da definire | Parametri: numero di presentati che fanno scattare lo sconto; decorrenza (firma, primo pagamento, fine del periodo di recesso); applicazione con canone annuale già pagato (credito al rinnovo, rimborso, estensione del periodo); permanenza minima del presentato; tetto (massimo un anno gratis o accumulo); eventuale sconto anche al nuovo studio; quota dei nuovi clienti da referral. Regola anti-doppio conteggio: il nuovo studio è contato una volta, nel canale referral, senza CAC di altri canali | Regole roadmap; quota referral senza valore |
| L-09 | **Servizi inclusi nel canone** | Alternativa aperta | Per ciascuno (WhatsApp, firme FEA, conservazione gestita, migrazione assistita): incluso (costo per Toof), a consumo (ricavo e costo pass-through) o add-on (prezzo) | Come nelle fonti: a carico dello studio; migrazione indecisa |
| L-10 | **Piloti e trazione** | Risposta dei founder (con evidenze) | Numero di piloti, prezzo (gratis, scontato, pieno), data d'inizio, conversione in clienti paganti. Clienti reali e ipotesi in righe distinte | Nessun cliente reale registrato |
| L-11 | **Ritmo di acquisizione, churn, rinnovi** | Ipotesi + misura futura | Nuovi studi/mese, oppure output dell'imbuto (L-03) limitato dalla capacità; churn mensile; tasso di rinnovo annuale | Nessun valore; `07` usava 10/20/40 studi/mese e 1–3% di churn come sensibilità |
| L-12 | **Perimetro di prodotto e scenario MDR** | Decisione aperta + verifica professionale ⚖️ | M1/M2 obbligatori nel modello come da `06`; moduli opzionali (v2 di `06`, funzioni dei concorrenti) disattivati di default; scenario MDR sì/no con costi `01` e ritardo; parere legale come costo una tantum | MDR «no» con sensibilità «sì» |
| L-13 | **Voci di compliance prudenziali** (RC prodotto, DPO, pentest, ISO 27001) | Verifica professionale | Ciascuna attivabile, con data o soglia di studi modificabile e nota sullo stato (obbligo verificato / interpretazione da validare / misura prudenziale) | Costi `01`/`02`; attivazione da scegliere |
| L-14 | **Scelte tecniche** (provider cloud, stack AI, intermediario fiscale) | Alternative aperte + preventivi | Selettori che aggiornano infra, AI, connettori, FTE SRE, effort e costi di migrazione; regole di esclusione (§2.5) | Valori di listino delle fonti |
| L-15 | **Tempistica** | Decisione aperta | Mese 1 del piano, data della raccolta, orizzonte (36–60 mesi) | Parametri senza valore imposto |
| L-16 | **Volumi d'uso reali** | Misura (telemetria `toof_turni`) | Costo AI per poltrona = volumi × prezzi; moltiplicatore di sensibilità | Volumi di `ASSUNZIONI` (S) |
| L-17 | **Effort di `06` da validare** | Verifica tecnica | Moltiplicatore sull'effort (es. 0,8–1,5) | 1,0 |
| L-18 | **Fiscalità e fonti non equity** | Verifica professionale + decisione | Imposte (IRES/IRAP), credito IVA, eventuali contributi o crediti d'imposta come voci opzionali, 0 di default | 0 |

---

## 5. Domande per i founder

Riguardano solo decisioni sul modello, non la vostra situazione personale. Nessuna risposta è prerequisito del passo 2: le opzioni possono restare tutte selezionabili.

1. **Sviluppo.** Quali modalità volete poter confrontare (spesa esterna, personale retribuito, misto, spesa esterna zero) e c'è un tetto di budget da usare come scenario?
2. **Compensi.** Il modello deve prevedere compensi dopo la raccolta? Basta un importo mensile con decorrenza modificabile?
3. **Vendita.** Quali canali volete simulare (diretto, agenti a provvigione, partner, associazioni, digitale, referral)?
4. **Prezzo e incasso.** Cos'è la «poltrona» fatturabile? Volete un'opzione di pagamento mensile? Ci sono sconti di lancio o condizioni per i piloti?
5. **Referral.** Come si applica lo sconto a chi ha già pagato l'anno (credito, rimborso o estensione)? Da quando decorre? Serve una permanenza minima del nuovo studio? Si può superare l'anno gratis? Il nuovo studio riceve qualcosa?
6. **Servizi inclusi.** WhatsApp, firme FEA, conservazione e migrazione assistita: inclusi nei 89 €, a consumo o add-on? Anche come alternative da confrontare.
7. **Trazione.** Ci sono già clienti, piloti o impegni scritti da registrare come dati reali, distinti dalle ipotesi?
8. **Calendario.** Quale mese 1 e quale orizzonte usare? C'è una finestra prevista per la raccolta?
9. **Altre fonti.** Volete includere bandi o crediti d'imposta come opzione?

---

## 6. Passaggio di consegne al passo 2

**Base da usare:** i costi tecnici e regolatori del §2, con fonte e stato. I risultati di `07` servono solo come controllo incrociato.

**Alternative da rappresentare come scelte selezionabili:**
- **Sviluppo:** interno retribuito, esterno, misto, spesa esterna zero → costo da effort `06` × tariffa; durata parametrica o calcolata.
- **Provider cloud** (OVH HDS, Scaleway, AWS Milano/Sovereign, Hetzner) → infra per scaglione, FTE SRE, effort M1, costi di migrazione futura, egress. Render/Supabase solo prima dei dati reali.
- **Stack AI** (A1/A2/A3/B1/B2/C/D) → costo per poltrona e soglie. OpenAI e Azure UE solo con approvazione; B1 richiede il router.
- **Connettori:** intermediario o WS TS diretto (soglia); conservazione AdE o gestita.
- **Servizi inclusi o a consumo:** WhatsApp, FEA, conservazione, migrazione.
- **Canali di vendita e modo di calcolo dell'acquisizione:** CAC oppure imbuto con capacità.
- **Incasso:** annuale anticipato, con opzione mensile.
- **Referral:** con i parametri di L-08.
- **Scenario MDR e moduli opzionali** (funzioni dei concorrenti incluse), disattivati di default.
- **Voci di compliance prudenziali:** attivabili con soglia o data.

**Regole da preservare:**
- IVA sempre separata dai ricavi; ricavo maturato distinto dall'incasso; risconti per gli anticipi annuali.
- Ricavi = poltrone fatturabili × prezzo, con la distribuzione 1/2/3 come variabile; costi d'uso per poltrona o per studio a seconda del driver.
- Ogni nuovo studio conteggiato una sola volta e in un solo canale; lo sconto referral pesa sul ricavo del presentatore.
- Spese commerciali, onboarding e assistenza legate alla crescita tramite capacità finanziata; ammesso il valore zero, ma esplicito.
- Ogni input con stato (V, S, I, DV, A, R), fonte e data; niente valori inventati per le voci senza fonte.
- Combinazioni incompatibili segnalate (es. dati reali su provider esclusi, stack AI non approvato).
