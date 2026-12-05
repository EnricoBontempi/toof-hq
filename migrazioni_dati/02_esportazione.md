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
| [Horizon Blue / Studio D](schede/caes_horizon_studiod.md) — Windows LAN, Firebird | **Sì, file completi:** `File > Utilità di sistema > Manutenzione, Salvataggi e chat` → backup compresso `.gbk` (formato InterBase/Firebird) o copia dei file `.gdb` (pazienti, agenda, contabilità, `config.gdb`); «Avvio Manuale» su disco removibile. Export Excel/testo/XML/HTML da «Riepiloghi contabili e statistiche» | Non necessaria; utile per schema DB/credenziali/immagini | Database Firebird/InterBase + report tabellari | Manuale del 2003 (menu da riverificare); immagini non elencate nel backup; schema non documentato | Manutenzione.pdf; documentazione Horizon; FAQ; pagina download | Schema, credenziali, immagini, Studio D |
| [FACILE.net](schede/facile_net.md) — on-premise / Remote App / Windows 365 | Parziale: export **Excel** di registri contabili, scadenzari e magazzino; XML fatture; documenti Word; archivio MEMORIA ISO (doc/pdf/xls/jpg/png/stl…) | Probabile per l'archivio; backup configurati dal fornitore | Excel, XML, documenti | Nessun export clinico documentato; motore DB [N] | Scheda prodotto; listino 2026; All Inclusive; brochure | Menu, export clinico, contratti |
| [DENTIX](schede/dentix.md) — Windows LAN 16.03 | Nessuna documentata (solo XML fatture/SDI, 730) | Sì almeno per utilità riservate (credenziali + assistenza attiva) | [N] | Area download riservata | quartex.it (changelog, scheda) | Tutto: backup, DB, export, «Info-Connect» |
| [Dentina](schede/dentina.md) — Windows LAN, .NET 4.8 + SQL Server Express | Parziale: modulo «Collegamenti» (interfacce DICOM/HL7/GDT/VDDS verso radiografici e imaging; flussi fatture/pagamenti verso contabilità; XML) | Probabile per l'archivio e per la cifratura | XML fatture, flussi contabili; database SQL Server Express (cifrato) | Backup e archiviazione dichiarati cifrati; «importa/esporta dati pazienti» non dettagliato | FAQ, pagina Collegamenti, Gestione studio | Ambito reale del modulo Collegamenti, cifratura, estrazione completa |
| [MIND](schede/mind.md) — Cloud | Nessuna documentata | Sì, plausibilmente; restituzione regolata dal DPA art. 28 non pubblico; assistenza extra fino a €100/h | [N] | T&C: nessun obbligo di trasferire dati dopo la risoluzione (§13.3); divieto di scraping/strumenti automatizzati (§8); disdetta con 14 gg | T&C 09/09/2025 (nuova fonte), FAQ, prezzi | Funzioni di export, formato e tempi di consegna, DPA |
| [GipoDental / GipoNext](schede/gipodental.md) — Cloud | Nessuna documentata (solo «portabilità dei dati» dichiarata) | Probabile | [N] | Nessun T&C/help center pubblico | gipo.it (GDPR, prodotto, prezzi) | Tutto: procedura, formati, contratto |
| [DentalOpera NEXT](schede/dentalopera.md) — Cloud | Solo download parziali (guide 2019): richiami XLS, tabelle statistiche «⇓ SCARICA», elenco fatture, ZIP di XML delle fatture **ricevute**, magazzino XLS; «Export analitico pazienti» dichiarato | Non descritta in uscita; condizioni di disdetta «spiegate prima dell'attivazione» | XLS/ZIP-XML parziali; nessun archivio completo | Guide del 2019, forse non allineate a NEXT; export «completo» solo dichiarato sul blog; disdetta senza preavviso | Guide e blog dentalopera.it, prezzi/FAQ | Export completo, formati, condizioni d'uscita, T&C/DPA |
| [Dento](schede/dento.md) — FileMaker locale/LAN | **Sì, parziale/proprietaria:** `Impostazioni > Dati studio > Esporta dati` → circa 29–34 file `temp*.fmp12` in Documenti; XML fatture; tracciati TS txt/csv/xlsx | Nessun fornitore (licenza gratuita senza manutenzione); programmatori terzi a pagamento | File FileMaker `.fmp12`, pensati per la reimportazione in Dento | Leggibili solo con FileMaker e forse protetti da password; il manuale studio personalizzato non viene esportato | Forum assistenza-dento, blog, licenza PDF (letta) | Contenuto dei file, credenziali, immagini/documenti |
| [DrawDent Desktop](schede/drawdent.md) — Windows locale | Backup degli archivi (menu/formato [N]); XML fatture; Excel TS (ANDI Brain); Excel UDI; PDF di cartelle/odontogrammi/piani | Assistenza gratuita; estrazione non descritta | Backup proprietario [I]; XML/Excel/PDF parziali | Nessun export completo in formato aperto | il-software.it (pagina Desktop, confronto versioni) | Motore DB, formato backup |
| [DrawDent Cloud](schede/drawdent.md) — Cloud | Parziale: CSV agenda filtrata, CSV statistiche prestazioni, Prima Nota in Excel, CSV UDI, PDF | Non descritta in uscita | CSV/Excel/PDF parziali | Clinica e allegati non esportabili in modo documentato; contratto non pubblico; disdetta libera | il-software.it (pagina Cloud, FAQ) | Export completo, sorte dei dati dopo la disdetta |

## 4. Avanzamento

| Checkpoint | Prodotti | Stato | Commit |
|---|---|---|---|
| 1 | AlfaDocs, XDENT, OrisDent | Completato | `31b6545` |
| 2 | Windent, UNO, ConfiDent | Completato | `2e20251` |
| 3 | Horizon Blue/Studio D, FACILE.net, DENTIX | Completato | `c16bca6` |
| 4 | Dentina, MIND, GipoDental | Completato | `89441d2` |
| 5 | DentalOpera, Dento, DrawDent | Completato | *(questo commit)* |
| 6 | TGSpeedy, Dentus, Open Kanino | Da fare | — |
| 7 | Deskvibe Dental, Odontia, GestionaleDentale/GesDent | Da fare | — |
| 8 | DentalManager, Hydradent, Treatbase | Da fare | — |

**Ricerche incomplete aperte:** OrisDent — scheda MedicalExpo (403 anche via browser) e area clienti; XDENT — portale CGM riservato; Windent — area «Riservato» e demo; UNO e ConfiDent — nessuna documentazione operativa pubblica (aree clienti). Nuova variante emersa: «Quaderno Online» (Windent su server del fornitore). CAES — manuale di manutenzione del 2003 da riscontrare sulla versione attuale; DENTIX — area upgrade riservata. MIND — DPA art. 28 non pubblico; GipoDental — nessun help center o contratto pubblico; DentalOpera — guide del 2019 da riallineare a NEXT, T&C/DPA non pubblici; Dento — contenuto dei file temp*.fmp12 da verificare; DrawDent — motore DB e formato del backup Desktop, contratto Cloud.

**Per riprendere:** leggere questa tabella e le schede in `schede/`; proseguire dal primo checkpoint «Da fare».
