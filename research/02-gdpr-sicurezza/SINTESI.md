# 02 — GDPR sanitario, sicurezza e diritto del lavoro · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29), `01-vincoli-legali/SINTESI.md` v1

## Risposte (una riga per domanda chiave del PLAN §5)
1. **Ruoli e DPA:** Studio = Titolare (Art. 4(7)), Toof = Responsabile (Art. 28) con DPA obbligatorio (notifica breach ≤ 24h, divieto training, preavviso sub-responsabili ≥ 30 gg); Google Workspace e WhatsApp Business su account dello studio sono Responsabili diretti dello studio, non sub-responsabili di Toof.
2. **Basi giuridiche:** Cartella clinica e agente strumentale = **Art. 9(2)(h) + Art. 9(3)** (NO consenso, Provv. Garante 55/2019); AI Scribe = prudenzialmente **consenso esplicito Art. 9(2)(a) / opt-out documentato + informativa preventiva** (`R-08`, L. 132/2025; genitori per minori) `⚖️`; WhatsApp = solo promemoria senza dati clinici + consenso canale; recall/marketing = consenso separato; `eval_draft.py` = **solo dati sintetici o anonimizzati** (vietati dati reali).
3. **Registrazione audio (Pazienti + Lavoratori):** Obbligatorio `KEEP_AUDIO=false` bloccato in produzione (purge ≤ 24h su errori). Per **Art. 4 L. 300/1970**: in modalità *dettatura solo medico* il rischio è nullo; in *registrazione visita con ASO dipendenti* servono avvio manuale per visita, indicatore "REC", zero diarizzazione/KPI dipendenti e divieto uso disciplinare, ma permane rischio residuo di istanza INL (`⚖️`). Obbligatoria **informativa preventiva scritta ai lavoratori** (Art. 11 L. 132/2025 + Art. 1-bis D.Lgs. 152/1997).
4. **Fornitori AI e Cloud (Art. 9):** **AI ammessi subito:** AWS Bedrock UE (ZDR nativo), Mistral UE (Pay-as-you-go + ZDR), Self-hosted GPU UE (Scaleway/OVHcloud HDS). **AI ammessi con condizioni Sales/Enterprise:** OpenAI `eu.api.openai.com` (+10%, richiede approvazione Sales per UE+ZDR), Azure OpenAI UE (richiede MAM), Vertex AI UE (richiede CMA+esenzione abusi). **Vietato/Sconsigliato:** OpenAI standard US, Anthropic API diretta, **Vercel come proxy API (`rewrites()`) di dati Art. 9** (rimuovere il proxy o spostare frontend in UE); Render/Supabase solo su piani pagati UE con DPA, meglio migrare a cloud UE (OVHcloud/Scaleway HDS, Hetzner o AWS UE/Sovereign Cloud).
5. **Misure tecniche (Art. 32):** Multi-tenancy forte (DB/RLS + storage prefissato), TLS 1.3 + AES-256 + KMS UE, MFA obbligatoria, RBAC a 4 profili clinico/amministrativi, **audit log WORM di tutti gli accessi (incluse letture) ≥ 24 mesi** (Provv. Garante 331/2015), fix log email in `muse.py:546`, pseudonimizzazione PII verso LLM, patch management (`R-10`), Penetration Test pre-M2 e annuale.
6. **Retention:** Cartella clinica, versioning immutabile `R-05`, trascrizioni collegate e log disclosure D.Lgs. 211/2026 = **10 anni** (art. 2946 c.c.; la conservazione illimitata del 1986 riguarda solo ricoveri ospedalieri); audio Scribe = **0 gg** (max 24h su errore); chat/memoria = **12–24 mesi**; messaggi = **24 mesi**; audit log = **≥ 24 mesi**; backup = **30–90 gg**.
7. **DPIA e DPO:** **DPIA obbligatoria** per lo studio (Provv. Garante 467/2018: Art. 9 + pazienti vulnerabili + IA) → Toof fornisce DPIA-template precompilata. **DPO per Toof obbligatorio per legge** (Art. 37(1)(c) + WP243 rev.01, trattamento Art. 9 su larga scala come Responsabile) prima della scala commerciale (**M2 / ≥ 50 studi**).
8. **Normative correlate:** **ISO 27001** NON obbligatoria per legge per studi privati (solo commerciale; obbligatoria solo per PA/accreditati SSN tramite ACN); **NIS2** (D.Lgs. 138/2024) esclusa direttamente per micro/piccole imprese (< 50 dip., ≤ 10 M€), solo impatto supply-chain; **CRA** (Reg. 2024/2847) **NON applicabile** a pure SaaS senza agente locale (`D-002`); **EU Data Act** (Reg. 2023/2854) **PIENAMENTE APPLICABILE** (switching in vigore dal 12/9/2025; export integrale gratuito obbligatorio dal **12/1/2027**).

