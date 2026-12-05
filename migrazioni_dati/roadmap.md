# Migrazioni dati — Roadmap di ricerca

**Stato:** passi 1–5 completati e approvati; passo 6 consegnato, da discutere (consegna finale in attesa di discussione; prove pratiche residue ancora aperte).  
**Repository:** `EnricoBontempi/toof-hq`, branch `main`.  
**Ambito:** principali gestionali odontoiatrici usati in Italia, distinguendo prodotti, versioni ed edizioni cloud/locali.

## Obiettivo

Capire concretamente se, come e a quali condizioni un dentista possa ottenere i dati dal proprio gestionale e trasferirli in Toof mediante un percorso semplice: selezionare il gestionale di provenienza, seguire istruzioni, caricare i file, controllare e confermare. Individuare quando siano necessari il vecchio fornitore o un operatore di assistenza, e per quali attività.

La ricerca deve descrivere i dati effettivamente ottenibili, la loro forma precisa e la fattibilità pratica del trasferimento. Le evidenze serviranno successivamente al business plan, al simulatore e a una roadmap tecnica distinta. Questa missione non decide prezzi, raccolta, personale, strategia commerciale o convenienza economica del progetto.

**Regola fondamentale: scrivere «esporta in CSV» non basta. Bisogna indicare quale CSV, come ottenerlo, cosa contiene e cosa permette effettivamente di trasferire.**

## Perimetro e principi

- I passi 1–4 studiano i gestionali di provenienza indipendentemente da Toof. Il passo 5 valuta la fattibilità del trasferimento verso una destinazione adattabile; il passo 6 consolida le evidenze.
- La struttura attuale di Toof **non è un vincolo**: può essere modificata per accogliere i dati. Non fare un gap assessment rispetto al codice corrente e non richiedere di leggerlo per rispondere.
- Nessuna soluzione è prestabilita: sono ammissibili un motore comune, molti importatori specifici, percorsi diversi per versione o una combinazione. La ricerca deve dire cosa è possibile, con quali condizioni e difficoltà, senza scegliere prima la risposta.
- Nessuna progettazione dettagliata, implementazione di importatori o modifica al prodotto. Il «come» richiesto descrive il percorso pratico e i meccanismi possibili a grandi linee.
- Non valutare competenze, ore disponibili o produttività dei founder. Non convertire stime tecniche in calendari obbligatori, assunzioni o decisioni di spesa.
- Separare ottenimento dei dati, eventuale costruzione delle capacità di importazione e lavoro ricorrente per ogni studio. Distinguere tempo di lavoro umano, attesa del fornitore e tempo di elaborazione.
- Migrazione assistita e demo commerciale sono attività diverse: la necessità della prima non dimostra la necessità della seconda. La ricerca non può dimostrare conversioni commerciali della prova virtuale o del pagamento online.
- Nessuna quota di mercato, schema di file, procedura, costo o tempo inventato. Non documentato non significa impossibile; una promessa commerciale non dimostra la fattibilità.

## Esecuzione e stato

Si lavora **un passo alla volta**, su `main`, preservando le modifiche altrui. Ogni incarico riguarda soltanto il passo assegnato. Alla consegna aggiornare questa tabella con link, evidenze mancanti e stato «consegnato, da discutere», poi fermarsi. Il passo successivo parte dopo la discussione con l'utente.

