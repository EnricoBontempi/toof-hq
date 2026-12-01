# 05a — Architettura Dati, Multi-Tenancy e Infrastruttura UE (Scatole 1, 2 e 3) · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** Scatole 1 (Compute/Frontend/Worker/Code), 2 (Database Multi-Tenant) e 3 (Object Storage/WORM/KMS/Backup/Resilienza) + Sicurezza applicativa trasversale · **Escluso:** Connettori esterni (oggetto di `05b`) e GPU LLM (escluse da filone `04`)  
**Basi:** `PLAN.md` v2, `00-codebase-snapshot.md` (2026-11-29), `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`, `D-003`, `D-007`), `SINTESI.md` dei filoni `01`, `02`, `03`, `04`  
**Valuta e cambio:** Euro IVA esclusa · `1 € = 1,11 USD` (`D-007`) · Listini e certificazioni verificati al **2026-11-30** (`05a-fonti.md`)

> **Nota metodologica.** Tutte le scelte architetturali sono oggettive, prive di assunzioni sul capitale disponibile (`D-004`), e tracciate agli ID di requisito `R-xx` (01), `P-xx` (02), `F-xx` e `C-xx` (03). Il dimensionamento copre la scala da **10 a 20.000 studi** (oltre il 40% del mercato italiano di 46.953 studi) senza riscritture distruttive, calcolato sia sul **Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande)** introdotto dal filone `04` sia sul **Profilo Medio BASE** e sullo **Stress Grande** di `ASSUNZIONI.md`.

---

## 0. Architettura Target d'Insieme (Le 3 Scatole + Evoluzione Cell-Based)

L'architettura target sostituisce integralmente l'attuale catena single-tenant del prototipo (`Browser → Vercel US Edge rewrites() → Render Free 1 istanza → Supabase single-tenant`) con uno stack **100% sovrano UE**, portabile (Docker/Kubernetes/PostgreSQL vanilla) e progettato per evolvere per fasi da **10 a 20.000 studi** senza alcuna riscrittura applicativa:

```text
                    [ Browser Studio Odontoiatrico — Italia / UE ]
                         │  TLS 1.3 (HSTS) · Cookie HttpOnly SameSite=Lax
                         │  (Upload audio/RX pesanti: Presigned PUT diretto → S3 UE)
                         ▼
         ┌───────────────────────────────────────────────────────────────────┐
         │  SCATOLA 1 — EDGE / COMPUTE / CODE (100% UE — OVHcloud MIL 3-AZ) │
         │                                                                   │
         │  [ Load Balancer L7 3-AZ (app.toof.it) — Zero transito extra-UE ] │
         │             ├── /          ──► [ Next.js 16 SSR standalone (HA) ] │
         │             └── /api/*     ──► [ FastAPI API Pods (HA, HPA)     ] │
         │                                   │  • Auth Argon2 + MFA (P-06)   │
         │                                   │  • RBAC 4 ruoli (P-07)        │
         │                                   │  • TenantContext + SET LOCAL  │
         │                                   │  • Modulo Scribe isolato R-14 │
         │                                   │  • PII Scrubber log (P-09)    │
         │                                   ▼                               │
         │  [ Code Persistenti Idempotenti: Procrastinate (PG) → +Valkey ]  │
         │   • q_scribe (STT + bozza, purge ≤24h P-10)                       │
         │   • q_fiscal_sts_sdi (idempotente, retry, alert 5gg F-06 → 05b)   │
         │   • q_messaging_sync (WhatsApp/Mail/Cal → 05b)                    │
         │   • q_heavy_batch (Export Data Act P-17, WORM seal, purge P-14)   │
         │                                   │                               │
         │  [ Predisposizione AI (04): Router API UE (Mistral/OpenAI UE/     │
         │    Bedrock UE) + Node Pool GPU HDS privato faster-whisper ≥660 ]  │
         └─────────────────┬───────────────────────────────┬─────────────────┘
                           │ Private Network (vRack/VPC)   │ Private S3 / KMS
                           ▼                               ▼
 ┌─────────────────────────────────────────┐ ┌─────────────────────────────────────────┐
 │  SCATOLA 2 — DATABASE MULTI-TENANT UE   │ │  SCATOLA 3 — STORAGE, WORM, KMS & DR   │
 │                                         │ │                                         │
 │  [ Control Plane: studio_registry ]     │ │  [ Bucket 1: toof-ephemeral-audio-eu ]  │
 │   studio_id → cell_id, wrapped_dek,     │ │   • No versioning · Lifecycle 24h P-10  │
 │   feature_flags, quota, status          │ │                                         │
 │                                         │ │  [ Bucket 2: toof-operational-docs-eu ] │
 │  [ Celle Dati (1 cella / ~1.5-2k studi) │ │   • Standard 3-AZ · {studio_id}/...     │
 │    0–2k: 1 cella · 20k: 10 celle ]      │ │   • Presigned GET 60-120s + Audit VIEW  │
 │   ├─ PgBouncer (Transaction Mode)       │ │                                         │
 │   ├─ PostgreSQL 17/18 HA (Primary+Stby) │ │  [ Bucket 3: toof-compliance-worm-eu ]  │
 │   │   • studio_id NOT NULL + FORCE RLS  │ │   • Object Lock COMPLIANCE MODE         │
 │   │   • FK composte (studio_id, id)     │ │   • 10y cartella/R-05/disclosure P-14   │
 │   │   • clinical_record_versions (WORM) │ │   • 15y impianti/UDI/All.XIII C-05      │
 │   │   • audit_events (partiz. mensile)  │ │   • 30m audit log Parquet P-08          │
 │   │   • tenant_usage_events (metering)  │ │   • Auto-tiering >24m → Cold Archive    │
 │   └─ Read Replica (Export P-17 / Audit) │ │                                         │
 │                                         │ │  [ KMS UE (OKMS) + Envelope DEK/studio] │
 │  Backup PITR (RPO ≤5m) + Cross-Region   │ │  [ Restore Test Automatico P-16 ]       │
 └─────────────────────────────────────────┘ └─────────────────────────────────────────┘
```

### Matrice sintetica di tracciabilità Requisiti → Scatole

| Requisito | Obbligo sintetico | Scatola / Componente che lo soddisfa |
|---|---|---|
| `R-03` | `LLM_VISION_ENABLED=false` clinico | Scatola 1 (config validata fail-closed in `config.py` + policy IAM/router) |
| `R-05`, `C-01` | Versioning immutabile append-only 4 stadi + immodificabilità per seduta | Scatola 2 (`clinical_record_versions` no-UPDATE/DELETE + hash chain) + Scatola 3 (WORM 10 anni) |
| `R-06` | Risoluzione bloccante `punti_incerti` | Scatola 2 (check constraint/transizione stato `STAGE_3 → STAGE_4`) |
| `R-10`, `P-16` | Patch management (critiche ≤ 72h), backup cifrati UE + restore test | Scatola 1 (CI Trivy/Renovate + rolling deploy K8s) + Scatola 3 (PITR + CronJob restore test) |
| `R-14` | Isolamento modulare + feature flag AI Scribe | Scatola 1 (`modules/scribe/` con porta astratta + `tenant_features.ai_scribe_enabled`) |
| `P-02` | Residenza 100% UE, stop proxy Vercel `rewrites()` | Scatola 1 (Next.js 16 standalone + Ingress UE `app.toof.it`) + Scatole 2–3 in UE |
| `P-04` | Isolamento multi-tenant forte + test anti-leak | Scatola 2 (`studio_id` + `FORCE RLS` + PgBouncer `SET LOCAL` + CI gate) + Scatola 3 (`{studio_id}/`) |
| `P-05`, `P-20` | TLS 1.3, AES-256, KMS UE + envelope encryption per tenant | Scatola 3 (OKMS/KMS UE + KEK per cella + DEK per studio per segreti STS/OAuth e crypto-shredding) |
| `P-06`, `P-07` | MFA obbligatoria (TOTP/WebAuthn) + session timeout + RBAC 4 ruoli | Scatola 1 (FastAPI auth/RBAC middleware) + Scatola 2 (`user_mfa_factors`, `role_permissions`) |
| `P-08` | Audit log WORM di letture e scritture cartella ≥ 24 mesi + alert anomalie | Scatola 2 (`audit_events` partizionata mensile, batch writer) + Scatola 3 (WORM Parquet 30m) |
| `P-09` | Zero PII nei log applicativi + fix `services/muse.py:546` | Scatola 1 (PII scrubber filter + observability UE senza PII) |
| `P-10` | `KEEP_AUDIO=false` bloccato, auto-purge audio ≤ 24h | Scatola 1 (`q_scribe` hard delete + DLQ purge) + Scatola 3 (Bucket 1 lifecycle 24h) |
| `P-14`, `C-05` | Retention WORM 10 anni cartella/`R-05`/disclosure, 15 anni impianti, purge chat/msg | Scatola 1 (`q_heavy_batch` cron purge) + Scatola 3 (Bucket 3 Object Lock Compliance Mode 10y/15y) |
| `P-17` | Export integrale tenant gratuito EU Data Act (JSON/CSV/PDF + allegati) | Scatola 1 (`q_heavy_batch` export engine) + Scatola 2 (Read Replica) + Scatola 3 (zero egress) |
| `F-06` | Deleghe/credenziali STS sicure, coda idempotente, alert scarti 5 gg | Scatola 1 (`q_fiscal_sts_sdi` + `idempotency_keys` + DLQ alerting) + Scatola 3 (KMS segreti) |
| `D-002` | Nessun agente locale per imaging | Scatola 1/3 (upload browser Presigned PUT verso Bucket 2; nessuna componente installata in studio) |

---

## 1. Dimensionamento dei Carichi e Crescita Volumi (10 → 20.000 studi)

Tutti i dimensionamenti derivano direttamente da `ASSUNZIONI.md` v1 e dal **Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande = 2,17 poltrone medie)** validato nel filone `04`.

### 1.1 Profili di carico unitari per studio

| Metrica operativa per studio | Mix Reale IT (74/20/6) | Profilo Medio (BASE) | Profilo Grande (STRESS) |
|---|---:|---:|---:|
| Utenti Toof attivi | 3,20 | 5,00 | 12,00 |
| Visite / giorno (20 gg/mese) | 13,02 *(260/mese)* | 22,00 *(440/mese)* | 45,00 *(900/mese)* |
| Upload Scribe / mese *(audio in transito)* | 176 *(0,61 GB/mese)* | 308 *(1,11 GB/mese)* | 720 *(3,11 GB/mese)* |
| Turni agente Toof / mese | 903 | 1.460 | 3.280 |
| Fatture & invii STS / mese | 130 | 220 | 450 |
| Messaggi WhatsApp/SMS in uscita / mese | 352 | 594 | 1.215 |
| Picco HTTP API stimato (ora punta 10–12 / 16–18) | ~0,025 RPS | ~0,042 RPS | ~0,085 RPS |
| Crescita DB relazionale hot / anno | ~0,30 GB | ~0,50 GB | ~0,90 GB |
| Nuovi file Object Storage + WORM / anno | **2,00 GB** *(1,82 docs + 0,18 WORM)* | **3,40 GB** *(3,10 + 0,30)* | **6,80 GB** *(23,4 GB con RX manuali)* |
| Egress stimato / mese *(download PDF, asset, export Data Act ammortizzati)* | 1,50 GB | 2,50 GB | 5,00 GB |

