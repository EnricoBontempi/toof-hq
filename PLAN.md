# Toof — Piano tecnico, regolatorio e dei costi

**Stato:** v2 approvata il 2026-11-30 (modifiche: D-002, D-003, D-004 in `research/00-coordinamento/DECISIONI.md`) · **Data:** 2026-11-30 · **Basi:** `00-codebase-snapshot.md`, `STATE.md`

## 0. Perimetro e domanda finale

Questo piano copre tre cose:
- **come costruire** un'architettura dati multi-tenant e scalabile;
- **come essere in regola**: GDPR sanitario, fisco e Sistema TS, vincoli legali bloccanti;
- **come integrare i connettori** in modo pulito.

L'unica valutazione strategica è doppia:
1. modelli **open-weight in casa oppure API**;
2. **costo complessivo reale**, per decidere tra autofinanziamento e investitori.

Restano fuori analisi di mercato, interviste, go-to-market, pricing, piano assunzioni, bandi e materiale da pitch.

**Output finale:** `research/07-costi-decisione/`, con tre contenuti:
- costo per milestone tecnica, separato tra una tantum e ricorrente;
- fabbisogno di cassa;
- verdetto tra bootstrap e raccolta.

Insieme a questi c'è il **backlog tecnico tracciabile** di `06-gap-stima/`: dice cosa costruire, in che ordine e con quale effort.

## 1. Regole di lavoro

- **Fonti.** Solo fonti primarie e datate: EUR-Lex, Gazzetta Ufficiale, Garante, Agenzia Entrate, specifiche del Sistema TS, MDCG, documentazione e contratti dei fornitori.
- **Requisiti numerati.** Ogni requisito ha un ID: `R-` per il regolatorio, `P-` per privacy e sicurezza, `F-` per il fiscale, `C-` per il clinico. Ognuno porta la fonte, la natura (MUST o SHOULD) e la via di implementazione (codice, infrastruttura, contratto o processo). Il backlog di 06 risale sempre a questi ID.
- **Costi.** Range minimo–massimo in euro IVA esclusa, separati tra una tantum e ricorrente, con la fonte.
- **Validazione professionale.** ⚖️ marca i punti che devono essere validati da un avvocato o da un commercialista prima di spendere. Il costo della validazione entra nel modello.
- **Scadenze.** Le norme con scadenze o proroghe vanno in `SCADENZE.md` e si ri-verificano prima del verdetto finale.

## 2. Dati di business minimi ammessi

Sono ammessi solo i dati senza i quali una decisione tecnica, giuridica o di costo a valle non si può prendere. Nessuno di questi richiede una ricerca di mercato.

| Dato | Serve a | Fonte |
|---|---|---|
| Volumi dello **studio tipo**: visite al giorno, minuti di audio, turni dell'agente, messaggi, documenti fiscali al mese | Costo AI (04), dimensionamento dell'infrastruttura (05) e costo dei connettori (05) | Telemetria `toof_turni` e dati del design partner |
| **Scenari di scala** di 10, 50, 200 e 1.000 studi (D-003) | Parametri dei calcoli di costo, non previsioni | Fissati a priori |
| **Prezzo per studio** | Ricavi nel modello di cassa (07) | Pitch deck esistente |
| **Capitale disponibile** del fondatore | Verdetto bootstrap o raccolta (07) | Tu, direttamente al G3: **non** in `ASSUNZIONI.md` (D-004) |
| **Tariffa giornaliera** di sviluppo e consulenza | Conversione dell'effort in euro (07) | Range di mercato, un solo numero |
| **I 3–5 gestionali** da cui migrano i primi studi | Importatori da costruire (05) | Design partner e una verifica rapida |
| **Provider email** usati dagli studi (Gmail, Outlook, IMAP o PEC) | Quali connettori email fare nella v1 (05) | Design partner e una verifica rapida |

Questi dati vivono in `research/00-coordinamento/ASSUNZIONI.md` e tutti i filoni usano gli stessi valori.

## 3. Sequenza

