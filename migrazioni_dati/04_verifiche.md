# Migrazioni dati — Passo 4: verifica pratica delle evidenze

**Stato:** consegnato, da discutere · **Data delle prove:** 2026-12-05 · **Ambito:** i 24 gestionali delle schede, Italia.
**Basi:** [`02_esportazione.md`](02_esportazione.md), [`03_formati.md`](03_formati.md) §5 (prove richieste), sezioni «Passo 3» delle schede.
**Materiale riproducibile:** [`verifiche/`](verifiche/README.md), con script, comandi e output sintetici. Non contiene installer né archivi.

Questo passo verifica le evidenze. **Non** formula il verdetto di fattibilità (passo 5) e **non** confronta nulla con lo schema di Toof.

---

## 1. Sintesi

1. **Prove eseguite davvero: 4, su 3 voci della matrice** (CAES, ConfiDent, AlfaDocs). Tutte sono ispezioni statiche di materiale pubblico. Non è stato eseguito nessun export: le prove nei programmi richiedevano un account, una prova o un ambiente isolato, e nessuno di questi era disponibile o autorizzato.
   - **Studio D (CAES):** installer pubblico estratto senza eseguirlo; letti i database dimostrativi Firebird e lo script DDL incluso. → **svolta** per Studio D.
   - **Horizon Blue (CAES):** installer scaricato. Il formato Inno Setup 6.7 non è supportato dallo strumento di estrazione disponibile. → **parziale**.
   - **ConfiDent Full 9 (desktop):** installer pubblico estratto senza eseguirlo; letti i 12 database Access dimostrativi e l'elenco dei file installati. → **svolta** per la versione desktop. La demo Cloud non è raggiungibile.
   - **AlfaDocs:** la specifica OpenAPI pubblica è stata riscaricata, confrontata con quella del passo 3 e analizzata con uno script. → **parziale**: descrive l'API, non il backup.
2. **Risultati nuovi.**
   - **Studio D** usa **Firebird** (file `.FDB`, ODS 10 e 11). Nel passo 3 il motore era «non dichiarato».
   - Studio D tiene i dati in **più file**: pazienti, agenda, configurazione. Le **immagini** sono fuori dal database, in cartelle per paziente, collegate da un percorso relativo.
   - Nel DDL incluso, l'**agenda** di Studio D **non ha una chiave paziente**: l'appuntamento è un testo libero di 40 caratteri.
   - **ConfiDent desktop** usa database **Access (Jet 3/4)**, leggibili con uno strumento libero senza fornire password.
   - In ConfiDent, il collegamento al paziente passa da colonne con **nomi diversi** (`Cod_Paz`, `CodPaz`, `Cod_Cli`, `CodPazFor`) e **nessun vincolo dichiarato**.
   - Le immagini di ConfiDent stanno in un **database separato**; gli odontogrammi disegnati in **file `.MDR`** proprietari, nominati con data e codice paziente.
   - Nell'interfaccia di ConfiDent, il file di layout contiene una funzione «Backup», un export **vCard** dei pazienti, un **export immagini**, **13 export contabili** e l'export TS. Le funzioni esistono; i file che producono non sono stati visti.
   - **AlfaDocs API:** fatture, voci di piano e transazioni **non hanno un campo paziente**. Non c'è nessun campo **dente** né endpoint per anamnesi o odontogramma.
3. **Prove non eseguibili: 20 prodotti**, più ConfiDent Cloud e le parti bloccate di AlfaDocs e Horizon Blue. Il blocco più frequente è l'account o la prova (12 prodotti cloud). Altri blocchi: download dietro registrazione o modulo, protezioni anti-bot o `robots.txt` da rispettare, nessun ambiente isolato per eseguire un programma. Per ciascuno, il §6 indica il file o l'accesso necessario, a chi chiederlo e quale controllo fare.
4. **Ciò che resta sospeso.**
   - Nessuna prova dimostra che un backup prodotto da uno studio sia completo e leggibile. I database ispezionati sono **archivi dimostrativi del fornitore**, non output di un salvataggio.
   - Lo schema osservato vale per **la versione ispezionata**, non per tutte.

## 2. Metodo e limiti

