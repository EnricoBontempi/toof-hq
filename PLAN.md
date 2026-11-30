# Toof — Piano di lavoro e di ricerca

**Stato:** bozza da approvare · **Data:** 2026-11-30 · **Basi:** `00-codebase-snapshot.md`, `STATE.md`

## 0. La domanda finale

> **Cosa serve fare operativamente per portare Toof da prototipo single-tenant a gestionale odontoiatrico regolamentato, vendibile in Italia? Quanto costa davvero, una tantum e ricorrente, fino al break-even? Conviene autofinanziarsi o raccogliere capitale?**

Deliverable finale: `research/12-decisione/MEMO-DECISIONALE.md` con tre parti:
1. il piano operativo: primi 90 giorni e milestone a 24 mesi;
2. il costo per milestone, in tre scenari;
3. una raccomandazione tra bootstrap, non dilutivo, angel e VC, con le condizioni e i trigger per cambiare strada.

## 1. Principi

1. **Prima i vincoli, poi il design, poi i numeri, infine la decisione.** Nessuna stima di costo prima che il perimetro (regolatorio, fiscale, funzionale) sia chiuso.
2. **Gate con il fondatore tra un'ondata e l'altra.** Le ricerche propongono e il fondatore decide. Ogni decisione chiusa va in `STATE.md` e in `research/00-coordinamento/DECISIONI.md`.
3. **Fonti primarie e datate.** Le fonti sono EUR-Lex, Gazzetta Ufficiale, Garante, Agenzia Entrate, Sistema TS, MDCG, pagine contrattuali dei fornitori. Molte regole cambiano ogni anno (proroghe di fine anno), quindi ogni scoperta riporta la data di verifica.
4. **Un solo set di numeri.** Volumi dello studio tipo, prezzi unitari e costi stanno in `00-coordinamento/ASSUNZIONI.md` e li usano tutti i filoni.
5. **La ricerca non è consulenza legale.** I punti ad alto impatto si marcano ⚖️ per la validazione di un avvocato, commercialista o DPO, e il costo di quella validazione entra nel modello.

## 2. Angoli ciechi aggiunti rispetto alla roadmap di `STATE.md`

| Tema | Perché è critico | Filone |
|---|---|---|
| **MDR 2017/745**: il software può essere un dispositivo medico (Regola 11) | Se lo Scribe o l'agente «forniscono informazioni per decisioni diagnostiche o terapeutiche», Toof può finire in classe IIa. Servirebbero organismo notificato, ISO 13485, IEC 62304 e 12–24 mesi. Cambierebbe tutto il piano. | 01 |
| **AI Act e legge italiana sull'IA (L. 132/2025)** | Obblighi di trasparenza, alfabetizzazione e informativa al paziente sull'uso dell'IA; eventuale alto rischio; calendario forse rinviato. | 01 |
| **Nuova direttiva sui prodotti difettosi (UE) 2024/2853** | Il software diventa «prodotto» con responsabilità oggettiva. Recepimento entro dicembre 2026. | 01, 08 |
| **Statuto dei lavoratori, art. 4** | Registrare l'audio in studio cattura anche ASO e segreteria. Può servire un accordo sindacale o l'autorizzazione dell'Ispettorato. | 02 |
| **Sistema Tessera Sanitaria e fatturazione sanitaria** (divieto SDI verso privati e proroghe) | Senza invio delle spese al TS un gestionale non si può sostituire. | 03 |
| **FSE 2.0 e ricetta elettronica «bianca»** | Possibili obblighi anche per i privati non accreditati, con integrazioni certificate. | 03 |
| **UDI degli impianti, dispositivi su misura, radioprotezione (D.Lgs. 101/2020)** | Contenuti di cartella specifici dell'odontoiatria. | 03 |
| **Compensi ai collaboratori, ritenute, fondi sanitari integrativi** | Flussi amministrativi tipici di uno studio, oggi gestiti dal gestionale. | 03 |
| **Migrazione dati dagli incumbent e Data Act (switching)** | È il vero costo del cambio per il dentista. Il Data Act aiuta, ma obbliga anche Toof. | 04, 07 |
| **Imaging e periferiche** (RVG, OPT, CBCT, firma grafometrica, scanner intraorali) | Spesso richiedono un agente locale installato in studio, e questo cambia l'architettura. | 06, 07 |
| **Continuità operativa senza internet** | Lo studio non può fermarsi se cade la linea. | 06 |
| **Telefono e prenotazioni online** (MioDottore e simili) | Sono il canale principale dei pazienti italiani. | 07 |
| **Pagamenti, rate e finanziamenti al paziente** | Pratica diffusa in odontoiatria. | 07 |
| **Costi nascosti dei connettori** (Google CASA, verifica Meta, policy sanitarie di WhatsApp) | Costi e tempi ricorrenti, e rischio di blocco dell'account. | 07 |
| **Startup innovativa, Smart&Start, credito d'imposta R&S, EIC** | Possono cambiare radicalmente i conti del bootstrap. | 08, 11 |
| **Contratti, assicurazioni, marchio** (DPA art. 28, SLA, cyber e RC, «Toof» e «AIdentist») | Servono per firmare il primo contratto pagante. | 08 |
| **Cuneo o sostituzione totale** | Va verificato se partire «accanto» all'incumbent riduce il rischio di adozione. L'obiettivo finale non cambia. | 04, 10 |
| **Dati personali del fondatore** (runway, tempo, team, ambizione) | Senza questi dati la scelta tra bootstrap e VC non si può decidere. | 00 |

### Corrispondenza con la roadmap attuale di `STATE.md`

