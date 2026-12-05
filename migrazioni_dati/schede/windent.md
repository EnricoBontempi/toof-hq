# Windent (Quaderno Elettronico / Zucchetti) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Desktop/LAN Windows; servizio **«Quaderno Online»** (lo stesso programma su server remoti del fornitore — non emerso nel censimento) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Quaderno Elettronico S.r.l., Montevarchi (AR), P.IVA 02072670512 — Gruppo Zucchetti |
| Prodotto | Windent («Quaderno Elettronico» gestione studio odontoiatrico) |
| Versioni | Release `settembre 2026.08`; aggiornabile da `Gennaio 2017.01`; la tabella degli aggiornamenti risale ad `Aprile 2002` e distingue per il 2003 build **«VFP6»** e **«VFP3»** [D] |
| Tecnologia | Le sigle VFP indicano con alta probabilità **Visual FoxPro** per le versioni storiche [I]; motore attuale degli archivi [N] |
| Quaderno Online | «Potrai utilizzare Quaderno sfruttando i nostri server remoti… Quaderno si occupa di salvare i dati… e di installare gli ultimi aggiornamenti» [D] — hosting del programma, non un cloud SaaS distinto [I] |
| Manuali | Nessuno pubblico; menu «Riservato» e richiesta dimostrativo |