### 1.2 Volumi aggregati di piattaforma (Mix Reale Italiano, Anno 3 steady-state)

| Scala ($N$ studi) | Utenti attivi | Picco API (RPS) | Picco Scribe (upload/s) | Audit log eventi/mese | DB Hot totale (Anno 3) | Celle DB target | Object Storage (Anno 3: 67% Hot / 33% Cold) | Object Storage (Anno 10: 20% Hot / 80% Cold) | Egress/mese |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 32 | 0,3 | 0,005 | 28 k | ~20 GB *(min)* | 1 | 61 GB | 200 GB | 50 GB *(min)* |
| **50** | 160 | 1,3 | 0,024 | 140 k | 45 GB | 1 | 302 GB | 1,0 TB | 75 GB |
| **200** | 640 | 5,0 | 0,098 | 560 k | 180 GB | 1 | 1,2 TB | 4,0 TB | 300 GB |
| **1.000** | 3.200 | 25 | 0,49 | 2,8 M | 900 GB | 1 | 6,0 TB | 20,0 TB | 1,5 TB |
| **5.000** | 16.000 | 125 | 2,44 | 14,0 M | 4,5 TB | **3** | 30,2 TB | 100,2 TB | 7,5 TB |
| **10.000** | 32.000 | 250 | 4,88 | 28,0 M | 9,0 TB | **5** | 60,3 TB | 200,3 TB | 15,0 TB |
| **20.000** | 64.000 | 500 *(burst 1.200)* | 9,77 | 56,0 M | 18,0 TB | **10** | 120,6 TB | 400,6 TB | 30,0 TB |

**Osservazione chiave di dimensionamento:** il carico HTTP/CRUD odontoiatrico è moderato anche a 20.000 studi (~500 RPS medi di picco, 1.200 RPS burst), mentre i **due veri driver infrastrutturali a scala** sono: (1) la **dimensione cumulativa del DB relazionale** (che supera i 2 TB tra 1.500 e 2.500 studi, rendendo critici autovacuum, backup/PITR e blast radius) e (2) il **traffico egress + storage cumulativo 10–15 anni** (30 TB/mese di egress e 120–400 TB di Object Storage a 20.000 studi).

---

## 2. SCATOLA 2 — Database Relazionale & Multi-Tenancy sulle ~70 tabelle (`P-04`, `R-05`, `P-14`, `C-01`)

### 2.1 Diagnosi dello schema attuale (`00-codebase-snapshot.md` §2)

Lo schema del prototipo presenta ~70 tabelle SQLAlchemy (`models.py`, `models_amm.py`, `models_den.py`, `models_piani.py`) e 48 migrazioni Alembic con quattro debiti bloccanti per il multi-tenant:
1. **Assenza totale di `studio_id` e RLS:** l'intero database equivale a un solo studio.
2. **Chiavi esterne mancanti:** molti `patient_id` sono stringhe prive di `FOREIGN KEY`, esponendo a record orfani e potenziali riferimenti cross-tenant in assenza di vincoli DB.
3. **Tabelle singleton globali:** `amm_intestazione`, `toof_impostazioni`, `email_accounts`, `google_calendar_accounts`, `amm_contatori_preventivi` assumono una sola riga per istanza.
4. **Migrazioni accoppiate all'avvio container:** `deploy/render-avvio.sh` esegue `alembic upgrade head` al boot, incompatibile con deploy multi-replica zero-downtime.

### 2.2 Confronto delle 4 topologie Multi-Tenant fino a 20.000 studi

| Criterio | A. Pool condiviso (`studio_id` + `FORCE RLS`) | B. Schema-per-tenant (`s_{id}.*`) | C. Database-per-tenant (Silo puro) | **D. Ibrida Cell-Based (Pool+RLS per cella da ~1,5–2k studi) — RACCOMANDATA** |
|---|---|---|---|---|
| **Isolamento dati (`P-04`)** | Alto (RLS `FORCE` + `RESTRICTIVE` + FK composte + CI gate) | Medio-Alto (`search_path` fragile con PgBouncer) | Massimo (fisico/logico per DB) | **Molto Alto** (RLS per tenant + segregazione fisica per cella: blast radius max 5–10%) |
| **Impatto su ~70 tabelle & 48 migrazioni** | Unico schema, 1 migrazione Alembic in <10 s | A 1.000 studi = **70.000 tabelle**; a 20k = **1,4M tabelle** → collasso `pg_catalog`/relcache | A 20k studi = 20.000 migrazioni Alembic da orchestrare; impossibile pooling condiviso | **Unico schema per cella** (10 celle a 20k studi = 10 rollout canary automatizzati) |
| **Scalabilità fino a 20.000 studi** | Degrada oltre ~2 TB / ~2.000 studi (vacuum, PITR lento, noisy neighbor) | **Fallisce oltre ~300–500 studi** (anti-pattern Postgres noto) | Costo RAM/CPU esplode 5–10× per overhead idle | **Lineare fino a 20.000+ studi** aggiungendo celle standard senza riscrivere il codice |
| **Restore singolo studio** | PITR su clone temporaneo + estratto SQL per `studio_id` (30–60 min) | `pg_restore -n schema` (ma solo se pochi schemi) | Immediato per singolo DB | **PITR di cella (< 30 min)** su clone temporaneo + estratto chirurgico per `studio_id` |
| **Export EU Data Act (`P-17`)** | Semplice (`WHERE studio_id = :id` su Read Replica) | Semplice (`pg_dump -n`) | Semplice (`pg_dump`) | **Semplice e isolato** (Read Replica della cella dedicata ad export/BI) |
| **Costo a 200 / 20.000 studi** | Minimo (ma non scala pulito a 20k) | Non praticabile a 20k | Proibitivo (>5×) | **Ottimale a ogni scala** (1 cella 10–2.000 studi; 10 celle a 20.000 studi) |
| **Verdetto** | Ottimo solo fino a ~1.500 studi | **SCARTATO** | **SCARTATO** *(solo add-on Enterprise catene ≥30 poltrone)* | **SCELTA DEFINITIVA (zero riscritture 10 → 20.000 studi)** |

**Perché Cell-Based batte Citus (PostgreSQL distribuito):** Citus richiede chiavi primarie e FK vincolate rigidamente alla *distribution column* su tutte le ~70 tabelle, blocca diverse operazioni DDL/transazionali cross-shard, resta spesso 1–2 major version indietro rispetto a PostgreSQL core e non è offerto nei Managed PostgreSQL di OVHcloud/Scaleway/RDS standard. Il **Cell-Based Routing** usa **PostgreSQL 17/18 100% vanilla** (zero estensioni proprietarie, massima portabilità), abilita upgrade major e migrazioni *canary* cella per cella, e consente di assegnare una **Cella Dedicata** a grandi catene dentistiche (es. gruppi con 30–100 cliniche) con zero modifiche al codice applicativo.

### 2.3 Pattern tecnico sicuro: `studio_id` + `FORCE RLS` + PgBouncer Transaction Mode

Per impedire qualsiasi fuga cross-tenant anche in presenza di bug applicativi (es. una query che dimentica `WHERE studio_id = ...`), il database applica **quattro barriere sovrapposte**:

1. **Ruoli DB separati (Principle of Least Privilege):**
   - `toof_migrator` (owner delle tabelle, usato **solo** dal job CI/CD Alembic, mai dai pod applicativi);
   - `toof_app` (`NOSUPERUSER NOBYPASSRLS`, usato da FastAPI e worker): soggetto obbligatoriamente a tutte le policy RLS;
   - `toof_audit_writer` (solo `INSERT` su `audit_schema.audit_events`, zero `UPDATE`/`DELETE`).
2. **Policy RLS `RESTRICTIVE` + `FORCE` fail-closed su tutte le ~70 tabelle tenant-scoped:**
   ```sql
   ALTER TABLE visits ADD COLUMN studio_id UUID NOT NULL;
   ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
   ALTER TABLE visits FORCE ROW LEVEL SECURITY;

   CREATE POLICY tenant_isolation_visits ON visits
     AS RESTRICTIVE
     FOR ALL
     TO toof_app
     USING (studio_id = NULLIF(current_setting('app.studio_id', true), '')::uuid)
     WITH CHECK (studio_id = NULLIF(current_setting('app.studio_id', true), '')::uuid);
   ```
   Se `app.studio_id` non viene impostata (o è stringa vuota), `NULLIF(...)::uuid` vale `NULL` → la policy valuta `FALSE` (**fail-closed**: zero righe lette, `INSERT`/`UPDATE` respinti con errore PostgreSQL!).
3. **Integrità referenziale tenant-safe & indici compositi:**
   - Su tutte le tabelle padre (`patients`, `visits`, `pc_piani`, `amm_preventivi`, ecc.) si crea `UNIQUE (studio_id, id)`.
   - Tutte le FK mancanti nello snapshot vengono ripristinate come **FK composte** `FOREIGN KEY (studio_id, patient_id) REFERENCES patients (studio_id, id)`. Impossibile collegare per errore una visita dello studio A al paziente dello studio B.
   - Ogni indice operativo mette `studio_id` in prima colonna (es. `CREATE INDEX idx_visits_studio_patient_date ON visits (studio_id, patient_id, data DESC)`), garantendo *Index Scan* immediati.
   - Le tabelle globali oggi single-row (`amm_intestazione`, `toof_impostazioni`, `email_accounts`, `google_calendar_accounts`, `amm_contatori_preventivi`) diventano multi-tenant con `studio_id` in chiave primaria/univoca.
4. **Connessioni sicure con PgBouncer in `transaction` mode + SQLAlchemy 2 + `psycopg3`:**
   - **Regola inderogabile:** divieto assoluto di `SET app.studio_id` a livello sessione (che contaminerebbe la connessione riutilizzata da PgBouncer per un altro tenant).
   - La dipendenza FastAPI `get_tenant_db()` e il context manager dei worker Procrastinate aprono **sempre** una transazione esplicita e invocano `SELECT set_config('app.studio_id', :studio_id, true)` (`is_local = true`, equivalente a `SET LOCAL`), che PostgreSQL azzera atomicamente al `COMMIT`/`ROLLBACK` prima che PgBouncer restituisca la connessione al pool.
   - Su `psycopg3` si configura `prepare_threshold=None` (o disabilitazione prepared statements lato client in transaction pooling) per evitare collisioni di statement name/plan cache cross-tenant su PgBouncer.
