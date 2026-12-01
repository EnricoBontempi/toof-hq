# 05c — Importatori e Migrazione Dati dai 5 Gestionali Odontoiatrici Italiani · REPORT

**Versione:** v1 · **Data:** 2026-12-01 · **Perimetro:** Estrazione, mapping e pipeline di importazione dati dai 5 principali gestionali odontoiatrici italiani (+ coda lunga) verso Toof · **Escluso:** Architettura core (`05a`), Connettori esterni (`05b`), Gap/Backlog completo (`06`), Modello finanziario (`07`)  
**Basi:** `PLAN.md` v2, `00-codebase-snapshot.md` (2026-11-29), `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`), `SINTESI.md` 01–03, `05a-ARCHITETTURA-SINTESI.md`  
**Valuta:** Euro IVA esclusa · Verifiche al **2026-12-01** (`05c-fonti.md`)

> **Regola di trasparenza tecnica:** nessuno dei 4 vendor on-premise italiani (XDENT, OrisDent, Windent, UNO) pubblica schemi di database aperti né specifiche di export complete. Dove un dettaglio interno di schema o formato file non è documentato pubblicamente da fonte primaria, questo report lo dichiara esplicitamente come **`[Da verificare su campo]`** (zero invenzioni).

> **Vincoli bloccati ereditati da `05a`:**
> 1. **Zero agenti locali (`D-002`):** nessun software, estrattore eseguibile o agent da installare sui PC/server dello studio; il flusso in Toof è **100% via browser**.
> 2. **Pipeline cloud UE:** upload browser via **Presigned PUT** diretto su **Bucket 2 S3 UE (`toof-operational-docs-eu/{studio_id}/imports/`)** → parsing asincrono su coda **Procrastinate `q_heavy_batch`** → staging in **`den_importazioni` / `den_import_righe`** (isolate con `studio_id` + `FORCE RLS`).
> 3. **Compliance clinico-fiscale:** nessuna alterazione della catena immutabile `R-05` / `C-01` (storico clinico importato come `legacy_imported` read-only o PDF indicizzato), retention **15 anni** su Bucket 3 WORM per dispositivi impiantabili/UDI (`C-05`), blocco ri-invio SDI/STS per fatture storiche (`F-01`/`F-04`/`F-08`), e auto-purge dei file grezzi di import post-commit (`P-14`).

---

## 1. Analisi Tecnica dei 5 Gestionali Italiani Target (+ Coda Lunga)

### 1.1 XDENT (CompuGroup Medical Italia — ex Horus / XDENT)
- **Identità & Diffusione:** prodotto da **CompuGroup Medical (CGM Italia)** (storicamente Horus/XDENT S.r.l.), tra i gestionali più diffusi negli studi odontoiatrici strutturati italiani (`Ready 2GO`, `Clinic`, `Network`) [F01, F02].
- **Stack & Storage:** multipiattaforma nativo **Windows, macOS e Linux** in architettura client-server LAN, affiancato dalla variante **XDENT Cloud** e dal servizio di backup remoto cifrato **Xbackup** [F01, F02]. Storicamente la base cross-platform Win/Mac si appoggia all'ambiente relazionale **4D (4th Dimension)** con kernel SQL integrato [F03], affiancato da varianti SQL/cloud gestite da CGM; **schema tabelle interno e tracciato di backup non pubblici `[Da verificare su campo]`**.
- **Export nativi accessibili allo studio (€0, senza pagare CGM):** report tabulari **Excel (`.xls`/`.xlsx`) / CSV** per anagrafiche/liste pazienti, fatturazione/contabilità/tracciati commercialista e scadenziari; esportazione **PDF** di schede cliniche e preventivi. L'estrazione massiva relazionale di odontogrammi, diari clinici completi e PACS/RX richiede accesso al DB/backup o intervento tecnico [F01, F02].
- **Ostacoli reali & Leva legale:**
  - *XDENT Cloud:* pienamente soggetto a **EU Data Act Capo VI** (`Reg. 2023/2854`, Artt. 23–31): preavviso max 2 mesi, transizione 30 gg, **export strutturato gratuito (€0) dal 12/01/2027** [F13].
  - *XDENT on-premise (LAN):* Data Act Capo VI non applicabile; lo studio è proprietario dei dati e Titolare GDPR (Art. 28(3)(g) restituzione dati), ma i file DB locali/4D hanno struttura proprietaria. I vendor on-premise chiedono tipicamente €500–€1.500 per estrazioni custom `[Stima di mercato, da verificare su contratto]`.

