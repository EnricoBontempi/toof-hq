# DentalOpera NEXT (MedicalOpera) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** cloud (web), unica variante commercializzata («DentalOpera NEXT») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | MEDICALOPERA S.r.l. s.u., P.IVA IT 03196810307 (dal censimento) |
| Prodotto | DentalOpera NEXT, gestionale cloud; hosting nello Spazio Economico Europeo (dal censimento) |
| Prezzo | Pagina prezzi: **€88/mese** [D] |
| Documentazione | «Guida all'utilizzo» pubblica, organizzata per aree; guide operative sul blog con date **2019** (versione precedente a «NEXT»?) e articoli 2025 [D] |

**Avvertenza sulla versione:** le guide che descrivono pulsanti di download risalgono a luglio 2019. Non è documentato se l'interfaccia di DentalOpera NEXT conservi gli stessi pulsanti [N].

## 2. Prerequisiti
- Account attivo con accesso alle sezioni interessate. La gestione dei «permessi differenziati» per ruolo è dichiarata [D]; quali ruoli possano scaricare i dati non è documentato [N].

## 3. Procedura autonoma
Nessuna procedura di esportazione **dell'intero archivio** è documentata. Sono documentati download **parziali** (guide 2019, menu come riportati):

| Area | Procedura documentata | Uscita |
|---|---|---|
| Richiami | Sezione `RICHIAMI` → tasto verde in alto a destra «⇓»: «il download del file XLS partirà in automatico» (2019) [D] | XLS dei richiami visualizzati |
| Statistiche | Quattro sezioni: `PAZIENTI`, `APPUNTAMENTI`, `PIANI DI CURA`, `ANALISI REDDITUALE`. Tabelle scaricabili con «⇓ SCARICA» in Appuntamenti, Piani di cura e Analisi reddituale (2019) [D]. Per la sezione Pazienti non è citato alcun download | Tabelle aggregate (formato [N]) |
| Fatture | Sezione `FATTURE`: «è possibile scaricare il file con le specifiche delle fatture… tasto verde SCARICA» (2019) [D] | File elenco fatture (formato [N]) |
| Fatture elettroniche **ricevute** | `AMMINISTRAZIONE – FATTURE ELETTRONICHE RICEVUTE` → «SCARICA TUTTE»: «un file formato .ZIP… al suo interno ci saranno i file XML» (2019) [D] | ZIP di XML (solo passive) |
| Fatture elettroniche emesse | `AMMINISTRAZIONE – INVIO FATTURA ELETTRONICA`: invio al destinatario; download massivo non citato [N] | — |
| Magazzino | «scaricare in formato XLS la tua Lista Prodotti con i relativi movimenti di carico e scarico» (2019) [D] | XLS |
| Agenda governata (pagina prodotto attuale) | Voce «Export analitico pazienti — Dati esportabili per analisi e reportistica» [D]; menu e campi [N] | [N] |

Dichiarazione generica (blog, 11/09/2025): «Export dei dati su richiesta, come previsto dal diritto alla portabilità del GDPR… La funzione di export dati è semplice, veloce e completa» [D]. È un'affermazione commerciale: non indica menu, formato né categorie, e riguarda il diritto del singolo paziente, non necessariamente l'archivio dello studio.

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | «Export analitico pazienti» dichiarato [D]; contenuto [N] |
| Agenda | Solo tabelle statistiche sugli appuntamenti [D]; elenco appuntamenti [N] |
| Cartella clinica, odontogramma | [N] |
| Piani di cura, preventivi | Tabelle statistiche dei piani di cura [D]; dettaglio [N] |
| Fatture | File elenco fatture [D]; XML solo per le fatture **ricevute** [D] |
| Pagamenti | Analisi reddituale (aggregata) [D]; movimenti [N] |
| Immagini, consensi, documenti firmati, allegati | [N] |
| Altro | Richiami (XLS), magazzino (XLS) [D] |