## Requisiti
| ID | Requisito | Fonte | MUST/SHOULD | Via | ⚖️ |
|---|---|---|---|---|---|
| P-01 | DPA Art. 28 + registro sub-responsabili (preavviso ≥ 30 gg) + divieto training | GDPR Art. 28 | MUST | contratto | ⚖️ |
| P-02 | Residenza 100% UE (DB, storage, backup, AI); rimuovere proxy dati Art. 9 via Vercel | GDPR Capo V; EDPB 01/2020 | MUST | infra/codice | |
| P-03 | ZDR contrattuale sui provider AI prima di dati reali (UE+ZDR / Bedrock / Mistral / self-hosted) | GDPR Artt. 5, 28, 32 | MUST | contratto/infra | |
| P-04 | Isolamento multi-tenant forte (DB per tenant o `studio_id`+RLS + storage prefissato + test) | GDPR Art. 32 | MUST | codice/infra | |
| P-05 | Cifratura TLS 1.3 in transito, AES-256 a riposo, KMS UE per segreti/token | GDPR Art. 32 | MUST | infra/codice | |
| P-06 | MFA obbligatoria (TOTP/WebAuthn) per utenti studio e admin Toof + session timeout | GDPR Art. 32 | MUST | codice | |
| P-07 | RBAC granulare (Titolare, Clinico, ASO, Segreteria) con minimo privilegio | GDPR Art. 32; Garante 331/2015 | MUST | codice | |
| P-08 | Audit log WORM di ogni accesso/lettura cartella, retention ≥ 24 mesi + alert anomalie | GDPR Art. 32; Garante 331/2015 | MUST | codice/infra | |
| P-09 | Zero dati sanitari/PII nei log applicativi; fix `services/muse.py:546` | GDPR Artt. 5, 32 | MUST | codice | |
| P-10 | `KEEP_AUDIO=false` bloccato in prod; auto-purge audio falliti ≤ 24h | GDPR Art. 5; L. 300/1970 | MUST | codice/infra | |
| P-11 | Guardrail Scribe anti-controllo: start manuale, badge "REC", zero diarizzazione/KPI, modo dettatura | Art. 4 L. 300/1970; L. 132/2025 | MUST | codice/processo | ⚖️ |
| P-12 | Consensi granulari in `den_consensi` (IA `R-08`, Scribe/minori, WhatsApp, recall) | GDPR Artt. 6, 7, 9; Garante 55/2019 | MUST | codice | ⚖️ |
| P-13 | Blocco dati sanitari in chiaro su WhatsApp/email; allegati clinici solo cifrati | GDPR Art. 32; prassi Garante | MUST | codice/processo | |
| P-14 | Retention automatica: 10 anni WORM cartella/`R-05`/disclosure; purge chat 12–24m, msg 24m | GDPR Art. 5; D.Lgs. 211/2026 | MUST | codice/infra | |
| P-15 | `eval_draft.py` solo su dati sintetici o anonimizzati irreversibilmente (WP216) | GDPR Artt. 5, 9; WP216 | MUST | processo/codice | |
| P-16 | Incident response breach ≤ 24h, backup cifrati UE + restore test, patch mgmt (`R-10`) | GDPR Artt. 32–34; D.Lgs. 211/2026 | MUST | processo/infra | |
| P-17 | Export integrale tenant a costo zero (JSON/CSV/PDF) + clausole switching 30 gg | Reg. UE 2023/2854 Capo VI | MUST | codice/contratto | |
| P-18 | Kit documentale privacy + DPIA-template + informativa lavoratori Art. 11 L. 132/2025 | GDPR Artt. 13, 35; L. 132/2025 | MUST | processo/contratto | ⚖️ |
| P-19 | Nomina DPO (RPD) Toof con comunicazione Garante prima di M2 (≥ 50 studi) | GDPR Art. 37(1)(c); WP243 | MUST (M2) | processo | ⚖️ |
| P-20 | Pseudonimizzazione PII pre-LLM + KMS per tenant (SHOULD) + Pentest terzo (MUST pre-M2) | GDPR Art. 32; EDPB 01/2020 | SHOULD / MUST | codice/infra/proc. | |

