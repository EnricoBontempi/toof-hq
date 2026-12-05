# ConfiDent (Media Lab S.p.A.) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Desktop *Basic*, *Pro*, *Full* (Windows) · Cloud *ConfiDent X* (= «ConfiDent Cloud») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Media Lab S.p.A., sede legale Milano, sede operativa Follo (SP), P.IVA 01228050116 |
| Edizioni | FAQ: «quattro: tre installabili localmente sui PC e una in versione Cloud» [D]. La pagina `confident/` chiama la versione cloud **«Confident X Cloud»** e scrive «PRO e FULL versione desktop e **Confident X per la versione in Cloud**» → **ConfiDent X e ConfiDent Cloud sono la stessa edizione** [D] (chiarisce la lacuna del censimento) |
| Requisiti desktop | Full: Windows 7 o successivo (consigliato 10), 2 GB RAM [D] |
| Licenza | Basic/Pro/Full una tantum (Full €1950); Cloud a canone mensile [D] |
| Fonti | `mlsw.com` **ora leggibile via browser** (2026-12-05) |

## 2. Prerequisiti
- Supporto e aggiornamenti per Basic/Pro/Full solo con **contratto di assistenza annuale** (livelli BASE: chat in-app, e-mail, aggiornamenti; UNIVERSAL: anche telefono illimitato e connessione remota); nel Cloud l'assistenza è inclusa nel canone [D].

## 3. Procedura autonoma
**Nessuna procedura di esportazione o di backup dell'archivio è pubblicamente documentata.**
Elementi documentati:
- FAQ GDPR: «database criptato»; «Per il paziente… diritto alla portabilità dei dati» [D] — riguarda il singolo interessato, senza formato né procedura.
- Fatture elettroniche XML generate dal gestionale (servizio MiaFatturaElettronica per invio/conservazione) [D].
- «Statistiche» (Full): su pazienti, fatturato, prestazioni, incassi e acquisti [D]; export [N].
- Funzione «Storicizzazione dei dati» nell'elenco funzioni [D]; significato [N].

