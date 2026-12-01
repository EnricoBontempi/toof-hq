# 05c — Importatori e Migrazione Dati dai 5 Gestionali Odontoiatrici Italiani · SINTESI

**Versione:** v1 · **Data:** 2026-12-01 · **Perimetro:** Estrazione, mapping e pipeline di migrazione dati dai 5 gestionali italiani target (+ coda lunga) verso Toof · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`), `SINTESI.md` 01–03, `05a-ARCHITETTURA-SINTESI.md` (IVA escl.)

---

## 1. Matrice Comparativa dei 5 Gestionali Italiani (+ Coda Lunga)

*(Nota di rigore: i 4 vendor on-premise non pubblicano schemi DB ufficiali; i tracciati interni sono marcati **`[campo]`** = da verificare su dump reale del primo studio pilota. **Verifica Swident:** Swident è un produttore di riuniti/poltrone dentali, NON un gestionale; il software è **Windent** di Quaderno Elettronico / Zucchetti.)*

| Gestionale (Vendor) | Stack & Database | Export Nativi a €0 (senza vendor) | Entità AUTO (Livello 1) vs Assistite (Livello 2) | Lock-in & Leva Legale | Difficoltà | Priorità Build |
|---|---|---|---|---|---|---|
| **Coda Lunga / Generico** *(Deltadent, Gesden, Sinfonia, GipoNext, ConfiDent, Excel)* | Misto (desktop Windows/SQL/Firebird o Cloud SaaS) | CSV / XLSX / ICS / PDF da interfaccia | **L1:** Anagrafiche, Appuntamenti futuri, Listino, Saldi aperti, ZIP PDF<br>**L2:** Piani cura, Diario, Odontogramma | Cloud SaaS: **EU Data Act €0 dal 12/01/2027**; Desktop: CSV/PDF | **Bassa (L1)** / Alta (L2) | **#1 — v1 (M1–M2)** *(copre 100% studi in L1!)* |
| **AlfaDocs** *(11k+ studi)* | **100% Cloud SaaS** (web) | **CSV nativi** (Fatture + Fatture con prestazioni, Listino, Pazienti) + **Google Cal Sync** + **API Key self-service** | **L1:** Anagrafiche, Agenda (GCal), Listino, Fatture/Saldi CSV<br>**L2:** Piani cura, Diario, Odontogramma, Allegati (API/Data Act) | **Minimo:** pieno **EU Data Act Capo VI** → export integrale gratuito **€0 entro 30 gg dal 12/01/2027** | **Bassa** | **#2 — v1 (M2)** |
| **XDENT** *(CompuGroup Medical / CGM Italia)* | **Win/macOS/Linux LAN** (storicamente **4D** + kernel SQL `[campo]`) + **XDENT Cloud** | XLS/CSV anagrafiche, fatture/contabilità, scadenziari + PDF cartelle | **L1:** Anagrafiche, Agenda, Listino, Saldi, PDF cartelle/fatture<br>**L2:** Piani cura, Diario, Odontogramma, RX `[campo]` | *Cloud:* **Data Act €0 (2027)**<br>*LAN:* schema proprietario → GDPR Art. 28 restituzione dati | **Media-Alta** | **#3 — M2/M3** *(on-demand)* |
| **OrisDent** *(OrisLine / Henry Schein: Evo, Q, Air)* | *Evo:* LAN legacy `[campo]`<br>*Q:* Win/Mac con **DB SQL crittografato**<br>*Air:* **Cloud Azure** | XLS/CSV report amministrativi/pazienti/scadenziari + PDF | **L1:** Anagrafiche, Agenda, Listino, Saldi, PDF cartelle/fatture<br>**L2:** Storico clinico/odontogramma (Q bloccato da DB cifrato!) | *Air:* **Data Act €0 (2027)**<br>*Q:* **lock-in tecnico massimo** (DB cifrato) → bypass via L1 GUI o diffida Titolare GDPR | **Alta** *(Q)* / Media *(Air)* | **#4 — M2/M3** *(on-demand)* |
| **Windent** *(Quaderno Elettronico / Zucchetti — 5k+ studi)* | **Windows desktop/LAN** (archivi locali / SQL-MySQL `[campo]`) + backup Zucchetti | XLS/CSV pazienti, fatturato, prima nota, richiami + PDF + cartella allegati LAN | **L1:** Anagrafiche, Agenda, Listino, Saldi, ZIP allegati/PDF<br>**L2:** Piani cura, Diario, Odontogramma `[campo]` | On-premise (no Data Act) + ecosistema Zucchetti → bypass via L1 GUI/allegati locali | **Media-Alta** | **#5 — M3** *(on-demand)* |
| **UNO** *(Dental Trey / Henry Schein — 8k prof.)* | **Windows LAN client-server** (SQL Server `[campo]`) + app iPad + BI cloud MBC | XLS/CSV anagrafiche, scadenziari, fatturato + PDF + allegati LAN | **L1:** Anagrafiche, Agenda, Listino, Saldi, ZIP allegati/PDF<br>**L2:** Piani cura, Diario, Odontogramma `[campo]` | On-premise (no Data Act); stessa capogruppo di OrisDent | **Media-Alta** | **#6 — M3** *(on-demand)* |

---

## 2. Verdetto Architetturale: Pipeline Browser-Only (`05a` + `D-002`) & Strategia a 2 Livelli

1. **Pipeline 100% Browser (zero agenti locali `D-002`):**
   - **Upload diretto S3 UE:** playbook visivo step-by-step per la segreteria (+ modello PEC precompilata **EU Data Act Art. 25–29** per i gestionali cloud `⚖️`) → upload browser **Presigned PUT** (CSV/XLSX/ICS/ZIP fino a 5 GB) su **Bucket 2 (`{studio_id}/imports/{job_id}/`)** → scansione ClamAV → auto-purge file grezzi dopo **14 giorni** dal commit (`P-14`).
   - **Staging, Dedup & Commit Idempotente (`q_heavy_batch`):** worker Procrastinate con `ImporterAdapter` modulare che popola `den_importazioni` / `den_import_righe` (isolate via `studio_id` + `FORCE RLS`), normalizza CF/telefoni E.164/date/valute, deduplica su `codice_fiscale` (+ fallback anagrafico con review), mostra una **Preview Dry-Run** con quadratura saldi aperti e report errori CSV scaricabile, ed esegue **commit transazionale idempotente** con chiave `(studio_id, legacy_source_system, legacy_source_id)` e **rollback 1-click** entro 14 gg.
   - **Protezione Compliance Clinica e Fiscale (`R-05`, `C-01`, `C-05`, `F-01`, `F-04`):**
     - *Storico clinico (`visits`):* marcato `origin = 'legacy_imported'`, **immediatamente read-only**, escluso dalla catena AI `R-05`; i PDF clinici storici vengono indicizzati (`documents.testo_estratto`) per essere letti subito dall'agente Toof senza corrompere la cartella.
     - *Odontogramma FDI (`stati_dentali`):* in Livello 1 solo **PDF allegato** (zero rischio clinico `L. 24/2017`); in Livello 2 importato in stato **`pending_clinical_review`** da confermare dal dentista alla prima visita.
     - *Impianti/UDI (`C-05`):* tag dedicato `legacy_implant_doc` instradato su **Bucket 3 WORM 15 anni**.
     - *Fatture storiche:* vincolo DB `sdi_status = 'locked_legacy'` e `sts_status = 'locked_legacy'` (impossibile il re-invio accidentale su `q_fiscal_sts_sdi`); cutover contabile pulito tramite **saldo aperto per paziente** + ripartenza numerazione/sezionale `F-01`.

2. **Strategia Pragmatica a 2 Livelli (Regola anti-spreco):**
   - **Livello 1 — Self-Service Automatico (< 30 minuti, Giorno 1):** importa **Anagrafiche + Appuntamenti futuri + Listino + Saldi aperti + Archivio PDF storico/RX**. Funziona **subito sul 100% dei gestionali** senza pagare alcun vendor e senza agenti locali. Copre da solo la maggioranza degli studi Piccoli (74% del mercato).
   - **Livello 2 — Migrazione Assistita "Chiavi in Mano" (2–5 gg lavorativi, con Archivio di Prova):** dedicata agli studi Medi/Grandi con centinaia di piani di cura attivi e storici decennali. **Non scrivere i 4 adapter on-premise (`XDENT`, `OrisDent`, `Windent`, `UNO`) al buio:** costruirli **just-in-time** al primo studio pilota reale di ciascun gestionale, trasformando lo script della prima migrazione assistita in adapter riutilizzabile.

---

## 3. Stima Effort di Sviluppo (`06`) & Costo Operativo per Studio Migrato (`07`)

### 3.1 Effort di Sviluppo (Input per Filone `06`)
- **MVP v1 (M1–M2) — 23–33 giorni-persona:** Core Pipeline `den_importazioni` v2 (`12–16 gg`) + Adapter 0 Generico CSV/XLSX/ICS/PDF + Mapping Wizard (`6–9 gg`) + Adapter 1 AlfaDocs (`5–8 gg`).
- **Espansione On-Demand 4 Big On-Premise (M2–M3) — +31–46 giorni-persona:** XDENT (`8–12 gg`), OrisDent (`8–12 gg`), Windent (`8–12 gg`), UNO (`7–10 gg`). **Totale completo: 54–79 gg-persona.**

### 3.2 Costo Operativo Unitario `€/studio migrato` (Input per Filone `07` — IVA escl.)
*(Scenario "Migrazione Chiavi in Mano Gratuita" come leva di acquisizione; Data Ops interno €35–45/h vs Senior/Esterno €55–70/h.)*

| Fascia Migrazione | Ore / Studio | Costo Interno (€35–45/h) | Costo Senior/Esterno (€55–70/h) |
|---|---:|---:|---:|
| **Livello 1 — Self-Service** *(check qualità rapido)* | 0,25–0,50 h | **9 – 22 €** | **14 – 35 €** |
| **Livello 2A — Assistita Standard** *(AlfaDocs / Data Act / export puliti)* | 2,0–4,0 h | **70 – 180 €** | **110 – 280 €** |
| **Livello 2B — Assistita On-Premise** *(XDENT/OrisDent/Windent/UNO con adapter)* | 4,0–8,0 h | **140 – 360 €** | **220 – 560 €** |
| **Livello 2C — Assistita Custom / Coda Lunga / Prima estrazione** | 10,0–18,0 h | **350 – 810 €** | **550 – 1.260 €** |
| **MEDIA PONDERATA — Fase Iniziale (M1–M2, 10–50 studi)** *(20% L1 / 30% L2A / 35% L2B / 15% L2C)* | **~5,7 h** | **~228 € / studio** | **~342 € / studio** |
| **MEDIA PONDERATA — Fase Matura (M3+, ≥200 studi)** *(45% L1 / 30% L2A / 20% L2B / 5% L2C)* | **~2,8 h** | **~110 € / studio** | **~165 € / studio** |

*Impatto CAC operativo cumulato per `07`: **10 studi** `2,3–3,4 k€` · **50 studi** `11,4–17,1 k€` · **200 studi** `22,1–33,1 k€` · **1.000 studi** `110–165 k€` (costo una tantum per nuovo cliente acquisito, interamente variabile con i nuovi ingressi).*
