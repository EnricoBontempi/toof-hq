# 06 — Gap Analysis Tecnica, Backlog & Roadmap Esecutiva (`REPORT.md`)

**Versione:** v1 · **Data:** 2026-12-01 · **Ruolo:** Staff Engineering Manager & Technical Program Manager  
**Basi:** `00-codebase-snapshot.md` (2026-11-29), `PLAN.md` v2, `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`–`D-008`), `SINTESI.md` filoni `01`–`05c`

> **Perimetro e disciplina oggettiva:** questa analisi si concentra al 100% sui **gap strutturali, normativi, di sicurezza, architetturali e di integrazione** rispetto al prototipo reale (~75.000 righe app + ~38.000 test, ~70 tabelle single-tenant). Non include micro-ritocchi estetici UI o tuning sandbox demo in corso, né fa assunzioni su budget/capitale del fondatore o pricing (di competenza esclusiva del filone `07`).

---

## 1. Cruscotto Sintetico dei Gap & Metodologia di Stima

### 1.1 Fotografia Oggettiva del Codebase Reale vs Requisiti (`01`–`05c`)

L'audit 1:1 copre **73 voci totali**: **55 requisiti normativi** emersi dai filoni `01–03` (`16 R`, `20 P`, `11 F`, `8 C`) più **18 deliverable tecnici** vincolanti dai filoni `04–05c` (`T-01`–`T-18`).

| Famiglia | Totale | **OK** | **Parziale** | **Presente ma non conforme** | **Assente** | Nota di sintesi sul prototipo attuale |
|---|---:|---:|---:|---:|---:|---|
| **01 — Legale / MDR / AI Act (`R-01..16`)** | 16 | 1 | 5 | 1 | 9 | Solo `den_ass_*` (`R-12`) conforme; mancano versioning immutabile `R-05`, guardrail prompt `R-02`, Art. 50, contratti e RC Prodotto. |
| **02 — GDPR Sanitario & Sicurezza (`P-01..20`)** | 20 | 0 | 8 | 4 | 8 | Blocchi critici: single-tenant senza RLS, proxy Vercel USA, AI US senza ZDR, RBAC 2 ruoli, no MFA, leak email `muse.py:546`, no WORM/Data Act. |
| **03 — Fisco (`F-01..11`)** | 11 | 0 | 3 | 0 | 8 | Presenti solo preventivi/pagamenti/rimborsi (`amm_*`); assenti fatture B2C, bollo, SDI, Sistema TS, conservazione AgID, export commercialista. |
| **03 — Obblighi Clinici (`C-01..08`)** | 8 | 0 | 2 | 0 | 6 | `visits` e `den_consensi` parziali; assenti WORM 10y, impianti/UDI 15y, radioprotezione, FEA OTP, FSE 2.0/NRBE (v2). |
| **Subtotale Requisiti Normativi (`01–03`)** | **55** | **1 (1,8%)** | **18 (32,7%)** | **5 (9,1%)** | **31 (56,4%)** | **Solo 1 requisito su 55 è pronto; 23 vanno rifattorizzati e 31 costruiti da zero.** |
| **04–05c — Deliverable Tecnici (`T-01..18`)** | **18** | **0 (0%)** | **3 (16,7%)** | **3 (16,7%)** | **12 (66,7%)** | Da sostituire Vercel/Render/Supabase, `BackgroundTasks`, `wa.me` manuale; da costruire Procrastinate, Cloud UE, connettori e importatori. |
| **TOTALE MATRICE 1:1** | **73** | **1 (1,4%)** | **21 (28,8%)** | **8 (11,0%)** | **43 (58,9%)** | **Il prototipo è una base funzionale solida (75k righe + 38k test), ma non è deployabile su dati pazienti reali senza chiusura di M1.** |

### 1.2 Metodologia di Stima: Effort Classico vs Workflow AI-Assisted

Per fornire stime oneste e difendibili al filone `07`, ogni epic è stimato in **giorni-persona (gg-p)** su due colonne:
1. **Stima Classica (ingegneria senior standard):** comprende design tecnico, codice backend/frontend, migrazioni DB, test unitari/integrazione, code review e messa in staging.
2. **Stima Compressa AI-Assisted:** team Senior con workflow AI-assisted strutturato (es. Claude Code / Cursor / test generation su codebase già ben coperto da ~38k righe di test). **Regola di realismo anti-hype:** l'AI comprime drasticamente il codice ripetitivo, ma **non comprime** test di integrazione su sandbox esterne, audit di sicurezza o lead time burocratici.

| Categoria di Lavoro | Compressione AI Applicata | Moltiplicatore | Perché |
|---|---:|---:|---|
| Boilerplate, CRUD, migrazioni meccaniche, parser CSV/XLSX, wizard UI, refactor test | **−40% / −45%** | `0,55–0,60×` | L'AI genera migrazioni, Pydantic/TS schema, test ripetitivi e adapter a velocità 2×. |
| Logica critica sicurezza/stato (RLS+PgBouncer, KMS, HITL/WORM, RBAC, fiscale) | **−25% / −35%** | `0,65–0,75×` | L'AI accelera lo scaffolding, ma design review, edge-case normativi e verifica security restano umani. |
| IaC Cloud UE, K8s/Helm, CI/CD, integrazione sandbox esterne (A-Cube, Meta, Google, MEF SOAP) | **−20% / −30%** | `0,70–0,80×` | Tempi dominati da debugging rete/IAM, quirk delle sandbox esterne e test end-to-end. |
| Validazioni `⚖️`, contratti/DPA, Pentest, Google CASA, Meta Tech Provider, DPO, RC Prodotto | **0%** | `1,00×` | **Completamente incomprimibile dall'AI** (sia lato coordinamento interno sia lato calendario terzi). |

---

## 2. Matrice Completa di Copertura Requisiti (Gap Analysis 1:1)