```
ONDATA 0   00 Coordinamento — ASSUNZIONI (dati §2), SCADENZE, DECISIONI
               │
ONDATA 1   ┌─ 01 Vincoli legali bloccanti (MDR, AI Act, L.132/2025, responsabilità)
(parallelo)├─ 02 GDPR sanitario e sicurezza
           ├─ 03 Fisco e obblighi clinici dello studio (Sistema TS, fatture, cartella)
           └─ 04 AI: open-weight vs API — parte "neutra" (prezzi, GPU, qualità, set di prova)
               │
       ══ G1 PERIMETRO ══  destinazione d'uso · fornitori/residenza ammessi · moduli obbligatori
               │
ONDATA 2   ┌─ 04 AI — chiusura: solo opzioni ammesse da 01/02 → verdetto stack
(parallelo)├─ 05 Architettura multi-tenant, infrastruttura e connettori
           │     (usa il verdetto preliminare di 04 per self-hosting sì/no)
               │
       ══ G2 DESIGN ══  modello tenant · hosting · stack AI · connettori v1 (build o intermediario)
               │
ONDATA 3   06 Gap analysis e stima effort sul codice esistente → backlog e milestone tecniche
               │
ONDATA 4   07 Modello dei costi e verdetto bootstrap vs investitori
       ══ G3 DECISIONE ══
```

**Percorso critico:** 01, 02, 03 → G1 → 05 → 06 → 07.

**Perché questo ordine:**
- **01 per primo.** Se una funzione rientra nel MDR cambiano costi e tempi di un ordine di grandezza, e il perimetro del prodotto va deciso prima di progettare.
- **02 e 03 prima del design.** Residenza dei dati, fornitori ammessi, log, conservazione e integrazioni obbligatorie (TS, SDI) sono requisiti d'ingresso dell'architettura.
- **04 in due tempi.** I prezzi delle API, il costo delle GPU e il set di prova non dipendono dalla compliance e partono subito. La scelta finale invece può considerare solo le opzioni che 01 e 02 ammettono.
- **Architettura e connettori insieme in 05.** Webhook, code, token per studio e agente locale sono la stessa progettazione: separarli creerebbe incoerenze.

## 4. Struttura delle cartelle

```
research/
├── 00-coordinamento/     ASSUNZIONI.md · SCADENZE.md · DECISIONI.md · TEMPLATE.md
├── 01-vincoli-legali/
├── 02-gdpr-sicurezza/
├── 03-fisco-obblighi-clinici/
├── 04-ai-openweight-vs-api/
├── 05-architettura-connettori/
├── 06-gap-stima/
└── 07-costi-decisione/
```

Ogni filone produce tre file fissi, più i deliverable indicati nel §5:
- **`REPORT.md`**: l'analisi;
- **`SINTESI.md`**: una pagina con le risposte, i requisiti con ID, i numeri per `ASSUNZIONI.md` e gli input per i filoni a valle;
- **`fonti.md`**: per ogni fonte URL e data di consultazione.

## 5. Filoni

### 01 — Vincoli legali bloccanti (Ondata 1)

**Scopo:** stabilire se Toof è un dispositivo medico o un sistema di IA ad alto rischio, e quale configurazione lo tiene nel regime più leggero senza togliere funzioni chiave.

**Domande chiave:**
1. **Funzioni e MDR.** Quali funzioni attuali e previste sono dispositivo medico secondo il MDR 2017/745 (Allegato VIII, Regola 11) e la guida MDCG 2019-11 nell'ultima revisione? Le funzioni da esaminare sono:
   - trascrizione e strutturazione della visita;
   - odontogramma e stati dentali;
   - proposte di sezioni cliniche e piani di cura;
   - suggerimenti dell'agente;
   - lettura di documenti e immagini (vision).
2. **Se una funzione rientra.**
   - Classe e percorso (ISO 13485, IEC 62304, ISO 14971, organismo notificato).
   - Costi e tempi reali.
   - Si può isolarla o rinviarla?
3. **AI Act (Reg. 2024/1689).** Classificazione, obblighi già in vigore (art. 4 e art. 50), calendario aggiornato con gli eventuali rinvii, divisione degli obblighi tra fornitore (Toof) e deployer (lo studio).
4. **Legge italiana sull'IA (L. 132/2025).** Obblighi per la sanità e per i professionisti, a partire dall'informativa al paziente.
5. **Responsabilità.** Direttiva (UE) 2024/2853 (il software è un prodotto) e stato del recepimento in Italia. Ripartizione del rischio con il dentista (L. 24/2017).
6. **Requisiti tecnici di sicurezza clinica.** Supervisione umana, tracciabilità tra bozza dell'IA e approvazione, versioni del contenuto clinico.

**Output:**
- `MATRICE-FUNZIONI.md`: per ogni funzione, regime MDR e AI Act, motivazione e requisiti `R-xx`;
- `DESTINAZIONE-USO.md`: la dichiarazione di destinazione d'uso e i vincoli che ne derivano su interfaccia e funzioni;
- costi e tempi dello scenario MDR, se pertinente.

---

### 02 — GDPR sanitario e sicurezza (Ondata 1)

**Scopo:** definire i requisiti di protezione dei dati e di sicurezza che vincolano architettura, AI e connettori.