| Aspetto | Scelta |
|---|---|
| Materiale | Solo campioni e demo **pubblici ufficiali**, scaricati dai link delle pagine dei fornitori, senza lasciare dati e senza account |
| Esecuzione | **Nessun programma dei fornitori è stato eseguito.** Non è disponibile un ambiente isolato: il client Docker c'è, il servizio no. Anche l'avvio del motore Firebird 2.5 ufficiale, scaricato per leggere i file di Studio D, è stato **bloccato** dai controlli dell'ambiente perché eseguibile non attendibile sul sistema principale. Il pacchetto è stato cancellato senza eseguirlo |
| Estrazione | `innoextract` 1.9 (Inno Setup); script `wise_extract.py` (installer Wise: stream deflate con CRC verificato); lettura dei byte dei file `.FDB` con `fdb_inspect.py`; `mdbtools` 1.0 dai repository Ubuntu per i file Access |
| Niente decompilazione | I binari non sono stati disassemblati. Per due nomi di funzione (Studio D `HOExtract.exe`) sono state lette solo le stringhe in chiaro; quanto ne deriva è segnato come **inferenza** |
| Dati | Solo i dati dimostrativi già presenti negli installer. Negli output sono riportati **solo struttura e conteggi**, non valori dei record: nomi, telefoni e codici fiscali dimostrativi restano fuori dal repository. **Nessun dato sintetico inserito**: nessuna demo è stata avviata |
| Tempi | Non misurati in modo affidabile. L'elaborazione automatica di ogni estrazione è durata meno di due minuti; non ci sono tempi di lavoro umano su un programma, perché nessun programma è stato usato |
| Regole | Come nel passo 3: dato nell'app ≠ export; backup ottenuto ≠ backup leggibile; schema API ≠ schema del backup; standard ≠ file scaricabile; campione nostro ≠ output del gestionale; una versione ≠ tutte; export parziale ≠ migrazione completa; accesso mancante ≠ impossibilità tecnica |

**Due cautele valgono per tutte le prove svolte:**
- Un **database dimostrativo incluso nell'installer** mostra il formato e lo schema di **quella versione**. Non dimostra che lo studio possa ottenere una copia dei propri file, né che il backup contenga le stesse tabelle.
- Un **nome di funzione** nell'interfaccia (layout, menu) è **N·app**: la funzione esiste nel programma, ma il file prodotto non è stato visto.

## 3. Matrice riassuntiva

Esito: **svolta** = prova pratica completata sul materiale disponibile; **parziale** = una parte verificata, il resto bloccato; **non eseguibile** = nessuna prova pratica possibile con accessi pubblici e autorizzati. Il numero in «Richiesta» rimanda al §6.

| # | Prodotto | Esito | Evidenza (tipo) | Che cosa è stato verificato | Blocco principale | Richiesta |
|---|---|---|---|---|---|---|
| 1 | AlfaDocs | parziale | documentazione (OpenAPI 3.0, v1.1.1) analizzata con script | Grafo entità API, campi di collegamento, endpoint GET | Prova cloud: serve account | R1 |
| 2 | XDENT (CGM) | non eseguibile | — | — | Nessuna demo pubblica italiana | R2 |
| 3 | OrisDent (Q / Air) | non eseguibile | — | — | Nessuna demo pubblica; area clienti riservata | R3 |
| 4 | Windent | non eseguibile | — | — | Sito con blocco anti-bot (HTTP 999), non aggirato | R4 |
| 5 | UNO (Dental Trey) | non eseguibile | — | — | `robots.txt` esclude client automatici; demo non pubblica | R5 |
| 6 | ConfiDent | **svolta** (desktop Full 9) · non eseguibile (Cloud) | file ispezionato (installer estratto, 12 DB Access) | Formato, tabelle, conteggi, colonne di collegamento, cartelle dati, funzioni nel layout | Cloud: `demo.mlsw.com` non raggiungibile (certificato autofirmato; DNS) | R6 |
| 7 | Horizon Blue / Studio D (CAES) | **svolta** (Studio D 4.0) · parziale (Horizon Blue) | file ispezionato (installer estratto, 5 file Firebird, DDL) | Motore, file, tabelle, chiavi esterne, cartella immagini | Horizon Blue: Inno Setup 6.7 non estraibile; nessuna esecuzione | R7 |
| 8 | FACILE.net | non eseguibile | — | — | Nessuna demo pubblica | R8 |
| 9 | DENTIX | non eseguibile | — | — | Pagine riservate protette da password, non aperte | R9 |
| 10 | Dentina | non eseguibile | — | — | `robots.txt` esclude `/downloads/` e `/dentina/` | R10 |
| 11 | MIND (ANDI) | non eseguibile | — | — | Servizio per soci; demo su prenotazione | R11 |
| 12 | GipoDental | non eseguibile | — | — | Prova e guida di migrazione dietro modulo | R12 |
| 13 | DentalOpera | non eseguibile | — | — | Demo solo su richiesta («richiedi demo») | R13 |
| 14 | Dento | non eseguibile | — | — | Download dietro iscrizione e accettazione delle condizioni | R14 |
| 15 | DrawDent | non eseguibile | — | — | Sito con blocco anti-bot (HTTP 999); Cloud: prova con account | R15 |
| 16 | TGSpeedy | non eseguibile | — | — | Cloud del fornitore; nessuna demo pubblica | R16 |
| 17 | Dentus | non eseguibile | — | — | Prova dietro modulo con partita IVA | R17 |
| 18 | Open Kanino | non eseguibile | — | — | Account FREE da creare | R18 |
| 19 | Deskvibe | non eseguibile | — | — | Account; i termini vietano i bot | R19 |
| 20 | Odontia | non eseguibile | — | — | Prova di 7 giorni con account | R20 |
| 21 | GestionaleDentale (Gesdent) | non eseguibile | — | — | Demo con account | R21 |
| 22 | DentalManager | non eseguibile | — | — | Prova di 30 giorni con account; sito non raggiungibile il 2026-12-05 (connessione chiusa) | R22 |
| 23 | Hydradent | non eseguibile | — | — | Prova di 30 giorni con account | R23 |
| 24 | Treatbase | non eseguibile | — | — | Demo con account | R24 |

