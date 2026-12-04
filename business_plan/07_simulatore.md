# Passo 7 — Simulatore interattivo del business plan

Data: 4 dicembre 2026 · Stato: **consegnato, da discutere** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md) · Codice: [simulatore/](./simulatore/) · Guida operativa: [simulatore/README.md](./simulatore/README.md)

Il simulatore interattivo trasforma il motore approvato dei passi 4–5 (`04_modello.py` e `05_modello.py`) in un’applicazione web statica in lingua italiana che ricalcola interamente nel browser in TypeScript, senza Python, terminale, backend o invio di dati a servizi esterni.

Gli scenari mostrati restano costruiti su ipotesi dichiarate (proposte `PROP`, ipotesi `P`, valori illustrativi `ILL`): **non sono previsioni di vendita**, e gli importi del round restano risultati di scenario, non raccomandazioni automatiche.

---

## 1. Cosa funziona

### Motore di calcolo nel browser (`simulatore/src/engine/`)
- **Port fedele del modello Python approvato (passi 4–5):** nessuna approssimazione a valore atteso ereditata dall’Excel. Il simulatore segue ogni singolo studio, applica l’arrotondamento a resto cumulato, preserva esattamente il generatore pseudocasuale `MT19937` di CPython (`pythonRandom.ts`, con `choice` e `sample` identici bit-per-bit) e l’ordine delle operazioni mensili.
- **Premi referral per singolo presentatore:** tetto su finestra mobile di 12 mesi (`REF_TETTO`), coda crediti, finestre, rimborso, proroga e decadenze riprodotti fedelmente, eliminando lo scarto (~14% sul capitale) osservato sull’Excel nel caso intenso fino alla gratuità.
- **Fonte unica dei dati:** `scripts/sync_data.py` genera `src/data/businessPlanData.json` direttamente da `03_costi_dati.csv` (341 righe), `04_input.toml` (58 chiavi) e `05_input.toml` (91 chiavi). Nessun listino duplicato a mano.
- **Riconciliazioni interne attive ad ogni calcolo:** 23 riconciliazioni commerciali + 39 riconciliazioni economico-finanziarie e patrimoniali (stato patrimoniale in equilibrio ogni mese, K-19 referral, coorti riconciliate con il conto economico).
- **Reattività con Web Worker:** il calcolo primario (scenario attivo e confronto) gira su un Web Worker dedicato (risposta in ~10–120 ms), mentre la suite completa di sensibilità (24 casi univariati) gira in modo asincrono su un secondo worker con debounce, senza mai bloccare slider o interfaccia.

### Interfaccia e aree funzionali
1. **Round e Traguardi (`RoundTab.tsx`):**
   - orizzonte del round modificabile (`12 / 18 / 24 / 36 / 60 mesi` o slider continuo);
   - capitale necessario entro l’orizzonte con **deficit** e **riserva** sempre separati;
   - criterio di riserva esplicito e visibile (`mesi_uscite`, `importo` fisso oppure nuova alternativa esplicita `margine_pct` sul deficit — mai sommati implicitamente);
   - etichettatura rigorosa: un fabbisogno su orizzonte senza pareggio **non viene mai chiamato «capitale fino al pareggio»**;
   - confronto diretto con il fabbisogno dell’intero piano (60 mesi) e delta residuo;
   - modalità **Capitale disponibile** con importo, mese e tranche multiple: mostra mesi finanziati, mese di esaurimento, zona non finanziata sul grafico e valuta clienti/MRR/traguardi **solo fino all’ultimo mese finanziato**;
   - grafico cassa/zero/riserva/orizzonte, ripartizione uso dei fondi per periodo, tabella traguardi e top leve di sensibilità.
2. **Economia del Progetto (`EconomyTab.tsx`):**
   - distinzione esplicita tra **studi serviti**, **clienti commerciali** (esclusi piloti) e **studi con canone positivo**;
   - distinzione tra **ricavi maturati**, **fatturato netto**, **incassi netti IVA inclusa**, **IVA** e **risconti passivi** (servizio già fatturato da erogare);
   - grafici clienti/MRR e ricavi/costi/EBITDA/netto;
   - conto economico annuale (A1–A5 + totale) con margine lordo con e senza FEA rifatturata;
   - unit economics per coorte (CAC, LTV marginale/B/A, LTV/CAC, payback economico, di cassa e di cassa con accantonamento) con selettore Convenzione B / Convenzione A (K-19) e avviso premi futuri;
   - pareggi, tornado di sensibilità (su piano 60m o orizzonte round), saldi patrimoniali fine piano e tabella mensile completa (60 mesi con colonna «Mese finanziato»).
