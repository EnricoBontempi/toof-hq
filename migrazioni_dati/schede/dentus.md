# Dentus (jErgoSoft) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** applicazione Java installata (Windows, macOS, Linux), monoutenza o LAN; database sul PC, su un NAS o «sul sito… (in cloud)» · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | jErgoSoft S.r.l., Givoletto (TO), P.IVA 09292270015 (dal censimento) |
| Piani (prezzi pubblici) | Facile €41,50/mese, Standard €62,50/mese, Premium €121/mese, Elite €135/mese (mensile); con pagamento annuale €33,20 / €50 / €96,80 / €108 al mese; tutti «Monoutenza» con moduli diversi [D] |
| Tecnologia | «compatibile con tutte le versioni di Windows, Linux e MacOS, grazie all'uso di Java»; «Server e client possono avere differenti sistemi operativi» [D] |
| Database | «lo stesso server SQL utilizzato dalle grandi aziende come Facebook e Google» [D] → probabilmente MySQL/MariaDB [I]; motore esatto [N] |
| Collocazione dei dati | «Sul tuo PC della rete locale, o sul tuo NAS o sul sito per collegarti dove vuoi (in cloud)» [D] |

## 2. Prerequisiti
- Accesso al computer o al NAS che ospita il database (varianti locali) [I].
- I dati di persone che non hanno dato un consenso esplicito «vengono scritti in modo criptato» [D] → una copia grezza del database contiene campi cifrati [I].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata.** Le fonti dicono solo:
- «Una procedura di backup semplice e rapida permetterà di avere sempre una copia dei dati archiviata» [D]. Menu, formato e leggibilità del backup [N].
- «Scheda Riepiloghi»: ricerche filtrate su parcelle, pazienti, preventivi, immagini, appuntamenti, con grafici [D]. Export su file [N].
- Stampa di cartella clinica, schede anagrafiche e anamnestiche e agende [D].
- Invio dei dati al Sistema TS (modulo MEF730) e fatture elettroniche (video «ft-xml») [D]; contenitore e formato dei file in uscita [N].
- Modulo «Sync. Agenda» nei piani Premium ed Elite [D]; destinazione della sincronizzazione [N].

