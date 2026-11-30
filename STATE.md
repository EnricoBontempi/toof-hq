# Toof (AIdentist) — Strategic State

**Ultimo aggiornamento:** 2026-11-30 · **Fase:** Ondata 0 (coordinamento) completata in bozza → in attesa di validazione di `ASSUNZIONI.md` per lanciare l'Ondata 1.

**Obiettivo:** Portare Toof da prototipo single-tenant a SaaS multi-tenant regolamentato, pronto per fatturare e scalare sul mercato italiano, valutando costi reali e necessità di fundraising vs bootstrap.

## Mercato iniziale
- **Target:** Studi dentistici in Italia (46.953 studi attivi, fonte ANDI 2024; design partner iniziale disponibile + codebase già localizzata IT).
- **Posizionamento:** Gestionale AI-native (Scribe + agente operativo) rispetto agli incumbent (XDENT, OrisDent, Windent, AlfaDocs, UNO).

## Baseline Tecnica Attuale (da 00-codebase-snapshot.md)
- **Stack:** Next.js 16 + React 19 (Vercel) → FastAPI monolite Python (Render Free, Frankfurt, 1 istanza) → PostgreSQL + Storage (Supabase). ~75k righe app + ~38k test.
- **DB:** ~70 tabelle SQLAlchemy (48 migrazioni Alembic), **single-tenant** (nessun `studio_id`, nessuna RLS). Auth propria (Argon2 + cookie session).
- **AI:** OpenAI SDK raw (`gpt-4.1-mini` per chat/agent, `gpt-transcribe` per Scribe post-visita). Audio cancellato dopo trascrizione per default. Nessun vector DB.
- **Task asincroni:** Solo FastAPI `BackgroundTasks` (assume 1 processo/istanza, niente code/worker/cron/webhook).
- **Connettori attuali:** Gmail (`readonly` + `send`) e Calendar (`readonly`) in OAuth 2.0 + PKCE con token cifrati Fernet (1 solo account globale). WhatsApp solo via link `wa.me` manuale. Nessuna integrazione SDI / Sistema TS.

## Piano di lavoro
`PLAN.md` v2 **approvato** (2026-11-30). Cartelle `research/00`–`07` create.

| Ondata | Filoni | Stato |
|---|---|---|
| 0 | 00 Coordinamento — `ASSUNZIONI`, `DECISIONI`, `SCADENZE`, `TEMPLATE` | ✅ bozza v1 — **ASSUNZIONI da validare** |
| 1 | 01 Vincoli legali · 02 GDPR e sicurezza · 03 Fisco e obblighi clinici · 04 AI (parte neutra) | ⏳ in attesa di validazione ASSUNZIONI |
| G1 | Perimetro: destinazione d'uso, fornitori ammessi, moduli obbligatori | — |
| 2 | 04 AI (chiusura) · 05 Architettura e connettori | — |
| G2 | Design: tenant, hosting, stack AI, connettori v1 | — |
| 3 | 06 Gap analysis e stima | — |
| 4 | 07 Costi e verdetto | — |
| G3 | Bootstrap o raccolta | — |

## Numeri fissati (da `research/00-coordinamento/ASSUNZIONI.md` v1)
- **Profilo base = studio Medio (3–4 poltrone):** 22 visite/giorno · 77 h audio Scribe/mese · 73 turni agente/giorno · 220 fatture/mese · ~600 messaggi in uscita/mese · ~3 GB documenti/anno.
- **Stress = studio Grande (5+ poltrone):** 45 visite/giorno · 216 h audio/mese · 164 turni/giorno.
- **Scenari di scala:** 10 · 50 · 200 · 1.000 studi.
- **Baseline AI:** `gpt-6.1-terra` ($1/$5 per 1M token, +10% su endpoint UE) · STT `gpt-transcribe` (~$0,0045/min) · endpoint `eu.api.openai.com`. Cambio 1 € = 1,11 USD.

## Decisioni Chiuse
Registro completo: `research/00-coordinamento/DECISIONI.md`.
- **D-000** Si lavora e si pubblica direttamente su `main`.
- **D-001** PLAN v2 approvato, struttura cartelle creata.
- **D-002** Nessun agente locale per imaging/periferiche (prodotto 100% cloud).
- **D-003** Scenari 10/50/200/1.000 studi.
- **D-004** `ASSUNZIONI.md` solo parametri oggettivi; capitale del fondatore solo in 07 al G3.
- **D-005** Profili Piccolo / Medio (base) / Grande (stress).
- **D-006** Baseline di calcolo `gpt-6.1-terra` + `gpt-transcribe` su endpoint UE (non è il verdetto di 04).
- **D-007** Cambio 1 € = 1,11 USD.
- **D-008** Prezzo 1.000/1.200/1.500 €/anno solo come sensibilità in 07.

## Aperti prima dell'Ondata 1
- Validazione di `ASSUNZIONI.md` da parte del fondatore (volumi reali del design partner, se disponibili).
- Cancellazione del branch remoto `claude/friendly-keller-i4p56t`: bloccata dal proxy della sessione cloud, da fare a mano su GitHub.
