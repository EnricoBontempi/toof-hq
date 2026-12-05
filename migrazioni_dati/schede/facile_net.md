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
