# Horizon Blue e Studio D (Caes Software) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Horizon Blue (storicamente «Horizon SQL»), Studio D — entrambi Windows locale/LAN · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Caes Software S.r.l., Grottaferrata (RM) |
| Prodotti | **Horizon Blue** (completo); **Studio D** (semplificato) |
| Database (evidenza attuale) | **Firebird SQL** (pagina download: «motore database Firebird 2.5 (Firebird 5 a scelta per i nuovi clienti)»; Firebird 2.5 per Windows 32-bit; installer Firebird 2.1/2.5.9/5.0.4 pubblici) [D]. Il manuale 2003 parla di **InterBase**, «il motore database SQL di Horizon» [D] (Firebird deriva da InterBase) |
| Manuale manutenzione | **«HORIZON SQL — Utilità di sistema»**, PDF 13 pagine, creato il **9 aprile 2003** (Windows 95/98/ME/2000/XP). **Datato**: descrive **Horizon SQL storico**. Applicabilità a **Horizon Blue attuale** da verificare; applicabilità a **Studio D** da verificare separatamente [N] |
| Licenza | Abbonamento annuale o acquisto; una licenza per ogni computer [D] |

## 2. Prerequisiti
> I primi due punti vengono dal manuale **Horizon SQL del 2003**; applicabilità a Horizon Blue attuale e a Studio D da verificare.

- Accesso al **PC che esegue il salvataggio**; la cartella di salvataggio deve essere «una unità disco locale, anche removibile… non… una cartella o disco di rete» [D].
- Sotto Windows 2000/XP il salvataggio è un **servizio di sistema** (Installa → Avvia) [D] → diritti amministrativi Windows [I].
- **Abbonamento scaduto:** «I nostri programmi in abbonamento se non rinnovati si bloccano solamente in scrittura, ma **la lettura dei dati inseriti è sempre possibile**» (FAQ) [D]. Nessuna disdetta necessaria: basta non rinnovare [D].

## 3. Procedura autonoma

### 3.1 Backup dei file di database [D — manuale Horizon SQL, 2003]
> **Ambito:** procedura documentata per **Horizon SQL storico** (manuale del 2003, InterBase). Applicabilità a **Horizon Blue attuale** (motore Firebird secondo la pagina download) da verificare; applicabilità a **Studio D** da verificare separatamente. Nessuna fonte attuale conferma menu, eseguibili e nomi dei file.

- Menu: **`File > Utilità di sistema > Manutenzione, Salvataggi e chat`** (eseguibili `HOManut.exe`, `hobackupd.exe`).
- Scheda *Salvataggio*: cartella principale; **Tipo di backup**:
  - **Compresso**: «la forma di backup classica per Interbase»; verifica l'integrità; si può fare mentre si lavora; anche da client senza condivisione del disco; estensione **`.gbk`**; deve essere ripristinato prima di essere aperto. «Sono disponibili su Internet diverse utility per la gestione dei backup compressi in formato Interbase.»
  - **Non compresso**: copia Windows dei file; adatto a configurazioni con un solo PC; apribile direttamente da Horizon.
- **Avvio Manuale**: salvataggio su cartella diversa (es. disco removibile) — «può essere utilizzata per trasportare i dati su un altro PC».
- Scheda *File*: salvati automaticamente **`config.gdb`** (configurazione), **tutti i file dei pazienti**, **il file dell'agenda**, **il file d'archiviazione della contabilità**; altri file aggiungibili.
- Sottocartelle `…\database\backup\1d…7d` (giornaliero), `1w…` (settimanale), `1m…12m` (mensile); log in `backup.log`.
- *Ripristino*: da `.gbk` a nuovo file (es. `pazienti.gdb` → `paz_nuovo.gdb`); *Validazione* (opzioni avanzate solo sotto controllo di un tecnico).

Ambito, **secondo il manuale 2003**: database completi (pazienti, agenda, contabilità, configurazione), non selezione per categoria [D-2003]. Le **immagini** non sono citate nell'elenco dei file salvati [N]: la sezione Immagini acquisisce da file/dispositivi; dove vengano conservate è [N].

