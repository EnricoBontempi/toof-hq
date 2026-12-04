# Passo 4 — Clienti, vendite, ricavi e incassi

Data: 3 dicembre 2026 · Stato: **consegnato, da discutere** · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md) · Passi precedenti: [02_variabili.md](./02_variabili.md), [03_costi.md](./03_costi.md)

Il passo 4 trasforma le variabili commerciali in serie mensili:
- clienti: firme, attese, attivazioni, piloti, uscite;
- poltrone e volumi d'uso;
- premi referral;
- ricavi maturati, fatture, IVA sulle vendite, incassi, rimborsi e crediti.

I calcoli sono in codice. Gli esempi sono **illustrativi**: mostrano il funzionamento del modello con ipotesi dichiarate e non sono previsioni.

Non calcola costi, cassa complessiva, CAC, LTV, payback o fabbisogno (passo 5).

---

## 1. File e comandi

| File | Contenuto |
|---|---|
| [04_input.toml](./04_input.toml) | Input con valore, natura e nota. Tre livelli: `dizionario` (valori di `02`), `illustrativo` (riempie i DS per gli esempi), `scenari.*` |
| [04_modello.py](./04_modello.py) | Motore mensile, riconciliazioni interne, esportazione |
| [04_verifiche.py](./04_verifiche.py) | 121 verifiche con risultati attesi calcolati a mano |
| [04_output/](./04_output/) | Risultati rigenerabili: `riepilogo.md`; per scenario `_mensile.csv`, `_referral.csv` (un premio per riga), `_coorti.csv` (coorte × età) |

I costi restano solo in [03_costi_dati.csv](./03_costi_dati.csv). Il modello ne legge soltanto:
- i volumi d'uso per dimensione (`TEC_AI_VOL`, documenti, messaggi, firme per visita);
- i prezzi unitari dei servizi **rifatturati** (`SRV_WA_COSTO`, `SRV_FEA_COSTO`, `SRV_CONSERV_COSTO`, `SRV_MARKUP`);
- l'aliquota IVA.

```bash
python3 business_plan/04_modello.py
```

```bash
python3 business_plan/04_verifiche.py
```

Il primo comando esegue il dizionario e i quattro scenari; il secondo esce con codice 1 se una verifica fallisce. Uno scenario singolo: `python3 business_plan/04_modello.py base`. Tempo di esecuzione: meno di un secondo.

## 2. Come funziona

### 2.1 Simulazione per studio

Il modello segue ogni studio, con:
- mese di firma e di attivazione;
- dimensione (1/2/3 poltrone) e canale;
- contratto (durata, fatturazione, scadenza) e stato di pilota;
- presentatore, se arriva da referral.

Ogni studio entra una volta ed esce al massimo una volta, con un solo motivo.

**Conteggi interi.** I tassi (rinnovo, cessazione, conversione, quote) diventano numeri interi con un arrotondamento a resto cumulato, separato per motivo e dimensione: il totale segue il valore atteso entro ±1 studio. Chi esce e chi presenta è scelto in modo riproducibile (`SEME`); la scelta non cambia i conteggi.

**Aggregazioni.** Sono aggregati:
- l'imbuto (contatti e demo restano frazionari fino alla firma);
- insoluti e commissioni, come quota sugli importi;
- tutti gli output.

### 2.2 Stati del cliente

```
contatto → demo → contratto firmato → in attesa di attivazione → attivo → cessato
                  (accordo di pilota)                             ├─ pilota (gratuito, scontato o pagante)
                                                                  ├─ in prova (RIMB_PROVA)
                                                                  └─ pagante · gratuito (premi al 100%)
```

Contatti e demo esistono solo nella modalità imbuto.

### 2.3 Convenzione temporale

