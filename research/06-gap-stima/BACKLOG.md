# 06 — Backlog Esecutivo Ordinato per Milestone (`BACKLOG.md`)

**Versione:** v1 · **Data:** 2026-12-01 · **Basi:** `00-codebase-snapshot.md` (2026-11-29), `PLAN.md` v2, `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`, `D-003`, `D-004`), `SINTESI.md` filoni `01`–`05c`

> **Convenzioni di stima:**
> - **Effort Classico (gg-persona):** sviluppo ingegneristico standard (design, codice, migrazioni, test unitari/integrazione, code review, deploy) senza acceleratori AI.
> - **Effort AI-Assisted (gg-persona):** team Senior con workflow AI-assisted (Claude Code / Cursor / Copilot). Fattori di compressione realistici: **−40/45%** su boilerplate, CRUD, migration e parser; **−25/35%** su sicurezza, RLS, KMS, HITL e fiscale; **−20/30%** su IaC, CI/CD e sandbox esterne; **0%** su validazioni legali `⚖️`, audit e lead time esterni.
> - **Infrastruttura baseline:** OVHcloud HDS Milano 3-AZ (`05a`). Il delta per avvio alternativo su AWS Milano ECS Fargate (`−4/−5 gg` classici, `−3/−3,5 gg` AI su `E-05`) è dettagliato in `REPORT.md` §5.

---

## 1. Milestone M1 — Pilota Controllato (10 studi reali, minimo legale e sicuro)

**Obiettivo di uscita (Gate M1):** 10 studi odontoiatrici reali operano in produzione su dati clinici e fiscali veri con isolamento multi-tenant certificato, residenza 100% UE+ZDR, perimetro Extra-MDR difendibile, fatturazione B2C/SDI + Sistema TS funzionanti, importatore Livello 1 self-service, contratti/DPA/DPIA e polizza RC Prodotto attivi.