5. **Tenant Routing Control Plane (`studio_registry`):**
   - Tabella globale leggera (nel DB primario in Fase 1, estratta su micro-DB HA dedicato al superamento della Cella 1): `(studio_id PK, cell_id, dsn_secret_ref, kms_key_id, s3_prefix, plan_tier, ai_scribe_mode, status)`.
   - Cachata in memoria / Valkey (TTL 60 s + invalidazione evento) dal middleware FastAPI, che seleziona il `SessionFactory` della cella corretta (`CELL_ENGINES[cell_id]`). Da 1 a 10 celle **non cambia una riga di logica di business**.

### 2.4 Design del Versioning Immutabile Append-Only (`R-05`, `C-01`, `R-06`)

Per soddisfare contemporaneamente il **D.Lgs. 211/2026** (responsabilità prodotto software e disclosure giudiziale 10 anni), la **L. 24/2017** e l'immodificabilità progressiva per seduta (`C-01`), la mutazione diretta in-place di `visits.sezioni` viene sostituita da una **catena append-only verificabile crittograficamente** in `clinical_record_versions`:

```text
[STAGE_1_TRANSCRIPTION] ──► [STAGE_2_AI_DRAFT] ──► [STAGE_3_CLINICAL_EDIT] ──► [STAGE_4_APPROVED_FINAL] ──► [STAGE_5_ADDENDUM]*
  • transcription_id          • draft_payload_json   • edited_payload_json       • approved_payload_json      • supersedes_version_id
  • stt_provider / model_id   • llm_provider/model   • editor_user_id            • approver_user_id (CLINICO) • addendum_reason
  • audio_purged_at_utc       • prompt_version       • punti_incerti_resolved    • mfa_auth_time_utc          • prev_chain_hash
  • content_sha256            • prompt_hash_sha256   • diff_from_ai_draft        • content_sha256             • content_sha256
                              • punti_incerti_json   • prev_chain_hash           • chain_hash = SHA256(...)
                              • prev_chain_hash                                  ──► Async S3 WORM 10y (15y se C-05)
```

- **Protezione DB a prova di manomissione:** ruolo `toof_app` con soli privilegi `SELECT, INSERT` (revocati `UPDATE` e `DELETE`) + trigger di sicurezza `BEFORE UPDATE OR DELETE ON clinical_record_versions` che solleva eccezione `IMMUTABLE_CLINICAL_VERSION`.
- **Enforcement `R-06` (`punti_incerti`):** vincolo DB `CHECK (stage <> 'STAGE_4_APPROVED_FINAL' OR unresolved_uncertain_count = 0)` — impossibile approvare a livello database una visita con punti incerti non esplicitamente risolti dal clinico.
- **Sigillatura esterna WORM (`P-14`, `C-05`):** al `COMMIT` di `STAGE_4_APPROVED_FINAL` (o `STAGE_5_ADDENDUM`), nella **stessa transazione** viene accodato un job Procrastinate su `q_heavy_batch` che genera il bundle canonico JSON + PDF/A della seduta (includendo tutta la catena 1→4 e i metadati `model_id`/`prompt_hash`), lo carica su `toof-compliance-worm-eu` con **Object Lock Compliance Mode = 10 anni** (**15 anni** se collegato a record impianti `C-05`), e registra l'`object_version_id` e il checksum in `worm_archive_receipts`.

### 2.5 Audit Log WORM di Letture e Scritture Cartella (`P-08`, ≥ 24 mesi) senza degradare le performance

Loggare ogni `VIEW` sulla cartella paziente (Provv. Garante n. 331/2015) con `INSERT` sincroni nella tabella principale degraderebbe latenza e autovacuum (a 20.000 studi = **56 milioni di eventi/mese**). Soluzione a **zero impatto sulle query operative**:

1. **Cattura non bloccante con garanzia Zero-Loss:**
   - Un decorator/middleware FastAPI sui router clinici e di export emette un record canonico `(event_id, studio_id, user_id, role, patient_id, resource_type, resource_id, action [VIEW|CREATE|UPDATE|APPROVE|EXPORT|DOWNLOAD_DOC|LOGIN_FAIL], ip_address, occurred_at_utc, request_id)` verso una coda in-memory bounded / **Valkey Stream** (`XADD`, latenza <0,5 ms; con fallback sincrono su DB se lo stream è irraggiungibile, garantendo che **nessun accesso clinico resti non tracciato**).
   - Un worker `audit-flusher` esegue **`COPY` / multi-row `INSERT` in batch** (ogni 1 s o 200 eventi) nello schema isolato `audit_schema.audit_events`, riducendo di 50–100× le transazioni di scrittura.
2. **Partizionamento mensile nativo PostgreSQL (`PARTITION BY RANGE (occurred_at_utc)`):**
   - Indici minimali e mirati: `(studio_id, occurred_at_utc DESC)` e `(studio_id, patient_id, occurred_at_utc DESC)`.
   - Permessi: `toof_audit_writer` = solo `INSERT`; `toof_app` = solo `SELECT` filtrato da RLS (solo ruolo `TITOLARE_DS` `P-07`); nessuno ha `UPDATE`/`DELETE`.
   - A fine mese + 25 mesi, la rotazione avviene con `ALTER TABLE ... DETACH PARTITION` + `DROP TABLE` in <50 ms (**zero vacuum bloat**).
3. **Sigillatura giornaliera + Archivio WORM Parquet 30 mesi:**
   - Job notturno calcola il digest concatenato giornaliero per tenant ed esporta i record in formato **Apache Parquet (ZSTD, compressione ~8:1)** nel bucket `toof-compliance-worm-eu/{studio_id}/audit-logs/YYYY/MM/DD/` con **Object Lock Compliance Mode = 30 mesi** (margine di sicurezza oltre il minimo legale di 24 mesi).
4. **Alerting anomalie (`P-08`):** job schedulato ogni 15 minuti su Read Replica controlla soglie per utente (`> 50` cartelle pazienti distinte/ora, accessi tra 22:00 e 06:00 fuori orario studio, export massivi, >10 login/MFA falliti) e notifica il Titolare/Direttore Sanitario.

### 2.6 Metering per Tenant & Migrazioni Zero-Downtime (Alembic)

- **Metering (`tenant_usage_events`):** tabella append-only partizionata mensilmente che estende `toof_turni` a tutte le risorse misurabili (`llm_input_tokens`, `llm_cached_tokens`, `llm_output_tokens`, `stt_seconds`, `wa_messages_out`, `sdi_docs`, `sts_docs`, `storage_bytes_active`, `storage_bytes_worm`), aggregata in `tenant_usage_daily` per dashboard costi reali per studio, soglie anti-abuso/rate-limiting e fatturazione add-on a consumo (es. FEA OTP `C-03`).
- **Migrazioni Zero-Downtime (Alembic):**
  - Eliminazione immediata di `alembic upgrade head` da `deploy/render-avvio.sh`.
  - Esecuzione tramite **Kubernetes Pre-Upgrade Job / CI Step dedicato** con ruolo `toof_migrator` e timeout rigorosi (`SET lock_timeout = '3s'; SET statement_timeout = '30s'`).
  - Disciplina obbligatoria **Expand-and-Contract** (aggiunta colonne nullable → backfill a batch → `ADD CONSTRAINT ... NOT VALID` → `VALIDATE CONSTRAINT` → codice nuovo → rimozione vecchia colonna al release successivo) e `CREATE INDEX CONCURRENTLY` fuori transazione.
  - **Linter statico SQL in CI** (`squawk`) che blocca automaticamente qualsiasi PR Alembic con lock distruttivi (`ALTER TABLE ... ADD COLUMN ... DEFAULT` volatile, `CREATE INDEX` non-concurrent, `ALTER COLUMN TYPE` bloccante).

### 2.7 Test Automatici Anti-Leak Cross-Tenant in CI/CD (`P-04`)

Ogni Pull Request esegue la suite `tests/security/test_tenant_isolation.py` contro un **PostgreSQL reale + container PgBouncer in `transaction` mode**:
1. **Gate strutturale su catalogo (`pg_class` / `pg_policies`):** verifica che **il 100% delle tabelle nello schema `public`** (esclusa allowlist esplicita di max 3–5 tabelle di catalogo globale) abbia `studio_id NOT NULL`, `relrowsecurity = true`, `relforcerowsecurity = true` e almeno una policy `RESTRICTIVE`. Una nuova tabella aggiunta senza RLS blocca il merge!
2. **Test Fail-Closed senza contesto:** connessione `toof_app` senza `set_config('app.studio_id', ...)` → `SELECT` su ogni tabella deve restituire 0 righe; `INSERT` deve fallire con violazione policy RLS.
3. **Test IDOR API completo:** seed di `Studio A` e `Studio B`; tutte le route REST/agenti (`GET/PATCH/DELETE` su pazienti, visite, documenti, preventivi, allegati, chat) chiamate con sessione di `Studio A` usando UUID reali di `Studio B` devono rispondere `404`/`403` e zero byte di payload `Studio B`.
4. **Stress Test Pool-Poisoning su PgBouncer:** 500 richieste asincrone concorrenti alternate A/B attraverso PgBouncer configurato con `default_pool_size = 2` (forzando il riutilizzo aggressivo delle stesse 2 connessioni fisiche), incluse transazioni interrotte da eccezioni/`ROLLBACK`, verificando **0 leak cross-tenant**.

---

## 3. SCATOLA 1 — Compute, Frontend UE, Code Asincrone e Worker (`P-02`, `F-06`, `R-14`, `P-17`)

### 3.1 Rimozione del proxy Vercel (`P-02`): Frontend Next.js 16 + Backend FastAPI 100% UE

Nel prototipo (`00-codebase-snapshot.md` §1), Vercel agisce da proxy inverso (`next.config.ts` `rewrites()`) per **tutte** le richieste API con dati sanitari Art. 9. Filone `02` (`P-02`) vieta questa configurazione per transito/TLS termination/edge logging su infrastruttura statunitense.