*(Nota contabile: gli effort sono assegnati a livello di **Epic** in `BACKLOG.md` per evitare doppi conteggi quando più requisiti condividono lo stesso componente architetturale; nella colonna Effort viene indicata la quota/riferimento dell'Epic che chiude il requisito.)*

### 2.1 Filone 01 — Vincoli Legali, MDR, AI Act e Responsabilità (`R-01` – `R-16`)

| ID | Requisito (sintesi) | Stato Attuale nel Codice | File / Tabelle / Moduli Reali Impattati | Epic | Milestone | Effort Ref. (Classico / AI) |
|---|---|---|---|---|---|---|
| **R-01** | Destinazione d'uso Extra-MDR coerente tra contratto, UI e marketing `⚖️` | **Assente** | `frontend/src/` (copy/disclaimer), doc legale | `E-35` | **M1** | Parte di `E-35` (8–12 / 8–12 gg) |
| **R-02** | Guardrail prompt/codice: zero inferenze cliniche, diagnosi, alert o piani cura AI `⚖️` | **Presente ma non conforme** | `services/llm.py` (`DRAFT/TOOF/CHAT/RIASSUNTO/SUMMARY_SYSTEM_PROMPT`), `services/persona.py`, `services/den_richieste.py`, `proponi_sezione`, `pc_proposte_visita` | `E-16`, `E-18` | **M1** | Parte di `E-16` (8–11 / 5–7 gg) + `E-18` |
| **R-03** | `LLM_VISION_ENABLED=false` su immagini cliniche/RX; blocco tecnico hard `⚖️` | **Parziale** | `config.py` (`llm_vision_enabled` default `false`, ma manca blocco hard in prod + filtro MIME su `documents`/`chat_attachments`) | `E-15` | **M1** | Parte di `E-15` (~1,5 / 1 gg dentro 9–12 / 6,5–9 gg) |
| **R-04** | HITL vincolante su `visits.sezioni`, `change_proposals`, `stati_dentali`; no bulk-approve cieco `⚖️` | **Parziale** | `visits` (`stato`, `approvata_il/da`), `change_proposals`, `stati_dentali`, `toof_azioni` | `E-17` | **M1** | Parte di `E-17` (10–14 / 7–9,5 gg) |
| **R-05** | Versioning immutabile 4 stadi (trascrizione → bozza IA + metadati → edit → approvata) | **Assente** | Nuova tabella append-only `clinical_record_versions` (collega `transcriptions`, `visits`, `toof_turni`) + S3 WORM | `E-17` | **M1** | Core di `E-17` (10–14 / 7–9,5 gg) |
| **R-06** | Evidenziazione obbligatoria e risoluzione esplicita `punti_incerti` pre-approvazione | **Parziale** | `visits.punti_incerti`, router approvazione visita, UI editor cartella | `E-17` | **M1** | Parte di `E-17` (~2 / 1,5 gg) |
| **R-07** | Trasparenza AI Act Art. 50: badge IA su bozze/riassunti/proposte + informativa AI `⚖️` | **Assente** | `frontend/src/` (visite, chat, `muse_chats.riassunto`, `change_proposals`, `den_messaggi`) | `E-16` | **M1** | Parte di `E-16` (~2 / 1,2 gg) |
| **R-08** | Flusso nativo informativa preventiva IA paziente + registrazione in `den_consensi` | **Parziale** | `den_consensi`, `RecordBar.tsx`, `routers/recordings.py` | `E-23` | **M1** | Parte di `E-23` (8–11 / 5–7 gg) |
| **R-09** | Alfabetizzazione IA interna (Toof) e kit istruzioni/limiti per studi (Art. 4) | **Assente** | Documentazione onboarding & formazione interna | `E-35` | **M1** | Parte di `E-35` (processo) |
| **R-10** | Eval periodico qualità modelli/prompt (`eval_draft.py`) + patch management < 72h | **Parziale** | `backend/scripts/eval_draft.py`, `.github/workflows/ci.yml` (aggiunta Trivy/Renovate) | `E-18`, `E-07` | **M1** | `E-18` (5–7 / 3–4,5 gg) + `E-07` |
| **R-11** | Contratto SaaS B2B con ripartizione responsabilità, divieto off-label, manleva `⚖️` | **Assente** | Pratica legale esterna | `E-35` | **M1** | Parte di `E-35` (esterno `⚖️`) |
| **R-12** | Moduli `den_ass_*` solo amministrativi (zero scoring/pricing assicurativo) | **OK** | `den_ass_fondi`, `den_ass_voci`, `den_ass_coperture`, `den_ass_abbinamenti`, `den_ass_pratiche`, `den_ass_righe_pratica` | `E-35` | **M1** | 0 gg codice (solo check governance) |
| **R-13** | Polizza assicurativa RC Prodotto / Tech E&O attiva (D.Lgs. 211/2026 dal 9/12/2026) `⚖️` | **Assente** | Pratica broker assicurativo | `E-35` | **M1** | Parte di `E-35` (pratica esterna) |
| **R-14** | Isolamento modulare + feature flag per studio del modulo AI Scribe (`ScribePort`) | **Assente** | Nuovo package `modules/scribe/`, refactor `routers/recordings.py`, `toof_impostazioni` multi-tenant | `E-16` | **M1** | Parte di `E-16` (~3,5 / 2,2 gg) |
| **R-15** | Non-MDSW Technical Justification File interno (5 Decision Steps MDCG 2019-11 rev.1) | **Assente** | Documentazione tecnica-regolatoria interna | `E-36` | **M2** | Parte di `E-36` (~2 gg interni) |
| **R-16** | Banner persistente in UI su ruolo redazionale IA e obbligo verifica clinica | **Assente** | `frontend/src/` (layout cartella clinica, Scribe, pannello agente) | `E-16` | **M1** | Parte di `E-16` (~1 / 0,5 gg) |

### 2.2 Filone 02 — GDPR Sanitario, Sicurezza e Diritto del Lavoro (`P-01` – `P-20`)

| ID | Requisito (sintesi) | Stato Attuale nel Codice | File / Tabelle / Moduli Reali Impattati | Epic | Milestone | Effort Ref. (Classico / AI) |
|---|---|---|---|---|---|---|
| **P-01** | DPA Art. 28 + registro sub-responsabili (preavviso ≥ 30 gg) + divieto training `⚖️` | **Assente** | Pratica legale + pagina pubblica sub-responsabili | `E-35` | **M1** | Parte di `E-35` (esterno `⚖️`) |
| **P-02** | Residenza 100% UE (DB, storage, backup, AI); rimuovere proxy dati Art. 9 via Vercel | **Presente ma non conforme** | `frontend/next.config.ts` (`rewrites()`), `.github/workflows/vercel.yml:75,87`, `render.yaml`, Supabase | `E-05`, `E-06` | **M1** | `E-05` (14–18 / 11–14) + `E-06` (7–9 / 5–6,5) |
| **P-03** | ZDR contrattuale sui provider AI UE prima di dati reali (Mistral / Bedrock / OpenAI UE) | **Presente ma non conforme** | `config.py` (`LLM_PROVIDER`, `STT_PROVIDER`), `services/llm.py`, `services/toof_agente.py` | `E-15` | **M1** | `E-15` (9–12 / 6,5–9 gg) |
| **P-04** | Isolamento multi-tenant forte (`studio_id` + `FORCE RLS` + storage prefissato + CI anti-leak) | **Assente** | Tutti i `models*.py` (~70 tabelle), 48 migrazioni Alembic, 33 `routers/`, `storage.py`, 196 file test | `E-01`, `E-02`, `E-06` | **M1** | `E-01` (22–28 / 14–18) + `E-02` (5–7 / 3,5–5) |
| **P-05** | Cifratura TLS 1.3, AES-256 a riposo, KMS UE (`TenantSecretsService` DEK per studio) | **Parziale** | `email_accounts.token_cifrato`, `google_calendar_accounts` (Fernet statico `TOKEN_ENCRYPTION_KEY`) → OKMS/KMS UE | `E-05`, `E-07` | **M1** | `E-07` (9–12 / 6,5–8,5 gg) |
| **P-06** | MFA obbligatoria (TOTP/WebAuthn) per utenti studio e admin Toof + session timeout 20m | **Parziale** | `users`, `sessions`, `invitations`, router auth, UI login/onboarding sicurezza | `E-09` | **M1** | `E-09` (7–9 / 4,5–6 gg) |
| **P-07** | RBAC granulare 4 ruoli (`TITOLARE_DS`, `CLINICO`, `ASO`, `SEGRETERIA`) | **Presente ma non conforme** | `users` (solo `admin`/`membro`), 33 `routers/`, 28 tool (`toof_strumenti.py`/`toof_scritture.py`), UI | `E-10` | **M1** | `E-10` (8–11 / 5–7 gg) |
| **P-08** | Audit log WORM di ogni accesso/lettura cartella ≥ 24 mesi + alert anomalie | **Parziale** | `audit_log` → `audit_events` partizionata + flusher asincrono `VIEW` + S3 WORM 30m + anomaly job | `E-11`, `E-13` | **M1** / **M2** | `E-11` (8–10 / 5,5–7) + `E-13` (M2) |
| **P-09** | Zero dati sanitari/PII nei log applicativi; fix `services/muse.py:546` | **Presente ma non conforme** | `services/muse.py:546` (logga 2 email in chiaro!), `logging_config.py` (aggiungere PII scrubber) | `E-11`, `E-07` | **M1** | Parte di `E-11` (~1,5 / 1 gg) |
| **P-10** | `KEEP_AUDIO=false` bloccato in prod; auto-purge audio falliti ≤ 24h | **Parziale** | `config.py`, `routers/recordings.py`, `storage.py` → S3 Bucket 1 lifecycle 24h + job cleanup | `E-05`, `E-06`, `E-03` | **M1** | Distribuito su `E-05`/`E-06`/`E-03` |
| **P-11** | Guardrail Scribe anti-controllo (Art. 4 L. 300/70): start manuale, badge "REC", no KPI, modo dettatura `⚖️` | **Parziale** | `RecordBar.tsx`, `toof_impostazioni` (`ai_scribe_mode`), `toof_turni` (rimozione KPI individuali) | `E-16` | **M1** | Parte di `E-16` (~2 / 1,2 gg) |
| **P-12** | Consensi granulari in `den_consensi` (IA `R-08`, Scribe/minori, WhatsApp, recall) `⚖️` | **Parziale** | `den_consensi`, `den_messaggi`, `routers/recordings.py`, UI scheda paziente | `E-23` | **M1** | Core di `E-23` (8–11 / 5–7 gg) |
| **P-13** | Blocco dati sanitari in chiaro su WhatsApp/email; allegati clinici solo cifrati | **Assente** | `services/den_canale.py`, `den_messaggi`, `services/gmail.py`, `calendar_events` sync | `E-23`, `E-28`, `E-30` | **M1** / **M2** | M1 guardrail (`E-23`/`E-28`) + M2 WA (`E-30`) |
| **P-14** | Retention automatica: 10y WORM cartella/`R-05` (+15y impianti); purge chat 12–24m, msg 24m | **Assente** | S3 Bucket 3 Object Lock `COMPLIANCE` (`E-05`), job purge Procrastinate (`muse_chats`, `toof_ricordi`, `den_messaggi`) | `E-05`, `E-17`, `E-13` | **M1** / **M2** | M1 WORM 10/15y + M2 purge schedulato (`E-13`) |
| **P-15** | `eval_draft.py` solo su dati sintetici o anonimizzati irreversibilmente (WP216) | **Parziale** | `backend/scripts/eval_draft.py`, `app/demo_dati`, `seed.py` | `E-18` | **M1** | `E-18` (5–7 / 3–4,5 gg) |
| **P-16** | IR breach ≤ 24h, backup cifrati UE + restore test mensile, patch mgmt (`R-10`) | **Parziale** | `deploy/prova_ripristino.py` → PITR + DR FR + CronJob restore test + Trivy/Renovate + runbook IR | `E-05`, `E-07`, `E-08`, `E-35` | **M1** / **M2** | M1 base + M2 DR/CronJob (`E-08`: 8–11 / 6–8) |
| **P-17** | Export integrale tenant gratuito EU Data Act (JSON/CSV/PDF) + clausole 30 gg (**12/01/2027**) | **Assente** | Nuovo servizio export su `q_heavy_batch` (ZIP + manifest SHA-256) + UI titolare + contratto | `E-12`, `E-13`, `E-35` | **M1** / **M2** | M1 core (`E-12`: 6–8 / 4–5,5) + M2 UI (`E-13`) |
| **P-18** | Kit documentale privacy + DPIA-template + informativa lavoratori Art. 11 L. 132/2025 `⚖️` | **Assente** | Pratica legale / documentale esterna | `E-35` | **M1** | Parte di `E-35` (esterno `⚖️`) |
| **P-19** | Nomina DPO (RPD) Toof con comunicazione Garante prima di M2 (≥ 50 studi) `⚖️` | **Assente** | Incarico DPO esterno | `E-36` | **M2** | Parte di `E-36` (esterno) |
| **P-20** | Pseudonimizzazione PII pre-LLM (SHOULD) + KMS per tenant (SHOULD) + **Pentest terzo (MUST pre-M2)** | **Assente** | Middleware pseudonimizzazione (`E-14`), OKMS DEK/tenant (`E-07`), Pentest terzo + remediation (`E-36`) | `E-07`, `E-14`, `E-36` | **M2** *(DEK M1)* | `E-14` (7–10 / 5–7) + `E-36` (10–15 / 9–13) |

### 2.3 Filone 03 — Fisco (`F-01` – `F-11`) e Obblighi Clinici (`C-01` – `C-08`)

| ID | Requisito (sintesi) | Stato Attuale nel Codice | File / Tabelle / Moduli Reali Impattati | Epic | Milestone | Effort Ref. (Classico / AI) |
|---|---|---|---|---|---|---|
| **F-01** | Fatturazione sanitaria B2C extra-SDI (PDF, sezionali, IVA Art. 10 n. 18, acconti, NC) | **Parziale** | `models_amm.py` (`amm_preventivi`, `amm_pagamenti`, `amm_rimborsi`, `amm_contatori_preventivi`), `amm_stampa.py` → nuove `amm_fatture`/`amm_note_credito` | `E-21` | **M1** | `E-21` (14–18 / 9–12 gg) |
| **F-02** | Fatturazione elettronica attiva SDI (XML FatturaPA) per B2B, fondi (`den_ass_*`), assicurazioni | **Assente** | `den_ass_pratiche` senza SDI → nuovo `FiscalGatewayPort` / `SdiPort` (A-Cube) | `E-27` | **M1** | Parte di `E-27` (14–19 / 10–14 gg) |
| **F-03** | Imposta di bollo 2,00 € (> 77,47 €): fisico, virtuale Art. 15 (B2C) e `<DatiBollo>` XML (SDI) | **Assente** | `amm_fatture`, `amm_stampa.py`, XML generator A-Cube | `E-21`, `E-27` | **M1** | Incluso in `E-21` + `E-27` |
| **F-04** | Invio telematico Sistema TS (tracciato 730, annuale 31/1 + invii periodici/on-demand) `⚖️` | **Assente** | `amm_pagamenti` privo di campi STS → `StsPort` (A-Cube in M1; WS SOAP diretto in M3 ≥ 250 studi) | `E-27`, `E-31` | **M1** / **M3** | M1 in `E-27`; M3 in `E-31` (18–25 / 14–19) |
| **F-05** | Tracciabilità pagamenti (`SI`/`NO` + regola misto) e Opposizione paziente in fattura/STS | **Parziale** | `amm_pagamenti`, `amm_fatture`, `amm_stampa.py` | `E-21` | **M1** | Incluso in `E-21` |
| **F-06** | Deleghe/credenziali STS cifrate, ricevute/esiti, alert scarti finestra 5 gg, scadenza pwd 90 gg | **Assente** | `TenantSecretsService`, coda ACID `q_fiscal_sts_sdi`, tabella esiti/ricevute STS, alert UI/email | `E-27`, `E-03` | **M1** | Core di `E-27` (14–19 / 10–14 gg) |
| **F-07** | Conservazione a norma AgID (10 anni) per fatture SDI (default AdE gratis 15y; opz. A-Cube) `⚖️` | **Assente** | Onboarding guida adesione AdE €0 (`E-22`) + hook API conservazione A-Cube (`E-27`) | `E-22`, `E-27` | **M1** | Incluso in `E-22` + `E-27` |
| **F-08** | Export contabile commercialista (prima nota, registro fatture/NC, riepilogo bolli CSV/XML) | **Parziale** | `amm_registro`, `services/amm_riepilogo.py` | `E-22` | **M1** | `E-22` (5–7 / 3,5–4,5 gg) |
| **F-09** | Ciclo passivo SDI (ricezione/visualizzazione fatture fornitori/laboratori/collaboratori) | **Assente** | Webhook/polling passivo A-Cube + UI ciclo passivo | `E-26` | **v2** | Parte di `E-26` (~5–7 / 4–5 gg) |
| **F-10** | Calcolo compensi collaboratori e prospetto dati ritenuta d'acconto 20% `⚖️` | **Assente** | `pc_cure`, `users` (manca motore percentuali su eseguito/incassato) | `E-26` | **v2** | Parte di `E-26` (~8–10 / 6–7,5 gg) |
| **F-11** | POS e collegamento POS–RT 2026 (esonerati studi a sola fattura; link pagamento v2) `⚖️` | **Assente** | M1: avviso esonero/vendita beni (`E-21`); v2: link pagamento/POS (`E-26`) | `E-21`, `E-26` | **M1** / **v2** | M1 (~0,5 gg); v2 (~4–6 gg) |
| **C-01** | Cartella clinica immodificabile per seduta (append-only, hash chain, WORM 10 anni) | **Parziale** | `visits` (`approvata_il/da` mutabile) → `clinical_record_versions` + S3 WORM 10y | `E-17` | **M1** | Condiviso con `R-04`/`R-05` in `E-17` |
| **C-02** | FEQ remota medico + Marca Temporale (TSA) + Conservazione AgID cartella `⚖️` | **Assente** | Integrazione API QTSP (Aruba/Namirial/InfoCert) | `E-26` | **v2** | Parte di `E-26` (~8–10 / 6–7,5 gg) |
| **C-03** | Consenso informato L. 219/2017 + IA (`R-08`) + Privacy (`P-12`): carta+upload M1 / FEA OTP M2 `⚖️` | **Parziale** | `den_consensi`, generazione PDF/A (`E-23`), add-on Openapi.com FEA OTP (`E-25`) | `E-23`, `E-25` | **M1** / **M2** | M1 (`E-23`: 8–11 / 5–7) + M2 (`E-25`) |
| **C-04** | Conservazione a norma AgID dei consensi nativi digitali FEA (bloccante se FEA attiva) | **Assente** | Integrazione TSA + Conservazione AgID (Openapi in M2; Namirial/Aruba ≥ 200 studi in M3) | `E-25`, `E-31` | **M2** / **M3** | Incluso in `E-25` (10–14 / 7–10 gg) |
| **C-05** | Dispositivi su misura (All. XIII MDR) e Impianti (UDI, lotto, Tessera Impianto, **WORM 15 anni**) | **Assente** | `pc_cure`, `documents` (`cura_id`), stampa Tessera Impianto, S3 Bucket 3 Object Lock 15y | `E-24` | **M1** | Parte di `E-24` (9–12 / 6–8 gg) |
| **C-06** | Radioprotezione: registro dose/DAP/DLP in cartella (form + DICOM parser) + export CBCT 2027 | **Assente** | `documents`, form cartella clinica + parser DICOM (`E-24`), export aggregato CBCT (`E-25`) | `E-24`, `E-25` | **M1** / **M2** | M1 in `E-24`; export CBCT in `E-25` (entro 12/2027) |
| **C-07** | Ricetta bianca elettronica dematerializzata (NRBE) via Web Service TS `⚖️` | **Assente** | Integrazione WS SAC/SAR Sistema TS | `E-26` | **v2** | Parte di `E-26` (~8–12 / 6–9 gg) |
| **C-08** | Alimentazione FSE 2.0 (HL7 CDA R2 entro 5 gg) per studi privati autorizzati `⚖️` | **Assente** | Integrazione middleware FSE 2.0 (es. Dedalus/LazioCrea/gateway) | `E-26` | **v2** | Parte di `E-26` (~12–20 / 9–15 gg) |

### 2.4 Deliverable Tecnici Filoni `04`, `05a`, `05b`, `05c` (`T-01` – `T-18`)

| ID | Deliverable Tecnico (da `04`–`05c`) | Stato Attuale nel Codice | File / Moduli Impattati | Epic | Milestone | Effort Ref. (Classico / AI) |
|---|---|---|---|---|---|---|
| **T-01** | Astrazione multi-provider AI UE (Mistral/Bedrock/OpenAI UE) + dismissione `muse.py` legacy | **Parziale** | `config.py`, `services/llm.py`, `services/toof_agente.py`, `services/muse.py` (1.539 righe) | `E-15` | **M1** | `E-15` (9–12 / 6,5–9 gg) |
| **T-02** | Router LLM Ibrido UE B1 (40% frontier / 60% fast + prompt cache 75%/40% + costi multi-modello) | **Assente** | `services/toof_agente.py`, `config.py` (prezzi fissi singolo modello), `toof_turni` | `E-19` | **M2** | `E-19` (7–10 / 5–7 gg) |
| **T-03** | Container STT Self-Hosted `faster-whisper` su Node Pool GPU HDS (B2, trigger **~660 studi**) | **Assente** | `STT_PROVIDER`, manifest K8s GPU HDS + autoscaling diurno | `E-20` | **M3** | `E-20` (10–14 / 7,5–10,5 gg) |
| **T-04** | IaC Cloud UE 3-AZ (OVHcloud MKS + Managed PG HA + PgBouncer + 3 Bucket S3 + OKMS + LB) | **Assente** | Nuova repo/cartella `infra/` (Terraform + Helm); sostituzione Render/Supabase | `E-05` | **M1** | `E-05` (14–18 / 11–14 gg) |
| **T-05** | Containerizzazione Next.js 16 `standalone` + stop `rewrites()` Vercel + stop URL hardcoded + Presigned S3 | **Presente ma non conforme** | `frontend/next.config.ts`, `.github/workflows/vercel.yml:75,87`, `render.yaml`, `storage.py` | `E-06` | **M1** | `E-06` (7–9 / 5–6,5 gg) |
| **T-06** | Motore code **Procrastinate su PostgreSQL** (4 code + Outbox ACID) + stop `BackgroundTasks`/boot Alembic | **Presente ma non conforme** | `routers/recordings.py`, `recupera_interrotte`, `deploy/render-avvio.sh`, nuovo `workers/` | `E-03`, `E-02` | **M1** | `E-03` (8–11 / 5,5–7,5) + `E-02` |
| **T-07** | Hardening DB: conversione singleton, FK composte `(studio_id, patient_id)`, `TenantRouter` `cell_id`, CI PgBouncer | **Assente** | `amm_intestazione`, `toof_impostazioni`, `email_accounts`, `google_calendar_accounts`, `models*.py`, CI | `E-01`, `E-02` | **M1** | Incluso in `E-01` + `E-02` |
| **T-08** | Osservabilità 100% UE senza PII (OVH LDP / Prometheus / Sentry EU) + PWA read-only agenda + buffer audio 30m | **Assente** | `logging_config.py`, `frontend/src/` (service worker PWA + IndexedDB audio buffer 30m) | `E-07`, `E-08` | **M1** / **M2** | M1 obs (`E-07`); M2 PWA (`E-08`) |
| **T-09** | Scala intermedia & Cell-Based Sharding (`~400` Valkey HA + Read Replica; `~1.500` Celle `02..10`; `≥5k` CNPG) | **Assente** | `infra/`, `TenantRouter`, `studio_registry` HA, caching Valkey | `E-04` | **M3** | `E-04` (20–30 / 15–23 gg) |
| **T-10** | Upgrade Gmail & Google Calendar multi-tenant (`send`+`calendar.events` M1; `readonly` post-CASA M2 + webhook `events.watch`) | **Parziale** | `services/gmail.py`, `services/google_calendar.py`, `email_accounts`, `google_calendar_accounts`, `calendar_events` | `E-28`, `E-29` | **M1** / **M2** | M1 (`E-28`) + M2 (`E-29`) |
| **T-11** | Connettore PEC & IMAP/SMTP nativo (IMAP 993 / SMTP 465, App Password OKMS, parser `daticert.xml`/`smime.p7s`, S3 WORM) | **Assente** | Nuovo `services/mail_imap_pec.py`, worker `q_messaging_sync`, S3 Bucket 2/3 | `E-28`, `E-29` | **M1** / **M2** | Base IMAP M1 (`E-28`); PEC completa M2 (`E-29`) |
| **T-12** | Connettore Microsoft 365 Mail & Calendar (MS Graph OAuth multi-tenant + Subscriptions 4.230 min + `deltaLink`) | **Assente** | Nuovo `services/ms_graph.py`, webhook `/api/v1/webhooks/microsoft` | `E-29` | **M2** | Parte di `E-29` (12–16 / 8,5–11,5 gg) |
| **T-13** | WhatsApp Business Cloud API diretto (Meta Tech Provider + Embedded Signup + Coexistence + webhook HMAC + SMS Brevo) | **Presente ma non conforme** | `services/den_canale.py` (oggi solo `wa.me`), `den_messaggi`, `den_risposte_messaggi`, `/api/v1/webhooks/meta` | `E-30` | **M2** | `E-30` (11–15 / 8–11 gg) |
| **T-14** | Switch `StsPort` a Web Service SOAP Sistema TS diretto (`SanitelCF.cer`, €0/doc, trigger **~250 studi**) | **Assente** | Nuovo `services/fiscal/sts_soap_adapter.py` | `E-31` | **M3** | `E-31` (18–25 / 14–19 gg, incl. Namirial) |
| **T-15** | Core Pipeline `den_importazioni` v2 (Presigned PUT ZIP 5GB, ClamAV, `q_heavy_batch`, dedup CF, Dry-Run, rollback 14g, `legacy_imported`/`locked_legacy`) | **Parziale** | `den_importazioni`, `den_import_righe`, nuovo `services/importers/`, `visits`/`amm_fatture`/`documents` | `E-32` | **M1** | Core di `E-32` (12–16 / 7,5–10,5 gg) |
| **T-16** | Adapter 0 Generico CSV/XLSX/ICS/PDF + Mapping Wizard (Livello 1 Self-Service < 30 min, 100% gestionali) | **Assente** | `services/importers/generic_adapter.py` + UI Wizard import | `E-32` | **M1** | Parte di `E-32` (6–9 / 4–5,5 gg) |
| **T-17** | Adapter 1 AlfaDocs (preset CSV fatture/prestazioni/listino/pazienti + GCal/API + Data Act dump) | **Assente** | `services/importers/alfadocs_adapter.py` + playbook PEC Data Act | `E-33` | **M2** | `E-33` (5–8 / 3,5–5,5 gg) |
| **T-18** | Adapter 2–5 Big On-Premise On-Demand (`XDENT`, `OrisDent`, `Windent`, `UNO` — just-in-time su dump reale) | **Assente** | `services/importers/{xdent,orisdent,windent,uno}_adapter.py` | `E-34` | **M3** *(on-demand)* | `E-34` (31–46 / 21–31 gg) |

---

## 3. Organizzazione in 8 Workstream & Ordine di Dipendenze

Il lavoro è strutturato in **8 Workstream ortogonali**, eseguibili in parallelo dopo la chiusura della dorsale fondazionale (`WS1` + `WS2` + `WS8` avvio Giorno 1):

```mermaid
flowchart LR
    WS8_1["WS8: Pratiche Esterne Giorno 1\n(Legale, DPA, RC, Google/MS/Meta)"] --> M1((Gate M1\n10 studi))
    WS1["WS1: Multi-Tenancy RLS\n+ Procrastinate (E-01..03)"] --> WS3["WS3: MFA, RBAC 4 ruoli,\nAudit WORM, Data Act (E-09..12)"]
    WS1 --> WS4["WS4: AI UE+ZDR, ScribePort,\nVersioning R-05 (E-15..18)"]
    WS1 --> WS5["WS5: Fatture B2C, Consensi,\nImpianti 15y, Dose (E-21..24)"]
    WS2["WS2: Cloud UE IaC, Stop Vercel,\nS3 WORM, OKMS (E-05..07)"] --> WS3
    WS2 --> WS4
    WS2 --> WS6["WS6: A-Cube SDI/STS,\nGmail/Cal M1 (E-27..28)"]
    WS5 --> WS6
    WS5 --> WS7["WS7: Import Core +\nGenerico L1 (E-32)"]
    WS3 --> M1
    WS4 --> M1
    WS6 --> M1
    WS7 --> M1
    M1 --> M2_WORK["M2: Pentest, DPO, CASA AL1,\nWA Cloud API, PEC/MS365, AlfaDocs"]
    M2_WORK --> M2((Gate M2\n50-200 studi))
    M2 --> M3_WORK["M3 Trigger: 250 STS SOAP ->\n400 Valkey -> 660 GPU STT -> 1.5k Celle"]
```

| Workstream | Perimetro Tecnico sul Codebase Reale | Effort M1 (Classico / AI) | Effort M2 (Classico / AI) | Effort M3 + v2 (Classico / AI) |
|---|---|---:|---:|---:|
| **WS1 — Multi-Tenancy, DB & Code** | `models*.py`, 48 migrazioni, `FORCE RLS`, PgBouncer CI, Procrastinate 4 code | 35–46 / 23–30,5 | — | 20–30 / 15–23 |
| **WS2 — Cloud UE, Storage WORM & KMS** | Terraform/Helm OVH Milano 3-AZ, Next.js standalone, 3 Bucket S3 WORM, OKMS | 30–39 / 22,5–29 | 8–11 / 6–8 | — |
| **WS3 — Sicurezza Applicativa & Data Act** | MFA TOTP/WebAuthn, RBAC 4 ruoli, `audit_events` WORM, fix `muse.py:546`, Data Act | 29–38 / 19–25,5 | 14–19 / 10–13,5 | — |
| **WS4 — AI Compliance & Router UE** | Mistral/Bedrock UE ZDR, stop `muse.py`, `modules/scribe/`, `clinical_record_versions`, `eval_draft.py` | 32–44 / 21,5–30 | 7–10 / 5–7 | 10–14 / 7,5–10,5 |
| **WS5 — Gestionale Fiscale & Clinico** | `amm_fatture`/NC/bollo/tracciabilità, export commercialista, `den_consensi`, impianti 15y, dosimetria | 36–48 / 23,5–31,5 | 10–14 / 7–10 | 45–65 / 33–48 *(v2)* |
| **WS6 — Connettori Esterni (`05b`)** | A-Cube SDI+STS+5gg, Gmail/Cal multi-tenant, PEC, MS 365, Meta WA Cloud API + Coexistence | 23–31 / 16,5–22,5 | 23–31 / 16,5–22,5 | 18–25 / 14–19 |
| **WS7 — Importatori Gestionali (`05c`)** | `den_importazioni` v2 browser-only + Adapter 0 Generico L1 + AlfaDocs + 4 Big on-demand | 18–25 / 11,5–16 | 5–8 / 3,5–5,5 | 31–46 / 21–31 |
| **WS8 — Legale, Pratiche Esterne & Audit** | Validazioni `⚖️`, DPA/DPIA, RC Prodotto, Google/MS/Meta, Pentest, CASA AL1, DPO | 8–12 / 8–12 | 10–15 / 9–13 | — |
| **TOTALE** | **36 Epic (`E-01` – `E-36`)** | **211–283 / 145,5–197** | **77–108 / 57–79,5** | **124–180 / 90,5–131,5** |

---

## 4. Roadmap a 3 Milestone, Percorso Critico & Lead Time Incomprimibili

### 4.1 M0 → M1: Pilota Controllato (10 studi reali, sostitutivo del gestionale)

- **Effort totale M1:** **211–283 gg-p classico** (mid `247`) · **145,5–197 gg-p AI-assisted** (mid `171`).
- **Durata calendario realistica:**
  - Con **team snello raccomandato (2,5 FTE: 1 Founder/Staff Full-Stack + 1 Senior Backend/DB/Fiscale + 0,5 DevOps Cloud UE part-time)** → capacità netta ~42–45 gg-p/mese → **4–5 mesi calendario (16–20 settimane AI-assisted)** · *6–7 mesi con stima classica*.
  - *Avvertenza sul founder solo (1,0–1,2 FTE effettivi):* ~7,5–9 mesi calendario, con forte rischio di collo di bottiglia su K8s/RLS/fiscale e ritardo nell'incasso pilota.
- **Nota tattica (opzione «M1-Alpha affiancato» per 1 singolo design partner):** se si vuole portare il **primo singolo studio design partner** su dati clinici reali **affiancando** temporaneamente il vecchio gestionale (che continua a emettere fatture/STS), si possono isolare i soli `WS1 + WS2 + WS3 + WS4 + WS8 + E-23` (**~95–125 gg AI**, cioè **~2,5–3 mesi** con 2,5 FTE), rilasciando poi `WS5` fiscale + `E-27` A-Cube + `E-32` importatore L1 nei 6–8 settimane successive per completare **M1 pieno (10 studi sostitutivi)**. **Nessun dato paziente reale può entrare in produzione prima di `WS1+WS2+WS3+WS4+WS8`.**
- **Gate di uscita M1 (tutti vincolanti):**
  1. Zero dati sanitari su Vercel/Render/Supabase/OpenAI US; traffico 100% UE (`app.toof.it`) + ZDR AI attivo (`P-02`, `P-03`).
  2. CI Anti-Leak Gate verde su PgBouncer reale (`default_pool_size=2`) con `FORCE RLS` su ~70 tabelle (`P-04`).
  3. MFA obbligatoria, RBAC 4 ruoli, Audit Log WORM 30m, fix `muse.py:546` e `KEEP_AUDIO=false` bloccato (`P-06`–`P-10`).
  4. Versioning `clinical_record_versions` 4 stadi + WORM 10/15y + blocco `punti_incerti=0` + `eval_draft.py` sintetico verde (`R-02`–`R-10`, `C-01`, `C-05`, `C-06`).
  5. Fatturazione B2C + SDI XML + invio Sistema TS sandbox/prod via A-Cube + export commercialista verificati su casi reali (`F-01`–`F-08`).
  6. Importatore L1 Self-Service testato end-to-end + motore export gratuito Data Act operativo (`P-17`, post-12/01/2027).
  7. Contratti/DPA/DPIA/informativa lavoratori firmati, validazioni `⚖️` core chiuse e **polizza RC Prodotto attiva** (`R-13`).

### 4.2 M1 → M2: Lancio Commerciale Scalabile (50 → 200 studi)

- **Effort totale M2:** **77–108 gg-p classico** (mid `92,5`) · **57–79,5 gg-p AI-assisted** (mid `68`; soli 6 epic bloccanti: **40–55,5 gg AI**).
- **Durata calendario realistica (post-M1, team 2,5–3 FTE):** **2–2,5 mesi calendario (8–11 settimane)** — a condizione che Meta Tech Provider, MCPP e selezione laboratorio Pentest/CASA siano stati avviati già durante M1.
- **Gate di uscita M2 (obbligatori prima di scalare oltre 10–50 studi):**
  1. **Penetration Test terzo** eseguito con zero vulnerabilità Critical/High aperte (`P-20`).
  2. **DPO (RPD)** formalmente nominato e comunicato al Garante Privacy (`P-19`).
  3. **Google CASA AL1** ottenuto (riattivazione `gmail.readonly` in produzione) + **Microsoft 365** (MCPP) + **PEC completa** (`05b`).
  4. **WhatsApp Business Cloud API** live (Meta Tech Provider + Embedded Signup + Coexistence + blocco `P-13`).
  5. **Adapter AlfaDocs** operativo (`05c`) + **Self-service EU Data Act UI** + DR cross-region FR con CronJob restore test mensile verde + Business Support HDS OVHcloud attivo + Non-MDSW File (`R-15`) chiuso.

### 4.3 M2 → M3: Scala & Monopolio (200 → 20.000 studi, zero riscritture)

- **Effort totale M3 (4 epic scalari):** **79–115 gg-p classico** (mid `97`) · **57,5–83,5 gg-p AI-assisted** (mid `70,5`), distribuiti nel tempo e attivati **solo** al superamento dei trigger quantitativi verificati in `04`/`05a`/`05b`/`05c`:

| Trigger di Scala | Epic | Intervento | Impatto Tecnico / Economico |
|---|---|---|---|
| **On-demand (1° cliente per SW)** | `E-34` | Adapter `XDENT`, `OrisDent`, `Windent`, `UNO` | Sblocca migrazione assistita L2 sui 4 big on-premise senza sviluppo al buio. |
| **~200–250 studi** | `E-31` | Switch `StsPort` a **WS SOAP STS diretto** + switch FEA a **Namirial/Aruba** | Azzera fee STS intermediario (**−€20.124/anno a 1k studi**; −€267k/anno a 20k). |
| **~400 studi** | `E-04` *(f.1)* | **Managed Valkey HA** + **Read Replica PG** | Elimina contesa polling/sessioni/audit e scarica export Data Act da primary. |
| **~660 studi** *(~365 Medio)* | `E-20` | Container **STT `faster-whisper` su GPU HDS MKS** (Opzione B2) | Riduce COGS AI a **16,00 € → 13,11 €/studio/mese** (vs 17,50 € API). |
| **~1.500–2.000 studi** | `E-04` *(f.2)* | **Cell-Based Sharding** (`cell-eu-02..10` + `studio_registry` HA) | Scala lineare fino a 20.000 studi senza riscrivere il codice (`TenantRouter` già pronto). |
| **≥ 5.000 studi** | `E-04` *(f.3)* | Opzione migrazione celle DB a **CloudNativePG su OVH HDS** + CASA AL2 | Riduce OPEX infra da €35,3k a **€18,9k/mese a 20k studi** (**0,95 €/studio/m**). |
| **Post-lancio selettivo (v2)** | `E-26` | FSE 2.0 (`C-08`), NRBE (`C-07`), FEQ (`C-02`), Compensi (`F-10`), Passivo SDI (`F-09`), POS (`F-11`) | Effort **45–65 gg classici / 33–48 gg AI**; attivare `C-08` per primo se si entra negli studi privati **autorizzati**. |

### 4.4 Percorso Critico & Lead Time Esterni Incomprimibili (Data odierna: 2026-12-01)

> **Attenzione al calendario reale:** rispetto al **1° dicembre 2026**, tre scadenze di legge cadono **entro i prossimi 60 giorni**. Tutte le pratiche sotto vanno aperte al **Giorno 1** in parallelo al codice, perché il loro lead time determina la data reale di go-live più del codice stesso.

| # | Pratica Esterna / Scadenza di Legge | Quando Avviare | Lead Time Incomprimibile / Data Limite | Blocca | Costo Esterno Ref. (`01–05b`) |
|---|---|---|---|---|---|
| **1** | **Applicabilità D.Lgs. 211/2026** (responsabilità prodotto software) + **Polizza RC Prodotto / Tech E&O (`R-13`)** | **Giorno 1** *(urgente!)* | **9 dicembre 2026** *(+2–4 sett. emissione polizza)* | **M1** | 1,5–5 k€/anno |
| **2** | **Validazioni `⚖️` core + pacchetto contratti/DPA/DPIA/informativa lavoratori (`R-01`, `R-11`, `P-01`, `P-18`, `F-04`)** | **Giorno 1** | **4–6 settimane** (studio legale/lavoro + commercialista) | **M1** | 17,5–43 k€ lordo *(sinergie in `07`)* |
| **3** | **EU Data Act Art. 29 (`P-17`)** — divieto switching/egress fees & export integrale gratuito | **Giorno 1** *(nel codice M1)* | **12 gennaio 2027** *(tra 6 settimane!)* | **M1** | €0 (codice `E-12` + clausole) |
| **4** | **Scadenza invio Sistema TS spese 2026 (`F-04`)** + accreditamento Sandbox/Prod **A-Cube** | **Giorno 1** | **1° febbraio 2027** *(spese 2026 restano su vecchio SW; Toof pronto per 2027)* | **M1** | €0 setup (52 €/m a 10 studi) |
| **5** | **Verifica Google OAuth Sensitive (`gmail.send`, `calendar.events`)** + **Microsoft Publisher Verification (MCPP)** | **Giorno 1** | **1–3 settimane** | **M1 / M2** | €0 |
| **6** | **Meta Tech Provider + Business Verification + App Review (Embedded Signup + Coexistence)** | **Giorno 1** *(per averlo pronto a M2)* | **2–4 settimane** *(fino a 6 sett. se rigetto template)* | **M2** | €0 |
| **7** | **Richiesta OpenAI Sales UE + ZDR (`eu.api.openai.com`)** *(opzionale se si vuole `gpt-6.1-terra` oltre a Mistral/Bedrock)* | **Giorno 1** | **2–6 settimane** *(soglia/approvazione Sales incerta)* | **Opz. M1/M2** | €0 setup (+10% listino UE) |
| **8** | **Prenotazione Penetration Test terzo (`P-20`)** + **Google CASA AL1** (TAC Security/Secusy) | **Mese 3 di M1** *(con 4–6 sett. anticipo)* | **4–6 settimane** (slot lab + esecuzione + re-test) | **M2** | 4–9 k€ Pentest + ~€770/a CASA |
| **9** | **Selezione & Nomina DPO (RPD) + comunicazione Garante (`P-19`)** | **Mese 4 di M1** | **2–4 settimane** | **M2** | Incluso in 8,5–16 k€/a M2 |
| **10** | **Scadenza trasmissione regionale dosimetria CBCT (`C-06`)** | **Durante M2** | **31 dicembre 2027** | **M2** | €0 (codice `E-25`) |

---

## 5. Portabilità Cloud & Delta Effort: OVHcloud HDS (Milano MKS) vs AWS Milano (ECS Fargate)

L'architettura progettata in `05a` (`Docker + PostgreSQL 17/18 vanilla + FORCE RLS + Procrastinate + boto3 S3 WORM + TenantSecretsService`) è **100% portabile**: **oltre il 93% del backlog M1 (`E-01`–`E-35` escluso `E-05`) ha esattamente 0 giorni di differenza** tra i due cloud. Il delta riguarda esclusivamente l'infrastruttura IaC (`E-05`), l'adapter KMS (~1 giorno) e l'operatività SRE continuativa:

| Dimensione | **OVHcloud HDS (Milano 3-AZ: MKS + Managed PG + S3 + OKMS)** ★ | **AWS Milano (`eu-south-1`: ECS Fargate + RDS + S3 + AWS KMS)** | Delta (AWS vs OVH) |
|---|---|---|---|
| **Setup IaC & Deploy M1 (`E-05`) — Classico** | **14 – 18 gg-p** | **10 – 13 gg-p** | **−4 / −5 gg-p** su AWS |
| **Setup IaC & Deploy M1 (`E-05`) — AI-Assisted** | **11 – 14 gg-p** | **8 – 10,5 gg-p** | **−3 / −3,5 gg-p** su AWS |
| **Perché il delta in M1** | Richiede setup Kubernetes (Helm, Ingress NGINX/Envoy, cert-manager, NetworkPolicies, HPA, upgrade policy), Terraform OVH meno ergonomico e integrazione KMIP/REST OKMS. | ECS Fargate elimina la gestione del cluster K8s; Terraform AWS maturo; IAM Roles for Tasks, KMS (`boto3`) e CloudWatch plug-and-play. | AWS più rapido se manca uno specialista K8s in M1 |
| **Carico SRE Continuo (`05a`)** | 0,20 FTE (50) · 0,35 (200) · 0,75 (1.000) | 0,15 FTE (50) · 0,25 (200) · 0,50 (1.000) | **−0,05 / −0,25 FTE** su AWS fino a 1k studi |
| **OPEX Infra Mix IT (`05a`)** | 643 € *(393 € no-HDS)* (10) · 838 € (50) · 1.309 € (200) · **3.238 €** (1k) · **35.342 €** (20k) | 532 € (10) · 734 € (50) · 1.355 € (200) · **3.586 €** (1k) · **53.673 €** (20k) | AWS costa meno a 10–50 studi, poi **+€18,3k/m** a 20k |
| **Compliance Sanitaria & Egress** | **100% UE (no US CLOUD Act)**, HDS nativo, **egress €0/GB** (Data Act), GPU HDS nativa (≥660 studi). | Capogruppo USA (Sovereign +15%), **egress $0,09/GB** (€81/TB), no GPU HDS economica. | OVH superiore per Art. 9 GDPR, Data Act e scala B2 |
| **Costo Migrazione Posticipata (AWS → OVH)** | **0 gg** (già sul target definitivo). | **12 – 16 gg-p** (scrittura Helm/K8s, cutover DB, re-wrap DEK KMS, **complessità legale/tecnica nel migrare oggetti S3 Object Lock `COMPLIANCE` già sigillati** + preavviso 30 gg cambio sub-responsabile DPA `P-01`). | Partire su AWS e migrare dopo costa **3–4×** il risparmio iniziale! |

**Verdetto Staff EM sulla scelta cloud M1:**
- Se il team M1 include **0,5 FTE DevOps con esperienza Kubernetes** (opzione raccomandata), **partire direttamente su OVHcloud Milano 3-AZ**: 3–5 giorni extra oggi evitano 12–16 giorni di migrazione futura, il blocco degli oggetti S3 Object Lock `COMPLIANCE` e la gestione contrattuale del cambio sub-responsabile.
- Partire su **AWS Milano ECS Fargate** ha senso **solo** se il team M1 non ha alcuna esperienza Kubernetes e vuole ridurre al minimo il rischio operativo iniziale — mantenendo rigorosamente il divieto di usare servizi proprietari AWS (no Cognito, SQS, Step Functions, DynamoDB, Lambda) così da preservare la portabilità `05a`.

---

## 6. Top 5 Rischi di Esecuzione & Strategia Anti-Riscrittura

| # | Rischio Tecnico / Operativo (sul codice reale) | Probabilità / Impatto | Mitigazione Concreta & Strategia Anti-Riscrittura |
|---|---|---|---|
| **1** | **Cross-Tenant Data Leak su PgBouncer Transaction Mode & Tabelle Singleton (`E-01`/`E-02`):** un singolo `SET` invece di `SET LOCAL`, una connessione non resettata o una query su `amm_intestazione`/`toof_impostazioni`/`email_accounts` senza `studio_id` esporrebbe dati Art. 9 tra studi diversi. | Media / **Catastrofico** (breach GDPR + blocco pilota) | 1) `FORCE ROW LEVEL SECURITY` + policy `RESTRICTIVE` (`current_setting('app.current_studio_id', true)` fail-closed a `NULL`). 2) `SET LOCAL` dentro middleware transazionale unico. 3) **CI Anti-Leak Gate bloccante** (`E-02`) con due tenant concorrenti su **PgBouncer reale con `default_pool_size=2`**. 4) Conversione di tutte le 4 tabelle singleton prima di qualsiasi altra feature. |
| **2** | **Regressione sui 28 Tool dell'Agente nel passaggio a Mistral UE / Bedrock UE + doppio motore `muse.py` (`E-15`/`E-18`):** i 14 tool di lettura + 14 tool di scrittura usano oggi OpenAI Responses API (`gpt-4.1-mini`) e coesistono con 1.539 righe del motore legacy `muse.py`. Cambiare modello senza eval può rompere chiamate tool o violare `R-02`. | **Alta** / Alto | 1) **Deprecare ed eliminare subito `muse.py`** (un solo motore `toof_agente.py` da mettere in sicurezza e testare → azzera il bug `muse.py:546` e dimezza la superficie AI). 2) Costruire **`eval_draft.py` sintetico (`E-18`) PRIMA del cutover**, testando tutti i 28 tool + casi adversarial `R-02` su Mistral Large 3 e Bedrock Sonnet (e tenendo OpenAI `eu.api.openai.com` pronto come fallback/router B1). |
| **3** | **Slittamento Go-Live per Lead Time Esterni Incomprimibili (`E-35`/`E-36`):** il codice M1/M2 è pronto ma lo studio non può entrare perché mancano validazione `⚖️` MDR/Art. 4, polizza RC Prodotto (`R-13`, D.Lgs. 211/2026 dal 9/12/2026), approvazione Meta Tech Provider, slot Pentest o CASA AL1. | **Alta** / Alto (blocca ricavi e compliance) | Avviare **tutte le pratiche esterne al Giorno 1** (vedi tabella §4.4). Adottare i bypass puliti già progettati in `05b`: in M1 usare `gmail.send` + `calendar.events` (Sensitive, €0, zero CASA) e `wa.me` manuale/sandbox, così M1 non resta mai ostaggio di Google CASA o Meta App Review. |
| **4** | **Errori Fiscali ad Alta Sanzione (FatturaPA XML, Bollo Art. 15, Sistema TS 100 €/doc, scarti 5 gg) (`E-21`/`E-27`):** `amm_*` oggi gestisce solo preventivi/incassi; bug su numerazione sezionali, calcolo bollo >77,47 €, opposizione paziente o re-invio doppio su STS generano sanzioni dirette fino a 50k € per lo studio. | Media / **Molto Alto** | 1) Delegare XML/trasmissione/ricevute a **A-Cube REST API** in v1 dietro `FiscalGatewayPort` (evitando di scrivere SOAP MEF al Giorno 1). 2) **Transactional Outbox ACID** (`q_fiscal_sts_sdi`) + `job_idempotency_keys` + blocco DB `locked_legacy` sulle fatture importate (`05c`). 3) Verifica di 15 casi contabili reali con commercialista `⚖️` prima di emettere la prima fattura pilota. |
| **5** | **Deriva di Scope sugli Importatori On-Premise & Riscritture Architetturali (`E-32`–`E-34`, `D-002`):** tentare di fare reverse-engineering al buio di XDENT/OrisDent/Windent/UNO (es. DB cifrato OrisDent Q) o inserire soluzioni provvisorie su Vercel/Render/Supabase brucerebbe 30–60 gg senza valore. | Media / Alto | 1) **Freeze del prototipo:** nessuna nuova feature sul codice single-tenant su Render/Supabase oltre ai ritocchi demo già in corso; tutto il nuovo codice nasce direttamente su architettura `05a`. 2) **Importatori anti-spreco (`05c`):** in M1 solo **Core + Adapter 0 Generico L1** (copre 100% studi); i 4 adapter on-premise (`E-34`) si costruiscono **solo just-in-time** al primo cliente reale di ciascun gestionale. |