| `STATE.md` | Questo piano |
|---|---|
| 01 Compliance | 01 Regolatorio di prodotto, 02 Privacy e sicurezza, 03 Obblighi dello studio |
| 02 Architettura | 06 Architettura e infrastruttura |
| 03 Connettori | 07 Connettori e migrazione dati |
| 04 Economia AI | 05 Economia AI |
| 05 Pricing e fundraising | 10 GTM e pricing, 11 Finanziamento, 12 Decisione |
| — (nuovi) | 00 Coordinamento, 04 Mercato e clienti, 08 Legale e societario, 09 Piano di build |

## 3. Sequenza e dipendenze

```
ONDATA 0  ── 00 Coordinamento: input del fondatore, assunzioni iniziali, template
                │
ONDATA 1   ┌─ 01 Regolatorio di prodotto (MDR, AI Act, L. 132/2025, responsabilità)
vincoli    ├─ 02 Privacy, sicurezza, lavoro
esterni    ├─ 03 Obblighi fiscali e clinico-amministrativi dello studio
(parallelo)├─ 04 Mercato, concorrenza, cliente (+ kit interviste per il fondatore)
           └─ 11a Finanziamento: mappa delle fonti (indipendente, parte subito)
                │
        ══ GATE G1 — PERIMETRO ══
                │
ONDATA 2   ┌─ 05 Economia AI e scelta dei modelli ← 01, 02, 04
design     ├─ 06 Architettura e infrastruttura   ← 02, 03 (+ verdetto preliminare di 05)
(parallelo)├─ 07 Connettori e migrazione dati    ← 02, 03, 04
           └─ 08 Legale, societario, contratti   ← 01, 02
                │
        ══ GATE G2 — ARCHITETTURA, STACK AI, CONNETTORI v1 ══
                │
ONDATA 3   ┌─ 09 Gap analysis, piano di build, team e tempi ← 01–08
numeri     └─ 10 Go-to-market, pricing, operations         ← 04, 05, 06, 07
                │
        ══ GATE G3 — ROADMAP E PREZZO ══
                │
ONDATA 4   ── 11b Fonti compatibili con il fabbisogno + 12 Modello finanziario e memo ← 09, 10, 11a
        ══ GATE G4 — BOOTSTRAP O RACCOLTA ══
```

**Percorso critico:** 01 e 03 → G1 → 06 e 07 → 09 → 12.

**Perché questo ordine:**
- **01 per primo.** L'esito MDR e AI Act decide se Toof è un software gestionale o un dispositivo medico, e cambia costi e tempi di un ordine di grandezza.
- **02 e 03 prima del design.** Residenza dei dati, fornitori ammessi, log, conservazione e integrazioni obbligatorie (TS, SDI, FSE) sono requisiti d'ingresso per architettura, AI e connettori.
- **04 in parallelo da subito.** Dà i volumi dello «studio tipo» che servono a 05 e 10, la lista degli incumbent da cui migrare (07) e la matrice di feature parity (09).
- **05 e 06 si influenzano.** 05 consegna a metà ondata un verdetto preliminare tra API UE e self-hosting. 06 parte assumendo le API; se vince il self-hosting, aggiunge il dimensionamento GPU.
- **11a parte subito** perché è ricerca indipendente. La scelta tra le fonti si fa solo in Ondata 4, quando il fabbisogno è noto.

### Gate decisionali

| Gate | Cosa decide il fondatore | Cosa sblocca |
|---|---|---|
| **G1 Perimetro** | Destinazione d'uso e funzioni ammesse (fuori o dentro MDR); politica di residenza dati e fornitori ammessi; lista dei moduli obbligatori del giorno 1; ICP; cuneo o sostituzione all'ingresso | Ondata 2 |
| **G2 Design** | Modello multi-tenant e hosting; stack AI; connettori v1 e metodo di integrazione (build o intermediario); veicolo societario | Ondata 3 |
| **G3 Piano** | Milestone e perimetro di ciascuna; struttura del team; prezzo e packaging | Ondata 4 |
| **G4 Decisione** | Strategia di finanziamento e trigger di revisione | Esecuzione |

## 4. Struttura delle cartelle

```
toof-hq/
├── README.md
├── STATE.md                    ← decisioni chiuse, aggiornato a ogni gate
├── PLAN.md                     ← questo file
├── 00-codebase-snapshot.md
└── research/
    ├── 00-coordinamento/
    │   ├── INPUT-FONDATORE.md  ← runway, tempo, team, ambizione, vincoli
    │   ├── ASSUNZIONI.md       ← studio tipo, volumi, prezzi unitari: numeri condivisi
    │   ├── DECISIONI.md        ← registro delle decisioni (stile ADR)
    │   ├── RISCHI.md           ← registro rischi trasversale
    │   ├── SCADENZE.md         ← calendario normativo: entrate in vigore e proroghe
    │   └── TEMPLATE-REPORT.md
    ├── 01-regolatorio-prodotto/
    ├── 02-privacy-sicurezza/
    ├── 03-obblighi-studio/
    ├── 04-mercato-clienti/
    ├── 05-economia-ai/
    ├── 06-architettura-infra/
    ├── 07-connettori/
    ├── 08-legale-societario/
    ├── 09-build-plan/
    ├── 10-gtm-pricing-ops/
    ├── 11-finanziamento/
    └── 12-decisione/
```

Ogni cartella di filone contiene sempre tre file, più i deliverable specifici indicati nel §6:
- **`REPORT.md`**: l'analisi completa.
- **`SINTESI.md`**: una pagina con le risposte, le decisioni proposte, i numeri da portare in `ASSUNZIONI.md`, le domande aperte e gli input per i filoni a valle.
- **`fonti.md`**: per ogni fonte URL, tipo (primaria o secondaria) e data di consultazione.

