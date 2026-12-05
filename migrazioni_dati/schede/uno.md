# UNO — UNO Gestione Studio (Dental Trey) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** UNO desktop/LAN Windows; app *UNO Segreteria Digitale*; modulo cloud *My Business Cloud* (KPI) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Dental Trey S.r.l., P.IVA 01306980408 (gruppo Henry Schein) |
| Prodotto | UNO (piani commerciali in `scegli-il-tuo-piano/`) |
| Ambiente | Installazione locale; il portale `dentaltrey-uno.it` è **ora leggibile via browser** (2026-12-05) |
| Motore database | [N] (l'ipotesi SQL Server di ricerche precedenti resta non verificata) |

## 2. Prerequisiti
- Contratto di assistenza e aggiornamento per Live Update, assistenza telefonica (Standard/Gold Care), teleassistenza [D].
- *My Business Cloud* è un modulo opzionale in alcuni piani (asterisco nella tabella piani) [D].

## 3. Procedura autonoma
Nessuna procedura di esportazione dell'archivio è documentata pubblicamente.
Export parziale documentato:
- **My Business Cloud — sezione Statistiche/report:** «I report sono facilmente visualizzabili e gestiti come un foglio elettronico (ordinamenti, filtri ecc.) e **possono essere esportati nei principali formati standard**» [D]; analisi su appuntamenti, prestazioni, stato preventivi, pazienti; riassunto di Agenda, Cartella Clinica, Contabilità Paziente e Prima Nota per singolo paziente [D]. Formati esatti e campi [N]. Sono aggregazioni/analisi, non l'archivio [I].
- Il piano include «Reports statistici», «Analisi contabili» [D] (export [N]).
- Fatturazione elettronica e invio Sistema TS (XML) [D: funzioni esistono].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche, agenda, preventivi, prestazioni | Solo come report/statistiche MBC esportabili («formati standard») [D] |
| Cartella clinica, odontogramma, immagini, documenti firmati | Nessun export documentato [N] |
| Fatture | XML elettronico [I] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** Customer Care UNO, numero verde **800-213730 opzione 2**; ticket da UNO o e-mail (Standard), operatore diretto (Gold Care); teleassistenza integrata in UNO; assistenza on-site [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. La pagina «Migrazione dati» (`conversione-dati/`) riguarda l'importazione **in UNO** [D]. MBC: «Gli studi possono richiedere a Dental Trey la realizzazione di analisi specifiche» [D]: non è un servizio di export.
- **(c) Necessità:** **non accertata**. Mancano documentazione su export dell'archivio, motore del database e backup, e il contratto di licenza/assistenza [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Contratto di licenza/assistenza e condizioni su restituzione dati non pubblici (le condizioni di vendita di `dentaltrey.it` riguardano forniture dentali) [N].

## 8. Evidenze e lacune
**Fonti (browser, 2026-12-05):**
- https://www.dentaltrey-uno.it/ (mappa link)
- https://www.dentaltrey-uno.it/assistenza/
- https://www.dentaltrey-uno.it/software-per-dentisti/my-business-cloud/
- https://www.dentaltrey-uno.it/software-per-dentisti/amministrazione/
- https://www.dentaltrey-uno.it/scegli-il-tuo-piano/
- https://www.dentaltrey-uno.it/software-per-dentisti/gdpr/
- https://unoblog.dentaltrey.it/backup-3-2-1-nello-studio-dentistico-una-difesa-concreta-contro-il-ransomware (generico, nessuna procedura UNO)
- Ricerca web su UNO + SQL Server/backup/esportazione: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Dental Trey: «Lo studio può esportare da UNO anagrafiche, agenda, diario clinico, odontogramma, piani/preventivi, fatture, pagamenti, immagini e documenti? Da quali menu e in quali formati? In alternativa fornite l'archivio completo (database o tracciati) su richiesta, con quali costi e tempi? Quale motore di database usa UNO?».
2. Sessione osservata su UNO con dati fittizi: menu report/stampe, formati dei report MBC.
3. Contratto di licenza e assistenza: clausole su restituzione dei dati e cessazione.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** UNO desktop/LAN e modulo My Business Cloud, Italia · **Nessuna prova svolta.**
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
| Report di My Business Cloud | Analisi e aggregati (appuntamenti, prestazioni, stato dei preventivi, pazienti; riepilogo per paziente di agenda, cartella clinica, contabilità e prima nota) | «esportati nei principali formati standard» [D]; formati e colonne [N] | Pagina My Business Cloud (passo 2) |
| Fatture elettroniche / Sistema TS | Documenti fiscali | FatturaPA [I] (**S-std** solo se il file è prodotto); file scaricabili dallo studio [N]; vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Funzione dichiarata |
| Database del programma | — | Motore, posizione e cifratura [N] (l'ipotesi SQL Server di ricerche precedenti resta non verificata; nessuna fonte trovata il 2026-12-05) | — |

### P3.2 Struttura interna documentata

Nessuna. «Principali formati standard» non identifica né formato né tracciato.

### P3.3 Contenuto per categoria

| Categoria | Report My Business Cloud | Altri percorsi |
|---|---|---|
| Anagrafiche | **D** (analisi pazienti) | **N** |
| Agenda | **D** (analisi appuntamenti; riepilogo per paziente) | **N** |
| Anamnesi, diario, odontogramma | Riepilogo «Cartella Clinica» per paziente **D** (contenuto N) | **N** |
| Prestazioni, piani, preventivi | Prestazioni e stato dei preventivi **D** (aggregati) | **N** |
| Fatture, pagamenti | Contabilità paziente e prima nota **D** | XML FatturaPA [I], file per lo studio **N** |
| Immagini | **N** | **N** |
| Consensi, documenti | **N** | **N** |

Sono analisi e riepiloghi, non l'archivio: anche dove la categoria è «dichiarata», non è dichiarato che il report contenga i singoli record.

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Sessione osservata con dati fittizi: report MBC esportati (formato, colonne, livello di dettaglio: aggregato o per record).
2. Risposta scritta di Dental Trey: motore del database, eventuale export completo o tracciato, consegna dell'archivio su richiesta.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie; servono gli elementi 1–2.

**Aggiornamento dopo la consegna (2026-12-05):**
- Gli host di Dental Trey sono stati aggiunti all'ambiente, ma il `robots.txt` di `www.dentaltrey-uno.it` vieta la lettura a tutti i client tranne Googlebot e Bingbot (`User-agent: *` / `Disallow: /`). Il sito non è stato letto, nemmeno la pagina `conversione-dati/` (servizio di import in UNO, vedi passo 2).
- Sul blog `unoblog.dentaltrey.it`, che il robots.txt consente, l'articolo sul backup 3-2-1 è una guida generica: dice che anagrafiche, agenda, cartelle, radiografie, preventivi, consensi e contabilità «possono dipendere dai sistemi informatici», ma non descrive il backup né i formati di UNO.
- I codici restano invariati.

**Fonti del passo 3:** https://unoblog.dentaltrey.it/backup-3-2-1-nello-studio-dentistico-una-difesa-concreta-contro-il-ransomware (letta il 2026-12-05 dopo la consegna); `https://www.dentaltrey-uno.it/robots.txt` (letto); fonti del passo 2; ricerche web del 2026-12-05 su database e formati di UNO (nessuna fonte pertinente); confronto Infodent 8-9/2024 (`infodent.it/sites/default/files/2024-09/confronti/INFO_gest_dastudio.pdf`, letto: UNO è tra i prodotti, ma la tabella non ha righe su export o formati).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R5). Le evidenze dei passi 2 e 3 restano valide.

- Il `robots.txt` di `www.dentaltrey-uno.it` esclude i client automatici diversi da Google e Bing, e la regola è stata rispettata. Non risultano demo pubbliche.
- **Serve:** una sessione osservata con dati fittizi, per vedere i report MBC esportati (formato, colonne, dettaglio per record o aggregato), e una risposta scritta di Dental Trey su motore, export completo o tracciato e consegna su richiesta. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine pubbliche di `dentaltrey-uno.it` lette via browser al passo 2; articolo generico su `unoblog.dentaltrey.it`; nessuna documentazione tecnica pubblica né demo, R5).

### A. Ottenimento dei dati

- **Archivio UNO Desktop/LAN:** nessun percorso di esportazione dell'archivio completo né di backup è pubblicamente documentato. Il contratto di licenza/assistenza software non è pubblico (le condizioni di vendita su `dentaltrey.it` riguardano solo le forniture dentali). Lo studio dispone fisicamente del PC/server LAN su cui è installato UNO, ma motore di database (l'ipotesi SQL Server di ricerche precedenti non ha fonte primaria), posizione dei file, backup ed eventuale cifratura sono ignoti [N].
- **Modulo My Business Cloud (MBC):** opzionale in alcuni piani commerciali [D]; documenta che i report statistici e di analisi «possono essere esportati nei principali formati standard» (menu, formati esatti e colonne non specificati [N]).
- **Fatture elettroniche / TS:** funzioni dichiarate, ma il download dei file XML per lo studio non è documentato [N].
- **Stato verifica:** nessuna prova eseguita (`robots.txt` esclude client automatici; nessuna demo pubblica, R5).

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile** per tutte le categorie (anagrafiche, agenda, cartella clinica, odontogramma, piani/preventivi, fatture/pagamenti, immagini, documenti/consensi, dati dell'app companion *UNO Segreteria Digitale*).
- **Report My Business Cloud (unico output esportabile documentato):** riguardano analisi su appuntamenti, prestazioni, stato preventivi, pazienti e un riassunto per singolo paziente di agenda, cartella clinica, contabilità e prima nota. Si tratta di **analisi e riepiloghi** (non è nemmeno accertato se esportino righe di dettaglio o solo aggregati) e **non** sostituiscono l'archivio strutturato, l'odontogramma, le immagini o i documenti firmati.
- **Esclusioni vs non verificati:** nessuna categoria risulta esplicitamente esclusa; tutte restano **non verificate** [N].
- **Condizioni perché funzioni:** accertare il motore del database locale, la presenza o assenza di cifratura/credenziali bloccanti, l'eventuale esistenza di un export strutturato da interfaccia o di un servizio di estrazione Dental Trey.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) per completa assenza di dati su formato, schema e accesso.
- **Ostacoli potenziali da verificare:** motore di database ignoto, possibile cifratura, assenza di documentazione pubblica o API, eventuale separazione degli allegati tra server LAN UNO e companion tablet *UNO Segreteria Digitale*, dipendenza dal modulo opzionale MBC per i report.

### D. Autonomia del dentista

- **Autonomia documentata:** limitata alla dichiarata esportabilità di report/analisi da *My Business Cloud* (solo se attivo nel piano; procedura esatta non documentata).
- **Autonomia verificata operativamente:** **nessuna** (R5).
- **Percorso plausibile:** **percorso ancora non valutabile** per l'archivio completo.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Chiarimento su export da UI, motore DB, backup o eventuale consegna dell'archivio completo | Vecchio fornitore (Dental Trey, Customer Care / teleassistenza) | **Non accertata** (la mancanza di documentazione pubblica non dimostra che l'assistenza sia obbligatoria; l'esistenza del servizio di *conversione in ingresso* non implica un servizio in uscita) |
| Interpretazione e caricamento | Dipende integralmente dal formato accertato in R5 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verifica del livello di dettaglio effettivo dei report MBC (aggregati vs record) e, una volta individuato il percorso di estrazione del database o dell'export, quadratura completa sul caso fittizio 6.1 (includendo imaging 2D/3D e documenti di *Segreteria Digitale*).
- **Prova decisiva che può cambiare la valutazione (R5):** una sessione osservata su UNO e *My Business Cloud* popolati con il caso fittizio 6.1 (per verificare menu, formati dei report e struttura della cartella dati locale) e una risposta scritta di Dental Trey su motore del database, cifratura, eventuale export completo e condizioni contrattuali di restituzione.
