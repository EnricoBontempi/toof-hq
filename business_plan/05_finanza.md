# Passo 5 — Conto economico, cassa, finanziamento e metriche

Aggiornato: 3 dicembre 2026. Stato: consegnato, da discutere.

Il passo 5 collega i clienti e i ricavi del passo 4 ai costi del passo 3. Calcola conto economico e cassa mese per mese, poi il capitale necessario, l'uso dei fondi, i traguardi, il pareggio e le metriche. **I numeri sono scenari costruiti su ipotesi dichiarate, non previsioni**: piloti, rampa di vendita, quota referral e capacità del passo 4 sono illustrativi (ILL); 32 valori del passo 5 sono proposte (PROP) per voci senza dato.

## 1. File e comandi

| File | Contenuto |
|---|---|
| [05_input.toml](./05_input.toml) | Input economici, separati dal codice: dizionario (valori di `02`/`03`, DS dove mancano), proposte PROP, scenari, configurazioni tecniche, capitale disponibile, sensibilità. Ogni input ha valore, natura e nota |
| [05_modello.py](./05_modello.py) | Motore: calendario, coperture e personale, costi per voce, conto economico, cassa, IVA, imposte, stato patrimoniale, finanziamento, uso dei fondi, metriche. Importa `04_modello.py` (nessun secondo motore commerciale) e legge i costi solo da `03_costi_dati.csv` |
| [05_verifiche.py](./05_verifiche.py) | 93 verifiche con risultati attesi calcolati a mano |
| [05_output/](./05_output/) | `riepilogo.md`; per scenario `_mensile.csv` (84 colonne), `_annuale.csv`, `_voci.csv`, `_coorti_metriche.csv`; `confronti.csv` (scenari, configurazioni, sensibilità) |

```bash
python3 business_plan/05_modello.py
```

```bash
python3 business_plan/05_verifiche.py
```

Il primo comando esegue i tre scenari, il caso con dati incompleti, 6 configurazioni e 24 sensibilità (≈15 secondi). `python3 business_plan/05_modello.py base` esegue un solo scenario. I CSV usano `;` e il punto decimale: sono pronti per l'Excel del passo 6, che può rileggere le stesse colonne.

## 2. Le risposte, in breve

Valori degli scenari (dettaglio in [05_output/riepilogo.md](./05_output/riepilogo.md)). Raccolta a gennaio 2027 (m1), riserva di 6 mesi di uscite.

| | Prudente | Base | Espansivo |
|---|---:|---:|---:|
| Lancio commerciale | m10 (ott. 2027) | m8 (ago. 2027) | m7 (lug. 2027) |
| Deficit massimo di cassa senza raccolta | 1,52 M€ (m60, ancora in calo) | 0,96 M€ (m41) | 0,69 M€ (m29) |
| Riserva | 0,52 M€ | 0,54 M€ | 0,48 M€ |
| **Capitale K (deficit + riserva)** | **2,05 M€ — solo fino a m60** | **1,50 M€** | **1,18 M€** |
| Pareggio EBITDA (3 mesi consecutivi) | non raggiunto | m54 | m45 |
| Pareggio di cassa (flusso operativo 12 mesi ≥ 0, stabile) | non raggiunto | m50 | m36 |
| Studi serviti a fine A5 · MRR | 299 · 50 k€ | 991 · 165 k€ | 2.754 · 451 k€ |
| Ricavi A5 · EBITDA A5 | 0,62 M€ · −0,31 M€ | 1,98 M€ · +0,11 M€ | 5,28 M€ · +1,41 M€ |
| Margine lordo A5 (senza FEA rifatturata) | 41% (54%) | 53% (67%) | 61% (74%) |
| Cassa a fine piano con K | 0,52 M€ (= riserva) | 1,09 M€ | 3,74 M€ |