| ID | Workstream | Epic / Task Operativo | Requisiti Coperti | Dipendenze | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Bloccante |
|---|---|---|---|---|---:|---:|:---:|
| **E-01** | `WS1` | Refactoring schema multi-tenant su ~70 tabelle (`studio_id NOT NULL`, `FORCE RLS`, policy `RESTRICTIVE`, conversione singleton `amm_intestazione`/`toof_impostazioni`/`email_accounts`/`google_calendar_accounts`, FK composte, indici `studio_id`, `TenantRouter` con `cell_id`, `SET LOCAL` PgBouncer, update 196 file test) | `P-04`, `T-07` | — | 22 – 28 | 14 – 18 | **Sì** |
| **E-02** | `WS1` | CI Anti-Leak Gate cross-tenant su PgBouncer reale (`default_pool_size=2`) + migrazioni Alembic Expand-and-Contract fuori dal boot container (stop `deploy/render-avvio.sh`) | `P-04`, `T-06`, `T-07` | `E-01` | 5 – 7 | 3,5 – 5 | **Sì** |
| **E-03** | `WS1` | Sostituzione `BackgroundTasks` e `recupera_interrotte` con **Procrastinate su PostgreSQL** (`psycopg3` async), 4 code isolate (`q_scribe`, `q_fiscal_sts_sdi`, `q_messaging_sync`, `q_heavy_batch`), `job_idempotency_keys` e Transactional Outbox ACID | `T-06`, `F-06`, `P-10` | `E-01` | 8 – 11 | 5,5 – 7,5 | **Sì** |
| **E-05** | `WS2` | IaC Cloud 100% UE (Terraform + Helm su **OVHcloud Milano 3-AZ MKS** + Managed PG HA + PgBouncer + LB `app.toof.it` + 3 Bucket S3 UE prefissati + Object Lock `COMPLIANCE` 10y/15y/30m + lifecycle 24h audio + OKMS + PITR) *(variante AWS ECS: 10–13 / 8–10,5 gg)* | `P-02`, `P-05`, `P-10`, `P-14`, `P-16`, `C-05`, `T-04` | — | 14 – 18 | 11 – 14 | **Sì** |
| **E-06** | `WS2` | Stop proxy Vercel (`frontend/next.config.ts` `rewrites()`), containerizzazione Next.js 16 `standalone`, rimozione URL hardcoded (`.github/workflows/vercel.yml:75,87`, `render.yaml`), migrazione `storage.py` da Supabase REST a **S3 UE Presigned PUT/GET** + blocco hard `KEEP_AUDIO=false` in prod | `P-02`, `P-04`, `P-10`, `T-05` | `E-05` | 7 – 9 | 5 – 6,5 | **Sì** |
| **E-07** | `WS2` | `TenantSecretsService` (Envelope Encryption AES-256-GCM + DEK per studio avvolta da OKMS UE, dismissione Fernet globale) + CI sicurezza (`Trivy` + `Renovate` + rolling deploy SLA patch < 72h) + osservabilità 100% UE base senza PII (OVH LDP / Sentry EU) | `P-05`, `P-09`, `P-16`, `R-10`, `P-20`*(KMS)*, `T-08` | `E-01`, `E-05` | 9 – 12 | 6,5 – 8,5 | **Sì** |
| **E-09** | `WS3` | MFA obbligatoria (TOTP + WebAuthn/Passkey + recovery codes) + idle session timeout 20 min + session management multi-tenant (`users`/`sessions`/`invitations`) | `P-06` | `E-01` | 7 – 9 | 4,5 – 6 | **Sì** |
| **E-10** | `WS3` | RBAC granulare a 4 ruoli (`TITOLARE_DS`, `CLINICO`, `ASO`, `SEGRETERIA`) con enforcement su 33 router FastAPI, 28 tool agente e UI (blocco cartella clinica alla segreteria) | `P-07` | `E-01`, `E-09` | 8 – 11 | 5 – 7 | **Sì** |
| **E-11** | `WS3` | Audit Log WORM (`audit_events` partizionata mensilmente + flusher asincrono letture `VIEW` cartella/allegati e scritture + export Parquet S3 WORM 30m) + fix leak email `services/muse.py:546` + PII scrubber in `logging_config.py` | `P-08`, `P-09` | `E-01`, `E-03`, `E-05` | 8 – 10 | 5,5 – 7 | **Sì** |
| **E-12** | `WS3` | Motore Export Integrale Gratuito **EU Data Act** (core su `q_heavy_batch` → ZIP cifrato JSON/CSV/PDF + allegati + manifest SHA-256, pronto per scadenza 12/01/2027) | `P-17` | `E-01`, `E-03`, `E-06` | 6 – 8 | 4 – 5,5 | **Sì** |
| **E-15** | `WS4` | Switch AI 100% UE+ZDR (**Mistral AI UE** `Large 3` + `Voxtral Mini 3` e/o **AWS Bedrock UE**, predisposizione `OpenAI eu.api.openai.com`), dismissione `gpt-4.1-mini` US e `anthropic` diretto, rimozione/unificazione motore legacy `muse.py` (1.539 righe) su `toof_agente.py`, regressione 28 tool, blocco hard `LLM_VISION_ENABLED=false` su immagini cliniche/RX | `P-03`, `R-03`, `T-01` | `E-01` | 9 – 12 | 6,5 – 9 | **Sì** |
| **E-16** | `WS4` | Isolamento modulare `modules/scribe/` dietro `ScribePort` + flag per studio `ai_scribe_mode` (`off`/`dictation_only`/`ambient_visit`), guardrail anti-inferenza su prompt `llm.py`/`persona.py`/`den_richieste.py`, badge "REC" + zero KPI dipendenti su `toof_turni`, badge AI Act Art. 50 + banner persistente UI ruolo redazionale | `R-02`, `R-07`, `R-14`, `R-16`, `P-11` | `E-01`, `E-15` | 8 – 11 | 5 – 7 | **Sì** |
| **E-17** | `WS4` | Versioning immutabile append-only `clinical_record_versions` (catena hash 4 stadi: trascrizione → bozza IA + `model_id`/`prompt_hash` → edit clinico → versione approvata; `REVOKE UPDATE/DELETE`), sigillatura S3 WORM 10y, HITL vincolante su `visits`/`change_proposals`/`stati_dentali` (no bulk-approve cieco) e vincolo DB bloccante `punti_incerti = 0` | `R-04`, `R-05`, `R-06`, `C-01`, `P-14`*(10y)* | `E-01`, `E-05` | 10 – 14 | 7 – 9,5 | **Sì** |
| **E-18** | `WS4` | Suite sintetica `eval_draft.py` in CI: dataset sintetico odontoiatrico certificato (FDI, 28 tool, adversarial guardrail `R-02`), divieto assoluto dati reali (`P-15`), regressione automatica prompt/modelli | `R-10`, `P-15`, `R-02` | `E-15`, `E-16` | 5 – 7 | 3 – 4,5 | **Sì** |
| **E-21** | `WS5` | Fatturazione sanitaria B2C extra-SDI (`amm_fatture`, `amm_righe_fattura`, `amm_note_credito`, sezionali per studio, esenzione IVA Art. 10 n. 18, acconti/saldi/NC, bollo 2,00 € > 77,47 € fisico e virtuale Art. 15, PDF in `amm_stampa.py`), tracciabilità `SI`/`NO` + pagamento misto + opposizione paziente su `amm_pagamenti` + avviso esonero POS–RT (`F-11` v1) | `F-01`, `F-03`, `F-05`, `F-11`*(v1)* | `E-01` | 14 – 18 | 9 – 12 | **Sì** |
| **E-22** | `WS5` | Export contabile commercialista (prima nota incassi, registro fatture/NC, riepilogo bolli fisici/virtuali, CSV/XML su `amm_registro`/`amm_riepilogo.py`) + wizard onboarding adesione Conservazione gratuita AdE 15 anni | `F-08`, `F-07`*(AdE)* | `E-21` | 5 – 7 | 3,5 – 4,5 | **Sì** |
| **E-23** | `WS5` | Consensi granulari `den_consensi` v2 (consenso L. 219/2017 + informativa preventiva IA `R-08` + Scribe/minori + WhatsApp/recall `P-12`), flusso base stampa PDF/A + firma autografa + upload scansione cifrata + guardrail blocco dati clinici in chiaro su email/messaggi (`P-13`) | `R-08`, `P-12`, `P-13`, `C-03`*(base)* | `E-01`, `E-06` | 8 – 11 | 5 – 7 | **Sì** |
| **E-24** | `WS5` | Tracciabilità dispositivi su misura (MDR All. XIII) e impianti (UDI/lotto su `pc_cure` + Dichiarazione conformità + stampa Tessera Impianto Art. 18 + routing S3 WORM **15 anni**) + Radioprotezione (`C-06`: form dose/DAP/DLP in cartella + parser DICOM server-side su allegati caricati) | `C-05`, `C-06`*(reg.)* | `E-01`, `E-05`, `E-06` | 9 – 12 | 6 – 8 | **Sì** |
| **E-27** | `WS6` | Connettore Fiscale Unico v1 (`FiscalGatewayPort`: `SdiPort` + `StsPort` su **A-Cube REST API**): XML FatturaPA B2B/fondi/assicurazioni (`<DatiBollo>`), invio spese STS 730 (periodico/on-demand/annuale), credenziali TS cifrate in `TenantSecretsService` + alert pwd 90 gg, coda ACID `q_fiscal_sts_sdi`, ricevute/esiti + alert scarti finestra 5 gg | `F-02`, `F-03`*(XML)*, `F-04`, `F-06`, `F-07` | `E-03`, `E-07`, `E-21` | 14 – 19 | 10 – 14 | **Sì** |
| **E-28** | `WS6` | Upgrade Gmail & Google Calendar multi-tenant v1 (`gmail.send` + `calendar.events` Sensitive — zero CASA in pilota; token su `TenantSecretsService`, sync bidirezionale `events.watch`/`syncToken` su `q_messaging_sync`, export eventi minimizzato senza dati clinici `P-13`) + IMAP/SMTP base | `T-10`*(M1)*, `T-11`*(base)*, `P-05`, `P-13` | `E-01`, `E-03`, `E-07` | 9 – 12 | 6,5 – 8,5 | **Sì** |
| **E-32** | `WS7` | **Core Pipeline `den_importazioni` v2** (Presigned PUT ZIP fino 5 GB, ClamAV, `q_heavy_batch`, dedup CF, Dry-Run Preview, commit idempotente, rollback 14 gg, flag `legacy_imported`, `locked_legacy` fatture, tag `legacy_implant_doc` WORM 15y) + **Adapter 0 Generico CSV/XLSX/ICS/PDF + Mapping Wizard** (Livello 1 Self-Service < 30 min) | `T-15`, `T-16` | `E-01`, `E-03`, `E-05`, `E-21` | 18 – 25 | 11,5 – 16 | **Sì** |
| **E-35** | `WS8` | **Pacchetto Legale/Assicurativo Pilota & Pratiche Esterne Giorno 1:** coordinamento validazioni `⚖️` (MDR, Art. 4 Statuto, STS), Destinazione d'uso (`R-01`), Contratto SaaS (`R-11`), DPA Art. 28 (`P-01`), Kit privacy/DPIA/lavoratori Art. 11 (`P-18`), Kit AI Act Art. 4 (`R-09`), Runbook IR ≤ 24h (`P-16`), attivazione RC Prodotto (`R-13`), check `R-12`, avvio pratiche Google Sensitive / MS MCPP / Meta Tech Provider / OpenAI Sales UE | `R-01`, `R-09`, `R-11`, `R-12`, `R-13`, `P-01`, `P-16`*(IR)*, `P-18` | — | 8 – 12 | 8 – 12 | **Sì** |
| | | **SUBTOTALE M1 (22 Epic — tutti bloccanti per 10 studi sostitutivi)** | | | **211 – 283** *(mid 247)* | **145,5 – 197** *(mid 171)* | **22/22 Sì** |

