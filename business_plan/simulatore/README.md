# Toof — Simulatore interattivo del business plan

Applicazione web statica (React + TypeScript + Vite) per esplorare fabbisogno del round, traguardi, conto economico, flussi di cassa, unit economics e analisi di sensibilità del business plan di Toof interamente nel browser.

Nessun backend, nessun Python richiesto a runtime, nessun account e nessun invio di dati a servizi esterni.

## Fonti dei dati (unica sorgente)

Il simulatore non duplica listini o parametri a mano. I dati sono generati automaticamente dalle fonti autorevoli del business plan:

- `../03_costi_dati.csv` (tabelle T1–T12, curve di infrastruttura, AI, connettori, ruoli, compliance, imposte)
- `../04_input.toml` (dizionario, ipotesi illustrative e scenari commerciali)
- `../05_input.toml` (dizionario, proposte PROP, scenari, configurazioni tecniche, sensibilità)

Per rigenerare `src/data/businessPlanData.json` dopo una modifica ai file sorgente:

```bash
npm run sync-data
```

## Comandi locali

Requisiti per lo sviluppo locale: Node.js ≥ 20 e npm ≥ 9 (Python 3.11+ solo per `sync-data` e `verify:python`).

```bash
cd business_plan/simulatore
npm ci                # installa le dipendenze (o npm install)
npm run dev           # avvia il server di sviluppo locale (Vite)
npm run build         # type-check TypeScript + build statica in dist/
npm run preview       # anteprima locale della build statica in dist/
```

## Verifiche

```bash
# 1. Test unitari TypeScript (MT19937, orizzonte round 12/18/24/36/60m, DS, errori bloccanti)
npm test

# 2. Parità completa TypeScript vs Python (30 casi, serie mensili 60m e metriche, tolleranza 1e-6 €)
npm run verify:python
```

La suite `verify:python` confronta direttamente `src/engine/` con `../04_modello.py` e `../05_modello.py` su 30 casi (scenari base/prudente/espansivo, prezzi, fatturazione mensile, SEPA vs carta, cambio provider, utilizzo AI, compensi/coperture, B2 GPU, WS TS/FEA wholesale, referral spento/1/3/intenso fino alla gratuità, capitale insufficiente, orizzonti round 18/24m, input DS e combinazioni non supportate).

## Pubblicazione su Vercel (sito statico)

Il progetto è pronto per il deploy statico su Vercel senza backend (`vercel.json` già configurato):

1. Accedere a [vercel.com](https://vercel.com) → **Add New… → Project**.
2. Importare la repository GitHub `EnricoBontempi/toof-hq` (branch `main`).
3. Impostare **Root Directory** su `business_plan/simulatore`.
4. Verificare le impostazioni di build (rilevate automaticamente da `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Cliccare **Deploy**. Non sono richieste variabili d’ambiente né servizi esterni.

## Struttura del codice

- `scripts/sync_data.py` — genera `src/data/businessPlanData.json` da CSV e TOML.
- `scripts/verify_parity.py` + `scripts/run_ts_cases.ts` — verifica di parità mensile e metrica TS vs Python.
- `src/engine/pythonRandom.ts` — port esatto di CPython MT19937 (`choice`, `sample`).
- `src/engine/costi.ts` — lettore e interpolatori delle curve da `03_costi_dati.csv`.
- `src/engine/modello4.ts` — port fedele del motore commerciale (`04_modello.py`, 23 riconciliazioni).
- `src/engine/modello5.ts` — port fedele del motore economico-finanziario (`05_modello.py`, 39 riconciliazioni).
- `src/engine/roundHorizon.ts` — calcolo dell’orizzonte del round (12–60 mesi), riserva esplicita e confronto con il piano completo.
- `src/engine/simulatorApi.ts` — API serializzabile, sensibilità live, export CSV e link condivisibile `#s=`.
- `src/worker/simWorker.ts` — Web Worker per ricalcolo reattivo e sensibilità non bloccante.
- `src/components/` — interfaccia (Round e Traguardi, Economia del Progetto, Ipotesi, Confronto Scenari, Fonti e Metodologia, grafici SVG).
- `tests/engine.test.ts` — test Vitest con risultati attesi indipendenti dal codice.
