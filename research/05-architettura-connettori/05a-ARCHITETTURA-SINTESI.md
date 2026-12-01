# 05a — Architettura Dati, Multi-Tenancy e Infrastruttura UE · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** Scatole 1, 2 e 3 (esclusi connettori `05b` e AI `04`) · **Basi:** `PLAN.md` v2, `00-codebase-snapshot.md`, `ASSUNZIONI.md` v1, `SINTESI.md` 01–04 · **Cambio:** `1 € = 1,11 USD` (IVA escl.)

---

## 1. Verdetti Netti (Scatole 1, 2, 3 & Provider Cloud UE)

1. **Provider Cloud UE Raccomandato — OVHcloud HDS (Regione Milano 3-AZ `eu-south-mil` + DR Francia):**
   - **Perché vince:** società 100% UE (**immune da US CLOUD Act**), **certificazione sanitaria HDS**, data center **3-AZ a Milano** (latenza 10–20 ms Italia, 99,99% SLA), **egress €0/GB** (cruciale per export gratuiti EU Data Act Art. 29 `P-17`), **OKMS HSM** a €0,07/chiave con chiamate API illimitate, **Cold Archive WORM €2,02/TB/mese**, e supporto nativo a node pool GPU HDS sullo stesso cluster oltre ~660 studi (`04`).
   - **Runner-up:** **Scaleway HDS (Parigi 3-AZ)** (−15/25% sul DB fino a 1.000 studi, ma no regione Italia, egress €0,01/GB e scope HDS su Managed PG da confermare contrattualmente). **Abbandonare Vercel/Render/Supabase prima di M2:** costi superiori già a 50 studi (€1.546 vs €838/mese), egress punitivi ($0,09–$0,15/GB), assenza WORM/KMS nativi e doppia capogruppo USA. **Hetzner self-managed** perde nel TCO reale (Infra + DevOps FTE) fino a ~2.000–3.000 studi; oltre **5.000 studi** conviene invece migrare le celle DB a **CloudNativePG su nodi dedicati dello stesso OVHcloud HDS** (scendendo a **0,95 €/studio/mese** a 20k studi!).
2. **SCATOLA 1 (Compute, Frontend UE, Code, Orchestratore):**
   - **Stop proxy Vercel (`P-02`):** deploy **100% UE** di **Next.js 16 (`output: "standalone"`) + FastAPI** dietro **Ingress/Load Balancer 3-AZ unico (`app.toof.it`)** su **OVHcloud Managed Kubernetes (`MKS Standard 3-AZ`)**. Mantiene cookie `HttpOnly; SameSite=Lax` same-origin senza refactor CORS e rimuove Vercel dal DPA (`P-01`). Upload audio/RX pesanti via **Presigned PUT diretto su S3 UE** (`D-002`).
   - **Stop `BackgroundTasks`:** sostituire con **`Procrastinate` su PostgreSQL (`psycopg3` async)** fin dal Giorno 1 (**Transactional Outbox ACID** per invii STS/SDI `F-06`, zero broker extra fino a ~400 studi, 4 code isolate: `q_scribe`, `q_fiscal_sts_sdi`, `q_messaging_sync`, `q_heavy_batch` + tabella `job_idempotency_keys`). Da ~400–500 studi aggiungere **Managed Valkey HA** per cache `studio_registry`, rate-limit, revoca sessioni e buffer audit log.
   - **Isolamento Scribe (`R-14`) & Patching (`R-10`/`P-16`):** package `modules/scribe/` dietro `ScribePort` + flag per studio `ai_scribe_mode` (`off | dictation_only | ambient_visit` `P-11`); pipeline CI `Trivy` + `Renovate` + rolling deploy K8s zero-downtime (**patch critiche < 24h**, ben sotto lo SLA 72h).
