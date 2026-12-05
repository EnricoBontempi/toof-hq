# MIND (ANDILAB / ANDI) — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante:** 100% cloud (web `mind.andi.it` + app iOS/Android) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | ANDILAB S.r.l., P.IVA 01619590290 (collegata ad ANDI) |
| Prodotto | MIND, abbonamento **€1.800/anno** IVA esclusa, rinnovo automatico; sconto soci ANDI [D] |
| Hosting | Amazon AWS, Spazio Economico Europeo; backup giornaliero dell'intera banca dati da parte di ANDILAB (T&C §2.3) [D] |
| Contratto | **«Termini e Condizioni di utilizzo del servizio MIND», ultimo aggiornamento 09/09/2025** — PDF pubblico, linkato dalla pagina prezzi (non individuato nel censimento) |

## 2. Prerequisiti
Abbonamento attivo; profili utente con permessi configurabili [D]. Permessi necessari per eventuali export [N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata pubblicamente** (sito, FAQ, pagina funzionalità, T&C). Funzioni con uscita documentata: fatture elettroniche e invio Sistema TS con report di esito [D]; «Statistiche e reportistica di studio» [D] (export [N]).

**Vincolo rilevante per percorsi alternativi:** T&C §8 vieta di «Accedere, monitorare o copiare i Servizi o i contenuti mediante strumenti automatizzati (es. robot, spider, scraper, data mining, ecc.)» e di «Accedere o manomettere aree non pubbliche» [D] → l'estrazione automatizzata dall'interfaccia web non è un percorso contrattualmente ammesso. Nessuna API pubblica documentata [N].

## 4. Risultato ottenuto
[N] per tutte le categorie, salvo fatture XML/STS [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** inclusa nell'abbonamento (telefono, chat, e-mail); per problemi «non imputabili ad ANDILab» costi aggiuntivi **fino a €100/ora** (T&C §2.2) [D], senza indicare se un'estrazione per migrazione rientri in questa voce [N]. Canali: `mind@andilabsrl.it`, PEC `andilabsrl@pec.it`, tel. 0425 1600105, WhatsApp 377 5927906.
- **(b) Estrazione in uscita:** nessun servizio documentato. Alla risoluzione: «ANDILab srl **non ha l'obbligo di mantenere, memorizzare o trasferire alcun dato relativo agli account** dell'Utente. I dati memorizzati all'interno di MIND… seguono… la disciplina… stabilita nell'atto di **Nomina a responsabile esterno ex articolo 28 GDPR** (modello standard fornito alla sottoscrizione)» (§13.3) [D]. La restituzione dipende quindi dal DPA, che non è pubblico [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione di funzioni di export e il testo del DPA [N]. Il divieto di estrazione automatizzata (§8) esclude lo scraping come alternativa contrattualmente ammessa [D].

## 6. Costi e tempi
Non documentati per l'estrazione (eventuale tariffa oraria massima €100 se considerata assistenza non imputabile).

## 7. Condizioni pratiche
- Disdetta in qualsiasi momento con **preavviso di 14 giorni** via e-mail/PEC (§10.2, §13.2); cancellazione account anche «tramite le funzioni dei Servizi» (§13.2) [D].
- A fine contratto ANDILAB non può più usare i dati; cancellazione allo scadere del periodo di custodia previsto per legge (§11.5) [D].
- Per l'ingresso in MIND, il cliente deve fornire i dati del vecchio gestionale «in un formato idoneo all'acquisizione automatizzata» (§11.4): clausola speculare che mostra l'aspettativa che sia il vecchio fornitore a consegnare il database [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- T&C MIND 09/09/2025 (letti integralmente) — https://mindresources.andi.it/documenti/legal/MIND_TERMINI_E_CONDIZIONI_09_09_25.pdf (§2.2, §2.3, §8, §10.2, §11.4–11.5, §13.2–13.3)
- Prezzi — https://mindgestionaleodontoiatrico.andi.it/piani-e-prezzi/
- FAQ (testo completo degli accordion) — https://mindgestionaleodontoiatrico.andi.it/faq/
- Funzionalità — https://mindgestionaleodontoiatrico.andi.it/funzionalita/
- Login applicazione — https://mind.andi.it/

**Verifiche necessarie:**
1. Domanda ad ANDILAB: «Esiste in MIND una funzione di esportazione (pazienti, agenda, cartelle e schede dentali, piani/preventivi, fatture, pagamenti, documenti FEA, immagini)? Su richiesta consegnate l'intero archivio, in quale formato, con quali costi e tempi, e fino a quando dopo la disdetta?».
2. Copia del modello di nomina a responsabile ex art. 28 (clausole di restituzione).
3. Sessione osservata su account di prova (demo prenotabile) con dati fittizi.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** MIND, cloud, Italia; T&C 09/09/2025 · **Nessuna prova svolta.**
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
| Fatture elettroniche e invio Sistema TS | Documenti fiscali | FatturaPA [I]; vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md). Export dal programma non documentato | Funzioni dichiarate (passo 2) |
| «Statistiche e reportistica di studio» | Report | Export e formato [N] | Pagina funzionalità |
| Restituzione a fine contratto | Secondo il DPA art. 28, non pubblico | [N] | T&C §13.3 |
| API | — | Nessuna API pubblica documentata [N]; estrazione automatizzata dall'interfaccia vietata (T&C §8) | T&C |
| Radiografie | Immagini | Le immagini possono restare «archiviate localmente sul computer dello studio»; si può «selezionare quali immagini caricare in cloud» [D]. Inferenza [I]: un'estrazione dal solo cloud potrebbe non comprendere tutte le radiografie | News «gestione radiografie» (letta dopo la consegna) |
| Import da altro gestionale | Servizio del fornitore **in entrata** | Lo studio esporta dal vecchio gestionale, poi il team MIND fa un «controllo preventivo di importabilità» e carica «anagrafiche dei pazienti, piani di cura e storico clinico»; primo import incluso nel canone [D]. Non è un percorso di uscita da MIND | FAQ e pagina funzionalità (lette dopo la consegna) |

### P3.2 Struttura interna documentata

Nessuna.

### P3.3 Contenuto per categoria

Tutte le categorie: **N**. Le funzioni del programma (cartella, piani, radiografie, documenti firmati) sono **N·app**: nessun percorso di uscita documentato le contiene. Fatture: FatturaPA solo come ipotesi [I], e un download dei file non è documentato. La restituzione a fine contratto rinvia al DPA non pubblico: non c'è neppure una promessa generica da segnare **Dg**.

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Testo del DPA art. 28 (formato e contenuto della restituzione).
2. Account di prova con dati fittizi (demo prenotabile): funzioni di export e formati.
3. Risposta scritta di ANDILAB su formato e contenuto di un'estrazione completa.

**Per dimostrare un limite effettivo:** la clausola §13.3 («nessun obbligo di… trasferire») riguarda l'obbligo contrattuale, non il formato. Nessuna categoria risulta esclusa dalle fonti.

**Aggiornamento dopo la consegna (2026-12-05):**
- Dopo l'aggiunta degli host `*.andi.it` di MIND sono state lette la FAQ, le funzionalità, i prezzi e tre notizie (radiografie, app MINDrive, scanner intraorali).
- La FAQ dichiara «backup automatici quotidiani» e «crittografia avanzata» [D]. Non contiene domande sull'export dei dati da MIND né sulla restituzione a fine contratto.
- `mind.andi.it` è l'applicazione, con accesso: non è stata usata. `mindresources.andi.it` risponde HTTP 403.
- I codici N restano. Le categorie che il servizio di import in entrata dichiara di trattare (anagrafiche, piani, storico clinico) indicano come MIND organizza i dati, non che cosa lo studio possa esportare.

**Fonti del passo 3:** https://mindgestionaleodontoiatrico.andi.it/faq/, https://mindgestionaleodontoiatrico.andi.it/funzionalita/, https://mindgestionaleodontoiatrico.andi.it/piani-e-prezzi/, https://mindgestionaleodontoiatrico.andi.it/news/gestione-radiografie-scheda-rx-digitale-studio-odontoiatrico-mind/ (lette il 2026-12-05 dopo la consegna); fonti del passo 2; ricerca web del 2026-12-05 (nessuna documentazione tecnica di export).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R11). Le evidenze dei passi 2 e 3 restano valide.

- Servizio riservato ai soci ANDI, con demo su prenotazione: non prenotata, perché nessun account può essere creato senza incarico.
- **Serve:** il testo del DPA (art. 28: formato e contenuto della restituzione), un account dimostrativo con dati fittizi e una risposta scritta di ANDILAB su formato e contenuto di un'estrazione completa. **Controllo:** funzioni di export sul caso fittizio comune. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (T&C 09/09/2025 letti integralmente; pagine FAQ, funzionalità, prezzi e news radiografie lette; DPA art. 28 non pubblico; nessuna prova pratica eseguita, R11). Variante unica: **100% cloud SaaS** (AWS SEE + app iOS/Android).

### A. Ottenimento dei dati

- **Percorso autonomo:** nessuna procedura di esportazione dell'archivio né API pubblica è documentata pubblicamente. Fatture elettroniche, invio Sistema TS e «Statistiche e reportistica di studio» esistono come funzioni, ma il download dei file non è documentato [N].
- **Vincoli contrattuali rilevanti (T&C 09/09/2025):**
  - **divieto di estrazione automatizzata (§8):** vieta di copiare o estrarre dati con strumenti automatizzati/scraper, escludendo percorsi automatizzati non autorizzati sull'interfaccia web [D];
  - **restituzione a fine contratto (§13.3):** alla risoluzione ANDILAB «non ha l'obbligo di mantenere, memorizzare o trasferire alcun dato» dell'account e rinvia al **DPA ex art. 28 GDPR** (fornito alla sottoscrizione, **non pubblico**) [D];
  - **disdetta (§10.2, §13.2):** preavviso di **14 giorni** via email/PEC; nessuna finestra di accesso post-cessazione è documentata pubblicamente;
  - **costi di assistenza (§2.2):** assistenza ordinaria inclusa (€1.800/anno IVA escl.), ma fino a **€100/ora** per problemi «non imputabili ad ANDILab» (applicabilità a un'estrazione dati non chiarita [N]).
- **Radiografie su PC locale:** la documentazione ufficiale indica che le immagini radiografiche possono restare archiviate localmente sul computer dello studio, scegliendo quali caricare in cloud [D]. Un'eventuale estrazione dal solo cloud potrebbe quindi non includere tutte le radiografie [I].
- **Stato verifica:** nessuna prova eseguita (servizio per soci ANDI con demo su prenotazione, R11).

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le categorie (anagrafiche, agenda, cartella clinica, scheda dentale/odontogramma, piani/preventivi, fatture/pagamenti, documenti FEA, immagini). Nessun percorso di uscita è documentato e il DPA non è pubblico.
- **Esclusioni vs non verificati:** nessuna categoria risulta tecnicamente esclusa (la clausola §13.3 riguarda l'obbligo contrattuale post-risoluzione, non la fattibilità tecnica); tutte le categorie sono **non verificate** [N].
- **Condizioni perché funzioni:** accertare l'esistenza di funzioni di export in-app oppure le modalità/formati di consegna previsti dal DPA art. 28, e raccogliere separatamente eventuali radiografie rimaste solo sui PC locali dello studio.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) prima di conoscere DPA ed eventuali formati di export (R11).
- **Ostacoli concreti già emersi:** assenza di API pubblica; divieto contrattuale di scraping (§8); clausola restrittiva §13.3 con rinvio a DPA non pubblico; potenziale costo fino a €100/h per supporto extra; preavviso di disdetta di soli 14 giorni senza finestra di recupero documentata; possibile doppia collocazione delle radiografie (cloud MIND + PC locale dello studio).

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna.
- **Autonomia verificata operativamente:** **nessuna** (R11).
- **Percorso plausibile:** **percorso ancora non valutabile.** Senza il testo del DPA e senza ispezionare `mind.andi.it` non è possibile dire se il dentista possa esportare autonomamente oppure debba richiedere la restituzione ad ANDILAB prima della disdetta.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati cloud | Richiesta di consegna dati ex DPA art. 28 qualora non esistano funzioni self-service in-app (da chiarire anche eventuale applicabilità della tariffa fino a €100/h) | Vecchio fornitore (ANDILAB) | **Non accertata** (dipende da DPA e funzioni in-app, R11) |
| Raccolta RX locali e caricamento | Recupero e abbinamento di eventuali radiografie lasciate solo sul PC locale dello studio; gestione del formato consegnato | Assistenza del nuovo sistema / studio | **Non valutabile / condizionata** (se presenti RX solo locali) |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** una volta noto il formato, quadratura completa sul caso 6.1, verificando esplicitamente che non vadano perse le radiografie archiviate solo localmente e controllando la presenza di documenti FEA e scheda dentale.
- **Rischi operativi noti:** rischio di perdita o impossibilità di trasferimento se la disdetta (14 gg di preavviso) viene inviata prima di aver chiarito i termini del DPA e ottenuto i dati.
- **Prova decisiva che può cambiare la valutazione (R11):** acquisire il testo del **DPA ex art. 28 GDPR** di MIND, ispezionare un account dimostrativo con il caso fittizio 6.1 (per verificare eventuali export in-app) e ottenere risposta scritta da ANDILAB su formato, costi e tempi di un'estrazione completa.
