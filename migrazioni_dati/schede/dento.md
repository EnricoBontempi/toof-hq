# Dento (progetto di Germano Usoni) — scheda di esportazione (Passo 2)

**Blocco:** B · **Varianti:** runtime FileMaker monoutente (Mac e Windows); multiutenza in LAN con FileMaker Pro / FileMaker Server · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dall'autore (sito, blog, forum), non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Titolare | Germano Usoni (autore, odontoiatra); sviluppo con programmatori FileMaker esterni [D] |
| Prodotto | Dento (storicamente Dent-One); ultima versione in download: **6.9.8** per Mac e Windows (runtime) [D] |
| Piattaforma | FileMaker; «La versione di FileMaker con cui è fatto Dento è la 17» (risposta dell'autore, 11/09/2025) [D]; file `.fmp12` |
| Licenza | «Condizioni generali di contratto di licenza d'uso del software DentO»: concessione **gratuita** (§3.1), consegna tramite link dopo registrazione (§3.2), **nessun servizio di manutenzione o personalizzazione** (§3.4) [D] |
| Assistenza | Forum/blog pubblico e consulenti/programmatori terzi indicati sul sito, a pagamento [D] |

## 2. Prerequisiti
- Accesso alla cartella di Dento sul computer (o sul server FileMaker in multiutenza) [D].
- Password «dati studio»: generata all'attivazione e inviata nella mail di attivazione; «Dopo la prima modifica dati la password cambia» [D]. Non è documentato se serva anche per esportare [N].
- Per leggere i file esportati fuori da Dento serve un'applicazione FileMaker; il runtime gratuito non offre il comando «recupera» né l'accesso alla struttura [D/I] (l'autore: il comando «recupera» c'è «solo se si ha una licenza di FileMakerPro»).

## 3. Procedura autonoma
**Esportazione dati (per passaggio di versione), documentata nel forum dall'autore:**
1. In Dento: `Impostazioni > Dati studio > Esporta dati` (citata anche come `Impostazioni->Dati studio->Esportazione dati`) [D].
2. Il programma crea «diversi file temporanei che contengono i dati», chiamati «temp (più un numero identificativo).fmp12», nella cartella **Documenti** del computer [D]. Numero riportato: «mi pare 29» (2015); un utente ne trova 34 (2016) [D].
3. Al termine il programma si chiude da solo [D].
4. All'apertura di un Dento nuovo, il programma chiede se importare i vecchi dati [D].

Problemi documentati:
- Errore «L'account e la password inseriti non possono essere utilizzati per accedere a questo file»: per l'autore va ignorato e l'export ripetuto [D].
- Il «MANUALE STUDIO» personalizzato non viene esportato (segnalazione utente, 2017) [D].
- Dalle versioni 1.0/2.0 la migrazione richiede interventi manuali (struttura del tariffario cambiata) [D].
- Esportazione da Mac a Windows: «questi file si possono copiare da Mac a Windows per reimportarli. Problema: 1) non l'ho mai fatto» [D].

**Backup:** nessuna funzione dedicata è documentata. Gli utenti copiano a mano l'intera cartella Dento su chiavetta o disco; con FileMaker Server si possono programmare backup automatici [D].