3. **SCATOLA 2 (Database Multi-Tenant sulle ~70 tabelle, `P-04`, `R-05`, `P-08`, `C-01`):**
   - **Topologia definitiva: Architettura Ibrida Cell-Based (Pool condiviso + `studio_id NOT NULL` + `FORCE ROW LEVEL SECURITY` + `RESTRICTIVE` policy + PgBouncer `transaction` mode con `SET LOCAL`) su PostgreSQL 17/18 vanilla.** Scartati Schema-per-tenant (1,4M tabelle a 20k studi → collasso `pg_catalog`), Silo DB-per-tenant (5–10× costo) e Citus (lock-in/limiti DDL). **1 Cella** copre 10 → ~1.500–2.000 studi; poi scale-out orizzontale fino a **10 celle a 20.000 studi** via `studio_registry` (**zero riscritture**).
   - **Hardening schema & CI:** ripristino FK composte `(studio_id, patient_id)`, indici con `studio_id` in testa, conversione tabelle singleton (`amm_intestazione`, `toof_impostazioni`, account Google), migrazioni Alembic **Expand-and-Contract** fuori dal boot container, e **CI Anti-Leak Gate** obbligatorio su PgBouncer reale (`default_pool_size=2`).
   - **Versioning `R-05`/`C-01` & Audit `P-08`:** tabella append-only `clinical_record_versions` (catena hash 4 stadi + blocco DB `punti_incerti=0` `R-06`, revocati `UPDATE`/`DELETE` a `toof_app`) + sigillatura S3 WORM; `audit_events` partizionata mensilmente con batch flusher asincrono (zero degrado letture) + export Parquet WORM 30 mesi + anomaly detection ogni 15 min.
