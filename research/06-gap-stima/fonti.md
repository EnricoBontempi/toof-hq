# 06 — Gap Analysis & Roadmap · Fonti e Tracciabilità (`fonti.md`)

**Versione:** v1 · **Data:** 2026-12-01

Il filone `06` non introduce nuove interpretazioni legali o nuovi listini prezzi: esegue la gap analysis tecnica, la stima di effort e la sequenza esecutiva incrociando lo stato reale del codice (`00-codebase-snapshot.md`) con tutti i requisiti e le decisioni architetturali prodotti dai filoni `00`–`05c`.

## 1. Fonti Interne del Repository (`toof-hq`)

| Documento | Percorso | Versione / Data | Uso nel Filone `06` |
|---|---|---|---|
| **Codebase Snapshot** | `00-codebase-snapshot.md` | 2026-11-29 | Fonte primaria unica sullo stato attuale del codice (~75k righe app, ~38k test, ~70 tabelle, 33 router, 28 tool, stack Vercel/Render/Supabase/OpenAI, bug `services/muse.py:546`). |
| **Piano del Progetto** | `PLAN.md` | v2 (2026-11-30) | Perimetro del filone `06`, regole di tracciabilità, esclusione del modello finanziario/budget (`07`). |
| **Assunzioni Comuni** | `research/00-coordinamento/ASSUNZIONI.md` | v1 (2026-11-30) | Volumi per profilo, scenari di scala (`10 / 50 / 200 / 1.000` studi), cambio `1 € = 1,11 USD`, elenco gestionali e provider email. |
| **Registro Decisioni** | `research/00-coordinamento/DECISIONI.md` | 2026-11-30 | Vincoli `D-000` (main), `D-002` (zero agenti locali), `D-003` (scenari), `D-004` (nessun dato capitale in 01–06), `D-007` (cambio), `D-008` (prezzo solo in `07`). |
| **Registro Scadenze** | `research/00-coordinamento/SCADENZE.md` | 2026-11-30 | Scadenze normative aggiornate dai filoni `01`–`05` (`9/12/2026` D.Lgs. 211/2026, `12/01/2027` EU Data Act Art. 29, `1/02/2027` STS 2026, `31/12/2027` CBCT). |
| **Filone 01 — Vincoli Legali** | `research/01-vincoli-legali/SINTESI.md`, `MATRICE-FUNZIONI.md` | v1 (2026-11-30) | Requisiti `R-01`–`R-16`, perimetro Extra-MDR, AI Act Art. 4/50, L. 132/2025, D.Lgs. 211/2026, costi legali e RC Prodotto. |
| **Filone 02 — GDPR e Sicurezza** | `research/02-gdpr-sicurezza/SINTESI.md` | v1 (2026-11-30) | Requisiti `P-01`–`P-20`, fornitori AI/cloud ammessi, MFA/RBAC/Audit WORM, retention, DPO, Pentest, EU Data Act. |
| **Filone 03 — Fisco e Clinico** | `research/03-fisco-obblighi-clinici/SINTESI.md`, `REQUISITI-F-C.md` | v1 (2026-11-30) | Requisiti `F-01`–`F-11` e `C-01`–`C-08`, divieto SDI permanente B2C, STS annuale, conservazione AgID, FEA OTP, impianti 15y, radioprotezione, FSE 2.0/NRBE v2. |
| **Filone 04 — AI Open-Weight vs API** | `research/04-ai-openweight-vs-api/SINTESI.md`, `REPORT.md` | v1 (2026-11-30) | Verdetto stack AI (Mistral UE / B1 Ibrida / B2 STT self-hosted a `~660` studi Mix IT), `eval_draft.py`, OPEX AI per `07`. |
| **Filone 05a — Architettura & Cloud UE** | `research/05-architettura-connettori/05a-ARCHITETTURA-SINTESI.md`, `05a-ARCHITETTURA-REPORT.md` | v1 (2026-11-30) | Architettura portabile 3 Scatole (Docker + PG vanilla + `FORCE RLS` + Procrastinate + 3 Bucket S3 WORM + OKMS), confronto OVHcloud HDS vs AWS Milano, trigger `400 / 1.500 / 5.000` studi, FTE SRE. |
| **Filone 05b — Connettori Esterni** | `research/05-architettura-connettori/05b-CONNETTORI-SINTESI.md`, `05b-CONNETTORI-REPORT.md` | v1 (2026-11-30) | Google CASA AL1, MS MCPP, PEC nativa, Meta Tech Provider + Coexistence, A-Cube SDI+STS, break-even WS SOAP STS (`~250` studi), FEA OTP pass-through, lead time esterni. |
| **Filone 05c — Importatori Gestionali** | `research/05-architettura-connettori/05c-IMPORTATORI-SINTESI.md`, `05c-IMPORTATORI-REPORT.md` | v1 (2026-12-01) | Pipeline browser-only `den_importazioni` v2, strategia 2 livelli (L1 Self-Service + L2 Assistita), effort base (`23–33 gg` MVP v1; `+31–46 gg` 4 big on-premise on-demand) e costo operativo `€/studio`. |

## 2. Riferimenti Metodologici Esterni per Stime di Effort e Tariffe IT Italia

- **Fonti primarie normative e di listino:** ereditate integralmente dai file `fonti.md` dei filoni `01`, `02`, `03`, `04`, `05a`, `05b`, `05c` (consultate al `2026-11-30` / `2026-12-01`).
- **Benchmark tariffe giornaliere sviluppo/consulenza Italia (input per `07`):** coerenti con i parametri di costo interno/esterno già stabiliti in `05a` (SRE €6.500/mese costo azienda) e `05c` (Data Ops €35–45/h interno · €55–70/h senior esterno) e con i range di mercato italiani 2025–2026 per Senior Full-Stack/Backend e Cloud/DevOps Engineer (P.IVA/consulenza e RAL dipendente).