**Domande chiave:**
1. **Ruoli.** Il dentista è titolare e Toof responsabile ex art. 28. Chi sono i sub-responsabili e cosa deve contenere il DPA?
2. **Base giuridica per ogni trattamento:**
   - cura;
   - registrazione audio;
   - elaborazione con LLM;
   - messaggi a pazienti;
   - memoria dell'agente;
   - telemetria;
   - riuso dei dati per test e valutazioni (anonimizzazione, dati sintetici).
3. **Registrazione audio.**
   - Informativa o consenso del paziente; minori.
   - **Art. 4 della L. 300/1970** per i dipendenti: quale configurazione tecnica evita di far scattare l'obbligo?
4. **Fornitori AI e cloud.** Per OpenAI, Anthropic, Azure, Bedrock, Vertex, Mistral, Supabase, Render, Vercel, Google e Meta verificare:
   - trasferimenti extra-UE;
   - residenza dei dati in UE;
   - zero data retention e opt-out dall'addestramento;
   - requisiti contrattuali e soglie reali per ottenerli.

   L'esito è una tabella dei fornitori ammessi e delle condizioni.
5. **Misure tecniche attese:**
   - cifratura a riposo e in transito, eventualmente per tenant;
   - MFA;
   - audit degli accessi e loro conservazione (linee guida del Garante sul dossier sanitario);
   - pseudonimizzazione prima dell'LLM;
   - backup;
   - data breach;
   - test di penetrazione.
6. **Conservazione e cancellazione** di cartella, trascrizioni, audio, chat dell'agente e log.
7. **DPIA.** Obbligo per lo studio e cosa deve fornire Toof.
8. **Applicabilità a Toof** di NIS2 (D.Lgs. 138/2024), Cyber Resilience Act e Data Act (switching e portabilità): obblighi tecnici concreti. Una certificazione come ISO 27001 è necessaria o facoltativa?

**Output:**
- `REQUISITI-P.md`: requisiti `P-xx`;
- `FORNITORI-AMMESSI.md`;
- `DOCUMENTI-OBBLIGATORI.md`: elenco di DPA, informative, consenso e DPIA modello, senza redigerli;
- costi delle voci di compliance: pen test, eventuale DPO o consulenza, eventuale certificazione.

---

### 03 — Fisco e obblighi clinici dello studio (Ondata 1)

**Scopo:** l'elenco verificato di ciò che il software deve fare per legge per sostituire un gestionale, e per ogni voce la via di integrazione.

**Domande chiave, parte fiscale:**
1. **Fatturazione sanitaria ai privati.**
   - Stato del divieto SDI per il 2026 e il 2027.
   - Forma e numerazione.
   - Esenzione IVA e imposta di bollo, anche virtuale.
   - Acconti e note di credito.
   - Fatture via SDI verso soggetti IVA, fondi e assicurazioni.
2. **Sistema Tessera Sanitaria.**
   - Periodicità attuale e scadenze.
   - Web service e tracciati.
   - Autenticazione e delega a un terzo inviante.
   - Opposizione del paziente.
   - Tracciabilità del pagamento.
   - Sanzioni.
3. **Conservazione a norma** delle fatture e degli eventuali documenti clinici: obblighi tecnici e costo dei conservatori.
4. **Compensi ai collaboratori e ritenute.** Cosa è obbligo e cosa consuetudine, e i dati minimi da produrre per il commercialista.

**Domande chiave, parte clinica:**

5. **Cartella clinica.** Contenuto minimo, valore legale del documento informatico, firma (grafometrica FEA o elettronica semplice FES), versioni e immodificabilità.
6. **Consenso informato** (L. 219/2017) e firma.
7. **FSE 2.0.** I privati non accreditati devono alimentarlo? Da quando, con quali standard e con quale certificazione del software?
8. **Ricetta elettronica per i farmaci non SSN:** obblighi e date.
9. **Dispositivi su misura e impianti.** Dichiarazioni dei dispositivi su misura, UDI e tessera dell'impianto.
10. **Radioprotezione** (D.Lgs. 101/2020): cosa va registrato.

**Output:**
- `REQUISITI-F-C.md`: per ogni requisito fonte, MUST o SHOULD, stato in Toof dallo snapshot, via di implementazione (build diretto, intermediario o processo), priorità (giorno 1 o entro N mesi);
- voci per `SCADENZE.md`.

---

### 04 — AI: open-weight in casa o API (Ondate 1 e 2)

**Scopo:** scegliere lo stack di modelli per trascrizione, agente, strutturazione e vision, e conoscere il costo AI reale per studio al mese.

