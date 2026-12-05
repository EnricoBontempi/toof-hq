# GipoDental / GipoNext (Docplanner Italy) — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante:** 100% cloud (verticale dentale della piattaforma GipoNext) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Docplanner Italy S.r.l. (gruppo Docplanner / MioDottore) |
| Prodotto | GipoDental (piattaforma GipoNext); login applicazione `www.giponext.it/Account/Login` |
| Hosting | Microsoft Windows Azure; backup quotidiano [D] |
| Prova | «Prova GipoNext o GipoDental per un mese… Senza vincoli e senza carta di credito» [D] |

## 2. Prerequisiti
[N]: nessun documento pubblico su ruoli/permessi per export.

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata pubblicamente.** La pagina GDPR dichiara che «GipoNext ti supporta nel gestire: consenso al trattamento dati, permessi utenti, **portabilità dei dati**, diritto all'oblio…, backup» [D], senza indicare formato, menu o ambito (singolo paziente vs archivio).
Ricerche effettuate: sito `gipo.it` (home, prezzi GipoDental, pagina prodotto, GDPR, «Report e analisi dati», sitemap), ricerca web «GipoNext esportare/CSV/Excel/backup»: nessun centro assistenza pubblico, nessun T&C/contratto SaaS pubblico trovato.

