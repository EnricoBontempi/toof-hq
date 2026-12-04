# Toof — Simulatore Business Plan (v2)

Applicazione web statica (React + TypeScript + Vite) che funziona interamente nel browser, senza Python, macro, backend o invio di dati/email a servizi esterni.

È il **modello operativo aggiornato** del business plan di Toof per il mercato iniziale (studi dentistici italiani indipendenti da 1–3 poltrone).

> **Nota sui file storici Excel e Python:** `../Toof_Business_Plan.xlsx`, `../04_modello.py` e `../05_modello.py` appartengono alla versione precedente del modello (sviluppo tramite FTE/sviluppatori esterni, lancio derivato da vecchie stime di effort al mese 9, assunzioni automatiche per carichi, budget commerciale preimpostato, 60 mesi fissi). Non sono equivalenti a questo simulatore; il dettaglio delle differenze intenzionali è documentato in `../07_simulatore.md` e nella sezione **Fonti, Regole e Differenze** dell'interfaccia.

## Apertura in locale

Requisiti: Node.js ≥ 20 e npm ≥ 9.

```bash
cd business_plan/simulatore
npm ci          # oppure npm install
npm run build   # type-check TypeScript + build statica in dist/
npm run preview # avvia la preview locale (di default http://localhost:4173)
```

Per lo sviluppo interattivo con hot-reload:

```bash
npm run dev
```

## Verifiche automatiche

```bash
npm test        # 11 test Vitest (regole operative, riconciliazioni, prestazioni 5.000+ studi)
```

## Sincronizzazione listini tecnici

I listini di infrastruttura cloud, AI, connettori, tariffe di incasso e aliquote provengono da `../03_costi_dati.csv` (importati in `src/data/businessPlanData.json`). Dopo eventuali aggiornamenti del CSV:

```bash
npm run sync-data
```

## Pubblicazione statica (Vercel)

Il progetto è pronto per deploy statico gratuito su Vercel (`vercel.json` già configurato):
- **Root Directory:** `business_plan/simulatore`
- **Framework:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

## Struttura del codice

- `src/engine/types.ts` — tipi completi di input, tabelle collaboratori/fornitori, canali e output.
- `src/engine/presets.ts` — scenari iniziali (Base, Prudente, Crescita rapida) con lancio al mese 4, 0 collaboratori/fornitori di default e crescita senza tetti arbitrari.
- `src/engine/costi.ts` — lettore e interpolatori delle curve verificate/stimate da `03_costi_dati.csv`.
- `src/engine/model.ts` — motore deterministico a coorti mensili aggregate $O(T^2)$ (solo l'orizzonte richiesto, <5 ms anche con decine di migliaia di studi), 7 riconciliazioni interne e analisi di sensibilità su richiesta.
- `src/engine/serialization.ts` — salvataggio JSON, esportazione CSV e link condivisibile `#v2=`.
- `src/worker/simWorker.ts` — Web Worker con scarto delle richieste superate (`reqId`).
- `src/components/` — `InputsSidebar.tsx` (6 sezioni a sinistra), `OverviewPanel.tsx`, `EconomicsPanel.tsx`, `ComparePanel.tsx`, `SourcesPanel.tsx`, `Charts.tsx`.
- `tests/engine.test.ts` — suite Vitest di verifica funzionale, contabile e prestazionale.
