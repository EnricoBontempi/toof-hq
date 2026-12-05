# TGSpeedy — verticale studio dentistico (SIRIO Informatica) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** programma per Windows con dati in una «server farm» del fornitore (client installato + dati ospitati), più il portale web TGSWeb. Un'installazione con dati nello studio non è documentata · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | SIRIO Informatica S.a.s., San Benedetto del Tronto (AP), P.IVA 01565770441; tel. 0735 568375 |
| Prodotto | TGSpeedy, suite multi-settore con verticale «Gestionale studio dentistico» |
| Architettura | «richiede solo la connessione alla rete Internet… potrai installare il software… come se fosse un qualunque programma di Windows. La sola fondamentale differenza sta nel fatto che i dati… sono ospitati presso una server farm e non rimangono in memoria nel computer» [D]. Su Mac serve Windows virtualizzato (Parallels o VirtualBox) [D] |
| Prezzo | «A partire da €99/anno», riferito alla «versione business» con sola fatturazione elettronica [D]; prezzo del verticale dentale [N] |
| Contratto | Contratto di attivazione e offerta economica firmati in originale e spediti per posta; canone annuale [D]. Testo del contratto non pubblico [N] |

**Correzione al censimento:** il censimento indicava «Cloud e installazione Windows». Le fonti descrivono **un solo modello**: un client Windows con i dati sui server del fornitore.

## 2. Prerequisiti
- Credenziali e ruolo con accesso alle maschere; il sistema gestisce ruoli e livelli di sicurezza [D]. I permessi richiesti per gli export non sono documentati [N].
- Le procedure qui sotto vengono dalla «Documentazione tecnica» pubblica (circa 85 schede). Le schede non sono datate né legate a una versione [N].

## 3. Procedura autonoma
Nessuna procedura di **backup o esportazione dell'intero archivio** è documentata. Le uscite documentate sono queste:

| Area | Menu documentato | Uscita |
|---|---|---|
| Fatture elettroniche | `Orologio > Operazioni > Funzioni contabili > Esportazioni contabili` → voce «Esporta fatture elettroniche»; filtri emesse/ricevute/entrambe e intervallo di date; opzione per i file XML dei metadati SdI [D] | Pacchetti XML (contenitore [N]) |
| Altre esportazioni contabili | Elenco delle «esportazioni disponibili» nella stessa maschera [D]; voci [N] | [N] |
| Documenti di incasso e di acquisto | `Orologio > Operazioni > Documenti di incasso > Gestione documenti di incasso` → ricerca (binocolo) → Stampa → «stampa dettagliata» verso PDF: un file PDF per documento, numerati in progressione, in una cartella a scelta [D] | PDF |
| Anagrafiche | `Tabelle > Persone > Elenco Completo Persone`: elenco con nominativo, indirizzo, ruolo, sede e recapiti, usato per e-mail/SMS/etichette [D]; esportazione su file **non documentata** [N] | — |
| Agenda | Sincronizzazione del planning con Google Calendar, per agenda e operatore, dalla data corrente in poi (`Orologio > Appuntamenti > Agende di prenotazione`; `Orologio > Tabelle > Persone > Gestione Persone` → Password → Google) [D] | Eventi Google Calendar (solo futuri) |
| Immagini DICOM | `Sistema > Importazione immagini DICOM`: le immagini DICOM di un DVD possono essere esportate come JPG [D]. Riguarda i DVD esterni, non l'archivio immagini del paziente [I] | JPG |
| Conservazione | `Orologio > Operazioni > Conservazione sostitutiva documenti elettronici`: pacchetti firmati e marcati per fatture, «modelli firmati, cartelle cliniche, file presenti nei fascicoli» [D] | Pacchetto di conservazione (formato e possibilità di estrarlo [N]) |
| Interrogazioni | «configurare le interrogazioni per l'estrazione dei dati» (pagina funzioni) [D]; uscita su file [N] | [N] |

**Fascicoli:** archivio di file di ogni tipo (foto, filmati, PDF, Excel, Word) collegati alle anagrafiche, con riconoscimento del testo [D]. Un'estrazione in blocco non è documentata [N].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | Elenco a video [D]; file [N] |
| Agenda | Google Calendar, appuntamenti futuri [D] |
| Cartella clinica, odontogramma, piani di cura, preventivi | [N] (cartelle cliniche solo nella conservazione sostitutiva [D]) |
| Fatture | XML elettroniche emesse e ricevute [D]; PDF dei documenti [D] |
| Pagamenti | PDF dei documenti di incasso [D] |
| Immagini, documenti, consensi firmati | Fascicoli e conservazione [D]; estrazione [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** telefono 0735 568375, area clienti `web.tgspeedy.it`, pagina supporto tecnico [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. L'unico servizio descritto è il **recupero in ingresso**: lo staff «dopo aver studiato il database di origine» completa il recupero «entro 5 giorni lavorativi dalla data di attivazione», di norma «dietro l'approvazione di una esplicita offerta economica» [D]. Riguarda l'importazione in TGSpeedy.
- **(c) Necessità:** **non accertata**. I dati stanno sui server del fornitore [D]. Non è documentato né un export completo self-service né un servizio di estrazione, e il contratto non è pubblico [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- Canone annuale da contratto [D]; durata, disdetta e sorte dei dati a fine contratto [N].
- Le FAQ e le pagine «Prezzi» e «Attivazione» non dicono nulla sulla restituzione dei dati [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Indice della documentazione tecnica — https://www.tgspeedy.it/documentazione-tecnica/
- Esportazione fatture elettroniche — https://www.tgspeedy.it/documentazione-tecnica/esportazione-fatture-elettroniche/
- Stampare un documento dalle maschere di elenco (PDF) — https://www.tgspeedy.it/documentazione-tecnica/stampare-un-documento-dalle-maschere-di-elenco/
- Ottenere un elenco completo persone — https://www.tgspeedy.it/documentazione-tecnica/ottenere-un-elenco-completo-persone/
- Sincronizzare il planning con Google Calendar — https://www.tgspeedy.it/documentazione-tecnica/sincronizzare-il-planning-di-tgspeedy-con-google-calendar/
- Importare immagini DICOM — https://www.tgspeedy.it/documentazione-tecnica/importare-immagini-dicom/
- Conservazione sostitutiva — https://www.tgspeedy.it/documentazione-tecnica/conservazione-sostitutiva/
- Gestire i fascicoli — https://www.tgspeedy.it/documentazione-tecnica/gestire-i-fascicoli/
- Gestionale studio dentistico (architettura) — https://www.tgspeedy.it/gestionale-studio-dentistico/
- Attivazione (contratto, recupero dati) — https://www.tgspeedy.it/attivazione-software-gestionale/
- Prezzi — https://www.tgspeedy.it/prezzi-software-gestionale/
- Funzioni — https://www.tgspeedy.it/funzioni/
- FAQ — https://www.tgspeedy.it/faq/
- Ricerca web «TGSpeedy SIRIO Informatica contratto cessazione dati»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a SIRIO Informatica: «Lo studio può esportare l'intero archivio del verticale dentale (anagrafiche, agenda, cartella, odontogramma, piani, preventivi, fatture, incassi, fascicoli e immagini, firme)? Con quali menu e formati? Le "interrogazioni" esportano in CSV/Excel? Alla cessazione consegnate il database, in che formato, con quali costi e tempi?».
2. Copia del contratto di attivazione (clausole su cessazione e restituzione).
3. Demo con dati fittizi per verificare le voci della maschera «Esportazioni contabili» e l'eventuale export delle griglie.
