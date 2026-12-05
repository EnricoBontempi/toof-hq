# UNO — UNO Gestione Studio (Dental Trey) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** UNO desktop/LAN Windows; app *UNO Segreteria Digitale*; modulo cloud *My Business Cloud* (KPI) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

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
