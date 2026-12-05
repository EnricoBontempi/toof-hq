# OrisDent (OrisLine) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** OrisDent Q (desktop/LAN), OrisDent Air (cloud), OrisDent Evo (legacy) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato da fonte del fornitore, non provato; **[P]** provato (nessuna prova in questo passo); **[I]** inferenza motivata; **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Henry Schein One Italia S.r.l., Cernusco sul Naviglio (MI), P.IVA IT11654690152 (footer `orisline.com`) |
| Varianti | **OrisDent Q**: desktop, «si installa sui computer dello studio» (brochure 2026); **OrisDent Air**: cloud; **OrisDent Evo**: nessuna pagina attuale su orisline.com (sitemap di 232 URL letta il 2026-12-05) → legacy, esistenza sul campo da verificare |
| Accesso alle fonti | `orisline.com` **ora leggibile via browser** (Playwright) il 2026-12-05; area clienti `customersarea.orisline.com` con login (Aggiornamenti, Supporto, «Useful Documents») [D: riservata] |

## 2. Prerequisiti
[N] per tutte le varianti: nessun documento pubblico descrive utenti, permessi o moduli necessari per esportare. Per Q, accesso al computer/server dello studio plausibilmente necessario per qualsiasi copia del database [I].

## 3. Procedura autonoma
**Nessuna procedura di esportazione pubblicamente documentata** per Q, Air o Evo.
Ricerche svolte il 2026-12-05:
- Pagine prodotto `software-per-dentisti-orisdent-q/`, `gestionale-studio-dentistico-cloud/`, `protezione-e-sicurezza-dei-dati/`, `orissafe-cyber-security-studio-dentistico/`, `supporto-tecnico-orisline-e-formazione/`, blog `cambiare-software-gestionale-studio-dentistico-estate/` e `proteggi-i-dati-dello-studio-dentistico/`: parlano di «backup automatico remoto», «backup automatico e ripristino rapido», OrisSafe (MDR/cyber security), migrazione **in ingresso**; nessun export.
- Brochure `OrisDentQ_brochure.pdf` e `OrisDentAir_brochure.pdf` (Infodent, 2026-07): solo «Remote Backup».
- Ricerche web su «OrisDent esportare / export / Excel / Data Act»: nessun risultato pertinente.
- Scheda MedicalExpo (snippet «DB SQL crittografato», «portabilità GDPR»): ancora HTTP 403 Cloudflare anche via browser → **non verificata**.

Funzioni da cui potrebbero derivare export parziali (non documentati come tali): fatturazione elettronica XML e invio Sistema TS [D: esistono], *Business Monitor* (analisi), OrisPaperless (conservazione documenti firmati) [D: esistono]; formati di uscita [N].