## 5. Standard di qualità per ogni filone

- **Norme.** Ogni affermazione normativa cita il riferimento preciso (articolo, provvedimento, data) con link alla fonte primaria e data di verifica. Le date di scadenza vanno in `SCADENZE.md`.
- **Confidenza.** Ogni risposta ha una confidenza (alta, media o bassa) e il flag ⚖️ se serve una validazione professionale.
- **Costi.** I costi sono in range minimo–massimo, in euro IVA esclusa, separati tra una tantum e ricorrente, con la fonte.
- **Codice.** Quando un filone dipende dallo stato del codice, parte dallo snapshot. Se lo snapshot non basta, lo dichiara e chiede una verifica sulla repo `AI_dentist`.
- **Criterio di uscita.** Ogni domanda chiave ha una risposta, oppure è dichiarata «non determinabile» insieme al modo di chiuderla (intervista, consulente, test).

## 6. I filoni

### 00 — Coordinamento (Ondata 0)

**Scopo:** creare la base comune prima di lanciare gli agenti.

**Domande e attività:**
1. **Input del fondatore**, da compilare con te:
   - capitale proprio investibile e runway personale (mesi senza stipendio);
   - ore a settimana disponibili;
   - soci o team attuali e le loro competenze (tecniche, cliniche, commerciali);
   - ambizione: azienda solida in Italia o scale-up europea;
   - tolleranza alla diluizione e scadenze personali;
   - forma giuridica attuale;
   - rapporto con il design partner: c'è un accordo? È disposto a pagare?
2. **Assunzioni iniziali dello «studio tipo»**, da raffinare con 04:
   - poltrone e operatori;
   - visite al giorno e durata media;
   - pazienti attivi;
   - messaggi, preventivi e fatture al mese.
3. Template di report, `SCADENZE.md` e `RISCHI.md` iniziali.

**Output:** i file di `00-coordinamento/`. **Uscita:** `INPUT-FONDATORE.md` compilato. Questo passo dipende da te.

---

### 01 — Regolatorio di prodotto: MDR, AI Act, legge italiana sull'IA, responsabilità (Ondata 1)

**Scopo:** stabilire se Toof, e in quale configurazione, è un dispositivo medico o un sistema di IA ad alto rischio. Poi definire la destinazione d'uso che tiene il prodotto nel perimetro più leggero compatibile con la visione.

**Domande chiave:**
1. **Funzioni e MDR.** Secondo il MDR (art. 2; Allegato VIII, Regola 11) e la guida MDCG 2019-11 nell'ultima revisione, quali funzioni attuali e previste sono dispositivo medico? Le funzioni da esaminare sono: trascrizione e strutturazione della visita, odontogramma e stati dentali, proposte di sezioni cliniche, piani di cura proposti, suggerimenti dell'agente, analisi di immagini e documenti (vision), richiami. Dove passa il confine tra documentazione o amministrazione e «informazioni per decisioni diagnostiche o terapeutiche»?
2. **Precedenti.** Come dichiarano la destinazione d'uso in UE gli AI scribe medici e dentali? Ce ne sono di marcati CE, e in che classe?
3. **Scenario «dentro il MDR».** Se una funzione rientra:
   - classe e percorso (organismo notificato, ISO 13485, IEC 62304, ISO 14971, IEC 82304-1, valutazione clinica);
   - costi e tempi realistici;
   - si può isolarla in un modulo separato o rinviarla?
4. **AI Act (Reg. 2024/1689).**
   - Classificazione di Toof.
   - Obblighi già in vigore: art. 4 (alfabetizzazione), art. 5 (pratiche vietate), art. 50 (trasparenza).
   - Calendario attuale degli obblighi per l'alto rischio, tenendo conto di eventuali rinvii (pacchetto «Digital Omnibus»).
   - Divisione degli obblighi tra fornitore (Toof) e deployer (il dentista).
5. **Legge italiana sull'IA (L. 132/2025).** Obblighi per la sanità e per le professioni intellettuali (informativa al paziente sull'uso dell'IA, decisione finale del professionista) e stato dei decreti attuativi.
6. **Responsabilità.**
   - Direttiva (UE) 2024/2853 e stato del recepimento in Italia.
   - Responsabilità del dentista per errori nella cartella generata con l'IA (L. 24/2017).
   - Come ripartire il rischio nel contratto.
7. **Sicurezza clinica anche fuori dal MDR.** Supervisione umana, tracciabilità tra bozza dell'IA e approvazione (oggi `approvata_il/da`), gestione degli errori, avvertenze nell'interfaccia.

**Output:**
- `REPORT.md`;
- `MATRICE-FUNZIONI.md`: per ogni funzione, MDR (sì, no o a rischio), categoria AI Act, obblighi e motivazione;
- `DESTINAZIONE-USO.md`: bozza della dichiarazione di destinazione d'uso, più l'elenco di claim, testi di interfaccia e funzioni da evitare per restare fuori dal MDR;
- costi e tempi dello scenario «dentro il MDR», per confronto.

**Dipende da:** nessun filone. **Blocca:** G1, 05, 06, 08, 09.

---

### 02 — Privacy, sicurezza e lavoro (Ondata 1)

**Scopo:** definire il modello di protezione dei dati e di sicurezza che un dentista titolare può firmare e che il Garante considererebbe adeguato, e i vincoli che ne derivano per hosting, AI e connettori.