### 1.2 OrisDent (OrisLine / Henry Schein One Italia — Evo / Q / Mac / Air)
- **Identità & Diffusione:** storico leader italiano (oltre 20 anni di base installata) acquisito da **Henry Schein One** [F04]. Coesistono tre famiglie sul campo: **OrisDent Evo** (desktop legacy), **OrisDent Q** (desktop Windows/macOS moderno) e **OrisDent Air** (Cloud SaaS su **Microsoft Azure**) [F04, F05].
- **Stack & Storage:**
  - *OrisDent Q:* architettura desktop/LAN con **database SQL crittografato nativamente** (esplicitamente pubblicizzato da OrisLine per GDPR e protezione dati) [F04]. Questo impedisce la lettura diretta dei file DB grezzi su disco senza credenziali/tool del vendor!
  - *OrisDent Evo:* client-server locale legacy (`[Motore/schema esatto da verificare su campo]`).
  - *OrisDent Air:* Cloud SaaS multi-tenant su Azure [F05].
- **Export nativi accessibili allo studio (€0):** esportazioni tabulari **Excel/CSV** da reportistica amministrativa (anagrafiche pazienti, liste di richiamo, scadenziari, fatturato, piani di trattamento sintetici) e stampe **PDF** di cartelle/preventivi [F04]. Dump relazionale integrale **non accessibile direttamente** su OrisDent Q (DB cifrato) senza richiesta a OrisLine/Henry Schein.
- **Ostacoli reali & Leva legale:**
  - *OrisDent Air (Cloud):* pieno diritto allo switching gratuito a **€0 dal 12/01/2027** ex **EU Data Act Art. 29** [F13].
  - *OrisDent Q / Evo (on-premise):* **lock-in tecnico più alto tra i 5** a causa del DB SQL cifrato di Q. Leva chiave: usare **Livello 1 Self-Service** (export GUI Excel/CSV + PDF cartelle) per non pagare il vendor, oppure diffida/richiesta formale di restituzione dati del Titolare (GDPR Art. 28 + proprietà dei dati) [F14].

### 1.3 Windent (Quaderno Elettronico / Gruppo Zucchetti)
- **Identità & Chiarimento su "Swident":** **Windent** è sviluppato da **Quaderno Elettronico** (fondata nel 1991), acquisita dal **Gruppo Zucchetti** ("oltre 5.000 studi" in Italia, affiancato da *Poliwin* e *Winodlab*) [F06]. **Nota di verifica:** **Swident NON è un software gestionale** — è un produttore italo-svizzero di riuniti/poltrone dentali con sede nel bolognese (`swident.it`) [F07], già escluso da `ASSUNZIONI.md` §10.
- **Stack & Storage:** applicativo **Windows desktop / client-server LAN** (struttura ad archivi locali + file `.ini`, con servizi opzionali di backup remoto Zucchetti e interfacce verso imaging RVG/TAC) [F06]. Il motore DB varia tra configurazioni locali/legacy e ambienti SQL/MySQL/Firebird `[Motore esatto per versione e schema tabelle da verificare su campo]`.
- **Export nativi accessibili allo studio (€0):** esportazione tabellare **CSV/Excel** di elenchi pazienti, fatturato, prima nota/commercialista e liste richiami; esportazione **PDF** di cartelle e preventivi; cartella allegati/documenti normalmente accessibile su file system LAN `[Struttura cartelle allegati da verificare su campo]`.
- **Ostacoli reali & Leva legale:** on-premise Windows senza obbligo Data Act Capo VI; forte ecosistema Zucchetti (contabilità + fatturazione elettronica Digital Hub). La migrazione degli allegati locali e delle tabelle anagrafiche/contabili è più lineare in Livello 1 (CSV/PDF) rispetto a OrisDent Q, mentre odontogramma e piani di cura complessi richiedono reverse-mapping su campo.

