# Migrazioni dati — Passo 2: Come ottenere concretamente i dati

**Missione:** Migrazioni dati ([`roadmap.md`](roadmap.md)) · **Base:** censimento approvato [`01_censimento.md`](01_censimento.md) (commit `44d206e`)
**Data di consultazione delle fonti:** 2026-12-05
**Stato:** IN CORSO — vedi §4 «Avanzamento»

---

## 1. Domanda e perimetro

Per ogni gestionale del censimento (blocchi A, B, C): il dentista può ottenere i propri dati da solo? Esattamente come? Che cosa riceve? Quando deve rivolgersi al vecchio fornitore o a un tecnico?

Fuori perimetro: progettazione di importatori, codice di Toof, business plan. Il tracciato dettagliato dei file (campi, relazioni) è oggetto del Passo 3; qui si registrano le specifiche trovate.

## 2. Metodo

- **Ripartenza dal censimento** e verifica delle fonti originali, privilegiando manuali, guide del fornitore, specifiche API e condizioni contrattuali.
- **Strumenti:** `curl` per pagine e PDF (testo estratto con `pdftotext`); **browser headless Chromium/Playwright** per siti JavaScript o che rifiutavano il client semplice (sbloccati così `developers.alfadocs.cloud`, `orisline.com`, …); ricerche web mirate per prodotto.
- **Nessuna prova pratica:** non sono stati creati account, scaricate demo con dati, contattati fornitori o studi. Ogni procedura è quindi al massimo **documentata [D]**, mai **provata [P]**.
- **Legenda nelle schede:** [D] documentato dal fornitore · [P] provato · [I] inferenza motivata · [N] non noto.
- **Regole applicate:** un backup ripristinabile non è un export leggibile; un'API non copre per forza tutto l'archivio; una migrazione *in ingresso* offerta da un concorrente non prova l'export dal prodotto d'origine; una norma (GDPR, Data Act) non prova l'esistenza di un export pratico.

## 3. Tabella comparativa sintetica

| Prodotto / variante | Procedura autonoma documentata | Richiesta al fornitore | Output ottenibile | Limiti | Fonti principali | Informazioni mancanti |
|---|---|---|---|---|---|---|
| [AlfaDocs](schede/alfadocs.md) — Cloud | **Sì, completa dichiarata:** `Impostazioni > Studio > scarica backup > Crea Backup` (admin, due password). Export parziali: fatture CSV/CSV con prestazioni/PDF/XML, TeamSystem; API REST (piano Elite) | Non necessaria | ZIP cifrato con `data.xml` (23 sezioni) + `file_document_N` / `file_signed_document_N` | Condizioni: backup di «dati principali», «non riproducibile»; odontogramma non elencato; da fare a studio chiuso e prima della cessazione; API senza anamnesi/odontogramma/parodontale | Guida backup; guida CSV; OpenAPI 1.1.1; Condizioni §2.2, §14 | Tracciato `data.xml`, inclusione immagini/odontogramma, accesso dopo disdetta, tempi |
| [XDENT](schede/xdent.md) — Locale | Backup da `Operation > Backup` (manuale CGM ZA v1.2); export Excel/CSV di elenchi ricevute e report | Per copie su supporto: servizio a pagamento (art. 8.4) | Backup ripristinabile (formato [N]); report Excel; ricevute HTML/Text/CSV/Excel | Nessun export strutturato di cartella, odontogramma, piani; manuale non italiano | Manuale ZA v1.2; Condizioni CGM XDent 02/07/2024 | Formato backup, export completo, menu italiani |
| [XDENT](schede/xdent.md) — Cloud | Nessuna documentata oltre ai report | **Sì**: art. 8.5 — copia dati €30+IVA; a fine contratto dati + app CGM di sola lettura €80+IVA | File via «interscambio elettronico» (formato [N]) + visualizzatore | Cancellazione entro 30 gg dalla chiusura (CGM Italia art. 8.4) | Condizioni CGM XDent art. 8.5 | Formato consegnato, tempi |
| [OrisDent](schede/orisdent.md) — Q / Air / Evo | **Nessuna documentata pubblicamente** | Probabile (servizi «trasferimento dati», «backup da remoto» elencati) | [N] (XML fatture plausibile) | Documentazione in area clienti riservata | orisline.com (ora leggibile via browser), brochure 2026 | Tutto: menu, formati, costi, contratti |
| [Windent](schede/windent.md) — Desktop/LAN e «Quaderno Online» | Parziale, tramite add-on: Export RX/dati clinici per singolo paziente su USB/DVD; sync agenda e rubrica (Google/smartphone); XML fatture; Backup Immagini e Documenti; programma di Manutenzione (backup ripristinabile) | Export Commercialista configurato dall'assistenza (tracciati per 13 gestionali contabili o CSV/XLS personalizzati); estrazioni/stampe ad hoc plausibili via consulenza | XML FatturaPA; CSV/XLS contabili; supporti per paziente; backup (formato [N]) | Nessun export massivo dell'archivio clinico documentato; build storiche Visual FoxPro (VFP3/VFP6) | quadernoelettronico.it (servizi, aggiornamenti) via browser | Formato archivi/backup, export completo, costi add-on |
| [UNO](schede/uno.md) — Desktop/LAN | Solo report/statistiche di My Business Cloud «esportabili nei principali formati standard» | Probabile per l'archivio (Customer Care 800-213730 opz. 2, teleassistenza) | Report (formati [N]); XML fatture [I] | Nessun export clinico documentato; motore DB [N] | dentaltrey-uno.it (ora leggibile via browser) | Menu, formati, servizio di estrazione, contratto |
| [ConfiDent](schede/confident.md) — Basic/Pro/Full e ConfiDent X (Cloud) | Nessuna documentata (solo XML fatture, statistiche) | Probabile; nessun servizio descritto | [N] | Database dichiarato **cifrato**; supporto solo con contratto annuo (desktop) | mlsw.com FAQ e pagine edizioni (via browser) | Tutto: procedura, formati, contratto Cloud |

## 4. Avanzamento

| Checkpoint | Prodotti | Stato | Commit |
|---|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato | `31b6545` |
| 2 | Windent, UNO, ConfiDent | Completato | *(questo commit)* |
| 3 | Horizon Blue/Studio D, FACILE.net, DENTIX | Da fare | — |
| 4 | Dentina, MIND, GipoDental | Da fare | — |
| 5 | DentalOpera, Dento, DrawDent | Da fare | — |
| 6 | TGSpeedy, Dentus, Open Kanino | Da fare | — |
| 7 | Deskvibe Dental, Odontia, GestionaleDentale/GesDent | Da fare | — |
| 8 | DentalManager, Hydradent, Treatbase | Da fare | — |

**Ricerche incomplete aperte:** OrisDent — scheda MedicalExpo (403 anche via browser) e area clienti; XDENT — portale CGM riservato; Windent — area «Riservato» e demo; UNO e ConfiDent — nessuna documentazione operativa pubblica (aree clienti). Nuova variante emersa: «Quaderno Online» (Windent su server del fornitore).

**Per riprendere:** leggere questa tabella e le schede in `schede/`; proseguire dal primo checkpoint «Da fare».
