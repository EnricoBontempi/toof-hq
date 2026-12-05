# FACILE.net (Infomedica) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti/ambienti:** on-premise (rete dello studio), ibrida (Remote App con dati nello studio), «cloud» su **Windows 365** (PC Windows ospitato) — lo stesso programma Windows in tre infrastrutture · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Infomedica S.r.l. (Lissone MB / Milano) |
| Prodotto | FACILE.net (storicamente FACILE, DOS → Windows); moduli IMAGES.net (immagini, registro radiografico), IMCEPH.net |
| Edizioni (listino 2026) | Quattro colonne di licenza da €1.980 a €4.980 (nomi delle colonne non estratti dal PDF) + postazione aggiuntiva €420; manutenzione dal 2° anno: monoutenza €376,64 / multiutenza €677,97 (IVA esclusa) [D]. «Formula All Inclusive»: 3 postazioni, 60 mesi, poi €65,29/mese per sola manutenzione [D] |
| Requisiti | PC Windows Core i3/4 GB minimo [D] |
| Motore dati | [N] |

## 2. Prerequisiti
- Licenza e contratto di manutenzione (assistenza telefonica, telematica, aggiornamenti) [D].
- Profili utente con password e permessi configurabili per ruolo [D] → gli export potrebbero richiedere un profilo abilitato [I].
- «Assistenza Sistemistica… e configurazione dei Backup» compresa nella formula All Inclusive [D] → i backup sono configurati dal fornitore [D].

## 3. Procedura autonoma
Nessuna procedura di export dell'archivio completo documentata. Export **parziali** documentati sulla scheda prodotto (menu esatti [N]):
| Area | Export dichiarato |
|---|---|
| Contabilità | «Bilanci, stampe dei registri e movimenti raggruppati per fornitore, cliente o sottoconto, possono essere **esportati in Excel**» (registri vendite, acquisti, cronologico, scadenzari) |
| Magazzino | «report esportabili in Excel» |
| Controllo di gestione | aree di analisi: Pazienti (anagrafiche e situazioni contabili), Attività clinica, Produzione operatori, Pagamenti e scadenze, Richiami, Immagini (ricerca); **«analisi personalizzate»** create dall'utente — export [N] |
| Fatture | XML FatturaPA; «Invio Fatture Emesse al proprio Consulente Fiscale in formato XML» |
| Documenti | Modulistica generata in **Microsoft Word** (preventivi, estratti conto, fatture, lettere, consensi) |
| Archivio documenti **MEMORIA ISO** | Archivia nella scheda paziente documenti generati (preventivi, consensi, anamnesi, anche firmati con firma grafometrica) e file importati: `.doc .docx .rtf .pdf .xls .xlsx .bmp .jpg .png .mp3 .avi .stl`. Come siano salvati su disco e se siano esportabili in blocco [N] |

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | Area di analisi «Pazienti» (export [N]) |
| Agenda | [N] |
| Cartella, odontogramma, parodontale, piani | [N] |
| Fatture, pagamenti, contabilità | Excel (registri, scadenzari), XML [D] |
| Documenti, consensi firmati | MEMORIA ISO (file nei formati sopra) [D]; estrazione in blocco [N] |
| Immagini | IMAGES.net (formato/archivio [N]) |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** teleassistenza su ogni PC (connessione cifrata) e assistenza telefonica lun–ven 9–13 / 14–19, sab 9–13 [D]. Servizi IT di backup, server on-premise/Remote App, «criptazione e wiping» offerti dalla divisione informatica [D].
- **(b) Estrazione in uscita** per migrazione verso terzi: nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione su export dell'archivio clinico, motore del database e accesso dello studio ai backup. Nella formula All Inclusive la configurazione dei backup è del fornitore [D], ma non è noto se lo studio possa usarli da sé [N].

## 6. Costi e tempi
Non noti per l'estrazione. Listino documentato solo per licenze e manutenzione (sopra).