4. **SCATOLA 3 (Storage, WORM 10–15 anni, KMS, DR & Offline) + Sicurezza Trasversale:**
   - **3 Bucket S3 UE isolati (`{studio_id}/`):** (1) `toof-ephemeral-audio-eu` (no versioning + **lifecycle auto-purge 24h `P-10`**); (2) `toof-operational-docs-eu` (Standard 3-AZ, solo Presigned GET 60–120 s con audit `VIEW`); (3) `toof-compliance-worm-eu` (**Object Lock `COMPLIANCE` Mode**: **10 anni** cartella/`R-05`/disclosure `P-14`, **15 anni** impianti/UDI `C-05`, **30 mesi** audit `P-08`; auto-tiering > 24 mesi su Cold Archive → l'accumulo a 10 anni pesa appena **+0,044 €/studio/mese**!).
   - **KMS UE (`P-05`, `P-20`):** Envelope Encryption con Master KEK per cella in **OVHcloud OKMS** + **DEK AES-256-GCM univoca per `studio_id`** per tutti i segreti OAuth/PEC/STS (`F-06`) e crypto-shredding Art. 17.
   - **Backup/DR (`P-16`) & Offline:** failover HA 3-AZ **RPO 0 / RTO ≤ 60 s**; PITR **RPO ≤ 5 m / RTO ≤ 60 m**; DR cross-region FR + **CronJob mensile di restore test automatico**. **NO offline-first con scrittura locale** (pericoloso per `C-01`/`F-01` e GDPR Art. 32): solo cache PWA read-only minimizzata dell'agenda del giorno + buffer audio resiliente 30 min.
   - **App Security:** MFA obbligatoria **TOTP + WebAuthn/Passkey** (`P-06`, idle timeout 20 min), **RBAC 4 ruoli** (`TITOLARE_DS`, `CLINICO`, `ASO`, `SEGRETERIA` con blocco clinico `P-07`), fix `muse.py:546` + PII scrubber + osservabilità 100% UE (OVH LDP + Prometheus/Grafana + Sentry EU/GlitchTip `P-09`), motore **Export gratuito Data Act (`P-17`)** su Read Replica (ZIP cifrato JSON/CSV/PDF + allegati + manifest SHA-256).

---

## 2. Matrice Comparativa dei 5 Stack Cloud UE Candidati

| Criterio | **1. OVHcloud HDS (Milano 3-AZ)** ★ | 2. Scaleway HDS (Parigi 3-AZ) | 3. AWS UE (`eu-south-1` Milano) | 4. Hetzner (DE/FI) + CNPG | 5. Render + Supabase (FRA) |
|---|---|---|---|---|---|
| **GDPR Art. 9 / CLOUD Act** | **100% UE, immune CLOUD Act** | **100% UE, immune CLOUD Act** | Capogruppo USA *(Sovereign +15%)* | **100% UE, immune CLOUD Act** | Doppia capogruppo USA |
| **Certificazioni** | **HDS (Public Cloud/DB/S3/MKS)** · ISO 27001/27701 | **HDS** *(verificare DB/KMS in contratto Sales)* · ISO 27001 | ISO 27001 · HDS FR · **ACN** | ISO 27001 · **BSI C5 Type 2** *(no HDS)* | SOC 2 · HIPAA solo tier alti *(no HDS)* |
| **Regione IT / WORM / KMS** | **Milano 3-AZ** · Lock Cold €2,02/TB · OKMS €0,07 | Parigi · Lock Glacier €2,46/TB · KMS | **Milano 3-AZ** · Lock $1,80/TB · KMS $1 | DE/FI · Lock €6,26/TB · OpenBao+OKMS | FRA · **NO WORM / NO KMS nativi** |
| **Egress (Data Act `P-17`)** | **€0 / GB** | €0,01 / GB | **$0,09 / GB** (€81/TB!) | €1,00 / TB *(20 TB incl.)* | **$0,09–$0,15 / GB** |
| **Managed PG / GPU STT `04`** | SÌ HA + **GPU HDS nativa** | SÌ HA + **GPU HDS nativa** | SÌ RDS Multi-AZ / GPU cara | **NO PG gestito** (CNPG) / no HDS | SÌ caro / **NO GPU privata** |
| **DevOps (FTE: 50 / 1k / 20k)** | **0,20 / 0,75 / 2,50 FTE** | 0,20 / 0,75 / 2,50 FTE | **0,15 / 0,50 / 2,00 FTE** | **0,50 / 1,25 / 4,00 FTE** | 0,15 / 0,60 / 3,00 FTE |
| **Lock-in / Verdetto** | **Molto basso — RACCOMANDATO** | **Molto basso — Runner-Up** | Medio — Costoso a scala | Minimo — Conveniente solo >3k studi | Alto — **ABBANDONARE** |

---

## 3. Tabella Costi Infrastrutturali Reali: 10 → 20.000 Studi (IVA escl.)

*(Compute + DB HA + Code/Valkey + Storage 3-AZ/WORM Anno 3 + Backup + KMS + Log/Monitoring UE + Egress + Supporto Business/HDS. **Esclusi AI `04` e connettori `05b`.** Prima riga: **€/studio/mese** · Seconda riga: **€/mese totale**.)*

### Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande)

| Studi ($N$) | Celle DB | **OVHcloud HDS (Milano 3-AZ)** ★ | OVH HDS + CNPG *(Fase 3 ≥5k)* | Scaleway HDS (Parigi) | AWS Milan (`eu-south-1`) | AWS Sovereign (+15%) | Hetzner BSI C5 *(solo infra)* | Render + Supabase (FRA) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 1 | **64,30 €**<br>*(643 €)* ¹ | — | 57,61 €<br>*(576 €)* | 53,15 €<br>*(532 €)* | 59,77 €<br>*(598 €)* | 33,07 €<br>*(331 €)* | 40,47 €<br>*(405 €)* |
| **50** | 1 | **16,77 €**<br>*(838 €)* | — | 12,51 €<br>*(625 €)* | 14,68 €<br>*(734 €)* | 16,61 €<br>*(831 €)* | 6,66 €<br>*(333 €)* | 30,93 €<br>*(1.546 €)* |
| **200** | 1 | **6,55 €**<br>*(1.309 €)* | — | 4,87 €<br>*(973 €)* | 6,77 €<br>*(1.355 €)* | 7,79 €<br>*(1.558 €)* | 2,96 €<br>*(591 €)* | 10,30 €<br>*(2.060 €)* |
| **1.000** | 1 | **3,24 €**<br>*(3.238 €)* | — | 2,44 €<br>*(2.436 €)* | 3,59 €<br>*(3.586 €)* | 4,12 €<br>*(4.124 €)* | 1,35 €<br>*(1.349 €)* | 3,79 €<br>*(3.791 €)* |
| **5.000** | 3 | **2,12 €**<br>*(10.601 €)* | **1,17 €**<br>*(5.862 €)* | 2,01 €<br>*(10.028 €)* | 3,20 €<br>*(15.986 €)* | 3,67 €<br>*(18.343 €)* | 0,85 €<br>*(4.244 €)* | 2,59 €<br>*(12.964 €)* |
| **10.000** | 5 | **1,83 €**<br>*(18.305 €)* | **1,01 €**<br>*(10.087 €)* | 1,78 €<br>*(17.806 €)* | 2,80 €<br>*(27.993 €)* | 3,22 €<br>*(32.151 €)* | 0,72 €<br>*(7.209 €)* | 2,22 €<br>*(22.224 €)* |
| **20.000** | 10 | **1,77 €**<br>*(35.342 €)* | **0,95 €**<br>*(18.911 €)* | 1,71 €<br>*(34.226 €)* | 2,68 €<br>*(53.673 €)* | 3,08 €<br>*(61.683 €)* | 0,68 €<br>*(13.563 €)* | 2,08 €<br>*(41.697 €)* |

*¹ Senza Business Support HDS (€250/mo) in pilota M1 (10 studi): **393 €/mese (39,30 €/studio/mese)**. Sensitività **Profilo Medio BASE** su OVHcloud HDS: **681 €** (10) · **841 €** (50) · **1.334 €** (200) · **3.597 €** (1.000) · **15.626 €** (5.000) · **28.509 €** (10.000) · **52.903 €** (20.000 studi = 2,65 €/studio/mese). Stress **Grande + RX manuali 23 GB/anno** a 200 / 1.000 studi: **3.171 € / 6.589 €/mese**. Accumulo WORM **Anno 10** (400 TB a 20k studi): **+0,044 €/studio/mese**.*

**Trigger di evoluzione zero-riscritture:** **0–200 studi** (1 cella Managed PG + Procrastinate) → **~400–660 studi** (+Valkey HA, +Read Replica, +Node Pool GPU HDS `faster-whisper`) → **~1.500–2.000 studi** (aggiunta celle orizzontali `cell-eu-02..10` via `studio_registry`) → **≥5.000 studi** (opzione migrazione celle DB a CloudNativePG su OVHcloud HDS: **−€16.431/mese a 20k studi**).

---

## 4. Scelte Bloccate da Passare a `05b`, `06` e `07`

- **Per `05b` (Connettori):**
  1. Code pronte su **Procrastinate**: `q_fiscal_sts_sdi` (transactional outbox ACID + `job_idempotency_keys` + alert DLQ finestra 5 gg `F-06`) e `q_messaging_sync` / `q_heavy_batch` (email/PEC/WhatsApp/Calendar/Importatori).
  2. Tutti i segreti/token OAuth/PEC/STS cifrati tramite **`TenantSecretsService`** (AES-256-GCM + DEK per studio avvolta da **OVHcloud OKMS** `P-05`, stop Fernet globale).
  3. Webhook pubblici in ingresso su `https://app.toof.it/api/v1/webhooks/{provider}` (verifica firma + handoff asincrono <200 ms); importatori gestionali via upload browser Presigned PUT → Bucket 2 → `den_importazioni` (nessun agente locale `D-002`).
- **Per `06` (Gap Analysis & Backlog):** stimare effort per refactoring multi-tenant 70 tabelle (`studio_id` + `FORCE RLS` + FK composte + CI PgBouncer anti-leak), MFA TOTP/WebAuthn + RBAC 4 ruoli, versioning `clinical_record_versions` + WORM S3 10/15y, audit log partizionato + flusher, Procrastinate 4 code + isolamento `modules/scribe/`, rimozione proxy Vercel + deploy K8s OVHcloud Milano 3-AZ, fix `muse.py:546` + PII scrubber, export gratuito Data Act `P-17`.
- **Per `07` (Modello Costi):** usare **OPEX Infra OVHcloud HDS** (Mix IT: **643 €** [393 € no-HDS pilota] · **838 €** · **1.309 €** · **3.238 €** · **10.601 €** · **18.305 €** · **35.342 €/mese**; CAPEX **0 €**) + effort SRE (**0,15 → 0,75 → 2,50 FTE**). Nessuna modifica ai parametri di carico in `ASSUNZIONI.md`.
