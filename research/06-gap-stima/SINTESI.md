# 06 — Gap Analysis & Roadmap Esecutiva · SINTESI

**Versione:** v1 · **Data:** 2026-12-01 · **Basi:** `00-codebase-snapshot.md` (2026-11-29), `PLAN.md` v2, `ASSUNZIONI.md` v1, `SINTESI.md` filoni `01`–`05c`  
**Dettaglio completo:** [`REPORT.md`](./REPORT.md) · [`BACKLOG.md`](./BACKLOG.md) · [`fonti.md`](./fonti.md)

---

## 1. Cruscotto Numerico dei Gap (Codebase Reale vs 73 Requisiti/Deliverable `01`–`05c`)

Il prototipo attuale (~75k righe app, ~38k test, ~70 tabelle, 33 router, 28 tool) è una base funzionale solida ma **non deployabile su dati clinici/fiscali reali** prima di chiudere M1: **solo 1 requisito su 73 (1,4%) è già pronto** (`R-12` moduli `den_ass_*` amministrativi).

| Ambito | Totale | **OK** | **Parziale** | **Presente ma non conforme** | **Assente** | Gap strutturali principali sul codice reale |
|---|---:|---:|---:|---:|---:|---|
| **01 — Legale / MDR / AI Act (`R-01..16`)** | 16 | 1 | 5 | 1 | 9 | Mancano versioning immutabile `R-05`, guardrail prompt `R-02`, Art. 50, `ScribePort`, contratti e RC Prodotto (`R-13`). |
| **02 — GDPR & Sicurezza (`P-01..20`)** | 20 | 0 | 8 | 4 | 8 | Single-tenant senza RLS, proxy Vercel USA, AI US senza ZDR, RBAC 2 ruoli, no MFA, leak email `muse.py:546`, no WORM/Data Act. |
| **03 — Fisco & Clinico (`F-01..11`, `C-01..08`)** | 19 | 0 | 5 | 0 | 14 | Assenti fatture B2C, bollo, SDI, Sistema TS, conservazione AgID, WORM 10/15y, impianti/UDI, dosimetria, FSE 2.0/NRBE (v2). |
| **04–05c — Architettura, AI, Connettori, Import (`T-01..18`)** | 18 | 0 | 3 | 3 | 12 | Da sostituire Vercel/Render/Supabase, `BackgroundTasks`, `wa.me` manuale; da costruire Cloud UE, Procrastinate, connettori e importatori. |
| **TOTALE MATRICE 1:1** | **73** | **1 (1,4%)** | **21 (28,8%)** | **8 (11,0%)** | **43 (58,9%)** | **36 Epic ordinati in 8 Workstream (`WS1`–`WS8`) — nessun blocco architetturale irrisolvibile.** |

---

## 2. Tabella Riepilogativa Milestone M1 / M2 / M3 (+ v2)

*(Compressione AI-assisted realistica: **−28,7% medio** — alta su CRUD/migrazioni/parser **−40/45%**, moderata su RLS/KMS/fiscale/sandbox **−20/35%**, **0%** su validazioni legali `⚖️`, audit e lead time esterni. Baseline cloud: **OVHcloud HDS Milano 3-AZ**.)*

