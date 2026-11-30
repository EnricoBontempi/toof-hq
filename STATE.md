# Toof (AIdentist) — Strategic State

**Obiettivo:** Portare Toof da prototipo single-tenant a SaaS multi-tenant regolamentato, pronto per fatturare e scalare sul mercato italiano, valutando costi reali e necessità di fundraising vs bootstrap.

## Mercato iniziale
- **Target:** Studi dentistici in Italia (design partner iniziale disponibile + codebase già localizzata IT).
- **Posizionamento:** Gestionale AI-native (Scribe + agente operativo) rispetto a incumbenti tradizionali (AlfaDocs, XDent, OrisDent, Swident).

## Baseline Tecnica Attuale (da 00-codebase-snapshot.md)
- **Stack:** Next.js 16 + React 19 (Vercel) → FastAPI monolite Python (Render Free, Frankfurt, 1 istanza) → PostgreSQL + Storage (Supabase). ~75k righe app + ~38k test.
- **DB:** ~70 tabelle SQLAlchemy (48 migrazioni Alembic), **single-tenant** (nessun `studio_id`, nessuna RLS). Auth propria (Argon2 + cookie session).
- **AI:** OpenAI SDK raw (`gpt-4.1-mini` per chat/agent, `gpt-transcribe` per Scribe post-visita). Audio cancellato dopo trascrizione per default. Nessun vector DB.
- **Task asincroni:** Solo FastAPI `BackgroundTasks` (assume 1 processo/istanza, niente code/worker/cron/webhook).
- **Connettori attuali:** Gmail (`readonly` + `send`) e Calendar (`readonly`) già in OAuth 2.0 + PKCE con token cifrati Fernet (ma 1 solo account globale). WhatsApp solo via link `wa.me` manuale. Nessuna integrazione SDI / Sistema TS.

## Roadmap Decisionale
- [ ] **01 — Compliance GDPR Sanitario & Vincoli Italia** (Art. 9 GDPR, ZDR OpenAI/Anthropic, consenso audio, SDI & Sistema TS)
- [ ] **02 — Architettura Multi-Tenant & Infrastruttura** (Shared DB + RLS vs DB-per-tenant, code/worker, hosting EU)
- [ ] **03 — Connettori Zero-Sbattimento** (Google OAuth + CASA Tier 2, Calendar bidirezionale, WhatsApp Cloud API / Embedded Signup)
- [ ] **04 — Economia AI: API vs Open-Weight Self-Hosted** (Costo/studio/mese, GPU vs API, break-even)
- [ ] **05 — Pricing, Piano Costi & Bootstrap vs Fundraising** (Unit economics a 10/50/200 studi, fabbisogno capitale)

## Decisioni Chiuse
*(Nessuna ancora — verrà aggiornato man mano che chiudiamo ogni punto)*
