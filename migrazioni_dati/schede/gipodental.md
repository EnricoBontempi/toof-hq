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