| Opzione architetturale | Flusso di rete | Cookie & CORS | Sub-responsabili USA | Latenza Italia | Verdetto |
|---|---|---|---|---|---|
| **1A. Next.js 16 SSR/standalone + FastAPI su Ingress UE unico (`app.toof.it`)** | `Browser → LB UE (Milano) → Next.js (/) & FastAPI (/api/*)` | **Same-Origin nativo** (`HttpOnly; Secure; SameSite=Lax`), zero CORS, zero refactor client | **Zero** (Vercel eliminato dal DPA!) | **10–25 ms** (Milano 3-AZ) | **RACCOMANDATA** |
| **1B. Frontend statico/CDN UE (`app.toof.it`) + API separate (`api.toof.it`)** | `Browser → CDN UE` + `Browser → LB UE api.toof.it` | Richiede `Domain=.toof.it`, CORS rigoroso `credentials: include`, CSRF doppio | Zero (se CDN UE) o Vercel se asset statici | 15–30 ms | Alternativa valida solo se frontend fosse SPA statica pura |
| **1C. Vercel statico + API dirette `api.toof.it`** | Asset statici su Vercel US; API su UE | Richiede refactor CORS/cookie + rimane Vercel nel DPA | Resta Vercel (metadata IP/cookie) | 15–35 ms | **SCONSIGLIATA** (complica DPA senza vantaggi economici) |

**Implementazione Opzione 1A:**
- Next.js 16 compilato con `output: "standalone"` in immagine Docker Node 22 slim/distroless (~120 MB), replicato in HA (minimo 2 pod su AZ distinte, 0,5 vCPU / 512 MB per pod fino a 200 studi).
- Ingress Controller UE (Nginx/Envoy/Traefik dietro Load Balancer 3-AZ OVHcloud Milano) instrada `/api/*` e `/webhooks/*` (per `05b`) direttamente al service interno FastAPI, e `/*` al service Next.js.
- **Upload audio Scribe e file pesanti (`MAX_AUDIO_MB` / `MAX_UPLOAD_MB`):** il browser richiede `POST /api/v1/recordings/upload-url`, riceve un **Presigned PUT URL** diretto verso l'endpoint S3 UE (`s3.mil.toof.it`, TTL 5 min, max size imposto in policy S3), carica il file direttamente sul bucket UE e notifica `POST /api/v1/recordings/{id}/complete`. Zero buffering di file binari nella RAM di FastAPI!

### 3.2 Sostituzione di `BackgroundTasks` FastAPI: Selezione del Motore di Code

L'uso di `BackgroundTasks` + `recupera_interrotte` (`00-codebase-snapshot.md` §1) vincola il backend a **un solo processo** e perde job su crash/deploy. Confronto oggettivo dei motori candidati per lo stack Python 3.12 / FastAPI / `psycopg3`:

| Motore di coda | Broker | Transactional Outbox ACID | Async Python / `psycopg3` | Retry / DLQ / Cron | Infra extra v1 | Limite di scala / Note |
|---|---|---|---|---|---|---|
| **`Procrastinate` (PostgreSQL)** | PostgreSQL (`SKIP LOCKED` + `LISTEN/NOTIFY`) | **SÌ (nativo, stessa TX SQL!)** | **Nativo (`psycopg3`)** | SÌ (retry backoff, cron, lock per chiave) | **Zero (€0)** | Ottimo fino a ~150–200 job/s (~5.000 studi su DB dedicato); a 10–20k studi si isola 1 queue DB leggero per cella o si affianca Valkey |
| **`pgqueuer`** | PostgreSQL | SÌ | Nativo (`psycopg3` / `asyncpg`) | Base (meno maturo su cron/stato di Procrastinate) | Zero | Più giovane di Procrastinate, ecosistema minore |
| **Valkey + `ARQ` / `Taskiq`** | Valkey (Redis OSS fork) | NO (richiede outbox esplicito) | Nativo `asyncio` | SÌ (cron base; DLQ da costruire su ARQ) | +€124/mo HA | Eccellente per alta frequenza (webhook/cache), non ACID per fiscale STS |
| **Valkey/RabbitMQ + `Dramatiq` / `Celery`** | Valkey / RabbitMQ | NO | Sync-first (mismatch con FastAPI async) | SÌ (molto ricco su Celery) | +€124–200/mo | Celery pesante/complesso; Dramatiq pulito ma sync |
| **Amazon SQS** | AWS Managed | NO | Via `aioboto3` | SÌ (DLQ nativa) | Lock-in AWS | Vincola ad AWS; no cron nativo |
| **NATS JetStream** | NATS Cluster (3 nodi) | NO | Buono | SÌ | +3 nodi gestiti | Ecosistema Python meno standard per task queue applicative |
| **Temporal** | Temporal Server + DB | Workflow durable | Ottimo SDK Python | Eccellente (multi-giorno) | Alto overhead ops | Overkill per v1–v2; utile solo per workflow enterprise complessi |

**VERDETTO SCATOLA 1 (CODE): `Procrastinate` su PostgreSQL (`psycopg3`) come backbone transazionale Day-1 + `Valkey HA` aggiunto da ~400–500 studi per cache/rate-limit/audit-buffer!**

Perché è la combinazione tecnicamente superiore per Toof:
1. **Zero perdita di job critici (`F-06`, `P-10`, `R-05`):** quando FastAPI salva un `recording`, approva una visita `STAGE_4` o emette una fattura da inviare al Sistema TS, l'accodamento avviene **nella stessa transazione PostgreSQL (`commit` atomico)** — impossibile avere una fattura emessa senza job di invio STS o un'approvazione senza archiviazione WORM!
2. **Idempotenza strutturale (pronta per `05b`):** tabella `job_idempotency_keys (studio_id, scope, idempotency_key, status, result_hash, expires_at)` + `queueing_lock` nativo di Procrastinate, che garantisce *effectively-once execution* su invii STS/SDI (`F-06`, dove duplicati o errori non gestiti comportano sanzioni 100 €/doc) e invii WhatsApp/email (`05b`).
3. **4 Code logiche con Worker Pool separati (isolamento del blast radius):**
   - `q_scribe`: priorità alta, timeout 180 s, retry 3× esponenziale; in caso di esaurimento retry → stato `FAILED_RETRYABLE` e trigger cron `purge_failed_audio` entro **≤ 24h** (`P-10`).
   - `q_fiscal_sts_sdi` *(mattone per `05b` / `F-06`)*: concorrenza controllata per `studio_id`, retry fino a 24h su errori 5xx MEF/SDI, **alert immediato in DLQ** (Slack/Pager/UI studio) per garantire correzione entro la finestra legale di **5 giorni**.
   - `q_messaging_sync` *(mattone per `05b`)*: promemoria WhatsApp/SMS, invio email confermate, sync calendario Google/Outlook, webhook ingressi.
   - `q_heavy_batch`: sigillatura WORM `R-05`/`C-05`, export integrale EU Data Act `P-17` (eseguito su Read Replica), job cron di purge retention automatica (`P-14`: chat/memoria 12–24m, messaggi 24m) e anomaly detection `P-08`.
4. **Nessun costo broker extra da 10 a ~400 studi;** oltre ~400–500 studi si attiva **Valkey HA** per: (i) caching `studio_registry` e sessioni/revoche MFA, (ii) distributed rate limiting per tenant, (iii) buffer stream ad alta velocità per `audit_events` (`P-08`).

### 3.3 Isolamento Modulare AI Scribe (`R-14`) & Predisposizione STT Self-Hosted (`04`)

- **Isolamento modulare senza microservizi (v1/v2):** il codice Scribe vive in `backend/app/modules/scribe/` dietro una porta applicativa rigorosa (`ScribePort`), senza join o scritture dirette verso moduli amministrativi (`amm_*`) o piani di cura (`pc_*`). L'accesso è governato dal flag per studio `studio_registry.ai_scribe_mode` ∈ `{off, dictation_only, ambient_visit}` (soddisfa `R-14` per eventuale scorporo MDR e `P-11` per modalità dettatura anti-Art. 4 Statuto). L'endpoint `GET /api/v1/tenant/capabilities` nasconde automaticamente la UI di registrazione quando `off`. Se un domani fosse richiesta separazione regolatoria fisica, `modules/scribe/` si estrae in un container/deploy `toof-scribe` indipendente in 2–3 giorni.
- **Predisposizione GPU UE HDS per `faster-whisper` (oltre ~660 studi, filone `04`):**
  - Nessun cluster GPU LLM in v1/v2 (confermato da `04`: API UE con routing Mistral/OpenAI UE/Bedrock UE restano ottimali fino a >20.000 studi).
  - Il servizio STT usa l'astrazione `STTProvider` (già parzialmente presente come `STT_PROVIDER` in `config.py`): in v1 punta a Mistral `Voxtral` / OpenAI `eu.api.openai.com`; al superamento di ~660 studi (Mix IT), si aggiunge **un node pool GPU privato (L4/L40S HDS)** sullo stesso cluster Kubernetes OVHcloud/Scaleway con container `faster-whisper-server` esposto solo su rete privata VPC (`http://stt-whisper.internal.svc:8000/v1/audio/transcriptions`), commutando `STT_PROVIDER=self_hosted_whisper` via config senza toccare il flusso Scribe!

### 3.4 Orchestratore, Deploy e Patch Management (`R-10`, `P-16` SLA critiche ≤ 72h)

| Opzione Orchestratore | Affidabilità / Multi-AZ | Portabilità / Lock-in | Effort DevOps (10–200 studi) | Compatibilità GPU STT ≥660 studi | Verdetto |
|---|---|---|---|---|---|
| **Managed Kubernetes UE (OVHcloud MKS Standard 3-AZ / Scaleway Kapsule)** | **99,99% SLA 3-AZ** (control plane gestito + auto-healing) | **Massima** (Helm + Docker standard, portabile tra OVH/SCW/Hetzner/AWS in <1 sett.) | Basso-Medio (~0,15–0,35 FTE con GitOps/Helm) | **Nativa** (aggiunta node pool GPU sullo stesso cluster) | **RACCOMANDATO** |
| **AWS ECS Fargate (ARM64)** | 99,99% Multi-AZ | Media (task definitions AWS) | **Minimo** (~0,10–0,25 FTE) | Scomoda/costosa su AWS GPU | Ottima alternativa se si sceglie Stack AWS |
| **PaaS Gestito (Render / Clever Cloud)** | 99,9% (1 regione) | Media | Minimo | **Assente** | Scartato per costi/compliance/lock-in |
| **Docker Swarm / Nomad / K8s self-managed (Hetzner)** | Dipende dal team SRE | Massima | **Alto** (0,40–0,75 FTE già a 50–200 studi) | Possibile su bare-metal GPU | Conviene solo oltre ≥3.000–5.000 studi con team SRE interno |