---

## 7. Input Strutturati per il Filone `07` (Modello Costi & Decisione)

*(Questa sezione fornisce al filone `07` i soli mattoni oggettivi di effort, risorse tecniche e timing di attivazione dei costi esterni; nessun calcolo di cassa, pricing o capitale del fondatore viene effettuato qui.)*

### 7.1 Effort di Sviluppo & Coordinamento per Milestone (gg-persona)

| Milestone | # Epic | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Durata Calendario Stimata *(team 2,5–3 FTE, AI-assisted)* | Note per `07` |
|---|---:|---:|---:|---|---|
| **M1 — Pilota Controllato (10 studi)** | 22 | **211 – 283** *(mid 247)* | **145,5 – 197** *(mid 171)* | **4 – 5 mesi** *(Mesi 1–5)* | Include 8–12 gg coordinamento `WS8` non comprimibili. *(Variante AWS ECS: −3/−3,5 gg AI in M1, +12–16 gg se si migra dopo).* |
| **M2 — Lancio Commerciale (50–200 studi)** | 9 | **77 – 108** *(mid 92,5)* | **57 – 79,5** *(mid 68)* | **2 – 2,5 mesi** *(Mesi 6–8)* | Soli 6 epic bloccanti = **40–55,5 gg AI**; i 3 non bloccanti (`E-14`, `E-19`, `E-25`) sono modulabili. |
| **M0 → M2 Cumulato (Pronto a vendere)** | **31** | **288 – 391** *(mid 339,5)* | **202,5 – 276,5** *(mid 239,5)* | **6 – 7,5 mesi** | **Base di calcolo per il fabbisogno fino al lancio commerciale.** |
| **M3 — Scala (200–20.000 studi)** | 4 | **79 – 115** *(mid 97)* | **57,5 – 83,5** *(mid 70,5)* | **Incrementale (Mesi 9–24+)** | Spesa/effort attivata solo su trigger ricavi (`250 / 400 / 660 / 1.500` studi + on-demand 4 big). |
| **v2 — Moduli Avanzati Post-Lancio** | 1 *(6 mod.)* | **45 – 65** *(mid 55)* | **33 – 48** *(mid 40,5)* | **Selettivo post-M2** | Escluso dal fabbisogno pre-lancio; `C-08` FSE 2.0 solo per studi privati autorizzati. |