---

## 2. Milestone M2 — Lancio Commerciale Scalabile (50 → 200 studi)

**Obiettivo di uscita (Gate M2):** piattaforma auditata da terzi (Penetration Test chiuso, DPO nominato, Google CASA AL1 ottenuto, Meta Tech Provider + Coexistence attivo), con connettori completi (Gmail lettura, PEC, Microsoft 365, WhatsApp Cloud API), importatore AlfaDocs nativo, Data Act self-service e DR automatizzato.

| ID | Workstream | Epic / Task Operativo | Requisiti Coperti | Dipendenze | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Bloccante |
|---|---|---|---|---|---:|---:|:---:|
| **E-08** | `WS2` | DR cross-region FR + CronJob mensile automatico di restore test (`P-16`) + PWA read-only minimizzata agenda del giorno + buffer audio client 30 min (`T-08`) | `P-16`, `T-08` | `E-05`, `E-06` | 8 – 11 | 6 – 8 | **Sì** |
| **E-13** | `WS3` | Self-service UI Export EU Data Act (`P-17`) + job automatico retention/purge chat 12–24m e messaggi 24m (`P-14`) + anomaly detection audit log ogni 15 min & dashboard titolare (`P-08`) | `P-08`, `P-14`, `P-17` | `E-11`, `E-12` | 7 – 9 | 5 – 6,5 | **Sì** |
| **E-14** | `WS3` | Pseudonimizzazione PII pre-LLM (tokenizzazione deterministica per turno di CF/nome/contatti prima dell'invio ai provider AI UE e de-tokenizzazione in risposta) | `P-20`*(codice)* | `E-15` | 7 – 10 | 5 – 7 | No *(SHOULD)* |
| **E-19** | `WS4` | Router LLM Ibrido UE (Opzione B1: routing complessità 40% frontier / 60% fast + prompt caching 75%/40% + fallback multi-provider UE + calcolo costo reale per modello in `toof_turni`) | `T-02` | `E-15`, `E-18` | 7 – 10 | 5 – 7 | No *(OPEX)* |
| **E-25** | `WS5` | Add-on **Firma FEA OTP via browser** (Openapi.com `eSignature` + Conservazione AgID `C-04` + contabilizzazione pass-through) + **Export aggregato dosimetria CBCT regionale** (`C-06`, scadenza 31/12/2027) | `C-03`*(FEA)*, `C-04`, `C-06`*(CBCT)* | `E-23`, `E-24`, `E-03` | 10 – 14 | 7 – 10 | No *(CBCT entro 12/27)* |
| **E-29** | `WS6` | Completamento Posta & Calendari: riattivazione `gmail.readonly` post-CASA AL1, **PEC completa** (IMAP 993/SMTP 465 + parser `daticert.xml`/`postacert.eml`/`smime.p7s` + ricevute S3 WORM) e **Microsoft 365 Mail & Calendar** (MS Graph OAuth + Subscriptions 4.230 min + `deltaLink`) | `T-10`*(M2)*, `T-11`*(PEC)*, `T-12` | `E-28`, `E-36` | 12 – 16 | 8,5 – 11,5 | **Sì** |
| **E-30** | `WS6` | Connettore **WhatsApp Business Cloud API Diretto** (Meta Tech Provider + Embedded Signup v4/v5 + Coexistence + webhook HMAC `<200ms` su `q_messaging_sync` + enforcement template bloccati `P-13` + SMS fallback opzionale Brevo UE) | `T-13`, `P-13` | `E-03`, `E-07`, `E-23`, `E-35` | 11 – 15 | 8 – 11 | **Sì** |
| **E-33** | `WS7` | **Adapter 1 — AlfaDocs** (preset CSV fatture/prestazioni/listino/pazienti + GCal/API + parser dump EU Data Act + playbook PEC precompilata) | `T-17` | `E-32` | 5 – 8 | 3,5 – 5,5 | **Sì** |
| **E-36** | `WS8` | **Audit & Governance Commerciale:** supporto **Penetration Test terzo** + remediation vulnerabilità (`P-20` MUST), chiusura **Google CASA AL1** (TAC Security/Secusy), nomina **DPO (RPD)** + comunicazione Garante (`P-19` MUST), redazione **Non-MDSW Technical Justification File** (`R-15`), attivazione Business Support HDS OVHcloud e chiusura validazioni `⚖️` commerciali | `P-19`, `P-20`*(Pentest)*, `R-15`, `T-10`*(CASA)* | `E-05`, `E-09`, `E-10`, `E-11`, `E-35` | 10 – 15 | 9 – 13 | **Sì** |
| | | **SUBTOTALE M2 (9 Epic — 6 bloccanti + 3 abilitanti/OPEX)** | | | **77 – 108** *(mid 92,5)* | **57 – 79,5** *(mid 68)* | **6/9 Sì** *(40–55,5 gg AI)* |

---

## 3. Milestone M3 — Scala & Monopolio (200 → 20.000 studi, attivata da trigger)

**Obiettivo di uscita (Gate M3):** ottimizzazione COGS unitari e scalabilità orizzontale zero-riscritture attivati solo al raggiungimento dei trigger di scala certificati (`~250`, `~400`, `~660`, `~1.500–2.000`, `≥5.000` studi).

| ID | Workstream | Epic / Task Operativo | Trigger di Attivazione | Requisiti Coperti | Dipendenze | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Bloccante |
|---|---|---|---|---|---|---:|---:|:---:|
| **E-31** | `WS6` | Switch `StsPort` a **Web Service SOAP Sistema TS diretto** (`SanitelCF.cer`, cifratura CF, accreditamento MEF/Sogei, €0/doc) + switch FEA OTP a contratto wholesale **Namirial / Aruba** | **~250 studi** (STS) · **≥200 studi** (FEA) | `T-14`, `F-04`, `C-03`/`C-04` | `E-27`, `E-25` | 18 – 25 | 14 – 19 | No *(OPEX −€20k/a a 1k)* |
| **E-04** | `WS1` | Scala intermedia & **Cell-Based Sharding**: Managed Valkey HA + Read Replica PG (`~400 studi`), sharding orizzontale `cell-eu-02..10` + `studio_registry` HA (`~1.500–2.000 studi`), opzione migrazione celle DB a **CloudNativePG su OVH HDS** (`≥5.000 studi`) | **~400** → **~1.500** → **≥5.000 studi** | `T-09` | `E-01`, `E-05` | 20 – 30 | 15 – 23 | **Sì** *(sopra trigger)* |
| **E-20** | `WS4` | Container **STT Self-Hosted `faster-whisper`** su Node Pool GPU HDS MKS (Opzione B2, switch via `STT_PROVIDER`, autoscaling diurno + failover API UE) | **~660 studi** Mix IT *(~365 Medio)* | `T-03` | `E-05`, `E-16`, `E-18` | 10 – 14 | 7,5 – 10,5 | No *(OPEX −€45k/a a 2k)* |
| **E-34** | `WS7` | **Adapter 2–5 Big On-Premise On-Demand:** `XDENT` (8–12 gg), `OrisDent` (8–12 gg), `Windent` (8–12 gg), `UNO` (7–10 gg) — sviluppati just-in-time sul dump reale del primo studio pilota di ciascun gestionale | **On-demand** *(1° cliente di ciascun SW)* | `T-18` | `E-32` + dump reale | 31 – 46 | 21 – 31 | No *(on-demand)* |
| | | **SUBTOTALE M3 (4 Epic scalari)** | | | | **79 – 115** *(mid 97)* | **57,5 – 83,5** *(mid 70,5)* | **1/4 Sì** |

---

## 4. Moduli v2 / Post-Lancio (Non bloccanti per studi privati non autorizzati)

| ID | Workstream | Epic / Task Operativo | Requisiti Coperti | Dipendenze | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Bloccante |
|---|---|---|---|---|---:|---:|:---:|
| **E-26** | `WS5` | **Moduli Gestionale Avanzati v2** (scomponibili in rilasci indipendenti): Ciclo passivo SDI (`F-09`, ~5–7 gg), Compensi collaboratori & ritenuta 20% (`F-10`, ~8–10 gg), Link pagamento / POS (`F-11` v2, ~4–6 gg), FEQ remota medico + TSA cartella (`C-02`, ~8–10 gg), Ricetta bianca elettronica NRBE (`C-07`, ~8–12 gg), Alimentazione **FSE 2.0 via middleware HL7 CDA R2** (`C-08`, ~12–20 gg — *prioritario se si aprono studi privati autorizzati*) | `F-09`, `F-10`, `F-11`*(v2)*, `C-02`, `C-07`, `C-08` | `E-21`, `E-27`, `E-17` | 45 – 65 | 33 – 48 | No *(C-08 Sì per studi autorizzati)* |
| | | **SUBTOTALE v2 (1 Mega-Epic / 6 moduli indipendenti)** | | | **45 – 65** *(mid 55)* | **33 – 48** *(mid 40,5)* | **0/1 Sì** |

---

## 5. Riepilogo Generale Effort (Tutti i 36 Epic)

| Milestone / Perimetro | # Epic | Effort Classico (gg-p) | Punto Medio Classico | Effort AI-Assisted (gg-p) | Punto Medio AI-Assisted | Compressione Media AI |
|---|---:|---:|---:|---:|---:|---:|
| **M1 — Pilota Controllato (10 studi)** | 22 | 211 – 283 | 247,0 | 145,5 – 197,0 | 171,3 | −30,7% |
| **M2 — Lancio Commerciale (50–200 studi)** | 9 | 77 – 108 | 92,5 | 57,0 – 79,5 | 68,3 | −26,2% |
| **Subtotale M0 → M2 (Go-to-Market Commerciale)** | **31** | **288 – 391** | **339,5** | **202,5 – 276,5** | **239,5** | **−29,5%** |
| **M3 — Scala & Monopolio (200–20.000 studi)** | 4 | 79 – 115 | 97,0 | 57,5 – 83,5 | 70,5 | −27,3% |
| **Subtotale M0 → M3 (Core + Scala)** | **35** | **367 – 506** | **436,5** | **260,0 – 360,0** | **310,0** | **−29,0%** |
| **v2 — Moduli Avanzati Post-Lancio** | 1 | 45 – 65 | 55,0 | 33,0 – 48,0 | 40,5 | −26,4% |
| **TOTALE COMPLESSIVO (M1 + M2 + M3 + v2)** | **36** | **412 – 571** | **491,5** | **293,0 – 408,0** | **350,5** | **−28,7%** |

### Riepilogo per Workstream

| Workstream | # Epic | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Distribuzione Milestone |
|---|---:|---:|---:|---|
| **WS1 — Multi-Tenancy, DB Hardening & Code** | 4 | 55 – 76 | 38,0 – 53,5 | M1 (`E-01..03`) · M3 (`E-04`) |
| **WS2 — Cloud UE, Stop Vercel, WORM & KMS** | 4 | 38 – 50 | 28,5 – 37,0 | M1 (`E-05..07`) · M2 (`E-08`) |
| **WS3 — Sicurezza App (MFA/RBAC/Audit/Data Act)** | 6 | 43 – 57 | 29,0 – 39,0 | M1 (`E-09..12`) · M2 (`E-13..14`) |
| **WS4 — AI Compliance & Router UE** | 6 | 49 – 68 | 34,0 – 47,5 | M1 (`E-15..18`) · M2 (`E-19`) · M3 (`E-20`) |
| **WS5 — Gestionale Minimo Fiscale & Clinico** | 6 | 91 – 127 | 63,5 – 89,5 | M1 (`E-21..24`) · M2 (`E-25`) · v2 (`E-26`) |
| **WS6 — Connettori Esterni (`05b`)** | 5 | 64 – 87 | 47,0 – 64,0 | M1 (`E-27..28`) · M2 (`E-29..30`) · M3 (`E-31`) |
| **WS7 — Pipeline Importatori (`05c`)** | 3 | 54 – 79 | 36,0 – 52,5 | M1 (`E-32`) · M2 (`E-33`) · M3 (`E-34`) |
| **WS8 — Compliance Legale, Pratiche & Audit** | 2 | 18 – 27 | 17,0 – 25,0 | M1 (`E-35`) · M2 (`E-36`) |
| **TOTALE** | **36** | **412 – 571** | **293,0 – 408,0** | — |