## 7. Condizioni pratiche
- Nella variante Windows 365 «la gestione… dei backup e della protezione dei dati è definita in base alle esigenze dello Studio» [D].
- Contratti di licenza d'uso e manutenzione citati ma non pubblici («I servizi di Manutenzione sono dettagliati nei contratti di LICENZA D'USO e MANUTENZIONE SOFTWARE») [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Scheda prodotto (testo integrale) — https://imedica.it/software-dentisti/software-gestionale-dentisti/
- Listino prezzi 2026 (PDF, letto) — https://imedica.it/download/listino_prezzi.pdf
- Formula All Inclusive (PDF, letto) — https://imedica.it/download/all_inclusive.pdf
- Brochure (PDF, letta: nessun riferimento a export; cita «Sistemi di backup», «Criptazione e wiping») — https://imedica.it/download/brochure.pdf
- Ricerca web «FACILE.net backup/database/esportazione»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Infomedica: «Lo studio può esportare l'intero archivio (anagrafiche, agenda, diario, odontogramma, parodontale, piani/preventivi, fatture, pagamenti, documenti MEMORIA ISO, immagini IMAGES.net)? Da quali menu e in quali formati? In alternativa fornite database o tracciati su richiesta, con quali costi e tempi? Quale motore di database usa FACILE.net?».
2. Copia dei contratti di licenza e manutenzione (clausole su restituzione e cessazione).
3. Sessione osservata con dati fittizi: export Excel delle analisi «Pazienti» e «Attività clinica»; struttura delle cartelle MEMORIA ISO.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** FACILE.net on-premise, Remote App, Windows 365, Italia · **Nessuna prova svolta.**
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
| Export Excel di contabilità e magazzino | Dati tabellari | «Bilanci, stampe dei registri e movimenti… esportati in Excel»; «report esportabili in Excel» [D]; colonne [N] | Scheda prodotto (passo 2) |
| Analisi del controllo di gestione (Pazienti, Attività clinica, Produzione operatori, Pagamenti e scadenze, Richiami, Immagini) e «analisi personalizzate» | Interrogazioni **nell'applicazione** | Export [N]: le aree esistono a video, non è documentato che escano su file | Scheda prodotto |
| Fatture XML | Documenti fiscali | FatturaPA, invio al consulente in XML [D]; vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Scheda prodotto |
| Modulistica | Documenti | Generata in **Microsoft Word** (preventivi, estratti conto, fatture, lettere, consensi) [D] | Scheda prodotto |
| Archivio documenti MEMORIA ISO | Archiviazione **interna** di file nella scheda paziente, non un percorso di estrazione | Accoglie documenti generati (anche firmati con firma grafometrica) e file importati nei formati `.doc .docx .rtf .pdf .xls .xlsx .bmp .jpg .png .mp3 .avi .stl` [D]. Struttura su disco, nomi ed estrazione in blocco [N] | Scheda prodotto |
| IMAGES.net | Modulo immagini | «esportazione delle immagini archiviate in cartella su CD per la consegna al paziente» [D]; libreria RX LIBRARY con «unica procedura per il backup dei dati» [D]; formato dei file e struttura dell'archivio [N] | Pagina IMAGES.net (letta dopo la consegna) |
| Invio Sistema TS | Dati fiscali di spesa | Invio «in modalità sincrona» dal programma, con «diagnosi preventiva dei dati» [D]. Il messaggio inviato segue lo standard del [servizio sincrono del Sistema TS](../formati/fatture_xml_e_sistema_ts.md#2-dati-di-spesa-sanitaria-per-il-sistema-tessera-sanitaria-730-precompilato) (**S-std**), ma l'invio non produce un file per lo studio. Una copia XML scaricabile non è documentata [N], come non lo è quali campi facoltativi il prodotto valorizzi. Infomedica offre anche un servizio di invio con verifica dei dati da parte dei tecnici [D] | Pagine prodotto e `info-ts/` (lette dopo la consegna) |
| Portale fatture (BlueNext) | Fatture emesse e ricevute | Il commercialista, in sola lettura, può «scaricare tutte le Fatture Emesse e Ricevute in formato xml» [D] | `info-bluenext/` (letta dopo la consegna) |
| Database del programma | Archiviazione interna, **non** un percorso di estrazione | Motore [N]; backup configurati dal fornitore nella formula All Inclusive [D]. Contenuto del backup, sua consegna allo studio e leggibilità fuori dal programma [N] | Passo 2 |

### P3.2 Struttura interna documentata

Nessuna. L'elenco dei formati accettati da MEMORIA ISO descrive i **file allegati**, non un tracciato dei dati: una volta estratti, quei file restano documenti consultabili, non dati strutturati.

### P3.3 Contenuto per categoria

Le colonne sono i **percorsi di uscita documentati**. Le aree di analisi e l'archivio MEMORIA ISO sono nell'ultima colonna, **solo come contesto**: dicono che il dato esiste nel programma, non che esca da un percorso documentato.

| Categoria | Excel contabilità e magazzino | XML FatturaPA (portale BlueNext) | Documenti Word | IMAGES.net, export su CD (per paziente) | Contesto: aree di analisi e MEMORIA ISO |
|---|---|---|---|---|---|
| Anagrafiche | Movimenti «raggruppati per… cliente» **D** (anagrafica completa N) | Cessionario **S-std** | — | — | Area «Pazienti» **N·app** |
| Agenda | — | — | — | — | Richiami **N·app** |
| Anamnesi, diario, odontogramma | — | — | — | — | Attività clinica **N·app**; anamnesi archiviata come documento **N·app**; odontogramma 3D inseribile nei documenti per il paziente (immagine, non dato) |
| Prestazioni, piani, preventivi | — | Righe di fattura **S-std** | Preventivi **D** (documento) | — | Preventivi archiviati **N·app** |
| Fatture, pagamenti, scadenze | Bilanci, registri, movimenti, scadenzari **D** (colonne N) | Fatture emesse e ricevute **S-std** | Fatture, estratti conto **D** (documento) | — | Pagamenti e scadenze **N·app** |
| Immagini | — | — | — | Immagini archiviate **D** (formato N) | Immagini importate **N·app**; ricerca immagini **N·app** |
| Consensi, documenti | — | — | Consensi **D** (documento non firmato) | — | Consensi firmati con firma grafometrica **N·app**; metadati di firma **N** |

Nota su FatturaPA: lo standard fissa i campi obbligatori e facoltativi (vedi la [nota](../formati/fatture_xml_e_sistema_ts.md) §1). Il download degli XML è documentato **dal portale BlueNext**, per il commercialista in sola lettura [D]. Quali campi facoltativi FACILE.net valorizzi non è accertato.

### P3.4 Collegamenti fra dati

Non documentati. MEMORIA ISO lega i file alla scheda del paziente nell'applicazione [D]; come il legame sia conservato su disco non è descritto [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Sessione osservata con dati fittizi: export Excel delle aree «Pazienti» e «Attività clinica», struttura su disco di MEMORIA ISO e IMAGES.net.
2. Risposta scritta di Infomedica: motore del database, export completo o tracciato, consegna su richiesta.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie; servono gli elementi 1–2.

**Aggiornamento dopo la consegna (2026-12-05):** dopo l'aggiunta di `imedica.it` all'ambiente di ricerca sono state lette le pagine del gestionale, di IMAGES.net, del servizio TS e del portale BlueNext. Confermano l'elenco dei formati di MEMORIA ISO e l'export Excel della contabilità già riportati. Aggiungono l'export delle immagini su CD, l'invio sincrono al Sistema TS e il download XML delle fatture dal portale.

Altre dichiarazioni della pagina prodotto [D]:
- La gestione dei profili registra «chi ha inserito o modificato un appuntamento», «chi ha creato o modificato lo stato del Ciclo di Cura»: esiste quindi un registro delle attività, di cui non è documentato alcun export [N].
- Nei documenti per il laboratorio i dati anagrafici possono essere sostituiti da un codice univoco.
- L'odontogramma 3D si può inserire nei documenti per il paziente, come immagine in un documento e non come dato strutturato [I].

Nessuna pagina descrive il motore del database, un export completo o un tracciato: i codici N restano.

**Fonti del passo 3:** https://imedica.it/software-dentisti/software-gestionale-dentisti/, https://imedica.it/software-dentisti/software-gestione-immagini-odontoiatriche/, https://imedica.it/info-ts/, https://imedica.it/sistema-ts/, https://imedica.it/info-bluenext/ (lette il 2026-12-05 dopo la consegna); fonti del passo 2; ricerca web del 2026-12-05 (nessuna fonte tecnica pertinente).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R8). Le evidenze dei passi 2 e 3 restano valide.

- Il sito `imedica.it` (2026-12-05) non ha link a demo o installer pubblici, solo listini e brochure, già letti nel passo 3.
- **Serve:** una sessione osservata con dati fittizi, per vedere l'export Excel delle aree «Pazienti» e «Attività clinica» e la struttura su disco di MEMORIA ISO e IMAGES.net. Serve anche una risposta scritta di Infomedica su motore, export completo o tracciato e consegna su richiesta. **Sospeso:** tutte le categorie. Il portale BlueNext resta l'unica fonte documentata per gli XML delle fatture.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine prodotto, listino 2026, All Inclusive, IMAGES.net, info-ts e info-bluenext lette integralmente; nessuna demo pubblica né prova pratica eseguita, R8). Riguarda il medesimo programma Windows nelle tre infrastrutture documentate: **on-premise LAN**, **Remote App ibrida** e **Windows 365**.

### A. Ottenimento dei dati

- **Archivio completo:** nessun percorso autonomo di esportazione dell'intero archivio clinico è documentato pubblicamente; i contratti di licenza d'uso e manutenzione non sono pubblici e il motore di database non è noto [N]. Nella formula *All Inclusive* la configurazione dei backup è gestita da Infomedica; nella variante *Windows 365* la gestione dei backup è definita per studio. Non è accertato se lo studio possa accedere in autonomia ai file del database o ai backup.
- **Export parziali documentati:**
  - *Contabilità e magazzino:* export **Excel** di bilanci, registri, movimenti per cliente/fornitore, scadenzari e report magazzino (menu esatti e colonne [N]).
  - *Fatture elettroniche:* download degli **XML FatturaPA** (emesse e ricevute) dal portale **BlueNext** da parte del commercialista in sola lettura [D].
  - *Documenti e immagini:* modulistica generata in **Microsoft Word** (preventivi, fatture, estratti conto, consensi non firmati); in **IMAGES.net**, export delle immagini di un **singolo paziente** in cartella su CD (formato [N]).
- **Contesto non verificato come export (`N·app`):** le aree di analisi del controllo di gestione (Pazienti, Attività clinica, Pagamenti, Richiami) esistono a video ma non è documentato che escano su file; **MEMORIA ISO** archivia documenti e allegati in 14 formati (inclusi consensi con firma grafometrica), ma la struttura su disco e l'estrazione massiva non sono documentate. L'invio al Sistema TS è sincrono e non produce un file XML per lo studio.
- **Condizioni sconosciute:** permessi utente necessari per gli export, motore DB, eventuale cifratura («Criptazione e wiping» è tra i servizi IT della brochure), struttura su disco di MEMORIA ISO e RX LIBRARY (IMAGES.net).

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile** per tutte le categorie (motore DB, backup ed estrazione in blocco di MEMORIA ISO e IMAGES.net ignoti).
- **Percorsi parziali documentati:**
  - *Dati strutturati parziali:* soli dati contabili e di magazzino (Excel con colonne non note) e dati fiscali delle fatture XML dal portale BlueNext (cessionario e righe, senza clinica né incassi effettivi).
  - *Documenti storici consultabili:* documenti Word generati e immagini esportate su CD per singolo paziente (non praticabile per una migrazione massiva dell'archivio). L'odontogramma 3D, quando inserito nei documenti per il paziente, esce come immagine e non come dato strutturato [I].
- **Collegamenti:** non documentati su disco; MEMORIA ISO collega i file alla scheda paziente dentro l'app, ma la persistenza su filesystem è ignota [N].
- **Esclusioni vs non verificati:** nessuna categoria risulta provata come esplicitamente esclusa; agenda, cartella clinica strutturata, odontogramma, piani di cura, estrazione massiva di MEMORIA ISO (incluse firme grafometriche) e IMAGES.net restano **non verificate** [N].
- **Condizioni perché funzioni:** individuare il motore DB e l'eventuale leggibilità dei backup/archivi locali, oltre alla struttura fisica di MEMORIA ISO e IMAGES.net (R8).

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) prima di R8.
- **Ostacoli concreti già visibili dalle fonti:** architettura multi-modulo (FACILE.net + IMAGES.net + IMCEPH.net + MEMORIA ISO), firme grafometriche con metadati non descritti, servizi IT di cifratura gestiti dal fornitore, tre infrastrutture operative diverse (on-premise LAN, Remote App, Windows 365) che possono cambiare l'accesso ai file fisici, assenza di API o tracciati pubblici.

### D. Autonomia del dentista

- **Autonomia documentata:** limitata a export parziali (Excel contabilità/magazzino, documenti Word, export CD immagini per singolo paziente; XML fatture tramite accesso commercialista su BlueNext).
- **Autonomia verificata operativamente:** **nessuna** (R8).
- **Percorso plausibile:** **percorso ancora non valutabile** per l'archivio completo (in particolare per l'ambiente *Windows 365* e la formula *All Inclusive* dove la configurazione dei backup è in mano a Infomedica).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Accesso ai backup configurati dal fornitore (All Inclusive / Windows 365), chiarimento su motore DB ed eventuale estrazione di archivio, MEMORIA ISO e IMAGES.net | Vecchio fornitore (Infomedica) | **Non accertata** (la mancanza di documentazione pubblica non dimostra l'obbligo, ma nella formula All Inclusive i backup sono configurati dal fornitore) |
| Recupero XML fatture | Download massivo XML emesse/ricevute dal portale BlueNext | Commercialista / studio (accesso sola lettura) | **Documentata** per il solo percorso BlueNext |
| Interpretazione e caricamento | Dipende integralmente dai formati accertati in R8 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** una volta noto il formato, quadratura su tutte le categorie del caso 6.1, verificando esplicitamente la riconciliazione tra DB gestionale, file archiviati in MEMORIA ISO (con integrità dei documenti firmati grafometricamente) e immagini in IMAGES.net.
- **Prova decisiva che può cambiare la valutazione (R8):** una sessione osservata su FACILE.net con il caso fittizio 6.1 (per verificare se le aree di analisi «Pazienti» e «Attività clinica» si esportano in Excel e com'è strutturata su disco la cartella dati + MEMORIA ISO + IMAGES.net) e una risposta scritta di Infomedica su motore DB, accesso ai backup e condizioni di restituzione.