3. **Ipotesi (`HypothesesPanel.tsx`):**
   - pannello semplice con le leve ad alto impatto + 9 sezioni avanzate richiudibili (prezzo e mix 1/2/3 poltrone; acquisizioni, rinnovi e piloti; incassi, insoluti e rimborsi; referral avanzato; AI, cloud e cambi configurazione; servizi inclusi/rifatturati/diretti; sviluppo, personale e compensi; vendita, compliance, MDR e imposte; date, capitale e riserva);
   - unità di misura, descrizione breve e badge di stato dell’evidenza (`V`, `S`, `R`, `P`, `PROP`, `ILL`, `D`, `DV`, `0S`, `DS`) su ogni controllo;
   - blocco esplicito su input `DS` mancanti (mai trasformati in zero), su inizio diverso da gennaio e sulle combinazioni non supportate del modello Python.
4. **Interazione e condivisione:**
   - preset `Prudente` / `Base` / `Espansivo` e `Personalizzato`;
   - duplicazione e confronto affiancato di due scenari (`CompareTab.tsx`, con delta KPI e grafici sovrapposti);
   - salvataggio locale in `localStorage`, ripristino, esportazione/importazione JSON, link condivisibile nell’hash URL (`#s=...`), esportazione CSV mensile (`;`);
   - sezione dedicata **Fonti e Metodologia** (`SourcesTab.tsx`) con legenda evidenze, stato live delle 62 riconciliazioni e tabella ricercabile di `03_costi_dati.csv`.

---

## 2. Verifiche eseguite

### 2.1 Confronto TypeScript vs Python (`npm run verify:python`)
**Esito: 30/30 casi superati** · **30.984 punti mensili verificati** · **tolleranza `1e-06 €`** (stessa aritmetica IEEE-754 e stesso PRNG MT19937: nessuna tolleranza allargata per assorbire errori di traduzione).

| Caso | Capitale K (Python) | Capitale K (TS) | Mese minimo | Serie mensili (60m) e coorti |
|---|---:|---:|---|---|
| `base` (incl. orizzonti 12/18/24/36/60m) | 1.501.552,05 € | 1.501.552,05 € | m41 | Coincidenza ≤ 1e-6 € |
| `prudente` (incl. orizzonti 18/24/60m) | 2.046.185,96 € | 2.046.185,96 € | m60 | Coincidenza ≤ 1e-6 € |
| `espansivo` (incl. orizzonti 18/24/60m) | 1.176.382,48 € | 1.176.382,48 € | m29 | Coincidenza ≤ 1e-6 € |
| `prezzo_70` / `prezzo_110` | 2.111.964,31 € / 1.271.470,54 € | identici | m51 / m39 | Coincidenza ≤ 1e-6 € |
| `annuale_mensile` (12m pagato mensilmente) | 2.334.378,52 € | 2.334.378,52 € | m52 | Coincidenza ≤ 1e-6 € |
| `incasso_carta` (carta vs SEPA) | 1.553.749,46 € | 1.553.749,46 € | m42 | Coincidenza ≤ 1e-6 € |
| `cfg_b_aws_a3` / `cfg_c_scaleway_a2` | 1.866.655,51 € / 1.486.276,26 € | identici | m49 / m41 | Coincidenza ≤ 1e-6 € |
| `cambio_aws_m36` (OVH → AWS m36) | 1.455.556,82 € | 1.455.556,82 € | m39 | Coincidenza ≤ 1e-6 € |
| `ai_vol_15` / `ai_prz_13` | 1.612.466,68 € / 1.524.151,60 € | identici | m42 / m41 | Coincidenza ≤ 1e-6 € |
| `fon_0` / `fon_5000` | 1.051.782,22 € / 2.019.835,81 € | identici | m39 / m49 | Coincidenza ≤ 1e-6 € |
| `svi_esterno` / `svi_founder` | 1.878.307,04 € / 888.043,37 € | identici | m41 / m39 | Coincidenza ≤ 1e-6 € |
| `b2_m49` / `b2_abbandono_m36` (impegno GPU) | 1.501.552,05 € / 1.557.278,05 € | identici | m41 / m42 | Coincidenza ≤ 1e-6 € |
| `ws_fea_m37` (WS TS + FEA wholesale) | 1.485.880,48 € | 1.485.880,48 € | m41 | Coincidenza ≤ 1e-6 € |
| `ref_spento` | 1.475.616,21 € | 1.475.616,21 € | m39 | Coincidenza ≤ 1e-6 € |
| `ref_1_studio` / `ref_3_e_tetto` (4° escluso) | serie 24m M4 | identiche | — | Coincidenza ≤ 1e-6 € |
| `ref_intenso_gratuita` (100%×12m, 30% ref.) | 1.576.829,49 € | 1.576.829,49 € | m42 | Coincidenza ≤ 1e-6 € (Excel: 1.793.430 €) |
| `capitale_insufficiente_750k` (orizz. 18/24/36m) | 1.501.552,05 € | 1.501.552,05 € | m41 (esaur. m26) | Coincidenza ≤ 1e-6 € |
| `ds_dizionario_p5` | 32 DS rilevati | 32 DS rilevati | — | Stesso elenco DS |
| 5 combinazioni errate / non supportate | eccezioni bloccanti | stesse eccezioni | — | `InputErrato` / `NonSupportato` |