| Milestone | Obiettivo & Perimetro | # Epic | Effort Classico (gg-p) | Effort AI-Assisted (gg-p) | Durata Calendario *(team snello)* | Gate di Uscita Obbligatori |
|---|---|---:|---:|---:|---|---|
| **M1 — Pilota Controllato** *(10 studi reali)* | Minimo legale e sicuro per sostituire il gestionale su dati reali: multi-tenant `FORCE RLS` (~70 tab.), Cloud UE + stop Vercel + S3 WORM 10/15y + OKMS, Procrastinate, MFA/RBAC 4 ruoli/Audit/fix `muse.py:546`/Data Act core, AI UE+ZDR (Mistral/Bedrock) + stop `muse.py` + `R-02..08`, Fatture B2C/SDI + STS A-Cube + `C-01/03/05/06`, Import L1 Self-Service, DPA/contratti/RC Prodotto. | 22 *(tutti bloccanti)* | **211 – 283** *(mid 247)* | **145,5 – 197** *(mid 171)* | **4 – 5 mesi** *(con 2,5 FTE: 1 Founder/Staff + 1 Sr Backend/Fiscale + 0,5 DevOps UE)*¹ | CI Anti-Leak PgBouncer verde; 0 dati su Vercel/US; ZDR AI attivo; `eval_draft.py` sintetico verde; Fatture+SDI+STS testati; Export Data Act attivo; DPA/contratti/`⚖️` e polizza RC Prodotto firmati. |
| **M2 — Lancio Commerciale** *(50 → 200 studi)* | Chiusura audit terzi e connettori completi per vendita scalabile: Pentest terzo + remediation (`P-20`), nomina DPO (`P-19`), Google CASA AL1 (`gmail.readonly`), Meta Tech Provider + Coexistence WA Cloud API, PEC completa + MS 365, Adapter AlfaDocs, DR FR + restore test mensile, Data Act UI + purge schedulati, Non-MDSW File (`R-15`), + opz. Router LLM B1, Pseudonimizzazione PII, FEA OTP + export CBCT 2027. | 9 *(6 bloccanti)* | **77 – 108** *(mid 92,5)* | **57 – 79,5** *(mid 68; soli bloccanti 40–55,5)* | **2 – 2,5 mesi** *(Mesi 6–8, con 2,5–3 FTE, pratiche esterne avviate in M1)* | Pentest terzo chiuso (0 Critical/High); DPO comunicato al Garante; Google CASA AL1 e Meta WA Cloud live; AlfaDocs & PEC/MS365 operativi; HDS Business Support attivo; validazioni `⚖️` chiuse. |
| **Subtotale M0 → M2** | **Prodotto pronto per scala commerciale (50–200 studi)** | **31** | **288 – 391** *(mid 339,5)* | **202,5 – 276,5** *(mid 239,5)* | **6 – 7,5 mesi** *(M0 → M2)* | — |
| **M3 — Scala & Monopolio** *(200 → 20.000 studi)* | Evoluzione **zero-riscritture** guidata da trigger: **on-demand** 4 adapter on-premise (`XDENT`, `OrisDent`, `Windent`, `UNO`), **~250 studi** WS SOAP STS diretto + Namirial, **~400** Valkey HA + Read Replica, **~660** container STT `faster-whisper` GPU HDS, **~1.500–2.000** Cell-Based Sharding (`cell-eu-02..10`), **≥5.000** opz. CloudNativePG. | 4 *(trigger)* | **79 – 115** *(mid 97)* | **57,5 – 83,5** *(mid 70,5)* | **Incrementale** *(Mesi 9–24+, attivata da crescita studi)* | Ogni epic si apre solo al raggiungimento del proprio trigger di carico/break-even OPEX. |
| **v2 — Post-Lancio** *(selettivo)* | Moduli non bloccanti per studi privati non autorizzati: FSE 2.0 (`C-08`, prioritario per studi autorizzati), NRBE (`C-07`), FEQ medico (`C-02`), compensi collaboratori (`F-10`), ciclo passivo SDI (`F-09`), link pagamento/POS (`F-11`). | 1 *(6 mod.)* | **45 – 65** *(mid 55)* | **33 – 48** *(mid 40,5)* | **Selettivo post-M2** | Rilasci indipendenti guidati da domanda commerciale / ingresso in studi privati autorizzati. |

*¹ Nota tattica M1-Alpha: per un singolo studio design partner «affiancato» al vecchio gestionale (senza ancora fatturazione/STS/import), `WS1+WS2+WS3+WS4+WS8+E-23` richiedono ~95–125 gg AI (~2,5–3 mesi con 2,5 FTE); nessun dato paziente reale può però entrare prima di chiudere quei 6 blocchi. Con founder solo (~1,2 FTE), M1 pieno slitta a ~7,5–9 mesi.*

