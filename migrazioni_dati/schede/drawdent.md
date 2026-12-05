# DrawDent Desktop / DrawDent Cloud (Il-Software.it) — scheda di esportazione (Passo 2)

**Blocco:** B · **Varianti (tenute separate):** **Desktop** (Windows, licenza perpetua, dati in locale) e **Cloud** (browser, Aruba Italia) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | DrawDent Desktop | DrawDent Cloud |
|---|---|---|
| Fornitore | il-software di Selenia Farruggia, Gravina di Catania (CT), P.IVA 05975660878 | idem |
| Prezzo | Licenza perpetua: Base €79, Intermedia €99, Avanzata €119, Premium €129; firma consensi opzionale €5,90/mese [D] | €15/mese per studio, senza applicazione IVA (regime forfettario); prova 30 giorni [D] |
| Dati | «Archivio sul PC dello studio o sulla rete locale» [D] | «Database ospitato in Italia con backup giornalieri» su infrastruttura Aruba S.p.A. [D] |
| Sistema | Windows (dalla 2000 alla 11, 32/64 bit) [D] | Browser [D] |
| Motore database | [N] | [N] |

La pagina «confronta-versioni-drawdent.html», non accessibile nel censimento (HTTP 999), è stata letta con il browser.

## 2. Prerequisiti
- **Desktop:** accesso al PC o alla cartella condivisa che contiene l'archivio [D].
- **Cloud:** account; gli accessi sono distinti per amministratore, collaboratore e segreteria [D]. Quale ruolo possa esportare non è documentato [N].

## 3. Procedura autonoma

### 3a. DrawDent Desktop
- **Backup:** «DrawDent permette di creare copie di backup degli archivi del gestionale. Le copie possono essere conservate su dischi esterni, unità di rete o cartelle sincronizzate con un servizio cloud scelto dallo studio» [D]. Menu e formato del backup [N]. Lo studio «è responsabile dell'organizzazione dei backup» [D].
- **Export parziali documentati** (menu esatti [N]):
  - Fatture elettroniche: file XML, da caricare poi su un portale esterno; DrawDent non invia allo SdI [D].
  - Sistema TS: «file Excel compatibile con la piattaforma ANDI "Brain Servizi"» [D].
  - Registro UDI: «Export automatico Excel», «esportazione dei dati» [D].
  - Stampa o salvataggio PDF di cartelle cliniche, odontogrammi, piani di cura, preventivi, consensi, ricevute e fatture [D].
- Nessuna esportazione dell'intero archivio in formato aperto è documentata [N].

### 3b. DrawDent Cloud
Nessuna esportazione completa è documentata. Export **parziali** dichiarati nella pagina prodotto (menu esatti [N]):

| Area | Uscita dichiarata |
|---|---|
| Agenda | «gli elenchi filtrati possono inoltre essere esportati in formato CSV» (filtri per paziente, periodo, operatore, sala, stato) [D] |
| Statistiche prestazioni | «esportare i risultati in formato CSV» (per categoria, paziente, operatore, stato, periodo) [D] |
| Prima Nota (movimenti) | «ricercati, filtrati, stampati ed esportati in formato compatibile con Excel» [D] |
| Registro UDI | singolo record o lista filtrata in CSV [D] |
| Preventivi, ricette, diario/timeline, note | stampa o salvataggio PDF [D] |
| Sistema TS | trasmissione diretta, con ricevute dei protocolli scaricabili [D] |

## 4. Risultato ottenuto
| Categoria | Desktop | Cloud |
|---|---|---|
| Anagrafiche | Dentro il backup (formato [N]) | Export dedicato [N] |
| Agenda | Backup [N] | CSV degli elenchi filtrati [D] |
| Cartella, odontogramma, piani di cura | PDF per stampa [D] | PDF (diario, preventivi) [D]; dati strutturati [N] |
| Preventivi | PDF [D] | PDF; prestazioni in CSV tramite statistiche [D] |
| Fatture | XML [D]; Excel per il TS [D] | Ricevute TS [D]; export fatture [N] |
| Pagamenti | [N] | Prima Nota in formato Excel [D] |
| Immagini, documenti, consensi firmati | Archiviati nella scheda paziente (PDF, Word, JPEG, radiografie) [D]; estrazione in blocco [N] | Allegati caricati manualmente [D]; estrazione [N] |