## 4. Risultato ottenuto
[N] per tutte le categorie.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** canali `gipo.it/contattaci` e area login [D]; livelli di servizio [N].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Il significato operativo della «portabilità dei dati» dichiarata, il contratto e qualsiasi documentazione di export non sono pubblici [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Contratto SaaS, DPA e condizioni di uscita non pubblici [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- GDPR e privacy — https://gipo.it/prodotto/funzionalita-piu-amate/gdpr-e-privacy
- GipoDental — https://gipo.it/prodotto/il-software/gipodental
- Prezzi GipoDental — https://gipo.it/prezzi-gipodental
- Report e analisi dati — https://gipo.it/prodotto/funzionalita-piu-amate/report-e-analisi-dati
- Sitemap — https://gipo.it/sitemap.xml

**Verifiche necessarie:**
1. Domanda a Docplanner Italy: «Cosa significa operativamente la "portabilità dei dati" in GipoNext? Lo studio può esportare da sé l'intero archivio (anagrafiche, agenda, cartella/odontogramma, piani/preventivi, fatture, pagamenti, documenti, immagini)? In quali formati? Esistono API? Cosa prevede il contratto alla cessazione (formato, tempi, costi)?».
2. Prova gratuita di un mese con dati fittizi per cercare funzioni di esportazione (richiede registrazione: non svolta in questo passo).
3. Copia del contratto SaaS e del DPA.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** GipoDental / GipoNext, cloud, Italia · **Nessuna prova svolta.**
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

Nessun percorso documentato. La «portabilità dei dati» della pagina GDPR non indica formato, ambito (singolo paziente o archivio) né procedura [**Dg** come promessa, non come percorso: nessun percorso è descritto]. La stessa pagina dichiara l'hosting su Microsoft Azure e che «i dati conservati in GipoNext sono sottoposti a backup quotidiano» [D]: è un backup del fornitore, non una copia consegnata allo studio [I]. La pagina «Report e analisi dati» descrive grafici, tabelle e dashboard, senza export su file [N].

### P3.2 Struttura interna documentata

Nessuna.

### P3.3 Contenuto per categoria

Tutte le categorie: **N**.

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Prova gratuita di un mese con dati fittizi: funzioni di export, formati, campi.
2. Risposta scritta di Docplanner Italy sul significato operativo della «portabilità» e su eventuali API.
3. Contratto SaaS e DPA.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie.

**Aggiornamento dopo la consegna (2026-12-05):**
- Dopo l'aggiunta di `gipo.it` all'ambiente sono state lette la pagina GipoDental, i prezzi, le funzionalità (GDPR, report, documenti digitali, elenco completo) e quattro articoli del blog (cloud, backup, business continuity, confronto con altri software). Nessuna descrive un export o un formato.
- La guida «Come migrare ad un nuovo software sanitario» si scarica solo lasciando i propri dati in un modulo: non è stata acquisita, perché richiederebbe un contatto con il fornitore.
- I codici N restano.

**Fonti del passo 3:** https://gipo.it/prodotto/il-software/gipodental, https://gipo.it/prodotto/funzionalita-piu-amate/gdpr-e-privacy, https://gipo.it/prodotto/funzionalita-piu-amate/report-e-analisi-dati, https://gipo.it/prodotto/funzionalita-piu-amate/documenti-digitali, https://gipo.it/blog/novita-eventi/il-31-marzo-e-la-giornata-mondiale-del-backup-tutti-pronti (lette il 2026-12-05 dopo la consegna); fonti del passo 2; ricerca web del 2026-12-05 (nessun help center trovato; schede Capterra solo descrittive).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R12). Le evidenze dei passi 2 e 3 restano valide.

- La prova gratuita di un mese e la guida di migrazione passano da un modulo di contatto: non compilato.
- **Serve:** la prova con dati fittizi, la guida di migrazione, contratto e DPA, e una risposta scritta di Docplanner Italy sul significato operativo della «portabilità» e su eventuali API. **Controllo:** export sul caso fittizio comune (formati, campi, collegamenti). **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine pubbliche `gipo.it` lette integralmente; nessun help center, contratto SaaS o DPA pubblici; guida migrazione e prova gratuita di 1 mese dietro modulo, R12). Variante unica: **100% cloud SaaS** (verticale dentale su piattaforma GipoNext, hosting Azure).

### A. Ottenimento dei dati

- **Percorso autonomo:** nessuna procedura di esportazione è documentata pubblicamente. La pagina GDPR dichiara genericamente che GipoNext supporta la «**portabilità dei dati**» [D], ma non precisa se riguardi il singolo paziente o l'intero archivio, né indica menu, permessi o formati [N]. Il backup quotidiano su Microsoft Azure è un backup infrastrutturale del fornitore, non una copia consegnata allo studio [I].
- **API e documentazione:** nessuna API pubblica né help center sono accessibili; la guida «Come migrare ad un nuovo software sanitario» richiede la compilazione di un modulo con dati di contatto.
- **Condizioni sconosciute:** tutte (menu di export, formati, API, clausole contrattuali di cessazione, costi, tempi di conservazione dopo disdetta).

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le categorie (anagrafiche, agenda, cartella clinica, odontogramma, piani/preventivi, fatture/pagamenti, immagini, consensi).
- **Esclusioni vs non verificati:** nessuna categoria risulta esplicitamente esclusa; tutte restano **non verificate** [N].
- **Condizioni perché funzioni:** verificare su un account di prova (R12) che cosa consenta realmente la funzione di «portabilità dei dati», se esistano export tabellari/completi o API e che cosa preveda il contratto/DPA.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) per completa assenza di evidenze tecniche su formati e accesso.
- **Ostacoli potenziali da verificare:** eventuale separazione fra dati della piattaforma orizzontale GipoNext (inclusa integrazione MioDottore/TuoTempo) e dati specifici del verticale odontoiatrico GipoDental (odontogramma, piani di cura).

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna (la generica dicitura «portabilità dei dati» non descrive un percorso).
- **Autonomia verificata operativamente:** **nessuna** (R12).
- **Percorso plausibile:** **percorso ancora non valutabile.**

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Chiarimento del significato operativo della «portabilità» e richiesta di consegna archivio se non self-service | Vecchio fornitore (Docplanner Italy) | **Non accertata** (mancanza di documentazione ≠ obbligo) |
| Interpretazione e caricamento | Dipende integralmente dai formati verificati in R12 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** non definibili finché non è noto il formato; andranno verificati sull'intero caso fittizio 6.1 controllando la presenza sia dei dati generali di GipoNext sia della componente clinico-dentale di GipoDental.
- **Prova decisiva che può cambiare la valutazione (R12):** attivare la prova gratuita di un mese (previa decisione interna sull'apertura account) con il caso fittizio 6.1 per ispezionare eventuali funzioni di export, acquisire contratto SaaS, DPA e guida di migrazione e ottenere risposta scritta da Docplanner Italy su «portabilità» e API.