### 2.2 Verifiche indipendenti dell’orizzonte del round (`npm test`, Vitest)
**Esito: 9/9 test superati** in `tests/engine.test.ts`:
- calcolo a mano indipendente di deficit, riserva (`mesi_uscite`, `importo`, `margine_pct` sostitutivo e mai sommato) e capitale sugli orizzonti 12, 18, 24, 36 e 60 mesi;
- verifica che in assenza di pareggio (es. Base a 24m o Prudente a 60m) l’etichetta non chiami mai il fabbisogno «capitale fino al pareggio»;
- verifica che in modalità capitale disponibile (500 k€ a m1, esaurimento a m16) clienti, MRR e traguardi si fermino all’ultimo mese finanziato (m15) e i traguardi successivi siano marcati «non finanziato»;
- riconciliazione esatta dell’uso dei fondi entro `T` mesi con `−cassa_senza_capitale[T]`;
- verifica di `DS` bloccanti, inizio diverso da gennaio e 3 referral + 4° escluso dal tetto.

### 2.3 Verifiche nel browser reale (Chromium headless su `dist/`)
Verificati sulla build statica servita da `vite preview` con zero errori in console e zero eccezioni JS:
- caricamento iniziale (Base 60m = 1.501.552 €, 24m = 997.871 €, 39/39 riconciliazioni);
- cambio scenario (`Prudente` → 2.046.186 €, `Espansivo` → 1.176.382 €, `Base`);
- modifica input live (prezzo 89 → 70 € ricalcola 2.111.964 €);
- generazione e ripristino da link condivisibile `#s=...` in sessione pulita;
- persistenza `localStorage` al ricaricamento pagina e ripristino del preset;
- modalità capitale disponibile (500 k€ → 15 mesi finanziati, esaurimento m16);
- navigazione nelle aree Economia del Progetto, Duplica & Confronto Scenari e Fonti/Metodologia;
- comportamento con input `DS` (`FON_COMP = DS` blocca i risultati) e data non ammessa (`CAL_INIZIO = 2027-03` mostra spiegazione bloccante);
- layout desktop (1440px) e mobile (390px) senza overflow orizzontale.

---

## 3. Limiti materiali

1. **Natura delle ipotesi:** rampa vendite, conversione piloti, quota referral (`ILL`) e 32 voci operative/commerciali (`PROP`) restano ipotesi non validate da vendite reali (0 clienti paganti documentati); il simulatore consente di esplorarle, non le valida.
2. **Vincoli ereditati dal motore Python (passi 4–5):** inizio del piano vincolato a gennaio (`AAAA-01`); orizzonte multiplo di 12 mesi; `INC_DECORRENZA = firma`, `CON_RINNOVO = passaggio_mensile`, `EXP_POLT ≠ 0`, tetto referral in euro e `proroga + finestre` restano non supportati e bloccati con messaggio esplicito; modalità acquisizione ad imbuto (`ACQ_MODO = imbuto`) non integrata nei costi del passo 5 (mancano costi per contatto e quota partner).
3. **Coperture avanzate nel pannello UI:** nel pannello delle ipotesi la copertura dello sviluppo è selezionabile tra interna/founder/esterna/non retribuita; le tabelle a due fasi per SRE, onboarding, assistenza e vendita restano attive nel motore (identiche a `05_input.toml`) e modificabili via importazione JSON dello scenario, senza esporre nell’interfaccia decine di campi di quote di copertura simultaneamente.
4. **Anteprima online:** in questo ambiente non è presente una sessione autenticata Vercel CLI; il progetto statico è pronto e verificato in build, ma non è stato creato un deploy pubblico automatico.

---

## 4. Come aprirlo e pubblicarlo

**URL pubblico:** non ancora pubblicato (nessun CLI/token Vercel configurato nell’ambiente di sviluppo).

### Apertura in locale (build statica verificata)
```bash
cd business_plan/simulatore
npm ci
npm run build
npm run preview
```
Aprire l’indirizzo locale stampato da Vite (di default `http://localhost:4173`).

### Pubblicazione su Vercel (statico, gratuito, zero backend)
1. Su [vercel.com](https://vercel.com), selezionare **Add New… → Project** e collegare `EnricoBontempi/toof-hq` (branch `main`).
2. Impostare **Root Directory** = `business_plan/simulatore`.
3. Confermare `Framework: Vite`, `Build Command: npm run build`, `Output Directory: dist` (già dichiarati in `business_plan/simulatore/vercel.json`) e avviare **Deploy**.