Il backup Desktop è una copia degli archivi del programma: non è documentato che un altro software possa leggerlo [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** e-mail, WhatsApp, teleassistenza (Desktop: «gratuita a vita»; Cloud: inclusa nel canone) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N]. In ingresso, per il Cloud l'assistenza «importa senza costi le anagrafiche dei pazienti da formati compatibili, come Excel o CSV. Non è previsto il trasferimento dello storico clinico, degli appuntamenti, dei documenti o delle fatture». Per il Desktop il fornitore valuta l'import «in base al formato disponibile» [D]. Riguarda l'importazione in DrawDent, non l'export.
- **(c) Necessità:** **non accertata** per entrambe le varianti. Desktop: il backup degli archivi è dichiarato come funzione dello studio [D], ma menu, formato e leggibilità esterna non sono documentati [N]. Cloud: sono documentati solo export parziali; non è noto se un export completo sia possibile da sé o tramite il fornitore [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- **Desktop:** licenza perpetua senza costi annuali; «Il software e i dati rimangono residenti sul tuo computer» [D] → il programma resta utilizzabile [I].
- **Cloud:** «può essere disdetto in qualsiasi momento, senza vincoli contrattuali o penali» [D]. Il fornitore è responsabile del trattamento ex art. 28 [D]. Contratto/DPA e sorte dei dati dopo la disdetta non sono pubblici [N].
- Le «Condizioni generali di vendita e reso» riguardano solo i software scaricabili (licenza, consegna, niente recesso) e non parlano di dati in uscita [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Confronto versioni (letto con il browser) — https://www.il-software.it/confronta-versioni-drawdent.html
- DrawDent Cloud (pagina prodotto e FAQ completa) — https://www.il-software.it/gestionale-studio-dentistico-DrawDent-Cloud.html
- DrawDent Desktop (pagina prodotto e FAQ: backup, export, import) — https://www.il-software.it/software_dentisti.htm
- Condizioni di vendita e reso — https://www.il-software.it/condizioni-vendita-reso.html

**Verifiche necessarie:**
1. Domanda a Il-Software: «Per Desktop: quale motore di database e in quale formato è il backup? Esiste un export completo in CSV/Excel? Per Cloud: lo studio può scaricare l'intero archivio (pazienti, agenda, diario, odontogramma, piani, preventivi, fatture, incassi, allegati, consensi firmati)? Cosa accade ai dati dopo la disdetta e con quali tempi e costi li consegnate?».
2. Prova gratuita Cloud di 30 giorni con dati fittizi, per verificare gli export CSV (richiede registrazione: non svolta).
3. Copia del contratto Cloud e del DPA.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** DrawDent Desktop (Windows, licenza perpetua) e DrawDent Cloud, Italia. Le due varianti sono tenute separate · **Nessuna prova svolta.** Le pagine prodotto sono state rilette il 2026-12-05. La pagina di confronto delle versioni (letta con il browser nel passo 2) non è stata riscaricata: connessione interrotta.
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

**Desktop**

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Backup | **Copia ripristinabile** degli «archivi del gestionale», conservabile su disco esterno, rete o cartella sincronizzata | Motore, file e cifratura **[N]**. Una ricerca web del 2026-12-05 non ha trovato fonti tecniche | FAQ pagina Desktop |
| Fatturazione elettronica | Documento fiscale | **XML FatturaPA** da caricare sul portale dello studio («Nei casi in cui è prevista la fattura elettronica») | Pagina Desktop |
| Sistema TS | Tracciato di scambio | «file **Excel** compatibile con la piattaforma ANDI "Brain Servizi"» | Pagina Desktop |
| Registro UDI | Elenco | «Export automatico **Excel**» | Pagina Desktop |
| Stampe | Documenti | PDF di cartelle, odontogrammi, piani, preventivi, consensi, ricevute (passo 2) | Pagina Desktop |

**Cloud**

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Agenda → ricerca | Elenco filtrato (paziente, periodo, operatore, sala, stato; futuri, passati, disdette, no-show) | **CSV** | Pagina Cloud |
| Statistiche prestazioni | Aggregato per categoria, paziente, operatore, stato, periodo | **CSV** | Pagina Cloud |
| Prima Nota (movimenti) | Elenco | «formato compatibile con Excel» | Pagina Cloud |
| Registro UDI | Singolo record o lista filtrata | **CSV** | Pagina Cloud |
| Ricette, note, diario/timeline, preventivi | Documenti | PDF | Pagina Cloud |
| Sistema TS | Trasmissione diretta; ricevute dei protocolli scaricabili | Non indicato | Pagina Cloud (passo 2) |
| Backup giornalieri del database | Copia di continuità presso il fornitore (Aruba) | Nessuna indicazione che lo studio riceva file | Pagina Cloud |

### P3.2 Struttura interna documentata

Nessun tracciato e nessuna colonna degli export CSV o Excel. Le pagine descrivono però **campi a video**, utili per sapere che cosa cercare in un campione:
- **Registro UDI (Desktop):** nome e cognome del paziente, tipo di dispositivo, codice UDI completo, data di acquisto, data dell'intervento. **(Cloud):** UDI-DI, UDI-PI, lotto, seriale, scadenza, paziente, operatore, data di utilizzo, zona clinica, consegna della tessera impianto, etichetta o QR allegati (immagine o PDF) con **hash SHA-256**.
- **Odontogramma (Cloud):** registrazioni collegate all'«elemento **FDI** o alla zona clinica»; dentizione permanente, decidua o mista; superfici, radici, canali, impianti; stati «preesistenti, cure da fare, in corso, eseguite o annullate»; collegamento automatico al Piano di cura. Esempio del fornitore: «carie MOD sul dente 26», con superfici mesiale, occlusale e distale. **(Desktop):** «codici personalizzabili» e storico per dente.
- **Prestazioni (Cloud):** archivio filtrabile per stato, categoria, operatore, «origine clinica», ambito, periodo; prezzi dedicati o sconti memorizzati nel preventivo.
- **Laboratorio (Cloud):** allegati STL, OBJ, PLY, ZIP, fotografie, PDF, dichiarazioni di conformità, ciascuno con hash SHA-256.
- **Consensi (Cloud):** firma grafica con dito o pennino, in studio o tramite link; il fornitore precisa che non è presentata come firma elettronica avanzata o digitale. **(Desktop):** documento firmato salvato «con data e ora» nella cartella del paziente.
- **Documenti (Desktop):** radiografie «con data e descrizione», PDF, Word, JPEG collegati al paziente.

### P3.3 Contenuto per categoria

| Categoria | Desktop: backup degli archivi | Desktop: XML, Excel, PDF | Cloud: CSV, Excel, PDF | Contesto: dato nel programma (Desktop e Cloud) |
|---|---|---|---|---|
| Anagrafiche | **Dg** | — | **N**: nessun export di anagrafiche citato | **N·app** |
| Agenda | **Dg** | — | **D** CSV degli elenchi filtrati (colonne N) | — |
| Anamnesi, diario, odontogramma | **Dg** | PDF di cartelle e odontogrammi **D** (documento) | PDF di diario e note **D** (documento); dati strutturati **N** | Odontogramma FDI con superfici e stati (Cloud) **N·app** |
| Prestazioni, listini, piani, preventivi | **Dg** | PDF di piani e preventivi **D** | CSV delle statistiche prestazioni **D** (aggregato); preventivi in PDF **D** | **N·app** |
| Fatture, pagamenti, scadenze | **Dg** | XML FatturaPA **S-std** (da caricare sul portale: file per lo studio **D**); Excel per ANDI Brain **D** (colonne N); ricevute PDF **D** | Prima Nota in formato Excel **D**; fatture **N** | — |
| Immagini | **Dg** | — | — | Archiviate nella scheda **N·app**; estrazione N |
| Consensi e allegati | **Dg** | PDF dei consensi **D** (documento) | — | Archiviati con data e ora (Desktop), con firma grafica (Cloud) **N·app**; estrazione N |

«Dg» per il backup del Desktop significa soltanto che il backup copia «gli archivi del gestionale». Non è elencato che cosa contenga, né è documentato che un altro programma possa leggerlo. Nel Cloud i backup giornalieri sono del fornitore e non sono consegnati allo studio. Il registro UDI esce in Excel (Desktop) e in CSV (Cloud) [D], con colonne N.

### P3.4 Collegamenti fra dati

Gli identificativi negli export non sono documentati. Il modello dichiarato (Cloud) collega paziente → odontogramma (elemento FDI, superfici) → Piano di cura → preventivo; prestazioni → operatore; dispositivo UDI → paziente, operatore, data e zona clinica; allegati → hash SHA-256. Non è noto se i CSV riportino codici del paziente o della prestazione, o solo testi [N].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Desktop: menu e file del backup (motore di database, estensione, cifratura). Si può chiedere al fornitore oppure osservare un'installazione di prova con dati fittizi.
2. Cloud: colonne dei CSV (agenda, statistiche, UDI) e della Prima Nota; esistenza di un export di anagrafiche, piani e fatture. Serve una prova di 30 giorni con dati fittizi, rimandata al passo 4.
3. Per entrambi: come si estraggono in blocco immagini, allegati e consensi firmati, e con quali nomi e metadati.

**Per dimostrare un limite effettivo:**
- Nessuna categoria è dichiarata esclusa dall'export. L'esclusione esplicita della pagina Cloud («Non è previsto il trasferimento dello storico clinico, degli appuntamenti, dei documenti o delle fatture») riguarda l'**importazione in ingresso**, non l'uscita, e non va letta come limite dell'export.
- Per sostenere che i dati clinici del Cloud non escono in forma strutturata servono la verifica 2 o una dichiarazione del fornitore.

**Fonti del passo 3 (rilette integralmente il 2026-12-05):** https://www.il-software.it/gestionale-studio-dentistico-DrawDent-Cloud.html; https://www.il-software.it/software_dentisti.htm. Ricerca web sul formato di backup: nessun risultato pertinente.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R15). Le evidenze dei passi 2 e 3 restano valide.

- `www.il-software.it` risponde con un blocco anti-bot (HTTP 999), che non è stato aggirato. Per DrawDent Cloud serve una prova di 30 giorni con account.
- **Serve, Desktop:** l'installer dimostrativo, con link diretto fornito da Il-Software, da usare in una macchina virtuale isolata, e la risposta sulla domanda del passo 2 (motore, formato del backup, export CSV/Excel). **Serve, Cloud:** la prova con dati fittizi, per vedere le colonne dei CSV (agenda, statistiche, UDI) e della Prima Nota e l'esistenza di export di anagrafiche, piani e fatture. **Per entrambi:** estrazione in blocco di immagini, allegati e consensi firmati, con nomi e metadati. **Sospeso:** tutte le categorie, per entrambe le varianti.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine Desktop, Cloud e confronto versioni lette; contratto Cloud e DPA non pubblici; nessuna prova pratica eseguita per HTTP 999 sul sito e assenza account Cloud, R15). **DrawDent Desktop** e **DrawDent Cloud** sono due prodotti distinti e vanno valutati separatamente.

### A. Ottenimento dei dati

- **DrawDent Desktop (Windows locale/LAN, licenza perpetua):** lo studio può eseguire autonomamente copie di **backup degli archivi** su disco esterno, unità di rete o cartella sincronizzata (menu e formato [N]), generare **XML FatturaPA** (da caricare manualmente sul portale dello studio), esportare **Excel** per Sistema TS (compatibile ANDI Brain Servizi) e **Excel** del registro UDI, e salvare **PDF** di cartelle, odontogrammi, piani, preventivi, consensi e ricevute [D]. Software e dati restano sul PC dello studio senza vincoli di abbonamento.
- **DrawDent Cloud (browser, infrastruttura Aruba Italia, disdetta libera senza vincoli):** nessun export completo dell'archivio è documentato (i backup giornalieri su Aruba sono del fornitore). Sono documentati export **parziali** da interfaccia (menu esatti e permessi di ruolo [N]): **CSV** agenda filtrata, **CSV** statistiche prestazioni, **Excel** Prima Nota, **CSV** registro UDI, **PDF** di diario/note/preventivi/ricette e ricevute protocolli TS. Non sono documentati export per anagrafiche, fatture, immagini, allegati laboratorio o consensi firmati. Contratto Cloud, DPA e conservazione dati post-disdetta non sono pubblici [N].
- **Condizioni sconosciute:** motore DB, formato ed eventuale cifratura del backup Desktop; colonne e chiavi dei CSV/Excel Cloud; esistenza di un export completo o consegna a fine contratto per il Cloud.

### B. Possibilità di trasferimento

- **DrawDent Desktop:**
  - *Archivio completo dal backup:* **non valutabile** (dichiarato genericamente «archivi del gestionale» **Dg**; motore, file, cifratura e inclusione di immagini/allegati ignoti [N]).
  - *Export parziali documentati:* trasferibili come dati strutturati solo XML FatturaPA (fiscale), Excel TS (ANDI Brain, colonne N) ed Excel UDI; cartelle cliniche, odontogrammi, piani, preventivi e consensi solo come **documenti PDF storici consultabili**; estrazione massiva di immagini e allegati **non verificata** [N].
- **DrawDent Cloud:**
  - *Archivio completo:* **non valutabile.** (Nota: la frase «Non è previsto il trasferimento dello storico clinico…» sulla pagina Cloud riguarda l'**importazione in ingresso**, non l'export in uscita.)
  - *Export parziali documentati:* trasferibili come **dati strutturati parziali** (colonne e presenza di ID paziente da verificare in R15) solo agenda (CSV), statistiche prestazioni (CSV — verosimilmente aggregato), Prima Nota (Excel) e registro UDI (CSV); come **documenti storici consultabili** solo PDF di diario, note, preventivi e ricette. **Non verificati [N]**: export di anagrafiche, odontogramma FDI strutturato (esiste a video `N·app`), dettaglio piani/fatture, estrazione massiva di immagini, allegati laboratorio (STL/OBJ/PLY con hash SHA-256) e consensi con firma grafica.
- **Collegamenti:** gli identificativi esposti nei CSV/Excel non sono documentati [N]; non è noto se i CSV del Cloud riportino un ID paziente univoco o solo testo (nominativo).
- **Condizioni perché funzioni:** per Desktop, ispezionare il backup in VM isolata (R15); per Cloud, verificare i CSV sulla prova di 30 giorni e chiarire con Il-Software se esista un export completo o una consegna strutturata.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **DrawDent Desktop:** **non valutabile** per l'archivio completo finché non si conoscono motore e formato del backup (R15). Costruire un importatore sui soli export parziali (XML/Excel/PDF) avrebbe difficoltà iniziale **bassa-media**, ma produrrebbe una migrazione **incompleta** (clinica solo in PDF).
- **DrawDent Cloud:** **non valutabile** per l'archivio completo. Per i soli CSV/Excel parziali documentati:
  - *Lavoro iniziale:* **basso-medio** (formati aperti CSV/Excel, ma tracciati da ricostruire da campione e possibile assenza di ID paziente che obbligherebbe a riconciliazione per nominativo); tuttavia la copertura sarebbe **gravemente incompleta** (mancano anagrafiche, clinica strutturata, odontogramma FDI, fatture e allegati).
  - *Manutenzione e lavoro ricorrente:* non valutabili per una migrazione completa; su soli CSV privi di ID, lavoro ricorrente medio per risolvere omonimie/disallineamenti.

### D. Autonomia del dentista

- **Autonomia documentata:** per **Desktop**, backup locale autonomo + export parziali XML/Excel/PDF; per **Cloud**, export autonomo di CSV/Excel/PDF parziali (senza anagrafiche né clinica strutturata documentate).
- **Autonomia verificata operativamente:** **nessuna** (R15).
- **Percorso plausibile:**
  - *DrawDent Desktop:* **ancora non valutabile** per l'archivio completo (se R15 dimostrasse un backup in formato aperto leggibile senza password, diventerebbe plausibile un flusso «tutorial + backup + caricamento»).
  - *DrawDent Cloud:* allo stato documentato è plausibile solo un export **parziale** autonomo (agenda, Prima Nota, UDI, PDF), non sufficiente per migrare lo studio; il percorso completo è **ancora non valutabile**.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati completi (Cloud) / chiarimento formato (Desktop) | Consegna dell'archivio completo nel Cloud (se non self-service) o chiarimento su formato/leggibilità del backup Desktop | Vecchio fornitore (Il-Software.it — assistenza gratuita Desktop / inclusa Cloud) | **Non accertata** (mancanza di documentazione ≠ obbligo; dipende da R15) |
| Riconciliazione e caricamento | Riconciliazione di eventuali CSV privi di ID univoco o raccolta separata di immagini/allegati/consensi | Assistenza del nuovo sistema | **Non valutabile / condizionata** agli esiti di R15 |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** per Desktop, verificare se il backup contenga anche immagini, allegati e consensi della scheda paziente; per Cloud, verificare presenza di chiavi paziente nei CSV, copertura di anagrafiche/fatture e integrità degli allegati (incluse impronte STL/OBJ/PLY e hash SHA-256).
- **Prova decisiva che può cambiare la valutazione (R15):** per **Desktop**, installare in VM isolata l'installer dimostrativo (da richiedere a Il-Software per aggirare il blocco HTTP 999) con il caso fittizio 6.1 e ispezionare il backup (motore, formato, cifratura, immagini); per **Cloud**, attivare la prova gratuita di 30 giorni sul caso 6.1 per esaminare i CSV/Excel reali e ottenere contratto/DPA e risposta scritta su un export completo.