**Pipeline Patch Management (`R-10`, `P-16` — SLA critiche ≤ 72h, alte ≤ 14 gg):**
- Immagini base minimali (Python 3.12-slim / Node 22-alpine con digest pinnato) + **SBOM** generato in CI (`syft`).
- Scansione automatica CVE quotidiana in CI (`Trivy` su container + `pip-audit`/`npm audit` + `Renovate` PR automatiche).
- Su CVE Critica (CVSS ≥ 9.0): alert automatico, rebuild immagine in CI, test E2E + anti-leak RLS, rolling update zero-downtime su Kubernetes (maxSurge=1, maxUnavailable=0) entro **< 24h** (ampiamente dentro lo SLA 72h).
- Node OS patching su MKS/Kapsule: upgrade rolling dei worker node gestiti dal provider con `PodDisruptionBudget (minAvailable: 1)`.

---

## 4. SCATOLA 3 — Object Storage, WORM 10–15 anni, KMS, Backup & Resilienza (`P-05`, `P-10`, `P-14`, `P-16`, `P-17`, `C-05`)

### 4.1 Design dei 3 Bucket S3-Compatibili UE (Prefissi Isolati `{studio_id}/...`)

Tutti i bucket risiedono esclusivamente in UE (OVHcloud Milano 3-AZ `eu-south-mil`), con **Public Access bloccato a livello account**, TLS 1.3 obbligatorio (`aws:SecureTransport`), cifratura server-side (SSE-KMS/OMK) e **zero accesso diretto con chiave globale lato frontend**: il backend emette credenziali/Presigned URL strettamente limitati al prefisso `{studio_id}/` validato dalla sessione autenticata.

| Bucket | Contenuto & Prefissi | Classe & Resilienza | Versioning & Object Lock | Lifecycle / Retention | Requisiti |
|---|---|---|---|---|---|
| **1. `toof-ephemeral-audio-eu`** | Audio temporaneo Scribe (`{studio_id}/audio/{rec_id}.webm`) | Standard 3-AZ | Versioning **OFF** · Lock **OFF** | Hard delete immediato da worker post-STT + **S3 Lifecycle auto-purge obbligatorio `Expiration = 1 day` (≤ 24h)** | `P-10`, `P-11` |
| **2. `toof-operational-docs-eu`** | PDF, consensi `den_consensi`, foto, lastre/DICOM manuali (`D-002`), export Data Act temporanei (`{studio_id}/docs/...`, `{studio_id}/exports/...`) | Standard 3-AZ (99,99% SLA, 11 nove durabilità) | Versioning **ON** (non-current purge 90 gg) · Lock OFF | Documenti: 10 anni dall'ultima prestazione (o cancellazione Titolare); `{studio_id}/exports/*`: **auto-purge 7 giorni** | `P-04`, `P-14`, `P-17`, `D-002` |
| **3. `toof-compliance-worm-eu`** | **(a)** Versioni cliniche approvate `R-05`/`C-01` (`{studio_id}/clinical-versions/`);<br>**(b)** Log disclosure IA `D.Lgs. 211/2026` (`{studio_id}/disclosure/`);<br>**(c)** Fascicoli impianti/UDI/All. XIII (`{studio_id}/implants/`);<br>**(d)** Audit log Parquet giornalieri (`{studio_id}/audit-logs/`) | **0–24 mesi:** Standard 3-AZ<br>**> 24 mesi:** auto-transition a **Cold Archive WORM** (€2,02/TB/mese!) | Versioning **ON** + **S3 Object Lock `COMPLIANCE` MODE** (immodificabile anche da root Toof!) | Retention per-oggetto (`RetainUntilDate`):<br>• **(a) + (b):** **10 anni** (`P-14`, `R-05`)<br>• **(c) Impianti:** **15 anni** (`C-05`)<br>• **(d) Audit log:** **30 mesi** (`P-08` ≥ 24m) | `R-05`, `C-01`, `C-05`, `P-08`, `P-14` |

**Impatto economico del WORM 10–15 anni (verificato su listini Nov 2026):**
Grazie al lifecycle automatico che sposta gli oggetti WORM > 24 mesi in **OVHcloud Cold Archive (€2,02/TB/mese)** (o Scaleway Glacier €2,46/TB / AWS Deep Archive $1,80/TB), l'accumulo completo a **10 anni** (400 TB a 20.000 studi Mix IT) aggiunge appena **+0,044 €/studio/mese** rispetto all'Anno 3 (+888 €/mese su 20.000 studi). La conservazione WORM decennale/quindicennale è quindi **economicamente trascurabile** se progettata con tiering automatico dal Giorno 1.

### 4.2 Cifratura e KMS UE (`P-05`, `P-20`): Envelope Encryption Pratica

Oggi il prototipo cifra `email_accounts.token_cifrato` con una singola chiave simmetrica `TOKEN_ENCRYPTION_KEY` (Fernet) in variabile d'ambiente (`00-codebase-snapshot.md` §5): in multi-tenant una compromissione di quella chiave esporrebbe tutti gli studi.

**Design Target — Envelope Encryption a 2 livelli su KMS UE (OVHcloud OKMS HSM / Scaleway Key Manager):**
1. **Livello 1 — Master KEK (Key Encryption Key) in HSM UE:**
   - 1 KEK attiva per cella DB + 1 KEK di sistema (rotazione automatica annuale, custodita in **OVHcloud OKMS** in Milano 3-AZ a **€0,07/chiave/mese con chiamate API illimitate**). Le chiavi master non lasciano mai l'HSM.
2. **Livello 2 — DEK (Data Encryption Key AES-256-GCM) univoca per `studio_id`:**
   - All'onboarding dello studio, Toof genera una DEK AES-256 univoca, la fa cifrare (*wrap*) dalla KEK via API OKMS e salva il solo ciphertext (`wrapped_dek`, `kek_version`) in `studio_registry`.
   - I pod FastAPI/worker decifrano la DEK on-demand via OKMS su rete privata e la mantengono **esclusivamente in RAM (LRU cache TTL 5 minuti)**, mai su disco o log.
3. **Perimetro di cifratura con DEK per tenant:**
   - **MUST (`P-05`, `F-06`):** tutti i segreti e credenziali dello studio — OAuth refresh token Gmail/Microsoft, credenziali IMAP/PEC, certificati/PIN/credenziali Sistema TS e SDI, chiavi API WhatsApp/intermediari (`05b`) — cifrati in DB con `AES-256-GCM` + `AAD = studio_id || record_id` (impedisce lo spostamento di ciphertext tra tenant!).
   - **SHOULD (`P-20`):** cifratura applicativa envelope di campi clinici ad alta sensibilità e **Crypto-Shredding** a fine contratto / cancellazione Art. 17 GDPR (distruggere la `wrapped_dek` dello studio rende istantaneamente illeggibili i suoi segreti/dati cifrati anche nei backup rolling a 30–90 giorni!).
   - **Add-on Enterprise BYOK/HYOK:** grazie ad OKMS (€0,07/chiave/mese), per cliniche o gruppi strutturati che lo richiedano contrattualmente è possibile assegnare una **CMK dedicata in OKMS per singolo studio** a costo quasi nullo (a differenza di AWS KMS dove 1 CMK/studio a 20.000 studi costerebbe $20.000/mese).

### 4.3 Backup, Disaster Recovery & Valutazione Onesta della "Modalità Offline" (`P-16`)

**Obiettivi RPO / RTO e Strategia Backup:**
- **Failover HA locale (guasto nodo o intera AZ a Milano):** **RPO = 0 s** (replica sincrona/semi-sincrona 3-AZ), **RTO ≤ 60 secondi** (failover automatico Managed PostgreSQL Business HA / MKS 3-AZ).
- **Point-In-Time Recovery (errore umano / corruzione logica):** **RPO ≤ 5 minuti** (archiviazione continua WAL cifrati su Object Storage UE), **RTO ≤ 45–60 minuti** (su celle mantenute sotto ~1,5–2 TB).
- **Disaster Recovery Cross-Region UE (perdita totale regione Milano):** replica asincrona cifrata dei backup giornalieri e degli snapshot WORM verso seconda regione UE OVHcloud (**Gravelines/Strasburgo, FR**, sempre UE/HDS); **RPO ≤ 15 minuti** (WAL cross-region), **RTO ≤ 2–4 ore**.
- **Retention backup:** 30 giorni PITR continuo + 90 giorni snapshot giornalieri cifrati (`02-gdpr-sicurezza` §4.2).
- **Restore Test Automatico (`P-16`):** CronJob Kubernetes mensile (trimestrale minimo per DPIA) che ripristina l'ultimo snapshot di produzione in un namespace/cluster effimero isolato UE, esegue controlli automatici (`pg_amcheck`, verifica policy `FORCE RLS`, conteggio integrità hash chain `clinical_record_versions`), salva il verbale firmato su `toof-compliance-worm-eu/ops-dr-reports/` e distrugge la sandbox.

**Valutazione Onesta della "Modalità Offline" (`PLAN.md` §5.5):**
> **Verdetto netto:** costruire una modalità **offline-first con scrittura locale e sincronizzazione bidirezionale (CRDT/offline-write)** per un gestionale clinico-fiscale multi-operatore è **tecnicamente sconsigliato e giuridicamente rischioso**, e **NON va costruito**.

Tre motivazioni oggettive:
1. **Integrità clinica e fiscale (`C-01`, `F-01`):** due poltrone offline non possono garantire la numerazione fiscale progressiva senza buchi né l'immodificabilità sequenziale della cartella/odontogramma senza complessi conflitti di merge ad alto rischio clinico.
2. **Sicurezza GDPR Art. 32:** replicare l'intera base dati pazienti Art. 9 in IndexedDB/LocalStorage del browser su PC condivisi di segreteria/riunito crea una superficie di data breach locale (furto PC, malware locale) sproporzionata.
3. **Dipendenza nativa dal cloud:** AI Scribe, Agente LLM, WhatsApp, email e invii SDI/STS sono intrinsecamente online.

**Soluzione pragmatica di Continuità Operativa ("Graceful Degradation"):**
1. **Resilienza lato piattaforma 99,99% 3-AZ** (elimina i disservizi lato Toof).
2. **PWA Read-Only Cache della sola Agenda del Giorno:** un Service Worker mantiene in cache cifrata di sessione (auto-cancellata al logout o dopo 12h) **solo l'agenda odierna minimizzata** (ora, poltrona, iniziali/nome paziente, tipo appuntamento — **zero dati clinici Art. 9**), permettendo allo studio di sapere chi entra in ambulatorio durante un breve blackout fibra.
3. **Buffer temporaneo resiliente Scribe (max 30 min):** se la rete cade esattamente al termine di una visita, il blob audio WebM resta temporaneamente nel browser (OPFS cifrato in sessione) con retry automatico dell'upload appena torna la connettività e cancellazione immediata post-HTTP 200.
4. **Best practice lato studio (onboarding):** consigliare un router 4G/5G con SIM failover (~15–20 €/mese a carico dello studio) o hotspot mobile di emergenza.