### 1.4 AlfaDocs (Cloud SaaS)
- **Identità & Diffusione:** leader cloud-native italiano ("11.000+ studi medici e dentistici", `ASSUNZIONI.md` §10), con base utenti già abituata al modello SaaS/browser (target naturale ad alta propensione di switching verso Toof).
- **Stack & Storage:** **100% Cloud SaaS** (web app browser, backup gestiti dal vendor) [F08, F09].
- **Export nativi & API accessibili allo studio (€0, verificati su fonti ufficiali [F08, F10]):**
  - **CSV nativi integrati in UI:**
    1. *Contabilità > Fatture:* `Scarica CSV` (data, numero, paziente, CF, indirizzo, netto, IVA, ritenuta, bollo, lordo) e **`Scarica CSV con prestazioni`** (dettaglio riga per riga delle prestazioni fatturate!) [F08];
    2. *Listino prestazioni:* export nativo **CSV** [F08];
    3. *Pazienti / Marketing:* export **CSV** anagrafiche/destinatari (con campi standard Nome, Cognome, Sesso, Data/Luogo nascita, Indirizzo, CAP, Città, Provincia, CF, Email, Telefoni) [F08];
  - **Agenda:** sincronizzazione nativa **Google Calendar Sync** (che consente a Toof di importare gli appuntamenti futuri in 1 click via `05b`!) [F10];
  - **Chiavi API self-service:** lo studio (ruolo Titolare/Admin) può generare autonomamente una **API Key** + `Practice ID` + `Archive ID` da `Impostazioni > Studio > Chiavi API` (usata anche dal connettore ufficiale Make.com) [F10] `[Copertura esatta degli endpoint REST di lettura per diari/piani/odontogramma da verificare su campo con API key di un design partner]`.
- **Ostacoli reali & Leva legale:** **il più facile da migrare tra i 5!** Oltre agli export CSV/API già disponibili oggi, essendo 100% Cloud SaaS rientra **integralmente nell'EU Data Act Capo VI**: dal **12/01/2027** AlfaDocs è obbligata per legge a fornire l'export completo strutturato di tutti i dati dello studio (incluse cartelle cliniche, piani di cura e allegati) **a costo €0 entro 30 giorni** [F13].

### 1.5 UNO (Dental Trey — Gruppo Henry Schein)
- **Identità & Diffusione:** confermato il prodotto esatto: **UNO Gestione Studio** di **Dental Trey** (gruppo Henry Schein, circa "8.000 professionisti" dichiarati) [F11], suite modulare storica in Italia con moduli *paperless*, magazzino/UDI e BI (*My Business Cloud - MBC*).
- **Stack & Storage:** applicativo **Windows desktop / client-server LAN** con backend/web service locale (tipicamente basato su **Microsoft SQL Server** nelle installazioni strutturate) + companion app iPad/mobile (*UNO Segreteria Digitale*) + modulo cloud KPI *MBC* [F11]. **Schema DB interno non pubblico `[Da verificare su campo]`**.
- **Export nativi accessibili allo studio (€0):** liste anagrafiche, scadenziari, fatturato e report contabili in **Excel/CSV** e documenti in **PDF**; cartella allegati/immagini su server LAN `[Percorsi e tracciati esatti da verificare su campo]`.
- **Ostacoli reali & Leva legale:** on-premise LAN (no Data Act Capo VI); stessa capogruppo di OrisDent (Henry Schein), con assistenza migrazione gestita centralmente dal vendor. Come per Windent/XDENT, Livello 1 Self-Service su CSV/XLSX/PDF sblocca il passaggio immediato senza dipendere da Dental Trey.

### 1.6 Coda Lunga (Deltadent, Gesden, Sinfonia, ConfiDent, GipoNext/GipoDental, MIND ANDI, Excel)
- **GipoNext / GipoDental** (Docplanner) e **ConfiDent Cloud**: Cloud SaaS → pienamente coperti da **EU Data Act Art. 29 (€0 dal 12/01/2027)** + export CSV anagrafiche/fatture [F12, F13].
- **Deltadent, Gesden, Sinfonia, MIND (ANDI), fogli Excel**: software eterogenei (prevalentemente desktop Windows/SQL Server/Firebird/Access o web verticali). Non giustificano adapter dedicati in v1: coperti al 100% dall'**Adapter Generico CSV/XLSX/ICS/PDF** con **Column-Mapping Wizard** visuale in browser (e, se necessario, da Livello 2 Assistita per lo storico relazionale).