**Totale:** svolta 2 (ConfiDent desktop, Studio D) · parziale 2 (AlfaDocs, Horizon Blue) · non eseguibile 20 prodotti più ConfiDent Cloud. In nessun caso è stato eseguito un **export**.

## 4. Registro delle prove svolte

### V1 — Studio D 4.0 (CAES): installer locale

| Voce | Registrazione |
|---|---|
| Prodotto, versione, edizione | Studio D, setup «StudioD 4.0» (dato interno all'installer); pagina download: «Setup installazione locale di StudioD», del 23/11/2026, 61,7 MB · Italia · Windows |
| Fonte, data | `https://www.caes.it/ftp_caes/StudioD/StudioD_Setup_locale.exe`, linkato da `https://www.caes.it/home/downloads` · scaricato 2026-12-05 18:09 UTC · 64.644.392 byte · sha256 `d8f6d059…a1960` |
| Ambiente | Container Linux, nessuna esecuzione del programma |
| Tipo di evidenza | **File ispezionato** (contenuto dell'installer), non export |
| Procedura | `innoextract -l` (elenco: 212 righe); estrazione mirata di `app/database/*`, `app/file.fdb`, `app/newGdbFile.txt`, `app/newGdbAgenda.txt`, `app/config.ini`, tre modelli di stampa; `fdb_inspect.py` su ogni `.FDB`; `ddl_summary.py` sui due script DDL |
| File | `database/PAZIENTI.FDB` (1,4 MB, **ODS 11** = Firebird 2.x), `PAZIENTI1.FDB` (ODS 10), `AGENDA.FDB` (ODS 10), `CONFIG.FDB` (ODS 10, 3,5 MB), `app/file.fdb` (ODS 10); page size 4096. Script DDL `newGdbFile.txt` (ASCII, CRLF, dialetto SQL 3), `newGdbAgenda.txt`. Installer Firebird 2.5.1 incluso come file temporaneo. Una JPEG dimostrativa in `database/immagini/<iniziale>/<abbreviazione cognome+nome>/` |
| Tabelle osservate | DDL pazienti (`newGdbFile.txt`): **18 tabelle**, 3 viste, 6 procedure, 9 trigger, 11 generatori. **14 chiavi esterne dichiarate** (13 verso tabelle presenti nello script + 1 verso `PRESCRIZIONE`, vedi riga «Contraddizioni interne»), tutte convergenti su `ANAGRAFICA.CODICE_CLIENTE` (direttamente o via `CARTELLE`). Nel file `PAZIENTI.FDB`: 21 tabelle utente, di cui 14 con pagine dati (es. `CLINICA` 29 record, `CONTAB` 36, `DETTAGLIOFAT` 17) |
| Collegamenti paziente | `ANAMNESI`, `CARTELLE`, `NOTE`, `DOCUMENTI`, `IMMAGINI`, `QUEST`, `PRESCRIZIONI` → `ANAGRAFICA`; `CLINICA` (prestazioni per dente), `CONTAB` (movimenti e documenti contabili, con campi `TS_*`), `SCLINICA` (simboli grafici) → `CARTELLE` (paziente + numero cartella); `DETTAGLIOFAT` → `CONTAB`. **Immagini:** `IMMAGINI.EXTFILE` contiene un percorso relativo (`\immagini\<…>\<file>.jpg`), quindi i file stanno fuori dal database. **Agenda:** database separato; tabelle `AGENDA1..3` con chiave `(DATA, ORA)` e appuntamento `APPUNT VARCHAR(40)`, **senza colonna paziente** nel DDL. `CLINICA.DATA_APP` porta solo una data |
| Password, cifratura | Le pagine dei file si leggono in chiaro: nessuna cifratura a livello di file nei modelli. `IMPOSTAZIONI.PASSWD` (password applicativa) e `CONFIG.PWD` (14 record, contenuto non letto) esistono. Credenziali del server Firebird non verificate |
| Strumenti necessari | Motore **Firebird 2.5** (o `gbak` 2.5) per leggere i record per intero: Firebird 3+ non apre ODS 10/11. Senza motore: solo struttura e stringhe (script `fdb_inspect.py`) |
| Differenze rispetto al passo 3 | Il motore di Studio D era «non dichiarato»: **è Firebird**. L'estensione è `.FDB`, non `.gdb` come nel manuale Horizon 2003. Le immagini sono fuori dai file database, come si sospettava |
| Contraddizioni interne | Il DDL dichiara la tabella `PRESCRIZIONI`, ma la chiave di `PRESCR_DETT` punta a `PRESCRIZIONE`, e nel file `PAZIENTI.FDB` la tabella si chiama `PRESCRIZIONE`. **Lo script DDL non coincide esattamente con il database distribuito**: lo schema reale va letto dal database |
| Indizi non verificati | `HOExtract.exe`: le stringhe in chiaro («Estrai subito», `BackUpFileName`, `ExtractZipFile`, `EZipWrongPassword`) **fanno pensare** a un estrattore di backup ZIP, forse protetti da password. **Inferenza**, da verificare |
| Operazioni manuali | Nessuna (estrazione automatica) |
| Non verificato | Contenuto completo dei record; backup prodotto dallo studio (menu, file, ZIP, password); applicabilità a **Horizon Blue**; versioni diverse dalla 4.0; Riepiloghi Excel/XML |
| Output | [`verifiche/output/caes_studiod_fdb_inspect.txt`](verifiche/output/caes_studiod_fdb_inspect.txt), [`…_ddl_newGdbFile.txt`](verifiche/output/caes_studiod_ddl_newGdbFile.txt), [`…_ddl_newGdbAgenda.txt`](verifiche/output/caes_studiod_ddl_newGdbAgenda.txt) |

### V2 — Horizon Blue (CAES): installer locale

| Voce | Registrazione |
|---|---|
| Prodotto, fonte | «Setup installazione completa di Horizon Blue 64 bit», `https://www.caes.it/ftp_caes/HorizonBlue/HOSetup2.exe` · scaricato 2026-12-05 · **212.839.104 byte** (la pagina indica «4,9 MB») · sha256 `241f95d5…58e6f` |
| Tipo di evidenza | File scaricato, **non ispezionato nel contenuto** |
| Procedura ed esito | `innoextract` 1.9: «Could not determine setup data version». Le stringhe indicano **Inno Setup 6.7.0**, più recente di quanto lo strumento supporti. `7z` vede solo le risorse PE e un blocco dati da 211.935.768 byte. Una seconda firma Inno Setup 5.3.5 corrisponde probabilmente all'installer Firebird incluso (**inferenza**) |
| Non verificato | Tutto il contenuto: file database, utility di salvataggio, schema. Non si può dire se Horizon Blue condivida lo schema di Studio D: i nomi comuni (`HOExtract`, `HOSms`, percorso `C:\applicazioni\Horizon\` nel DDL di Studio D) sono solo indizi |
| Per completare | Uno strumento di estrazione che supporti Inno Setup 6.7, oppure l'installazione in una macchina virtuale isolata (vedi R7) |

### V3 — ConfiDent Full 9 (Media Lab): installer desktop

| Voce | Registrazione |
|---|---|
| Prodotto, versione | ConfiDent **Full**, file `CONFIDENT-FULL-9.EXE` · Italia · Windows |
| Fonte, data | `https://mlsw.com/confident/download-confident-link/`: menu «Scegli la versione» con link Google Drive per Basic, Pro e Full. Scaricata la Full (link `drive.google.com/file/d/1XE-3p7v…`) il 2026-12-05 18:14 UTC · 115.287.798 byte · sha256 `039320cf…e18c`. La pagina di conferma di Google («impossibile analizzare per virus») è stata accettata come previsto dal link pubblico |
| Tipo di evidenza | **File ispezionato** (contenuto dell'installer), non export |
| Procedura | Installer **Wise**, non supportato da `7z` e `innoextract`. Script `wise_extract.py`: **1.244 file** estratti con CRC verificato. Script di installazione letto per i percorsi; 12 database Jet letti con `mdb-tables`, `mdb-count`, `mdb-schema` |
| Organizzazione su disco (dallo script di installazione) | Archivio dimostrativo in `C:\CONFIDENT\Archivi\DEMO`, archivio di lavoro in `…\Archivi\dati`. In `Dati\`: `ConfiDENT.mdb` (principale), `EVENTS.mdb`, `STORICO\ConfiDENT.mdb`, `SKDENT\<AAAAMMGG><codice paziente>.MDR` (16 file), `DOCPAZIENTI\`, `xml\INVIATE\`, `xml\ELIMINATE\`, `xml\schema.xsd`, PDF numerati per anno. In `Immagini\`: `IMMAGINI.MDB`, `IMMAGINICF.mdb`, `IMMAGINIOLD.mdb`, `STORIMG\…`, `COPIE\…` |
| File | Database **Access Jet 4** (principale, 3,4 MB, **161 tabelle utente**, 89 con righe) e **Jet 3/4** per le immagini; `COMUNI/STATI` in un DB a parte. Un PDF per fattura dimostrativa; `xml\schema.xsd` = XSD **FatturaPA v1.2**; incluso anche l'XSD TS `precompilata` |
| Tabelle osservate (righe nel DB dimostrativo) | `PAZIENTI` 9, `AGENDA` 63, `DIARIO` 33, `ANAMNESI` 30, `PARODONT` 128, `SKEDA` 8, `TESTPREV` 17 / `RIGPREV` 55 (preventivi), `FATTURE` 26, `FATT_ELE` 2, `SPESETS` 20 (spese TS), `PAGAME` 37, `MOVCONT` 44, `NewSKDent` 5, `DOC_PAZ` 0, `LOGEXPORT` 0 |
| Collegamenti paziente | **Nessun vincolo di chiave esterna dichiarato** (`mdb-schema`: 0 relazioni). Collegamento per convenzione verso `PAZIENTI.Codice` attraverso colonne dai nomi diversi: `Cod_Paz` (AGENDA, RIGPREV, DOC_PAZ, NewSKDent…), `CodPaz` (FATTURE, FATT_ELE, SPESETS, Immagini), `Cod_Cli` (DIARIO, SKEDA), `CodPazFor` (PAGAME: paziente **o fornitore**), `Cod_PazF` (MOVCONT). L'agenda ha sia `Cod_Paz` sia `NomePaz` (copia del nome). Dente: `DIARIO.Rif_Dente`, `RIGPREV.Cod_Dent`, `SKEDA.Cod_Dent`, `Immagini.RifDenti` |
| Collegamenti ai file | **Immagini:** tabella `Immagini` in un DB separato; `Immagine` è un testo (es. codice paziente + progressivo), senza percorso né estensione. **Odontogramma disegnato:** file `.MDR` (formato non riconosciuto) con nome = data + codice paziente; la tabella `NewSKDent` ha `Cod_Paz`, `Data`, `Immagine`. **Documenti:** `DOC_PAZ.Nom_File` (link). **Fatture elettroniche:** `FATT_ELE.Progr` contiene il nome del file XML (`IT<partita IVA>_<progressivo>.xml`) e `DTEsporta` la data |
| Funzioni nell'interfaccia (**N·app**) | Nel file di layout delle maschere: `UtilityBackup`, `UtilityEsportaVCF` (pazienti in vCard; colonna `PAZIENTI.ExpVCF`), `EsportaImg` con scelta della cartella, `UtilityImportaPaz`, `UtilityExportDatiTS`, `btnGeneraXML` / `btnInviaXML` / `txtPercorsoXML`, e 13 export contabili (`…COGE`, `…Zucchetti`, `…IPSOA`, `…Profis`, `…BPOINT`, `…PSP`, …). **Nessuno è stato eseguito** |
| Password, cifratura | I DB si leggono con `mdbtools` **senza fornire password**. Se usino una password o la cifratura Jet non è stato determinato. La tabella `PAZIENTI` contiene colonne di **credenziali dell'app paziente** (`Pwd_MIODENTISTA`): in un'estrazione andrebbero escluse |
| Differenze rispetto al passo 3 | Il passo 3 riportava «nessun percorso di uscita documentato» e chiedeva «file del database e loro cifratura». **Ora:** formato Access aperto e leggibile per l'archivio dimostrativo; funzioni di backup e di export presenti nell'interfaccia. Restano **non visti** i file che producono |
| Operazioni manuali | Nessuna (estrazione automatica) |
| Non verificato | Archivio di uno studio reale e suo backup; edizioni Basic e Pro; **ConfiDent X / Cloud**; formato `.MDR`; contenuto di vCard ed export contabili; se le icone «sql» e «conversione archivi» indichino un'edizione su SQL Server |
| Output | [`verifiche/output/confident_full9_mdb.txt`](verifiche/output/confident_full9_mdb.txt) (solo struttura e conteggi) |

### V4 — AlfaDocs: specifica OpenAPI pubblica

| Voce | Registrazione |
|---|---|
| Fonte, data | `https://app.alfadocs.com/api.html` (specifica incorporata nella pagina) · 2026-12-05 18:17 UTC · OpenAPI 3.0.0, `info.version` 1.1.1, 61 path, 88 schemi · **identica** alla copia del passo 3 (sha256 della forma normalizzata `58c424d0…3cc4`) |
| Tipo di evidenza | **Documentazione** analizzata con script; nessuna chiamata all'API (serve un account) |
| Procedura | `openapi_graph.py`: endpoint GET con parametri; per ogni schema i campi ereditati (`allOf`), i riferimenti e i campi «patient» |
| Risultati | 40 endpoint GET. `patientId` esplicito solo in `AppointmentItem` e `CarePlanItem`. **Senza campo paziente:** `BillItem` (collegata solo via `carePlanId` o `counterpartItalianFiscalCode`, che identifica la controparte e non necessariamente il paziente), `TransactionItem` (→ `billId`), `CarePlanEntryItem`, `BillLiabilityItem`. `DocumentItem` è legato al paziente **solo dal percorso** `…/patients/{patientId}/documents`; il tipo distingue `xray`, `image`, `identification`, firme. L'elenco fatture non si filtra per paziente. **Nessun campo dente** nelle voci di piano; nessun endpoint per anamnesi, diario od odontogramma |
| Differenze | Conferma la distinzione del passo 3: lo **schema API ≠ schema del backup `data.xml`**. Le categorie cliniche assenti dall'API non sono per questo assenti dal backup |
| Non verificato | Risposte reali; contenuto dei backup recenti; CSV fatture |
| Output | [`verifiche/output/alfadocs_openapi_graph.txt`](verifiche/output/alfadocs_openapi_graph.txt) |

### Tentativi senza prova (accesso verificato il 2026-12-05)

| Prodotto | Che cosa è stato controllato | Esito |
|---|---|---|
| Dento | `dento.it/download-dento/` | Runtime 6.9.8 (Mac 130,9 MiB, Windows 138,6 MiB) scaricabile **solo dopo iscrizione e login** e accettazione delle condizioni: non fatto |
| ConfiDent Cloud | `demo.mlsw.com` (link «ConfiDent Cloud») | HTTPS: certificato autofirmato, non aggirato; HTTP: host non risolto |
| Dentus | `dentus.it/it/prova-dentus-subito/` | Modulo con nome, email, telefono, ragione sociale, partita IVA: non compilato |
| DentalOpera | home page | Solo «richiedi demo»: non richiesta |
| DrawDent | `www.il-software.it` | HTTP 999 (blocco anti-bot): non aggirato |
| DentalManager | home page | Connessione chiusa dal server il 2026-12-05 |
| OrisDent, XDENT, FACILE.net | home page | Nessun link di download o demo pubblica |

## 5. Contraddizioni e differenze rispetto ai passi precedenti

| Tema | Prima | Dopo il passo 4 | Portata |
|---|---|---|---|
| Motore di Studio D | «non dichiarato» (passo 3) | Firebird, file `.FDB` ODS 10/11, installer Firebird 2.5.1 incluso | Solo Studio D 4.0 |
| File di Horizon | `.gdb` (manuale 2003) | Per Studio D: `.FDB`. Per Horizon Blue: **ancora non accertato** | — |
| Schema dichiarato e schema reale (Studio D) | — | Il DDL incluso non coincide del tutto con il DB (`PRESCRIZIONI` / `PRESCRIZIONE`) | Lo schema va letto dal database, non dagli script |
| ConfiDent | Nessun percorso di uscita documentato | DB Access leggibili; funzioni Backup, vCard, export immagini e contabili **presenti nell'interfaccia** | La presenza della funzione non equivale al file prodotto |
| Collegamenti paziente | Ipotesi generiche | Studio D: chiavi esterne dichiarate (tranne l'agenda). ConfiDent: solo convenzione di nome, con 5 varianti. AlfaDocs API: fatture e transazioni senza campo paziente | Riguarda l'**interpretabilità**, non l'ottenimento |
| Dimensione dell'installer Horizon Blue | «4,9 MB» (pagina download) | 212,8 MB scaricati | Dato della pagina non aggiornato |

## 6. Prove residue e richieste

### 6.1 Caso fittizio comune (da usare in ogni prova futura)

Per rendere confrontabili le prove, ogni installazione o account di prova va popolato con **lo stesso caso fittizio** e poi esportato con ogni percorso disponibile. Nulla di questo è stato inserito finora.

| Elemento | Contenuto fittizio |
|---|---|
| Pazienti | 2: «Prova Alfa» (adulto) e «Prova Beta» (minore, con responsabile «Prova Gamma»). Codice fiscale palesemente fittizio, nessun dato reale |
| Clinica | 1 anamnesi con 3 voci; odontogramma con 2 denti trattati (16, 36) e 1 assente (48); 2 righe di diario |
| Piano e preventivo | 3 prestazioni, 1 eseguita, 1 accettata, 1 rifiutata; sconto 10% |
| Agenda | 3 appuntamenti: 1 eseguito, 1 futuro, 1 annullato |
| Economico | 1 fattura sanitaria con bollo, 1 acconto, 1 pagamento parziale, 1 rata aperta; voce TS con opposizione per uno dei pazienti |
| File | 1 JPEG «radiografia», 1 PDF «consenso» firmato (se il prodotto ha la firma), 1 documento generico |

**Controlli sull'output, uguali per tutti:** elenco dei file prodotti (nomi, estensioni, codifica, separatori); per ogni elemento sopra, il campo che lo contiene; ID e chiavi che collegano paziente ↔ appuntamenti, piano, fattura, pagamenti, file; presenza di password o cifratura; elementi mancanti. Tempi da registrare separati: lavoro umano, attesa, elaborazione.

### 6.2 Richieste per prodotto

Formato: **domanda aperta** · **che cosa serve** · **chi e con quale richiesta** · **controllo da fare** · **conclusione sospesa**. Nessuna richiesta è stata inviata: servono un incarico esplicito e, per gli account, una decisione su chi li apre.

| R | Prodotto | Domanda aperta | Che cosa serve | Chi / richiesta concreta | Controllo all'arrivo | Conclusione sospesa |
|---|---|---|---|---|---|---|
| R1 | AlfaDocs | Il backup `data.xml` attuale contiene odontogramma, anamnesi, diario e il dente delle prestazioni, che l'API non espone? | Account di prova o archivio fittizio; un backup ZIP recente | Studio cliente o AlfaDocs: «backup ZIP di un archivio di prova con il caso fittizio 6.1 e, se esiste, il dizionario dati di `data.xml`» | Caso 6.1 su `data.xml`: sezioni, ID, legame allegati ↔ paziente (le voci `file_document_N` hanno numerazione unica) | Completezza del backup; utilità dell'API per la migrazione |
| R2 | XDENT | Struttura e leggibilità del backup italiano | Backup di prova dell'edizione italiana; specifica del formato del servizio art. 8.5 | CGM Italia: «formato e contenuto della consegna dei dati prevista dall'art. 8.5, con un esempio su dati fittizi» | Motore, cifratura, apertura senza XDENT; caso 6.1 | Ottenibilità e leggibilità per l'edizione italiana |
| R3 | OrisDent | Motore e cifratura di Q; export di Air | Sessione osservata su Q e Air; documenti «Useful Documents» | Henry Schein One Italia, separatamente per Q e Air: «formati ottenibili, motore, cifratura, eventuale tracciato» | Menu di export ed elenchi; caso 6.1 | Tutte le categorie |
| R4 | Windent | Archivi aperti o proprietari; password | Installazione dimostrativa (tramite fornitore) in macchina virtuale isolata | Fornitore Windent: «installer dimostrativo e descrizione della cartella dati e del Backup Immagini e Documenti» | Cartella dati, formato, password; struttura del backup immagini; esempio Export RX | Leggibilità dell'archivio clinico |
| R5 | UNO | Report MBC per record o aggregati; motore | Sessione osservata | Dental Trey: «motore del database, export completo o tracciato, consegna su richiesta» | Report MBC: colonne e dettaglio; caso 6.1 | Tutte le categorie |
| R6 | ConfiDent | Che cosa producono Backup, vCard, export immagini e TS? Il DB di uno studio è come quello dimostrativo? Cloud? | Macchina virtuale Windows **isolata** in cui installare la demo Full e popolarla con il caso 6.1; accesso alla demo Cloud | Interno: predisporre una VM isolata. Media Lab: «la demo Cloud `demo.mlsw.com` non è raggiungibile in HTTPS valido: esiste un indirizzo alternativo? Il backup è una copia dei `.mdb` o un altro formato? Esiste un'edizione su SQL Server?» | Eseguire `UtilityBackup`, export vCard e immagini; confrontare il backup con i `.mdb` (stesse tabelle? password?); formato `.MDR`; Cloud separato | Ottenimento da parte dello studio; completezza del backup; edizione Cloud |
| R7 | CAES | Horizon Blue ha lo stesso schema di Studio D? Che cosa contiene il backup (ZIP? password? immagini?) | Estrattore compatibile con Inno Setup 6.7, oppure VM isolata con l'installer già scaricato; Firebird 2.5 in ambiente isolato per leggere i record | Interno: VM isolata con Firebird 2.5. CAES: «documentazione dello schema o tracciato di export; formato del salvataggio attuale; immagini incluse?» | Elenco file e DDL di Horizon Blue confrontati con Studio D; backup di prova: contenuto ZIP, password, cartella immagini; agenda ↔ paziente nel DB reale | Leggibilità piena dei record; Horizon Blue; completezza del backup |
| R8 | FACILE.net | Export Excel per area; struttura MEMORIA ISO e IMAGES.net | Sessione osservata | Infomedica: «motore del database, export completo o tracciato, consegna su richiesta» | Export Pazienti e Attività clinica; struttura su disco | Tutte le categorie |
| R9 | DENTIX | Motore, backup, Info-Connect, immagini Imagex | Risposta scritta; sessione osservata | Quartex: domande della scheda (passo 3, punto 1) | Caso 6.1 | Tutte le categorie |
| R10 | Dentina | Livello della cifratura; export decifrato | Installer di prova fornito direttamente (download non consultabile per `robots.txt`) | CompuNet & Partner: «cifratura, export decifrato, ambito di importa/esporta pazienti, dove stanno immagini e PDF firmati» | Cartella dati, cifratura, export del modulo Collegamenti | Leggibilità fuori dal programma |
| R11 | MIND | Formato della restituzione (DPA art. 28) | Testo del DPA; account dimostrativo prenotato | ANDILAB: «formato e contenuto di un'estrazione completa» | Caso 6.1 | Tutte le categorie |
| R12 | GipoDental | Significato operativo di «portabilità»; API | Prova di un mese; guida di migrazione (dietro modulo) | Docplanner Italy: «formato e contenuto dell'export per lo studio; guida di migrazione» | Caso 6.1 | Tutte le categorie |
| R13 | DentalOpera | Pulsanti di export ancora presenti; recupero degli archiviati; consensi | Sessione osservata su DentalOpera NEXT | MedicalOpera: domande della scheda (passo 3, punto 2) | Colonne XLS; «Export analitico pazienti»; caso 6.1 | Tutte le categorie |
| R14 | Dento | Contenuto e leggibilità dei `temp*.fmp12` di «Esporta dati» | Iscrizione al blog (decisione nostra: comporta l'accettazione di condizioni) e FileMaker con privilegi adeguati | Decisione interna sull'iscrizione; autore di Dento: «privilegi per leggere i file esportati» | `Esporta dati` sul caso 6.1; apertura dei file con FileMaker | Leggibilità fuori da Dento |
| R15 | DrawDent | Desktop: motore e backup. Cloud: colonne dei CSV | Desktop: installer (sito protetto da anti-bot). Cloud: prova di 30 giorni | Il-Software: domanda della scheda (passo 3, punto 1) e link diretto all'installer dimostrativo | Backup Desktop; CSV Cloud; caso 6.1 | Tutte le categorie, per entrambe le varianti |
| R16 | TGSpeedy | Estrazione del DB del verticale; pacchetto di conservazione | Risposta scritta; demo | SIRIO Informatica: domande della scheda (passo 3, punto 1) | «Esportazioni contabili»; griglie | Tutte le categorie |
| R17 | Dentus | Motore, formato del backup, campi cifrati | Prova (modulo con partita IVA: serve un soggetto che la richieda) | jErgoSoft: domande della scheda (passo 3, punto 1) | Backup su caso 6.1 | Tutte le categorie |
| R18 | Open Kanino | «Dati principali» o «tutti i dati»; schema XML | Account FREE con dati fittizi | Decisione interna sull'account; fornitore: domanda della scheda (passo 3, punto 2) | Export da `Impostazioni → Account` sul caso 6.1 | Completezza dell'export dichiarato |
| R19 | Deskvibe | Che cosa è il «formato aperto e strutturato» | Termini SaaS e DPA; risposta scritta | Fornitore: domande della scheda (passo 3, punto 2) | Caso 6.1 | Tutte le categorie |
| R20 | Odontia | Funzioni di export reali; XML TS scaricato | Prova di 7 giorni | Decisione interna; INGENIA: domanda della scheda (passo 3, punto 2) | Export e XML TS sul caso 6.1 | Tutte le categorie |
| R21 | GestionaleDentale | Menu di export e formati | Demo indicata dal fornitore; contratto e DPA | Decisione interna; fornitore | Caso 6.1 | Tutte le categorie |
| R22 | DentalManager | Export self-service o del fornitore; «formati universali» | Prova di 30 giorni con dati precaricati | Decisione interna; THINKATIVE: domande della scheda (passo 3, punto 2) | Export sul caso 6.1 o sui dati precaricati | Tutte le categorie |
| R23 | Hydradent | Export totale e per paziente | Prova di 30 giorni; `docs/PROJECT_OVERVIEW.md` o schema; Termini e DPA definitivi | Decisione interna; fornitore: richiesta dello schema e della «procedura di emergency export» | Export totale e per paziente sul caso 6.1 | Completezza dell'export dichiarato |
| R24 | Treatbase | Export e API per il cliente | Demo; contratto e DPA | Treatbase S.r.l.: domanda della scheda (passo 3, punto 1) | Caso 6.1 | Tutte le categorie |
| RTS | Sistema TS (trasversale) | Colonne reali del «Report mensile» CSV | Un CSV scaricato da uno studio con credenziali TS | Uno studio cliente: «un Report mensile con i dati oscurati» | Colonne, codifica, separatore; confronto con le spese dei gestionali | Uso del TS come fonte di controllo incrociato |

### 6.3 Che cosa sbloccherebbe più prove con meno richieste

1. **Una macchina virtuale Windows isolata** (decisione interna, nessun fornitore coinvolto). Permette di completare ConfiDent (R6) e CAES (R7) con gli installer già scaricati, e di eseguire Firebird 2.5 sui file di Studio D. Servirebbe anche per Windent, Dentina e DrawDent Desktop, se i fornitori danno l'installer.
2. **Una decisione su chi apre gli account di prova** (12 prodotti cloud: R1, R11, R12, R15 Cloud, R18–R24). Serve un soggetto e una casella dedicata, senza carta di credito; i dati restano solo quelli del caso 6.1.
3. **Un modello unico di lettera ai fornitori**, con le domande già pronte nelle righe sopra.

## 7. Avanzamento del passo 4

| Gruppo | Prodotti | Commit |
|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | checkpoint 1 `e9544dc` (questo documento, script, output) |
| 2 | Windent, UNO, ConfiDent | checkpoint 2 `e35b4bc` |
| 3 | Horizon Blue / Studio D, FACILE.net, DENTIX | checkpoint 3 `dc7550e` |
| 4 | Dentina, MIND, GipoDental | checkpoint 4 `740d149` |
| 5 | DentalOpera, Dento, DrawDent | checkpoint 5 `bac1fff` |
| 6 | TGSpeedy, Dentus, Open Kanino | checkpoint 6 `2c59762` |
| 7 | Deskvibe, Odontia, GestionaleDentale | checkpoint 7 `46a1351` |
| 8 | DentalManager, Hydradent, Treatbase | checkpoint 8 `fb2ddfd` |
| — | Chiusura: roadmap aggiornata | commit di chiusura |