## 2. Prerequisiti
- Abbonamento in regola per aggiornamenti e consulenza telefonica (abbonamento valido fino al 31 marzo dell'anno successivo) [D].
- Gli export sotto elencati sono **add-on/servizi** («addon») da attivare [D]; prezzi [N].
- Accesso al PC/server dello studio per qualsiasi copia degli archivi [I].

## 3. Procedura autonoma
Nessun menu di esportazione completo è documentato pubblicamente. Funzioni di uscita **documentate come prodotti/servizi** (pagine `quadernoelettronico.it/servizi/…`):

| Funzione | Cosa esporta (dichiarato) | Formato / destinazione |
|---|---|---|
| **Export RX su USB o DVD** (`/servizi/esportazione-usb-dvd`) | «immagini RX, appuntamenti e dati clinici del paziente»; «un semplice menù attraverso il quale potrete decidere quali dati del paziente esportare»; layout grafici selezionabili | Supporto per il **singolo paziente** (smart card, USB, CD/DVD) — formato dei file [N]; destinato alla consegna al paziente, non alla migrazione [I] |
| **Esportazione Calendar / Smartphone** (`/servizi/esportazione-google-smartphone`) | Appuntamenti → Google Calendar o calendario dello smartphone; «contatti dei pazienti… nella rubrica» | Sincronizzazione calendario/rubrica (formato [N]) |
| **Export Commercialista** (`/servizi/esportazione-programma-contabilita`) | Flussi contabili verso il programma del commercialista | Tracciati per Buffetti, Evolution, Magix, Passepartout, Puzzle, SqlEuropa, Zucchetti, Dylog, Ipsoa, Osra, Profis, Sigla, TeamSystem; **«Altri personalizzati con file CSV e XLS»**; attivazione **tramite l'assistenza** |
| **Fatturazione elettronica** (incluso nell'acquisto) | «Creazione file XML di fatture attive e passive per invio al commercialista» | XML FatturaPA |
| **Backup Immagini e Documenti** (`/servizi/backup-documenti`) | Copia di documenti e immagini dei pazienti, incrementale | Copia di file (destinazione e struttura [N]) |
| **Sistema Documentale** (`/servizi/archiviazione-documentale`) | Archivia nella cartella del paziente tutto ciò che Quaderno stampa (preventivi, consensi, ricette…) e documenti importati | Documenti archiviati (formato [N]) |
| **Programma di Manutenzione** (scheda prodotto) | «Backup, Riparazione e Ripristino» degli archivi | Backup ripristinabile; formato [N] |

## 4. Risultato ottenuto
| Categoria | Ottenibile autonomamente (documentato) |
|---|---|
| Anagrafiche | Solo contatti verso rubrica smartphone/Google [D] |
| Agenda | Sincronizzazione con Google Calendar/smartphone [D] |
| Cartella clinica, odontogramma, piani | Per singolo paziente su supporto (Export RX) [D]; massivo [N] |
| Preventivi, consensi | Come documenti archiviati (Sistema Documentale) [D] |
| Fatture | XML FatturaPA [D]; flussi contabili CSV/XLS tramite servizio [D] |
| Pagamenti | Flussi contabili (contenuto [N]) |
| Immagini | Backup Immagini e Documenti; Export RX per paziente [D] |

Nessuna combinazione delle funzioni pubbliche costituisce un export strutturato completo dell'archivio [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** consulenza telefonica (da 6 ore, inclusa nell'abbonamento) «fruibile per… Riparazione Archivi e Garanzia Ripristino Ultimo Backup… Assistenza Remota… Personalizzazioni varie… stampe realizzate ad hoc» [D]. Canali: assistenza 055 985 0486, `assistenza@quadernoelettronico.it`; commerciale 055 982 476; PEC societaria `gino@pec.quadernoelettronico.it`.
- **(b) Estrazione:** l'Export Commercialista è configurato contattando l'assistenza [D]. Se la consulenza includa estrazioni dell'archivio per migrazione verso terzi non è documentato [N].
- **(c) Necessità:** per l'Export Commercialista sì, per la configurazione [D]. Per un'estrazione completa **non accertata**: mancano documentazione di un export massivo e il formato di archivi e backup [N].
- Nota: Windent dichiara di **importare** da ~21 gestionali (Class, Equipe, FirstClass, Horizon, Facile, Gold Medical Suite, JDentist, LightingGest, Method 3/4, Orisdent, MACH 3, OdontoLab, PcDental, OdontoMed, Sorriso, SWMain, Tomko, Uno, X-DENT). Questo non prova nulla sull'export da Windent.

## 6. Costi e tempi
Non noti (add-on e servizi senza prezzo pubblico).

## 7. Condizioni pratiche
- Programma Windows locale; per Quaderno Online i dati risiedono sui server del fornitore → la consegna dipende dal fornitore [I].
- Catena di aggiornamento obbligata: ogni aggiornamento richiede una versione minima precisa [D] — rilevante per archivi molto vecchi (pre-2017) [I].
- Condizioni contrattuali di licenza/Quaderno Online non pubbliche [N].

## 8. Evidenze e lacune
**Fonti (browser Playwright, 2026-12-05; il sito rifiuta a intermittenza `curl` con HTTP 999/502):**
- https://www.quadernoelettronico.it/prodotti/windent/
- https://www.quadernoelettronico.it/Prodotti/Windent/Aggiornamenti/
- https://www.quadernoelettronico.it/Servizi/quaderno-online
- https://www.quadernoelettronico.it/servizi/esportazione-usb-dvd
- https://www.quadernoelettronico.it/servizi/esportazione-google-smartphone
- https://www.quadernoelettronico.it/servizi/esportazione-programma-contabilita
- https://www.quadernoelettronico.it/servizi/backup-documenti
- https://www.quadernoelettronico.it/servizi/archiviazione-documentale

Ricerche web su export/manuale/backup Windent: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda al fornitore: «Esiste una funzione o un servizio per esportare l'intero archivio Windent (anagrafiche, agenda, diario clinico, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti) in formati aperti? Il programma di Manutenzione produce un backup leggibile (es. tabelle DBF) o un formato proprietario? Costi e tempi?».
2. Ispezione di un'installazione dimostrativa (`Info/Dimostrativo/?link=windent`) con dati fittizi: cartella dati, formato tabelle, menu di stampa/esportazione.
3. Per Quaderno Online: modalità di consegna dei dati alla cessazione.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Windent desktop/LAN (release `settembre 2026.08`) e «Quaderno Online», Italia · **Nessuna prova svolta.**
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
> **Nota di metodo:** `quadernoelettronico.it` risponde ai client automatici con HTTP 999 o con il reset della connessione. Al passo 2 le pagine erano state lette con il browser; in questo passo non si è aggirato il blocco e si usano i contenuti già registrati nelle sezioni 3–4 di questa scheda, più ricerche web.

### P3.1 Pacchetto e formato effettivo

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| Programma di Manutenzione («Backup, Riparazione e Ripristino») | Backup ripristinabile | [N]. Le sigle «VFP3»/«VFP6» delle build 2003 indicano Visual FoxPro [I, passo 2]. Che gli archivi attuali siano tabelle leggibili con strumenti generici (es. DBF) **non è documentato**: è un'ipotesi da verificare, non un formato | Scheda prodotto e tabella aggiornamenti (passo 2) |
| Export RX su USB/DVD | Supporto per il **singolo paziente**, con layout grafici | «immagini RX, appuntamenti e dati clinici del paziente» scelti da menu [D]; file e formato [N] | Pagina servizio (passo 2) |
| Esportazione Calendar / Smartphone | Sincronizzazione | Appuntamenti verso Google Calendar o smartphone; contatti dei pazienti verso la rubrica [D]; campi trasferiti [N] | Pagina servizio |
| Export Commercialista | Flussi contabili | Tracciati per 13 programmi contabili nominati e «file CSV e XLS» personalizzati, configurati dall'assistenza [D]; nessun tracciato pubblicato | Pagina servizio |
| Fatturazione elettronica | Documenti fiscali | XML di fatture attive e passive [D]; vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Pagina prodotto |
| Backup Immagini e Documenti | Copia di file | Copia incrementale di documenti e immagini dei pazienti [D]; struttura delle cartelle e nomi dei file [N] | Pagina servizio |
| Sistema Documentale | Archivio di documenti | Documenti stampati da Quaderno (preventivi, consensi, ricette) e importati, archiviati nella cartella del paziente [D]; formato [N] | Pagina servizio |

### P3.2 Struttura interna documentata

Nessuna. Nessun tracciato dei flussi contabili, del backup o dei supporti per paziente. Il confronto Infodent del 2025 (dichiarazioni del fornitore) indica per le immagini «Refertazione foto da smartphone, immagini, DICOM»: dice che il programma gestisce immagini DICOM, non come le esporti.

### P3.3 Contenuto per categoria

| Categoria | Backup di Manutenzione | Export RX (per paziente) | Sync calendario/rubrica | Export commercialista / XML | Backup Immagini e Documenti |
|---|---|---|---|---|---|
| Anagrafiche | **N** | **D** (dati del paziente) | Contatti **D** | Dati del cliente nelle fatture **S-std** (FatturaPA) | — |
| Agenda | **N** | Appuntamenti **D** | **D** | — | — |
| Anamnesi, diario, odontogramma | **N** | «Dati clinici» **D** (quali, N) | — | — | — |
| Prestazioni, piani, preventivi | **N** | **N** | — | Righe di fattura **S-std** | Documenti dei pazienti **D**; che fra questi ci siano i preventivi del Sistema Documentale [I] |
| Fatture, pagamenti | **N** | — | — | **D** (flussi, tracciato N); XML **S-std** (file per lo studio N) | — |
| Immagini, radiografie | **N** | Immagini RX **D** | — | — | **D** |
| Consensi, documenti, allegati | **N** | — | — | — | **D** |

Il Backup di Manutenzione è un percorso documentato, ma il suo contenuto non è elencato: **N** per tutte le categorie, non «tutto». Che il programma gestisca un dato non dice che il backup lo contenga in forma leggibile fuori da Windent. Per l'XML delle fatture è dichiarata la generazione [D], non il salvataggio di copie per lo studio.

### P3.4 Collegamenti fra dati

Non documentati. Per la copia di immagini e documenti non è indicato come un file resti associato al paziente (cartella per paziente, nome del file o indice) [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Installazione dimostrativa con dati fittizi: cartella dati, formato e leggibilità degli archivi (tabelle aperte o formato proprietario), presenza di password.
2. Output di prova del Backup Immagini e Documenti: struttura delle cartelle e associazione al paziente.
3. Esempio di file dell'Export RX e di un flusso «CSV e XLS personalizzato».

**Per dimostrare un limite effettivo:**
4. Risposta scritta del fornitore sull'esistenza di un export massivo dell'archivio clinico. Le fonti pubbliche non lo escludono né lo descrivono.

**Fonti del passo 3:** fonti del passo 2 (§8); confronto Infodent «Software gestionali da studio» n. 8-9/2025 (`dev.infodent.it/sites/default/files/2025-09/confronti/…`, letto; dichiarazioni dei fornitori; i simboli sì/no della tabella non si leggono in modo affidabile dal PDF e non sono stati usati); ricerca web del 2026-12-05 (nessuna fonte tecnica su archivi Windent).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R4). Le evidenze dei passi 2 e 3 restano valide.

- Il sito del fornitore (`quadernoelettronico.it`) risponde con un blocco anti-bot (HTTP 999), che non è stato aggirato. Non c'è un installer dimostrativo raggiungibile in modo autorizzato.
- **Serve:** l'installer dimostrativo, fornito dal produttore e installato in una macchina virtuale isolata, ed esempi di output di Backup Immagini e Documenti, Export RX e CSV/XLS personalizzato. **Richiesta:** al fornitore Windent, testo in R4. **Controllo:** cartella dati, formato (tabelle aperte o proprietarie), password, associazione immagini ↔ paziente, caso fittizio comune. **Sospeso:** leggibilità dell'archivio clinico ed esistenza di un export massivo.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine prodotto e servizi su `quadernoelettronico.it` lette via browser al passo 2; nessuna prova pratica eseguita per blocco HTTP 999 e assenza di demo pubblica, R4). Vanno tenute separate le varianti **Desktop/LAN Windows** e **Quaderno Online** (hosting sui server del fornitore).