| Passo | Attività | Consegna prevista | Stato |
|---|---|---|---|
| 1 | Censimento dei principali gestionali e delle fonti | [`01_censimento.md`](01_censimento.md) | **Completato** *(approvato; rivisto nel commit `44d206e`)* — 19 voci (18 famiglie + 6 cloud/AI recenti). Lacune residue riprese nel passo 2. |
| 2 | Come ottenere concretamente i dati | [`02_esportazione.md`](02_esportazione.md) + [`schede/`](schede/) | **Completato** *(approvato; revisione nel commit `2896be7`)* — 24 schede (blocchi A, B, C), tabella comparativa e sintesi in `02_esportazione.md` §3 e §5. Tutte le procedure sono documentate, nessuna provata. Lacune principali: contratti e DPA cloud non pubblici, formati e schemi dei file non pubblicati, aree clienti riservate dei prodotti desktop. Revisione mirata (2026-12-05): eliminate le conclusioni più forti delle evidenze. Hydradent: modalità dell'export non accertata. XDENT: separata l'edizione sudafricana del manuale da quella italiana. CAES: manuale 2003 limitato a Horizon SQL, copia distinta da lettura. Necessità dell'assistenza: «non accertata» dove manca documentazione. |
| 3 | Formati e contenuti dei dati ottenuti | [`03_formati.md`](03_formati.md) + sezione «Passo 3» nelle [`schede/`](schede/) + dettagli in [`formati/`](formati/) | **Completato, approvato** — 24 schede con sezione «Passo 3», matrice e sintesi in `03_formati.md` §3–§4, evidenze per il passo 4 in §5, segnalazioni in §7. Nessun export provato. Unico schema pubblico di un gestionale: API AlfaDocs. Per gli altri esistono solo gli standard FatturaPA e Sistema TS (XSD letto dopo la consegna): descrivono file possibili, non che il gestionale li renda scaricabili né quali campi valorizzi. Dopo la consegna sono state chiuse le lacune raggiungibili senza account né demo, e la rappresentazione è stata rivista: i codici valgono per singolo percorso di estrazione; un dato visto solo nell'applicazione è «N·app», una promessa generica di completezza è «Dg» (`03_formati.md` §2, §7 punto 5). Lacune principali: schemi degli export dichiarati (Open Kanino, Hydradent, AlfaDocs backup, DentalManager), leggibilità dei database locali (cifratura, credenziali), rappresentazione di odontogramma e metadati di firma, contratti e DPA cloud non pubblici. |
| 4 | Verifica pratica delle evidenze | [`04_verifiche.md`](04_verifiche.md) + sezione «Passo 4 — Verifiche» nelle [`schede/`](schede/) + script e output in [`verifiche/`](verifiche/README.md) | **Completato, approvato** *(esaminato al commit `427c08f`)* — 24 prodotti classificati: svolta 2 (ConfiDent desktop, Studio D), parziale 2 (AlfaDocs API, Horizon Blue), non eseguibile 20 (+ ConfiDent Cloud); nessun export eseguito; richieste residue R1–R24 e RTS |
| 5 | Fattibilità del trasferimento e autonomia del dentista | [`05_fattibilita.md`](05_fattibilita.md) + sezione «Passo 5 — Fattibilità e autonomia» nelle [`schede/`](schede/) | **Completato, approvato** *(revisione finale nel commit `1c861d4`)* — 24 gestionali valutati (30 varianti/percorsi) in due matrici collegate e in tutte le 24 schede. Percorso guidato self-service molto plausibile dopo lo sviluppo (condizionato a campioni reali R1, R18, R23) per AlfaDocs Backup, Open Kanino e potenzialmente Hydradent (termini provvisori); API AlfaDocs verificata negli schemi pubblicati (solo piano Elite; espone piani di cura, prestazioni e documenti/RX, ma copertura dell'intera cartella clinica non dimostrata e risposte `bills/{billId}` / `patients/{patientId}/stream` non specificate); DB locali ispezionati staticamente per CAES Studio D 4.0 e ConfiDent Full 9 desktop (condizionati a R6–R7); Dento condizionato alla prova R14 su 6.9.8 (le evidenze su privilegi admin/«esporta record» risalgono al forum 2015); restanti 18 prodotti (+ ConfiDent X Cloud e Horizon Blue) non valutabili per carenza di campioni, schemi, contratti/DPA o cifratura non chiarita. Nessuna autonomia verificata operativamente su 24 prodotti (nessun export eseguito). |
| 6 | Quadro comparativo finale | [`06_quadro_comparativo.md`](06_quadro_comparativo.md) | **Consegnato, da discutere** — Punto d'ingresso consolidato dell'intero dossier: risposte alle 6 domande della missione (§1), 3 tabelle comparabili collegate sui 24 gestionali / 30 varianti-percorsi (§2), 6 famiglie di percorso (§3), separazione di lavoro umano, automazione e costi/tempi documentati (§4), registro consolidato delle 25 questioni aperte (§5) e tracciabilità epistemica con correzioni preservate e correzione materiale puntuale su conteggi DDL Studio D (§6). **Prove residue ancora aperte (0 esportazioni eseguite nei programmi):** `R1` AlfaDocs (backup ZIP + risposte API `bills/{billId}` e `stream`), `R2` XDENT IT + art. 8.5, `R3` OrisDent Q/Air/Evo, `R4` Windent Desktop + Quaderno Online, `R5` UNO + MBC, `R6` ConfiDent Full 9 in VM + X Cloud, `R7` CAES Studio D (Firebird 2.5 + backup) e Horizon Blue (`HOSetup2.exe`), `R8` FACILE.net, `R9` DENTIX/Imagex, `R10` Dentina (cifratura), `R11` MIND (DPA + demo), `R12` GipoDental, `R13` DentalOpera NEXT, `R14` Dento 6.9.8 (lettura/export/accesso `temp*.fmp12`), `R15` DrawDent Desktop + Cloud, `R16` TGSpeedy, `R17` Dentus (cifratura selettiva), `R18` Open Kanino FREE (XML + ZIP), `R19` Deskvibe (ToS/oltre 90 gg), `R20` odontia.cloud (export + art. 17), `R21` GestionaleDentale/GesDent, `R22` DentalManager, `R23` Hydradent (self-service vs richiesta + Termini definitivi), `R24` Treatbase, `RTS` Sistema TS (CSV «Report mensile»). |

Creare i documenti di consegna quando si svolge il relativo passo, senza riempirli preventivamente di risultati ipotetici. Le schede cumulative stanno in `schede/`, una per prodotto; separare versioni o percorsi quando cambiano i risultati.

## 1. Censimento dei principali gestionali

Identificare prodotti e fornitori usati nel mercato odontoiatrico italiano, distinguendo marchi, famiglie, versioni, edizioni cloud/locali e, quando rilevanti, sistema operativo e moduli. Motivare la copertura con fonti senza dichiarare una graduatoria di diffusione non dimostrata.

Recuperare le informazioni già nella repo, in particolare:

- `research/05-architettura-connettori/05c-IMPORTATORI-REPORT.md`
- `research/05-architettura-connettori/05c-IMPORTATORI-SINTESI.md`
- `research/05-architettura-connettori/05c-fonti.md`

Queste sono piste da controllare, non conclusioni da adottare. Individuare documentazione ufficiale, manuali, centri assistenza, specifiche e campioni pubblici pertinenti. Registrare le lacune, senza ancora concludere sulla migrabilità.

**Consegna:** perimetro dei gestionali, varianti da distinguere, fonti disponibili e copertura non documentata.

## 2. Come ottenere concretamente i dati

Per ogni prodotto/versione descrivere:

- Chi può esportare e con quali permessi, licenze o moduli.
- Percorso esatto di menu, pulsanti, opzioni e selezioni, quando documentato; non ricostruire passaggi immaginari.
- Quali categorie si esportano autonomamente e quali richiedono una richiesta al fornitore.
- In caso di assistenza: cosa chiedere precisamente, quale risultato viene fornito e quali costi e attese sono documentati.
- Eventuale necessità di accesso alla macchina locale, credenziali amministrative o strumenti specifici.
- Differenze tra esportazione strutturata, backup ripristinabile, stampa/PDF e servizio di migrazione *in ingresso* offerto dal concorrente. Quest'ultimo non prova che sia facile esportare verso l'esterno.
- Eventuali percorsi alternativi documentati e legittimamente accessibili, senza assumere che un backup sia leggibile da terzi.

**Consegna:** procedure operative per gestionale e dipendenze esplicite dall'assistenza del fornitore.

## 3. Formati e contenuti

Per ogni modalità di estrazione stabilire esattamente che cosa si riceve:

- Tipi e organizzazione dei file: singolo CSV, più tabelle, XML, JSON, database, archivio proprietario, cartelle di allegati, API o altri formati.
- Campi, significato, identificativi, relazioni, codifiche e convenzioni note; password, cifratura e strumenti di lettura se documentati.
- Categorie presenti, escluse o sconosciute: anagrafiche, agenda, cartella clinica, odontogramma, prestazioni, piani di cura, preventivi, fatture, pagamenti, immagini, consensi, documenti firmati e altri allegati.
- Conservazione dei collegamenti fra pazienti, prestazioni, documenti e immagini; differenza fra documento storico consultabile e dato strutturato riutilizzabile.
- Limiti di esportazioni parziali, intervalli temporali o moduli separati, quando provati.

**Consegna:** descrizione concreta dei formati e del contenuto, con riferimenti puntuali. Se non si conosce il tracciato, scriverlo: non creare colonne plausibili presentandole come reali.

## 4. Verifica pratica

Dove sono disponibili accessi e campioni autorizzati, verificare le procedure e ispezionare gli export. Confrontare documentazione e contenuto osservato: leggibilità, completezza, collegamenti, allegati, anomalie e operazioni manuali.

Registrare prodotto/versione, provenienza e perimetro del campione, metodo della prova e limiti di generalizzazione. Un test su un'anagrafica non valida la migrazione dell'intera cartella clinica.

Se mancano accessi o file, consegnare comunque le verifiche documentali possibili e un elenco preciso delle prove residue, degli elementi richiesti e di come ottenerli legittimamente. Non dichiarare prove mai svolte e non equiparare l'assenza di campioni all'impossibilità tecnica.

**Consegna:** registro delle verifiche, risultati osservati, contraddizioni e richieste residue. Il passo può essere consegnato con verifiche pratiche aperte, chiaramente visibili.

## 5. Fattibilità del trasferimento e autonomia del dentista

Usare i risultati precedenti per rispondere, per ciascun prodotto/versione e categoria di dati:

1. È concretamente fattibile ottenere e trasferire i dati in una destinazione adattabile come Toof? Quali condizioni e limiti emergono?
2. Quale percorso è possibile, a grandi linee? L'eventuale necessità di importatori distinti non è un motivo di esclusione.
3. Quanto è difficile costruire questa capacità? Motivare la valutazione attraverso gli ostacoli osservati, distinguendo lavoro iniziale, differenze tra versioni e manutenzione. Nessuna architettura dettagliata o falsa precisione sugli effort.
4. Si può rendere l'operazione semplice per un dentista poco esperto, con tutorial e caricamento guidato? Quali azioni dovrebbe compiere davvero?
5. Dove serve una persona: estrazione dal vecchio sistema, preparazione, risoluzione di anomalie, controllo o altro? Distinguere assistenza del vecchio fornitore e assistenza del nuovo.
6. Quali controlli sono necessari per confermare che il trasferimento sia completo e corretto? Quali perdite o limitazioni restano?
7. Cosa è dimostrato e cosa è solo plausibile? Quale prova può sciogliere ogni dubbio rilevante?

Sono ammesse conclusioni diverse per gestionale, versione, categoria di dati e qualità dell'archivio. Non imporre un «sì» o «no» globale e non trattare un percorso parziale come migrazione completa.

**Consegna:** valutazione di fattibilità motivata con condizioni, difficoltà e incertezze. Nessun verdetto sul business plan, sulla raccolta o sull'organico.

## 6. Quadro comparativo finale

Consolidare schede e risultati senza aggiungere assunzioni per riempire i vuoti. La matrice deve permettere di trovare rapidamente:

- Prodotto/versione e fonte di verifica.
- Procedura autonoma oppure richiesta al fornitore.
- Formati ottenibili, categorie coperte, completezza e collegamenti.
- Possibilità di trasferimento, condizioni e difficoltà.
- Percorso guidato plausibile o verificato e interventi umani necessari.
- Costi e tempi documentati o misurati, separando attese e lavoro.
- Evidenze mancanti e prossima verifica necessaria.

Le conclusioni devono essere tracciabili alle singole evidenze e distinguere «verificato», «documentato ma non provato», «inferenza motivata» e «non noto». Il dossier sarà una base fattuale per successive decisioni; non modifica business plan, simulatore o codice.

## Scheda minima per gestionale

Ogni scheda deve rispondere esplicitamente:

1. Quale prodotto, versione, edizione e ambiente sono stati verificati?
2. Il dentista può ottenere i dati da solo? Con quali passaggi esatti?
3. Deve chiedere assistenza al fornitore? Per ottenere cosa e con quali condizioni?
4. Quali file riceve e come si leggono?
5. Quali categorie e campi contengono e quali sono assenti o sconosciuti?
6. Si preservano i collegamenti e la completezza dell'archivio?
7. È fattibile trasferirli? Con quali difficoltà, condizioni e limiti?
8. Il dentista può svolgere il percorso con istruzioni semplici? Dove serve aiuto?
9. Quali prove sostengono ciascuna risposta e cosa manca ancora?

## Qualità delle evidenze e confini operativi

- Per ogni affermazione rilevante indicare fonte precisa, URL o riferimento alla prova, data di consultazione e versione a cui si applica. Dare priorità a fonti primarie; una ricerca precedente interna non sostituisce la verifica della fonte.
- Separare fatti, dichiarazioni del fornitore, risultati osservati e inferenze. Esplicitare contraddizioni e informazioni superate.
- Indicare «non noto» per costi, tempi, formati o possibilità non documentati. Eventuali stime motivate devono restare riconoscibili come tali; non diventano automaticamente input approvati del business plan.
- Gli esempi sintetici possono illustrare un formato noto ma non provarlo. Non inventare procedure, schermate o tracciati.
- Le norme sull'esportazione possono essere verificate se pertinenti, ma un diritto astratto non dimostra che il relativo export pratico sia disponibile, completo e utilizzabile.
- Usare soltanto file e accessi autorizzati. Non pubblicare nella repo dati sanitari reali, credenziali o export di pazienti; documentare le prove senza contenuti identificativi.
- Non contattare fornitori o studi, non inviare messaggi e non richiedere esportazioni per loro conto senza un incarico esplicito. È possibile preparare domande precise da sottoporre in seguito.
- Nessuna modifica fuori da questa missione senza un incarico specifico. Progettazione dettagliata e costruzione dei motori saranno oggetto di una roadmap tecnica separata.

## Criterio di completamento

La missione è completa quando ogni gestionale nel perimetro ha una scheda concreta e il quadro finale distingue chiaramente ciò che è fattibile e verificato, ciò che è condizionato e ciò che richiede ulteriori evidenze. La completezza della ricerca non autorizza a dichiarare risolti i punti rimasti aperti.