**Delta Portabilità Cloud (OVHcloud HDS Milano MKS vs AWS Milano ECS Fargate):** grazie all'architettura portabile `05a`, **>93% del backlog ha delta 0**. Partire su **AWS Milano ECS Fargate** riduce `E-05` di **−4/−5 gg classici (−3/−3,5 gg AI)** e il carico SRE di `−0,05/−0,25 FTE` fino a 1k studi, **MA** mantiene esposizione US CLOUD Act, egress `$0,09/GB` (Data Act), +€18,3k/m a 20k studi e comporta **+12–16 gg di migrazione futura** (con complessità legale/tecnica nel migrare oggetti S3 Object Lock `COMPLIANCE` già sigillati + preavviso 30 gg DPA). **Raccomandazione:** partire direttamente su **OVHcloud Milano 3-AZ** se si attiva 0,5 FTE DevOps K8s in M1; usare AWS ECS solo se manca del tutto competenza K8s al Giorno 1, mantenendo zero servizi proprietari AWS.

---

## 3. Percorso Critico & Lista Azioni Giorno 1 (Lead Time Esterni Incomprimibili)

*(Data di riferimento: **1° dicembre 2026**. Tutte le azioni seguenti vanno lanciate al **Giorno 1** in parallelo al codice per non bloccare M1/M2.)*

1. **Polizza RC Prodotto / Tech E&O (`R-13`) — URGENTE (D.Lgs. 211/2026 applicabile dal 9/12/2026):** chiedere subito preventivi a broker tech/medtech; lead time **2–4 settimane** (**1,5–5 k€/anno**). Bloccante prima di qualsiasi dato paziente reale.
2. **Ingaggio Legale/Privacy/Lavoro + Commercialista (`⚖️`) — Giorno 1:** avviare subito validazione Extra-MDR (`R-01`/`R-02`), Art. 4 Statuto Lavoratori (`P-11`), STS/FEA (`F-04`/`C-03`) e redazione Contratto SaaS (`R-11`), DPA Art. 28 (`P-01`), DPIA-template + Informativa lavoratori Art. 11 L. 132/2025 (`P-18`). Lead time **4–6 settimane**.
3. **Conformità EU Data Act Art. 29 (`P-17`) — Scadenza di legge 12 gennaio 2027:** inserire subito clausole switching €0 nei contratti e schedulare `E-12` in M1 (e sfruttare dal 12/01/2027 il modello PEC Data Act per ottenere gratis i dump da AlfaDocs/XDENT Cloud/OrisDent Air).
4. **Account & Sandbox A-Cube (SDI + STS) + cutover scadenza STS 1° febbraio 2027:** aprire sandbox A-Cube (€0) al Giorno 1; per i piloti Q1–Q2 2027 le spese 2026 restano sul vecchio gestionale, mentre Toof entra in produzione sugli invii 2027.
5. **Pratiche Connettori Gratuite (avvio Giorno 1):** Verifica Google OAuth Sensitive (`gmail.send` + `calendar.events`, 1–2 sett., €0), Microsoft Publisher Verification MCPP (1–3 sett., €0) e **Meta Tech Provider + Business Verification + App Review Coexistence** (**2–4 settimane**, €0 — avviare subito per trovarlo approvato a M2!).
6. **Richiesta OpenAI Sales UE+ZDR (`eu.api.openai.com`) — Giorno 1 (opzionale):** lead time **2–6 settimane**; non bloccante perché M1 parte subito con **Mistral AI UE** (`Large 3` + `Voxtral`, ZDR nativo PAYG) / **AWS Bedrock UE**.
7. **Prenotazione Penetration Test terzo (`P-20`), Google CASA AL1 (TAC Security/Secusy) e selezione DPO (`P-19`) — entro Mese 3–4 di M1:** lead time **4–8 settimane**; bloccano l'uscita di **M2** (≥ 50 studi).
8. **Scadenza Dosimetria CBCT (`C-06`) — 31 dicembre 2027:** inclusa in `E-25` (M2), con ampio margine.

---

## 4. Top 5 Rischi di Esecuzione (Sintesi)

