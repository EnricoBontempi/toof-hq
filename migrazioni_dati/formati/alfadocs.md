# AlfaDocs — dettaglio dei formati (Passo 3)

Scheda di riferimento: [`../schede/alfadocs.md`](../schede/alfadocs.md), sezione «Passo 3 — Formati e contenuti».
**Consultazione:** 2026-12-05. **Ambito:** AlfaDocs Cloud, Italia. Nessuna prova svolta: tutto ciò che segue è documentazione del fornitore o materiale pubblico.

Codici di contenuto (legenda rivista il 2026-12-05, vedi [`03_formati.md` §2](../03_formati.md#2-metodo)); ogni codice vale per il percorso indicato:
- **S-p**: campi documentati dal prodotto per quel percorso (qui: API e CSV fatture).
- **S-std**: standard pubblico (qui: FatturaPA), che non dice quali campi il prodotto valorizzi.
- **C**: campione pubblico, con fonte e data.
- **D**: dichiarata inclusa in quel percorso.
- **E**: esplicitamente esclusa.
- **N**: non accertata.

---

## 1. Backup ZIP con `data.xml` (guida «Scaricare un backup da AlfaDocs»)

**Fonte:** https://tutorial.alfadocs.com/scaricare-un-backup-da-alfadocs, testo letto integralmente e 7 immagini scaricate e osservate. Due immagini sono **campioni pubblici del pacchetto** pubblicati dal fornitore:
- Immagine `image-png-Aug-28-2024-07-24-07-0745-AM.png`: `data.xml` aperto nel Blocco note di Windows. La didascalia della guida dice «esempio di come si vede il file di backup con tutti i dati».
- Immagini `image-png-Jul-11-2024-02-40-40-4192-PM.png` e `…02-41-29-4807-PM.png`: elenco del contenuto dello ZIP in WinRAR, con date dei file al 29/09/2023.
- Immagine `Screenshot 2026-11-09 alle 11-07-37`: pagina «Backup — Lista dei backup».

### 1.1 Pacchetto osservato (campione del 29/09/2023) [C]

| Elemento | Osservazione |
|---|---|
| Nome del file | `alfadocs_51049_2023-09-29-15-48-33.zip`. Prefisso fisso, un numero, data e ora di creazione. Che cosa identifichi il numero (studio, archivio, backup) non è documentato [N] |
| Struttura | **Piatta**: nessuna sottocartella. 21 voci, 1.779.427 byte non compressi |
| Voci | `data.zip` (37.539 byte), `data.xml` (552.317 byte), `file_document_0` … `file_document_6`, `file_signed_document_7` … `file_signed_document_18` |
| Numerazione degli allegati | **Un'unica sequenza** condivisa da documenti e documenti firmati (0–6 i primi, 7–18 i secondi) |
| Estensioni | Gli allegati **non hanno estensione** (WinRAR li classifica come «File»). Il tipo reale (PDF, JPEG, DICOM…) non è indicato [N] |
| Cifratura | Tutte le voci sono marcate come cifrate in WinRAR (asterisco) e la password è chiesta per ogni voce estratta: cifratura per voce di uno ZIP standard. Algoritmo (ZipCrypto o AES) non indicato [N]. Strumenti indicati dalla guida: WinRAR, WinZip, 7-Zip |
| `data.zip` interno | **Non menzionato nel testo della guida.** Contenuto non accertato [N]. Non lo si assume una copia di `data.xml` |

Il campione è del settembre 2023: la struttura attuale va riscontrata su un backup recente (passo 4).

### 1.2 Struttura interna di `data.xml` visibile nel campione [C]

Lo screenshot mostra solo una porzione del file, con elementi ripetuti di questo tipo (trascrizione letterale di un elemento visibile):

```xml
<care_category>
  <id>561909</id>
  <name>Conservativa</name>
  <deleted>0</deleted>
  <reference>care_category_561909</reference>
</care_category>
```

Altri valori visibili di `<name>`: `Perni` (con `<deleted>1</deleted>`), `Protesi`, `Ortodonzia`, `Gnatologia`.

Cosa se ne ricava, e soltanto questo:
- I nomi degli elementi sono **in inglese, minuscoli con trattino basso** (`care_category`), diversi dalle 23 voci italiane elencate dalla guida. La corrispondenza `care_category` ↔ «Categorie prestazioni» è un'**inferenza** fondata sui valori.
- Ogni record visibile ha `id` numerico, `deleted` 0/1 (i record cancellati logicamente **sono presenti** nel file) e un campo `reference` composto da nome dell'elemento e `id`.
- **Non visibili [N]:** dichiarazione XML e codifica, elemento radice, elementi contenitore delle sezioni, nomi degli elementi delle altre 22 sezioni, campi di pazienti, appuntamenti, piani, fatture, il modo in cui un record riferisce un altro record (se tramite `reference`, tramite un campo `…_id` o altro), il modo in cui `data.xml` riferisce i file `file_document_N`.

### 1.3 Sezioni dichiarate e loro natura

La guida elenca 23 sezioni contenute in `data.xml` [D]: Anamnesi, Appuntamenti, Attività, Banche e casse, Categorie prestazioni, Colori, Documenti, Fatture, Fonte pazienti, Imprese, Listini prezzi, Magazzino, Note, Operatori, Pagamenti, Pazienti, Piani di trattamento, Poltrone, Prescrizioni, Prestazioni, Scadenze, Stato parodontale, Tipi di pagamento. Solo «Categorie prestazioni» è osservabile (§1.2). Per le altre 22 i campi sono **non noti**: l'elenco dice che la sezione esiste, non come è fatta.

**Odontogramma / stato dei denti:** nessuna sezione con questo nome. Se denti e superfici compaiano come campi dentro «Prestazioni» o «Piani di trattamento» non è accertato [N]. Non si ricostruiscono tag.

### 1.4 Altre osservazioni sul servizio di backup [C]

- La pagina «Lista dei backup» mostra ID (`#6379`), data, stato («Finito») e il pulsante «Scarica backup», con l'avviso **«I backup verranno eliminati dopo 30 giorni»** (screenshot del 09/11/2026). Il backup è quindi generato in modo asincrono e il file resta scaricabile per un tempo limitato.

---

## 2. API REST — specifica «AlfaDocs API» 1.1.1

**Fonte:** https://app.alfadocs.com/api.html (pagina Redoc). La specifica OpenAPI è **incorporata nella pagina** (oggetto `__redoc_state`), non pubblicata come file separato. Estratta e letta integralmente il 2026-12-05.

### 2.1 Caratteristiche generali [S-p]

| Voce | Valore nella specifica |
|---|---|
| Formato | OpenAPI **3.0.0**; titolo «AlfaDocs API», versione **1.1.1** |
| Server | `https://app.alfadocs.com`; percorsi `/api/v1/practices/{practiceId}/archives/{archiveId}/…` |
| Autenticazione | `X-Api-Key` (chiave legata a un archivio, creata in `Impostazioni -> Studio -> Chiavi`) oppure OAuth2 *authorization code* con scope per entità (es. `patient:list`, `bill:list`, `document:view`) |
| Limiti | «rate limit of 10 requests per second»; il fornitore si riserva limiti e costi futuri |
| Risposte | JSON. Elenchi nella forma `{status, count, data[]}`; solo l'elenco pazienti è paginato |
| Paginazione | `GET …/patients`: parametri `offset`, `limit`; risposta `PaginatedListResponse` con `links`, `total`, `offset`, `limit`, `results` |
| Finestre temporali | `GET …/bills` e `GET …/transactions`: «limited to the last 31 calendar days… maximum time range of 31 days». Lo storico completo richiede richieste per finestre successive di 31 giorni |
| Date | Esempi `2020-01-01 00:00:00` (date-time senza fuso orario) e `2020-01-01` (date); il parametro degli appuntamenti dichiara il formato `Y-m-d` |
| Importi | Piani e voci di piano con importi **interi** (esempio `price: 6000`); fatture, scadenze e transazioni con importi **decimali** (esempio `12.23`). L'unità degli interi (euro o centesimi) **non è dichiarata** [N] |

### 2.2 Endpoint di lettura ed entità esposte [S-p]

| Entità | Endpoint GET | Campi principali (nomi esatti) | Riferimenti ad altre entità |
|---|---|---|---|
| Paziente | `…/patients`, `…/patients/{patientId}` | `id`, `firstName`, `lastName`, `email`, `emailEnabled`, `emailValid`, `phoneNumbers[]`, `marketingCommunicationConsent`, `gender` (`m`/`f`), `street`, `city`, `postcode`, `province`, `dateOfBirth`, `placeOfBirth`, `italianFiscalCode`, `job`, `yearlyNumberingYear`, `yearlyNumberingNumber`, `defaultDiscount`, `sourceId`, `priceListId`, `emailReminderPossible`, `smsReminderPossible`, `createdAt`, `documentSignatureEmailPossible`, `lastModifiedAt`, campi personalizzati (`_sampleCustomField`) | `sourceId`, `priceListId` (listini non esposti) |
| Telefoni | `…/patients/{patientId}/phoneNumbers[/{id}]` | `id`, `prefix`, `number`, `label`, `smsEnabled` | tramite percorso |
| Documento d'identità | `…/patients/{patientId}/identificationDetails` | `documentId`, `expirationDate` | `documentId` → documento |
| Timeline | `…/patients/{patientId}/stream` | **schema degli elementi non specificato** (array senza proprietà) | — |
| Chiamate | `…/patients/{patientId}/calls` | `id`, `date`, `description`, `outcome`, `purpose`, `createdAt` | tramite percorso |
| Appuntamento | `…/appointments` (filtri `dateStart`, `dateEnd`, `state`, `patientId`), `…/appointments/{id}` | `id`, `date`, `duration` (minuti), `allDay`, `description`, `type` (`telehealth`, `inPractice`), `state` (absent, waiting, in_care, done, cancelled, confirmed), `emailReminder`, `smsReminder`, `firstVisit`, `createdThroughBooking`, `createdThroughApi` | `patientId`, `operatorId`, `chairId`, `colorId` |
| Voci di piano legate all'appuntamento | `…/appointments/{appointmentId}/entries` | come `CarePlanEntryItem` | collega appuntamento e voci di piano |
| Piano di cura | `…/care-plans/{carePlanId}`; `…/patients/{patientId}/care-plans` (solo `id`, `name`, `deleted`, `hasUndoneCarePlanEntries`) | `id`, `branch` (es. `dentistry`), `name`, `state` (es. `estimate`; valori ammessi non elencati), `dateAccepted`, `createdAt`, `text`, `isSigned`, `discountPercentage`, `price`, `discountedPrice`, `grossPrice`, `grossDiscountedPrice`, `doneAmount`, `billedAmount`, `creditedAmount`, `billableAmount`, `fullBillsCount`, `carePlanEntriesCount`, `liabilities[]` (`date`, `amount`, `isDue`, `isDone`) | `patientId`, `operatorId`, `personalAssistantId`, `priceListId`, `findingId` (entità *Finding* **non esposta**), `carePlanDiscardReasonId` |
| Stato firma del piano | `…/care-plans/{carePlanId}/signature-status` | `isSigned` (booleano) | — |
| Voce di piano | `…/care-plans/{carePlanId}/entries/{sortMode}` (filtri `excludeDone`, `extended`), `…/entry/{carePlanEntryId}` | `entryId`, `label` (es. «Apicectomia mesiale»), `price`, `discountedPrice`, `discountPercentage`, `absoluteDiscount`, `vatPercentage`, `done`, `dateDone`, `doneAmount`, `numberOfExecutions`, `sequenceNumber`, `hasPhases`, `deleted`, `udi`, costi di laboratorio e compensi, `createdAt` | `carePackageId`; il piano è noto solo dal percorso. **Nessun campo dente, superficie o codice prestazione** |
| Fattura | `…/bills` (filtri data ≤31 gg, `type`, `direction`, `carePlanId`), `…/bills/{billId}` | `id`, `type` (`full`, `partial`, `credit`, `proforma`), `direction` (`incoming`, `outgoing`), `date`, `numberIncludingPrefix`, `net`, `gross`, `stamp`, `counterpartItalianFiscalCode`, `taxOfficeNotification`, `createdAt`, `createdByUserId/Email` | `carePlanId`, `companyId`, `operatorId`. **Nessun `patientId`.** Il dettaglio della singola fattura è `data: object` **senza proprietà**: righe di fattura non descritte |
| Scadenza | `…/bills/{billId}/liabilities` | `id`, `date`, `amount`, `relatedToInsurance`, `sistemaTsExpenseType` (`tk`, `tk2`, `fc`, `fv`, `sp`, `ad`, `as`, `sr`, `sr2`, `ct`, `pi`, `ic`, `aa`, `nn`), `createdAt` | `billId` |
| Transazione (incasso/pagamento) | `…/transactions` (filtri data ≤31 gg, `direction`, `billId`) | `id`, `direction`, `amount`, `date`, `verified`, `deleted`, `relatedToInsurance`, `sistemaTsExpenseType`, `createdAt`, `createdByUserId/Email` | `billId`, `accountId`, `paymentTypeId` |
| Documento del paziente | `…/patients/{patientId}/documents`, `…/documents/{documentId}` | `id`, `name` (es. `document.jpg`), `folderId`, `type` (es. `xray`), `createdAt`, `downloadUrl` | tramite percorso (paziente); `folderId` (cartelle non esposte) |
| Contenuto del documento | `…/documents/{documentId}/content` | `file` (binario) | — |
| Tabelle di supporto | `operators`, `chairs`, `colors`, `accounts`, `paymentTypes`, `specialties`, `appointment-booking-reasons`, `custom-object-fields` | es. operatore: `id`, `name`, `italianFiscalCode`, `sequenceNumber`, `deleted`, `colorId` | — |

**Tipi di documento.** Lo schema di creazione dei documenti elenca i valori `text`, `xray`, `image`, `identification`, `electronic_signature_patient_details`, `electronic_signature_patient_details_and_terms_and_conditions`, `other`. L'elenco dei documenti non ha campi per tipo MIME, firma, firmatario o data di firma: della firma la specifica espone solo `isSigned` del piano e l'accettazione dei termini di firma elettronica del paziente (`patientAcceptedTermsAndConditions`).

### 2.3 Informazioni non descritte nella specifica e risposte non specificate *(rettifica in revisione passo 5)*

Nessun endpoint o campo descritto negli schemi pubblicati per: anamnesi, diario clinico/note, odontogramma o stato dei denti, stato parodontale, catalogo delle prestazioni e listini (solo `priceListId`), categorie prestazioni, prescrizioni, magazzino, entità *Finding*, imprese/fornitori (solo `companyId`). Le immagini sono raggiungibili **come documenti del paziente** (`type: xray` / `image`), non come dati DICOM strutturati. **Risposte non specificate da verificare su chiamate reali:** le **righe di fattura** non sono documentate, ma la loro presenza va verificata nella risposta di dettaglio `GET …/bills/{billId}` (`data: object` senza proprietà); analogamente, eventuali note o eventi clinici nella timeline `GET …/patients/{patientId}/stream` (array senza schema degli elementi) non si possono escludere né presumere senza risposta reale.

### 2.4 `data.xml` e API: due tracciati distinti

Non c'è evidenza che `data.xml` segua gli schemi dell'API. Le differenze osservabili sono già nette: l'API usa JSON e nomi `camelCase` (`carePlanId`), il campione di `data.xml` usa XML e nomi `snake_case` (`care_category`), e la sezione «Categorie prestazioni» del backup non ha endpoint nell'API. Le sezioni del backup assenti dall'API (anamnesi, stato parodontale, note, listini, prestazioni, prescrizioni, magazzino) non si possono descrivere usando l'API.

---

## 3. Export contabili

| Export | Formato e struttura documentati | Non documentato |
|---|---|---|
| **Scarica CSV** (`Contabilità > Fatture`) | Colonne della guida: Data, Data consegna SdI, Numero (con linea di fatturazione se presente), Tipo (acconto, saldo, proforma…), Controparte (nome del paziente), Piano (numero del piano), Codice fiscale, Indirizzo, CAP, Città, Provincia, Direzione, Importo netto, IVA, Ritenuta d'acconto, Tipo di contributo integrativo, Contributo integrativo, Bollo, Lordo paziente, Lordo ente, Nome ente, Lordo, Da pagare [S-p] | Intestazioni letterali nel file, separatore (la guida spiega CSV come «valori separati da una virgola», senza dire quale carattere usi il file), codifica, formato di date e importi [N] |
| **Scarica CSV con prestazioni** | Come sopra, più la colonna «Descrizione» con «le voci della fattura e il relativo bollo» [S-p] | Se le voci stiano in una cella o in più righe [N] |
| **XML fatture** (singola o «lotto» da filtri avanzati) | FatturaPA, struttura **S-std** con download documentato; campi facoltativi valorizzati N (vedi [`fatture_xml_e_sistema_ts.md`](fatture_xml_e_sistema_ts.md)). «Tutte le fatture create in AlfaDocs» sono scaricabili in XML, anche quelle «emesse verso pazienti»; **escluse** le proforma («un file XML non esiste») e **le fatture importate da un altro software** [D] | Contenitore del lotto (ZIP o file multipli) e nomi dei file [N] |
| **Export TeamSystem** (`Contabilità → Export Avanzato → TeamSystem`) | File «compatibile con TeamSystem», filtro per date e sezionali [D] | Tracciato [N] |

Fonti: https://tutorial.alfadocs.com/scaricare-fatture-formato-csv, https://tutorial.alfadocs.com/scaricare-fattura-elettronica-xml, https://tutorial.alfadocs.com/export-dati-per-teamsystem (lette integralmente il 2026-12-05).
