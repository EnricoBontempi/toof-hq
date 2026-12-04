# Passo 7 (rev. 2) — Simulatore operativo del business plan Toof

Data: 4 dicembre 2026 · Stato: **riprogettato e consegnato** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md) · Codice: [simulatore/](./simulatore/) · Guida tecnica: [simulatore/README.md](./simulatore/README.md)

Il simulatore è il **modello operativo aggiornato** di Toof per il primo mercato (studi dentistici italiani indipendenti da 1–3 poltrone; l'espansione Europa/YC/USA appartiene alla fase successiva e non è modellata qui). Funziona interamente nel browser in React + TypeScript + Vite, senza Python, macro o servizi esterni, e non invia mai email né dati all'esterno.

---

## 1. Come aprire il simulatore

```bash
cd business_plan/simulatore
npm ci
npm run build
npm run preview
```

Aprire l'indirizzo stampato da Vite (di default `http://localhost:4173`). Per deploy statico su Vercel, impostare `Root Directory = business_plan/simulatore` (configurazione già pronta in `vercel.json`).

---

## 2. Struttura e principali variabili modificabili

L'interfaccia usa un layout a due colonne — **input a sinistra** e **risultati live a destra** — con etichette in italiano comprensibile (senza sigle tecniche come `FTE`, `ACQ_LAG`, `PROP`, `ILL`, `DS` nelle schermate principali):

1. **Calendario e raccolta:** orizzonte (`12 / 18 / 24 / 36 / 60 mesi`, calcolato solo per l'orizzonte richiesto), mese di lancio commerciale diretto (ipotesi iniziale **mese 4**), mese di raccolta, cassa iniziale, modalità *Calcola fabbisogno* oppure *Capitale disponibile* (con tranche multiple), riserva di sicurezza esplicita e separata dal deficit.
2. **Prezzo e clienti:** canone base **89 €/poltrona/mese** (IVA esclusa), mix 1/2/3 poltrone, pagamento annuale anticipato vs mensile (con eventuale maggiorazione), giorni di incasso, settimane di attivazione, studi pilota, rinnovi/cessazioni/prova e **referral** (1/3 di sconto per 12 mesi per presentato, massimo 3 = gratuità 100%, con convenzioni esplicite su maturazione e utilizzo al rinnovo).
3. **Acquisizione clienti (due modalità esclusive, mai sommate):**
   - **A. Clienti inseriti direttamente:** percorso parametrico senza tetti arbitrari + **editor mese per mese** + eventuale quota referral inclusa nel totale (senza doppio conteggio).
   - **B. Acquisizione per canale:** **outreach email** (bacino modificabile, distinzione tra contatti unici raggiunti e messaggi ripetuti, spesa strumenti esplicita anche 0 €, nessuna spesa pubblicitaria obbligatoria), **visite dirette agli studi**, **canali a pagamento/eventi** (spenti di default) e **passaparola/referral**.
4. **Founder, collaboratori e fornitori:**
   - **Compensi dei founder** (spesa separata e modificabile, anche 0 €).
   - Tabella **Persone e collaboratori** (descrizione/ruolo, numero persone, costo mensile azienda per persona, mese ingresso, mese uscita facoltativo, area): righe aggiungibili, duplicabili ed eliminabili; **tabella vuota = 0 € di spesa aggiuntiva**.
   - Tabella **Fornitori e altre spese** (descrizione, importo, una tantum oppure ricorrente mensile, mese iniziale/finale, categoria, IVA): righe aggiungibili, duplicabili ed eliminabili, senza duplicazioni con le voci tecniche e aziendali base.
5. **Tecnologia e consumi:** provider cloud (`OVH HDS`, `Scaleway HDS`, `AWS Milano`, `AWS Sovereign`, `Hetzner CNPG`, `Render + Supabase`), stack AI (`B1`, `A2`, `A1`, `A3`, `B2`), moltiplicatori volumi/prezzi AI, cambio provider opzionale, connettori SDI/STS (intermediario vs WS TS diretto), WhatsApp, FEA (`Openapi` vs `Wholesale`), conservazione AgID, migrazione, Google CASA e metodo di incasso. I listini provengono da `03_costi_dati.csv`.
6. **Altre spese e impostazioni avanzate:** spese societarie base (costituzione Srl, legale raccolta, commercialista, banca, strumenti AI di sviluppo founder), kit GDPR/contratti, manutenzione privacy/fiscale e **misure prudenziali opzionali** (polizza RC prodotto, pentest, DPO, ISO 27001, MDR) mai imposte come obblighi; fiscalità IRES/IRAP, regime IVA, dilazione fornitori e scaglionamento buste paga nella sezione avanzata.

---

## 3. Differenze intenzionali rispetto al vecchio modello (Excel e Python)

I file precedenti (`Toof_Business_Plan.xlsx`, `04_modello.py`, `05_modello.py`) **non sono stati riscritti** e restano solo come riferimento storico: **non vanno presentati come equivalenti** al nuovo simulatore. Ecco le assunzioni superate:

| Area | Vecchio modello (Excel / Python) — superato | Nuovo simulatore (modello operativo aggiornato) |
|---|---|---|
| **Mese di lancio** | Ricavato automaticamente da effort M1/M2, 2,5 FTE e durata minima piloti (mese 9). | Input diretto modificabile (base **mese 4**), nessuno slittamento automatico. |
| **Sviluppo e team** | Assunzioni automatiche di sviluppatori, SRE, MLOps, data ops, assistenza e SDR su formule di carico. | Sviluppo svolto dai 3 founder con AI; nessuna assunzione automatica; tabella libera **Persone e collaboratori** (vuota = 0 €). |
| **Compensi e disponibilità founder** | Collegati a capacità FTE (`FON_CAPACITA_FTE`) e ripartizione ore. | Spesa mensile separata e modificabile; nessuna stima di produttività/disponibilità personale. |
| **Budget commerciale e canali** | Marketing fisso/variabile preimpostato (`ACQ_FISSO`, `ACQ_CAC_VAR`); imbuto non collegato ai costi. | Budget commerciale azzerabile (0 €); modalità B completa con outreach email (unici vs messaggi), visite dirette, canali a pagamento e referral. |
| **Alternative cloud / AI / connettori** | Il cambio provider o B2 attivava ore esterne di sviluppo e carichi SRE/MLOps automatici. | Aggiorna i soli costi di listino/consumo (e GPU/egress) senza introdurre personale o ritardi nascosti. |
| **Conformità e normativa** | RC prodotto, pentest esterno, DPO da 50 studi e pareri completi attivi di default. | Distinzione documentata tra obblighi verificati (GDPR artt. 13/14/28/30, fisco/IVA, Data Act) e misure prudenziali opzionali (D.Lgs. 211/2026 non impone polizza RC; GDPR art. 37 senza soglia DPO; art. 32 non impone pentest esterno). |
| **Orizzonte, motore e prestazioni** | Simulazione studio per studio sempre su 60 mesi + 24 sensibilità automatiche a ogni modifica; grafico cassa legato al capitale 60m. | Motore deterministico per coorti mensili aggregate $O(T^2)$ sul solo orizzonte richiesto; grafico cassa sincronizzato al capitale e all'orizzonte scelti; sensibilità avviata solo su richiesta. |

---

## 4. Verifiche eseguite e prestazioni misurate

### 4.1 Test automatici del motore (`npm test` — Vitest: 11/11 superati)
Verificate tutte le 7 riconciliazioni interne (acquisizioni, ricavi/risconti, cassa senza raccolta, capitale applicato, uso fondi, fabbisogno = deficit + riserva, punto di minimo sul grafico) sui casi richiesti:
1. Zero collaboratori → 0 € spesa aggiuntiva.
2. Collaboratore da 1.000 €/mese dal mese 5 → 0 € nei mesi 1–4, 1.000 €/mese dal mese 5.
3. Fornitore da 10.000 € una tantum al mese 3 → una sola uscita al mese 3.
4. Lancio al mese 4 accettato direttamente senza costi o slittamenti automatici.
5. Nessun cliente → 0 € ricavi e incassi, spese impostate preservate.
6. Pagamento annuale anticipato vs mensile → ricavi maturati identici sui 12 mesi, incassi e risconti passivi riconciliati al centesimo.
7. Nessun doppio conteggio tra acquisizione diretta, canali e referral (incl. email 1.000 contatti unici vs 3.000 messaggi inviati con esaurimento bacino).
8. Cambio provider cloud (OVH → AWS Milano) e stack AI (B1 → A3) → aggiornamento costi senza personale o ritardi; valore sconosciuto (B2 su AWS senza prezzo GPU) bloccato esplicitamente come dato mancante (mai 0 silenzioso).
9. Riconciliazione capitale/saldo/grafico su 12, 18 e 24 mesi + modalità capitale disponibile con esaurimento.
10. Benchmark prestazioni con migliaia di studi.
11. Serializzazione e ripristino URL condivisibile `#v2=`.

### 4.2 Prestazioni reali misurate (Node/V8, media su 50 esecuzioni)
- **Piano Base 12 mesi:** `1,53 ms` (p95 `4,08 ms`)
- **Piano Base 24 mesi:** `1,83 ms` (p95 `3,66 ms`)
- **60 mesi con ~24.710 studi attivi:** `4,93 ms` (p95 `12,84 ms`)
- **60 mesi con ~98.824 studi attivi:** `5,40 ms` (p95 `8,42 ms`)
- **Analisi di sensibilità su richiesta (14 varianti) — Base 24 mesi:** `25,78 ms`
- **Analisi di sensibilità su richiesta (14 varianti) — 60 mesi, 24.710 studi:** `70,39 ms`

### 4.3 Verifiche nel browser reale (Chromium headless su `dist/`)
Verificati con **0 errori in console / runtime**:
- caricamento iniziale desktop (1440×900) senza overflow e senza sigle tecniche nelle schermate principali (`7/7 controlli`);
- cambio orizzonte `24m → 12m → 18m → 24m` con aggiornamento sincronizzato di KPI, grafico cassa e righe tabella mensile;
- modifica lancio `m4 → m6` con ricalcolo immediato del fabbisogno;
- aggiunta collaboratore (1.000 €/mese dal mese 5: m4 invariato, m5 aggiornato), duplicazione ed eliminazione con ritorno esatto al valore base;
- aggiunta fornitore (10.000 € una tantum al mese 3) con aumento immediato del fabbisogno;
- cambio provider cloud (OVH → AWS Milano);
- modalità capitale disponibile (40.000 € → esaurimento segnalato al mese 4, 3/24 mesi finanziati, capitale mancante riconciliato all'euro);
- passaggio ad acquisizione per canale (outreach email con contatti unici e messaggi) e avvio su richiesta dell'analisi di sensibilità (14 varianti);
- navigazione in Confronto Scenari e Fonti/Regole/Differenze;
- verifica layout mobile (390×844) senza overflow orizzontale.

---

## 5. Limiti rimasti

1. **Ipotesi di mercato non validate:** rampa di acquisizione, conversioni da email/visite, rinnovi e quota referral restano ipotesi esplorative fino alla raccolta di dati commerciali reali (0 clienti paganti documentati).
2. **Modello deterministico aggregato per coorti:** i conteggi di studi/referral sono espressi in valore continuo (es. `12,4` studi) per garantire velocità <10 ms anche a decine di migliaia di studi; su portafogli piccolissimi (1–5 studi) l'arrotondamento per singolo studio può produrre piccole differenze temporali rispetto a una simulazione discreta.
3. **Stime di consumo AI e volumi clinici:** i consumi per studio da 1/2/3 poltrone derivano dalle stime delle ricerche (`03_costi_dati.csv`) e andranno aggiornati con la telemetria reale dei primi studi pilota.
4. **Fiscalità semplificata:** IRES/IRAP e liquidazione IVA seguono le regole ordinarie Srl italiane (da validare con il commercialista per eventuali agevolazioni startup innovativa, crediti d'imposta o rimborso IVA).
5. **Deploy pubblico:** la build statica `dist/` è verificata in locale; l'URL pubblico su Vercel va collegato dall'account Vercel dei founder.