---

## 5. Sicurezza Applicativa Trasversale (`P-06`, `P-07`, `P-09`, `P-17`)

### 5.1 MFA Obbligatoria & Session Management (`P-06`)
Estensione diretta dell'auth proprietaria esistente (`Argon2` + cookie `session` HttpOnly/Secure/SameSite=Lax):
- **Fattori supportati:** **TOTP** (RFC 6238, `pyotp`, app Authenticator standard — obbligatorio per tutti gli utenti all'onboarding) + **WebAuthn / Passkey** (`py_webauthn`, consigliato per postazioni cliniche con TouchID/Windows Hello/chiavetta FIDO2, riducendo l'attrito d'uso al riunito).
- **Recovery & Step-Up Auth:** 10 recovery codes monouso salvati come hash Argon2; **MFA Step-Up** (ri-verifica recente < 10 min) obbligatorio per operazioni critiche: export integrale Data Act (`P-17`), modifica ruoli/credenziali STS, cambio configurazione Scribe.
- **Session Timeout per ambulatorio condiviso:** idle timeout configurabile per studio (**default 20 min**, range 10–30 min), durata assoluta **12 ore**, revoca istantanea sessioni via Valkey/DB, e UI "Cambio operatore rapido" al riunito senza chiudere la pagina.
- **Accesso Admin/SRE Toof:** accesso alla console cloud e a Kubernetes **esclusivamente** via SSO + FIDO2 hardware key + bastion/WireGuard UE; zero accesso diretto ai dati clinici senza ticket di supporto *break-glass* autorizzato temporaneamente dal Titolare e tracciato in `audit_events`.

### 5.2 RBAC Granulare a 4 Ruoli (`P-07`, Provv. Garante 331/2015)

Superamento definitivo del modello binario `admin`/`membro` tramite permessi granulari (`resource:action`) associati a 4 ruoli canonici per studio (un utente può avere 1 ruolo per studio, con supporto multi-studio per collaboratori esterni che lavorano in più studi!):

| Capacità / Modulo | 1. `TITOLARE_DS` *(Titolare / Dir. Sanitario)* | 2. `CLINICO` *(Odontoiatra / Igienista)* | 3. `ASO` *(Assistente Poltrona)* | 4. `SEGRETERIA` *(Amministrazione)* |
|---|---|---|---|---|
| **Anagrafica base & Agenda** | R/W/D | R/W | R/W | R/W |
| **Cartella clinica, `visits.sezioni`, `transcriptions`, odontogramma** | R/W + Approvazione | R/W + Approvazione | R limitata seduta + allegati *(NO approvazione)* | **BLOCCATO** *(salvo deroga esplicita auditata)* |
| **AI Scribe (registrazione & bozza)** | R/W + Config `P-11` | R/W | Solo avvio se abilitato *(no editing/approvazione)* | **BLOCCATO** |
| **Piani di cura (`pc_*`), Impianti (`C-05`), Dose (`C-06`)** | R/W | R/W | R + upload certificati/RX | Solo vista economica preventivo |
| **Consensi (`den_consensi`, `R-08`, `P-12`)** | R/W | R/W | R/W (raccolta) | R/W (raccolta/stato) |
| **Amministrazione, Fatture, STS/SDI, Assicurazioni (`amm_*`, `den_ass_*`)** | R/W | Sola lettura preventivi | **BLOCCATO** | R/W |
| **Messaggistica / Email (`den_messaggi`, `email_*`)** | R/W | R/W | R/W (logistica) | R/W |
| **Gestione utenti, Audit log (`P-08`), Export Data Act (`P-17`)** | **SÌ (esclusivo + MFA step-up)** | NO | NO | NO |

### 5.3 Sanificazione Log & Osservabilità 100% UE senza PII (`P-09`)
- **Fix immediato sul prototipo:** in `backend/app/services/muse.py:546` sostituire `logger.warning("destinatario del modello %r ignorato, uso il mittente %r", ...)` rimuovendo entrambi gli indirizzi email in chiaro (loggare solo `event="mail_recipient_override"`, `studio_id`, `request_id`).
- **Difesa strutturale in `logging_config.py`:** introdurre un `PIIScrubbingFilter` globale su tutti i logger strutturati JSON che applica redazione deterministica su pattern di Codice Fiscale italiano, email, numeri di telefono, bearer/cookie/token e tronca qualsiasi campo non in allowlist (`timestamp`, `level`, `logger`, `request_id`, `studio_id`, `user_id_hash`, `route_template`, `status_code`, `duration_ms`, `error_type`).
- **Stack Osservabilità 100% UE:**
  - **Metriche & Dashboard:** Prometheus / VictoriaMetrics + Grafana in cluster UE (zero costi SaaS per serie, zero dati personali).
  - **Log tecnici aggregati:** **OVHcloud Logs Data Platform** (HDS, Parigi/Gravelines, ingress gratuito, retention 30–90 gg) o **Scaleway Cockpit** (UE) — **mai log clinici o PII**, solo telemetria HTTP/worker/sistema.
  - **Error Tracking:** **Sentry EU (regione Francoforte)** configurato con `send_default_pii=False`, `max_breadcrumbs=20` e `before_send` che strippa body/query/user email (oppure **GlitchTip** self-hosted in K8s UE per zero sub-responsabili extra).

### 5.4 Motore di Export Integrale Gratuito EU Data Act (`P-17`, obbligo gratuito dal 12/1/2027)
- **Trigger:** `POST /api/v1/tenant/exports` riservato a `TITOLARE_DS` con MFA step-up (o attivabile dal supporto su richiesta scritta switching 30 gg).
- **Esecuzione non invasiva:** job asincrono su `q_heavy_batch` collegato alla **Read Replica** della cella (zero impatto su latenza degli altri studi).
- **Struttura del pacchetto aperto (`toof_export_{studio_id}_{YYYYMMDD}.tar.zst` cifrato AES-256 con passphrase consegnata in UI):**
  1. `/data/*.json` + `/data/*.csv`: dump integrale filtrato per `studio_id` di tutte le ~70 tabelle (incluso storico `clinical_record_versions` `R-05`, `transcriptions`, `pc_*`, `amm_*`, `den_*`, impianti `C-05`, dosimetria `C-06`, `audit_events`);
  2. `/readable_pdfs/`: cartelle cliniche pazienti in PDF/A + fatture/preventivi PDF;
  3. `/attachments/` + `/worm_bundles/`: copia integrale degli oggetti in `toof-operational-docs-eu/{studio_id}/` e dei bundle approvati in `toof-compliance-worm-eu/{studio_id}/`;
  4. `/manifest.json` (SHA-256 di ogni file) + `/schema_documentation.md` (dizionario dati aperto per facilitare l'importazione in altri gestionali, Art. 25 Data Act).
- **Costo di uscita per Toof = €0:** su OVHcloud l'egress è gratuito (`€0/GB`), rendendo l'obbligo di gratuità assoluta dell'Art. 29 Data Act (dal 12/1/2027) completamente sostenibile anche in caso di churn di studi grandi con decine di GB di allegati.

---

## 6. Confronto Provider Cloud UE e Curve di Costo Infrastrutturale (10 → 20.000 studi)

### 6.1 Ricerca indipendente e selezione dei 5 Stack Candidati

Oltre agli hyperscaler e ai provider citati nel prototipo, sono stati valutati i principali cloud europei sovrani e certificati a novembre 2026:
- **Ammessi al confronto TCO completo (5 Stack Pareto):**
  1. **Stack 1 — OVHcloud HDS (Milano 3-AZ `eu-south-mil` + Backup FR):** MKS Standard 3-AZ + Managed PostgreSQL Business HA + Procrastinate/Valkey + Object Storage 3-AZ & Cold Archive WORM + OKMS.
  2. **Stack 2 — Scaleway HDS (Parigi 3-AZ `fr-par` + Backup AMS):** Kapsule + Managed PostgreSQL HA + Object Storage Multi-AZ & Glacier WORM + Key Manager + Cockpit.
  3. **Stack 3 — AWS UE (`eu-south-1` Milano) + sensitività AWS European Sovereign Cloud (Brandeburgo, GA 15/1/2026, +15%):** ECS Fargate ARM64 + RDS PostgreSQL Multi-AZ Graviton3 + S3/Glacier Object Lock + KMS + ElastiCache Valkey + CloudWatch.
  4. **Stack 4 — Hetzner Cloud/Bare-Metal (DE/FI — ISO 27001 + BSI C5 Type 2) + CloudNativePG + Hetzner/OVH Object Lock + OpenBao/OKMS:** massima efficienza infra pura, gestione self-hosted K8s/DB.
  5. **Stack 5 — PaaS Evoluto: Render (Frankfurt) + Supabase (Frankfurt) + OVH WORM/KMS:** risponde direttamente a `PLAN.md` §5.2 sull'evoluzione dello stack prototipale attuale.
- **Alternative europee valutate e scartate (con motivazione tecnica):**
  - **STACKIT (Schwarz Group, DE/AT):** eccellente sovranità tedesca, BSI C5 e €0 egress su Object Storage, ma **nessuna certificazione HDS**, nessuna regione italiana, catalogo GPU/AI più limitato per eventuale `faster-whisper` ≥660 studi e prezzi Managed Postgres/Storage (~€0,03/GB) superiori a OVHcloud Milano 3-AZ (€0,0157/GB).
  - **Clever Cloud (PaaS FR, HDS):** ottima DX PaaS europea con fatturazione al secondo, ma l'HDS richiede contratto enterprise custom, Cellar Object Storage applica **€0,09/GB di egress** (penalizzante per Data Act), e non gestisce agevolmente GPU private o architetture Cell-Based a 10–20k studi.
  - **Exoscale (CH/AT/DE) / UpCloud (FI) / IONOS (DE):** validi cloud europei ISO 27001, ma privi di certificazione sanitaria HDS e con minore completezza della combinazione 3-AZ Italia + Managed PG HA + Cold Archive WORM + KMS + GPU HDS rispetto a OVHcloud/Scaleway.

### 6.2 Matrice Comparativa dei 5 Stack Cloud UE (verificata al 2026-11-30)

| Dimensione | **Stack 1: OVHcloud HDS (Milano 3-AZ)** ★ | Stack 2: Scaleway HDS (Parigi 3-AZ) | Stack 3: AWS UE (`eu-south-1` Milano) | Stack 4: Hetzner (DE/FI) + CNPG | Stack 5: Render + Supabase (Frankfurt) |
|---|---|---|---|---|---|
| **Sovranità / US CLOUD Act** | **100% UE (FR/IT), immune da CLOUD Act** | **100% UE (FR), immune da CLOUD Act** | Capogruppo USA *(Sovereign Cloud +15% mitiga governance)* | **100% UE (DE/FI), immune da CLOUD Act** | **Doppia capogruppo USA** (control plane US) |
| **Certificazioni Sanità / Cloud** | **HDS (Public Cloud, MKS, S3, DB)** · ISO 27001/27017/27018/27701 | **HDS** *(Kapsule, Istanze, Block, S3; verificare estensione DB/KMS in contratto Sales)* · ISO 27001 | ISO 27001/27017/27018 · HDS FR · **Qualificazione ACN** | ISO 27001:2022 · **BSI C5 Type 2** *(NO HDS)* | SOC 2 Type II · HIPAA solo su tier costosi (*NO HDS*) |
| **Regione Italia & Latenza** | **SÌ — Milano 3-AZ** (99,99% SLA, 10–20 ms) | NO (Parigi/AMS, 25–40 ms) | **SÌ — Milano 3-AZ** (10–20 ms) | NO (DE/FI, 25–35 ms) | NO (Francoforte, 25–35 ms) |
| **S3 Object Lock WORM + Cold** | **SÌ (Compliance Mode)** + Cold Archive **€2,02/TB/mese** | **SÌ (Compliance Mode)** + Glacier **€2,46/TB/mese** | **SÌ (Compliance Mode)** + Deep Archive **$1,80/TB/mese** | **SÌ (Compliance Mode)** €6,26/TB *(no cold tier → ibrido OVH)* | **NO nativo** (obbliga comunque bucket esterno OVH/AWS) |
| **Egress (impatto Data Act `P-17`)** | **€0 / GB (Gratuito!)** | €0,01 / GB *(75 GB free)* | **$0,09 / GB (€81/TB!)** | **€1,00 / TB** *(20 TB incl. su nodi)* | **$0,09–$0,15 / GB** (punitivo!) |
| **KMS UE (`P-05`, `P-20`)** | **OKMS HSM (€0,07/chiave, ops illimitate)** | Key Manager (€0,06/chiave + €0,03/10k ops) | AWS KMS ($1/chiave + $0,03/10k ops) | OpenBao self-hosted + OKMS esterno | **Assente** (richiede KMS esterno) |
| **Managed Postgres HA** | SÌ Business HA (2 nodi + PITR + vRack) | SÌ PRO2 HA (ottimo prezzo fino a 1k studi) | SÌ RDS Multi-AZ Graviton3 (top maturità) | **NO** (CloudNativePG self-managed) | SÌ (costoso in HA/celle) |
| **Prontezza GPU STT ≥660 studi (`04`)** | **Nativa** (node pool GPU HDS su stesso MKS/vRack) | **Nativa** (GPU HDS L4/L40S su Kapsule) | Costosa su AWS | Limitata/non HDS | **Impossibile** (richiede altro cloud) |
| **Carico DevOps (FTE: 50 / 1k / 20k)** | **0,20 / 0,75 / 2,50 FTE** | 0,20 / 0,75 / 2,50 FTE | **0,15 / 0,50 / 2,00 FTE** | **0,50 / 1,25 / 4,00 FTE** *(alto)* | 0,15 / 0,60 / 3,00 FTE |
| **Rischio Lock-in** | **Molto basso** (K8s/PG/S3 standard) | **Molto basso** | Medio (ECS/SQS/IAM/KMS) | **Minimo** | **Alto** |

### 6.3 Curve di Costo Infrastrutturale Reale (10 → 20.000 studi, Anno 3 steady-state)

*Include: Compute (Next.js + FastAPI + Worker + LB/Ingress), Database HA (+ Read Replica/Control Plane), Code/Valkey, Object Storage 3-AZ + WORM Cold Archive, Backup cross-region, KMS, Observability/Log UE, Egress e Supporto Business/HDS. **Esclusi AI (`04`) e connettori (`05b`).** Valori in **€ IVA esclusa**.*

#### A. Scenario di riferimento: **Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande)**
*(Prima riga: **€/studio/mese** · Seconda riga: **€/mese totale**)*

| Studi ($N$) | Celle DB | **Stack 1: OVHcloud HDS (Milano 3-AZ)** ★ | Stack 1-Opt: OVH HDS + CNPG (Fase 3 ≥5k) | Stack 2: Scaleway HDS (Parigi) | Stack 3: AWS Milan (`eu-south-1`) | Stack 3-Sov: AWS Sovereign (+15%) | Stack 4: Hetzner BSI C5 *(solo infra)* | Stack 5: Render + Supabase (FRA) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 1 | **64,30 €**<br>*(643 €)* ¹ | — | 57,61 €<br>*(576 €)* | 53,15 €<br>*(532 €)* | 59,77 €<br>*(598 €)* | 33,07 €<br>*(331 €)* | 40,47 €<br>*(405 €)* |
| **50** | 1 | **16,77 €**<br>*(838 €)* | — | 12,51 €<br>*(625 €)* | 14,68 €<br>*(734 €)* | 16,61 €<br>*(831 €)* | 6,66 €<br>*(333 €)* | 30,93 €<br>*(1.546 €)* |
| **200** | 1 | **6,55 €**<br>*(1.309 €)* | — | 4,87 €<br>*(973 €)* | 6,77 €<br>*(1.355 €)* | 7,79 €<br>*(1.558 €)* | 2,96 €<br>*(591 €)* | 10,30 €<br>*(2.060 €)* |
| **1.000** | 1 | **3,24 €**<br>*(3.238 €)* | — | 2,44 €<br>*(2.436 €)* | 3,59 €<br>*(3.586 €)* | 4,12 €<br>*(4.124 €)* | 1,35 €<br>*(1.349 €)* | 3,79 €<br>*(3.791 €)* |
| **5.000** | 3 | **2,12 €**<br>*(10.601 €)* | **1,17 €**<br>*(5.862 €)* | 2,01 €<br>*(10.028 €)* | 3,20 €<br>*(15.986 €)* | 3,67 €<br>*(18.343 €)* | 0,85 €<br>*(4.244 €)* | 2,59 €<br>*(12.964 €)* |
| **10.000** | 5 | **1,83 €**<br>*(18.305 €)* | **1,01 €**<br>*(10.087 €)* | 1,78 €<br>*(17.806 €)* | 2,80 €<br>*(27.993 €)* | 3,22 €<br>*(32.151 €)* | 0,72 €<br>*(7.209 €)* | 2,22 €<br>*(22.224 €)* |
| **20.000** | 10 | **1,77 €**<br>*(35.342 €)* | **0,95 €**<br>*(18.911 €)* | 1,71 €<br>*(34.226 €)* | 2,68 €<br>*(53.673 €)* | 3,08 €<br>*(61.683 €)* | 0,68 €<br>*(13.563 €)* | 2,08 €<br>*(41.697 €)* |

*¹ Nota su M1 pilota (10 studi): il canone include €250/mese di OVHcloud Business Support (prerequisito HDS). Poiché per studi privati italiani la certificazione HDS non è obbligatoria per legge in pilota M1, posticipandone l'attivazione a M2 (≥ 50 studi) il costo puro a 10 studi scende a **393 €/mese (39,30 €/studio/mese)**.*

#### B. Scomposizione analitica di **Stack 1 (OVHcloud HDS Milano 3-AZ — Mix IT)** per voce di spesa (€/mese)

| Studi ($N$) | Compute (MKS 3-AZ + b3 + LB) | Database (Managed PG HA + Replica) | Code / Valkey HA | Storage 3-AZ + WORM Cold + Backup | OKMS | Observability UE | Egress | Supporto Business / HDS | **Totale €/mese** | **€/studio/mese** |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 193 € | 155 € | 0 € *(PG)* | 1 € | 5 € | 39 € | 0 € | 250 € | **643 €** | **64,30 €** |
| **50** | 231 € | 310 € | 0 € *(PG)* | 4 € | 5 € | 39 € | 0 € | 250 € | **838 €** | **16,77 €** |
| **200** | 381 € | 620 € | 0 € *(PG)* | 15 € | 5 € | 39 € | 0 € | 250 € | **1.309 €** | **6,55 €** |
| **1.000** | 706 € | 1.947 € | 124 € | 74 € | 5 € | 87 € | 0 € | 294 € | **3.238 €** | **3,24 €** |
| **5.000** | 2.505 € | 6.348 € | 275 € | 372 € | 5 € | 132 € | 0 € | 964 € | **10.601 €** | **2,12 €** |
| **10.000** | 4.410 € | 10.771 € | 410 € | 744 € | 5 € | 300 € | 0 € | 1.664 € | **18.305 €** | **1,83 €** |
| **20.000** | 8.008 € | 21.387 € | 820 € | 1.488 € | 5 € | 420 € | 0 € | 3.213 € | **35.342 €** | **1,77 €** |

#### C. Sensitività Profilo Medio BASE (`ASSUNZIONI.md`) e Stress Grande / RX Manuali

| Studi ($N$) | Stack 1 OVH HDS — **Profilo Medio BASE** (€/st · tot) | Stack 2 Scaleway HDS — **Profilo Medio BASE** | Stack 3 AWS Milano — **Profilo Medio BASE** | Stack 4 Hetzner — **Profilo Medio BASE** | OVH HDS — **Stress Grande (6 poltrone)** | OVH HDS — **Stress Grande + RX 23 GB/anno** |
|---:|---:|---:|---:|---:|---:|---:|
| **10** | 68,09 € *(681 €)* | 61,75 € *(618 €)* | 60,56 € *(606 €)* | 33,07 € *(331 €)* | 83,71 € *(837 €)* | 84,31 € *(843 €)* |
| **50** | 16,82 € *(841 €)* | 12,78 € *(639 €)* | 15,03 € *(752 €)* | 6,74 € *(337 €)* | 26,14 € *(1.307 €)* | 26,74 € *(1.337 €)* |
| **200** | 6,67 € *(1.334 €)* | 5,14 € *(1.029 €)* | 7,21 € *(1.443 €)* | 3,05 € *(610 €)* | 15,26 € *(3.052 €)* | 15,86 € *(3.171 €)* |
| **1.000** | 3,60 € *(3.597 €)* | 3,35 € *(3.347 €)* | 5,17 € *(5.170 €)* | 1,42 € *(1.424 €)* | 5,99 € *(5.995 €)* | 6,59 € *(6.589 €)* |
| **5.000** | 3,13 € *(15.626 €)* | 2,92 € *(14.609 €)* | 4,62 € *(23.112 €)* | 1,11 € *(5.550 €)* | — | — |
| **10.000** | 2,85 € *(28.509 €)* | 2,70 € *(26.967 €)* | 4,18 € *(41.767 €)* | 0,97 € *(9.662 €)* | — | — |
| **20.000** | 2,65 € *(52.903 €)* | 2,52 € *(50.348 €)* | 3,94 € *(78.845 €)* | 0,90 € *(17.918 €)* | — | — |

#### D. Impatto reale del Carico DevOps (TCO Completo = Infra + FTE SRE/DevOps a €6.500/mese/FTE)

| Studi ($N$) | OVHcloud HDS (Infra + FTE) | Scaleway HDS (Infra + FTE) | AWS Milano (Infra + FTE) | Hetzner Self-Managed (Infra + FTE) | Render + Supabase (Infra + FTE) |
|---:|---:|---:|---:|---:|---:|
| **50** | **2.138 €** *(0,20 FTE)* | **1.925 €** *(0,20 FTE)* | **1.709 €** *(0,15 FTE)* | 3.583 € *(0,50 FTE)* | 2.521 € *(0,15 FTE)* |
| **200** | **3.584 €** *(0,35 FTE)* | **3.248 €** *(0,35 FTE)* | **2.980 €** *(0,25 FTE)* | 5.466 € *(0,75 FTE)* | 4.010 € *(0,30 FTE)* |
| **1.000** | **8.113 €** *(0,75 FTE)* | **7.311 €** *(0,75 FTE)* | **6.836 €** *(0,50 FTE)* | 9.474 € *(1,25 FTE)* | 7.691 € *(0,60 FTE)* |
| **5.000** | **20.351 €** *(1,50 FTE)* | **19.778 €** *(1,50 FTE)* | 22.486 € *(1,00 FTE)* | **18.869 €** *(2,25 FTE)* | 22.714 € *(1,50 FTE)* |
| **20.000** | 51.592 € *(35,1k con CNPG!)* | 50.476 € *(2,50 FTE)* | 66.673 € *(2,00 FTE)* | **39.563 €** *(4,00 FTE)* | 61.197 € *(3,00 FTE)* |

**Lettura oggettiva del grafico TCO:**
1. **Fino a ~2.000 studi, Hetzner self-managed NON conviene** appena si contabilizza l'extra-effort SRE (+0,3–0,5 FTE per K8s control plane, CloudNativePG failover, OpenBao KMS e SLA patching 72h `P-16`): costa di più nel TCO reale di OVHcloud HDS, Scaleway HDS e AWS Milano, e rinuncia ad HDS e alla regione Milano.
2. **Render + Supabase fallisce sul doppio binario compliance e costo:** costa già **+84% rispetto a OVHcloud HDS a 50 studi** (€1.546 vs €838) per i tier minimi di sicurezza (Render Scale + Supabase Team), non offre WORM né KMS nativi, e mantiene doppia giurisdizione USA.
3. **OVHcloud HDS Milano 3-AZ batte AWS Milano e Scaleway sul bilanciamento complessivo:** rispetto ad AWS elimina del tutto US CLOUD Act ed egress fees (€0 vs €2.400+/mese a 20k studi) risparmiando **€18.300/mese** a 20k studi (o **€26.300/mese** vs AWS Sovereign Cloud); rispetto a Scaleway aggiunge **regione fisica a Milano 3-AZ**, perimetro HDS più lineare su Managed DB/OKMS ed egress €0 (su Scaleway comunque eccellente come **Runner-Up / Piano B** se si desidera un costo inferiore del 15–25% tra 50 e 1.000 studi a Parigi).
4. **Da ≥ 5.000 studi, l'ottimizzazione DB interna allo stesso provider (`Stack 1-Opt`) è imbattibile:** migrando le celle PostgreSQL da Managed PG a **CloudNativePG su nodi dedicati OVHcloud HDS** (con il team SRE già assunto a quella scala), il costo infra puro crolla a **€1,17/studio (5k) → €0,95/studio (20k)** (**−€16.431/mese a 20k studi**), conservando HDS, Milano 3-AZ, OKMS, zero egress e zero riscritture!

---

## 7. Architettura Raccomandata e Trigger di Evoluzione (Zero Riscritture Traumatiche)

| Fase & Fascia di Scala | Topologia Attiva (OVHcloud Milano 3-AZ) | Trigger di Passaggio alla Fase Successiva | Impatto sul Codice Applicativo |
|---|---|---|---|
| **FASE 1 — Lancio & Commerciale Iniziale**<br>*(10 → 200 studi · M1–M3)* | • MKS Standard 3-AZ (2–4 nodi `b3-16`)<br>• Next.js 16 standalone + FastAPI + Worker Procrastinate<br>• 1 Cella Managed PostgreSQL Business HA + PgBouncer (`studio_id` + `FORCE RLS`)<br>• 3 Bucket S3 3-AZ + WORM Cold Archive + OKMS<br>• Business Support/HDS attivato entro M2 *(risparmio €250/mo opzionale in pilota M1)* | • Superamento ~400 studi o latenza polling/sessioni > 20 ms<br>• Superamento ~660 studi (break-even STT casa filone `04`) | **Base target (costruita una volta sola in M1–M2)** |
| **FASE 2 — Scala Intermedia**<br>*(200 → 2.000 studi)* | • Aggiunta **Managed Valkey Business HA** (cache `studio_registry`, rate limit, buffer `audit_events`)<br>• Aggiunta **Read Replica** PostgreSQL (per export Data Act `P-17` e analytics)<br>• Aggiunta **Node Pool GPU HDS privato** su MKS per `faster-whisper` (≥ 660 studi, filone `04`) | • Cella 1 raggiunge **~1.500 studi** o **~1,5 TB** di DB hot (oppure 65% CPU picco) | **Zero riscrittura** (solo env var `VALKEY_URL`, `READ_REPLICA_URL`, `STT_PROVIDER=self_hosted_whisper`) |
| **FASE 3 — Monopolio Italia / UE**<br>*(2.000 → 20.000 studi)* | • **Cell-Based Sharding** orizzontale: nuove celle `cell-eu-02` .. `cell-eu-10` (~1.700–2.000 studi/cella) + `studio_registry` HA dedicato<br>• **Ottimizzazione OPEX (≥ 5.000 studi):** migrazione DB di cella da Managed PG a **CloudNativePG su nodi dedicati/bare-metal OVHcloud HDS** (scende a **0,95 €/studio/mese**!)<br>• Opzione **Celle Dedicate** per catene dentistiche enterprise | • Espansione altri Paesi UE → nuove celle in regioni OVHcloud locali (es. Parigi/Francoforte) | **Zero riscrittura** (il `TenantRouter` instrada già per `cell_id` fin da Fase 1!) |

---

## 8. Scelte Bloccate e Contratti di Interfaccia per i Filoni a Valle (`05b`, `06`, `07`)

### Input vincolanti per `05b` (Connettori Esterni)
1. **Code asincrone persistenti pronte:** `05b` instrada invii/ricevute SDI e Sistema TS su `q_fiscal_sts_sdi` (con `job_idempotency_keys` obbligatoria e alert DLQ per finestra 5 gg `F-06`) e sync Gmail/Outlook/PEC/WhatsApp/Calendari/Importatori su `q_messaging_sync` / `q_heavy_batch`.
2. **Gestione segreti e credenziali per studio (`P-05`):** tutti gli OAuth refresh token, credenziali IMAP/PEC, certificati/PIN STS e chiavi API intermediari vengono cifrati tramite il servizio centrale `TenantSecretsService` (AES-256-GCM + DEK per studio avvolta da OKMS UE) — vietate chiavi globali Fernet o segreti in chiaro.
3. **Ingress Webhooks UE:** i webhook in ingresso (es. Meta WhatsApp, notifiche SDI/intermediari) atterrano su `https://app.toof.it/api/v1/webhooks/{provider}` con verifica firma HMAC/certificato, rate limit su Valkey e handoff immediato su Procrastinate (risposta HTTP 200 in < 200 ms).
4. **Vincolo `D-002` confermato:** zero agenti locali o bridge installati negli studi; gli importatori dai gestionali (XDENT, OrisDent, Windent, AlfaDocs, UNO) operano tramite upload file (Presigned PUT → Bucket 2 → worker `q_heavy_batch` → `den_importazioni`).

### Input per `06` (Gap Analysis & Backlog)
Lavori architetturali da stimare in giorni-persona nel backlog M1/M2/M3:
- Migrazione schema multi-tenant su ~70 tabelle (`studio_id`, `FORCE RLS`, FK composte, conversione tabelle singleton, CI anti-leak suite con PgBouncer) (`P-04`);
- Refactor auth/sicurezza: MFA obbligatoria TOTP/WebAuthn + session timeout (`P-06`), RBAC 4 ruoli (`P-07`), fix `muse.py:546` + PII scrubber (`P-09`), `TenantSecretsService` OKMS (`P-05`);
- Motore versioning append-only `clinical_record_versions` + blocco `punti_incerti` (`R-05`, `R-06`, `C-01`) + audit log partizionato + export WORM S3 10/15 anni (`P-08`, `P-14`, `C-05`);
- Sostituzione `BackgroundTasks` con Procrastinate + 4 code + rimozione `alembic` da boot container + isolamento `modules/scribe/` (`R-14`, `P-10`, `F-06`);
- Eliminazione Vercel proxy (`P-02`), containerizzazione Next.js 16 standalone + Helm chart/Terraform su OVHcloud Milano 3-AZ + Presigned S3 upload + motore Export Data Act (`P-17`) + CronJob restore test (`P-16`).

### Input numerici per `07` (Modello Costi)
- **OPEX Infrastruttura Cloud UE HDS (OVHcloud Milano 3-AZ, IVA escl., esclusi AI e connettori):**
  - **Mix Reale Italiano:** **643 €/mese** (10 studi; *393 € senza HDS in pilota M1*) · **838 €/mese** (50 studi) · **1.309 €/mese** (200 studi) · **3.238 €/mese** (1.000 studi) · **10.601 €/mese** (5.000 studi, *5.862 € con CNPG*) · **18.305 €/mese** (10.000 studi, *10.087 € CNPG*) · **35.342 €/mese** (20.000 studi, *18.911 € CNPG*).
  - **Profilo Medio BASE:** **681 €** (10) · **841 €** (50) · **1.334 €** (200) · **3.597 €** (1.000) · **15.626 €** (5.000) · **28.509 €** (10.000) · **52.903 €** (20.000).
- **CAPEX infrastrutturale:** **€0** su tutta la curva da 10 a 20.000 studi (100% OPEX cloud elastico).
- **Sforzo DevOps/SRE stimato (da valutare in `07` con tariffa di mercato):** 0,15 FTE (10 studi) · 0,20 FTE (50) · 0,35 FTE (200) · 0,75 FTE (1.000) · 1,50 FTE (5.000) · 2,50 FTE (20.000).