## 4. Risultato ottenuto
[N] per tutte le categorie. Unico output plausibile documentato indirettamente: XML delle fatture elettroniche [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** canali: pagina contatti orisline.com; area clienti; tel. +39 02 89617547 (brochure); `support@orisline.com` e +39 02 36740690 (snippet, non verificati).
- **(b) Estrazione:** la pagina supporto elenca tra i servizi «**backup da remoto, installazione, trasferimento dati** e aggiornamenti» [D]. Non specifica se «trasferimento dati» includa la consegna di un export a terzi [N].
- **(c) Necessità:** **non accertata** per tutte le varianti. Manca documentazione pubblica di backup o export (la documentazione è nell'area clienti riservata) e non sono pubblici contratto di licenza/SaaS e DPA [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Non documentate (password, cifratura del DB, scadenze dopo disdetta). La cifratura del database SQL è citata solo in snippet di terzi non verificati.

## 8. Evidenze e lacune
**Fonti consultate integralmente (2026-12-05):**
- https://orisline.com/it/software-per-dentisti-orisdent-q/
- https://orisline.com/it/gestionale-studio-dentistico-cloud/
- https://orisline.com/it/protezione-e-sicurezza-dei-dati/
- https://orisline.com/it/supporto-tecnico-orisline-e-formazione/
- https://orisline.com/it/cambiare-software-gestionale-studio-dentistico-estate/ (09.07.2026)
- https://customersarea.orisline.com/ (pagina di login)
- Sitemap `https://orisline.com/post-sitemap.xml`, `page-sitemap.xml`, `news-sitemap.xml`
- Brochure: https://www.infodent.it/sites/default/files/2026-07/OrisDentQ_brochure.pdf, https://www.infodent.it/sites/default/files/2026-07/OrisDentAir_brochure.pdf

**Non accessibile:** https://www.medicalexpo.com/prod/orisline/product-118207-925437.html (403 anche via browser headless); https://infodent.it/sites/default/files/approfondimenti/2024-07/OrisDent-brochure-exe.pdf (403).

**Verifiche necessarie:**
1. Domande a Henry Schein One Italia, separate per Q e Air: «Quali dati può esportare lo studio da solo e da quali menu? Su richiesta, consegnate l'archivio completo (anagrafiche, agenda, diario, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti firmati)? In quale formato, con quale costo e attesa? Il database di OrisDent Q è cifrato e con quale motore?».
2. Contratto di licenza Q, contratto SaaS Air e DPA (clausole di restituzione/Data Act) → richiesta documentale o copia da studio cliente.
3. Sessione osservata su OrisDent Q/Air con archivio di prova per cercare export da elenchi/report.
4. Accertare se OrisDent Evo sia ancora installato negli studi e se esistano percorsi diversi.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** OrisDent Q (desktop/LAN), Air (cloud), Evo (legacy), Italia · **Nessuna prova svolta.**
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

Nessun percorso di estrazione è documentato pubblicamente (passo 2), quindi non c'è un pacchetto da descrivere per nessuna variante.

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| «Backup automatico remoto» / «Remote Backup» | Copia di continuità presso il fornitore | [N]: nessuna indicazione che lo studio riceva file | Pagine prodotto e brochure 2026 (passo 2) |
| «Trasferimento dati» tra i servizi di assistenza | Servizio | [N] | Pagina supporto (passo 2) |
| Fatture elettroniche / Sistema TS | Documenti fiscali | FatturaPA [I] (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); export dal programma non documentato | Funzione dichiarata (passo 2) |
| Database di OrisDent Q | — | Motore e cifratura [N]. «DB SQL crittografato» resta uno snippet di MedicalExpo non verificato (pagina con HTTP 403); una ricerca del 2026-12-05 ha trovato un'altra scheda MedicalExpo di OrisDent Q (`medicalexpo.com/prod/orisline-group/product-72610-1082049.html`), **solo come risultato**, senza contenuto letto | Snippet |

### P3.2 Struttura interna documentata

Nessuna. Nessuno schema, tracciato o campione pubblico.

### P3.3 Contenuto per categoria

Tutte le categorie, per tutte le varianti: **N**. Unica eccezione plausibile ma non documentata come export: fatture in FatturaPA [I].

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Risposta scritta di Henry Schein One Italia, separata per Q e Air: formati ottenibili, motore e cifratura del database di Q, eventuale dizionario dati o tracciato di export.
2. Sessione osservata con dati fittizi su Q e su Air: menu di stampa ed export di elenchi e report, file prodotti.
3. Documenti dell'area clienti («Useful Documents») se resi disponibili dallo studio.

**Per dimostrare un limite effettivo:** nessuna fonte permette oggi di dire che una categoria sia esclusa. Servono gli stessi elementi dei punti 1–2.

**Confronti Infodent (letti dopo il checkpoint 1):** 8-9/2024 (`infodent.it/sites/default/files/2024-09/confronti/INFO_gest_dastudio.pdf`) e 8-9/2025 (`dev.infodent.it/sites/default/files/2025-09/confronti/…`), dichiarazioni del fornitore. Nessuna riga su formati di export o backup. Per le immagini dichiarano «Acquisizione delle immagini, foto RX nella cartella del paziente» (Air) e «Acquisizione diretta delle immagini, foto, RX, nell'album del paziente» (Q): le immagini sono gestite nel programma, ma come e se si esportino resta [N].

**Dichiarazione di terzi trovata al checkpoint 8 (non verificata):** un articolo del blog di Hydradent, concorrente, del 07/05/2026 (https://hydradent.com/blog/passare-da-orisdent-a-gestionale-cloud) afferma: «OrisDent permette l'export dei dati in vari formati. La procedura standard: Da menu OrisDent → Strumenti → Esportazione dati → Formato CSV (consigliato) o XML», con selezione di «anagrafica + storico cure + fatture» e intervallo temporale. Non indica la variante (Q, Air, Evo) né la versione e non mostra schermate. Henry Schein One non documenta pubblicamente questo menu. La frase va trattata come **indizio da verificare** (sessione osservata, domanda al fornitore), non come procedura documentata: non cambia i codici N di questa sezione né il passo 2.

**Aggiornamento dopo la consegna (2026-12-05):** dopo l'aggiunta di `orisline.com` all'ambiente, il sito ha risposto quasi sempre HTTP 520 (errore lato server, anche su `robots.txt` e sulle mappe del sito), con una sola risposta positiva isolata. Nessuna pagina è stata letta. Non si è insistito oltre tre tentativi distanziati. L'area clienti `customersarea.orisline.com` resta fuori ambito (richiede credenziali).

**Fonti del passo 3:** ricerche web del 2026-12-05 su database e formati di OrisDent (nessuna fonte tecnica pertinente); fonti del passo 2.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R3). Le evidenze dei passi 2 e 3 restano valide.

- La home page `orisline.com` (2026-12-05) non ha link a demo o download pubblici. L'area clienti («Useful Documents») è riservata.
- **Serve:** una sessione osservata su Q e su Air con dati fittizi, e una risposta scritta di Henry Schein One Italia, separata per le due edizioni, su formati, motore, cifratura e tracciati. **Controllo:** menu di export ed elenchi, caso fittizio comune. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (nessun export documentato dal fornitore; documentazione nell'area clienti riservata `customersarea.orisline.com`; contratti non pubblici; nessuna prova eseguita, R3). Vanno tenute separate **OrisDent Q** (desktop/LAN), **OrisDent Air** (cloud) e **OrisDent Evo** (legacy).

### A. Ottenimento dei dati

- **Tutte le varianti (Q, Air, Evo):** nessuna procedura autonoma di esportazione è pubblicamente documentata da Henry Schein One Italia. Le pagine pubbliche e le brochure 2026 citano solo «backup automatico remoto» (continuità presso il fornitore) e un servizio generico di «trasferimento dati» senza specificare se copra l'esportazione verso terzi.
- **Indizio di terzi non verificato:** un articolo del blog di un concorrente (Hydradent, 07/05/2026) cita un menu `Strumenti → Esportazione dati → CSV o XML` («anagrafica + storico cure + fatture»), senza indicare variante né versione e senza schermate; non è confermato dal fornitore e non costituisce procedura documentata.
- **Differenze tra varianti:** per **OrisDent Q** (installato sui PC/server dello studio) lo studio ha accesso fisico alla macchina locale, ma posizione dei file, motore DB e cifratura non sono verificati (lo snippet MedicalExpo «DB SQL crittografato» non è stato verificato su fonte primaria). Per **OrisDent Air** (cloud) i dati risiedono presso il fornitore e non sono noti né menu di export né clausole contrattuali/Data Act. Per **OrisDent Evo** non è nemmeno confermata la diffusione attuale sul campo.
- **Condizioni sconosciute:** permessi, menu reali, formati, costi, tempi, finestre post-disdetta, motore e cifratura del DB, disponibilità del download XML delle fatture.

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le varianti e per tutte le categorie (anagrafiche, agenda, clinica, odontogramma, piani/preventivi, fatture/pagamenti, immagini, consensi/OrisPaperless).
- **Documenti parziali ipotizzati:** la presenza di fatturazione elettronica (inferenza [I], download non documentato) non equivale a una migrazione e coprirebbe al massimo dati fiscali parziali. Anche se l'indizio di terzi (`Strumenti → Esportazione dati`) venisse confermato, riguarderebbe comunque solo anagrafica, storico cure e fatture, lasciando aperte agenda, odontogramma, album immagini e documenti firmati OrisPaperless.
- **Esclusioni vs non verificati:** nessuna categoria risulta esplicitamente esclusa; l'assenza totale di evidenze pubbliche mantiene tutte le categorie come **non verificate** [N].
- **Condizioni perché funzioni:** accertare l'esistenza di un export strutturato o di un database leggibile/decifrabile per ciascuna variante (Q, Air, Evo) e chiarire come siano archiviati e collegati album immagini e documenti OrisPaperless.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) per assenza di dati su formato, schema e accesso.
- **Ostacoli potenziali da verificare:**
  - separazione tra edizione desktop/LAN (Q), cloud (Air) e legacy (Evo), potenzialmente con meccanismi e formati diversi;
  - possibile cifratura del database SQL di OrisDent Q (da confermare: se confermata senza export strutturato, bloccherebbe la lettura diretta dei file locali);
  - assenza di API o schemi pubblici documentati;
  - gestione separata di immagini/RX nell'album paziente e documenti firmati in OrisPaperless.

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna.
- **Autonomia verificata operativamente:** **nessuna** (R3).
- **Percorso plausibile:** **percorso ancora non valutabile** per Q, Air ed Evo. Non ci sono elementi per stabilire se il dentista possa esportare autonomamente da menu, se serva un'estrazione dal fornitore o se sia possibile un caricamento guidato.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Accesso ai documenti «Useful Documents», chiarimento su export da UI o richiesta formale di consegna dell'archivio (specie per Air e per eventuale DB cifrato di Q) | Studio (accesso area clienti) / Vecchio fornitore (Henry Schein One Italia) | **Non accertata** (la mancanza di documentazione pubblica non prova che l'assistenza del fornitore sia obbligatoria) |
| Interpretazione / caricamento | Dipende integralmente dai formati ottenibili | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** non definibili finché non si conosce il formato di uscita; dovranno comunque verificare copertura e collegamenti di tutte le categorie del caso 6.1, distinguendo database principale, album immagini/RX e archivio documentale/OrisPaperless.
- **Prova decisiva che può cambiare la valutazione (R3):** una sessione osservata con dati fittizi (caso 6.1) su **OrisDent Q** e su **OrisDent Air** (per verificare anche l'indizio `Strumenti → Esportazione dati`), l'esame dei documenti dell'area clienti («Useful Documents») e una risposta scritta di Henry Schein One Italia separata per Q, Air (ed eventuale Evo) su formati di export, motore DB, cifratura e condizioni contrattuali di restituzione.