**Domande chiave:**
1. **Consumo per studio tipo.** Da `ASSUNZIONI.md` e dalla telemetria `toof_turni`: minuti di audio, turni dell'agente, token per turno, picchi orari.
2. **Opzioni API.**
   - Trascrizione e LLM con API commerciali dirette.
   - Le stesse con endpoint in UE (Azure, Bedrock, Vertex, Mistral).
   - Per ciascuna: prezzo unitario, prompt caching, limiti di traffico.
3. **Opzioni open-weight.**
   - Modelli di trascrizione e LLM candidati per l'italiano clinico.
   - GPU necessarie con la latenza richiesta.
   - Costo fisso mensile su cloud UE.
   - Carico operativo: aggiornamenti, scalabilità, guasti.
4. **Qualità.**
   - Set di prova sintetico o anonimizzato (dettati dentali, numerazione FDI, scenari con tool), riusando `eval_draft.py`.
   - Metriche: WER sui termini dentali, accuratezza delle sezioni, correttezza delle chiamate ai tool.
5. **Break-even.** Da quanti studi il self-hosting costa meno delle API, a pari qualità e compliance? Valutare anche la soluzione ibrida, per esempio trascrizione in casa e LLM via API.
6. **Rischio fornitore** e astrazione multi-provider (`LLM_PROVIDER` esiste già).

**Output:**
- `CONFRONTO.md`: qualità, costo e compliance per opzione;
- `COSTO-AI.md`: euro per studio al mese a 10, 50, 200 e 1.000 studi, con uso basso, medio e alto;
- `PIANO-EVAL.md`;
- **verdetto preliminare** per 05 all'inizio dell'Ondata 2 e verdetto finale a G2.

---

### 05 — Architettura multi-tenant, infrastruttura e connettori (Ondata 2)

**Scopo:** progettare il sistema target che soddisfa i requisiti `R`, `P`, `F` e `C`, partendo dal codice attuale, con i costi di infrastruttura e dei connettori.

**Domande chiave, parte dati e infrastruttura:**
1. **Modello multi-tenant.** Confronto tra tre opzioni: database condiviso con `studio_id` e RLS, uno schema per tenant, un database per tenant. Criteri:
   - isolamento;
   - impatto su circa 70 tabelle, 48 migrazioni e FK mancanti;
   - backup e ripristino del singolo studio;
   - esportazione per il Data Act;
   - costo;
   - pattern con SQLAlchemy e FastAPI.
2. **Hosting in UE.** Restare su Vercel, Render e Supabase con piani a pagamento, passare a un hyperscaler o a un cloud europeo? Criteri: DPA, regioni, costo, carico operativo.
3. **Lavoro asincrono.**
   - Code, worker e scheduler per trascrizioni, promemoria, invii al TS e webhook.
   - Idempotenza e retry.
   - Eliminazione del vincolo «una sola istanza, un solo processo».
4. **Sicurezza.**
   - Identità con MFA.
   - Ruoli per tipo di operatore.
   - Cifratura e chiavi per tenant.
   - Audit log non modificabili.
   - Storage con prefisso per tenant.
   - Gestione dei segreti.
   - Pseudonimizzazione verso gli LLM.
5. **Affidabilità.**
   - RPO e RTO; backup con test di ripristino.
   - Modalità degradata quando lo studio è senza internet.
   - Osservabilità senza dati sanitari.
6. **Costi di infrastruttura** a 10, 50, 200 e 1.000 studi, con e senza self-hosting AI.

**Domande chiave, parte connettori:**

Per ogni connettore la scheda riporta: metodo, titolare dell'account (studio o Toof), flusso di attivazione, costi di setup e ricorrenti, approvazioni e audit periodici, rischio di sospensione.

7. **Email.**
   - Gmail: scope «restricted», verifica dell'app e valutazione CASA (livello, costo annuo, tempi), scope alternativi.
   - Microsoft Graph.
   - IMAP/SMTP e PEC.
8. **Calendario.** Agenda Toof come fonte di verità e sincronizzazione bidirezionale con Google e Outlook.
9. **WhatsApp.**
   - Cloud API diretta o tramite BSP.
   - Embedded Signup.
   - Coesistenza con il numero WhatsApp Business già in uso nello studio.
   - Verifica Meta e policy sui contenuti sanitari.
   - Prezzi per messaggio in Italia e webhook in ingresso.
   - SMS come canale di riserva.