1. **Quanto e quando.** Il capitale serve dal primo mese: senza raccolta la cassa è negativa da m1 in tutti gli scenari, perché non ci sono spese prima della raccolta (`FIN_PRE = vietate`) e lo sviluppo parte con la raccolta. Il fabbisogno cresce fino al minimo di cassa (m41 nel base). Nel prudente la cassa scende ancora a fine piano: 2,05 M€ coprono solo i 60 mesi e non bastano oltre.
2. **Come si spendono.** Nel base, fino al minimo di cassa (m41), le uscite sono 2,41 M€ e gli incassi 1,45 M€. Le uscite si ripartiscono in: COGS 0,61 · sviluppo 0,53 · G&A 0,42 (di cui compensi dei founder 0,37) · vendita 0,40 · attivazione 0,21 · IVA e imposte 0,13 · compliance 0,11 M€ (§7).
3. **Traguardi (base).** Fine M1 m4 (assorbiti 0,13 M€); piloti m5; lancio m8 (0,29 M€); 100 studi m24 (0,71 M€); 200 studi m33; MRR 50 k€ m40; minimo di cassa m41 (0,96 M€); pareggio di cassa m50; pareggio EBITDA m54.
4. **Pareggio.** Il pareggio di cassa precede quello economico perché i canoni annuali si incassano in anticipo. A fine piano il base ha 0,99 M€ di servizio già fatturato da erogare (risconti passivi): la cassa finale non è utile.
5. **Margini.** Il margine lordo è negativo nel primo anno (costi fissi di infrastruttura e operations su pochi studi). Poi sale al 53% nel base in A5, ma la FEA rifatturata senza ricarico pesa 0,42 M€ su ricavi e COGS: sui soli canoni il margine è 67%.
6. **Cosa sposta di più il capitale** (base 1,50 M€, una variabile alla volta, §9):
   - canone annuale fatturato mensilmente +0,83 M€;
   - costi commerciali raddoppiati +0,82 M€;
   - prezzo 70 € +0,61 M€; prezzo 110 € −0,23 M€;
   - scenario MDR +0,60 M€;
   - compensi dei founder: 5.000 €/mese +0,52 M€; nessun compenso −0,45 M€;
   - sviluppo esterno +0,38 M€; AWS + A3 +0,37 M€; lancio +6 mesi +0,30 M€;
   - firme −50% +0,28 M€.

   Le firme +50% cambiano poco il capitale (−0,03 M€) perché anticipano il pareggio, ma aumentano prima le spese.
7. **Dato un capitale, fin dove si arriva** (base, tutto a m1):

   | Capitale | Risultato |
   |---|---|
   | 0,5 M€ | Sotto zero a m16, con 46 studi |
   | 0,75 M€ | Sotto zero a m26, con 122 studi |
   | 1,0 M€ | Mai sotto zero, ma sotto la riserva da m15 |
   | 1,5 M€ | Mantiene la riserva salvo 1,6 k€ |

   Tabella completa per i tre scenari in `riepilogo.md` §3.

## 3. Calendario e scelte tecniche

Il calendario si calcola **prima** di eseguire il motore del passo 4. Il passo 4 riceve le date come input. Il capitale non retroagisce sui flussi, quindi non c'è circolarità fra lancio, raccolta e costi.