### 7.2 Benchmark Tariffe Giornaliere Sviluppo / Consulenza Italia (Range di Mercato per `07`)

*(Chiude il parametro aperto in `ASSUNZIONI.md` §13 per consentire a `07` la conversione effort → euro senza distorsioni.)*

| Profilo Tecnico | Tariffa Freelance / Consulente Italia (€/gg, IVA escl.) | Costo Azienda Dipendente Equivalente (€/gg su 220 gg/a) | Fonte / Coerenza |
|---|---:|---:|---|
| **Senior Full-Stack / Backend Engineer (Python/FastAPI/Next.js/PG)** | **400 – 600 €/gg** | **310 – 400 €/gg** *(RAL 50–65k €)* | Benchmark mercato IT Italia 2026 |
| **Senior DevOps / Cloud K8s / Security Engineer** | **500 – 700 €/gg** | **355 – 420 €/gg** *(~6.500 €/m in `05a`)* | Coerente con `05a` §6.3D |
| **Data Ops / Onboarding Specialist (Migrazioni L1/L2)** | **440 – 560 €/gg** *(55–70 €/h)* | **280 – 360 €/gg** *(35–45 €/h)* | Coerente con `05c` §3.3 |

### 7.3 Timing di Attivazione FTE Tecnici & Costi Esterni per Milestone (Input Cronologico per Cassa `07`)