## Numeri per ASSUNZIONI.md (proposte di modifica)
Nessuna modifica ai volumi tecnici di `ASSUNZIONI.md`. Costi compliance/sicurezza per il filone `07` (IVA esclusa): **una tantum M1–M2: 10.500–24.000 €** (validazione privacy/lavoro 3–7 k€, kit DPA/DPIA 3,5–8 k€, pentest iniziale 4–9 k€); **ricorrenti annui: 1–6 k€ (10 studi) · 8,5–16 k€ (50 studi) · 13,5–26 k€ (200 studi) · 22–41 k€ (1.000 studi)** (DPO esterno + pentest annuale + manutenzione legale); ISO 27001 opzionale *12–25 k€ una tantum + 3–6 k€/anno*.

## Input per i filoni a valle
- **04 (AI):** Escludere OpenAI US e Anthropic API diretta; valutare solo OpenAI UE+ZDR (verificare gate Sales +10%), AWS Bedrock UE, Azure OpenAI UE+MAM, Mistral UE+ZDR, self-hosted GPU UE; usare solo dataset sintetici per `eval_draft.py` (`P-15`).
- **05 (Architettura):** Eliminare il proxy dati sanitari via Vercel `rewrites()` (`P-02`); progettare multi-tenancy + RLS (`P-04`), MFA (`P-06`), RBAC 4 ruoli (`P-07`), audit log WORM 24m (`P-08`), archivio WORM 10 anni (`P-14`), export Data Act (`P-17`), fix `muse.py:546` (`P-09`); valutare cloud UE (Scaleway/OVHcloud HDS, Hetzner, AWS UE).
- **06 (Gap) & 07 (Costi):** Stimare effort per `P-02`–`P-17`, `P-20`; inserire in `07` i costi una tantum/ricorrenti del §8.

## Scadenze da aggiungere / aggiornare in SCADENZE.md
- **S-06 (confermare):** EU Data Act Capo VI — **IN VIGORE dal 12/9/2025** (switching e portabilità pienamente applicabili a Toof).
- **S-07 (confermare):** EU Data Act Art. 29 — **12/1/2027**: divieto assoluto di switching/egress fees (export gratuito obbligatorio).
- **S-08 / S-09 (aggiornare):** CRA (Reg. 2024/2847) — **NON applicabile** in architettura pure SaaS (riattivare solo se si introduce app/agente locale).
- **S-10 (aggiornare):** NIS2 (D.Lgs. 138/2024) — **Non applicabile direttamente** finché Toof è micro/piccola impresa (< 50 dip., ≤ 10 M€); monitorare soglia e requisiti supply-chain.