| Grandezza | Regola | Base |
|---|---|---|
| Inizio dello sviluppo retribuito | `CAL_SVI_INIZIO` = mese di raccolta (oppure un mese inserito; prima della raccolta con `FIN_PRE = vietate` è segnalato non realizzabile) | m1 |
| Durata M1 | max(`CAL_M1_MIN_MESI`, ⌈effort M1 × `SVI_EFFORT_MOLT` / (`SVI_FTE` × 20 gg)⌉); effort dal CSV per `SVI_EFFORT_BASE` e `SVI_RANGE`; AWS −3,25 gg | 171,25 / 50 → 4 mesi (m1–m4) |
| Piloti | dal mese dopo M1; con `TEC_MDR = si` dopo `MDR_DURATA` mesi | m5 |
| Durata M2 | come M1 su effort M2 (−E-19 se nessuno stack B1/B2; −E-14 se escluso) | 68,25 / 50 → 2 mesi |
| Lancio | piloti + max(M2, `CAL_PIL_DURATA_MIN`) + `CAL_LANCIO_RITARDO`; se inserito e precedente → non realizzabile | m8 |
| Passo 4 | `PIL_INIZIO`, `PIL_DURATA` dal calendario; inizio della rampa (o dei contatti dell'imbuto) spostato di (lancio − lancio illustrativo del passo 4) | rampa da m8 invece di m9 |

Gli scenari cambiano anche l'esecuzione (`02` §3.10): prudente effort × 1,3 sul massimo del range e `ACQ_LAG` 3 (lancio m10); espansivo × 0,9 sul minimo e `ACQ_LAG` 1 (lancio m7).

**Configurazioni tecniche** ([05_input.toml](./05_input.toml) `[configurazioni]`), confrontate sullo stesso percorso di crescita del base. Nessun passaggio avviene in automatico a soglie di studi (660, 960, 250).

| Configurazione | Cosa cambia | Capitale | EBITDA A5 |
|---|---|---:|---:|
| `cfg_a` (base) | OVH HDS, A2 → B1 al lancio, intermediario fiscale, FEA Openapi | 1,50 M€ | +108 k€ |
| `cfg_b` | AWS Milano, A3 fisso: nessuna approvazione OpenAI, nessun router E-19, M1 −3,25 gg | 1,87 M€ | −106 k€ |
| `cfg_c` | Scaleway HDS, A2 fisso | 1,49 M€ | +124 k€ |
| `b2_m49` | B2 dal mese 49: E-20 nei 3 mesi prima, un mese di doppio STT, GPU impegnate 12 mesi | 1,50 M€ | +116 k€ |
| `ws_fea_m37` | WS TS diretto e FEA wholesale da m37 (E-31 nei 3 mesi prima) | 1,49 M€ | +129 k€ |
| `cambio_aws_m36` | OVH, poi AWS da m36: 14 gg di lavoro, un mese di doppia infrastruttura, uscita dati | 1,46 M€ | +106 k€ |

Le configurazioni che agiscono dopo il minimo di cassa (B2, WS TS, cambio provider) non cambiano il capitale. Cambiano i margini successivi. Le GPU impegnate restano pagate fino a scadenza anche se i clienti calano o se si torna a B1 (verifica 9b). FEA wholesale senza E-31 è segnalata non realizzabile (4f).

## 4. Costi: voci, competenza, pagamento, IVA, imputazione

Ogni voce si registra nel mese di **competenza**, con:
- classe del conto economico;
- trattamento IVA (`it22` detraibile, `rc` reverse charge neutro, `fuori`);
- regola di **pagamento**.

L'elenco per scenario, con totali annui, è in `05_output/<scenario>_voci.csv`.

| Tabella | Voci (ID) | Driver e configurazione | Classe | Pagamento · IVA |
|---|---|---|---|---|
| T1 infrastruttura | `TEC_INFRA` (curva del provider, totali interpolati, minimo 10 studi); `TEC_INFRA_PRE` (393 €/mese nei 3 mesi prima del primo studio); `TEC_CAMBIO_SOVRAPP`, `TEC_EGRESS` | studi serviti; provider per mese | COGS (pre: R&D) | +1 mese · rc |
| T2 operations | `EST_SRE` o ruolo DevOps: carico `TEC_SRE` (FTE dalla curva del provider) dal primo studio | studi serviti; `COP_SRE` | COGS | +1 mese · it22 / personale |
| T3 AI | `TEC_AI_STUDIO` per studio servito e dimensione (piloti compresi) × volumi × `TEC_AI_PREZZO_MOLT` × cambio; B2: `TEC_AI_GPU_STT` (impegno 12 mesi), `TEC_AI_VARIE`, MLOps (gradini, `COP_MLOPS`); `TEC_AI_TEST` (5 studi-eq. in sviluppo, 2 in esercizio) | stack per mese (`TEC_AI_PIANO`) | COGS (test: R&D) | +1 mese · rc |
| T4 connettori e servizi | `TEC_CONN_DOC` (documenti × prezzo per N; 10% col WS TS); `SRV_FEA_COSTO` (firme × tariffa del fornitore del mese, uguale alla rifatturazione); WhatsApp e conservazione solo se a carico di Toof; `TEC_CONN_CASA` annuale anticipato dal lancio; `TEC_CONN_TEST` | volumi del passo 4 | COGS (test: R&D) | +1 mese o anticipato · it22 / rc |
| T5 onboarding | ore per attivazione (piloti compresi): 9,675 h per i primi 50, poi 7,47 h; `COP_ONBOARDING` (esterno 62,50 €/h, data ops interno) | attivazioni | attivazione | +1 mese · it22 / personale |
| T6 assistenza | 1,0 h/studio nel primo anno, 0,5 dopo; `COP_ASSISTENZA`; `AST_STRUMENTI` per posto interno | anzianità | COGS | come sopra |
| T7 sviluppo | capacità a piano (`SVI_FTE` fino al lancio, `SVI_FTE_POST` dopo) coperta da `COP_SVILUPPO`; carico visibile: M1, M2, manutenzione 20%/anno, E-04 (a 400 studi), E-20, E-31, E-34 (12 mesi dal lancio), cambio provider, manutenzione WS; carico oltre la capacità → eccedenza; `RIS_STRUMENTI` per posto interno | calendario e configurazione | R&D | personale / +1 mese · rc |
| T8 personale | ruoli: FTE = max(1, ⌈carico(t + 1 mese) / ore utili − 0,1⌉), mai decrescente; costo FTE × RAL × 1,36 / 12, imputato alle attività per ore e il resto alla classe del ruolo; founder: 3 × 3.000 €/mese dalla raccolta, a G&A (`FON_IMPUTAZIONE`) | carichi delle attività | per attività | netto nel mese, ritenute e contributi +1, 13ª a dicembre, TFR maturato · fuori |
| T9 vendita | ruolo SDR sul carico (3 demo × 2,5 h + 1 h per firma; referral compresi); `ACQ_FISSO` 1.500 €/mese da `ACQ_LAG` mesi prima del lancio; `ACQ_CAC_VAR` 300 € per firma non da referral, `ACQ_LAG` mesi prima | firme | vendita | +1 mese · it22 |
| T10 G&A | costituzione alla raccolta (onorario + 775,87 € di imposte); tassa libri (marzo, dal 2° anno), CCIAA (giugno); commercialista, paghe per persona, banca, software per persona, varie 7,5%; assicurazioni annuali anticipate; legale della raccolta a ogni tranche | persone retribuite | G&A | +1 mese, nel mese o anticipato |
| T11 compliance | legale iniziale distribuito su M1 (28.542 €); pentest iniziale prima del lancio; pentest annuale, DPO (da 50 studi), privacy e fiscale per scaglioni di N; RC anticipata da M1 (5.000 € oltre 200 studi); MDR e ISO se attivi | studi serviti | compliance | +1 mese / anticipato · it22 / fuori |
| T12 commissioni e imposte | SDD 0,35 € per incasso; SDI per fattura emessa; IVA, IRES, IRAP (§5) | fatture e incassi | COGS | trattenute nel mese |

**Nessun doppio conteggio.** Il lavoro di un'attività è coperto in quattro modi: un ruolo già pagato, una spesa esterna, una quota non retribuita o un founder. Le quote sommano a 1 (K-12). Il costo di un ruolo è imputato alle attività per le ore che copre: un'attività coperta dal personale non ha spesa esterna (verifiche 3a–3f). Il premio referral è già nei ricavi del passo 4 e non torna fra i costi.

**Attività non retribuite**: esborso zero, ma il carico resta visibile nelle colonne `ore_<attività>`. La capacità (`RIS_NON_RETRIB_ORE`) è un input in ore, non attribuito a persone; nella base vale 0. Il carico oltre la capacità coperta:
- con `RIS_ECCEDENZA = esterna` (base) è acquistato all'esterno alla tariffa dell'attività, con un avviso;
- con `blocco` rende lo scenario non realizzabile.

Le vendite non hanno tariffa esterna: firme inserite senza capacità commerciale sono segnalate incoerenti (3j).

**Capacità di onboarding.** Il primo passaggio del motore del passo 4 usa capacità illimitata per misurare la domanda. Se le coperture non bastano (tetti di FTE o `ONB_EXT_MAX_ORE`), un secondo passaggio ricalcola clienti e ricavi con la coda, sostituendo la capacità ILL del passo 4 (3k). Nei tre scenari la capacità non è vincolante: i ruoli seguono il carico.

**Coperture proposte (PROP)**, sempre modificabili:

| Attività | Copertura iniziale | Passaggio a ruolo interno | Motivo |
|---|---|---|---|
| SRE | esterna | DevOps da 580 studi | punto in cui un DevOps costa meno dell'esterno |
| Onboarding | esterna | data ops da 50 studi | — |
| Assistenza | esterna (35 €/h) | assistenza da 60 studi | — |
| Vendita | SDR sul carico | — | — |
| Sviluppo | full-stack (base `02`) | — | — |

## 5. Conto economico, cassa, IVA e imposte

**Conto economico** (mensile, `ce_*`): ricavi (passo 4) − COGS = margine lordo − attivazione = margine dopo attivazione − vendita − sviluppo − G&A − compliance − perdite su crediti = **EBITDA**, − ammortamenti (solo con `SVI_CAPITALIZZA = si`) = EBIT, − oneri finanziari (interessi IVA trimestrale) = EBT, − IRES e IRAP = risultato netto.

**Cassa** (`cf_*`): incassi e rimborsi IVA inclusa dal passo 4, pagamenti di fornitori e personale (IVA inclusa), versamenti IVA e imposte = flusso operativo. Lo sviluppo capitalizzato va negli investimenti. Capitale e fonti dichiarate vanno nei finanziamenti. La cassa è calcolata senza capitale (`cf_cassa_senza_capitale`) e con capitale (`cf_cassa`).

**Costi e pagamenti** sono distinti:
- **fornitori**: pagati il mese dopo, con debito;
- **premi annuali anticipati** (RC, assicurazioni, CASA): risconti attivi consumati in 12 mesi;
- **stipendi**:
  - competenza RAL × 1,36 / 12 al mese;
  - netto pagato nel mese, ritenute e contributi il 16 del mese dopo;
  - 13ª a dicembre (rateo come debito), TFR maturato come debito;
- **compensi da amministratore**: Gestione Separata 1,23;
- **perdite su crediti**: costo al mese di perdita, nessuna uscita (l'incasso semplicemente non arriva); l'IVA non recuperata (base) è parte della perdita.

**IVA**:
- l'IVA delle fatture emesse (al netto delle note) è a debito; l'IVA dei fornitori italiani è detraibile alla fattura;
- il reverse charge (provider cloud, AI, GPU, strumenti) è registrato ma neutro;
- liquidazione trimestrale finché il volume d'affari dell'anno prima è ≤ 500.000 € (+1% di interessi; Q4 a marzo), poi mensile;
- il credito si riporta e non è cassa: nessun rimborso nella base.

Nel base il credito iniziale (acquisti di sviluppo e compliance, 13 k€ a fine A1) si esaurisce nel secondo anno; dal quarto la liquidazione è mensile, perché il fatturato del terzo anno supera 500.000 €.

**Imposte**:
- **IRES 24%** sull'EBT annuo, con riporto delle perdite: quelle dei primi tre periodi senza limite, poi entro l'80% del reddito;
- **IRAP 3,9%** sulla base EBIT + compensi degli amministratori, se positiva;
- registrate a dicembre; saldo a giugno dell'anno dopo, acconti 40/60% sull'imposta dell'anno precedente (metodo storico, nessun acconto nel primo periodo).

Nel base l'IRES è nulla fino al quinto anno per le perdite pregresse; nel quinto c'è solo IRAP (8 k€). `TAX_MODO` permette di azzerarle in modo visibile (0S) o di segnarle DS, mai in silenzio.

**Semplificazioni dichiarate**:
- nessuna variazione fiscale oltre al riporto delle perdite: IRAP non dedotta dall'IRES; perdite su crediti deducibili ai fini IRES e non escluse dall'IRAP;
- il pagamento dei fornitori è a 30 giorni per tutti;
- nessun interesse attivo sulla cassa;
- il TFR non si liquida nell'orizzonte;
- le commissioni di incasso contano un incasso per fattura.

**Stato patrimoniale** (`sp_*`). Ogni mese il modello verifica che attivo = passivo + patrimonio netto (squadratura < 0,001 €):
- attivo: cassa, crediti verso clienti, fatture da emettere, credito IVA, risconti attivi, immobilizzazioni, crediti d'imposta;
- passivo: debiti verso fornitori, personale ed enti, TFR, debito IVA, debito per imposte, risconti passivi;
- patrimonio netto: capitale versato + risultati cumulati.

## 6. Finanziamento

**Modalità A — fabbisogno** (base, `FIN_TRANCHE` vuoto):
- **cassa senza raccolta**: C(t), percorso con cassa iniziale 0 e nessun apporto personale;
- **riserva**: R = 6 × media delle uscite lorde di cassa dei 12 mesi che terminano al minimo di C (`FIN_RISERVA`; in alternativa un importo fisso);
- **capitale**: K = R − min C(t), disponibile al mese di raccolta. Con K la cassa non scende mai sotto R e tocca R al minimo (verifiche 10a–10c, 10j).

Il riepilogo riporta per ogni scenario:
- deficit massimo e mese;
- primo mese in deficit e primo mese sotto la riserva senza raccolta;
- riserva e criterio;
- capitale totale;
- cassa a fine piano;
- saldi e impegni residui: debiti, TFR, IVA, imposte, servizio già fatturato da erogare, personale in organico, impegni GPU.

Se a fine orizzonte il flusso operativo dei 12 mesi è ancora negativo, il riepilogo avverte che il fabbisogno è limitato all'orizzonte (prudente).

**Modalità B — capitale disponibile** (`FIN_TRANCHE = [{ mese, eur }]` o la griglia `[capitale_disponibile]`). Il riepilogo riporta:
- primo mese sotto la riserva e primo mese sotto zero;
- studi, MRR e ultimo traguardo raggiunto a quella data;
- capitale aggiuntivo per mantenere la riserva con le stesse date.

Una tranche che arriva dopo un mese di cassa negativa è segnalata come «raccolta tardiva» (10d, 10i). Dopo il primo mese sotto zero le proiezioni sono **non finanziate**.

**Spese prima della raccolta.** Con `FIN_PRE = vietate` (base) qualsiasi costo prima della raccolta rende lo scenario non realizzabile. Le alternative sono:
- `differite`: pagate alla raccolta;
- `fonte_dichiarata`: `FIN_PRE_FONTE` con importo e fonte, mai apporti personali nella base.

Bandi e crediti d'imposta (`FIN_ALTRE`) restano righe separate, fuori dal capitale.

## 7. Uso dei fondi

Per ogni scenario `riepilogo.md` mostra le uscite di cassa per area e periodo (pre-lancio, A1–A5 e fino al minimo di cassa), con gli incassi che le finanziano in parte. La riga «fino al minimo di cassa» riconcilia con il capitale: uscite − incassi = deficit massimo = K − riserva.

Uso dei fondi fino al minimo di cassa, in M€:

| Area | Prudente (m60) | Base (m41) | Espansivo (m29) |
|---|---:|---:|---:|
| COGS (servizio, operations, AI, FEA, assistenza) | 0,88 | 0,61 | 0,37 |
| Sviluppo | 0,78 | 0,53 | 0,38 |
| G&A (compensi dei founder compresi) | 0,61 | 0,42 | 0,30 |
| Vendita e marketing | 0,50 | 0,40 | 0,32 |
| Attivazione | 0,24 | 0,21 | 0,17 |
| Compliance | 0,14 | 0,11 | 0,08 |
| IVA e imposte | 0,10 | 0,13 | 0,08 |
| **Uscite** | **3,24** | **2,41** | **1,69** |
| − Incassi | 1,72 | 1,45 | 1,00 |
| **= Deficit massimo** | **1,52** | **0,96** | **0,69** |
| + Riserva | 0,52 | 0,54 | 0,48 |
| **= Capitale K** | **2,05** | **1,50** | **1,18** |

I traguardi del riepilogo (fine M1, piloti, lancio, primo pagante, 50/100/200/400/1.000 studi, MRR 50 k€ e 100 k€, pareggi, minimo di cassa) riportano il mese e il capitale assorbito fino a quel mese. Questo lega i fondi a risultati verificabili.

## 8. Metriche: definizioni

| Metrica | Definizione |
|---|---|
| MRR, ARR, ARPA | dal passo 4: `arpa_commerciale` (clienti commerciali, convenzione B), `arpa_lordo` (stessa popolazione, prima del premio referral, convenzione A), `arpa_paganti` (indicatore distinto) |
| Margine lordo % | (ricavi − COGS) / ricavi; «dopo attivazione» sottrae anche l'onboarding. Ricavi zero → non definito |
| CAC commerciale | costi di vendita (personale, fisso, variabile) sfasati di `ACQ_LAG` / contratti firmati dell'anno |
| Acquisizione + attivazione per nuovo cliente | (vendita sfasata + attivazione, piloti non convertiti compresi) / nuovi clienti commerciali (attivazioni + conversioni dei piloti − recessi in prova). Convenzione A: + premi referral usati e rimborsati |
| LTV per coorte | coorti per anno di attivazione (ex piloti a parte). Contributo mensile: ricavi di canone (con rettifiche, premi in convenzione B) − costi variabili per studio-mese. I costi variabili sono AI (+ quota GPU), documenti, assistenza al costo pieno del mese, commissione, insoluti attesi; infrastruttura e SRE semi-fissi sono esclusi. Somma sui primi 36 mesi per studio iniziale (`LTV_36`) solo per coorti osservate 36 mesi (A1, A2); per le altre `LTV_PIANO` fino alla fine del piano, con etichetta |
| LTV/CAC | LTV della coorte / costo di acquisizione + attivazione dello stesso anno, nelle due convenzioni |
| Payback economico | primo mese di età in cui il contributo cumulato per studio iniziale copre il costo di acquisizione + attivazione |
| Payback di cassa | come sopra con incassi netti di IVA e rimborsi − costi variabili − obbligo di servizio residuo (fatturato non ancora maturato × incidenza dei costi variabili): l'anticipo annuale non conta come margine |
| Burn, runway | burn = flusso operativo negativo (media annua); uscite lorde medie; runway come mese di esaurimento dai flussi futuri (modalità B) |
| Pareggio economico | primo mese con EBITDA ≥ 0 per `BREAKEVEN_MESI` = 3 mesi consecutivi; anche «stabile» (≥ 0 fino a fine piano) e sul risultato netto |
| Pareggio di cassa | primo mese da cui il flusso operativo dei 12 mesi precedenti resta ≥ 0 fino a fine piano; anche il flusso operativo mensile |

Valori non calcolabili (denominatore zero, nessun CAC per gli ex piloti, pareggio oltre l'orizzonte) sono «non definito» o «non raggiunto», mai 0.

**Convenzioni del referral** (K-19), mai sommate:
- **B** (base): il premio riduce i ricavi del presentatore;
- **A**: i ricavi sono al lordo e il premio entra nel costo di acquisizione.

Per ogni coorte, contributo A − premi = contributo B (verifica 5b): il premio è sottratto una volta sola. I premi delle coorti riconciliano con il passo 4.

Valori base:
- coorte A1 (17 studi): LTV_36 3.631 €, LTV/CAC 1,5, payback economico 24 mesi;
- coorte A2 (85 studi): LTV_36 3.506 €, LTV/CAC 1,8, payback 20 mesi;
- coorti A3–A5: solo LTV_PIANO, troncato.

## 9. Scenari e sensibilità

Gli **scenari** combinano più ipotesi:
- passo 4 (ILL e P): firme, rinnovi, go-live, conversione piloti, quota referral, volumi;
- passo 5: effort, range, `ACQ_LAG`;
- prezzo, mix, regole referral, coperture e configurazione restano quelli di base.

Le **sensibilità** cambiano una variabile alla volta sul base e sono ordinate per effetto sul capitale. Le prime dieci:

| Variazione | Capitale | Δ | Pareggio EBITDA |
|---|---:|---:|---|
| canone annuale fatturato mensilmente | 2,33 M€ | +0,83 | m53 |
| costo commerciale × 2 (CAC 600 €, fisso 3.000 €, 6 demo/firma) | 2,33 M€ | +0,82 | non raggiunto |
| sviluppo coperto dai founder retribuiti (1 FTE ciascuno) | 0,89 M€ | −0,61 | m50 |
| prezzo 70 €/poltrona | 2,11 M€ | +0,61 | non raggiunto |
| scenario MDR (classe IIa, 18 mesi) | 2,10 M€ | +0,60 | non raggiunto |
| compensi founder 5.000 €/mese | 2,02 M€ | +0,52 | m57 |
| compensi founder 0 | 1,05 M€ | −0,45 | m51 |
| sviluppo esterno (500 €/gg) | 1,88 M€ | +0,38 | m57 |
| AWS + A3 | 1,87 M€ | +0,37 | m58 |
| lancio +6 mesi | 1,80 M€ | +0,30 | non raggiunto |

Seguono:
- sviluppo dopo M2 a 1,0 FTE −0,28;
- firme −50% +0,28;
- costo commerciale minimo −0,27;
- prezzo 110 € −0,23;
- volumi AI ×1,5 +0,11;
- lancio +3 mesi +0,07.

Effetti sotto 0,04 M€: firme +50%, effort ×1,3, referral (spento o al 30%), rinnovi, listini AI ×1,3, Scaleway. Rinnovi e cessazioni incidono poco perché i loro effetti arrivano dopo il minimo di cassa. Tabella completa in `riepilogo.md` §5 e in `confronti.csv`.

**Caso con dati incompleti.** Il dizionario del passo 5 senza proposte (passo 4 base) elenca 32 DS mancanti per area e non esporta numeri: azzerarli sottostimerebbe il fabbisogno.

**Valori PROP** ([05_input.toml](./05_input.toml) `[proposta]`, elenco in `riepilogo.md` §7):
- calendario: raccolta m1, pilota minimo 3 mesi;
- sviluppo dopo M2: 2 FTE;
- founder: 3 × 3.000 €/mese;
- coperture: §4;
- vendita: 3 demo per firma, CAC variabile 300 €, fisso 1.500 €/mese;
- G&A e compliance: centri dei range del CSV (DPO da 50 studi, RC 5.000 € oltre 200);
- personale: 13 mensilità, ritenute 25%;
- incassi: SDD;
- AI: approvazione OpenAI entro il lancio.

## 10. Verifiche

**`05_verifiche.py`: 93 verifiche superate su 93** (3/12/2026). Ogni caso ha un risultato atteso calcolato a mano.

| # | Caso | Risultato atteso |
|---|---|---|
| 1 | Calendario | M1 m1–m4, piloti m5 per 3 mesi, lancio m8; +3 mesi sposta lancio e prima firma a m11; lancio inserito a m6 non realizzabile; MDR: piloti m19 e 86.000 €; sviluppo prima della raccolta vietato |
| 2 | Costi fissi, variabili, a gradini | OVH 643 € a 10 studi, 740,50 a 30, 643 sotto 10; AI 13,79 € per uno studio da 2 poltrone in B1, 0 senza studi; 393 €/mese nei 3 mesi prima del primo studio; MLOps 1.000 € a gradino; 2 GPU × 766 € |
| 3 | Coperture | 10 attivazioni = 96,75 h: esterne 6.046,88 €; con data ops nessuna spesa esterna e 5.440 €/mese dal mese prima; mista: metà esterna; non retribuita: esborso 0 e carico visibile; capacità 4 h su 10 → 6 h × 35 € con avviso; SDR a 0 → non realizzabile; onboarding esterno 20 h → coda; founder 108.000 €/anno |
| 4 | Servizi rifatturati e FEA | ricavo FEA = costo ogni mese; 1,10 € prima e 0,70 € dopo il cambio (costo = ricavo); documenti al 10% col WS TS; wholesale senza E-31 segnalato |
| 5 | Clienti gratuiti e referral | piloti gratuiti con costi e senza ricavi; K-19 per coorte; CAC A − CAC B = premi / nuovi clienti; metriche non definite; pareggio di 3 mesi |
| 6 | Annuale vs mensile, insoluti | stessi ricavi 2.136 €; incasso 2.605,92 € contro 217,16 €; risconto 1.958 €; insoluti 50%: pagamenti invariati, cassa ridotta solo dai minori incassi, perdita contata una volta |
| 7 | IVA | trimestrale: credito Q1 riportato, Q2 (4.000 − 2.000) × 1,01 = 2.020 € ad agosto; mensile: 2.000 € a m6; reverse charge neutro; credito IVA non è cassa |
| 8 | Anticipi, personale, imposte | RC 3.250 € pagati a m1, 270,83 €/mese di competenza, risconto (3.250 + 1.250) × 11/12; RAL 39.000: competenza 4.420 €, 13ª netta 4.500 €, pagamenti = competenza − TFR; IRES (500 − 180) × 24% = 76,80; IRAP 23,40; perdita dal 4° anno all'80%; saldo + acconto 140 €, secondo acconto 60 € |
| 9 | GPU e cambio provider | 3 GPU pagate fino alla scadenza dell'impegno dopo il calo; GPU pagate dopo il ritorno a B1; un mese di doppia infrastruttura OVH e 14 gg di migrazione |
| 10 | Finanziamento | K = 100 − (−300) = 400 e cassa minima = riserva; raccolta tardiva segnalata; capitale insufficiente: aggiuntivo 400 o 150; riserva 6 × 15 = 90; nessun apporto personale |
| 11 | Pareggio non raggiunto, DS | serie negative → non raggiunto; 2 mesi su 3 → non raggiunto; prudente senza pareggio con fabbisogno limitato all'orizzonte; dizionario: DS registrati; ex piloti: LTV/CAC non definito |
| 12 | Riconciliazioni | ≥ 20 per scenario |

**Riconciliazioni interne**: 24 a ogni esecuzione; il calcolo si ferma se una fallisce. In totale 792 su 33 esecuzioni.
- voci = costi per classe (6);
- ricavi = passo 4;
- EBITDA = ricavi − costi − perdite;
- cassa = Σ flussi;
- pagamenti per voce = pagamenti per classe;
- stato patrimoniale in equilibrio ogni mese;
- IVA e imposte: competenza − versamenti = saldi;
- capitale: cassa ≥ riserva dalla raccolta e K = R − minimo;
- uso dei fondi = assorbimento di cassa al minimo;
- K-19 e premi delle coorti = passo 4;
- ore coperte + esterne + scoperte = domanda per ciascuna delle 6 attività.

**Verifiche dei passi precedenti**, rieseguite dopo le modifiche:
- `03_verifiche.py`: superato;
- `04_verifiche.py`: 121/121, più 21 riconciliazioni per scenario.

## 11. Raccordi con i passi 3 e 4

1. **ARPA e referral** (passo 4):
   - nuove `clienti_commerciali`, `mrr_commerciale`, `arpa_commerciale`, `arpa_lordo` con la stessa popolazione; `arpa_paganti` con etichetta distinta;
   - i clienti azzerati dal referral restano commerciali;
   - LTV e payback usano le coorti, arricchite di premi, rettifiche, fatturato, incassi e rimborsi, con 4 riconciliazioni in più.
2. **FEA** (passi 3 e 4):
   - la tariffa dipende dal fornitore scelto, Openapi o wholesale da `SRV_FEA_WHOLESALE_DAL`, mai dal superamento di 200 studi;
   - stessa tariffa per costo e rifatturazione;
   - prerequisiti: E-31 completato (controllato) e contratto wholesale con volumi minimi (DS, segnalato).

   Il CSV di `03` è corretto alla fonte (opzioni, decorrenza, note) e la riga T4 di `03_costi.md` aggiornata. Effetto sul passo 4: ricavi FEA più alti oltre 200 studi (base A5 +144 k€), canoni invariati.
3. **`02_variabili.md` §10**: input aggiunti e precisazioni.

## 12. Limiti materiali e punti da discutere

1. **Le vendite sono illustrative.** Il capitale dipende soprattutto da ipotesi non validate:
   - rampa di firme, quota referral e conversione dei piloti (ILL del passo 4);
   - costo commerciale per firma e demo per firma (PROP).

   Con costi commerciali doppi il base non raggiunge il pareggio EBITDA nell'orizzonte. Prime demo e piloti devono sostituire questi valori.
2. **Compensi e coperture interne** sono input economici, non valutazioni delle persone:
   - 3 founder a 3.000 €/mese valgono 0,45 M€ di capitale nel base;
   - se i founder retribuiti coprono lo sviluppo al posto di 2–2,5 full-stack, il capitale scende a 0,89 M€.

   È una scelta da decidere esplicitamente.
3. **Incasso annuale anticipato.** Vale 0,83 M€ di capitale: con fatturazione mensile il fabbisogno sale a 2,33 M€. Il risconto passivo (0,99 M€ a fine piano nel base) è servizio dovuto, non utile.
4. **Prudente oltre l'orizzonte.** A m60 brucia ancora circa 0,17 M€ l'anno: 2,05 M€ non sono un fabbisogno completo.
5. **Fiscalità semplificata** (DV):
   - IRAP non dedotta;
   - nessun credito d'imposta R&D o bando (righe separate, vuote);
   - IVA trimestrale finché ammessa;
   - risconto trattenuto alla cessazione come ricavo (passo 4).

   Da validare con il commercialista.
6. **LTV**:
   - solo le coorti A1 e A2 hanno 36 mesi osservati;
   - esclude infrastruttura e SRE: è un margine di contribuzione, non un utile per cliente.
7. **Modello di personale**:
   - FTE interi, mai ridotti, assunti un mese prima del carico; nessun turnover né aumento retributivo;
   - lo sviluppo dopo M2 è una capacità a piano (2 FTE), non un elenco di funzionalità: oltre E-04, E-20, E-31, E-34 e la manutenzione, il resto è evoluzione non pianificata;
   - nessun ruolo di account executive o amministrazione (RAL DS nel CSV).
8. **Modalità imbuto**: lo scenario `base_imbuto` del passo 4 non è integrato. Mancano quota dei partner e costo per contatto (DS); il modello registra il DS se si prova a usarlo.
9. **Orizzonte di 60 mesi**: gli impegni oltre m60 sono riportati come saldi, non simulati. Si tratta di:
   - GPU, se attive;
   - personale in organico;
   - servizio prepagato;
   - TFR.