### 1.7 Matrice di Migrabilità per Entità (Auto Livello 1 vs Assistita Livello 2)

*(Legenda: **AUTO-L1** = self-service <30 min via CSV/XLSX/ICS/PDF senza pagare il vendor · **ASS-L2** = migrazione assistita via dump DB / API / Data Act export · **PDF-L1** = archiviazione PDF integrale indicizzato in `documents` senza rischi di corruzione clinica.)*

| Entità Target in Toof | Tabella Toof | AlfaDocs | XDENT | OrisDent (Evo/Q/Air) | Windent | UNO | Coda Lunga |
|---|---|---|---|---|---|---|---|
| **Anagrafiche pazienti** (CF, contatti) | `patients` | **AUTO-L1** (CSV/API) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (CSV/XLSX) |
| **Agenda / Appuntamenti futuri** | `calendar_events` | **AUTO-L1** (GCal/API) | **AUTO-L1** (XLS/ICS) | **AUTO-L1** (XLS/ICS) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (ICS/CSV) |
| **Listino prestazioni** | `amm_voci_listino` | **AUTO-L1** (CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (CSV/XLSX) |
| **Saldi aperti & Scadenze** | `amm_registro` / `amm_scadenze_rate` | **AUTO-L1** (CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (XLS/CSV) | **AUTO-L1** (CSV/XLSX) |
| **Fatture storiche (archivio)** | `documents` (`legacy_invoice`) | **AUTO-L1** (CSV+PDF) | **AUTO-L1** (XLS+PDF) | **AUTO-L1** (XLS+PDF) | **AUTO-L1** (XLS+PDF) | **AUTO-L1** (XLS+PDF) | **PDF-L1** |
| **Piani di cura & Preventivi attivi** | `pc_piani`, `pc_cure`, `amm_preventivi` | **ASS-L2** *(API/DataAct)* | **ASS-L2** *(PDF-L1)* | **ASS-L2** *(PDF-L1)* | **ASS-L2** *(PDF-L1)* | **ASS-L2** *(PDF-L1)* | **PDF-L1 / ASS-L2** |
| **Diario clinico / Visite storiche** | `visits` (`legacy_imported`) o `documents` | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1** |
| **Odontogramma / Stati dentali (FDI)** | `stati_dentali` (`to_verify`) | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1 / ASS-L2** | **PDF-L1** |
| **Allegati, Consensi, RX, Impianti (`C-05`)** | `documents` + Bucket 2/3 WORM | **AUTO-L1** (ZIP) / **ASS-L2** | **AUTO-L1** (ZIP) | **AUTO-L1** (ZIP) / **ASS-L2** | **AUTO-L1** (ZIP) | **AUTO-L1** (ZIP) | **AUTO-L1** (ZIP) |

---

## 2. Architettura della Pipeline di Importazione in Toof (100% Browser, Compatibile `05a` / `D-002`)

La pipeline estende le tabelle esistenti `den_importazioni` e `den_import_righe` (`00-codebase-snapshot.md` §2) rispettando integralmente i vincoli di `05a` (zero agenti locali `D-002`, upload diretto S3 UE, Procrastinate `q_heavy_batch`, `studio_id` + `FORCE RLS`).

```text
  [ 1. EXPORT GUIDATO LATO STUDIO ]
   Playbook visivo in-app (step-by-step per XDENT / OrisDent / Windent / AlfaDocs / UNO)
   + Kit PEC precompilata EU Data Act Art. 25–29 (per Cloud SaaS)
                         │
                         ▼
  [ 2. UPLOAD BROWSER SICURO (Zero Agente Locale D-002) ]
   Next.js UI → POST /api/v1/imports/presign → Presigned PUT multipart (fino a 5 GB/ZIP)
   → OVHcloud S3 Bucket 2 UE: toof-operational-docs-eu/{studio_id}/imports/{job_id}/raw/
   • Virus/MIME scan (ClamAV container su q_heavy_batch)
   • Lifecycle auto-delete file grezzi dopo 14 gg dal commit (P-14)
                         │
                         ▼
  [ 3. PARSING ASINCRONO & STAGING (Procrastinate: q_heavy_batch) ]
   ImportWorker seleziona ImporterAdapter (generic_csv | alfadocs | xdent | orisdent | windent | uno)
   • Auto-detect encoding (UTF-8 / Windows-1252 / ISO-8859-1) e separatori (;, , \t)
   • Normalizzazione: CF uppercase + check digit, telefoni E.164 (+39), date IT (DD/MM/YYYY),
     importi europei (1.234,56 → Decimal)
   • Scrittura staging in `den_import_righe` (status: valid | warning | duplicate | error)
                         │
                         ▼
  [ 4. VALIDAZIONE, DEDUPLICAZIONE & PREVIEW INTERATTIVA ]
   • Chiave forte dedup pazienti: `codice_fiscale` normalizzato
   • Chiave fallback (esteri/minori senza CF): `(lower(cognome), lower(nome), data_nascita)` + flag review
   • Dry-Run Dashboard (stile AlfaDocs Test Import): conteggi esatti, somma quadrata saldi aperti,
     download CSV errori riga-per-riga, risoluzione conflitti prima del commit
                         │
                         ▼
  [ 5. COMMIT TRANSAZIONALE IDEMPOTENTE + ROLLBACK ]
   • Transazione per batch con `import_batch_id` su tutte le righe create
   • Idempotenza via `(studio_id, legacy_source_system, legacy_source_id)` → rieseguibile senza duplicati!
   • Rollback 1-click (entro 14 gg, finché non esistono nuove visite/fatture collegate ai record importati)
   • Audit log completo in `audit_events` (P-08)
```

### 2.1 Gestione Critica di Storico Clinico (`R-05`, `C-01`, `C-05`) e Contabile (`F-01`, `F-08`)

Per garantire che la migrazione **non comprometta mai la compliance clinica o fiscale di Toof**:

1. **Separazione netta Storico Clinico vs Catena `R-05`/`C-01`:**
   - Tutte le righe importate in `visits` ricevono `origin = 'legacy_imported'`, `legacy_source_system`, `legacy_source_id`, `is_locked = true` (read-only immediato) e **bypassano la catena AI 4-stadi `R-05`**. In UI sono rese con badge chiaro *"Storico importato da [Gestionale] il [Data]"*.
   - Per i diari non strutturati (o in Livello 1), la cartella clinica storica esportata in PDF viene archiviata in `documents` (`doc_type = 'legacy_clinical_record'`), con estrazione testo server-side (`pypdf` già presente in backend!) in `documents.testo_estratto` → **l'agente Toof (`leggi_documento`) può consultare subito tutta la storia del paziente senza corrompere il database clinico!**
2. **Odontogramma FDI (`stati_dentali` — Sicurezza Clinica L. 24/2017):**
   - Ogni gestionale italiano codifica in modo proprietario stati dentali, superfici (M/O/D/B/L), ponti, devitalizzazioni e impianti. Una traduzione automatica errata di un elemento dentale è un rischio clinico grave (`L. 24/2017`).
   - **Regola ferrea:** in **Livello 1** l'odontogramma legacy entra solo come **PDF/immagine allegata** in `documents`; in **Livello 2 (Assistita)** gli stati dentali mappati sulla numerazione FDI (`11–48`, `51–85`) entrano in `stati_dentali` con stato **`verification_status = 'pending_clinical_review'`** (banner arancione che chiede al dentista 1 click di conferma alla prima visita del paziente).
3. **Impianti e Dispositivi su Misura (`C-05` — Retention 15 Anni):**
   - Lo ZIP di allegati importato prevede una sottocartella/tag dedicata `impianti_dispositivi/` (dichiarazioni All. XIII MDR, etichette UDI/lotto) che il worker instrada direttamente in **Bucket 3 WORM con retention 15 anni (`toof-compliance-worm-eu`)** [F17].
4. **Contabilità, Numerazione e Blocco Re-invio SDI/STS (`F-01`, `F-04`, `F-08`):**
   - Le fatture storiche importate sono marcate `legacy_imported = true`, **`sdi_status = 'locked_legacy'`**, **`sts_status = 'locked_legacy'`** (vincolo DB `CHECK` che impedisce fisicamente a `q_fiscal_sts_sdi` di inviare al Sistema TS o allo SDI fatture importate!).
   - **Cutover contabile pulito (Livello 1):** si importa il **saldo residuo aperto per paziente** (`opening_balance_legacy` con checksum di quadratura totale pre/post import) + i PDF delle fatture storiche in `documents`, e lo studio imposta in `amm_contatori_preventivi` / `amm_contatori_fatture` il **numero progressivo di partenza** (o un nuovo sezionale dedicato, es. `1/T/2027`) concordato col commercialista.

---

## 3. Strategia Pragmatica a 2 Livelli, Priorità di Sviluppo e Costi Operativi

### 3.1 Confine Netto: Livello 1 (Self-Service v1) vs Livello 2 (Migrazione Assistita "Chiavi in Mano")

| Dimensione | **Livello 1 — Self-Service Automatico (MVP Giorno 1)** | **Livello 2 — Migrazione Assistita "Chiavi in Mano"** |
|---|---|---|
| **Tempo di attivazione** | **< 30 minuti** in autonomia dalla segreteria | **2–5 giorni lavorativi** (con Test Import + approvazione studio) |
| **Dati migrati** | Anagrafiche pazienti (`patients`), Appuntamenti futuri (`calendar_events`), Listino (`amm_voci_listino`), Saldi aperti (`amm_registro`), ZIP PDF cartelle/fatture/RX/impianti (`documents`) | Tutto Livello 1 **+** Piani di cura & preventivi aperti (`pc_piani`/`amm_preventivi`), Diario clinico strutturato (`visits` `legacy_imported`), Odontogramma FDI (`stati_dentali` `pending_clinical_review`), Storico pagamenti dettagliato |
| **Dipendenza dal vecchio vendor** | **ZERO** (usa solo export GUI Excel/CSV/PDF + GCal già accessibili allo studio) | Media-Alta per on-premise chiusi (es. DB cifrato OrisDent Q); **ZERO dal 12/01/2027** per i Cloud SaaS (EU Data Act Art. 29) |
| **Target ideale** | Studi Piccoli (74% del mercato) e studi che vogliono partire il giorno stesso | Studi Medi/Grandi (26% del mercato) con centinaia di piani di cura attivi o DB storici decennali |

### 3.2 Ordine di Priorità di Sviluppo & Effort Stimato (Input per Filone `06`)

> **Regola ingegneristica anti-spreco:** **NON sviluppare parser binari/SQL dei 4 gestionali on-premise al buio.** I loro schemi non sono pubblici e cambiano tra major version (`Evo` vs `Q`, ecc.). In **v1 (M1–M2)** costruire solo il **Core + Adapter Generico + Adapter AlfaDocs**; costruire gli adapter verticali `XDENT → OrisDent → Windent → UNO` **just-in-time** al primo studio pilota reale di ciascun gestionale (trasformando lo script della prima migrazione assistita in un `ImporterAdapter` riutilizzabile!).

| Priorità | Modulo / Adapter | Motivazione (Quota IT + Fattibilità) | Milestone | Effort Stimato (`06`) |
|---:|---|---|---|---|
| **1** | **Core Pipeline `den_importazioni` v2** (Presigned PUT ZIP, ClamAV, `q_heavy_batch`, Dedup CF, Preview, Rollback, flag `legacy_imported`) | Infrastruttura obbligatoria unica per tutti i gestionali (`05a` + `D-002`) | **M1–M2 (v1)** | **12–16 gg** |
| **2** | **Adapter 0 — Generico CSV/XLSX/ICS/PDF + Mapping Wizard** | Copre subito **Livello 1 Self-Service per il 100% degli studi** (tutti i 5 Big + tutta la coda lunga!) | **M1–M2 (v1)** | **6–9 gg** |
| **3** | **Adapter 1 — AlfaDocs** (preset CSV fatture/prestazioni/listino/pazienti + GCal/API + Data Act dump) | **11.000+ studi**, 100% cloud, export CSV documentati + Data Act €0 dal 12/01/2027 → ROI più alto e immediato | **M2 (v1)** | **5–8 gg** |
| **4** | **Adapter 2 — XDENT (CGM)** | Altissima diffusione su studi strutturati; preset GUI + parser dump reale su campo | **M2–M3** *(on-demand)* | **8–12 gg** |
| **5** | **Adapter 3 — OrisDent (Evo/Q/Air)** | Altissima base installata storica; Air coperto da Data Act; Q ha DB cifrato → dipendenza export GUI/vendor | **M2–M3** *(on-demand)* | **8–12 gg** |
| **6** | **Adapter 4 — Windent (Zucchetti)** | **5.000+ studi**, Windows LAN; preset GUI + parser archivio locale su campo | **M3** *(on-demand)* | **8–12 gg** |
| **7** | **Adapter 5 — UNO (Dental Trey)** | **8.000 professionisti**, LAN/SQL Server; preset GUI + parser DB su campo | **M3** *(on-demand)* | **7–10 gg** |
| | **Totale MVP v1 (Core + Generico + AlfaDocs)** | **Copertura Livello 1 al 100% + AlfaDocs nativo** | **M1–M2** | **23–33 gg** |
| | **Totale Completo (tutti i 5 Big + Generico)** | **Piena copertura Livello 1 + 2 sui 5 Big** | **M1–M3** | **54–79 gg** |

### 3.3 Costo Operativo Unitario di Migrazione (`€/studio migrato` — Input per Filone `07`)

Se Toof offre la **migrazione "chiavi in mano" gratuita** come leva di acquisizione (prassi standard di mercato verificata su AlfaDocs e XDENT [F01, F09]), il costo operativo vivo per studio (Onboarding / Data Ops Specialist in Italia: **€35–€45/h** costo azienda interno; **€55–€70/h** consulente/senior esterno — IVA escl.) è:

| Tipologia Migrazione | Ore Uomo / Studio | Costo Interno (€35–45/h) | Costo Senior/Esterno (€55–70/h) | Note Operative |
|---|---:|---:|---:|---|
| **Livello 1 — Self-Service** *(check qualità rapido)* | **0,25 – 0,50 h** | **9 – 22 €** | **14 – 35 €** | Segreteria carica CSV/ZIP da browser; supporto leggero |
| **Livello 2A — Assistita Standard** *(AlfaDocs / Data Act / export puliti)* | **2,0 – 4,0 h** | **70 – 180 €** | **110 – 280 €** | Mapping, Test Import, verifica quadratura saldi, commit |
| **Livello 2B — Assistita On-Premise con Adapter Maturo** *(XDENT/OrisDent/Windent/UNO)* | **4,0 – 8,0 h** | **140 – 360 €** | **220 – 560 €** | Estrazione guidata, normalizzazione piani/diario, Test Import, QA |
| **Livello 2C — Assistita Custom / Coda Lunga / Prima Estrazione** | **10,0 – 18,0 h** | **350 – 810 €** | **550 – 1.260 €** | Reverse-mapping DB nuovo, script ETL ad-hoc, bonifica dati |
| **MEDIA PONDERATA — Fase Iniziale (M1–M2, primi 10–50 studi)** ¹ | **~5,7 h / studio** | **~228 € / studio** | **~342 € / studio** | Mix 20% L1 · 30% L2A · 35% L2B · 15% L2C (adapter ancora in costruzione) |
| **MEDIA PONDERATA — Fase Matura (M3+, da 200+ studi)** ² | **~2,8 h / studio** | **~110 € / studio** | **~165 € / studio** | Mix 45% L1 · 30% L2A · 20% L2B · 5% L2C (5 adapter maturi + Data Act €0) |

*Impatto CAC operativo cumulato per il filone `07` (migrazione "chiavi in mano" offerta gratis allo studio): onboarding primi **10 studi** ≈ **2,3–3,4 k€** · **50 studi** ≈ **11,4–17,1 k€** · **200 studi** ≈ **22,1–33,1 k€** · **1.000 studi** ≈ **110–165 k€** (100% variabile per nuovo cliente acquisito, cioè ~1,5 FTE Data Ops a regime per onboarding 100 studi/mese!).*