## 4. Risultato ottenuto
[N] per tutte le categorie salvo fatture XML [D]. Desktop: il database è dichiarato **cifrato** → la copia dei file del database da parte dello studio non garantirebbe dati leggibili [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** per Basic/Pro/Full solo con contratto di assistenza annuale; canali: pagina contatti `mlsw.com/confident/contatti/`, chat in-app, e-mail supporto; `info@mlsw.com`, +39 0187 517775 (da censimento, snippet) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione pubblica su export o backup e il contratto Cloud. Il database è dichiarato cifrato [D], ma non è noto se lo studio possa ottenerne da sé una copia o un export leggibile [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Cloud: dati su server cifrati UE, una copia in Francia e una in Germania [D]. Contratto SaaS, DPA e clausole di uscita non pubblici [N].
- «Il titolare dei dati è sempre e comunque il Proprietario della Licenza in tutte le versioni» [D] (dichiarazione di principio, non procedura).

## 8. Evidenze e lacune
**Fonti (browser, 2026-12-05):**
- https://mlsw.com/confident/faq/
- https://mlsw.com/confident/ (edizioni, prezzi, «Confident X Cloud»)
- https://mlsw.com/confident/confident-cloud/
- https://mlsw.com/confident/confident-full/ (requisiti, statistiche)
- https://mlsw.com/confident/miafatturaelettronica/
- https://mlsw.com/page-sitemap.xml (nessuna pagina manuale/condizioni)
- Ricerca web «ConfiDent backup/esportare»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Media Lab, distinta per desktop e ConfiDent X: «Come può lo studio esportare l'archivio completo (anagrafiche, agenda, scheda dentale, schede parodontale/ortodontica/gnatologica, piani/preventivi, fatture, pagamenti, immagini, documenti)? Il database cifrato può essere consegnato decifrato o in tracciati aperti? Con quali costi e tempi? Cosa prevede il contratto Cloud alla cessazione?».
2. Prova sulla demo desktop di 30 giorni (download pubblico) con dati fittizi: menu di stampa/esportazione, file del database.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** ConfiDent Basic/Pro/Full (desktop) e ConfiDent X (cloud), Italia · **Nessuna prova svolta.**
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

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| Fatture elettroniche (MiaFatturaElettronica) | Documenti fiscali | FatturaPA [D], struttura **S-std** (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); download dei file per lo studio e campi valorizzati [N] | Pagina servizio (passo 2) |
| Database desktop | Archiviazione interna, **non** un percorso di estrazione documentato | Dichiarato **cifrato** [D]; motore, file e chiavi [N]. Possibilità per lo studio di ottenerne una copia, contenuto e leggibilità fuori da ConfiDent [N] | FAQ GDPR (passo 2) |
| «Statistiche» (Full), «Storicizzazione dei dati» | — | Export e formato [N] | Elenco funzioni (passo 2) |
| ConfiDent X (cloud) | — | Nessun percorso di estrazione documentato [N]; dati «su Server criptati all'interno dell'Unione Europea… una copia in Francia e una in Germania» [D] | FAQ (riletta dopo la consegna) |
| Conversione database (modulo M-DTBS) | Servizio del fornitore **in entrata** | Lettera con cui lo studio autorizza Media Lab a visionare il database «di un precedente gestionale» per convertirlo nel database di ConfiDent [D]. Non è un percorso di uscita da ConfiDent | `mlsw.com/documenti/` (letto dopo la consegna) |

### P3.2 Struttura interna documentata

Nessuna.

### P3.3 Contenuto per categoria

Tutte le categorie: **N**, per entrambe le edizioni. Il programma gestisce anagrafiche, ciclo di cura, schede dentale, parodontale, ortodontica e gnatologica, contabilità e immagini (**N·app**), ma nessun percorso di uscita documentato li contiene. Fatture: **S-std** solo come FatturaPA (dati del cliente e righe), non come registro completo di fatture e incassi, e con download per lo studio non documentato.

### P3.4 Collegamenti fra dati

Non documentati. La cifratura dichiarata del database desktop implica che una copia dei file, anche ottenuta, non garantirebbe dati leggibili senza chiavi o strumenti del fornitore [I].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Demo desktop di 30 giorni (download pubblico) con dati fittizi: menu di stampa/esportazione, file prodotti, file del database e loro cifratura.
2. Risposta scritta di Media Lab: export decifrato o tracciati aperti, separatamente per desktop e ConfiDent X.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie; servono gli elementi 1–2.

**Aggiornamento dopo la consegna (2026-12-05):** dopo l'aggiunta di `mlsw.com` all'ambiente sono state lette la FAQ, le pagine delle quattro edizioni e la pagina dei moduli scaricabili, con i PDF.
- La FAQ conferma il «database criptato» e dichiara, fra le misure GDPR, il «diritto alla portabilità dei dati» per il paziente [D], senza formato né procedura.
- Il modulo di disdetta dell'assistenza (M-DSA) dice che dopo la disdetta non si ricevono aggiornamenti né supporto, e che Media Lab fornisce i codici di accesso alla licenza «solo in caso di smarrimento o sostituzione del PC» [D]. Inferenza [I]: con la licenza perpetua il programma e il database restano sul PC dello studio anche senza assistenza; resta non documentato come se ne estraggano i dati.
- La conversione del database (M-DTBS) è un servizio **in entrata** verso ConfiDent (vedi [03_formati](../03_formati.md) §3, punto 5: specifiche di import scambiate per export).

I codici N restano.

**Fonti del passo 3:** https://mlsw.com/en/faq/, https://mlsw.com/confident/confident-basic/ (e `-pro/`, `-full/`, `-cloud/`), https://mlsw.com/documenti/ con i moduli `M-DTBS_Lettera_Visione-database.pdf`, `M-DSA_Disdetta_Servizio_Assistenza.pdf`, `M-TLUS_Rev3_Trasferimento_Licenza_d_uso_software.pdf` (letti il 2026-12-05 dopo la consegna); fonti del passo 2; ricerca web del 2026-12-05 su backup e formati di ConfiDent (nessuna fonte pertinente).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **svolta** per l'installer desktop **ConfiDent Full 9** (file ispezionato, nessun export) · **non eseguibile** per ConfiDent Cloud · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (V3, R6). Le evidenze dei passi 2 e 3 restano valide. Questa sezione aggiorna il punto «file del database e loro cifratura».

**Fonte.** Pagina `mlsw.com/confident/download-confident-link/`, menu «Scegli la versione»: Basic, Pro e Full sono link pubblici a Google Drive; Cloud punta a `demo.mlsw.com`. Scaricata la **Full** (`CONFIDENT-FULL-9.EXE`, 115 MB, sha256 `039320cf…e18c`) il 2026-12-05.

**Procedura.** L'installer è di tipo **Wise**. Non è stato eseguito: lo script [`wise_extract.py`](../verifiche/scripts/wise_extract.py) ne ha estratto 1.244 file con CRC verificato. I database sono stati letti con `mdbtools`. [Output](../verifiche/output/confident_full9_mdb.txt): solo struttura e conteggi.

**Osservato** (archivio **dimostrativo** del fornitore, versione 9; non è il backup di uno studio):

| Aspetto | Osservazione |
|---|---|
| Formato | Database **Microsoft Access (Jet 4 e Jet 3)**, leggibili con uno strumento libero **senza fornire password**. Se usino una password o la cifratura Jet non è stato determinato |
| File | `Dati\ConfiDENT.mdb` (principale: 161 tabelle, 89 con righe), `EVENTS.mdb`, `STORICO\ConfiDENT.mdb`; `Immagini\IMMAGINI.MDB` e varianti (DB separato per le immagini); `Dati\SKDENT\<data><codice paziente>.MDR` (odontogrammi disegnati, formato non riconosciuto); `Dati\DOCPAZIENTI\`; `Dati\xml\INVIATE\` ed `ELIMINATE\` (fatture elettroniche); `xml\schema.xsd` = XSD FatturaPA 1.2 |
| Tabelle principali | `PAZIENTI` (121 colonne), `AGENDA`, `DIARIO`, `ANAMNESI`, `PARODONT`, `SKEDA`, `TESTPREV`/`RIGPREV` (preventivi), `FATTURE`, `FATT_ELE`, `SPESETS` (spese TS, con `Inviato`, `DtInvio`), `PAGAME`, `MOVCONT`, `DOC_PAZ`, `NewSKDent` |
| Collegamento al paziente | **Nessun vincolo dichiarato.** Funziona per convenzione verso `PAZIENTI.Codice`, con colonne dai nomi diversi: `Cod_Paz`, `CodPaz`, `Cod_Cli`, `CodPazFor` (paziente **o fornitore**), `Cod_PazF`. L'agenda ha anche il nome copiato (`NomePaz`). Il dente compare in diario, preventivo, scheda e immagini |
| File collegati | Immagini: codice in `Immagini.Immagine` (codice paziente + progressivo), senza percorso. Odontogramma: nome file = data + codice paziente. Fattura elettronica: nome del file XML in `FATT_ELE.Progr` |
| Funzioni presenti nell'interfaccia (**N·app**) | Dal file di layout delle maschere: `UtilityBackup`, export pazienti in **vCard**, **export immagini** con scelta della cartella, export TS, generazione e invio XML, **13 export contabili** (COGE, Zucchetti, IPSOA, Profis, …), import pazienti. **Nessuna eseguita**: i file prodotti non sono stati visti |
| Dati sensibili tecnici | `PAZIENTI` contiene le credenziali dell'app paziente (`Pwd_MIODENTISTA`): un'estrazione dovrebbe escluderle |

**Conclusioni consentite.** Per la versione desktop 9, i dati dell'archivio dimostrativo stanno in file Access leggibili fuori dal programma. Le relazioni vanno però **ricostruite dai nomi delle colonne**, e immagini e odontogrammi stanno in file e database separati.

**Conclusioni non consentite:**
- che il backup di uno studio contenga gli stessi file;
- che sia senza password;
- che valga per Basic, Pro, ConfiDent X o Cloud;
- che le funzioni di export producano file completi.

**Residuo (R6):**
- installare la demo in una **macchina virtuale isolata**, inserire il caso fittizio comune, eseguire Backup, vCard ed export immagini e confrontarne i file con i `.mdb`;
- decodificare il formato `.MDR`;
- per Cloud: `demo.mlsw.com` presenta un certificato autofirmato in HTTPS e il suo nome non si risolve in HTTP. Va chiesto a Media Lab un accesso valido.