## 4. Risultato ottenuto
[N] per tutte le categorie, salvo stampe e dati TS/fatture XML [D].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** pagina `it/contattaci/`, teleassistenza; formazione in teleassistenza nei piani Premium ed Elite [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano menu e formato del backup dichiarato, export documentati e informazioni sulle chiavi dei campi cifrati [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Abbonamento mensile o annuale [D]. Condizioni contrattuali, disdetta e accesso ai dati dopo la fine dell'abbonamento non sono pubblici [N]. Non è documentato se il programma installato smetta di funzionare a fine abbonamento [N].
- Nessun manuale pubblico. Il blog del fornitore raccomanda ai dentisti di scegliere programmi «corredat[i] di un manuale d'uso», ma per Dentus il manuale non è pubblicato online [D/N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Caratteristiche (database SQL, backup, cifratura, piattaforme, collocazione del database) — https://www.dentus.it/it/caratteristiche-software-dentale/
- Funzionalità e moduli — https://www.dentus.it/it/funzionalita-software-dentale/
- Prezzi — https://www.dentus.it/it/prezzi-software-dentale/
- Gestione studio (Scheda Riepiloghi, fatture) — https://www.dentus.it/it/software-gestionale-dentale/gestione-studio/
- Gestione pazienti, Cartella clinica, Agenda — https://www.dentus.it/it/software-gestionale-dentale/gestione-pazienti/ · …/cartella-clinica/ · …/agenda-appuntamenti/
- Articolo «Qual è il miglior gestionale odontoiatrico» — https://www.dentus.it/it/news/5/qual-e-il-miglior-gestionale-odontoiatrico
- `sitemap.xml` assente (404); pagine trovate dai link della home. Ricerca web «Dentus jErgoSoft backup esportazione manuale»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a jErgoSoft: «Quale motore SQL usa Dentus? Come si esegue il backup e in quale formato? Lo studio può esportare anagrafiche, appuntamenti, cartelle/odontogramma, preventivi, parcelle, pagamenti, immagini e documenti in CSV/Excel? Quali campi sono cifrati e con quale chiave? Cosa succede ai dati e al programma a fine abbonamento? Costi e tempi di un'estrazione completa?».
2. Prova con dati fittizi (la pagina «prova-dentus-subito» richiede registrazione: non svolta).

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Dentus (Java; database su PC, NAS o «in cloud»), Italia · **Nessuna prova svolta.** Durante il checkpoint 6 il sito `dentus.it` non era raggiungibile e la sezione è stata scritta sui contenuti del passo 2. Dopo l'aggiunta dell'host all'ambiente di ricerca (checkpoint 7) sono state rilette le pagine «Caratteristiche» e «Gestione studio»: le frasi citate sotto sono confermate e non contengono informazioni nuove sui formati. Una ricerca web del 2026-12-05 su backup, database ed export di Dentus non ha dato risultati pertinenti.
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

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Database | Server SQL descritto come «lo stesso… utilizzato dalle grandi aziende come Facebook e Google» | Motore **[N]**. MySQL o MariaDB è solo un'ipotesi suggerita dalla frase [I], e non va usata come dato | Pagina «Caratteristiche» (passo 2) |
| «Procedura di backup semplice e rapida» | Copia ripristinabile | Menu, file ed eventuale dump **[N]** | Pagina «Caratteristiche» (passo 2) |
| Cifratura selettiva | Proprietà dei dati | I dati di chi non ha dato un consenso esplicito «vengono scritti in modo criptato» → una copia grezza del database conterrebbe campi cifrati [I]. Quali campi, con quale algoritmo e quale chiave: [N] | Pagina «Caratteristiche» (passo 2) |
| Scheda Riepiloghi | Ricerche e grafici su parcelle, pazienti, preventivi, immagini, appuntamenti | Uscita su file **[N]** | Pagina «Gestione studio» (passo 2) |
| Stampe | Cartella clinica, schede anagrafiche e anamnestiche, agende | Stampa (PDF non dichiarato) | Passo 2 |
| Fatture elettroniche, modulo MEF730 | Documenti fiscali; invio TS | FatturaPA [I] (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); contenitore [N] | Passo 2 |
| «Sync. Agenda» (piani Premium ed Elite) | Sincronizzazione | Destinazione [N] | Pagina «Prezzi» (passo 2) |

### P3.2 Struttura interna documentata

Nessuna: nessuno schema, tracciato, campione o manuale pubblico.

### P3.3 Contenuto per categoria

Tutte le categorie: **N** per qualsiasi file in uscita. Gestirle nel programma (anagrafiche, agenda, cartella, preventivi, parcelle, immagini) è dichiarato, ma non è documentato che cosa finisca nel backup o in un export. Fatture: FatturaPA plausibile [I].

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Risposta scritta di jErgoSoft: motore e versione del database, formato del backup (dump SQL o copia dei file), campi cifrati e gestione della chiave, export disponibili da «Riepiloghi».
2. Installazione di prova con dati fittizi (passo 4): eseguire il backup e osservare i file prodotti.

**Per dimostrare un limite effettivo:** il punto critico è la cifratura dei dati dei pazienti senza consenso esplicito. Per affermare che una copia del database sia inutilizzabile senza il fornitore serve sapere dove risiede la chiave (punto 1). Oggi è solo un rischio plausibile [I], non un limite accertato.

**Fonti del passo 3:** https://www.dentus.it/it/caratteristiche-software-dentale/ e https://www.dentus.it/it/software-gestionale-dentale/gestione-studio/ (rilette il 2026-12-05); altre fonti del passo 2; ricerca web del 2026-12-05, senza risultati pertinenti.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R17). Le evidenze dei passi 2 e 3 restano valide.

- La prova («Prova Dentus subito») si richiede con un modulo che chiede nome, email, telefono, ragione sociale e partita IVA. Non è stato compilato.
- **Serve:** che un soggetto autorizzato chieda la prova. Poi un backup del caso fittizio comune, per osservarne i file, e una risposta scritta di jErgoSoft su motore e versione del database, formato del backup (dump SQL o copia dei file), campi cifrati e gestione della chiave, export dei «Riepiloghi». **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine commerciali `dentus.it` lette; nessun manuale né contratto pubblico; nessuna prova pratica eseguita perché il modulo richiede P.IVA/ragione sociale, R17). Applicazione Java multipiattaforma (Windows, macOS, Linux) con tre collocazioni del database: **PC locale**, **NAS** o **«in cloud» presso il fornitore**.

### A. Ottenimento dei dati

- **Percorso autonomo:** nessuna procedura di esportazione è documentata pubblicamente. Le pagine dichiarano solo «una procedura di backup semplice e rapida» (menu, file e formato [N]), una «Scheda Riepiloghi» (export su file [N]), stampe cartacee, invio Sistema TS / fatture elettroniche (download XML [N]) e «Sync. Agenda» nei piani Premium ed Elite (destinazione [N]).
- **Differenza fra collocazioni:** su **PC locale / NAS** lo studio ha accesso fisico all'hardware che ospita il database SQL (motore esatto non confermato; MySQL/MariaDB è solo un'ipotesi [I]), mentre nella variante **«in cloud»** i file risiedono sui server del fornitore [I].
- **Ostacolo dichiarato di cifratura selettiva:** il fornitore dichiara che i dati delle persone che non hanno dato consenso esplicito «vengono scritti in modo criptato» [D]; di conseguenza una copia grezza del database o del backup potrebbe contenere campi illeggibili senza la chiave [I].
- **Condizioni sconosciute:** contratto di abbonamento, comportamento del software alla scadenza dell'abbonamento (se resti in sola lettura o si blocchi), motore SQL esatto, formato del backup e gestione delle chiavi di cifratura.

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le categorie (tutto **N** al passo 3; R17 non eseguibile).
- **Esclusioni vs non verificati:** nessuna categoria è provata esplicitamente esclusa; tutte restano **non verificate** [N]. La cifratura selettiva dei pazienti senza consenso esplicito rappresenta un rischio concreto da verificare (non ancora un limite dimostrato).
- **Condizioni perché funzioni:** accertare motore SQL, formato del backup, schema, meccanismo/chiave di decifratura dei campi cifrati e disponibilità di export tabellari da «Riepiloghi» (R17).

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) prima di R17.
- **Ostacoli concreti già emersi:** cifratura selettiva applicativa dei campi privi di consenso esplicito (algoritmo e chiavi ignoti); assenza di manuale, API o schema pubblici; tre modalità di hosting del database (PC, NAS, cloud del fornitore); incertezza sull'accesso al programma dopo la cessazione dell'abbonamento.

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna (solo menzione generica di una «procedura di backup» senza passaggi né formato).
- **Autonomia verificata operativamente:** **nessuna** (R17).
- **Percorso plausibile:** **percorso ancora non valutabile.** (Anche se il backup locale fosse eseguibile dallo studio, senza chiarire la cifratura selettiva e il formato non è valutabile un percorso guidato autonomo.)

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento / decifratura | Consegna del database (variante «in cloud») o gestione/decifratura dei campi cifrati per i pazienti senza consenso esplicito | Vecchio fornitore (jErgoSoft) | **Non accertata / condizionata** (alla collocazione cloud e al meccanismo di cifratura selettiva, R17) |
| Interpretazione e caricamento | Dipende integralmente dai formati verificati in R17 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verifica esplicita della leggibilità sia dei pazienti con consenso sia di quelli senza consenso esplicito (rischio silenzioso di campi cifrati/illeggibili); quadratura su tutte le categorie del caso fittizio 6.1.
- **Prova decisiva che può cambiare la valutazione (R17):** attivazione autorizzata della prova di Dentus con il caso fittizio 6.1 (includendo un paziente con consenso e uno senza), esecuzione e ispezione del backup e risposta scritta di jErgoSoft su motore SQL, formato del backup, gestione delle chiavi di cifratura ed eventuali export da «Riepiloghi».
