# AlfaDocs — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante unica:** Cloud SaaS (browser) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato da fonte del fornitore, non provato; **[P]** provato direttamente (nessuna prova pratica svolta in questo passo); **[I]** inferenza motivata; **[N]** non noto.

## 1. Identificazione

| Voce | Valore |
|---|---|
| Fornitore | AlfaDocs GmbH (Monaco di Baviera, soggetto contrattuale); Alfadocs Italia S.r.l. contitolare privacy |
| Prodotto | AlfaDocs, verticale Dentisti; piani *Light*, *Smart*, *Elite* |
| Ambiente | 100% cloud, browser. Hosting dichiarato: Wavecon GmbH / Noris network (DE) e parte su AWS UE (Condizioni §2.2) |
| Versione | SaaS a rilascio continuo; le guide non riportano numeri di versione |

## 2. Prerequisiti

- **Backup completo:** account **amministratore dello studio** [D] (guida backup: «Dall'account amministratore…»), password di accesso dell'utente e una nuova password scelta per proteggere lo ZIP [D].
- **Account attivo:** le Condizioni §14.3 prevedono che, con la ricezione della dichiarazione di disdetta, i dati di accesso vengano bloccati (frase collocata nel paragrafo sulla disdetta da parte del Fornitore; la portata esatta per la disdetta dell'utente non è chiara — §14.1 dice che durante il preavviso di 90 giorni le funzionalità restano «a piena disposizione»). **Il backup va quindi scaricato prima della fine dell'abbonamento** [D/I].
- **API:** chiavi API e credenziali OAuth disponibili **solo con piano Elite** [D] (developers.alfadocs.cloud). Prezzi dei piani non pubblicati sulla pagina prezzi [N].
- Nessun software locale richiesto per il backup; per aprire lo ZIP cifrato serve un archiviatore che supporti ZIP con password (la guida cita WinRAR, WinZip, 7-Zip) [D].

## 3. Procedura autonoma
> **Completezza:** procedura documentata da una guida del fornitore (non provata). Le Condizioni §2.2 parlano di backup dei «dati principali» e l'odontogramma non compare tra le sezioni di `data.xml`: la completezza non è accertata.


### 3.1 Backup completo (percorso principale per la migrazione) [D]
1. Accedere con l'account amministratore.
2. `Impostazioni > Studio`, scorrere a fine pagina, cliccare **«scarica backup»**.
3. Cliccare **«Crea Backup»**.
4. Nella prima riga inserire la propria password di accesso ad AlfaDocs; nella seconda una password per proteggere il backup; cliccare **«crea backup»**.
5. Si apre una pagina con l'**ID del backup**; cliccare **«scarica backup»** per scaricare il file.
6. Estrarre lo ZIP con WinRAR/WinZip/7-Zip inserendo la password scelta.

Il fornitore raccomanda di eseguirlo **la sera, a studio chiuso**: «La procedura di backup potrebbe fallire se si continua a lavorare nel software» [D]. La guida dice che il backup «deve essere eseguito solamente al termine del rapporto… per portare i dati su un nuovo software» (raccomandazione, non divieto).

Ambito dichiarato dalla guida: tutto l'archivio dello studio, senza selezione di categorie o periodi [D]. Le Condizioni §2.2 parlano invece di «dati principali» (vedi §5): completezza non accertata.

### 3.2 Export parziali da interfaccia [D]
| Export | Percorso | Contenuto dichiarato |
|---|---|---|
| Fatture CSV | `Contabilità > Fatture >` icona download in alto a destra → **Scarica CSV** | Colonne: Data, Data consegna SdI, Numero, Tipo, Controparte, Piano, Codice fiscale, Indirizzo, CAP, Città, Provincia, Direzione, Importo netto, IVA, Ritenuta d'acconto, Tipo di contributo integrativo, Contributo integrativo, Bollo, Lordo paziente, Lordo ente, Nome ente, Lordo, Da pagare |
| Fatture CSV con prestazioni | stesso percorso → **Scarica CSV con prestazioni** | Come sopra + colonna **Descrizione** con le voci di fattura e il bollo |
| Fatture PDF / XML SdI | stesso menu (guida dedicata `scaricare-fattura-elettronica-xml`) | PDF e XML FatturaPA |
| Elaborazione | asincrona: notifica e-mail con link, oppure `⋯ (tre puntini) > Download` | — |
| Export TeamSystem | `Contabilità > Export Avanzato > TeamSystem`, intervallo date + sezionali, «Continua» | File per TeamSystem Studio (formato non descritto) |
| Documenti singoli | icone *Condividi / Scarica / Stampa* nelle pagine (piani di cura, documenti, fatture, compensi, prima nota) | File singolo per pagina; stampa diretta richiede «Cloud connector» |

### 3.3 API REST (percorso tecnico alternativo, parziale) [D]
- Chiave: `Impostazioni → Studio → Chiavi`, pulsante **+** nella sezione «Chiavi API» (non usare la chiave sul lato destro, «riservata ai nostri tecnici… per le eventuali importazioni»); compaiono **Practice ID** e **Archive ID**.
- Specifica OpenAPI pubblica «AlfaDocs API 1.1.1» su `https://app.alfadocs.com/api.html` (letta integralmente il 2026-12-05). Endpoint di lettura per: pazienti (anagrafica, telefoni, dati identificativi, timeline/stream), appuntamenti, piani di cura e relative voci, documenti del paziente con **download del contenuto** (`.../documents/{id}/content`) e stato firma dei piani, fatture (*bills*) e scadenze (*liabilities*), transazioni, operatori, poltrone, tipi di pagamento, specialità, motivi di prenotazione.
- **Assenti dalla specifica** (al 2026-12-05): anamnesi, odontogramma/stato dentale, stato parodontale, listini, magazzino, prescrizioni, note. L'API non copre quindi l'intero archivio [D].
- Serve un tecnico (script); non è un percorso per il dentista.

## 4. Risultato ottenuto

**Backup** [D]: file **ZIP crittografato** (password scelta dall'utente) contenente:
- `data.xml` con 23 sezioni dichiarate: Anamnesi, Appuntamenti, Attività, Banche e casse, Categorie prestazioni, Colori, Documenti, Fatture, Fonte pazienti, Imprese, Listini prezzi, Magazzino, Note, Operatori, Pagamenti, Pazienti, Piani di trattamento, Poltrone, Prescrizioni, Prestazioni, Scadenze, Stato parodontale, Tipi di pagamento.
- File allegati `file_document_0`, `file_document_1`, … e documenti firmati `file_signed_document_N` (nomi senza estensione negli esempi della guida).

| Categoria | Backup | Note |
|---|---|---|
| Anagrafiche | Sì (Pazienti) [D] | |
| Agenda | Sì (Appuntamenti) [D] | |
| Cartella clinica / anamnesi | Anamnesi, Note, Prestazioni [D]; diario clinico come voce distinta non citato [N] | |
| Odontogramma | **Non elencato** come sezione; «Stato parodontale» sì [D]. Se lo stato dentale sia dentro Piani/Prestazioni è [N] | Da verificare su campione |
| Piani di cura / preventivi | Piani di trattamento [D] | |
| Fatture / pagamenti | Fatture, Pagamenti, Scadenze, Tipi di pagamento [D] | |
| Immagini | [N]: i file sono «documenti presenti nelle cartelle dei pazienti»; le radiografie importate dal software radiografico finiscono nella sezione «Doc.» del paziente (guida radiografico) → **[I]** plausibilmente incluse come `file_document_*`. Le immagini rimaste nel software radiografico locale non sono in AlfaDocs | |
| Consensi / documenti firmati | `file_signed_document_*` [D] | |

**Limite contrattuale da segnalare:** Condizioni §2.2: «L'Utente ha la possibilità di effettuare un proprio backup contenente i **dati principali**, backup che tuttavia **non sarà riproducibile**» — cioè non ripristinabile in AlfaDocs e non dichiarato integrale [D]. La guida invece afferma «Il backup contiene tutti i dati inseriti in AlfaDocs». Contraddizione da chiarire.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** live-chat (citata nella guida), `supporto@alfadocs.com`; credenziali OAuth: `apps@alfadocs.com` (solo Elite) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. La «Migrazione Dati» delle Condizioni (§1, §3.2, §13.3) riguarda solo l'importazione **in ingresso** in AlfaDocs [D].
- **(c) Necessità:** per **scaricare il backup** la guida descrive una procedura eseguibile dall'account amministratore, senza intervento del fornitore [D, non provata]. Se quel backup basti per un'estrazione **completa** non è accertato: le Condizioni §2.2 lo descrivono come backup dei «dati principali» e l'odontogramma non compare tra le 23 sezioni di `data.xml` [D/N].

## 6. Costi e tempi
- Backup: nessun costo documentato [D]; **durata di generazione [N]**; lavoro umano stimabile in pochi passaggi (vedi §3.1) ma non misurato.
- Export fatture: asincrono, tempo [N].
- API: richiede piano Elite (prezzo [N]).

## 7. Condizioni pratiche
- ZIP cifrato con password scelta dall'utente; contenuto XML leggibile con strumenti generici (il tracciato di `data.xml` non è pubblicato — Passo 3).
- Eseguire a studio chiuso [D].
- Spazio incluso: 5 GB per studio (Condizioni §2.2) — dà un ordine di grandezza dello ZIP, non una misura.
- Disdetta: preavviso 90 giorni via PEC `alfadocs@postacertificata.com` (§14.1); blocco degli accessi alla cessazione (§14.3); cancellazione dei dati alla conclusione salvo obblighi di legge (§13.4). Nessun periodo di accesso post-cessazione documentato [N].
- DPA art. 28 (§13.5) accessibile solo in fase di registrazione: clausole di restituzione [N].

## 8. Evidenze e lacune

**Fonti (tutte consultate integralmente il 2026-12-05, via browser Playwright):**
- Guida backup — https://tutorial.alfadocs.com/scaricare-un-backup-da-alfadocs
- Fatture CSV — https://tutorial.alfadocs.com/scaricare-fatture-formato-csv
- Export TeamSystem — https://tutorial.alfadocs.com/export-dati-per-teamsystem
- Condividere/scaricare/stampare — https://tutorial.alfadocs.com/condividere-scaricare-stampare-documentazione
- Software radiografico — https://tutorial.alfadocs.com/aprire-software-radiografico
- Chiavi API — https://tutorial.alfadocs.com/gestione-delle-chiavi-api
- Developer Portal (SPA, ora letto via browser) — https://developers.alfadocs.cloud/
- Specifica OpenAPI 1.1.1 — https://app.alfadocs.com/api.html
- Condizioni di utilizzo — https://www.alfadocs.com/condizioni-di-utilizzo (§2.2, §7.3, §13.3–13.5, §14)
- Pagina prezzi — https://www.alfadocs.com/prezzi («API per integrazioni personalizzate» nel piano Elite; prezzi non leggibili)

**Confermato:** percorso del backup, password, contenuto dichiarato del pacchetto, export CSV fatture con colonne, limitazioni dell'API.
**Sconosciuto e verifica che lo chiarirebbe:**
1. Tracciato di `data.xml` e presenza dello stato dentale/odontogramma → backup su archivio di prova (account demo con dati fittizi).
2. Inclusione delle radiografie e tipo reale dei file `file_document_*` → stesso campione.
3. Significato di «dati principali» nelle Condizioni → domanda scritta al fornitore: «Il backup da Impostazioni > Studio include tutte le sezioni e tutti i file della cartella paziente, comprese immagini e odontogramma? Cosa resta escluso?».
4. Accesso al backup durante/ dopo il preavviso di disdetta → domanda: «Dopo l'invio della disdetta, fino a quando l'amministratore può generare il backup?».
5. Tempo di generazione del backup per archivi grandi → prova misurata.