| Fase & Finestra Temporale | Team Tecnico Suggerito (FTE) | Costi Esterni **Una Tantum** Attivati (da `01–05c`, IVA escl.) | Costi Esterni **Ricorrenti** Attivati (Mix IT, IVA escl.) |
|---|---|---|---|
| **Pre-M1 / Mesi 1–5** *(Build Pilota 10 studi)* | **2,0 – 2,5 FTE** *(1 Founder/Staff + 1 Senior Backend/DB/Fiscale + 0,5 DevOps UE)* | • Validazioni `⚖️` + Contratti/DPA/DPIA/Fiscale: `01` 7–17 k€ + `02` 6,5–15 k€ + `03` 4–11 k€ *(valutare bundle studio unico in `07`)*<br>• Migrazione assistita 10 studi (`05c`): **2,3–3,4 k€** | • RC Prodotto (`R-13`, da Mese 1–4): **1,5–5 k€/anno**<br>• Cloud OVH pilota (`05a`): **393 €/m** *(no-HDS)* o **643 €/m** *(HDS)*<br>• AI UE+ZDR (`04`, 10 studi): **163–278 €/m**<br>• Connettori M1 (`05b`, 10 studi, €0 CASA/WA): **52 €/m** |
| **Pre-M2 / Mesi 6–8** *(Lancio 50 → 200 studi)* | **2,5 – 3,0 FTE** *(+0,20–0,35 FTE SRE + 0,25–0,50 FTE Data Ops)* | • **Penetration Test terzo** (`P-20`): **4–9 k€**<br>• Migrazione assistita 50 → 200 studi (`05c`): **11,4–17,1 k€** (50) · **22,1–33,1 k€** (200) *(variabile per ingresso)* | • **DPO esterno + pentest ann. + maint legale** (`02`): **8,5–16 k€/a** (50) → **13,5–26 k€/a** (200)<br>• **Google CASA AL1** (`05b`): **64 €/m** (~€770/a)<br>• Cloud OVH HDS (`05a`): **838 €/m** (50) → **1.309 €/m** (200)<br>• AI UE (`04`): **814–875 €/m** (50) → **3.257–3.500 €/m** (200)<br>• Connettori Core (`05b`): **259–309 €/m** (50) → **637–797 €/m** (200) |
| **M3 / Mesi 9–24+** *(Scala 200 → 1.000+ studi)* | **4,0 – 6,0 FTE** *(SRE 0,35→0,75 FTE, Data Ops 1–1,5 FTE, 2–3 Product/Integrations Eng)* | • €0 esterno per WS SOAP STS / GPU HDS / Cell Sharding (solo effort dev `E-04`, `E-20`, `E-31`, `E-34`)<br>• Migrazione assistita 1.000 studi (`05c`): **110–165 k€** *(CAC variabile)* | • A **1.000 studi** (Mix IT): Cloud **3.238 €/m** (`05a`), AI B2 **16.001 €/m** (`04`), Connettori Core **601–1.101 €/m** (`05b`, dopo switch WS STS!), Compliance **22–41 k€/a** (`02`) |