**Altri export:**
- Fatture elettroniche: dall'elenco fatture, pallino grigio → «Genera XML» crea sul desktop la cartella «XML Fatture», con sottocartelle per data (Dento 6.9.x, 2018) [D].
- Fatture per il Sistema TS: export in `.txt` (per XDent), `.csv` (per AlfaDocs) e `.xlsx` (Excel) (Dento 6.9.1, 2019) [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Archivio complessivo (anagrafiche, piani di lavoro, fatture, prima nota, agenda…) | File `temp*.fmp12` (circa 29–34) prodotti da «Esporta dati» [D]. Contenuto tabella per tabella e categorie escluse [N], tranne il manuale studio personalizzato (escluso) [D] |
| Fatture | XML FatturaPA [D]; tracciati TS in txt/csv/xlsx [D] |
| Immagini, documenti, consensi | [N] (se sono contenitori nei file FileMaker o file esterni) |

**Leggibilità da terzi:** i `.fmp12` sono file FileMaker. Si leggono con FileMaker Pro, se l'account e la password lo consentono. Il messaggio di errore su «account e password» fa pensare che i file siano protetti [I]. L'esportazione è pensata per essere reimportata **in Dento**, non per un altro programma [D].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** non c'è un fornitore commerciale: la licenza esclude manutenzione e personalizzazioni (§3.4) [D]. C'è un forum pubblico con risposte dell'autore [D].
- **(b) Estrazione:** l'autore indica un programmatore disponibile per i trasferimenti di dati «per chi lo richiede» (2012) e check-up dei dati durante i corsi (2019) [D]. Contatti sul sito; tariffe [N].
- **(c) Necessità:** la funzione `Esporta dati` è eseguita dall'utente [D, forum]. Per **leggere** i file `.fmp12` fuori da Dento servono FileMaker e, forse, credenziali. Se queste siano ottenibili senza l'autore o un programmatore **non è accertato** [N].

## 6. Costi e tempi
- Programma: gratuito [D].
- Intervento di un programmatore: non noto. L'autore scrive solo che il corso costa «molto meno di quello che paghereste per un intervento dei programmatori» (2019) [D].
- Durata di esportazione e importazione: [N] (l'autore invita solo ad «aspettare» durante l'importazione).

## 7. Condizioni pratiche
- Licenza §8.3: vieta di registrare o esportare «dell'accesso e di tutte le azioni conseguenti l'accesso stesso» (clausola di riservatezza sull'accesso al software). Non riguarda i dati clinici dello studio [I]. Licenza §4.4: consentita una copia di backup del software [D].
- Licenza §11.6: il licenziatario è l'unico responsabile dei dati [D].
- La licenza non parla di esportazione dei dati né di formati [D].
- Programma ancora scaricabile e forum attivo nel 2025 [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Licenza d'uso (PDF, letta integralmente; contiene dati personali dell'autore non riportati qui) — https://dento.it/wp-content/uploads/2018/11/licenza.pdf
- Assistenza Dento (forum: procedura di esportazione, file temp*.fmp12, errori) — https://dento.it/assistenza-dento/
- Download (versione 6.9.8, runtime, registrazione obbligatoria) — https://dento.it/download-dento/
- Backup (discussione, 2013) — https://dento.it/backup/
- Modifica dati studio (password) — https://dento.it/modifica-dati-studio/
- Trasferimento dati da vecchie versioni (2012) — https://dento.it/trasferimento-dati-da-vecchie-versioni/
- Esportazione dati da Dento 1.0 a 2.1 (2010) — https://dento.it/esportazione-dati-da-dento-1-0-a-2-1/
- File XML fatture (2018) — https://dento.it/creazione-del-file-xml-da-elenco-fatture-dento-6-9/
- Export TS (2019) — https://dento.it/esportazione-al-formato-ts-con-alfadocs/
- Check-up dati ai corsi (2019) — https://dento.it/unoccasione-da-non-perdere-per-i-vostri-dati/
- Sitemap (588 URL; ricerca per parole chiave su esportazione, backup, XML, import) — https://dento.it/wp-sitemap.xml

**Verifiche necessarie:**
1. Su un'installazione con dati fittizi: eseguire `Esporta dati` ed elencare i `temp*.fmp12` (tabelle, campi, eventuale password). Verificare se FileMaker Pro li apre e li esporta in CSV/XLSX.
2. Dove sono salvate immagini e documenti del paziente (contenitori interni o file esterni).
3. Domanda all'autore o al programmatore di riferimento: «È possibile ottenere un'esportazione in formato aperto (CSV/XLSX) di tutte le tabelle, e con quali credenziali FileMaker?».

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Dento 4.x–6.9.8 (FileMaker), Mac e Windows, Italia · **Nessuna prova svolta.** Fonti: forum e articoli del sito dell'autore. Nelle pagine del forum compaiono indirizzi e-mail, password e credenziali predefinite: **non sono riportate qui**.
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

| Percorso | Natura | File | Evidenza (data) |
|---|---|---|---|
| Cartella del programma | Applicazione e dati insieme: è la «copia» che gli utenti salvano come backup | Più file FileMaker con estensione **`.usr`**. Citati: `dnt.usr` (file da aprire con FileMaker Pro, 2016–2017), `int.usr` (da trascinare su FileMaker Pro per l'inizializzazione, articolo Dento 6.0), `Hlp.USR` e `Mnl.USR` (in un registro di recupero FileMaker del 2013). Elenco completo non pubblicato | Forum e articoli 2013–2017 |
| `Impostazioni > Dati studio > Esporta dati` | Export **per la reimportazione in Dento** | 29–34 file `temp<numero>.fmp12` nella cartella Documenti (`.fp7` da Dento 5 / FileMaker 11). Il passaggio da `.fp7` a `.fmp12` richiede una conversione con FileMaker Pro, spiegata nell'articolo Dento 6.0.0 e sconsigliata ai non esperti | Forum 2015–2022 |
| «invio 730» → «Esporta in formato Excel» | Tracciato fiscale di scambio | File Excel sulla scrivania «con tutti i riferimenti corretti» (colonne non elencate). Le alternative «invia con XDent» e «invia con Alfa Docs» richiedono moduli a parte (`.txt` e `.csv` secondo il passo 2) | Forum 2019 |
| Riga fattura → genera XML | Documento fiscale | **XML FatturaPA**, un file per fattura, in «XML Fatture» sul desktop con sottocartelle per data (dalla 6.9.x / 6.9.3). Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Articolo 2018, forum 2019 |
| Elenco fatture | Elenco | Un utente riesce a esportare «l'elenco completo (ad esempio tutte le fatture del 2019), ma privo di informazioni fondamentali come anagrafica». Formato non indicato | Forum 2019 |
| Stampa | Documenti | Fatture e preventivi si stampano; il PDF non è generato dal programma. Un utente salva in OXPS e converte; l'autore: «Il gestionale comunque li memorizza» | Forum 2024 |

**Assenze dichiarate dall'autore:**
- Lista pazienti in Excel: il comando FileMaker «esporta record» è «perennemente disattivo». L'autore spiega che servirebbe «un pulsante ad hoc» oppure dare all'utente i permessi di amministratore, «e non lo farò di certo» (forum 2015).
- Fatture in CSV: «Non sono estraibili al momento se non per stampa» (gennaio 2016); era «previsto in futuro» un export in Excel. Il successivo export Excel per il 730 (2019) copre la parte fiscale. Non è documentato se esista oggi un export generico.

**Leggibilità fuori da Dento:** i file `.fmp12`/`.usr` si aprono con FileMaker Pro, che chiede un account dell'applicazione. L'esistenza di un file non garantisce che lo studio possa leggerne le tabelle: account e privilegi decidono se l'export FileMaker (CSV, Excel, XML) è disponibile. Secondo l'autore, i privilegi di amministratore non vengono concessi all'utente (forum 2015). Il forum cita credenziali predefinite, non riportate qui: se diano accesso completo, e su quali versioni, **non è accertato**. È un punto da chiarire con un campione, senza usare archivi reali.

### P3.2 Struttura interna documentata

Nessuna. Non sono pubblicati tabelle, campi o relazioni dei file FileMaker, né il contenuto dei singoli `temp*.fmp12`. Non esistono colonne documentate dell'Excel per il 730.

### P3.3 Contenuto per categoria

Riferimento: il pacchetto `Esporta dati`, l'unico che dovrebbe contenere l'archivio. Serve a **reimportare** l'archivio in una nuova versione di Dento: le categorie che il forum o il passo 2 dicono trasferite con questo percorso sono **D**; le altre sono **Dg**, perché valgono solo per lo scopo generale del percorso. Gli altri percorsi sono indicati a parte.

| Categoria | `Esporta dati` | Altri percorsi | Evidenza |
|---|---|---|---|
| Anagrafiche | **D** | Lista pazienti in Excel **E** nella copia distribuita (2015) | Il forum le cita fra i dati da trasferire |
| Agenda | **Dg** | — | Nessuna fonte la nomina fra i dati trasferiti |
| Anamnesi, diario, odontogramma | **D** per scheda dentale e ortodontica e piani di lavoro; anamnesi e diario **Dg** | — | Migrano tra versioni (passo 2); struttura non documentata |
| Prestazioni, listini, piani, preventivi | **D** (tariffario, piani di lavoro) | — | Dalle versioni 1.0/2.0 la struttura del tariffario è cambiata |
| Fatture, pagamenti, scadenze | **Dg** | XML FatturaPA, un file per fattura in una cartella sul desktop: **S-std**, file per lo studio **D**. Excel per il 730: **D** (colonne N). Elenco fatture senza anagrafica (forum 2019): **D** parziale | Prima nota citata; scadenze non accertate |
| Immagini | **N** (inferenza: interne ai file) | — | Vedi P3.4. Due sezioni nel programma, «rx e immagini» del paziente e immagini della scheda dentale: **N·app** per l'export |
| Consensi e allegati | **N** | — | Documenti esterni importati nella scheda (2014): **N·app**. Firme non documentate |

Esclusione nota: il «MANUALE STUDIO» personalizzato non viene esportato (segnalazione utente, 2017; passo 2) → **E** per quella parte.

**Quattro livelli, tenuti distinti:**
1. **Contenuto interno:** quello delle categorie sopra, nel programma.
2. **Ottenimento:** `Esporta dati` è un comando documentato che produce i file `temp*.fmp12` [D, forum].
3. **Contenuto dei file:** dichiarato solo per le categorie **D**. Tabelle e campi non pubblicati.
4. **Lettura fuori da Dento:** serve FileMaker Pro con un account e privilegi adeguati. Secondo l'autore i privilegi di amministratore non sono concessi (2015); il resto **non è accertato**.

### P3.4 Collegamenti fra dati

Non documentati. Indizi sulle immagini, **inferenze da verificare**:
- l'immagine si inserisce «nel campo» trascinandola, ossia in un campo FileMaker;
- su Windows, aprire la miniatura produce l'errore «non può essere creato su questo disco», tipico della scrittura su disco di un file temporaneo;
- le immagini restano visibili nella scheda in cui sono state inserite.

Tutto fa pensare che immagini e documenti siano **memorizzati dentro i file FileMaker** (campi contenitore) e non come riferimenti a file esterni [I]. Non è noto se FileMaker li conservi incorporati o come archiviazione esterna gestita, né se `Esporta dati` li trasferisca [N].

Codifiche dei denti, identificativi dei pazienti e legami fra fatture e piani di lavoro: [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Su un'installazione di prova con dati fittizi (passo 4): eseguire `Esporta dati`, elencare i `temp*.fmp12` e, con FileMaker Pro, vedere tabelle, campi, relazioni e privilegi disponibili. Aprire anche i file `.usr` della cartella.
2. Verificare se immagini e documenti finiscono nei `temp*.fmp12`, come campi contenitore incorporati o archiviati esternamente.
3. Colonne dell'Excel «invio 730» e dell'elenco fatture.

**Per dimostrare un limite effettivo:**
- Il limite più concreto riguarda l'**accesso**, non il formato. Dalle fonti risulta che lo studio non ha privilegi di amministratore e che «esporta record» è disattivato nella copia distribuita. Per provarlo serve la verifica 1 con l'account dello studio. Per superarlo serve una risposta dell'autore o del programmatore di riferimento: possono fornire un export in formato aperto, e con quali credenziali?
- Nessuna categoria clinica è esplicitamente esclusa dal pacchetto `Esporta dati`. Fa eccezione il manuale studio personalizzato.

**Fonti del passo 3 (forum di dento.it, lette il 2026-12-05):** topic `documenti-generati-dal-sistema-in-pdf`, `esportare-dati`, `esportare-dati-dalla-v4-0-alla-v6-0`, `esportazione-fatture`, `esportazione-importazione-cartelle-pz`, `estrarre-file-fatture-e-convertire-in-csv`, `foto-paziente`, `immagini-status`, `importazione-documenti-esterni-in-dento`, `inserimento-rx`, `problema-esportazione-dati-dento`, `problema-inserimento-immagini` (prefisso `https://dento.it/topic/`, dalla sitemap); https://dento.it/dento-6-0-0/; https://dento.it/backup/; https://dento.it/assistenza-dento/; https://dento.it/trasferimento-dati-da-vecchie-versioni/.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R14). Le evidenze dei passi 2 e 3 restano valide.

- Il 2026-12-05 la pagina `dento.it/download-dento/` mostra il runtime 6.9.8 per Mac (130,9 MiB) e Windows (138,6 MiB). Per scaricarlo bisogna **essere iscritti al blog, fare login** e accettare le condizioni di utilizzo. Iscrizione e accettazione non sono state fatte, perché equivalgono a creare un account e accettare condizioni per nostro conto.
- **Serve:** una decisione interna sull'iscrizione. Poi, in una macchina virtuale isolata: `Esporta dati` sul caso fittizio comune, i file `temp*.fmp12` prodotti e FileMaker con privilegi sufficienti per aprirli. Va chiesto all'autore quali privilegi servono. **Sospeso:** contenuto dei file esportati e loro leggibilità fuori da Dento (livelli 3 e 4 del passo 3).