**Domande chiave:**
1. **Ruoli.** Il dentista è titolare e Toof responsabile ex art. 28. Chi sono i sub-responsabili (hosting, database, LLM, trascrizione, Google, Meta, email e SMS)? Qual è il contenuto minimo del DPA?
2. **Basi giuridiche per ogni trattamento:**
   - cura (art. 9.2.h);
   - registrazione audio della visita;
   - elaborazione con l'IA;
   - messaggi WhatsApp ed email;
   - richiami e marketing;
   - memoria dell'agente;
   - telemetria;
   - uso dei dati per migliorare il prodotto (anonimizzazione, dati sintetici).
3. **Registrazione audio.**
   - Pazienti: informativa o consenso; minori e accompagnatori.
   - Dipendenti dello studio: l'art. 4 della L. 300/1970 richiede un accordo o un'autorizzazione? Come si progetta il prodotto per non farla scattare?
4. **Prassi del Garante.**
   - Provvedimenti su sanità e IA, incluso il decalogo IA in sanità del 2023.
   - Linee guida sul dossier sanitario (log degli accessi e loro conservazione).
   - Sanzioni a studi dentistici e a fornitori di software sanitario.
   - Gestione dei data breach.
5. **DPIA.** È obbligatoria per lo studio? Toof può fornire una DPIA modello precompilata, come leva commerciale?
6. **Trasferimenti e residenza dei dati.** Per OpenAI, Anthropic, Google e Meta verificare:
   - DPF e SCC;
   - residenza dei dati in UE;
   - zero data retention e abuse monitoring;
   - opt-out dall'addestramento;
   - condizioni reali per ottenere tutto questo (soglie, contratti enterprise).

   Alternative da confrontare: Azure OpenAI (EU Data Zone), AWS Bedrock in UE, Vertex AI in UE, Mistral.
7. **Misure di sicurezza attese:**
   - cifratura a riposo, in transito ed eventualmente per tenant;
   - MFA;
   - log di audit;
   - pseudonimizzazione prima dell'LLM;
   - backup e conservazione;
   - test di penetrazione;
   - gestione dei segreti.
8. **Conservazione e cancellazione** di cartella, trascrizioni, audio, chat dell'agente e log. Come si concilia il diritto alla cancellazione con l'obbligo di conservazione?
9. **Certificazioni e normative.**
   - ISO 27001, 27017 e 27018: sono necessarie per vendere agli studi singoli? E alle catene e ai fondi?
   - NIS2 (D.Lgs. 138/2024) e Cyber Resilience Act: Toof rientra? Da quando?
10. **Diritti degli interessati** (accesso, portabilità, rettifica): come si gestiscono nel prodotto.

**Output:**
- `REPORT.md`;
- `REQUISITI-PRIVACY-SICUREZZA.md`: requisiti numerati (P-01…), MUST o SHOULD, con chi li realizza (prodotto, infrastruttura, contratto o processo);
- `SUBPROCESSORI.md`: fornitori ammessi, condizioni e costo delle opzioni enterprise;
- `KIT-STUDIO.md`: indice dei documenti da fornire al dentista (informative, consenso alla registrazione, DPIA modello, DPA, istruzioni per l'art. 4);
- costi stimati di DPO esterno, consulenza, pen test ed eventuale ISO 27001.

**Dipende da:** nessun filone. **Blocca:** G1, 05, 06, 07, 08.

---

### 03 — Obblighi fiscali e clinico-amministrativi dello studio (Ondata 1)

**Scopo:** elenco completo e verificato di ciò che uno studio odontoiatrico italiano deve fare per legge e che oggi delega al gestionale. Serve a definire il perimetro minimo che Toof deve coprire per sostituirlo.

**Domande chiave, parte fiscale:**
1. **Fatturazione delle prestazioni sanitarie ai privati.**
   - Stato attuale, per il 2026 e il 2027, del divieto di fattura elettronica via SDI (art. 10-bis DL 119/2018 e proroghe).
   - Forma e numerazione del documento.
   - Esenzione IVA (art. 10 n. 18 DPR 633/72) e imposta di bollo, anche virtuale.
   - Acconti e note di credito.
   - Fatture via SDI a soggetti IVA, fondi e assicurazioni.
   - Regime forfettario.
2. **Sistema Tessera Sanitaria.**
   - Periodicità attuale degli invii, tracciato e web service.
   - Credenziali e delega a un soggetto terzo inviante.
   - Opposizione del paziente.
   - Tracciabilità del pagamento ai fini della detrazione.
   - Sanzioni.
3. **Conservazione digitale a norma** di fatture ed eventuali documenti clinici: obblighi, linee guida AgID, conservatori e costi.
4. **Amministrazione dello studio.** Compensi ai collaboratori, ritenute d'acconto, prima nota, export verso il commercialista: cosa è obbligo e cosa è consuetudine del gestionale?
5. **Pagamenti.** Obbligo del POS, eventuali collegamenti tra POS e registratore, rateizzazioni.

**Domande chiave, parte clinico-amministrativa:**

6. **Cartella clinica odontoiatrica.**
   - Contenuto minimo (norme, codice deontologico, indicazioni di Ministero e CAO).
   - Valore legale del documento informatico.
   - Firma: grafometrica (FEA) o elettronica semplice (FES).
   - Modifiche e versioni.
7. **Consenso informato** (L. 219/2017): moduli tipici e firma.
8. **FSE 2.0.** I privati non accreditati devono alimentarlo? Da quando, con quali documenti e standard (CDA2, FHIR, gateway) e con quale certificazione del software?
9. **Ricetta elettronica per farmaci non a carico del SSN.** Obblighi e date in vigore; come si integra un gestionale.
10. **Dispositivi medici.**
    - Dispositivi su misura (protesi, allineatori): prescrizione e dichiarazione dell'odontotecnico.
    - Impianti: UDI e tessera dell'impianto.
11. **Radioprotezione** (D.Lgs. 101/2020): cosa va registrato su esposizioni e referti.
12. **Altri obblighi spesso coperti dal gestionale:**
    - tracciabilità della sterilizzazione;
    - rifiuti sanitari (RENTRI);
    - requisiti delle autorizzazioni regionali;
    - fondi sanitari integrativi.
13. **Pubblicità sanitaria e comunicazioni ai pazienti** (L. 145/2018, c. 525; codice deontologico): limiti per richiami e campagne.

**Output:**
- `REPORT.md`;
- `REQUISITI-OBBLIGATORI.md`: per ogni requisito fonte, natura (obbligo o consuetudine), stato in Toof (sì, parziale, no, dallo snapshot), via di implementazione (build, intermediario o integrazione), priorità (giorno 1, entro 6 mesi, opzionale);
- `PERIMETRO-MINIMO.md`: proposta di «gestionale minimo sostituibile»;
- le voci da aggiungere a `SCADENZE.md`.

**Dipende da:** nessun filone. **Blocca:** G1, 06, 07, 09.

---

### 04 — Mercato, concorrenza e cliente (Ondata 1)

**Scopo:** dimensionare il mercato, capire cosa usano e pagano oggi i dentisti, chi sono i concorrenti (gestionali e AI), come si compra un gestionale e quanto costa cambiarlo.

**Domande chiave:**
1. **Dimensione del mercato.** Odontoiatri iscritti e studi attivi, per dimensione (singolo, associato, catena), per regione e per tendenza (aggregazioni).
2. **Incumbent** (AlfaDocs, XDent, OrisDent, Swident e gli altri da mappare):
   - quote stimate;
   - cloud o installato in studio;
   - prezzi di listino e prezzi reali;
   - moduli;
   - punti deboli (recensioni, forum, gruppi di dentisti);
   - funzioni IA annunciate.
3. **Concorrenti AI.** AI scribe medici e dentali in Italia e in UE, segreterie virtuali, receptionist vocali: prezzi e capitali raccolti.
4. **Matrice di feature parity.** Funzioni degli incumbent confrontate con Toof attuale (dallo snapshot) e con gli obblighi (da 03).
5. **Processo d'acquisto.**
   - Chi decide e chi usa: titolare, ASO, segreteria, amministrazione.
   - Canali: depositi dentali e rivenditori, fiere, associazioni come ANDI e AIO, commercialisti.
   - Durata del ciclo di vendita e contratti tipici (durata, vincoli).
6. **Cambio di gestionale.**
   - Formati di export e ostacoli per ciascun incumbent.
   - Durata di una migrazione.
   - Paure dei dentisti.
   - Effetto del Data Act sugli incumbent cloud.
7. **Studio tipo e disponibilità a pagare.** Volumi operativi e budget IT attuale, da dati di settore, design partner e interviste.
8. **Strategia d'ingresso.** Sostituzione totale subito, oppure cuneo (Scribe e agente accanto all'incumbent, poi sostituzione)? Evidenze da casi comparabili e impatto su tempi e cassa.
9. **ICP e mercato raggiungibile in 24 mesi** (SAM e SOM realistici).

