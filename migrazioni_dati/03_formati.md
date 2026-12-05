# Migrazioni dati — Passo 3: Formati e contenuti dei dati ottenibili

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md)) · **Base:** passo 1 [`01_censimento.md`](01_censimento.md) e passo 2 [`02_esportazione.md`](02_esportazione.md), approvati (revisione del passo 2 nel commit `2896be7`)
**Data di consultazione delle fonti:** 2026-12-05
**Stato:** IN CORSO — checkpoint 1/8 (vedi §6)

---

## 1. Domanda e perimetro

Per ogni prodotto e percorso di estrazione individuato al passo 2: che cosa contengono esattamente i file e le risposte API? Come sono organizzati e collegati i dati? Che cosa è documentato, che cosa manca, che cosa richiede un campione?

Fuori perimetro: prove operative (passo 4), fattibilità e difficoltà del trasferimento (passo 5), progettazione di importatori, formato interno di Toof, codice di Toof.

## 2. Metodo

- **Partenza dalle lacune del passo 2**, senza ripetere ricerche concluse. Per ogni prodotto si cercano specifiche, manuali, documentazione per sviluppatori, schermate e campioni pubblici del fornitore.
- **Strumenti:** `curl` e `pdftotext` su un insieme di host autorizzato per questa sessione (20 host: fonti del passo 2 con contenuti tecnici, portale FatturaPA, Sistema TS); ricerca web per gli altri prodotti, dove il passo 2 aveva trovato solo siti commerciali. Le immagini delle guide sono state scaricate e osservate quando mostrano file o tracciati.
- **Nessuna prova pratica:** nessun account, demo, migrazione, contatto con fornitori o studi. Un campione pubblico (es. uno screenshot del fornitore) mostra un formato, non prova l'export.
- **Tipi di fonte, sempre distinti:** letta integralmente · snippet di ricerca · dichiarazione commerciale · inferenza.
- **Codici di contenuto per categoria:**

| Codice | Significato |
|---|---|
| **S** | Descritta mediante campi o schema documentato |
| **C** | Osservabile in un campione pubblico legittimo |
| **D** | Dichiarata inclusa, senza struttura nota |
| **A** | Assente da una specifica pubblicata: la specifica non prevede il dato. Non è una dichiarazione di esclusione dall'archivio |
| **E** | Esplicitamente esclusa |
| **N** | Non accertata («non elencata» non significa esclusa) |

- **Regole applicate:** un formato generico (CSV, XML, JSON, SQL) non è un tracciato; gli schemi di un'API non descrivono un file di backup dello stesso prodotto; fatture XML, report e PDF non sostituiscono l'archivio clinico (vedi [`formati/fatture_xml_e_sistema_ts.md`](formati/fatture_xml_e_sistema_ts.md)); immagini dentro l'export, riferimenti a file esterni e dati custoditi in software radiografici separati sono tre casi diversi.

## 3. Sintesi

*(Da completare alla consegna.)*

## 4. Matrice comparativa

Colonne di contenuto: **Anag.** anagrafiche · **Agenda** · **Clin.** anamnesi, diario, odontogramma · **Prest.** prestazioni, listini, piani, preventivi · **Fatt.** fatture, pagamenti, scadenze · **Img** immagini e radiografie · **Cons.** consensi, documenti firmati, allegati. Dove una cella ha valori diversi per sottocategorie, la scheda li separa.

| Prodotto / variante | Percorso | Pacchetto e formato effettivo | Struttura nota | Anag. | Agenda | Clin. | Prest. | Fatt. | Img | Cons. | Collegamenti documentati | Scheda |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AlfaDocs — Cloud | Backup | ZIP con password per voce, piatto: `data.xml`, `data.zip`, `file_document_N`, `file_signed_document_N` senza estensione | Campione di un solo elemento (`care_category`: `id`, `name`, `deleted`, `reference`); 23 sezioni note per nome | D | D | D (anamnesi, note, parodontale); odontogramma N | C/D | D | C (file presenti), tipo N | C (file), metadati N | Non documentati | [scheda](schede/alfadocs.md#passo-3--formati-e-contenuti) · [dettaglio](formati/alfadocs.md) |
| AlfaDocs — Cloud | API 1.1.1 | JSON, OpenAPI 3.0.0 | **Schema pubblico**; fatture e transazioni per finestre di 31 giorni; righe di fattura non descritte | S | S | A | S (piani e voci, senza dente); listini A | S (testata, scadenze, transazioni) | S (come documenti) | S (`isSigned`), metadati A | `patientId` in appuntamenti e piani; fattura → `carePlanId` (nessun `patientId`); scadenze e transazioni → `billId` | idem |
| AlfaDocs — Cloud | CSV / XML fatture | CSV con colonne elencate; FatturaPA | Colonne note; separatore e codifica N; XML esclude proforma e fatture importate | S parziale | — | — | S parziale | S | — | — | Piano e codice fiscale nel CSV | idem |
| XDENT — Locale [manuale ZA 2016] | Backup da menu | Cartella con data e ora; formato N | Nessuna | N | N | N | N | N | D (ripristino parziale «image») | D («documents») | Non documentati | [scheda](schede/xdent.md#passo-3--formati-e-contenuti) |
| XDENT — Locale [ZA] | Report ed elenchi | Excel; ricevute HTML/Text/CSV/Excel; elenco pazienti (formato N) | Nessuna (capitolo report «Pending») | D | D | D (report anamnesi, aggregato) | N | D | — | — | — | idem |
| XDENT — Cloud / Locale [IT] | Servizio CGM (art. 8.4–8.5) | File via interscambio + app di sola lettura (Cloud); copie di backup (Locale); formato N | Nessuna | D generica | D generica | D generica | D generica | D generica | N | N | — | idem |
| XDENT — [IT] | XML fatture | FatturaPA [I] | Schema pubblico | S parziale | — | — | S (righe) | S | — | — | Solo codice fiscale/nominativo | idem |
| OrisDent — Q / Air / Evo | Nessun percorso documentato | — | Nessuna | N | N | N | N | N | N | N | — | [scheda](schede/orisdent.md#passo-3--formati-e-contenuti) |

## 5. Evidenze da acquisire nel passo 4

*(Elenco consolidato alla consegna; per ora vedi le sezioni P3.5 delle schede trattate.)*

## 6. Avanzamento

Ordine e raggruppamento dei checkpoint come al passo 2.

| Checkpoint | Prodotti | Stato | Commit |
|---|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato | (questo commit) |
| 2 | Windent, UNO, ConfiDent | Da fare | — |
| 3 | Horizon Blue/Studio D, FACILE.net, DENTIX | Da fare | — |
| 4 | Dentina, MIND, GipoDental | Da fare | — |
| 5 | DentalOpera, Dento, DrawDent | Da fare | — |
| 6 | TGSpeedy, Dentus, Open Kanino | Da fare | — |
| 7 | Deskvibe Dental, Odontia, GestionaleDentale/GesDent | Da fare | — |
| 8 | DentalManager, Hydradent, Treatbase | Da fare | — |

**Ricerche incomplete aperte:** XDENT — nessuna fonte italiana sul formato; OrisDent — confronto Infodent 2024 individuato ma non letto (host non raggiungibile da questa sessione), area clienti riservata; Sistema TS — tracciato ufficiale non letto (portale non raggiunto).

## 7. Correzioni e segnalazioni sui passi precedenti

Nessuna finora.