Nessuno di questi download costituisce un archivio completo e ricaricabile [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** canali e livelli di assistenza non descritti nelle fonti lette, salvo la demo guidata [N].
- **(b) Estrazione in uscita:** nessun servizio documentato per chi lascia DentalOpera [N]. La pagina prezzi parla di migrazione solo **in ingresso** e indica che «tempi, modalità e gestione dati» della disdetta sono spiegati prima dell'attivazione [D]; il contenuto di queste condizioni non è pubblico [N].
- **(c) Necessità:** **non accertata**. Sono documentati solo download parziali (guide 2019). L'export «completo» è solo una dichiarazione del blog, senza procedura. Non è noto se in NEXT esista un export completo self-service [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- «Puoi disdire in qualsiasi momento senza necessità di preavviso» (FAQ prezzi) [D].
- Termini contrattuali / DPA non pubblici: non trovati nella sitemap del sito (201 URL esaminati) [N].
- Cosa accade ai dati e per quanto restano accessibili dopo la disdetta [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Prezzi e FAQ — https://www.dentalopera.it/prezzi/
- Richiami (18/07/2019) — https://www.dentalopera.it/come-gestire-i-richiami/
- Statistiche (22/07/2019) — https://www.dentalopera.it/come-gestire-le-statistiche-del-tuo-studio-dentistico/
- Amministrazione, fatture (19/07/2019) — https://www.dentalopera.it/lamministrazione-dello-studio-dentistico-incassi-fatture-e-proforma/
- Fatturazione elettronica (19/07/2019) — https://www.dentalopera.it/fatturazione-elettronica-nello-studio-dentistico/
- Magazzino (19/07/2019) — https://www.dentalopera.it/la-gestione-del-magazzino/
- Agenda governata — https://www.dentalopera.it/agenda-governata/
- Blog dati sensibili (11/09/2025) — https://www.dentalopera.it/proteggere-i-dati-sensibili-dei-pazienti-una-priorita-per-ogni-studio-dentistico/
- Guida all'utilizzo (indice delle sezioni) — https://www.dentalopera.it/guida-allutilizzo/
- Articolo sul cambio gestionale (solo consigli generali, nessuna procedura) — https://www.dentalopera.it/cambiare-gestionale-odontoiatrico-e-organizzare-il-passaggio/

**Verifiche necessarie:**
1. Domanda a MedicalOpera: «In DentalOpera NEXT esiste un'esportazione completa dell'archivio (anagrafiche, agenda, diario/cartella, odontogramma, piani e preventivi, fatture emesse, incassi, consensi firmati, immagini/allegati)? In quale formato? Alla disdetta, entro quanto tempo e a quale costo consegnate i dati?».
2. Verifica che i pulsanti documentati nel 2019 esistano ancora in NEXT (sessione osservata su demo con dati fittizi).
3. Copia di condizioni contrattuali e DPA.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** DentalOpera / DentalOpera NEXT (cloud), Italia · **Nessuna prova svolta.**
> **Codici (legenda rivista il 2026-12-05, vedi [`03_formati.md` §2](../03_formati.md#2-metodo)):** ogni codice vale **per il percorso di estrazione** della riga o della colonna, non per l'applicazione.
> - **S-p**: campi documentati dal prodotto per quel percorso.
> - **S-std**: file dichiarato conforme a uno standard pubblico (FatturaPA, Sistema TS). Lo standard dice quali campi sono obbligatori o facoltativi, non quali il prodotto valorizza né se lo studio possa scaricare il file.
> - **C**: campione pubblico (fonte e versione indicate).
> - **D**: categoria dichiarata inclusa in quel percorso.
> - **Dg**: percorso dichiarato «completo» o «con tutti i dati» senza elenco; l'inclusione della categoria non è verificata.
> - **N·app**: dato presente nell'applicazione o nel database interno, contenuto dell'export non accertato.
> - **A**: assente da una specifica pubblicata.
> - **E**: esplicitamente esclusa.
> - **N**: non accertata.

### P3.1 Pacchetto e formato effettivo

Nessun pacchetto complessivo è documentato: non c'è un backup scaricabile, un dump o un'API pubblica. Esistono solo download parziali, descritti nelle guide del 2019, e non è verificato che NEXT li conservi.

| Percorso | Natura | Formato dichiarato | Contenuto dichiarato | Data evidenza |
|---|---|---|---|---|
| `RICHIAMI` → «⇓» | Elenco | **XLS** («il download del file XLS partirà in automatico») | «i Richiami visualizzati sulla pagina» | 18/07/2019 |
| `STATISTICHE` → `APPUNTAMENTI` / `PIANI DI CURA` / `ANALISI REDDITUALE` → «⇓ SCARICA» | Tabelle aggregate | Non indicato | Appuntamenti per operatore ed esito; «le due tabelle» dei piani di cura; produttività, andamento reddituale, costi per categoria di prestazioni. Per la sezione `PAZIENTI` non è citato un download | 22/07/2019 |
| `AMMINISTRAZIONE – FATTURE` → «SCARICA» | Elenco | Non indicato | «il file con le specifiche per delle fatture» (testo originale), filtrabile per periodo o destinatario | 19/07/2019 |
| `AMMINISTRAZIONE – FATTURE ELETTRONICHE RICEVUTE` → «SCARICA TUTTE» | Documenti fiscali **passivi** | **ZIP** con file **XML** | Fatture elettroniche ricevute dai fornitori (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)) | 19/07/2019 |
| `AMMINISTRAZIONE – INVIO FATTURA ELETTRONICA` | Invio | Download non citato | Fatture emesse con la spunta «FATTURA ELETTRONICA» | 19/07/2019 |
| Magazzino | Elenco | **XLS** | «Lista Prodotti con i relativi movimenti di carico e scarico» | 19/07/2019 |
| Pagina «Agenda governata» | Funzione dichiarata | Non indicato | «Export analitico pazienti — Dati esportabili per analisi e reportistica» | Pagina attuale (2026) |
| Blog «dati sensibili» | Dichiarazione commerciale | Non indicato | «Export dei dati su richiesta, come previsto dal diritto alla portabilità del GDPR… semplice, veloce e completa» | 11/09/2025 |

**Archiviazione dei pazienti:** la guida «Come impostare od archiviare i dati del tuo studio dentistico» (senza data visibile) avverte, a proposito del tasto `ARCHIVIA`, che «per recuperare i dati archiviati dovrai contattare il nostro servizio Clienti». Il paragrafo è confuso (è inserito sotto il titolo sui consensi e parla del «colore» del paziente), quindi non è chiaro che cosa venga archiviato. Se i dati archiviati tornano disponibili solo tramite il fornitore, un export fatto dallo studio potrebbe non comprenderli [I]: da verificare.

### P3.2 Struttura interna documentata

Nessun tracciato, schema o campione dei file scaricabili: le colonne di XLS e tabelle non sono elencate. Le guide descrivono invece **l'organizzazione dei dati nell'interfaccia**. Serve a sapere che cosa cercare in un export, ma non indica che cosa contiene:

- **Sezione paziente** (guida senza data visibile): sei schede, `SCHEDA PAZIENTE`, `PIANI TRATTAMENTO`, `CONTABILITÀ`, `DIARIO CLINICO`, `ANAMNESI`, `PARODONTALE`. Ci sono inoltre la foto del paziente, la sezione `MULTIMEDIA` («CARICA IMMAGINE», per esempio panoramiche e documenti scansionati), i promemoria e i legami familiari con altri pazienti. In `DATI PERSONALI` compaiono «pagatori, famiglia» e consensi ai servizi.
- **Listino** (`IMPOSTAZIONI – LISTINO – PRESTAZIONI`): colonne a video `NOME`, `CODICE`, `ELEMENTI`, `CATEGORIA`, `TIPOLOGIA`, `DURATA`, `GRAFICA`, `PREZZO`. Ogni prestazione ha anche descrizione, fasi (operatore, minuti, percentuale), più listini con «Quota terzo pagatore» e costi (materiale, manufatto, operatori). La tipologia è «a fasi» oppure «a tempo», con durata in giorni.
- **Piano di trattamento:** nome, medico responsabile, note di stampa, sconto. Le prestazioni si riferiscono a uno o più denti oppure a zone `OS` (tutta la bocca), `AS`/`AI` (arcate), `Q1`–`Q4` (quadranti). Il piano registra anche dentatura (denti mancanti) e recessioni.
- **Contabilità:** un blocco per piano di trattamento con scadenze, incassi (con modalità), fatture di acconto e di saldo, note di credito e proforma.
- **Diario clinico:** prestazioni legate ad appuntamenti, con orari di entrata e uscita, durata, mancate presenze e note.
- **Parodontale:** denti mancanti, mobilità, impianto, forcazione, placca, margine gengivale, sanguinamento, profondità di sondaggio; più «stati parodontali» confrontabili.
- **Anamnesi e documenti:** questionari e documenti personalizzati, stampati e fatti firmare su carta. La firma si registra con un interruttore ON-OFF (guida 2019). Le pagine 2025–2026 dichiarano invece «consensi informati firmati digitalmente», senza descrivere il file prodotto.

### P3.3 Contenuto per categoria

| Categoria | Codice | Evidenza |
|---|---|---|
| Anagrafiche | **D** (contenuto non descritto) | «Export analitico pazienti — Dati esportabili per analisi e reportistica» (pagina attuale): il percorso è nominato, i campi no. Statistiche pazienti senza download citato. La promessa del blog («export… completo» su richiesta) è **Dg** |
| Agenda | **D** | Solo una tabella statistica degli appuntamenti; nessun elenco degli appuntamenti |
| Anamnesi, diario, odontogramma, parodontale | **N** | Nessun export citato. La struttura a video (P3.2) è **N·app**: dice che cosa cercare, non che cosa esca |
| Prestazioni, listini, piani, preventivi | **D** parziale | Tabelle statistiche dei piani di cura e costi per categoria di prestazioni. Listino e dettaglio dei piani non citati come export. Il preventivo è una pagina stampabile |
| Fatture, pagamenti, scadenze | **D** parziale | «File con le specifiche» delle fatture (formato non indicato); ZIP di XML solo per le fatture **ricevute** (FatturaPA passive, **S-std**); per le fatture emesse è documentato l'invio, non un download dell'XML [N]; analisi reddituale aggregata; incassi e scadenze non citati come export |
| Immagini | **N** | Caricate in `MULTIMEDIA` (**N·app**); nessun export citato |
| Consensi e allegati | **N** | Archiviati nella scheda paziente (**N·app**); nessun export citato |

Altro: richiami (XLS) e magazzino (XLS), entrambi **D** con formato dichiarato.

### P3.4 Collegamenti fra dati

Gli identificativi esposti negli export non sono documentati. Nell'interfaccia i legami sono paziente → piani di trattamento → prestazioni (dente o zona `OS`/`AS`/`AI`/`Q1–Q4`, fasi, operatore) → contabilità per piano (incassi, fatture, scadenze), più appuntamento → diario clinico e paziente → famiglia/pagatori. La notazione dei denti (FDI o altra) non è dichiarata esplicitamente nelle guide lette [N]. Non è noto se un export riporti queste relazioni [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Sessione osservata su DentalOpera NEXT con dati fittizi: esistono ancora i pulsanti del 2019? Quali colonne hanno XLS e tabelle? Che cosa produce «Export analitico pazienti»?
2. Risposta scritta di MedicalOpera: esiste un export completo (o un backup consegnabile) e in quale formato; come si recuperano i pazienti archiviati con `ARCHIVIA`; come si esportano i consensi firmati digitalmente e le immagini di `MULTIMEDIA`.

**Per dimostrare un limite effettivo:** nessuna categoria risulta esplicitamente esclusa. Che cartella, odontogramma, immagini e consensi siano esportabili è oggi solo non documentato. Per affermare un limite servono il menu reale (punto 1) o una dichiarazione del fornitore (punto 2).

**Fonti del passo 3 (lette integralmente il 2026-12-05):**
- Guide 2019 già citate nel passo 2 (richiami, statistiche, amministrazione, fatturazione elettronica, magazzino).
- https://www.dentalopera.it/guida-alla-sezione-paziente/ (senza data visibile)
- https://www.dentalopera.it/impostazione-piano-di-trattamento/ (senza data visibile)
- https://www.dentalopera.it/come-aggiungere-o-modificare-le-prestazioni/ (senza data visibile)
- https://www.dentalopera.it/come-impostare-le-grafiche-delle-prestazioni/ (senza data visibile)
- https://www.dentalopera.it/come-impostare-le-schede-di-anamnesi-i-documenti-i-consensi-informati/ (senza data visibile)
- https://www.dentalopera.it/come-impostare-od-archiviare-i-dati-del-tuo-studio-dentistico/ (senza data visibile)
- https://www.dentalopera.it/agenda-governata/, https://www.dentalopera.it/percorso-paziente-completo/, https://www.dentalopera.it/controllo-e-sicurezza/ (pagine prodotto NEXT)
- https://www.dentalopera.it/diario-clinico-digitale-odontoiatrico/ (27/11/2026: nessun riferimento all'export)

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R13). Le evidenze dei passi 2 e 3 restano valide.

- La home page `www.dentalopera.it` offre solo «richiedi demo»: non richiesta.
- **Serve:** una sessione osservata su DentalOpera NEXT con dati fittizi, per verificare se esistono ancora i pulsanti del 2019, le colonne di XLS e tabelle e che cosa produce «Export analitico pazienti». Serve anche una risposta scritta di MedicalOpera su export completo o backup consegnabile, recupero dei pazienti archiviati (`ARCHIVIA`) ed export dei consensi firmati. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (guide 2019 e pagine prodotto NEXT 2025–2026 lette integralmente; T&C e DPA non pubblici; nessuna prova pratica eseguita, R13). Variante unica: **DentalOpera NEXT** (100% cloud SaaS, hosting SEE).

### A. Ottenimento dei dati

- **Archivio completo:** nessun backup scaricabile, dump o API pubblica è documentato. La dichiarazione sul blog del 2025 («Export dei dati su richiesta… semplice, veloce e completa») è commerciale e riferita alla portabilità GDPR del singolo paziente, senza menu né formato. I termini contrattuali e le modalità di restituzione alla disdetta sono comunicati solo prima dell'attivazione e non sono pubblici [N]; la disdetta è libera senza preavviso [D], ma la sorte dei dati dopo la chiusura è ignota [N].
- **Download parziali documentati (avvertenza: guide di luglio 2019, permanenza in NEXT non verificata):**
  - `RICHIAMI` → XLS;
  - `STATISTICHE` (Appuntamenti, Piani di cura, Analisi reddituale; **non** citato per Pazienti) → tabelle aggregate (formato N);
  - `AMMINISTRAZIONE – FATTURE` → «file con le specifiche» (formato N);
  - `AMMINISTRAZIONE – FATTURE ELETTRONICHE RICEVUTE` → ZIP di XML (solo **fatture passive**; per le emesse è documentato solo l'invio);
  - Magazzino → XLS.
  - Pagina prodotto attuale: cita «**Export analitico pazienti** — Dati esportabili per analisi e reportistica» (menu, formato e colonne N).
- **Vincolo operativo documentato sui pazienti archiviati:** la guida avverte che per recuperare i dati archiviati con il tasto `ARCHIVIA` occorre **contattare il servizio Clienti** [D]. Un export effettuato autonomamente dallo studio potrebbe quindi omettere gli archiviati [I].
- **Condizioni sconosciute:** ruoli/permessi richiesti per i download, conferma dei pulsanti 2019 in NEXT, colonne dei file, condizioni contrattuali/DPA.

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile** per le categorie cliniche e gli allegati (anamnesi, diario clinico, odontogramma, parodontale, dettaglio listini/piani, immagini `MULTIMEDIA`, consensi firmati digitalmente sono **N** / **N·app**).
- **Download parziali documentati:** anche qualora tutti i pulsanti 2019 esistessero ancora in NEXT, permetterebbero al massimo il trasferimento di elenchi parziali (richiami XLS, magazzino XLS, fatture passive XML, elenco fatture di formato N, tabelle statistiche **aggregate** non idonee a ricostruire i singoli appuntamenti/piani e un «Export analitico pazienti» di contenuto ignoto). Non equivalgono alla migrazione dell'archivio.
- **Collegamenti:** visibili solo nell'interfaccia (paziente → piani → prestazioni su denti o zone `OS`/`AS`/`AI`/`Q1–Q4` → contabilità per piano, più famiglia/pagatori); se siano esportati in un file è **non verificato** [N].
- **Esclusioni vs non verificati:** nessuna categoria è provata esplicitamente esclusa; tutte le categorie cliniche e allegati restano **non verificate** [N].
- **Condizioni perché funzioni:** verificare su DentalOpera NEXT (R13) se esista un export strutturato completo (o un servizio di consegna del fornitore) e come si recuperino i pazienti `ARCHIVIA`, `MULTIMEDIA` e i consensi firmati.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** per l'archivio completo prima di R13.
- **Ostacoli concreti già emersi:** disallineamento temporale tra guide (2019) e prodotto attuale (NEXT); assenza di API e tracciati pubblici; modello clinico ricco ma non documentato in uscita (zone `OS`/`AS`/`AI`/`Q1–Q4`, prestazioni «a fasi» o «a tempo», stati parodontali multipli, legami famiglia/pagatori); blocco sul recupero dei dati `ARCHIVIA` tramite servizio Clienti; consensi firmati digitalmente con formato ignoto.

### D. Autonomia del dentista

- **Autonomia documentata:** limitata ai download parziali descritti nelle guide del 2019 (non confermati su NEXT).
- **Autonomia verificata operativamente:** **nessuna** (R13).
- **Percorso plausibile:** **percorso ancora non valutabile** per l'archivio completo; per i pazienti archiviati con `ARCHIVIA`, la guida già documenta la necessità di rivolgersi al servizio Clienti.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Recupero pazienti archiviati (`ARCHIVIA`) | Sblocco/recupero dei dati archiviati | Vecchio fornitore (MedicalOpera, servizio Clienti) | **Necessaria per evidenza** (secondo la guida ufficiale [D]) |
| Ottenimento archivio completo | Chiarimento su export completo in NEXT o consegna a fine contratto | Vecchio fornitore (MedicalOpera) | **Non accertata** (dipende da R13 e condizioni contrattuali non pubbliche) |
| Interpretazione e caricamento | Dipende dai formati accertati in R13 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verificare l'inclusione effettiva dei pazienti `ARCHIVIA`, delle fatture **emesse** (non solo passive), delle immagini `MULTIMEDIA` e dei consensi firmati, oltre alla quadratura completa sul caso fittizio 6.1.
- **Prova decisiva che può cambiare la valutazione (R13):** sessione osservata su **DentalOpera NEXT** popolata con il caso fittizio 6.1 (verifica dei pulsanti 2019, colonne degli XLS e «Export analitico pazienti») + risposta scritta di MedicalOpera su export completo/backup, recupero `ARCHIVIA`, consensi firmati e copia di T&C/DPA.