### 3.2 Export da «Riepiloghi contabili e statistiche» (Horizon Blue) [D]
«Interrogazioni sui dati stampabili ed esportabili in diversi formati (**excel, testo, xml e html**)»:
- *Contabili*: Prima nota, Elenco fatture (emesse e ricevute), Estratto conto per cassa/banca, Scadenziario, Reddito, Bilanci operatori, Costi sostenuti, Elenco clienti/fornitori, Studi di settore.
- *Clinici*: **Elenco Cartelle**, Analisi economica listini, Previsione entrate, Gestione insoluti, Compensi per operatore, Statistiche cliniche (prestazioni effettuate).
- Studio D: riepiloghi contabili stampabili ed «esportati in pdf ed via email al commercialista» [D].
- Fatture elettroniche XML generate automaticamente; Sistema TS con «stampa/esportazione da inviare ad un terzo soggetto delegato» [D].

## 4. Risultato ottenuto
| Categoria | Backup `.gbk`/`.gdb` (manuale Horizon SQL 2003; Horizon Blue attuale e Studio D da verificare) | Export Riepiloghi (Horizon Blue, documentazione attuale) |
|---|---|---|
| Anagrafiche | Sì (file pazienti) [D] | Elenco cartelle / clienti-fornitori [D] |
| Agenda | Sì (file agenda) [D] | [N] |
| Cartella clinica, odontogramma, sondaggi parodontali, impianti | Nel file pazienti («I dati dei sondaggi vengono memorizzati direttamente nel file pazienti») [D] | Solo statistiche prestazioni [D] |
| Piani di cura / preventivi | File pazienti [I] | [N] |
| Fatture, pagamenti, scadenze | File contabilità [D] | Elenco fatture, prima nota, scadenziario (Excel/testo/XML/HTML) [D] |
| Immagini, documenti | [N] | — |