10. **SDI e Sistema TS.** Integrazione diretta o API di un intermediario: costo per documento, delega, affidabilità, conservazione inclusa.
11. **Pagamenti e POS.** Link di pagamento e riconciliazione, solo dove servono ai requisiti `F`.
12. **Imaging e periferiche.** Escluso l'agente locale in studio (D-002). Solo import di file (JPEG/PDF/DICOM come allegato), firma e stampa via browser.
13. **Importazione dai gestionali** in `ASSUNZIONI.md`: formati di export, completezza dei dati, importatori da costruire (estendono `den_importazioni`).

**Output:**
- `ARCHITETTURA-TARGET.md`: diagramma e ADR;
- `CONNETTORI.md`: una scheda per connettore, con la priorità v1 o v2;
- `COSTI-INFRA-CONNETTORI.md`;
- `MIGRAZIONE-TECNICA.md`: ordine dei refactoring dal prototipo.

---

### 06 — Gap analysis e stima dell'effort (Ondata 3)

**Scopo:** tradurre requisiti e architettura in lavoro concreto sul codice esistente.

**Domande chiave:**
1. **Gap per requisito.** Per ogni requisito MUST e ogni componente dell'architettura target: stato nel codice (snapshot, con verifica sulla repo `AI_dentist` dove serve), gap, effort in giorni-persona come range, dipendenze.
2. **Milestone tecniche.**
   - **M1 — pilota in regola:** un solo studio pagante, con compliance completa.
   - **M2 — multi-tenant commerciale:** studi in self-service con connettori v1.
   - **M3 — scala:** il necessario per arrivare a 200 studi.
3. **Lavoro non di sviluppo per milestone.** Validazioni legali, pen test, CASA, verifiche Meta, accreditamenti TS e SDI: costo e tempi.

**Output:**
- `BACKLOG.md`: ogni voce rimanda ai suoi requisiti;
- `MILESTONE.md`: perimetro, effort e durata minima.

---

### 07 — Modello dei costi e verdetto (Ondata 4)

**Scopo:** rispondere a due domande: quanto costa davvero, e se ci si può autofinanziare.

**Domande chiave:**
1. **Costi una tantum per milestone.** Sviluppo (effort di 06 per la tariffa di `ASSUNZIONI.md`), validazioni legali, sicurezza e certificazioni, setup dei connettori.
2. **Costi ricorrenti mensili** a 10, 50, 200 e 1.000 studi: infrastruttura, AI, connettori (messaggi, documenti, audit annuali), compliance continuativa, assicurazioni obbligatorie o necessarie per contratto.
3. **Cassa.** Usando il prezzo del deck: burn mensile, fabbisogno massimo, mese del break-even, margine lordo per studio.
4. **Verdetto.**
   - Fabbisogno confrontato con il capitale disponibile.
   - Bootstrap fattibile, e con quali rinunce di tempi o perimetro?
   - Oppure quanto raccogliere e per arrivare a quale milestone?
5. **Sensitività** sulle variabili che ribaltano il verdetto: esito MDR, stack AI, tempo per avere gli studi paganti, effort reale.

**Output:**
- `MODELLO-COSTI.md` con le formule esplicite, più un foglio di calcolo se utile;
- `VERDETTO.md`, massimo 2 pagine;
- aggiornamento di `STATE.md`.

## 6. Gate

| Gate | Cosa decidi | Cosa sblocca |
|---|---|---|
| **G1** | Destinazione d'uso e funzioni ammesse; fornitori e residenza dei dati ammessi; requisiti fiscali e clinici del giorno 1 | Ondata 2 |
| **G2** | Modello tenant e hosting; stack AI; connettori v1 e se costruirli o usare intermediari | Ondata 3 |
| **G3** | Bootstrap o raccolta, con il fabbisogno in euro | Esecuzione |

## 7. Esecuzione

- **Agenti.** Un agente per filone. Riceve questo piano, lo snapshot, `ASSUNZIONI.md` e le `SINTESI.md` dei filoni a monte.
- **Parallelismo:**
  - Ondata 1: 4 agenti (01, 02, 03, 04 nella parte neutra).
  - Ondata 2: 04 chiusura e 05.
  - Ondate 3 e 4: in sequenza.
- **Revisione di coerenza.** Dopo ogni ondata controllo gli ID dei requisiti, i numeri contro `ASSUNZIONI.md` e le contraddizioni tra filoni. Poi si fa il gate.
- **Git.** Un commit per filone direttamente su `main` (D-000).

**Cosa serve da te prima dell'Ondata 1:**
- i dati del §2 (volumi del design partner, prezzo del deck, capitale disponibile, gestionali di provenienza, provider email);
- prima di G3, la validazione ⚖️ almeno di tre punti: esito MDR, registrazione audio con art. 4 dello Statuto, Sistema TS.
