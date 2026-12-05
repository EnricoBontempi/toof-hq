# Horizon Blue e Studio D (Caes Software) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Horizon Blue (storicamente «Horizon SQL»), Studio D — entrambi Windows locale/LAN · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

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