| Evento | Convenzione |
|---|---|
| Firma | Il mese in cui il contratto è firmato (modalità A: dato inserito; B: output dell'imbuto) |
| Go-live | `ONB_GO_LIVE` settimane dopo la firma. Il **mese di attivazione** è il primo mese intero dopo il go-live: firma + ⌈7 × settimane / 30,4⌉ mesi (2–4 sett. → 1 mese; 6 sett. → 2) |
| Servizio, fatturazione, ricavi | Dal mese di attivazione, per mesi interi, senza pro rata. I giorni fra go-live e mese di attivazione non sono fatturati |
| Uscita | Registrata nel primo mese in cui lo studio **non** è più servito: l'ultimo mese di servizio è quello precedente |
| Ordine nel mese | uscite → firme → attivazioni → maturazione dei premi → fatture → ricavi e volumi → incassi e perdite |
| Incasso | Mese della scadenza + arrotondamento di `INC_GIORNI`/30 (base 30 gg = mese successivo) |

Le coorti in `_coorti.csv` conservano mese di attivazione, dimensione, canale, contratto e pilota.

## 3. Acquisizione e capacità

**Due modalità alternative** (`ACQ_MODO`), mai sommate (K-06).

| | A — inserite | B — imbuto |
|---|---|---|
| Input | `ACQ_RAMPA` = {inizio, iniziale, crescita mensile, tetto} | per canale: contatti/mese (rampa) oppure contatti per studio attivo/anno (referral); conversione contatto→demo e demo→contratto; ritardi in mesi |
| Significato dei numeri | `ACQ_SIGNIFICATO`: **contratti firmati** (base) oppure **attivazioni desiderate** (le firme sono anticipate del ritardo di go-live) | contratti firmati, output |
| Canali | `ACQ_CANALI` per i nuovi non da referral; `REF_QUOTA` per il referral | uno per riga; il referral nasce dagli studi idonei del mese |
| Capacità commerciale | — | `CAN_CAPACITA_DEMO` (demo/mese a gradini). Le demo in eccesso restano in coda senza decadere |

**Capacità di onboarding** (`ONB_CAPACITA`): attivazioni possibili al mese, a gradini (`[[dal_mese, studi], …]`).
- È una risorsa parametrica: nessuna capacità è attribuita a persone. Il costo è del passo 5.
- La coda è FIFO e comprende i piloti.
- Nessuno studio in coda si perde o si duplica. Nessun ricavo prima dell'attivazione.
- `illimitata` è ammessa solo come scelta esplicita e produce un avviso.
- Output: `in_attesa` (firmati non ancora attivi), `in_coda_oltre_standard` (pronti ma fermi per capacità, avviso K-14).

Con le attivazioni desiderate e capacità insufficiente, la differenza resta visibile fra `attivazioni_desiderate` e `attivazioni`.

**Mix 1/2/3** (`CLI_MIX`): deve sommare a 100% con chiavi esattamente 1, 2, 3; una chiave «3+» blocca il calcolo (K-03). Il ripartitore mantiene le quote cumulate entro uno studio dal target.

## 4. Piloti, contratti e mantenimento

### 4.1 Piloti

- `PIL_N` studi entrano in `PIL_INIZIO` come **accordi di pilota**, consumano capacità di onboarding e restano piloti per `PIL_DURATA` mesi.
- Pagano `PIL_PREZZO` × listino con fattura mensile anticipata: 0 = gratuito, 0,5 = scontato, 1 = pagante.
- Non hanno periodo di prova né cessazioni durante il pilota.
- Alla fine convertono nella quota `PIL_CONV`:
  - chi converte inizia un contratto pagante (da `CON_MIX`) **senza essere contato come nuovo cliente**: ha già un'attivazione, ora conta come `conversioni_pilota`;
  - gli altri escono con motivo `pilota_non_convertito`.
- `nuovi_paganti` conta ogni studio una sola volta, nel primo mese con canone netto > 0: per il pilota gratuito alla conversione, per il pilota scontato all'avvio.

### 4.2 Contratto, fatturazione, incasso

Sei elementi separati, combinabili in `CON_MIX` (più combinazioni con quote):

| Elemento | Parametro | Implementato |
|---|---|---|
| Durata dell'impegno | `durata` | 1 · 12 · 24 · 36 mesi |
| Fatturazione | `fatturazione` | 1 · 3 · 12 mesi; il periodo deve dividere la durata (K-05) |
| Scadenza della fattura | `scadenza` | anticipata (inizio periodo) · posticipata (fine periodo, con «fatture da emettere») |
| Maggiorazione della combinazione | `maggiorazione` (`PRZ_MENSILE_MAGG`) | frazione; DS blocca ricavi e cassa se la combinazione ha quota > 0 |
| Rinnovo | `CON_RINNOVO` | tacito · espresso (stessa aritmetica) |
| Tempi d'incasso | `INC_GIORNI` | arrotondati a mesi |
| Recesso e rimborso | `RIMB_PROVA`, `RIMB_PROVA_QUOTA`, `RIMB_REGOLA` | prova con rimborso integrale; dopo: nessuno · pro quota |
| Canoni residui | `CON_RESIDUO` | non fatturati (base) · fatturati, con `CON_RESIDUO_INSOLUTI` |

L'impegno di 12 mesi fatturato mensilmente funziona come l'annuale anticipato per clienti e ricavi; cambiano fatture, incassi e crediti. Verifiche 2a–2e e 2l–2n.

### 4.3 Perdite, in sequenza

All'inizio di ogni mese, con queste regole:
1. **Recesso in prova.** La quota `RIMB_PROVA_QUOTA` dei nuovi è decisa all'attivazione. Escono alla fine dei mesi di prova (⌈giorni/30⌉). Nota di credito integrale dei canoni: i ricavi della prova sono stornati (`storni_prova`), l'incassato è rimborsato. Gli studi in prova generano comunque utilizzo.
2. **Cessazioni** (impegni ≥ 12 mesi): la probabilità mensile c = 1 − (1 − `CES_ANNUA`)^(1/12) si applica agli studi attivi dopo la prova, esclusi piloti e uscenti in prova.
3. **Scadenza.** Rinnova `REN_TASSO` dei **sopravvissuti**: sopravvivenza annua = (1 − CES) × REN. Con impegno di 1 mese si applica solo `CHURN_MENS` a ogni scadenza.

Ogni studio esce una volta sola, con un motivo: `recesso_prova`, `cessazione`, `mancato_rinnovo`, `disdetta_mensile`, `pilota_non_convertito`. La frequenza di pagamento non entra mai nelle perdite: con fatturazione annuale o mensile gli studi attivi sono identici (verifica 2l).

**Alla cessazione durante l'impegno**, la parte già fatturata e non goduta (risconto):
- `RIMB_REGOLA = pro_quota`: nota di credito e rimborso;
- `RIMB_REGOLA = nessuno` (base): nessun rimborso. Il risconto residuo diventa ricavo alla cessazione (`ricavi_residui_cessazione`), perché Toof non deve più alcun servizio. È una correzione rispetto a `02` §3.2 (v. §9 di `02`);
- scadenza posticipata: i mesi serviti e non fatturati sono fatturati all'uscita.

## 5. Referral

**Generazione** coerente con la modalità di acquisizione (K-07):
- A: `REF_QUOTA` dei nuovi contratti;
- B: contatti per studio idoneo/anno con le conversioni del canale referral.

Un presentato è contato una volta, solo nel canale referral.

**Collegamento presentatore–presentato.** È esplicito: ogni premio è una riga di `_referral.csv`.
- Il presentatore è scelto, al momento della firma del presentato, fra gli studi **idonei**: attivi, non piloti, attivati in un mese precedente. Così non si creano catene nello stesso mese.
- Modalità A: se nel mese non ci sono studi idonei, i referral restano nel canale diretto e sono contati in `referral_non_assegnati`, con avviso.
- Approssimazione: la scelta è uniforme fra gli idonei. Rispetto alla realtà, in cui pochi clienti presentano molto, distribuisce i premi e quindi **non sottostima** il loro costo: il tetto scatta meno spesso.

**Valore.** Ogni premio vale `REF_SCONTO` = 1/3 × 12 = **4 mesi-canone** del presentatore (canone dopo gli altri sconti).

**Regole selezionabili**

| Regola | Alternative implementate |
|---|---|
| Maturazione (`REF_DECORRENZA`) | firma · attivazione · fine_prova (base) · permanenza (`REF_PERMANENZA_MESI`) |
| Requisiti | presentato non uscito alla maturazione; presentatore attivo e non pilota. Se mancano: premio annullato, con motivo |
| Tetto (`REF_TETTO`) | N premi per presentatore in 12 mesi mobili (base 3) · illimitato. Oltre il tetto: `escluso_tetto` |
| Applicazione (`REF_APPLICAZIONE`) | credito al rinnovo (base: si usa all'inizio del termine successivo) · fatture successive (all'inizio del prossimo periodo fatturato) · rimborso (nota di credito e uscita di cassa alla maturazione) · proroga (la scadenza si sposta di 4 mesi gratuiti) |
| Sovrapposizione (`REF_SOVRAPPOSIZIONE`) | banca: mesi interi gratuiti in sequenza · finestre: 1/3 per 12 mesi, sommate fino al 100% con riporto dell'eccedenza |
| Decadenza (`REF_DECADENZA`) | perso (base) · rimborsato con nota di credito alla cessazione del presentatore |
| Premio al presentato | `REF_PREMIO_PRESENTATO` (% × mesi) sui primi mesi del presentato |

**Effetti temporali.** Un terzo per 12 mesi e quattro mesi gratuiti valgono uguale ma hanno profili diversi. Con canone annuale già pagato:
- banca: fattura di rinnovo 8 × canone, ricavi 0 nei primi 4 mesi del nuovo termine;
- finestre: stessa fattura, ricavi ridotti di un terzo per 12 mesi.

Verifiche 6b–6f.

Un premio maturato nel mese si applica già alla fattura emessa nello stesso mese. Lo sconto non supera mai il 100% del canone mensile (K-08, controllato a ogni mese).

**Contabilizzazione**
- Conto economico: lo sconto riduce i ricavi del presentatore nei mesi in cui si applica (`sconto_referral`). Il rimborso è una nota di credito alla maturazione (`nc_referral`).
- Cassa: segue l'applicazione scelta (minore incasso al rinnovo, rimborso, nessun incasso nei mesi di proroga).
- Lo studio gratuito resta servito e genera utilizzo (`studi_gratuiti`, verifica 6i).

**Dati per le convenzioni A/B delle metriche** (`02` §3.4). Il premio è registrato **una volta**, nel conto economico del presentatore.
- `_referral.csv` attribuisce a ogni presentato il valore effettivamente goduto, decaduto, rimborsato e residuo: è l'input per CAC_TOT in convenzione A.
- `mrr_lordo_referral` e `arpa_lordo` servono per ARPA_LORDO.
- Il passo 5 sceglie la convenzione senza ricontare il premio.

I **costi commerciali residui** dei presentati (`REF_COSTI_RESIDUI`) restano visibili: `firmati_referral` e `attivazioni` per canale sono i driver del passo 5.

## 6. Ricavi, fatture, IVA e incassi

| Grandezza | Regola |
|---|---|
| Canone del mese | listino × poltrone × `PRZ_POLT_FATT` × (1 + maggiorazione) × rinnovi, meno sconto pilota, sconto di lancio, premio al presentato, premio referral, in quest'ordine |
| Ricavi maturati | canone netto dei mesi serviti + rettifiche (storni di prova, note referral, risconti trattenuti, canoni residui, decadenze rimborsate) + servizi accessori. IVA esclusa |
| Fatture | all'inizio (anticipata) o alla fine (posticipata) di ogni periodo; importo = somma dei canoni netti del periodo. Un periodo interamente gratuito non genera fattura (`periodi_gratuiti`) |
| Risconti passivi | fatturato − note di credito − ricavi rilevati, per studio, se positivo. Gli anticipi **non** sono ricavi |
| Fatture da emettere | lo stesso saldo, se negativo (scadenza posticipata) |
| IVA vendite | 22% (dal CSV) su fatture; rettificata dalle note di credito. Il versamento è del passo 5 |
| Incassi | lordi IVA, nel mese di scadenza + ritardo, al netto della quota `INC_INSOLUTI` |
| Insoluti | la quota non incassata diventa **credito scaduto**; dopo `INC_PERDITA_MESI` (P: 6) diventa **perdita definitiva** (`perdite_crediti`, spesa G&A del passo 5). **Non riduce i ricavi**, quindi non c'è doppio conteggio. Il recupero dell'IVA sulla perdita è un'opzione DV (`IVA_INSOLUTI_RECUPERO`, base no) |
| Note di credito | riducono prima il credito aperto, poi lo scaduto, poi rimborsano l'incassato |

**Servizi accessori.** Le quattro modalità di `03` §2.4 b, per WhatsApp, FEA e conservazione:

| Modalità | Ricavi Toof | Volumi |
|---|---|---|
| incluso | 0 | `*_toof`: costo di Toof al passo 5 |
| addon | prezzo fisso mensile (`SRV_*_PREZZO`) | `*_toof` |
| consumo (rifatturato) | volume × costo del CSV × (1 + `SRV_MARKUP`) | `*_toof`: il costo **non** si azzera |
| diretto | 0 | `*_studio`: nessun costo Toof, ma l'utilizzo resta visibile |

Note:
- `non_attivo` = servizio non usato (base per la conservazione).
- La migrazione a pagamento (`SRV_MIG_PREZZO`) è fatturata all'attivazione e non è rimborsata in prova.
- Gli accessori sono fatturati a fine mese con una fattura aggregata, e si applicano anche a piloti e studi in prova. Nella base la FEA rifatturata produce circa 47 € al mese per uno studio da 2 poltrone, anche durante un pilota gratuito.

**Fine del piano.** Nessun ricavo oltre l'ultimo mese. `riepilogo.md` mostra separatamente:
- crediti non scaduti e scaduti;
- risconti (anticipi per servizio futuro);
- fatture da emettere;
- premi referral residui (mesi ed euro);
- contratti in attesa.

## 7. Output per il passo 5

`<scenario>_mensile.csv`: una riga per mese, separatore `;`.

| Gruppo | Colonne |
|---|---|
| Acquisizione | `contatti`, `demo_richieste`, `demo_svolte`, `coda_demo`, `contratti_firmati`, `firmati_<canale>`, `referral_non_assegnati`, `accordi_pilota`, `attivazioni_desiderate`, `attivazioni`, `attivazioni_pilota`, `attivazioni_cumulate_tot` (per il mix di migrazione «primi 50»), `in_attesa`, `in_coda_oltre_standard`, `conversioni_pilota`, `nuovi_paganti` |
| Stock | `studi_serviti`, `studi_paganti`, `studi_gratuiti`, `piloti_attivi`, `in_prova`, `studi_reali`, `studi_ipotetici`, `studi_1p/2p/3p`, `poltrone`, `poltrone_paganti`, `studi_canale_<canale>` |
| Anzianità | `anz_0_12`, `anz_13_24`, `anz_25_36`, `anz_37_oltre`: driver dell'assistenza (anno 1 / anni 2+) e dei rinnovi |
| Uscite e rinnovi | `uscite_<motivo>`, `uscite_totali`, `scadenze`, `rinnovi` |
| Volumi (× `TEC_AI_VOL_MOLT`) | `visite`, `visite_registrate`, `audio_min`, `turni_ai`, `documenti_fiscali`, `msg_wa_toof/studio`, `firme_fea_toof/studio`, `studi_conserv_toof/studio` |
| Referral | `ref_firmati`, `ref_maturati_n/mesi`, `ref_esclusi_tetto_n`, `ref_annullati_n`, `ref_utilizzati_mesi/eur`, `ref_rimborsati_eur`, `ref_decaduti_mesi/eur`, `ref_residui_mesi/eur` (stock) |
| Ricavi | `canone_listino`, `sconto_pilota/lancio/presentato/referral`, `canone_netto`, `storni_prova`, `nc_referral`, `ricavi_residui_cessazione`, `canoni_residui`, `rimborso_decadenza_referral`, `ricavi_canoni`, `ricavi_wa/fea/conserv/migrazione`, `ricavi_accessori`, `ricavi_totali` |
| Fatture e IVA | `fatture_n` (per lo SDI), `fatturato_netto`, `iva_fatture`, `fatturato_lordo`, `note_credito_netto`, `iva_note_credito`, `iva_vendite_netta`, `periodi_gratuiti` |
| Incassi e saldi | `incassi`, `incassi_n` (transazioni d'incasso effettive: base delle commissioni del passo 5), `rimborsi`, `incassi_netti`, `nuovi_scaduti`, `perdite_crediti`, `iva_recuperabile_perdite`, `crediti_non_scaduti`, `crediti_scaduti`, `risconti_passivi`, `fatture_da_emettere` |
| Metriche | `clienti_commerciali`, `mrr`, `mrr_lordo_referral`, `mrr_commerciale`, `mrr_commerciale_lordo_referral`, `mrr_listino`, `arr`, `arpa_commerciale`, `arpa_lordo`, `arpa_paganti`, `arpp_paganti` |

**Definizioni delle metriche**
- **MRR**: somma dei canoni netti del mese (sconti di pilota, lancio e referral applicati) degli studi serviti. Comprende i piloti paganti; i canoni annuali contano per 1/12. Esclude storni, rettifiche e accessori. Non è cassa.
- **ARR** = 12 × MRR.
- **Clienti commerciali**: studi serviti esclusi i piloti in corso; comprendono gli studi in prova e quelli con canone azzerato dal referral, che restano clienti e generano costi.
- **ARPA_COMMERCIALE** = MRR dei clienti commerciali / clienti commerciali (convenzione B: premio referral come minor ricavo).
- **ARPA_LORDO** = MRR dei clienti commerciali al lordo dei premi referral / clienti commerciali (convenzione A). Stessa popolazione al numeratore e al denominatore: la differenza fra le due ARPA è solo il premio.
- **ARPA_PAGANTI** = MRR / studi con canone netto > 0 (compresi i piloti paganti). Etichetta distinta: non va confrontata con le due precedenti, perché esclude i clienti resi gratuiti dal referral.
- **ARPP_PAGANTI** = MRR / poltrone paganti.

Revisione del passo 5: la vecchia `arpa_lordo` divideva un MRR lordo di tutti i serviti per i soli paganti, mescolando popolazioni diverse; è sostituita dalle definizioni sopra (verifiche 6r–6u). LTV e payback non usano medie di ARPA, ma le coorti.

**Studi serviti e paganti.** `studi_serviti` comprende piloti gratuiti, studi in prova e studi con canone azzerato dal referral: tutti generano volumi e costi. `studi_paganti` ha canone netto > 0.

`<scenario>_coorti.csv` dà, per coorte (mese di attivazione × dimensione × canale × contratto × pilota) ed età in mesi: studi attivi, canone netto, premio referral come sconto (`premio_sconto_referral`) e come nota di credito pagata (`premio_nc_referral`), rettifiche di ricavo (storni di prova, risconti trattenuti, canoni residui), fatturato netto, incassi e rimborsi IVA inclusa, fatture emesse (`fatture_n`), transazioni d'incasso (`incassi_n`), perdite su crediti nel mese di perdita (`perdite_lorde`) e note di credito sulle fatture (`note_credito_netto`). È la base di sopravvivenza, LTV e payback del passo 5; sei riconciliazioni in più verificano che le coorti sommino ai totali (ricavi di canone, premi, incassi, perdite, saldi per studio fatturato − note − ricavi, studi serviti).

## 8. Input: natura, mancanti, scenari

Ogni input di `04_input.toml` dichiara la natura:
- **V** dato verificato. L'unico dato reale qui è l'assenza di clienti paganti documentati (`STUDI_NOTI` vuoto, pronto per i primi contratti reali, contati come `studi_reali`);
- **R** base della roadmap: prezzo, referral, fatturazione annuale;
- **D** decisione aperta, con la base di calcolo di `02`;
- **P** ipotesi di `02`;
- **ILL** valore illustrativo dichiarato solo per gli esempi;
- **DS** mancante.

**Input mancanti.** Il modello legge un input solo se il calcolo lo usa. Un DS usato:
- non diventa zero;
- è elencato in `riepilogo.md`;
- blocca i gruppi di risultati che ne dipendono, con le colonne marcate `DS` nel CSV:
  - tutti, se mancano acquisizioni, rinnovi, cessazioni, prova, piloti, go-live, capacità o quota referral;
  - ricavi e cassa, se manca un prezzo (pilota, add-on, migrazione, maggiorazione);
  - solo cassa, se mancano insoluti o tempi di perdita.

Eseguito con i soli valori di `02`, il modello non esporta serie e indica 13 input mancanti (verifica 13a).

**Scenari illustrativi** (dimostrazione, non previsione). Tutti: lancio commerciale dal mese 9, dopo 10 piloti gratuiti dal mese 6 per 3 mesi; prezzo, mix, contratto e regole referral di base.

| Input | Prudente | Base | Espansivo | Natura |
|---|---|---|---|---|
| Firme/mese (iniziale, crescita, tetto) | 2 · +5% · 25 | 4 · +6% · 50 | 6 · +8% · 120 | ILL |
| Capacità di onboarding (studi/mese) | 8 → 12 (m30) → 16 (m48) | 15 → 30 (m24) → 60 (m36) | 25 → 60 → 120 | ILL |
| Rinnovo · cessazione annua | 75% · 4% | 85% · 2% | 92% · 1% | P (`02` §3.10) |
| Go-live | 6 sett. (2 mesi) | 3 sett. (1 mese) | 2 sett. (1 mese) | P |
| Conversione piloti | 60% | 80% | 90% | ILL |
| Quota referral | 5% | 10% | 15% | ILL |
| Volumi d'uso | ×1,3 | ×1,0 | ×0,8 | P |

Valori comuni (ILL o P): prova 30 giorni con 5% di recessi; insoluti 1%.

Il quarto esempio, `base_imbuto`, calcola le acquisizioni con l'imbuto (diretto, partner, referral) invece della rampa.

**Risultati illustrativi** (da `04_output/riepilogo.md`)

| Scenario | Studi serviti a fine A1 / A3 / A5 | MRR fine A5 | Ricavi A5 | Incassi netti A5 (IVA incl.) | Risconti fine piano |
|---|---|---:|---:|---:|---:|
| Prudente | 10 / 90 / 293 | 48,8 k€ | 646 k€ | 884 k€ | 295 k€ |
| Base | 20 / 232 / 956 | 159,1 k€ | 1.879 k€ | 2.676 k€ | 964 k€ |
| Espansivo | 28 / 494 / 2.559 | 420,3 k€ | 4.790 k€ | 6.863 k€ | 2.554 k€ |
| Base con imbuto | 12 / 120 / 400 | 66,5 k€ | 812 k€ | 1.127 k€ | 398 k€ |

Rispetto alla prima consegna i ricavi A5 crescono (base +144 k€) solo per la FEA rifatturata: non scende più a 0,70 €/firma oltre 200 studi (v. §10). I canoni sono invariati. Nel passo 5 il calendario sposta piloti e lancio: i valori di questa tabella sono quelli del passo 4 da solo.

Gli incassi superano i ricavi per due ragioni: l'IVA incassata va versata, e i canoni annuali anticipati coprono servizio futuro (risconti). Nel prudente gli ultimi 7 mesi mostrano studi pronti fermi per capacità (avviso K-14).

## 9. Verifiche

`04_verifiche.py`: **121 verifiche superate su 121** (3/12/2026, dopo i raccordi del passo 5). In più, ogni esecuzione controlla **23 riconciliazioni** interne per scenario: 92 su 92 sui quattro esempi (4/12/2026, dopo la revisione del passo 5).

| # | Caso | Risultato atteso (a mano) |
|---|---|---|
| 1 | Annuale anticipato, 2 poltrone, rinnovo | fatture 2.136 € in m1 e m13; IVA 469,92; incassi 2.605,92 in m2 e m14; ricavi 178 €/mese; risconti 1.958 a fine m1, 0 a fine m12; con orizzonte 18: risconti finali 1.068 e nessun ricavo oltre il piano |
| 2 | 12 mesi fatturati mensilmente | 24 fatture da 178; stessi ricavi e MRR dell'annuale; stessi studi attivi con tassi uguali; incassi diversi. Cessazione in m7: residui non fatturati (ricavi 1.068) o fatturati (2.136); con annuale: risconto trattenuto (1.068) o rimborso pro quota (1.302,96). Trimestrale posticipata: fatture da emettere 178/356/0 |
| 3 | Piloti | gratuito: 2 serviti, 0 paganti, utilizzo pieno; in m4 una conversione e un'uscita; acquisiti una volta. Scontato al 50%: 178 €/mese di ricavi e di sconto |
| 4 | Coda di onboarding | 5 firme, capacità 2: attivazioni 2/2/1, attesa 5/3/1/0, nessun ricavo prima dell'attivazione |
| 5 | Cessazione e mancato rinnovo | 2 cessazioni, poi 4 rinnovi su 8 sopravvissuti; 6 uscite e 4 attivi; con tassi 10%/80% su 99 studi: 99 × 0,9 × 0,8 ± 3; 10 disdette su 100 con impegno mensile |
| 6 | Referral | 1 referral: fattura di rinnovo 1.424 (8 × 178), 4 mesi gratuiti, 712 €; finestre: 118,67 €/mese per 12 mesi; 3 referral: anno gratuito senza fattura, il 4° escluso dal tetto; rimborso: −712 € e 868,64 € in m4; proroga: rinnovo spostato a m17; presentato che recede: nessun premio; nessuna catena nello stesso mese. ARPA con un cliente azzerato dal referral (6r–6u): 5 clienti commerciali, 4 paganti; commerciale 71,20 €, lorda 106,80 €, paganti 89 €; MRR lordo − MRR = sconto; piloti esclusi |
| 7 | Decadenza | 4 mesi in banca persi (712 €) o rimborsati (868,64 €); fine piano prima del rinnovo: 4 mesi residui |
| 8 | Servizi | FEA rifatturata 224 × 0,19 × 1,10 = 46,816 €/mese con IVA incassata; inclusa: nessun ricavo; diretta: volumi a carico dello studio; WhatsApp 8,88 €; conservazione 1,00 €; add-on e migrazione a pagamento. FEA wholesale scelta dal mese 3 (8g–8j): 224 × 0,19 × 0,70 da m3; 250 studi senza scelta restano a 1,10 €; valore non valido → errore |
| 9 | Insoluto, rimborso, saldi | insoluto 10%: incasso 2.345,33, scaduto 260,59, perdita in m8, ricavi invariati; recesso in prova già incassato: rimborso 2.605,92, ricavi netti 0; non ancora incassato: nessun movimento; firma in m6 con orizzonte 6: risconti 1.958 e credito 2.605,92 |
| 10 | Riconciliazioni | 9 combinazioni complete (contratti misti, finestre, proroga, rimborso, decadenza rimborsata + pro quota, residui fatturati, tetto illimitato, attivazioni desiderate, lancio + premio al presentato); imbuto 50 → 30 demo, coda +20, 6 firme; coorti = totali mensili su contratti misti, rimborso e decadenza (10c) |
| 11 | Sensibilità | prezzo +10% → ricavi di canone esattamente +10% e clienti invariati; mix verso 3 poltrone → più poltrone e MRR; acquisizioni ×2 → firme ×2; rinnovo 95% → invariato fino alla prima scadenza, poi più studi; quota referral doppia → stesse firme, più premi, meno canone |
| 12 | Non supportato ed errori | eccezione esplicita (v. §10) |
| 13 | Input mancanti | dizionario bloccato; solo insoluti DS → bloccata solo la cassa; DS non usato non blocca |

**Riconciliazioni interne** (a ogni esecuzione; il calcolo si ferma se una fallisce):
- firmati = serviti + in attesa + usciti;
- uscite per motivo = studi cessati;
- attivazioni + attivazioni pilota = attivati;
- mix entro uno studio;
- fatture − note di credito − incassi + rimborsi − perdite = crediti;
- Σ ricavi = Σ fatturato − Σ note di credito − risconti + fatture da emettere;
- IVA netta = 22% del fatturato netto;
- premi maturati = utilizzati + decaduti + rimborsati + residui;
- ogni premio ha un presentatore attivato prima della firma del presentato;
- premi ≤ presentati;
- tetto rispettato.

## 10. Limiti e combinazioni non supportate

Producono un'eccezione esplicita, mai una sostituzione silenziosa:
- `INC_DECORRENZA = firma`: fatturare prima dell'attivazione richiede una regola sugli anticipi degli studi in coda;
- `CON_RINNOVO = passaggio_mensile`;
- `EXP_POLT ≠ 0`;
- `REF_TETTO` in euro;
- proroga + finestre;
- proroga con premio non intero;
- durate diverse da 1/12/24/36 mesi.

Limiti rilevanti:
- la penale di recesso (`CON_RECESSO` con penale) non è calcolata;
- `CON_PREAVVISO` non sposta i conteggi;
- il nuovo listino si applica solo tramite `PRZ_RINNOVO`;
- le demo in coda non decadono;
- un insoluto non causa un'uscita (le uscite per morosità stanno in `CES_ANNUA`) e non annulla i premi referral;
- FEA: la tariffa dipende dal fornitore scelto, non dal numero di studi. Openapi (1,10 €/firma) dal primo mese; wholesale (0,70 €) solo dal mese `SRV_FEA_WHOLESALE_DAL`, che il passo 5 accetta solo con E-31 completato (WS TS diretto) e segnala il contratto con volumi minimi come da verificare. La stessa tariffa vale per costo e rifatturazione (verifiche 8g–8j);
- `ACQ_LAG` non serve qui: è usato dal passo 5 per sfasare la spesa commerciale.

## 11. Passaggio di consegne al passo 5

Il passo 5 importa `04_modello.py` (come fa `04_verifiche.py`) o legge i CSV, e usa:
- **driver dei costi (T1–T6, T9)**:
  - studi serviti per dimensione (AI, WhatsApp, FEA inclusi) e totali (infrastruttura, SRE, connettori);
  - documenti fiscali;
  - anzianità (assistenza);
  - attivazioni e attivazioni cumulate (migrazione, formazione, setup);
  - firme per canale (provvigioni, costi residui del referral);
  - demo (capacità commerciale);
  - `fatture_n` e incassi (commissioni);
  - volumi `_toof` (mai quelli `_studio`);
- **cassa**:
  - `incassi`, `rimborsi`, `iva_vendite_netta` (da liquidare con `IVA_LIQ`);
  - `perdite_crediti` (G&A);
  - saldi di crediti e risconti;
- **metriche**:
  - `_coorti.csv` per sopravvivenza, LTV e payback;
  - `_referral.csv` + `arpa_lordo` per la convenzione A;
  - `ricavi_totali` netti per la convenzione B.

Il premio è già nei ricavi: non va aggiunto ai costi.

## 12. Da discutere

1. **Risconto trattenuto alla cessazione** con `RIMB_REGOLA = nessuno`: diventa ricavo alla cessazione (scelta contabile proposta). Va confermato con il commercialista, così come la deducibilità delle perdite su crediti e il recupero dell'IVA (DV).
2. **Valori di avvio**: piloti (inizio, durata, prezzo, conversione), prova, quota referral e capacità di onboarding sono ILL. Le prime demo e i piloti dovrebbero sostituirli.
3. **Servizi rifatturati ai piloti**: nella base la FEA a consumo si fattura anche durante il pilota gratuito. Alternativa: includerla nel pilota.
4. **Ordine nel mese del referral**: un premio maturato si usa già sulla fattura dello stesso mese. È più favorevole al cliente di un mese rispetto all'ordine inverso.
5. **`INC_DECORRENZA = firma`**: da implementare solo se si vuole fatturare alla firma.