### A. Ottenimento dei dati

- **Windent Desktop/LAN Windows:** non è documentato pubblicamente alcun export strutturato massivo dell'intero archivio. Le funzioni documentate sono frammentate tra il programma di base e add-on separati (prezzi non noti, con abbonamento richiesto per aggiornamenti e consulenza):
  - *Programma di Manutenzione:* esegue backup ripristinabile degli archivi (menu e formato non documentati); richiede accesso al PC/server locale.
  - *Add-on parziali:* **Export RX su USB/DVD** (solo per singolo paziente: immagini RX, appuntamenti e dati clinici, pensato per la consegna al paziente), **Esportazione Calendar/Smartphone** (sync calendario e contatti rubrica), **Backup Immagini e Documenti** (copia incrementale di file), **Export Commercialista** (tracciati per 13 gestionali contabili o CSV/XLS personalizzati, **configurati tramite l'assistenza**).
  - *Fatturazione elettronica:* creazione XML FatturaPA per il commercialista (download di copie per lo studio non documentato).
- **Quaderno Online (hosting remoto):** lo stesso programma gira sui server di Quaderno Elettronico, che gestisce i salvataggi; lo studio non ha accesso fisico al server, quindi l'ottenimento dell'archivio dipende dal fornitore [I]. Le condizioni contrattuali di cessazione non sono pubbliche [N].
- **Condizioni sconosciute:** formato fisico della cartella dati e del backup di Manutenzione, eventuale password/cifratura, differenze tra archivi pre-2017 (catena aggiornamenti vincolata a versioni minime) e release 2026.08, prezzi degli add-on e regole di uscita per *Quaderno Online*.

### B. Possibilità di trasferimento

- **Archivio completo (da backup di Manutenzione o cartella dati locale):** **non valutabile.** Le sigle `VFP3`/`VFP6` delle build del 2003 indicano storicamente Visual FoxPro [I], ma non provano che gli archivi attuali siano tabelle aperte (es. DBF) né che siano leggibili senza password o strumenti del fornitore.
- **Percorsi parziali documentati:** anche combinando tutti gli add-on documentati, si otterrebbero solo sottoinsiemi non ricomponibili in una cartella clinica completa:
  - *Dati strutturati parziali:* contatti rubrica (sync smartphone), appuntamenti (Google Calendar), flussi contabili CSV/XLS personalizzati (solo contabilità, tracciato non pubblico) ed eventuali XML FatturaPA (solo cessionario e righe fiscali, download non confermato).
  - *Documenti e immagini:* copia di file da *Backup Immagini e Documenti* e documenti stampati nel *Sistema Documentale* (preventivi, consensi, ricette), ma **come i file siano collegati al paziente non è documentato** [N].
  - *Inadeguatezza per migrazione massiva:* *Export RX* opera per **singolo paziente** su USB/DVD, quindi non è praticabile per un intero archivio.
- **Esclusioni vs non verificati:** nessuna categoria è provata come esplicitamente esclusa dal backup; cartella clinica strutturata, odontogramma e piani di cura restano **non verificati** [N] per assenza di un export massivo documentato e di ispezione degli archivi.
- **Condizioni perché funzioni:** ispezionare un'installazione dimostrativa (R4) per verificare se i file archivio/backup siano in formato aperto leggibile, quali tabelle contengano e come si colleghino alle cartelle di immagini e documenti.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** per l'archivio completo prima di R4.
- **Ostacoli concreti già emersi:**
  - motore e formato degli archivi attuali non documentati (potenziale formato legacy Visual FoxPro o archivio proprietario);
  - lunga storia di versioni (dal 2002, con finestra di aggiornamento 2017–2026) che può produrre schemi o file diversi tra studi con installazioni datate e recenti;
  - assenza di schemi pubblici per DB, backup, Export RX e flussi contabili;
  - separazione tra archivio gestionale, *Sistema Documentale* e *Backup Immagini e Documenti* (incluse immagini DICOM dichiarate nel confronto Infodent 2025);
  - per *Quaderno Online*, dipendenza dal fornitore per l'accesso ai file.
- **Distinzione dei tre livelli:**
  1. *Lavoro iniziale:* non valutabile (se gli archivi risultassero DBF/tabelle aperte senza cifratura, il lavoro sarebbe incentrato sulla ricostruzione dello schema e delle relazioni con le cartelle immagini; se proprietari/cifrati, potrebbe non essere costruibile senza export del fornitore).
  2. *Manutenzione:* non valutabile (sensibile alle differenze tra versioni pre-2017 e release correnti).
  3. *Lavoro ricorrente per studio:* non valutabile per l'archivio completo; un eventuale uso dei flussi CSV/XLS personalizzati introdurrebbe lavoro per singolo studio (configurazione ad hoc tramite assistenza).

### D. Autonomia del dentista

- **Autonomia documentata:** solo esecuzione di add-on parziali (sync calendario/rubrica, Export RX per singolo paziente, backup di Manutenzione e copia immagini se moduli attivi). Per l'Export Commercialista è documentata l'attivazione tramite assistenza.
- **Autonomia verificata operativamente:** **nessuna** (R4).
- **Percorso plausibile:**
  - *Windent Desktop/LAN:* **ancora non valutabile.** Solo se R4 dimostrasse che il backup di Manutenzione (o la cartella archivi) è aperto e leggibile senza intervento del fornitore si potrebbe progettare un percorso «tutorial + backup/copia cartella + caricamento».
  - *Quaderno Online:* plausibilmente **richiesta al vecchio fornitore** per ottenere i file dai server remoti, con successiva importabilità ancora **non valutabile**.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Configurazione Export Commercialista (parziale) | Attivazione e impostazione tracciati CSV/XLS contabili | Vecchio fornitore (Quaderno Elettronico) | **Necessaria per evidenza** (documentata dalla pagina servizio) |
| Ottenimento archivio — Quaderno Online | Consegna dei dati residenti sui server remoti del fornitore | Vecchio fornitore | **Plausibilmente necessaria [I]**, non documentata contrattualmente |
| Ottenimento/leggibilità archivio — Desktop/LAN | Chiarimento su formato del backup di Manutenzione o estrazione dell'archivio completo | Vecchio fornitore | **Non accertata** (dipende da R4) |
| Raccolta e importazione | Gestione di versioni datate (pre-2017), raccolta congiunta di archivio + *Sistema Documentale* + *Backup Immagini*, verifica relazioni | Assistenza del nuovo sistema / tecnico IT dello studio | **Non valutabile / possibile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** una volta noto il formato, quadratura su tutte le categorie del caso 6.1, verifica del collegamento tra file di *Backup Immagini e Documenti* / *Sistema Documentale* e anagrafiche paziente, controllo di compatibilità sulle diverse release storiche.
- **Limiti noti:** nessuna combinazione degli add-on parziali documentati copre in modo massivo e strutturato la cartella clinica e l'odontogramma; i costi degli add-on non sono pubblici.
- **Prova decisiva che può cambiare la valutazione (R4):** ottenere dal produttore l'installer dimostrativo di Windent, installarlo in VM Windows isolata con il caso fittizio 6.1 e ispezionare cartella dati, backup del programma di Manutenzione (formato, tabelle, password), struttura del *Backup Immagini e Documenti* e un esempio di export CSV/XLS.