1. **Leak cross-tenant RLS su PgBouncer / tabelle singleton (`E-01`/`E-02`):** mitigare con `FORCE RLS` fail-closed, `SET LOCAL` e CI Anti-Leak Gate obbligatorio su PgBouncer `default_pool_size=2`.
2. **Regressioni sui 28 tool nel cambio modello AI UE + codice morto `muse.py` (`E-15`/`E-18`):** eliminare subito `muse.py` (1.539 righe, chiude anche bug `muse.py:546`) e costruire `eval_draft.py` sintetico prima del cutover.
3. **Ritardi approvazioni esterne (Meta, CASA, Pentest, `⚖️`):** avvio Giorno 1 + workaround M1 (`gmail.send` senza CASA, `wa.me` in pilota).
4. **Sanzioni fiscali STS/SDI (100 €/doc, finestra 5 gg):** A-Cube API in v1, Outbox ACID `q_fiscal_sts_sdi`, `locked_legacy` su fatture importate, validazione 15 casi reali con commercialista.
5. **Deriva di scope su importatori on-premise & prototipo:** freeze architetturale (zero nuove feature su Render/Supabase) e build just-in-time dei 4 adapter on-premise solo al primo cliente reale.

---

## 5. Input Numerici Esatti da Passare al Filone `07` (Modello Costi & Decisione)

- **Effort Sviluppo & Coordinamento (gg-persona, base OVHcloud):**
  - **M1 (10 studi):** Classico `211–283 gg` *(mid 247)* · AI-assisted **`145,5–197 gg`** *(mid 171)*. *(AWS ECS: −3/−3,5 gg AI in M1; +12–16 gg se migrato dopo).*
  - **M2 (50–200 studi):** Classico `77–108 gg` *(mid 92,5)* · AI-assisted **`57–79,5 gg`** *(mid 68; soli bloccanti 40–55,5 gg)*.
  - **Cumulato M0 → M2 (Go-to-Market):** Classico `288–391 gg` *(mid 339,5)* · AI-assisted **`202,5–276,5 gg`** *(mid 239,5)*.
  - **M3 (200–20k, su trigger):** Classico `79–115 gg` · AI-assisted **`57,5–83,5 gg`**. **v2 opzionale:** Classico `45–65 gg` · AI-assisted **`33–48 gg`**.
- **Tariffe Giornaliere Mercato Italia 2026 (chiude `ASSUNZIONI.md` §13, IVA escl.):**
  - Sr Full-Stack/Backend: **400–600 €/gg** freelance · **310–400 €/gg** dipendente (RAL 50–65k €).
  - Sr DevOps/K8s/Security: **500–700 €/gg** freelance · **355–420 €/gg** dipendente (`05a`: 6.500 €/m).
  - Data Ops Onboarding (`05c`): **440–560 €/gg** esterno · **280–360 €/gg** interno.
- **Timing Risorse Tecniche (FTE):** **Mesi 1–5 (M1):** `2,0–2,5 FTE` · **Mesi 6–8 (M2):** `2,5–3,0 FTE` *(+0,20–0,35 SRE, +0,25–0,50 Data Ops)* · **Mesi 9–24+ (M3):** `4,0–6,0 FTE` *(SRE 0,35→0,75, Data Ops 1–1,5)*.
- **Timing Attivazione Costi Esterni (IVA escl., Mix IT, ereditati da `01`–`05c`):**
  - **Pre-M1 (Mesi 1–5):** Legale/Fiscale/DPA/DPIA `⚖️` una tantum (`01` 7–17 k€ + `02` 6,5–15 k€ + `03` 4–11 k€, de-duplicare in `07`); RC Prodotto **1,5–5 k€/a**; Infra OVH **393–643 €/m**; AI **163–278 €/m**; Connettori **52 €/m**; Onboarding 10 studi **2,3–3,4 k€**.
  - **Pre-M2 (Mesi 6–8):** Pentest **4–9 k€** una tantum; DPO+compliance **8,5–16 k€/a** (50) → **13,5–26 k€/a** (200); CASA AL1 **64 €/m**; Infra OVH HDS **838 → 1.309 €/m**; AI **814 → 3.500 €/m**; Connettori **259 → 797 €/m**; Onboarding **11,4–33,1 k€** (variabile).
  - **M3 (Trigger 250 / 400 / 660 / 1.500 studi):** a **1.000 studi** → Infra **3.238 €/m**, AI B2 **16.001 €/m**, Connettori **601–1.101 €/m** *(post-WS STS diretto)*, Compliance **22–41 k€/a**, Onboarding variabile **110–165 k€**.