**Output:**
- `REPORT.md`;
- `COMPETITOR.md`: schede e tabella prezzi;
- `MATRICE-FUNZIONI.md`;
- `STUDIO-TIPO.md`: alimenta `ASSUNZIONI.md`;
- `KIT-INTERVISTE.md`: script per 15–20 interviste che conduci tu in parallelo all'Ondata 2. Gli appunti tornano all'agente per l'analisi.

**Dipende da:** nessun filone (usa 03 per la matrice quando è disponibile). **Blocca:** G1, 05, 07, 10.

---

### 05 — Economia AI: API commerciali o modelli open-weight in casa (Ondata 2)

**Scopo:** scegliere lo stack di modelli (trascrizione, LLM dell'agente, LLM di strutturazione, eventuale vision) che massimizza la qualità in italiano clinico con costi e rischio di compliance accettabili. Poi calcolare il costo AI per studio al mese.

**Domande chiave:**
1. **Profilo di consumo dello studio tipo.** Da 04 e dalla telemetria aggregata `toof_turni` del design partner: minuti di audio al mese, turni dell'agente, token in ingresso e in uscita per turno, picchi.
2. **Trascrizione (STT).**
   - Opzioni: OpenAI, Azure in UE, Google, fornitori specializzati con regione UE, Mistral Voxtral, Whisper e altri modelli open-weight in self-hosting.
   - Qualità sull'italiano odontoiatrico (terminologia, numerazione FDI dei denti).
   - Diarizzazione, costo al minuto, residenza dei dati.
3. **LLM.**
   - Opzioni: OpenAI (diretta, residenza UE, Azure), Anthropic (diretta, Bedrock o Vertex in UE), Mistral, modelli open-weight su GPU in UE.
   - Affidabilità del tool use in italiano e costo per turno.
4. **Self-hosting.**
   - GPU necessarie e fornitori UE o italiani.
   - Costo fisso mensile, utilizzo, carico operativo.
   - Break-even in numero di studi rispetto alle API.
5. **Valutazione della qualità.**
   - Set di prova: casi sintetici o anonimizzati di trascrizioni, bozze di visita e scenari dell'agente.
   - Metriche: WER sui termini dentali, accuratezza delle sezioni, correttezza delle chiamate ai tool.
   - Riuso di `eval_draft.py`.
6. **Compliance per opzione**, da 02: ZDR, residenza dei dati, contratti necessari.
7. **Leve di costo.** Prompt caching, modelli piccoli per lo smistamento, batch, riassunti.
8. **Rischio fornitore.** Lock-in, deprecazione dei modelli, astrazione multi-provider (`LLM_PROVIDER` esiste già).

**Output:**
- `REPORT.md`;
- `CONFRONTO-OPZIONI.md`: tabella di qualità, costo e compliance;
- `COSTO-AI-STUDIO.md`: euro per studio al mese a 10, 50 e 200 studi, con uso basso, medio e alto;
- `PIANO-EVAL.md`;
- un **verdetto preliminare a metà ondata** per 06.

**Dipende da:** 01, 02, 04. **Blocca:** G2, 06 (in parte), 10.

---

### 06 — Architettura e infrastruttura target (Ondata 2)

**Scopo:** progettare l'architettura multi-tenant, sicura e scalabile che soddisfa i requisiti di 02 e 03, partendo dal codice attuale. Stimare i costi di infrastruttura per scala.

**Domande chiave:**
1. **Modello multi-tenant.** Confronto tra tre opzioni: database condiviso con `studio_id` e RLS, uno schema per tenant, un database per tenant. Criteri:
   - isolamento;
   - impatto su circa 70 tabelle, 48 migrazioni e FK mancanti;
   - costo;
   - backup e ripristino del singolo studio;
   - portabilità;
   - pattern con SQLAlchemy e FastAPI.
2. **Hosting in UE.** Tre alternative:
   - restare su Vercel, Render e Supabase con piani a pagamento e regioni UE;
   - passare a un hyperscaler (regioni Milano o Francoforte);
   - passare a un cloud europeo (Scaleway, OVH, Hetzner, Aruba).

   Da confrontare su costi, compliance e carico operativo per un team piccolo.
3. **Lavoro asincrono.**
   - Code, worker e scheduler per promemoria, follow-up, invii al TS e webhook WhatsApp e Gmail.
   - Retry e idempotenza.
   - Eliminazione dell'assunzione «una sola istanza, un solo processo».
4. **Sicurezza.**
   - MFA ed eventuale SSO.
   - Ruoli per tipo di operatore: odontoiatra, igienista, ASO, segreteria, amministrazione.
   - Cifratura e chiavi per tenant.
   - Audit log non modificabili.
   - Storage separato per tenant.
   - Pseudonimizzazione verso gli LLM.
5. **Affidabilità.**
   - RPO e RTO; backup con test di ripristino; DR.
   - SLA che si possono offrire.
   - Modalità degradata quando lo studio è offline.
6. **Componente locale in studio.** Serve un agente o bridge installato per imaging, periferiche, firma grafometrica e stampa? Opzioni e costi di manutenzione.
7. **Operatività.** Osservabilità senza dati sanitari, staging con dati sintetici, CI/CD, rilasci senza fermo.
8. **Costi di infrastruttura** a 10, 50, 200 e 1000 studi, con e senza self-hosting AI (da 05).
9. **Migrazione dal prototipo.** Ordine dei refactoring, rischio di regressioni, uso delle circa 38.000 righe di test.

**Output:**
- `REPORT.md`;
- `ARCHITETTURA-TARGET.md`: diagramma e ADR principali;
- `COSTI-INFRA.md`;
- `PIANO-MIGRAZIONE-TECNICA.md`: passi con effort in giorni-persona, da passare a 09.

**Dipende da:** 02, 03, 05 (preliminare). **Blocca:** G2, 09, 10.

---

### 07 — Connettori «zero sbattimento» e migrazione dati (Ondata 2)

**Scopo:** per ogni sistema esterno con cui lo studio deve parlare, trovare il modo di collegarsi con il minimo sforzo per il dentista. Quantificare costi, tempi e obblighi ricorrenti per Toof.

**Domande chiave:**
1. **Email.**
   - Quali provider usano gli studi: Gmail, Microsoft 365 e Outlook, Aruba, Libero, PEC.
   - Google: scope «restricted», verifica dell'app e valutazione CASA (livello, costo annuo, tempi), scope alternativi, notifiche push o polling.
   - Microsoft Graph: verifica del publisher e consenso.
   - IMAP/SMTP e PEC.
2. **Calendario.** Sincronizzazione bidirezionale con Google e Outlook, oppure agenda Toof come unica fonte di verità? Notifiche push.
3. **WhatsApp.**
   - Cloud API diretta o tramite BSP.
   - Embedded Signup come tech provider.
   - Coesistenza con l'app WhatsApp Business già usata dallo studio sullo stesso numero.
   - Verifica dell'azienda su Meta.
   - Policy sui contenuti sanitari.
   - Prezzi attuali per messaggio in Italia, per categoria.
   - Approvazione dei template e webhook in ingresso.
4. **SMS e voce.** Fornitori SMS; telefonia dello studio (chiamate perse da richiamare via WhatsApp, receptionist vocale con IA): fattibilità, costi, privacy.
5. **Prenotazioni online** (MioDottore/Docplanner e altri): ci sono API o accordi possibili?
6. **Fatturazione, SDI e Sistema TS.**
   - Integrazione diretta con SDI e TS, oppure API di intermediari?
   - Costo per documento e al mese, delega, affidabilità, conservazione inclusa.
7. **Pagamenti.**
   - Link di pagamento e POS (SumUp, Nexi, Satispay e altri).
   - Riconciliazione e open banking.
   - Finanziamenti al paziente.
8. **Imaging e dispositivi.** Software radiologici più diffusi in Italia, DICOM, bridge; scanner intraorali e piattaforme dei laboratori.
9. **Fondi sanitari e assicurazioni.** Portali e API per le pratiche (collegati alle tabelle `den_ass_*`).
10. **Migrazione dagli incumbent** (lista da 04). Per ciascuno:
    - formato di export;
    - completezza: anagrafiche, cartelle, immagini, contabilità;
    - importatori da costruire (estendono `den_importazioni`);
    - effort per studio.
11. **Per ogni connettore:**
    - chi è titolare dell'account (studio o Toof);
    - quanti clic servono per l'attivazione;
    - costi fissi e variabili;
    - audit ricorrenti;
    - rischio di sospensione.

**Output:**
- `REPORT.md`;
- `CATALOGO-CONNETTORI.md`: per ogni connettore priorità (v1, v2, v3), metodo, costo di setup per Toof, costo ricorrente, costo per studio, tempi di approvazione, effort di build;
- `FLUSSI-ONBOARDING.md`: percorso di attivazione «zero sbattimento»;
- `MIGRAZIONE-DATI.md`.

**Dipende da:** 02, 03, 04. **Blocca:** G2, 09, 10.

---

### 08 — Legale, societario, contratti e assicurazioni (Ondata 2)

**Scopo:** tutto ciò che serve legalmente per incassare il primo euro e firmare contratti con gli studi.

**Domande chiave:**
1. **Veicolo societario.** Forma attuale; SRL e startup innovativa (requisiti, vantaggi, obblighi); costi di costituzione e di gestione annua.
2. **Contratti.**
   - Condizioni del servizio SaaS e DPA art. 28.
   - SLA.
   - Limitazione di responsabilità per l'output dell'IA.
   - Clausole del Data Act (switching, portabilità).
   - Rinnovo e recesso.
   - Contratto pilota con il design partner.
3. **Assicurazioni.** Rischio cyber e RC professionale o prodotto per software sanitario: premi indicativi e cosa chiedono i clienti.
4. **Proprietà intellettuale.**
   - Titolarità del codice (contributori e contratti).
   - Marchi «Toof» e «AIdentist»: disponibilità presso UIBM ed EUIPO, classi 9, 42 e 44, costi.
   - Licenze open source e licenze dei modelli open-weight per l'uso commerciale.
5. **Governance di base**, se ci sono soci.
6. **Budget per consulenze.** Preventivi indicativi per avvocato regolatorio e privacy, commercialista e DPO.

**Output:**
- `REPORT.md`;
- `CHECKLIST-LEGALE.md`: cosa fare, entro quale milestone, a che costo;
- `INDICE-CONTRATTI.md`.

**Dipende da:** 01, 02. **Blocca:** G2, 09, 12.

---

### 09 — Gap analysis, piano di build, team e tempi (Ondata 3)

**Scopo:** tradurre i requisiti di 01–08 in lavoro concreto sul codice esistente, con stime di effort, milestone, team necessario e costo del personale.

**Domande chiave:**
1. **Gap per requisito.** Per ogni requisito MUST: stato nel codice (dallo snapshot, con verifica sulla repo `AI_dentist` dove serve), gap, effort in giorni-persona come range, dipendenze.
2. **Milestone.** Per ciascuna: perimetro, criteri di uscita, data realistica.
   - **M1:** pilota pagante con il design partner, con la compliance minima.
   - **M2:** lancio commerciale, primi 10 studi.
   - **M3:** 50 studi.
   - **M4:** 200 studi.
3. **Team per milestone.**
   - Ruoli: backend e frontend, DevOps e sicurezza, AI, dentista consulente per il prodotto clinico, onboarding e customer success, vendite, DPO esterno.
   - Assumere, affidare a freelance o comprare? Costi in Italia: RAL più oneri, tariffe dei freelance.
4. **Cosa può fare il fondatore da solo**, con l'aiuto di agenti AI, e cosa invece richiede persone.
5. **Rischi di esecuzione** e piani B.

**Output:**
- `REPORT.md`;
- `BACKLOG-REQUISITI.md`: ogni voce rimanda al suo requisito;
- `ROADMAP.md`: Gantt testuale;
- `TEAM-E-COSTI.md`.

**Dipende da:** 01–08. **Blocca:** G3, 12.

---

### 10 — Go-to-market, pricing e operations (Ondata 3)

**Scopo:** definire come si vende, a che prezzo e quanto costa servire un cliente.

**Domande chiave:**
1. **Modello di prezzo.**
   - Unità: per studio, per poltrona, per operatore o a consumo (minuti di Scribe).
   - Moduli e confronto con gli incumbent.
   - Costo di setup e migrazione, sconti annuali, prezzo del pilota.
2. **Costo del servizio per studio.** AI da 05, infrastruttura da 06, connettori da 07 (WhatsApp, SMS, TS e SDI, CASA ammortizzato). Da qui il margine lordo per piano.
3. **Canali.**
   - Opzioni: vendita diretta, depositi e rivenditori (con i margini che chiedono), associazioni, passaparola, fiere.
   - CAC per canale e ciclo di vendita.
4. **Onboarding e supporto.** Tempo per attivare uno studio (migrazione e formazione), ore di supporto per studio al mese, orari di copertura (sere e sabati), costo.
5. **Retention.** Churn tipico del settore, payback del CAC, LTV.
6. **Piano di lancio.** Dal design partner alle referenze ai primi 10 studi: materiali, demo, casi studio.
7. **Metriche** da tracciare fin dal primo giorno.

**Output:**
- `REPORT.md`;
- `PRICING.md`: opzioni e raccomandazione;
- `UNIT-ECONOMICS.md`: tabelle con le formule esplicite.

**Dipende da:** 04, 05, 06, 07. **Blocca:** G3, 12.

---

### 11 — Finanziamento: opzioni e condizioni (11a in Ondata 1, 11b in Ondata 4)

**Scopo:** mappare tutte le fonti di capitale realisticamente accessibili a Toof in Italia e in UE, con importi, tempi, condizioni e costo (diluizione o debito).

**Domande chiave per 11a (mappa):**
1. **Fonti non dilutive.**
   - Smart&Start Italia: importi, condizioni, requisiti, tempi.
   - Bandi regionali e strumenti CDP o Invitalia.
   - EIC Accelerator e bandi UE per la sanità digitale.
   - Credito d'imposta R&S&I e patent box.
2. **Debito.** Fondo di Garanzia PMI e banche con prodotti per startup.
3. **Equity.**
   - Business angel e club di investitori, acceleratori healthtech, VC italiani ed europei attivi in vertical SaaS e healthtech pre-seed e seed.
   - Taglie tipiche dei round, valutazioni, metriche minime richieste (ARR, numero di studi, team).
4. **Equity crowdfunding.**
5. **Comparabili.** Round di AI scribe e gestionali dentali in UE negli ultimi 24 mesi.
6. **Incentivi fiscali agli investitori** in startup innovative, come leva per la raccolta.

**Domanda per 11b:** quali fonti sono compatibili con il fabbisogno e i tempi emersi da 09, 10 e 12, e con `INPUT-FONDATORE.md`?

**Output:**
- `REPORT.md`;
- `MAPPA-FONTI.md`: per ogni fonte importo, tempi, condizioni, costo e probabilità;
- `REQUISITI-INVESTITORI.md`: metriche attese per ogni tipo di round.

**Dipende da:** nessun filone per 11a; 09, 10 e 12 per 11b. **Blocca:** 12.

---

### 12 — Modello finanziario e memo decisionale (Ondata 4)

**Scopo:** rispondere alla domanda finale.

**Domande chiave:**
1. **Costo totale per milestone.** Personale (09), consulenze e compliance (01, 02, 08), infrastruttura (06), AI (05), connettori (07), go-to-market (10). Separati tra una tantum e ricorrente.
2. **Ricavi per scenario** (pessimistico, base, ottimistico): ritmo di acquisizione degli studi e prezzo da 10.
3. **Cassa.** Burn mensile, punto minimo di cassa, mese del break-even, fabbisogno massimo.
4. **Scenari di finanziamento**:
   - (a) bootstrap puro;
   - (b) bootstrap più fonti non dilutive;
   - (c) angel o pre-seed;
   - (d) seed da VC.

   Per ciascuno: velocità, rischio, diluizione, probabilità di successo, compatibilità con `INPUT-FONDATORE.md`.
5. **Sensitività.** Le 3–5 variabili che ribaltano la decisione: esito MDR, prezzo, CAC, costo del team, churn.
6. **Trigger di revisione**, per esempio: «se a M+6 gli studi paganti sono meno di X, allora…».

**Output:**
- `MODELLO-FINANZIARIO.md`, con tabelle e formule esplicite, più un foglio di calcolo se utile;
- `MEMO-DECISIONALE.md`, massimo 5 pagine: cosa fare, quanto costa, come finanziarlo, la raccomandazione e i trigger;
- aggiornamento di `STATE.md`.

**Dipende da:** 09, 10, 11.

## 7. Modalità di esecuzione

- **Agenti.** Ogni filone è affidato a un agente dedicato. Riceve questo piano, lo snapshot, `STATE.md`, `ASSUNZIONI.md` e le `SINTESI.md` dei filoni da cui dipende. Non riceve i report interi, così resta concentrato.
- **Parallelismo:**
  - Ondata 1: 5 agenti (01, 02, 03, 04, 11a).
  - Ondata 2: 4 agenti (05, 06, 07, 08).
  - Ondata 3: 2 agenti (09, 10).
  - Ondata 4: 11b e 12.
- **Revisione di coerenza.** Dopo ogni ondata controllo che i filoni non si contraddicano e che i numeri siano allineati ad `ASSUNZIONI.md`. Poi si fa il gate con te.
- **Git.** Un commit per filone sul branch di lavoro.
- **Ri-verifica finale.** Prima del memo si ricontrollano tutte le voci di `SCADENZE.md`. Siamo a fine anno: Legge di Bilancio e Milleproroghe possono cambiare le proroghe fiscali, e restano da verificare il calendario dell'AI Act e il recepimento della direttiva sui prodotti difettosi.

## 8. Cosa serve da te

1. **Prima dell'Ondata 1:** le risposte di `INPUT-FONDATORE.md` (§6, filone 00).
2. **Dati del design partner, senza dati sanitari:** volumi operativi e, se possibile, la telemetria aggregata di `toof_turni`.
3. **Durante l'Ondata 2:** le interviste ai dentisti con il kit preparato da 04.
4. **Prima di G4:** la validazione professionale dei punti ⚖️ più critici (almeno l'esito MDR, l'audio e lo Statuto dei lavoratori, il Sistema TS).
5. **Le decisioni ai quattro gate.**

## 9. Fuori perimetro, per ora

- Espansione fuori dall'Italia.
- Vendita a strutture accreditate con il SSN o alla PA (qualificazione ACN).
- Ospedali e poliambulatori grandi.
- Scrittura di codice: questa fase è solo analisi e decisione.

## 10. Rischi del piano

| Rischio | Mitigazione |
|---|---|
| Norme in movimento (proroghe di fine anno, calendario dell'AI Act, decreti attuativi) | `SCADENZE.md` e una ri-verifica prima del memo |
| Dati di mercato scarsi o non pubblici (quote, prezzi reali) | Range invece di numeri puntuali, interviste, design partner |
| Ricerca scambiata per parere legale | Flag ⚖️ e budget per la validazione professionale |
| Contraddizioni tra filoni | `ASSUNZIONI.md` unico e revisione di coerenza a ogni gate |
| Ritardo sul percorso critico (01, 03) | Avviarli per primi; 04 e 11a procedono comunque |