**Copiare non è leggere.** Il manuale 2003 documenta la **copia** dei file da parte dello studio. **Leggerli e interpretarli** fuori dal gestionale è un'altra questione. Il formato InterBase/Firebird è pubblico e gestibile con strumenti standard (`gbak`, client Firebird) [I]. Ma schema delle tabelle, eventuali credenziali di accesso, cifratura e posizione delle immagini non sono documentati [N]. Che i file siano interpretabili senza il fornitore **non è accertato**.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** telefonica inclusa nell'abbonamento; area login clienti `caes.it/home/page_login` [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** il manuale **Horizon SQL del 2003** descrive un salvataggio dei file eseguibile dallo studio senza il fornitore [D per quella versione]. Per **Horizon Blue attuale** non è accertato, perché menu e utility vanno verificati sulla versione corrente. Per **Studio D** non è accertato separatamente: la sua documentazione non descrive l'utility. **Copiare** i file e **leggerli o interpretarli** fuori dal gestionale sono due cose distinte. Per la lettura servono schema delle tabelle, eventuali credenziali Firebird e posizione delle immagini, non documentati [N]. Se queste informazioni richiedano il fornitore non è accertato.

## 6. Costi e tempi
Nessun costo documentato per il salvataggio (manuale 2003) né per gli export dei Riepiloghi; durata [N].

## 7. Condizioni pratiche
- Secondo il manuale 2003 (Horizon SQL): backup compresso eseguibile durante il lavoro; il non compresso in rete richiede accesso al disco e, con server Windows 98, programma chiuso [D-2003]. Validità per le versioni attuali da verificare.
- Accesso in sola lettura garantito dopo la scadenza dell'abbonamento [D].
- macOS solo via virtualizzazione [D].

## 8. Evidenze e lacune
**Fonti:**
- Manuale «HORIZON SQL — Utilità di sistema» (2003), letto integralmente — http://ftp.caes.it/Horizon/help/Manutenzione.pdf
- Documentazione Horizon Blue — https://www.caes.it/horizon/documentazione (sezione «Riepiloghi Contabili e Statistiche», immagini, sondaggi)
- Documentazione Studio D — https://www.caes.it/studiod/documentazione
- FAQ (risposte estratte dagli accordion) — https://www.caes.it/home/faq
- Download e versioni Firebird — https://www.caes.it/home/downloads

**Verifiche necessarie:**
1. Demo pubblica di Horizon Blue (scaricabile senza lasciare dati): verificare se la procedura del manuale 2003 esiste ancora, il menu attuale di salvataggio, i nomi dei file `.gdb`/`.fdb`, la presenza di credenziali Firebird e dove sono salvate le immagini.
2. Domanda a Caes: «Le immagini e i documenti dei pazienti sono inclusi nel salvataggio? Il database Firebird è accessibile con credenziali standard? Esiste documentazione dello schema o un export completo?».
3. Studio D: verificare se usa lo stesso motore e la stessa utility (la documentazione Studio D non ne parla).

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Nessuna prova svolta.**
> **Ambiti tenuti distinti:** **[2003]** manuale «HORIZON SQL — Utilità di sistema» (Horizon SQL storico, InterBase), riletto integralmente; **[HB]** documentazione attuale Horizon Blue e pagina download (installer del 26/05/2026, 18/11/2026 e 04/12/2026); **[SD]** documentazione e download di Studio D (installer del 23/11/2026).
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

| Percorso | Natura | File e struttura | Cifratura e strumenti | Evidenza |
|---|---|---|---|---|
| Backup **compresso** | Backup ripristinabile | File `.gbk` nel formato di backup InterBase; va ripristinato prima dell'apertura; sottocartelle `1d…7d`, `1w…`, `1m…12m` sotto `…\database\backup\`; log `backup.log` [D-2003] | «Diverse utility per la gestione dei backup compressi in formato Interbase» disponibili su Internet [D-2003]; credenziali del database [N] | [2003] |
| Backup **non compresso** | Copia dei file del database | Copia dei file `.gdb` apribili direttamente da Horizon: `config.gdb`, «tutti i file dei pazienti», «il file dell'agenda», «il file d'archiviazione della contabilità», più file aggiunti a mano [D-2003]. Esempio di nome: `pazienti.gdb` | Come sopra | [2003] |
| Database attuale di Horizon Blue | File di database | Motore **Firebird 2.5** (Firebird 5 per i nuovi clienti; 2.5 per Windows 32 bit) [D-HB]. Estensione, nomi e numero dei file attuali [N] (l'estensione `.gdb` è del 2003) | Credenziali, ruoli, cifratura [N] | Pagina download |
| Database di Studio D | — | **Motore non dichiarato**: a differenza degli installer Horizon, quello di Studio D non cita Firebird [N] | [N] | Pagina download, documentazione [SD] |
| «Riepiloghi contabili e statistiche» (Horizon Blue) | Interrogazioni tabellari | Excel, testo, XML, HTML [D-HB]; colonne [N] | — | [HB] |
| Riepiloghi contabili (Studio D) | Report | PDF, invio via e-mail [D-SD] | — | [SD] |
| Fatture XML | Documenti fiscali | Per **ogni fattura emessa** il programma genera il file XML; quelle non sanitarie sono inviate allo SdI tramite il canale Caes [D-HB]. Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md). Posizione dei file [N] | — | [HB] |
| Documenti firmati digitalmente | File archiviati | Documenti (e, a scelta, immagini acquisite) firmati digitalmente e «archiviati in modalità sostitutiva su una cartella dedicata» [D-HB]; formato della firma e struttura della cartella [N] | — | [HB] |
| Modulo export contatti CRM | Elenchi di contatti | Liste filtrate esportate «verso il proprio CRM» [D-HB]; formato [N] | — | [HB] |

### P3.2 Struttura interna documentata

- **Nessuno schema delle tabelle** è pubblicato, né per InterBase [2003] né per Firebird [HB].
- **Organizzazione in più file:** il manuale 2003 distingue configurazione, **più file pazienti** («tutti i file dei pazienti», «file pazienti in apertura automatica»), agenda e contabilità. Non spiega perché esistano più file pazienti (per anno, per studio o per archivio) [N]. La documentazione attuale cita anche «più file magazzino» [D-HB].
- **Collocazione dei dati clinici:** «I dati dei sondaggi vengono memorizzati direttamente nel file pazienti» [D-HB]. Le prestazioni della cartella clinica portano lo stato pagato/fatturato [D-HB]. Le anagrafiche dei fornitori sono separate da quelle dei pazienti [D-HB].
- **Ricerca anagrafica:** il manuale 2003 cita un «campo codice di ricerca» nell'anagrafica, usato per le ricerche [D-2003]. Il significato del campo come identificativo non è documentato.

### P3.3 Contenuto per categoria

Per **Horizon SQL storico [2003]** il manuale documenta un backup eseguibile dallo studio e i file che lo compongono: le categorie legate a un file nominato sono **D** per quel percorso. Per **Horizon Blue [HB]** le fonti attuali descrivono dove il programma conserva i dati, non che cosa contenga una copia ottenibile oggi dallo studio: quelle informazioni restano di contesto (**N·app**). Il manuale del 2003 non si estende automaticamente alla versione attuale.

| Categoria | Backup / copia dei file [2003] | Database Horizon Blue [HB] | Riepiloghi HB | XML fatture HB | Documenti firmati HB |
|---|---|---|---|---|---|
| Anagrafiche | «tutti i file dei pazienti» **D** | **N·app** | Elenco clienti/fornitori, elenco cartelle **D** | Cessionario **S-std** | — |
| Agenda | «il file dell'agenda» **D** | **N·app** | **N** | — | — |
| Anamnesi, diario, odontogramma | Cartella nel file pazienti: **N** (il manuale 2003 non dettaglia il contenuto dei file pazienti) | Cartella e sondaggi «memorizzati direttamente nel file pazienti» **N·app**; odontogramma: sigle a video, dato salvato **N** | Statistiche cliniche **D** (aggregato) | — | — |
| Prestazioni, listini, piani, preventivi | **N**: il manuale 2003 non dice in quale file stiano prestazioni e listini | Prestazioni con stato pagato/fatturato **N·app** | Analisi listini, previsione entrate **D** | Righe **S-std** | — |
| Fatture, pagamenti, scadenze | «il file d'archiviazione della contabilità» **D** | **N·app** | Prima nota, elenco fatture, scadenziario **D** | **S-std** (un file per fattura emessa [D]; posizione N) | — |
| Immagini | **N**: non elencate tra i file salvati | Sezione Immagini che «collega file esterni» **N·app**; posizione **N** | — | — | Immagini firmate in cartella dedicata, se configurato **D** |
| Consensi, documenti | **N** | Documenti emessi per paziente **N·app** (collocazione N) | — | — | «archiviati in modalità sostitutiva su una cartella dedicata» **D** (formato della firma N) |

Lettura fuori da Horizon: i file `.gbk`/`.gdb` sono InterBase/Firebird, e per i backup compressi il manuale 2003 cita utility di terzi [D-2003]. Credenziali, eventuali ruoli e schema delle tabelle non sono documentati [N]. Il formato generico non garantisce che lo studio sappia leggere e interpretare i dati.

### P3.4 Collegamenti fra dati

Non documentati a livello di tabelle. Le sole indicazioni sono descrittive [D-HB]: i sondaggi sono «collegati direttamente all'anagrafica»; la fattura si compone dalle prestazioni della cartella clinica; i documenti possono essere legati alle prestazioni del listino (es. consenso per gli impianti). Per le immagini, «collegare file esterni» indica che alcune immagini possono restare **file esterni referenziati** e non dati interni al database [I]: da verificare.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. **Demo pubblica di Horizon Blue** (installer scaricabile) con dati fittizi: nomi ed estensioni dei file di database attuali, utility di salvataggio, credenziali Firebird, schema delle tabelle (elenco tabelle e campi), posizione di immagini e documenti firmati.
2. **Studio D:** motore, file e utility, separatamente.
3. File di esempio dai «Riepiloghi» in Excel e XML: colonne e codifica.
4. Domanda a Caes: documentazione dello schema o tracciato di export; credenziali di accesso in sola lettura.

**Per dimostrare un limite effettivo:**
5. Se le immagini restano fuori dai file salvati: confronto fra cartella immagini e backup su un'installazione di prova.
6. Lettura con strumenti Firebird generici: possibile o impedita da credenziali/cifratura. Questo stabilisce se copiare i file basta per leggerli.

**Fonti del passo 3:** `ftp.caes.it/Horizon/help/Manutenzione.pdf` (riletto integralmente); `caes.it/horizon/documentazione`, `caes.it/studiod/documentazione`, `caes.it/home/downloads` (lette integralmente il 2026-12-05).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **svolta** per **Studio D 4.0** (file ispezionato, nessun export) · **parziale** per **Horizon Blue** (installer scaricato, contenuto non estratto) · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (V1, V2, R7). Le evidenze dei passi 2 e 3, compreso il manuale Horizon SQL 2003, restano valide per il loro ambito.

### Studio D (installer `StudioD_Setup_locale.exe`, 2026-12-05, sha256 `d8f6d059…a1960`)

L'installer è un Inno Setup 5.5.7 ed è stato estratto con `innoextract`, senza eseguirlo. I file Firebird sono stati letti a livello di pagina con [`fdb_inspect.py`](../verifiche/scripts/fdb_inspect.py) e gli script DDL inclusi riassunti con [`ddl_summary.py`](../verifiche/scripts/ddl_summary.py). Output: [FDB](../verifiche/output/caes_studiod_fdb_inspect.txt), [DDL pazienti](../verifiche/output/caes_studiod_ddl_newGdbFile.txt), [DDL agenda](../verifiche/output/caes_studiod_ddl_newGdbAgenda.txt).

| Aspetto | Osservazione |
|---|---|
| Motore | **Firebird.** `PAZIENTI.FDB` è in formato ODS 11 (Firebird 2.x); `PAZIENTI1.FDB`, `AGENDA.FDB`, `CONFIG.FDB` e `file.fdb` in ODS 10. L'installer Firebird 2.5.1 è incluso. **Corregge il passo 3**, dove il motore di Studio D era «non dichiarato» |
| File | Più database separati: **pazienti** (clinica e contabilità), **agenda**, **configurazione** (operatori, listini e codici, modelli di documento, questionari, comuni), più il file `file.fdb`. Estensione `.FDB` |
| Immagini | **Fuori dal database**, in `database\immagini\<iniziale>\<abbreviazione cognome+nome>\<file>.jpg`. La tabella `IMMAGINI` conserva il percorso relativo (`EXTFILE`) e il codice paziente |
| Relazioni | 14 chiavi esterne dichiarate nello script DDL (13 verso tabelle presenti nello script + 1 `PRESCR_DETT -> PRESCRIZIONE`). Tutto converge su `ANAGRAFICA.CODICE_CLIENTE`, direttamente (anamnesi, cartelle, note, documenti, immagini, questionari, prescrizioni) o attraverso la cartella clinica (prestazioni per dente, movimenti contabili con campi `TS_*`, simboli grafici). Le righe fattura dipendono dal movimento contabile |
| Agenda | Database separato; tabelle `AGENDA1..3` con chiave `(DATA, ORA)` e appuntamento `APPUNT VARCHAR(40)`. **Nessuna colonna paziente nel DDL**: il legame con il paziente non risulta strutturato |
| Cifratura e password | Nei modelli, le pagine si leggono in chiaro. Esistono una password applicativa (`IMPOSTAZIONI.PASSWD`) e una tabella `PWD` nella configurazione, il cui contenuto non è stato letto |
| Schema dichiarato e schema reale | Lo script DDL incluso non coincide del tutto con il database distribuito (`PRESCRIZIONI` nel DDL, `PRESCRIZIONE` nel file) |
| Lettura completa | Per decodificare i record serve **Firebird 2.5**: Firebird 3 e versioni successive non aprono ODS 10/11. Nell'ambiente di ricerca non è stato eseguito, perché manca un ambiente isolato |
| Indizio sul backup | Le stringhe di `HOExtract.exe` indicano un estrattore di backup **ZIP**, forse con password. È un'inferenza, non una verifica |

**Conclusioni non consentite:**
- che un salvataggio dello studio contenga questi file e la cartella immagini;
- che sia leggibile senza password;
- che lo schema valga per Horizon Blue o per altre versioni.

### Horizon Blue (installer `HOSetup2.exe`, 2026-12-05, 212,8 MB, sha256 `241f95d5…58e6f`)

- Scaricato, ma **non estratto**. Il formato è Inno Setup 6.7.0, più recente di quello supportato da `innoextract` 1.9.
- La pagina download indica «4,9 MB»: il dato non corrisponde al file servito.
- Che Horizon Blue condivida lo schema di Studio D è solo un indizio: hanno in comune i nomi `HOExtract` e `HOSms` e il percorso `C:\applicazioni\Horizon\` citato nel DDL di Studio D.

**Residuo (R7):**
- estrarre Horizon Blue con uno strumento aggiornato, oppure in una macchina virtuale isolata;
- leggere i record con Firebird 2.5 in ambiente isolato;
- eseguire un salvataggio sul caso fittizio comune, per vedere il formato dello ZIP, le password e se include le immagini;
- chiedere a CAES lo schema o il tracciato di export.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4: ispezione statica dell'installer **Studio D 4.0** (V1 svolta: 5 file `.FDB` Firebird ODS 10/11 + 2 script DDL, nessun export eseguito), download non estratto di **Horizon Blue** (V2 parziale, Inno Setup 6.7), documentazione attuale CAES e manuale storico **Horizon SQL 2003**. Le tre varianti/fonti vanno tenute separate.

### A. Ottenimento dei dati

- **Studio D 4.0 (Windows locale/LAN):** il software gira in locale e, secondo la FAQ CAES, anche dopo la scadenza dell'abbonamento **la lettura dei dati inseriti è sempre possibile** [D] (nessun blocco lettura alla disdetta). L'ispezione statica V1 individua i file fisici sul PC/server (`database\PAZIENTI.FDB`, `PAZIENTI1.FDB`, `AGENDA.FDB`, `CONFIG.FDB`, `file.fdb` e cartella `database\immagini\…`). Tuttavia, la documentazione Studio D descrive solo l'export PDF dei riepiloghi contabili e non documenta la procedura di backup (le stringhe di `HOExtract.exe` suggeriscono solo come inferenza [I] un backup ZIP forse con password). **Condizioni sconosciute:** se esista un backup unico da menu, se includa le immagini e se i database o lo ZIP di uno studio reale abbiano password o credenziali Firebird non standard (`IMPOSTAZIONI.PASSWD`, `CONFIG.PWD`).
- **Horizon Blue attuale (Windows locale/LAN):** motore dichiarato **Firebird 2.5 o Firebird 5** (pagina download [D]). Export autonomi documentati sulla documentazione attuale: **Riepiloghi contabili e statistiche** (Excel, testo, XML, HTML), modulo export contatti CRM (formato N), generazione di un XML per ogni fattura emessa (posizione N), cartella dedicata per documenti/immagini firmati digitalmente. La procedura di backup (`File > Utilità di sistema > Manutenzione, Salvataggi e chat` → `.gbk` o copia `.gdb`) è documentata solo nel **manuale 2003 di Horizon SQL**: la sua validità attuale su Horizon Blue non è verificata (V2 non estratto, R7).
- **Stato verifica:** nessuna procedura di backup o export è stata eseguita (V1 è lettura statica dei file dimostrativi nell'installer; database dimostrativo leggibile ≠ backup dello studio ottenibile e completo).

### B. Possibilità di trasferimento

- **Studio D 4.0 — condizionata alla lettura completa con Firebird 2.5 e alla verifica su backup/archivio reale (R7):**
  - *Potenzialmente trasferibili come dati strutturati* (18 tabelle nello script DDL, 21 tabelle utente in `PAZIENTI.FDB` + tabelle di configurazione/listini/operatori in `CONFIG.FDB`, con **14 chiavi esterne dichiarate** — 13 valide nello script + 1 verso `PRESCRIZIONE` — convergenti su `ANAGRAFICA.CODICE_CLIENTE`): anagrafiche (`ANAGRAFICA`, 78 colonne), anamnesi (`ANAMNESI`, 45 colonne), cartelle/piani/preventivi (`CARTELLE`), prestazioni per dente (`CLINICA`, con `DENTE`, `TERAPIA`, `STATO`, `DATAFATTO`, `IDFATT`, `IDPAG`), movimenti contabili/fatture/TS/SDI (`CONTAB`, 83 colonne, + `DETTAGLIOFAT`), note (`NOTE`), questionari (`QUEST`/`QUEST_DETT`), prescrizioni (`PRESCRIZIONE`/`PRESCR_DETT`), listini e operatori (`CONFIG.FDB`).
  - *Come documenti storici consultabili / allegati:* immagini esterne al database in `database\immagini\<iniziale>\<abbreviazione>\*.jpg` (collegate da `IMMAGINI.EXTFILE`, percorso relativo, + `IMMAGINI_DET`) e documenti riferiti da `DOCUMENTI` (`RTF`, `SCANDOC`, `LINK`).
  - *Limiti e anomalie strutturali osservati in V1:*
    - **Agenda (`AGENDA.FDB`):** nel DDL ispezionato, le tabelle `AGENDA1..3` hanno `(DATA, ORA, APPUNT VARCHAR(40), …)` e **nessuna colonna paziente**. Gli appuntamenti risultano quindi testi liberi senza collegamento strutturato all'anagrafica (da verificare sui record reali in R7; in mancanza di una chiave, sarebbero trasferibili solo come eventi non collegati o con abbinamento euristico da confermare).
    - **Simboli clinici/odontogramma grafico (`SCLINICA`):** oltre alle prestazioni per dente in `CLINICA`, `SCLINICA` memorizza simboli grafici con coordinate (`X`, `Y`, `ANGLE`, `OPACITY`, `SCALE`, `IMMAGINE`): la resa grafica richiede la decodifica della libreria simboli di Studio D.
    - **Discrepanza DDL vs DB reale:** lo script `newGdbFile.txt` dichiara `PRESCRIZIONI`, ma `PRESCR_DETT` e il file `PAZIENTI.FDB` reale usano `PRESCRIZIONE`. Lo schema effettivo va quindi letto sempre dai metadati del database reale, non dagli script DDL.
  - *Condizioni perché funzioni:* (1) motore **Firebird 2.5** (o `gbak` 2.5) nell'ambiente di importazione, perché Firebird 3+ **non apre** file ODS 10/11; (2) conferma che i `.FDB` di uno studio reale non siano bloccati da credenziali/cifratura; (3) raccolta congiunta di tutti i file `.FDB` (inclusi eventuali `PAZIENTI1.FDB` multipli) e della cartella `database\immagini\`.
- **Horizon Blue attuale:** **non valutabile per l'archivio completo** finché non si ispeziona `HOSetup2.exe` (R7). Non è consentito estendere automaticamente lo schema di Studio D a Horizon Blue (i nomi comuni `HOExtract`/`HOSms` e il percorso `C:\applicazioni\Horizon\` sono solo indizi). I soli **Riepiloghi** (Excel/testo/XML/HTML) e gli XML fatture coprono solo contabilità e statistiche, non l'archivio clinico completo; la cartella dedicata di documenti/immagini firmati copre solo documenti storici (metadati firma N).

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Studio D 4.0 (condizionata a R7):**
  - *Lavoro iniziale:* **medio-alto.** Il formato Firebird è aperto e le relazioni in `PAZIENTI.FDB` sono relativamente ordinate e vincolate da chiavi esterne (a differenza di altri DB locali), ma restano ostacoli concreti: dipendenza dal motore legacy **Firebird 2.5** per leggere ODS 10/11 (oltre a eventuale Firebird 5 su installazioni recenti); archivio distribuito su più file `.FDB` (pazienti multipli, agenda, configurazione) + immagini su filesystem esterno con percorsi relativi; agenda priva di chiave paziente nel DDL; simboli grafici `SCLINICA` da decodificare; discrepanze DDL/DB reale; eventuale gestione del backup ZIP di `HOExtract.exe`.
  - *Manutenzione:* **media** (gestione combinata di ODS 10/11 Firebird 2.5 e possibili future/parallele installazioni Firebird 5; differenze fra release).
  - *Lavoro ricorrente per studio:* **basso-medio** una volta costruito l'importatore (condizionato alla raccolta completa di tutti i `.FDB` e della cartella immagini su LAN e all'eventuale gestione manuale degli appuntamenti a testo libero).
- **Horizon Blue attuale:** **non valutabile** prima di R7 (se condividesse base Firebird 2.5/5 e struttura affine a Studio D, la complessità iniziale sarebbe simile o superiore per via di più moduli, file magazzino/pazienti multipli e supporto congiunto Firebird 2.5 e 5).

### D. Autonomia del dentista

- **Autonomia documentata:** per Horizon SQL 2003, backup/copia autonoma da menu; per Horizon Blue attuale, solo export Riepiloghi; per Studio D, solo riepiloghi PDF.
- **Autonomia verificata operativamente:** **nessuna** (V1 è estrazione statica dell'installer; «nessuna operazione manuale» nell'ispezione automatica ≠ migrazione autonoma dello studio).
- **Autonomia plausibile dopo lo sviluppo (ancora da provare):**
  - *Studio D 4.0:* **parzialmente plausibile con tutorial + caricamento guidato**, condizionata all'esito di R7 sul backup. La complessità di Firebird 2.5 / lettura ODS 10–11 può essere interamente automatizzata sul server dell'importatore (non grava sul dentista). Il punto critico per un utente poco esperto è la **raccolta completa dei file**: se il backup interno producesse un unico archivio ZIP (con database e immagini) e password nota allo studio, il flusso «esegui backup → carica ZIP → controlla e conferma» sarebbe semplice; se invece servisse copiare/comprimere manualmente più `.FDB` + la cartella `database\immagini\` su un server LAN (con il servizio Firebird fermo per evitare file inconsistenti), è plausibile che serva assistenza tecnica o un piccolo strumento guidato di raccolta.
  - *Horizon Blue attuale:* **percorso ancora non valutabile** fino al completamento di R7.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento / leggibilità — Studio D e Horizon Blue | Eventuali password di backup ZIP (`HOExtract.exe`) o credenziali Firebird non standard; conferma dello schema/backup di Horizon Blue | Vecchio fornitore (CAES) | **Condizionata / non accertata** (la sola lettura resta attiva anche ad abbonamento scaduto; non necessaria se i file/backup sono leggibili senza chiavi CAES) |
| Raccolta file su PC/LAN — Studio D | Individuazione di tutti i file `.FDB` (inclusi più archivi pazienti), arresto pulito o uso backup coerente e inclusione della cartella `database\immagini\` | Assistenza del nuovo sistema o tecnico IT dello studio | **Condizionata** (dipende da se il backup includa tutto in un solo pacchetto, R7, e dalla configurazione LAN) |
| Controllo e riconciliazione — Studio D | Gestione degli appuntamenti in `AGENDA.FDB` privi di chiave paziente nel DDL e verifica simboli `SCLINICA` | Assistenza del nuovo sistema / studio | **Condizionata** alla presenza dell'agenda e al livello di recupero desiderato |

### F. Controlli, limiti e prove decisive

- **Controlli di completezza e correttezza:** ispezione dello schema direttamente dai file `.FDB` (non dal DDL); verifica di apertura su versione ODS corretta (Firebird 2.5 vs 5); conteggio e quadratura di `ANAGRAFICA`, `CARTELLE`, `CLINICA`, `CONTAB`, `DETTAGLIOFAT` e di eventuali file `PAZIENTI*.FDB` multipli; verifica che ogni `IMMAGINI.EXTFILE` trovi il corrispondente file fisico caricato; controllo esplicito sugli appuntamenti di `AGENDA.FDB` (segnalati come non collegati al paziente se manca una chiave); verifica a campione su 5–10 cartelle complete.
- **Limiti e perdite probabili:** in Studio D 4.0, legame agenda ↔ paziente assente nel DDL; simboli grafici `SCLINICA` dipendenti dal rendering proprietario; in Horizon Blue, i soli Riepiloghi non coprono la cartella clinica.
- **Prova decisiva che può cambiare la valutazione (R7):** (1) aprire i `.FDB` di Studio D con **Firebird 2.5** in VM isolata, popolare il caso fittizio 6.1 ed eseguire un backup reale (verificando formato ZIP, eventuale password di `HOExtract.exe`, inclusione della cartella `immagini` e struttura reale di `AGENDA.FDB`); (2) estrarre `HOSetup2.exe` (Inno Setup 6.7) in VM isolata per confrontare struttura, file e backup di **Horizon Blue** con Studio D.
