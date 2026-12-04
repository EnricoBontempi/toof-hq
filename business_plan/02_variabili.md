# Passo 2 — Variabili del business plan e alternative

Data: 3 dicembre 2026 (rev. 1) · Stato: **completato** (integrazioni del passo 3 nel §8, del passo 4 nel §9) · Roadmap: [business_plan_roadmap.md](./business_plan_roadmap.md) · Passo precedente: [01_inventario.md](./01_inventario.md)

Questo documento è il **dizionario degli input** del modello: cosa si può modificare, con quale valore di partenza, con quale stato dell'evidenza e con quali effetti. Non contiene calcoli: le tabelle di costo sono del passo 3, il motore dei passi 4–5.

Fonti riprese dall'inventario (§2 di `01`) e riaperte in modo mirato:
- [04 SINTESI](../research/04-ai-openweight-vs-api/SINTESI.md) (AI, 30/11/2026);
- [05a](../research/05-architettura-connettori/05a-ARCHITETTURA-SINTESI.md), [05b](../research/05-architettura-connettori/05b-CONNETTORI-SINTESI.md), [05c](../research/05-architettura-connettori/05c-IMPORTATORI-SINTESI.md) (infrastruttura, connettori, migrazione, 30/11/2026);
- [06 SINTESI](../research/06-gap-stima/SINTESI.md) (effort, 1/12/2026);
- [07 MODELLO-COSTI](../research/07-costi-decisione/MODELLO-COSTI.md) (solo controllo incrociato, 2/12/2026).

Nessuna nuova ricerca esterna in questo passo.

**Rev. 1.** Quattro correzioni, senza cambiare la struttura:
1. LTV definito come somma mensile dei margini di contribuzione di una coorte, con sopravvivenza su rinnovi, cessazioni e rimborsi, entro un orizzonte esplicito (§3.3, §5.1);
2. convenzione unica per il premio referral in LTV, CAC e payback, con esempio di riconciliazione (§3.4);
3. contratto, fatturazione, incasso, rinnovo, recesso e rimborso separati: la perdita di clienti dipende dal contratto, non dalla frequenza di pagamento (§3.2);
4. attività necessarie distinte dalla spesa esterna, con coperture anche miste e requisiti professionali registrati solo se verificati (§3.5, §3.6, K-10).

---

## 0. Legende

**Natura dell'input**

| Sigla | Significato |
|---|---|
| **V** | Dato verificato su fonte primaria (norma, listino, documento ufficiale) |
| **S** | Stima delle ricerche in repo (formula o range di mercato), non misurata su Toof |
| **P** | **Ipotesi proposta** in questo documento, motivata; non è un dato né una decisione dei founder |
| **D** | Decisione aperta: si rappresenta come alternativa selezionabile |
| **R** | Base fissata dalla roadmap (3/12/2026) |
| **DV** | Interpretazione o applicabilità da validare con un professionista |

**Stato del valore**
- **DS = da stimare.** Il valore manca. Il modello non lo tratta come zero: segnala l'input mancante e marca i risultati come «incompleti».
- **0 (scelto).** Zero è una scelta esplicita dello scenario, ammessa e visibile nei controlli.
- Un numero senza altra indicazione è il valore base, con la natura indicata nella tabella.

Importi sempre **IVA esclusa**, salvo dove indicato. Mesi del piano numerati da 1 (`m1`).

> **Nota sul passo 1.** In `01` §4 (L-08) la regola anti-doppio conteggio dice che il cliente da referral entra «senza CAC di altri canali». Qui la regola è precisata: il cliente si conta **una volta**, ma può generare sia costi commerciali (demo, chiusura, onboarding) sia il premio referral (§3.4, controllo K-07). `01` non è stato modificato.

---

## 1. Struttura del modello

Sette blocchi in sequenza, tutti a granularità **mensile**:

```
Calendario e finanziamento ─┐
Prezzi e clienti ───────────┼─► Clienti attivi e poltrone ─► Ricavi maturati / Fatture / Incassi / IVA ─┐
Acquisizione e mantenimento ┤                                                                          ├─► Conto economico ─► Cassa ─► Fabbisogno e metriche
Referral ───────────────────┘                                                                          │
Selettori tecnici ─► Costi d'uso, capacità, effort ──┐                                                 │
Risorse e costi (sviluppo, vendita, servizio, G&A) ──┴─────────────────────────────────────────────────┘
```

**Principi**

1. **Due modalità di finanziamento.**
   - *Fabbisogno*: il modello calcola il **capitale necessario** (minimo della cassa senza raccolta, più la riserva).
   - *Vincolo*: l'utente inserisce il **capitale disponibile** e il modello mostra fin dove arriva: mese di esaurimento, clienti e traguardi raggiunti, runway.
2. **Quattro classi di costo**, per margini interpretabili:
   - **costo del servizio** (COGS): infrastruttura, AI, connettori, servizi inclusi, commissioni d'incasso, assistenza, operations;
   - **costi di attivazione** per nuovo studio: migrazione, formazione, setup. Sono fuori dal margine lordo e dentro il costo complessivo di acquisizione (CAC_TOT, §5.1);
   - **spese operative**: sviluppo, vendita e marketing, generali e amministrative, compliance;
   - **imposte**.
3. **Risorse come spese.** Ogni attività (sviluppo, vendita, onboarding, assistenza, operations) ha un **carico** (giorni-persona, ore o FTE) e una **copertura**: personale già contabilizzato, lavoro interno non retribuito, fornitore esterno o una combinazione per quote (§3.5). Un'attività necessaria non implica un esborso esterno; una copertura senza esborso costa 0 € ma il carico resta visibile negli output.
4. **Selettori tecnici con conseguenze complete.** Provider, stack AI, connettori e migrazione cambiano insieme costi, capacità, effort di sviluppo, FTE di operations e, se si cambia in corsa, il costo del cambio.
5. **Scenari e configurazioni separati.**
   - *Scenario* (prudente, base, espansivo, personalizzato): ipotesi di mercato ed esecuzione.
   - *Configurazione*: insieme di scelte tecniche e commerciali.
   - Un risultato = scenario × configurazione.
6. **Gli indicatori sono output.** CAC, LTV, payback, pareggio, burn, runway e fabbisogno si calcolano; non si inseriscono (§5).
7. **Clienti reali e ipotetici in righe distinte.** Al 3/12/2026 non risultano clienti paganti documentati (`01` §1).

---

## 2. Variabili principali e selettori

È il pannello dell'utente: circa 30 manopole. Il resto (§3) sono parametri di dettaglio con valori di default.

### 2.1 Calendario e finanziamento

| ID | Variabile | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| CAL_INIZIO | Mese 1 del piano | mese | **gen 2027** | solo gennaio (il passo 5 respinge altri mesi: §10) | P | `07` usava gen 2027 (`01` §2.7) | Allinea date normative (Data Act 12/1/2027, TS) |
| CAL_ORIZZONTE | Orizzonte | mesi | **60** | 36–84 | P | Con contratti annuali e pareggio incerto, 36 mesi possono non mostrare il rinnovo della seconda e terza coorte | Lunghezza delle serie; LTV troncato |
| CAL_LANCIO_MODO | Come si fissa il lancio commerciale | selettore | **calcolato** | calcolato (fine sviluppo M2) · data inserita | D | `06` SINTESI §2 | Inizio delle vendite oltre i piloti |
| FIN_MODO | Modalità di finanziamento | selettore | **fabbisogno** | fabbisogno · vincolo | — | Roadmap | Capitale calcolato oppure capitale come limite |
| FIN_RACC_MESE | Mese di chiusura della raccolta | mese | **DS** | `m1`–`m18` | D | — | Avvio delle spese retribuite; controllo K-01 |
| FIN_RACC_IMPORTO | Capitale disponibile (solo modalità vincolo) | € | **DS** | 0–5 M€ (esplorativo) | D | — | Cassa iniziale, runway |
| FIN_RISERVA | Riserva di cassa minima | mesi di uscite | **6** | 3–12 · oppure importo in € | P | Prassi prudenziale: copre il tempo per una raccolta successiva. Non verificato | Si somma al fabbisogno; soglia di allarme |
| FIN_APPORTI | Apporti personali dei founder | € | **0 (scelto)** | 0 | R | Roadmap | Esclusi dalla base |

### 2.2 Prezzo e clienti

| ID | Variabile | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| PRZ_POLTRONA | Prezzo di listino | €/poltrona/mese | **89** | 70–150 (sensibilità, non previsione) | R | Roadmap 3/12 | Ricavi, ARPA, margine, LTV |
| CON_DURATA | Durata dell'impegno contrattuale | mesi | **12** | 1 (disdettabile ogni mese) · 12 · 24 · 36 | P (coerente con la base R) | Roadmap: fatturazione annuale | Scadenze di rinnovo, regola di perdita (K-05) |
| PRZ_FATTURAZIONE | Periodicità di fatturazione | selettore | **annuale anticipata** | annuale · trimestrale · mensile, anticipata; ammessa con qualsiasi durata ≥ periodo | R / D | Roadmap; alternative da `01` L-06 | Fatture, incassi, risconti, commissioni. **Non** incide sulla perdita di clienti |
| CON_MIX | Quote di clienti per combinazione durata × fatturazione | % | **100% «12 mesi, annuale anticipata»** | es. «12 mesi, mensile» · «1 mese, mensile» | D | — | Permette di confrontare le alternative senza cambiare la base |
| CLI_MIX | Quote di studi con 1 / 2 / 3 poltrone | % | **26 / 59 / 15** | quota «3» 0–30% | P | Rapporto 1:2 da Key-Stone ≈2015 (23:51, `ASSUNZIONI` §1); quota «esattamente 3» **senza fonte** | Poltrone medie (1,89 in base), ricavo e costo AI per studio |
| PIL_N | Studi pilota | studi | **10** | 0–20 | S / D | `06` M1 «pilota controllato 10 studi» | Primi ricavi, costi di migrazione |
| PIL_PREZZO | Prezzo dei piloti | % del listino | **DS** | 0 · 50 · 100 | D | `01` L-10 | Ricavi dei piloti |
| PIL_CONV | Piloti che diventano paganti a pieno prezzo | % | **DS** | 50–100 | D | — | Clienti all'avvio commerciale |
| SRV_INCLUSI | Servizi accessori (WhatsApp, FEA, conservazione gestita, migrazione assistita) | selettore per servizio | v. §3.2 | incluso · add-on · a consumo · a carico diretto dello studio | D | `05b`, `05c`; `01` L-09 | Ricavi accessori, COGS, CAC |

### 2.3 Acquisizione e mantenimento

| ID | Variabile | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| ACQ_MODO | Modo di calcolo delle acquisizioni | selettore | **inserite** | inserite · imbuto | D | `01` L-03 | Uno solo attivo (K-06) |
| ACQ_NUOVI | Nuovi studi/mese dopo il lancio (modo «inserite») | studi/mese | **DS** | rampa: valore iniziale, crescita mensile, tetto. Esplorativo 1–500/mese | D | `07` usava 10/20/40 solo come sensibilità | Crescita, costi variabili, capacità |
| ACQ_BUDGET | Budget di vendita e marketing | €/mese o €/nuovo studio | **DS** | 0 (scelto) – … | D | Nessuna fonte (`01` §2.6) | CAC, cassa |
| REN_TASSO | Rinnovo alla scadenza dell'impegno (contratti ≥ 12 mesi), in % degli studi **ancora attivi alla scadenza** | % | **DS** · per scenario P 75 / 85 / 92 | 60–98 | P | Nessuno storico Toof; valori solo come scenari | Clienti, LTV, ricavi anni 2+ |
| CES_ANNUA | Cessazioni durante l'impegno (chiusura dello studio, recesso ammesso, risoluzione), in % annua degli studi attivi; applicata come probabilità mensile equivalente | % annua | **DS** · P 2 | 0–5 | P | Nessuna fonte | Fine del servizio; rimborso secondo RIMB_REGOLA |
| ONB_CAPACITA | Attivazioni possibili al mese | studi/mese | **calcolata** | da FTE di onboarding × produttività; oppure illimitata | — | `05c` (tempi per livello) | Coda di attivazione, ritardo dei ricavi |

### 2.4 Referral

| ID | Variabile | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| REF_ATTIVO | Programma referral | sì/no | **sì** | sì · no | R | Roadmap | Sconti, acquisizioni da referral |
| REF_SCONTO | Sconto per presentato diventato cliente | % del canone del presentatore × mesi | **33,3% × 12** | 0–50% × 6–12 | R | Roadmap | Valore di ogni referral = **4 mensilità** del presentatore |
| REF_APPLICAZIONE | Come si usa lo sconto con un canone annuale già pagato | selettore | **D: credito al rinnovo** (base di calcolo) | credito al rinnovo · rimborso pro quota · proroga della scadenza · sconto sulle fatture successive (fatturazione infrannuale) | D | `01` L-08 | Tempi di cassa e di riduzione dei ricavi |
| REF_QUOTA | Quota dei nuovi studi da referral | % nuovi | **DS** | 0–50 | P | Nessun dato | Ripartizione fra canali, costo dei premi |

### 2.5 Risorse e costi

| ID | Variabile | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| SVI_COPERTURA | Copertura dello sviluppo | selettore | **D** (base di calcolo: interna retribuita) | interna retribuita · esterna · mista (% esterna) · non retribuita | D | `01` L-01, C-03 | Costo, durata, fabbisogno |
| SVI_EFFORT_BASE | Effort di riferimento | selettore | **AI-assistito** | classico · AI-assistito | S | `06` BACKLOG §5 (compressione −28,7% non misurata) | Giorni-persona M1/M2/M3 |
| SVI_EFFORT_MOLT | Moltiplicatore dell'effort | × | **1,0** | 0,8–1,5 | P | `01` L-17 | Costo e durata |
| SVI_FTE | Capacità di sviluppo finanziata | FTE | **2,5** | 0,5–6 | S | `06` SINTESI §2 (M1 con 2,5 FTE) | Durata = effort ÷ capacità |
| FON_COMP | Compenso per founder retribuito | €/mese costo azienda | **DS** | 0 (scelto) – … | D | Roadmap: nessun compenso prima della raccolta | Spese fisse, fabbisogno |
| FON_N / FON_DEC | Founder retribuiti e decorrenza | n · mese o evento | **DS** · dalla raccolta | 0–3 · raccolta, lancio, soglia di MRR | D | Roadmap | Come sopra |
| GEA_LIVELLO | Costi generali e amministrativi | €/mese + una tantum | **DS** | voci in §3.6 | — | Assenti in repo (`01` L-05) | Spese fisse |
| TAX_MODO | Imposte sul reddito | selettore | **calcolate** | calcolate · 0 (scelto) · DS | DV | IRES/IRAP, §3.9 | Risultato netto, cassa |

### 2.6 Selettori tecnici

| ID | Variabile | Alternative | Base | Natura | Fonte | Conseguenze aggiornate |
|---|---|---|---|---|---|---|
| TEC_CLOUD | Provider infrastruttura | OVH HDS Milano · Scaleway HDS · AWS Milano · AWS Sovereign · Hetzner + CNPG · Render/Supabase (solo senza dati reali) | **D** (base di calcolo: OVH HDS) | A | `05a` SINTESI §2–3 | Infra €/mese per scaglione, FTE di operations, effort M1, egress, costo di un cambio futuro |
| TEC_AI | Stack AI | A1 OpenAI UE · A2 Mistral UE · A3 Bedrock UE · B1 ibrida API · B2 ibrida + STT in casa · C1/C2 GPU in affitto · D1/D2 colocation | **D** (base di calcolo: A2 fino al router, poi B1; B2 come configurazione o confronto su orizzonte, non a soglia fissa: `03` §2.3 f) | A | `04` SINTESI | Costo per poltrona, costi fissi GPU, effort del router, approvazioni |
| TEC_FISCALE | Connettore SDI/TS | intermediario · Web Service TS diretto (valutato su orizzonte, `03` §2.4 a) | **intermediario** | A | `05b` §1.3, `06` E-31 | Costo per studio, +14–19 gg di sviluppo |
| TEC_CONSERV | Conservazione a norma | AdE gratuita · gestita | **AdE gratuita** | A | `05b` §1 | +0,25–1 €/studio/mese se gestita |
| TEC_MDR | Scenario dispositivo medico (classe IIa) | no · sì | **no** | DV | `01` SINTESI §2 | +47–125 k€, +23–55 k€/anno, ritardo 12–24 mesi sulle funzioni interessate |

### 2.7 Scenario

| ID | Variabile | Alternative | Base |
|---|---|---|---|
| SCN_ATTIVO | Scenario di mercato ed esecuzione | prudente · base · espansivo · personalizzato | base |

I valori per scenario sono in §3.10.

---

## 3. Parametri di dettaglio per area

### 3.1 Calendario, fasi e finanziamento

| ID | Parametro | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| CAL_SVI_INIZIO | Inizio dello sviluppo retribuito | mese | = FIN_RACC_MESE | ≥ raccolta se FIN_PRE = vietate | D | Roadmap | Durata del periodo senza ricavi |
| CAL_M1_DURATA | Durata di M1 (pilota) | mesi | **calcolata** | calcolata (effort ÷ capacità) · inserita | S | `06`: 4–5 mesi con 2,5 FTE | Data dei piloti |
| CAL_PIL_DURATA | Durata del pilota prima del lancio | mesi | **calcolata** (= durata M2) | 1–6 · inserita | S | `06`: M2 in 2–2,5 mesi | Data di lancio |
| FIN_PRE | Spese prima della raccolta | selettore | **vietate** | vietate (controllo K-01) · differite e pagate alla chiusura | D | Roadmap: nessun apporto personale | Costi legali/costituzione anticipati |
| FIN_T2 | Seconda tranche | sì/no · mese o traguardo · € | **no** | traguardo (es. N studi, MRR) | D | — | Fabbisogno in due fasi |
| FIN_ALTRE | Fonti non equity (bandi, crediti d'imposta, finanziamenti) | €, mese, probabilità | **0 (scelto)**, «non acquisite» | voci separate, scenario dedicato | D / DV | `01` L-18 | Mai incluse nel capitale necessario base; mostrate in riga separata |
| FIN_CASSA_MIN | Soglia di allarme | € | = riserva | — | — | — | Controllo K-02 |

### 3.2 Prezzi, contratto, sconti, servizi e incasso

**Condizioni contrattuali.** Sei elementi indipendenti: la frequenza di pagamento non decide la durata dell'impegno né la possibilità di recedere. La base resta **89 €/poltrona/mese, impegno di 12 mesi, fatturazione annuale anticipata**. Le altre combinazioni (per esempio impegno di 12 mesi fatturato e pagato ogni mese) sono alternative del modello, non decisioni approvate.

| ID | Elemento | Unità | Base | Range / alternative | Natura | Effetti |
|---|---|---|---|---|---|---|
| CON_DURATA | Durata dell'impegno (§2.2) | mesi | 12 | 1 · 12 · 24 · 36 | P | Mesi di scadenza |
| CON_RINNOVO | Modalità di rinnovo | selettore | **tacito per pari durata** | tacito · espresso · passaggio a durata 1 mese | D | Chi decide alla scadenza; REN_TASSO |
| CON_PREAVVISO | Preavviso di disdetta prima della scadenza | giorni | **DS** | 0–90 | D | Mese in cui la perdita è nota |
| CON_RECESSO | Recesso anticipato durante l'impegno | selettore | **solo per giusta causa o cessazione dello studio** | non ammesso · ammesso con penale · ammesso liberamente | D | Quali eventi rientrano in CES_ANNUA |
| CON_RESIDUO | Canoni residui dell'impegno alla cessazione (se fatturazione non anticipata per l'intero periodo) | selettore | **non incassati** (base prudente) | dovuti e incassati · dovuti con insoluto · condonati | D | Incassi dopo la cessazione |
| PRZ_FATTURAZIONE | Periodicità di fatturazione (§2.2) | selettore | annuale anticipata | annuale · trimestrale · mensile | R / D | Fatture e risconti |
| INC_SCADENZA | Scadenza della fattura | selettore | **anticipata, a inizio periodo** | anticipata · posticipata (fine periodo) | D | Mese di incasso |
| INC_METODO | Strumento d'incasso | selettore | **DS** | bonifico · SDD · carta | D | Commissioni, insoluti |
| RIMB_REGOLA | Rimborso alla cessazione per importi già incassati e non ancora goduti | selettore | **D** (base di calcolo: nessun rimborso oltre il periodo di prova) | nessuno · pro quota · solo entro RIMB_PROVA | D | Cassa alla cessazione. I ricavi dei mesi non serviti non sono mai rilevati come canone del mese; con «nessuno» il risconto trattenuto diventa ricavo alla cessazione, in una riga separata (§9) |
| RIMB_PROVA | Periodo iniziale di recesso con rimborso integrale | giorni | **DS** | 0–60 | D | Clienti che escono subito; decorrenza referral |
| RIMB_PROVA_QUOTA | Nuovi studi che recedono nel periodo di prova | % nuovi | **DS** | 0–15 | P | Ricavi stornati, costi di attivazione senza ricavo |

Regole di perdita, che dipendono solo dal contratto:
- contratti con impegno ≥ 12 mesi: CES_ANNUA durante l'impegno, REN_TASSO alla scadenza sugli studi ancora attivi;
- contratti con impegno di 1 mese: solo CHURN_MENS (disdetta a ogni scadenza mensile), senza CES_ANNUA;
- un cliente esce una sola volta, per un solo motivo; RIMB_PROVA_QUOTA precede tutti gli altri eventi.


| ID | Parametro | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| PRZ_POLT_FATT | Definizione di poltrona fatturabile | selettore + rapporto | **riunito fisico, minimo 1 per studio**; rapporto 1,0 | riunito · postazione con agenda · utenti clinici | D | `01` §5 q.4 | Poltrone fatturate per studio |
| PRZ_MENSILE_MAGG | Maggiorazione per fatturazione infrannuale e/o impegno di 1 mese | % per combinazione | **DS** | 0–25 | D | — | Solo per le combinazioni di CON_MIX diverse dalla base |
| PRZ_RINNOVO | Variazione di prezzo al rinnovo | %/anno | **0 (scelto)** | 0–5 | P | — | ARPA negli anni 2+ |
| PRZ_NUOVO_SU_ESISTENTI | Un nuovo listino si applica ai clienti esistenti | selettore | **al rinnovo** | al rinnovo · mai | D | — | Ricavi in sensibilità |
| SCO_LANCIO | Sconto di lancio | % × mesi × finestra | **0 (scelto)** | es. 20–50% × 12 mesi | D | `07` simulava −50% anno 1: non è in roadmap | Ricavi anno 1, payback |
| SRV_WA | WhatsApp Business | selettore | **a carico diretto dello studio** | incluso (8,72–10,32 €/studio/mese) · add-on | S / D | `05b` §3 nota 1 | COGS o ricavo accessorio |
| SRV_FEA | Firma elettronica avanzata (OTP) | selettore | **a consumo, pass-through** | incluso · a consumo | S / D | `05b` §1.4: 0,85→0,55 €/firma | COGS 0 se pass-through |
| SRV_CONSERV | Conservazione gestita | selettore | **non inclusa** (AdE gratuita) | inclusa · add-on | S / D | `05b` | +0,25–1 €/studio/mese |
| SRV_MIG | Migrazione assistita (livello 2) | selettore + € | **inclusa** (base prudente sulla cassa) | inclusa · a pagamento (prezzo DS) · inclusa solo con impegno pluriennale | D | `05c` §3; `01` L-09 | Costo di attivazione, ricavo una tantum |
| INC_DECORRENZA | Inizio di fatturazione e servizio | selettore | **all'attivazione** (go-live) | firma · attivazione | D | — | Ritardo tra vendita e ricavi |
| INC_GIORNI | Tempo d'incasso dalla scadenza della fattura | giorni | **30** | 0–60 | P | Prassi B2B; da decidere nelle condizioni contrattuali | Spostamento della cassa (0 o 1 mese) |
| INC_INSOLUTI | Fatture non incassate | % del fatturato, per periodicità | **DS** · P 1 | 0–5 | P | Nessuna fonte | Perdite su crediti (spese generali) |
| INC_COMMISSIONI | Commissioni d'incasso | % + €/transazione | **DS** | SDD/bonifico/carta | — | Preventivi al passo 3 | COGS |
| IVA_ALIQUOTA | IVA sul canone | % | **22** | — | V | Aliquota ordinaria, art. 16 DPR 633/1972 | Incassi lordi; ricavi invariati |
| IVA_LIQ | Liquidazione IVA | selettore | **DS** | mensile · trimestrale | DV | Regime da confermare con il commercialista | Tempi di versamento; credito IVA nella fase di avvio |
| IVA_INDETR_STUDIO | IVA indetraibile per lo studio (prestazioni esenti) | informativo | 108,58 €/poltrona lordo | — | DV | `01` C-05 | Solo posizionamento: non incide sui ricavi di Toof |

### 3.3 Acquisizione, onboarding, assistenza, rinnovi

**Modo «inserite»**

| ID | Parametro | Unità | Base | Natura | Effetti |
|---|---|---|---|---|---|
| ACQ_RAMPA | Nuovi/mese: iniziale, crescita %/mese, tetto | studi | DS | D | Profilo di crescita |
| ACQ_CAC_VAR | Costo commerciale per nuovo studio (provvigioni, demo) | €/studio | DS | P | Vendita e marketing, CAC |
| ACQ_FISSO | Spesa commerciale fissa (personale, eventi, digitale) | €/mese | DS | D | Vendita e marketing |
| ACQ_LAG | Ritardo tra spesa e cliente attivo | mesi | **DS** · P 2 | P | La spesa precede i ricavi; payback reale |

**Modo «imbuto»**: un set per canale; i nuovi studi sono un output.

| ID | Parametro | Unità | Base | Natura | Effetti |
|---|---|---|---|---|---|
| CAN_LISTA | Canali attivi | elenco | diretto · agenti a provvigione · partner/associazioni · digitale · eventi · referral | D | — |
| CAN_LEAD | Contatti generati per canale | n/mese, oppure € per contatto × budget | DS | P | Ingresso dell'imbuto |
| CAN_CONV_DEMO / CAN_CONV_CLI | Conversione contatto→demo e demo→cliente | % | DS | P | Nuovi studi |
| CAN_CICLO | Durata del ciclo di vendita | mesi | DS | P | Ritardo |
| CAN_COSTO | Struttura di costo per canale | fisso €/mese · €/contatto · €/demo · provvigione (% del 1° anno o €) · quota ricorrente ai partner (% dei ricavi) | DS | D | Vendita e marketing; la quota ricorrente ai partner va in COGS |
| CAN_CAPACITA | Demo gestibili per FTE commerciale al mese | demo/FTE | DS | P | Limita la conversione |
| CAN_FTE | FTE commerciali per canale | FTE | DS | D | Costo (§3.5) e capacità |

**Onboarding e assistenza**

| ID | Parametro | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| ONB_MIG_MIX | Quote dei livelli di migrazione: L1 self-service / L2A / L2B / L2C | % | **DS** (in `05c` le quote sono ipotesi) | — | P | `05c` §3.2 | Costo di attivazione |
| ONB_MIG_ORE | Ore per livello | h/studio | 0,25–0,5 · 2–4 · 4–8 · 10–18 | — | S | `05c` tab. §3 | Carico di onboarding |
| ONB_MIG_COSTO | Costo per livello | €/studio | interno 9–22 · 70–180 · 140–360 · 350–810; esterno 14–35 · 110–280 · 220–560 · 550–1.260 | — | S | `05c` tab. §3 | Costo di attivazione |
| ONB_FORMAZIONE | Formazione per nuovo studio | h/studio | **DS** | — | — | Assente in repo | Carico e costo di attivazione |
| ONB_COPERTURA | Copertura dell'onboarding, per quote (§3.5) | selettore | personale già contabilizzato | personale già contabilizzato · non retribuita · esterna · mista | D | — | Costo vs carico |
| ONB_GO_LIVE | Tempo tra firma e attivazione | settimane | **DS** · P 2–4 | 1–8 | P | `05c`: L2 in 2–5 gg lavorativi; approvazioni esterne 1–4 sett. (`05b`) | Inizio dei ricavi |
| AST_CARICO | Assistenza per studio attivo | h/studio/mese | **DS** | decrescente con l'anzianità (anno 1 vs anni 2+) | P | Assente | COGS, FTE di assistenza |
| AST_CAPACITA | Studi seguiti per FTE di assistenza | studi/FTE | **DS** | — | P | Assente | Scaglioni di personale |

**Mantenimento**

| ID | Parametro | Unità | Base | Range / alternative | Natura | Effetti |
|---|---|---|---|---|---|---|
| CHURN_MENS | Disdetta mensile, solo per contratti con impegno di 1 mese (CON_DURATA = 1), qualunque sia la fatturazione | %/mese | **DS** | 0,5–3 | P | Clienti senza impegno annuale |
| EXP_POLT | Variazione netta di poltrone al rinnovo | % | **0 (scelto)** | −5 / +10 | P | ARPA, espansione |
| LTV_ORIZZ | Orizzonte dell'LTV di riferimento | mesi dall'attivazione | **36** | 12–60, mai oltre i mesi residui del piano per la coorte | P | LTV a orizzonte fisso confrontabile fra coorti |
| LTV_ESTRAP | Estrapolazione oltre la fine del piano | selettore + mesi + regola | **no** | sì: mesi aggiuntivi dichiarati, stessi parametri dell'ultimo anno del piano | D | Solo in una riga separata ed etichettata; mai implicita |
| LTV_COSTI | Costi sottratti nel margine di contribuzione | selettore | **variabili per studio/poltrona** | variabili · variabili + quota dei COGS fissi a N studi | D | Separa contribuzione e margine pieno |

### 3.4 Referral: regole di dettaglio

Il valore economico di base è fisso: ogni referral valido vale **un terzo di 12 mensilità = 4 mensilità** del canone del presentatore; tre referral valgono un anno. Le alternative cambiano **quando** e **in che forma** il valore si materializza, e chi ne ha diritto. Nessuna è approvata.

| ID | Parametro | Alternative | Base di calcolo | Natura | Effetti |
|---|---|---|---|---|---|
| REF_DECORRENZA | Quando il referral diventa valido | firma · primo pagamento · fine di RIMB_PROVA · dopo N mesi di permanenza del presentato | fine di RIMB_PROVA | D | Ritardo e numero di premi |
| REF_REQ_PRESENTATO | Requisiti del presentato | pagamento annuale · permanenza minima (mesi) · poltrone minime | pagamento del 1° anno | D | Premi annullati se il presentato esce prima |
| REF_REQ_PRESENTATORE | Requisiti del presentatore | cliente attivo e in regola | cliente attivo | D | Credito perso se il presentatore cessa (REF_DECADENZA) |
| REF_SOVRAPPOSIZIONE | Come si combinano più sconti | finestre sovrapposte sommate (max 100%/mese) · «banca di mesi» consumata in sequenza | banca di mesi (4 mesi per referral) | D | Stesso valore totale, profilo temporale diverso |
| REF_TETTO | Tetto | 3 referral/anno (= anno gratis) · illimitato con accumulo negli anni successivi · tetto in € | 3/anno | D | Costo massimo per presentatore |
| REF_BASE | Su cosa si calcola lo sconto | canone del presentatore (base: dipende dalle sue poltrone) · importo fisso per referral | canone del presentatore | R / D | Un presentatore da 3 poltrone vale il triplo di uno da 1 |
| REF_PREMIO_PRESENTATO | Sconto anche al nuovo studio | 0 · %×mesi | **0 (scelto)** | D | Ricavi del nuovo studio |
| REF_DECADENZA | Credito non usato se il presentatore cessa | perso · rimborsato | perso | D | Costo effettivo dei premi |
| REF_GENERAZIONE | Come nascono i referral | quota dei nuovi (REF_QUOTA, modo «inserite») · referral per studio attivo/anno × conversione (modo «imbuto») | secondo ACQ_MODO | P | Evita doppi conteggi (K-07) |
| REF_COSTI_RESIDUI | Costi commerciali che restano per un cliente da referral | % del costo variabile del canale diretto, escluso il costo di generazione del contatto | **DS** | P | Il referral non azzera demo, chiusura e onboarding |

**Contabilizzazione** (da applicare al passo 4):
- nel conto economico lo sconto è una **riduzione dei ricavi del presentatore**, rilevata nei mesi in cui si applica;
- in cassa segue REF_APPLICAZIONE: credito al rinnovo (minore incasso al rinnovo), rimborso (uscita alla maturazione), proroga (nessun incasso per i mesi aggiunti);
- nelle metriche unitarie vale la convenzione seguente.

**Convenzione per LTV, CAC e payback.** La stessa perdita economica pesa una sola volta in ciascun confronto. Il modello ammette due convenzioni e dichiara sempre quale usa (REF_CONV); non si mescolano nello stesso confronto.

| | **A — attribuzione al presentato** (base per le analisi di acquisizione) | **B — ricavi netti** (base per il valore della clientela) |
|---|---|---|
| Ricavi usati in LTV, ARPA unitario, contribuzione | **Lordi** dei premi referral ricevuti come presentatore (ARPA_LORDO) | **Netti** dei premi, come nel conto economico |
| Premio nel costo di acquisizione | Sì, nel CAC_TOT del presentato, per il valore **effettivamente goduto** atteso (dopo REF_DECADENZA e REF_TETTO) | No |
| CAC_COMM | Mai incluso | Mai incluso |
| Sconti diversi dal referral (lancio, REF_PREMIO_PRESENTATO) | Riducono i ricavi del cliente che li riceve | Uguale |

Regole:
- il premio entra in CAC_TOT solo per il valore che riduce davvero i ricavi del presentatore: i crediti decaduti non sono costi;
- in convenzione A, ARPA e margini **unitari** sono lordi dei premi. MRR, ARPA di portafoglio e conto economico restano sempre netti;
- riconciliazione (K-19): Σ contribuzioni − Σ CAC_TOT è identica nelle due convenzioni e uguale al dato del conto economico per gli stessi clienti e mesi.

**Esempio illustrativo** (numeri inventati per la verifica, non dati Toof; 12 mesi, nessuna uscita):
- presentatore P con 2 poltrone (178 €/mese);
- presentato R con 1 poltrona (89 €/mese);
- costi variabili 20 €/poltrona/mese;
- costo commerciale di R 300 €, attivazione di R 150 €;
- premio a P = 1/3 × 178 × 12 = **712 €**.

| | Conto economico | Convenzione A | Convenzione B | Errore: premio contato due volte |
|---|---:|---:|---:|---:|
| Contribuzione di P | 2.136 − 712 − 480 = **944** | 2.136 − 480 = **1.656** | **944** | 944 |
| Contribuzione di R | 1.068 − 240 = **828** | **828** | **828** | 828 |
| Costi di acquisizione di R | 300 + 150 = **450** | CAC_TOT = 450 + 712 = **1.162** | CAC_TOT = **450** | 1.162 |
| **Totale** | **1.322** | 1.656 + 828 − 1.162 = **1.322** | 944 + 828 − 450 = **1.322** | **610** (−712) |

Con A, l'LTV/CAC del canale referral (828 / 1.162) mostra il costo del premio; con B, il canale sembra più economico (828 / 450) ma P vale meno. Le due letture sono coerenti con lo stesso totale.

| ID | Parametro | Alternative | Base | Natura | Effetti |
|---|---|---|---|---|---|
| REF_CONV | Convenzione delle metriche unitarie | A · B | **A** per CAC, payback e LTV/CAC per canale; **B** per il valore del portafoglio | P | Etichetta obbligatoria sugli output unitari |

### 3.5 Risorse, personale e compensi

**Attività, carico e copertura.** Ogni attività (sviluppo, onboarding, assistenza, vendita, operations, compliance) è descritta da:
- **necessità**: obbligo verificato, misura prudenziale, opzione;
- **carico**: giorni-persona o ore, in range;
- **requisito professionale**: solo se verificato con fonte (§3.6). Senza fonte si assume che qualsiasi copertura sia ammessa, con nota DV se un report la ritiene necessaria;
- **copertura per quote**, che sommano al 100% del carico.

| Copertura di una quota | Costo nel modello | Carico |
|---|---|---|
| **Personale già contabilizzato** (ruolo in RIS_RUOLI o founder in FON_COMP) | 0 € incrementali: il costo è già nel personale | Consuma capacità del ruolo (K-14) |
| **Interna non retribuita** | 0 € | Visibile come carico non retribuito (K-13) |
| **Esterna** | Costo per unità × quota, oppure **DS** | Nessuno interno |
| **Mista** | Somma delle quote: es. bozza interna 60% + revisione esterna 40% | Ripartito |

**Regola anti-sovrapposizione.** Ogni **quota** di un'attività ha un'unica copertura per periodo. La copertura mista non è un'eccezione: divide l'attività in quote esplicite, ciascuna coperta una volta sola.

Un founder retribuito è una riga di FON_COMP con imputazione per area; non può comparire anche come ruolo in RIS_RUOLI. Il costo delle attività (§3.3, §3.6) si applica solo alla quota esterna.

**Tre stati da non confondere:**
- *attività non coperta*: quote < 100%. Il risultato non è valido se l'attività è un obbligo verificato (K-10);
- *costo da stimare*: quota esterna con importo **DS** (K-11);
- *esborso esterno 0 scelto*: quote interne o non retribuite. È ammesso e resta visibile nel carico.

Nelle metriche unitarie (CAC_TOT, contribuzione) la quota interna retribuita si valorizza al costo orario del ruolo solo come **allocazione**, senza aggiungerla una seconda volta al conto economico.

| ID | Parametro | Unità | Base | Range / alternative | Natura | Fonte | Effetti |
|---|---|---|---|---|---|---|---|
| RIS_RUOLI | Catalogo ruoli: sviluppo full-stack, DevOps/SRE, data ops/onboarding, assistenza, commerciale, amministrazione | FTE × costo azienda/mese | v. righe seguenti | — | — | — | Personale per area |
| RIS_COSTO_GG_INT | Costo interno per giornata | €/gg | full-stack 310–400 · DevOps 355–420 · data ops 280–360 | — | S | `06` REPORT §7.2 | Costo dello sviluppo interno |
| RIS_COSTO_GG_EXT | Tariffa esterna per giornata | €/gg | full-stack 400–600 · DevOps 500–700 · data ops 440–560 | — | S | `06` REPORT §7.2 | Costo dello sviluppo esterno |
| RIS_COSTO_AZIENDA | Coefficiente da RAL a costo azienda | × | **DS** | — | DV | Da confermare (`01` §2.3) | Costo del personale |
| RIS_GG_MESE | Giornate produttive per FTE | gg/mese | **20** | 18–21 | P | Convenzione di calcolo | Durata = effort ÷ capacità |
| RIS_ASSUNZIONE | Regola di crescita del personale | selettore | **a scaglioni sul carico** | scaglioni (FTE ogni N studi) · date fisse | D | — | Personale di servizio e vendita |
| RIS_LAG_ASSUNZIONE | Anticipo dell'assunzione sul bisogno | mesi | **1** | 0–3 | P | — | Costi anticipati |
| RIS_STRUMENTI | Strumenti AI di sviluppo | €/posto/mese | 90–180 | — | V (listino) | `07` REPORT §1.3 | R&D |
| FON_IMPUTAZIONE | Ripartizione del compenso dei founder fra R&D, vendita e G&A | % | **DS** | — | D | — | Classificazione dei costi e dei margini |

**Sviluppo per milestone** (effort da `06` BACKLOG, giorni-persona AI-assistiti / classici):

| ID | Blocco | Effort | Avvio | Natura |
|---|---|---|---|---|
| SVI_M1 | Pilota controllato, 10 studi | 145,5–197 / 211–283 | CAL_SVI_INIZIO | S |
| SVI_M2 | Lancio commerciale, 50–200 studi | 57–79,5 / 77–108 | dopo M1 | S |
| SVI_M3 | Scala: si attiva su soglie di carico | 57,5–83,5 / 79–115 | studi ≥ soglia (DS; `05a`: 400–660) | S |
| SVI_V2 | Moduli post-lancio | 33–48 / 45–65 | **off** | D |
| SVI_OPZ | Funzioni dei concorrenti (segreteria vocale, booking…) | **DS** | **off** | D (`01` C-09) |
| SVI_MANUT | Manutenzione ed evoluzione dopo M2 | FTE continuativi, **DS** | dopo M2 | P |
| SVI_RANGE | Punto del range usato | min · centro · max | **centro** | P |

### 3.6 Costi generali, amministrativi, compliance e legale

Driver ammessi: una tantum (U), mensile (M), annuale (A), per nuovo studio (NS), per studio attivo (SA), per poltrona (PO), per utilizzo (UT), a scaglioni (SC).

**Generali e amministrativi.** Tutte le voci sono senza fonte in repo: **DS**, stima al passo 3.

| ID | Voce | Driver |
|---|---|---|
| GEA_COSTITUZIONE | Costituzione e modifiche statutarie | U |
| GEA_COMMERCIALISTA | Contabilità, bilancio, dichiarazioni | M / A |
| GEA_PAGHE | Elaborazione paghe | M per dipendente |
| GEA_BANCA | Conto e servizi bancari | M |
| GEA_ASSICURAZIONI | Assicurazioni non di prodotto | A |
| GEA_SOFTWARE | Software interni | M per persona |
| GEA_LEGALE_RACCOLTA | Legale della raccolta (patti, aumento di capitale) | U per round |
| GEA_SEDE | Sede | M · **0 (scelto)** ammesso |
| GEA_VARIE | Contingenza | % delle spese |

**Compliance e legale di prodotto**

| ID | Voce | Driver | Base | Natura e stato | Fonte |
|---|---|---|---|---|---|
| CMP_LEGALE_INIZ | Pareri e documenti legali, privacy, fiscali, al netto dei doppioni. Componenti: pareri (bundle V di `07`) e documenti (bundle D) | U + carico (ore, **DS**) | copertura per componente: **esterna** 16,9–40,2 k€ · **mista** (bozza interna + revisione esterna) 14,0–23,6 k€ · **interna** 0 € esterni | S (costi). I **documenti** DPA e informative sono obblighi verificati (GDPR artt. 13, 14, 28): l'attività deve essere coperta, non necessariamente all'esterno. Per pareri e redazione nessun requisito professionale verificato in repo: l'adeguatezza di una copertura interna è DV | `07` §1.1 |
| CMP_MANUT_FISC | Manutenzione fiscale e normativa | A, SC | 1–6 k€/anno | S | `07` §2 |
| CMP_RC | RC prodotto / Tech E&O | A, data o soglia | 1,5–5 k€/anno; **attiva da M1** (base prudente) | S (costo); **DV** (necessità): misura prudenziale o richiesta contrattuale. Il D.Lgs. 211/2026 non impone assicurazioni | `01`; verifica del 3/12 |
| CMP_DPO | DPO | A, data o soglia studi | esterno 3–6 k€ (50 studi) → 8–15 k€ (1.000); soglia **DS** | DV sulla soglia: GDPR art. 37 non fissa soglie numeriche; «da 50 studi» è un'interpretazione di `02`. **Requisito registrato**: il DPO può essere interno o esterno (art. 37.6), ma deve avere conoscenze specialistiche (art. 37.5) e non avere conflitti di interessi (art. 38.6). Una copertura interna richiede una persona senza ruoli decisionali sul trattamento (DV, linee guida WP243) | `02` §4.3; testo GDPR |
| CMP_TEST_SICUREZZA | Verifica periodica delle misure di sicurezza | U + A + carico (**DS**) | copertura: **esterna** (pentest 4–9 k€ iniziale, 4–18 k€/anno) · **interna** (test e scansioni da SRE già contabilizzato o non retribuiti) · **mista** | L'attività è un **obbligo verificato** (GDPR art. 32.1.d: procedura per testare e valutare regolarmente le misure). Il GDPR non richiede un tester esterno o indipendente: la forma «pentest di terzi» e la soglia sono **DV** (misura prudenziale o richiesta contrattuale). Esborso esterno 0 ammesso se l'attività è coperta | `02` P-20 |
| CMP_CASA | Google CASA AL1 | A | circa 770 €/anno | S; necessaria solo con `gmail.readonly` (funzione opzionale). Requisito: valutazione da laboratorio autorizzato, quindi copertura solo esterna | `05b` §1.1 |
| CMP_ISO | ISO 27001 | U + A | 12–25 k€ + 3–6 k€/anno; **off** | Opzione commerciale | `02` SINTESI |
| CMP_MDR_PARERE | Parere MDR / AI Act | U | già incluso in CMP_LEGALE_INIZ (bundle 01-A) | Non contare due volte | `07` §1.1 |
| CMP_MDR | Costi dello scenario MDR | U + A + ritardo | 47–125 k€ + 23–55 k€/anno, 12–24 mesi | S; attivo solo con TEC_MDR = sì | `01` SINTESI §2 |

### 3.7 Alternative tecniche: conseguenze da collegare

**Vincoli verificati e interpretazioni.** Classificazione dei vincoli che limitano le combinazioni:

| Vincolo | Tipo | Effetto nel modello |
|---|---|---|
| OpenAI UE (A1, parte di B1) e Azure UE richiedono un'approvazione commerciale per residenza UE e zero data retention | **V** (condizioni dei fornitori, `02` P-03) | Avviso finché TEC_AI_APPROV non ha una data; fallback su A2 |
| Nessun dato reale di pazienti prima della chiusura di M1 | S (requisiti tecnico-legali di `06`) | Piloti con dati reali non prima della fine di M1 (K-04) |
| Render/Supabase e proxy Vercel non adatti ai dati sanitari reali | **DV** (interpretazione GDPR di `02`, P-02) | Avviso bloccante se ci sono dati reali; ammessi per demo e sviluppo |
| Certificazione HDS | **DV**: è una certificazione francese, criterio di preferenza di `05a`, non un requisito normativo italiano verificato | Nessuna esclusione automatica (Hetzner resta selezionabile) |
| Esposizione al CLOUD Act (AWS) | **DV** (valutazione di rischio) | Nessuna esclusione; nota nei risultati |
| Raccomandazioni di `04`/`05a`/`06` (OVH, Mistral, A-Cube) | Opinioni dei report (`01` C-10) | Nessun effetto sulle opzioni ammesse |

**Effetti dei selettori.** Le curve sono tabelle del passo 3.

| Selettore | Parametri collegati | Valori di riferimento | Natura | Fonte |
|---|---|---|---|---|
| TEC_CLOUD | TEC_INFRA(N): €/mese per scaglione di studi | OVH HDS 643 (393 senza supporto HDS) · 838 · 1.309 · 3.238 €/mese a 10/50/200/1.000 studi; tabelle per le altre opzioni fino a 20.000 | S (listini V) | `05a` §3 |
| | TEC_SRE(N): FTE di operations | OVH/Scaleway 0,20 / 0,75 / 2,50 · AWS 0,15 / 0,50 / 2,00 · Hetzner 0,50 / 1,25 / 4,00 a 50 / 1.000 / 20.000 studi | S | `05a` §2 |
| | TEC_EFFORT_DELTA: effort M1 | AWS −3/−3,5 gg AI; altri 0 | S | `06` SINTESI §2 |
| | TEC_EGRESS: costo dell'export dati | OVH 0 €/GB; AWS 0,09 $/GB; Scaleway 0,01 €/GB | V (listini) | `05a` §2 |
| | TEC_SUPPORTO_HDS: supporto business | 250 €/mese, attivabile con data | S | `05a` §3 nota 1 |
| | TEC_CAMBIO: cambio di provider (mese, destinazione) | +12–16 gg-persona; doppio costo infra per il mese di transizione (P); preavviso DPA 30 gg | S / P | `06` SINTESI §2 |
| TEC_AI | TEC_AI_POLT: costo AI per poltrona | B1: 6,1 €/poltrona (studio piccolo, 9,21 € su 1,5 poltrone) – 8,6 € (studio medio, 30,25 € su 3,5) | S (derivato) | `07` §4 su profili `04` |
| | TEC_AI_RAPPORTO: rapporto con B1 sul Mix | A1 1,59 · A2 0,93 · A3 2,51 · B2 da 0,91 (1.000 studi) a 0,75 (20.000) | S | `04` tabella |
| | TEC_AI_FISSO: componente fissa GPU (B2, C, D) | B2 circa 2,6 k€/mese di base; C/D 15–54 k€/mese | S | `04` tabella |
| | TEC_AI_SOGLIA: confronto mensile B1 → B2 (output, non trigger) | primo incrocio 958 studi sul target 26/59/15 (660 sul Mix in `04`), poi intervalli alterni per gradini GPU/MLOps; stabile da 1.494. Decisione di migrazione su orizzonte con E-20, transizione e impegno GPU (`03` §2.3 f) | S | `03_verifiche.py` |
| | TEC_AI_ROUTER: B1/B2 richiedono il router (E-19, M2) | effort compreso in SVI_M2 (opzionale) | S | `06`; `01` C-07 |
| | TEC_AI_VOL_MOLT: moltiplicatore dei volumi d'uso | **1,0** (0,5–1,5); volumi mai misurati | P | `01` L-16 |
| | TEC_AI_PREZZO_MOLT: variazione dei listini AI | **1,0** (0,5–1,3) | P | — |
| | TEC_AI_APPROV: data di approvazione OpenAI UE | **DS** (lead time 2–6 settimane) | S | `06` SINTESI §4 |
| TEC_FISCALE | TEC_CONN(N): €/studio/mese | 11,63 (10 studi) → 3,19 (200) → 0,60 (1.000, dopo il WS diretto) | S (listini V) | `05b` §3 |
| | WS TS diretto: risparmio operativo, investimento, recupero | 250 studi = caso illustrativo di `05b` (recupero ≈ 23 mesi a N costante), non soglia; convenienza su TEC_WS_ORIZZONTE (`03` §2.4 a) | S | `05b` §1.3; `03_verifiche.py` |
| TEC_CONSERV | Costo per studio | 0 (AdE) · +0,25–1 €/studio/mese | S | `05b` |
| Migrazione | ONB_MIG_* (§3.3); adapter costruiti al primo studio reale per gestionale | effort compreso in M1/M2 | S | `05c` §2 |

**Configurazioni di confronto** (non scenari aggiuntivi):

| CFG | Cloud | AI | Fiscale | Scopo |
|---|---|---|---|---|
| CFG-A | OVH HDS | A2 → B1 → B2 sulle soglie | intermediario → WS diretto | Riferimento delle ricerche |
| CFG-B | AWS Milano | A3 Bedrock | intermediario | Senza approvazioni e con operations minime |
| CFG-C | Scaleway HDS | A2 fisso | intermediario | Costo infrastruttura minimo fra gli UE gestiti |

L'utente può comporre combinazioni libere; il modello applica i controlli del §4.

### 3.8 Classi di costo e imputazione

| Classe | Contenuto | Driver principali | In margine lordo? |
|---|---|---|---|
| **COGS** | Infra, AI, connettori, servizi inclusi, commissioni d'incasso, quote ricorrenti ai partner, assistenza, operations (SRE), supporto HDS | SA, PO, UT, SC | Sì |
| **Attivazione** | Migrazione, formazione, setup del nuovo studio | NS | No (dentro CAC_TOT) |
| **Vendita e marketing** | Personale commerciale, provvigioni, canali, eventi | M, NS, SC | No |
| **Sviluppo (R&D)** | M1–M3, moduli, manutenzione, strumenti | U per milestone, M | No |
| **Generali e amministrative** | §3.6 GEA_*, compensi dei founder per la quota G&A, insoluti | M, A, U | No |
| **Compliance** | §3.6 CMP_* | U, A, SC | No (CMP_CASA e TEC_SUPPORTO_HDS sono in COGS) |
| **Imposte** | IRES, IRAP | calcolo | No |

| ID | Parametro | Base | Alternative | Natura |
|---|---|---|---|---|
| SVI_CAPITALIZZA | Capitalizzazione dei costi di sviluppo | **no** | sì (vita utile in anni) | D / DV: incide sul risultato, non sulla cassa |

### 3.9 Imposte e fiscalità

| ID | Parametro | Base | Range / alternative | Natura | Note |
|---|---|---|---|---|---|
| TAX_IRES | Aliquota IRES | 24% | — | DV | Art. 77 TUIR; non riverificata in questo passo |
| TAX_IRAP | Aliquota IRAP | 3,9% | variazioni regionali | DV | Art. 16 D.Lgs. 446/1997; base imponibile e deduzioni per il personale da confermare |
| TAX_PERDITE | Riporto delle perdite | riporto integrale per i primi tre periodi, poi limite dell'80% | — | DV | Art. 84 TUIR, da confermare |
| TAX_ACCONTI | Acconti e saldi | calendario ordinario | — | DV | Spostamento della cassa |
| TAX_AGEVOLAZIONI | Startup innovativa, crediti R&S | **0 (scelto)** | voci separate | DV | Come FIN_ALTRE: mai incluse nella base |

TAX_MODO = «DS» lascia le imposte non calcolate e marca il risultato netto come incompleto; «0 (scelto)» le azzera in modo visibile.

### 3.10 Scenari

Gli scenari cambiano **solo** le ipotesi di mercato ed esecuzione. Le scelte tecniche stanno nelle configurazioni.

| Input | Prudente | Base | Espansivo | Natura |
|---|---|---|---|---|
| ACQ_NUOVI (rampa) o CAN_CONV_* | DS | DS | DS | P al passo 4 |
| REN_TASSO (impegno ≥ 12 mesi, sugli studi attivi alla scadenza) | 75% | 85% | 92% | P |
| CES_ANNUA | 4% | 2% | 1% | P |
| RIMB_PROVA_QUOTA | DS | DS | DS | P |
| PIL_CONV | DS | DS | DS | D |
| SVI_EFFORT_MOLT | 1,3 | 1,0 | 0,9 | P |
| SVI_RANGE | max | centro | min | P |
| TEC_AI_VOL_MOLT | 1,3 | 1,0 | 0,8 | P |
| ONB_GO_LIVE | 6 sett. | 3 sett. | 2 sett. | P |
| ACQ_LAG | 3 mesi | 2 mesi | 1 mese | P |
| Prezzo, mix, referral, risorse | invariati | invariati | invariati | — |

Sensibilità a una variabile (tabelle, non scenari):
- PRZ_POLTRONA 70–150;
- quota «3 poltrone» 0–30%;
- REN_TASSO;
- CON_MIX (combinazioni contratto × fatturazione);
- REF_QUOTA;
- ACQ_CAC_VAR;
- SVI_COPERTURA;
- scala 20–20.000 studi attivi come prova di tenuta dei costi (non previsione).

---

## 4. Dipendenze, incompatibilità e controlli

**Dipendenze principali**

| Da | A | Relazione |
|---|---|---|
| SVI_EFFORT × SVI_EFFORT_MOLT ÷ (SVI_FTE × RIS_GG_MESE) | CAL_M1_DURATA, data di lancio | Durata calcolata, se non inserita |
| SVI_COPERTURA × RIS_COSTO_GG_* | Spesa di sviluppo | Copertura per quote (§3.5); le quote non retribuite danno 0 € e carico visibile |
| FIN_RACC_MESE, FIN_PRE | CAL_SVI_INIZIO | Niente spese retribuite prima della raccolta, salvo differimento |
| Studi attivi (N) | TEC_INFRA, TEC_SRE, TEC_CONN, TEC_AI (soglie), CMP_DPO, SVI_M3 | Scaglioni e trigger |
| Poltrone attive | Ricavi, TEC_AI_POLT | Driver per poltrona |
| Nuovi studi | ONB_*, ACQ_CAC_VAR, REF premi | Driver per nuovo studio |
| ONB_CAPACITA | Data di attivazione | Coda se i nuovi superano la capacità |
| CON_DURATA, CON_RINNOVO, CON_RECESSO | Regola di perdita | Impegno ≥ 12 mesi: CES_ANNUA durante, REN_TASSO alla scadenza; impegno 1 mese: CHURN_MENS |
| PRZ_FATTURAZIONE, INC_SCADENZA, INC_GIORNI | Fatture, incassi, risconti, REF_APPLICAZIONE | Nessun effetto sulla perdita di clienti |
| RIMB_REGOLA, RIMB_PROVA, CON_RESIDUO | Rimborsi e incassi residui | Solo agli eventi di uscita |
| Sopravvivenza della coorte × contribuzione mensile | LTV, payback | §5.1 |
| REF_CONV | ARPA unitario, CAC_TOT, LTV | Convenzione A o B, mai mescolate (K-19) |
| Quote di copertura delle attività | Costi esterni, capacità dei ruoli, carico non retribuito | Il costo si applica solo alla quota esterna |
| TEC_CLOUD | TEC_EFFORT_DELTA, TEC_SRE, TEC_EGRESS | Il cambio provider aggiorna tutte le voci collegate |
| TEC_MDR | CMP_MDR, ritardo delle funzioni AI interessate | Solo se «sì» |

**Controlli.** Livello **B** = blocco: il risultato non è valido. Livello **A** = avviso: il risultato è valido ma va segnalato.

| # | Controllo | Livello |
|---|---|---|
| K-01 | Uscite di cassa prima della raccolta con FIN_PRE = vietate | B |
| K-02 | Cassa sotto zero in qualsiasi mese (in modalità vincolo: mese di esaurimento) · sotto la riserva | B · A |
| K-03 | CLI_MIX ≠ 100%; quota «3 poltrone» presa dal dato «3+» | B |
| K-04 | Clienti con dati reali prima della chiusura di M1; Render/Supabase con dati reali | A forte (DV) |
| K-05 | Perdita di clienti legata alla fatturazione invece che al contratto: CHURN_MENS su impegni > 1 mese, CES_ANNUA su impegni di 1 mese, REN_TASSO prima della scadenza, periodo di fatturazione più lungo dell'impegno; lo stesso cliente uscito per due motivi | B |
| K-06 | Modi «inserite» e «imbuto» attivi insieme; somma dei nuovi per canale ≠ totale dei nuovi | B |
| K-07 | Cliente da referral contato anche in un altro canale. Costi commerciali residui del referral azzerati senza scelta esplicita | B · A |
| K-08 | Sconto referral cumulato > 100% del canone mensile; credito oltre REF_TETTO | B |
| K-09 | A1/B1 in uso prima di TEC_AI_APPROV; B1/B2 prima della fine del router; B2 sotto la soglia | A |
| K-10 | Attività necessaria senza copertura completa (quote < 100%), oppure con una copertura che viola un requisito verificato registrato (es. DPO interno in conflitto, CASA senza laboratorio). Un esborso esterno pari a 0 **non** attiva il controllo: B per gli obblighi verificati, A per le misure prudenziali | B · A |
| K-11 | Input in stato DS (inclusa TAX_MODO = DS) | A: «risultato incompleto» |
| K-12 | Stessa persona in FON_COMP e in RIS_RUOLI; stessa quota di attività con due coperture nello stesso periodo; quote > 100% | B |
| K-13 | Carico non retribuito > 0 (sviluppo, onboarding, vendita, assistenza) | A informativo, con FTE equivalenti |
| K-14 | Nuovi studi oltre ONB_CAPACITA o CAN_CAPACITA; quote assegnate a «personale già contabilizzato» oltre la capacità del ruolo | A, coda |
| K-15 | Riconciliazioni: incassi = fatture × (1 + IVA) − insoluti ± tempi; ricavi = fatture rilasciate dai risconti; nessun ricavo con IVA | B |
| K-16 | PIL_CONV × PIL_N > PIL_N; clienti reali e ipotetici sommati senza etichetta | B |
| K-17 | N oltre le tabelle delle fonti (> 20.000) o sotto 10: estrapolazione | A |
| K-18 | FIN_ALTRE o TAX_AGEVOLAZIONI incluse nel capitale necessario base | B |
| K-19 | Metriche unitarie con convenzioni referral mescolate; Σ contribuzioni − Σ CAC_TOT diverso dal conto economico per gli stessi clienti e mesi | B |
| K-20 | LTV calcolato oltre la fine del piano senza LTV_ESTRAP = sì; estrapolazione non etichettata | B |

---

## 5. Output e definizioni

Tutti gli output sono mensili, con totali annuali, e si riferiscono alla combinazione scenario × configurazione. **Nessuno è un input.**

**Clienti**

| Output | Definizione |
|---|---|
| Nuovi studi | Contratti attivati nel mese, per canale (totale = somma dei canali) |
| Studi persi | Per motivo, ciascun cliente una sola volta: recesso nel periodo di prova, cessazione durante l'impegno, mancato rinnovo alla scadenza, disdetta dei contratti di 1 mese |
| Studi attivi, poltrone attive | Stock di fine mese; studi reali e ipotetici separati |
| Poltrone medie | Poltrone attive / studi attivi |

**Ricavi e incassi**

| Output | Definizione |
|---|---|
| MRR | Somma dei canoni mensili contrattuali netti (sconti di lancio e referral applicati nel mese) degli studi attivi. I canoni annuali contano per 1/12. Non è cassa |
| ARR | MRR × 12 |
| ARPA | MRR / studi attivi paganti, netto dei premi referral. Anche per poltrona (ARPP). ARPA_LORDO (lordo dei premi) solo per le metriche unitarie in convenzione A |
| Ricavi maturati | Quota del mese dei canoni fatturati (rilascio dei risconti) + ricavi accessori; IVA esclusa |
| Fatturato | Fatture emesse nel mese, IVA esclusa e IVA separata |
| Incassi | Fatture incassate (IVA inclusa) secondo INC_SCADENZA e INC_GIORNI, al netto di insoluti e rimborsi |
| Risconti passivi | Canoni incassati o fatturati per servizi futuri: sono un debito verso i clienti, non utile |
| Saldo IVA | IVA a debito − IVA a credito, con versamenti secondo IVA_LIQ |

**Margini e risultato**

| Output | Definizione |
|---|---|
| Margine lordo | Ricavi maturati − COGS; in % dei ricavi |
| Margine dopo attivazione | Margine lordo − costi di attivazione |
| EBITDA | Margine lordo − attivazione − vendita − R&D − G&A − compliance (compensi inclusi nelle aree) |
| Risultato netto | EBITDA − ammortamenti (se SVI_CAPITALIZZA) − imposte |

**Unit economics**

| Output | Definizione |
|---|---|
| CAC_COMM | CAC commerciale: (vendita e marketing del periodo, con lo sfasamento ACQ_LAG) / nuovi studi paganti; anche per canale. Esclude attivazione e premi |
| CAC_TOT | Costo complessivo di acquisizione e attivazione: CAC_COMM + attivazione per studio (quote esterne + allocazione delle quote interne retribuite) + premio referral atteso (solo in convenzione A e solo per i presentati) |
| LTV_H | Somma dei margini di contribuzione mensili attesi di una coorte entro H = LTV_ORIZZ mesi (§5.1). È una **stima che dipende dalle ipotesi**, non uno storico |
| LTV_PIANO | Come LTV_H con H = mesi dall'attivazione alla fine del piano |
| LTV / CAC | LTV_H / CAC_TOT, nella stessa convenzione referral; anche LTV_H / CAC_COMM, etichettato |
| Payback | Primo mese k in cui la contribuzione cumulata attesa della coorte ≥ CAC_TOT (stessa convenzione). In cassa: stesso calcolo sugli incassi, che con fatturazione anticipata arrivano prima |

#### 5.1 LTV: regole di calcolo

Unità: **mesi**. Per una coorte di studi attivati nel mese t₀ (anche per canale e per numero di poltrone), con k = 1…H mesi dall'attivazione:

1. **Sopravvivenza S(k)**, quota della coorte ancora attiva all'inizio del mese k, con S(1) = 1 − RIMB_PROVA_QUOTA. Gli eventi sono **sequenziali e condizionati**, mai sommati:
   - **durante l'impegno**: ogni mese esce la quota c = 1 − (1 − CES_ANNUA)^(1/12) degli studi ancora attivi;
   - **alla scadenza** (k = CON_DURATA + 1, 2·CON_DURATA + 1, …): rinnova REN_TASSO degli studi **sopravvissuti fino alla scadenza**. Sopravvivenza su 12 mesi = (1 − CES_ANNUA) × REN_TASSO, non 1 − (1 − REN_TASSO) − CES_ANNUA;
   - **impegno di 1 mese**: ogni mese esce CHURN_MENS; nessun'altra perdita.
2. **Contribuzione mensile m(k)** per studio attivo:
   - ricavo maturato del mese: prezzo × poltrone, con PRZ_RINNOVO ed EXP_POLT agli anniversari, al netto degli sconti del cliente stesso e lordo o netto dei premi referral secondo REF_CONV;
   - × (1 − INC_INSOLUTI);
   - − costi secondo LTV_COSTI (AI per poltrona, connettori, assistenza, commissioni d'incasso, quote ricorrenti ai partner).
3. **Rimborsi.**
   - Recesso nel periodo di prova: il ricavo dei mesi stornati è zero e restano i costi variabili sostenuti.
   - Rimborsi pro quota dopo la prova: non cambiano la contribuzione per competenza, perché i ricavi futuri non erano maturati. Cambiano la cassa e quindi il payback di cassa.
   - CON_RESIDUO incide solo sulla cassa.
4. **LTV_H = Σ_{k=1..H} S(k) × m(k)**, senza attualizzazione. Costi di attivazione e premi non entrano nell'LTV: stanno in CAC_TOT.
5. **Orizzonte.**
   - **LTV_PIANO**: H arriva alla fine del piano e si accorcia per le coorti tardive.
   - **LTV_H**: orizzonte fisso, valido solo se la coorte ha almeno H mesi nel piano.
   - Oltre il piano si calcola solo con LTV_ESTRAP = sì: valore separato, etichettato «estrapolazione», con i mesi aggiunti dichiarati.
   - Nessuna formula a vita infinita (tipo 1 / churn).

**Cassa e finanziamento**

| Output | Definizione |
|---|---|
| Cassa | Cassa iniziale + incassi + finanziamenti − pagamenti (fornitori, personale, IVA, imposte) |
| Burn netto | −(variazione di cassa operativa del mese), se negativa; anche come media mobile su 3 mesi |
| Runway | Cassa / burn netto medio degli ultimi 3 mesi |
| Pareggio economico | Primo mese da cui l'EBITDA (e, a parte, il risultato netto) resta ≥ 0 per almeno 3 mesi consecutivi |
| Pareggio di cassa | Primo mese da cui il flusso operativo cumulato su 12 mesi resta ≥ 0. La finestra annuale serve a neutralizzare i picchi dell'incasso anticipato; si indica anche il **minimo della cassa** |
| Capitale necessario | max(0, −minimo della cassa senza raccolta) + riserva, con il mese in cui serve. Esclude FIN_ALTRE |
| Capitale disponibile (vincolo) | Mese di esaurimento, studi/MRR/traguardi raggiunti a quella data, cassa a fine orizzonte |
| Uso dei fondi | Uscite dalla raccolta al pareggio di cassa (o all'esaurimento) per classe di costo |

**Traguardi e risorse**

| Output | Definizione |
|---|---|
| Traguardi | Date di: fine M1, piloti, lancio, 50/200/1.000 studi, attivazione delle soglie tecniche |
| Fabbisogno di risorse | FTE per area per mese, retribuiti e non retribuiti |
| Stato di completezza | Elenco degli input DS e dei controlli attivi |

---

## 6. Questioni residue da discutere

Nessuna blocca i passi successivi: ognuna resta un'alternativa selezionabile.

1. **Spese prima della raccolta** (FIN_PRE). Senza apporti personali, costituzione e primi pareri vanno differiti alla chiusura oppure la raccolta deve precedere ogni spesa. Va scelta la regola di base.
2. **Mix 1/2/3 e definizione di poltrona fatturabile.** La quota «3 poltrone» (15%) è un'ipotesi senza fonte. Le prime demo possono fornire un dato migliore: conviene raccoglierlo con il questionario Van Westendorp di `pivano/05`.
3. **Referral con canone annuale** (REF_APPLICAZIONE, REF_SOVRAPPOSIZIONE, REF_TETTO). La base di calcolo («credito al rinnovo, banca di mesi, max 3 l'anno») è solo un punto di partenza per i calcoli, non una regola approvata.
4. **Migrazione assistita inclusa o a pagamento.** È la voce di attivazione più variabile (70–1.260 € per studio).
5. **Combinazioni contratto/fatturazione diverse dalla base** (es. 12 mesi fatturati mensilmente; impegno di 1 mese) **e prezzo dei piloti.** Cambiano la cassa del primo anno più del prezzo di listino.

---

## 7. Passaggio di consegne al passo 3

Il passo 3 deve produrre le tabelle seguenti, ciascuna con unità, driver, fonte, stato e range min/centro/max. Ogni tabella si collega agli ID indicati, senza introdurre input nuovi non registrati qui.

| # | Tabella | Contenuto | Si collega a |
|---|---|---|---|
| T1 | Infrastruttura per provider | €/mese per scaglione di studi (10 → 20.000), supporto HDS, egress per export, costo del cambio | TEC_CLOUD, TEC_INFRA, TEC_SUPPORTO_HDS, TEC_EGRESS, TEC_CAMBIO |
| T2 | Operations per provider | FTE SRE per scaglione × costo del ruolo | TEC_SRE, RIS_RUOLI |
| T3 | AI per stack | €/poltrona/mese per dimensione di studio (1/2/3 poltrone), componente fissa, soglie, moltiplicatori | TEC_AI, TEC_AI_POLT, TEC_AI_FISSO, TEC_AI_SOGLIA, TEC_AI_VOL_MOLT |
| T4 | Connettori e servizi accessori | €/studio/mese per scaglione, conservazione, WhatsApp/FEA in caso di inclusione, CASA | TEC_FISCALE, TEC_CONSERV, SRV_*, CMP_CASA |
| T5 | Attivazione | Migrazione per livello: carico, costo esterno, quote di copertura; formazione, go-live | ONB_MIG_*, ONB_FORMAZIONE, ONB_COPERTURA, SRV_MIG, CAC_TOT |
| T6 | Assistenza | Ore per studio (anno 1 / anni 2+), studi per FTE, scaglioni | AST_CARICO, AST_CAPACITA |
| T7 | Sviluppo | gg-persona per milestone (min/centro/max, classico/AI), costo per copertura, durata | SVI_*, RIS_COSTO_GG_*, RIS_GG_MESE, TEC_EFFORT_DELTA |
| T8 | Catalogo ruoli | Costo azienda mensile per ruolo e modalità (dipendente, collaboratore, esterno), coefficiente da RAL | RIS_RUOLI, RIS_COSTO_AZIENDA, FON_COMP |
| T9 | Vendita per canale | Strutture di costo, provvigioni, budget di riferimento | CAN_*, ACQ_CAC_VAR, ACQ_FISSO, REF_COSTI_RESIDUI |
| T10 | Generali e amministrative | Voci GEA_* con preventivi o range e driver | GEA_* |
| T11 | Compliance e legale | Voci CMP_* come attività: necessità (obbligo verificato / prudenziale / opzione), carico interno, costo esterno per copertura, requisiti professionali con fonte, trigger e de-duplicazione | CMP_*, TEC_MDR |
| T12 | Incasso, IVA e imposte | Commissioni d'incasso per strumento e periodicità di fatturazione, regime IVA, parametri IRES/IRAP da confermare | INC_COMMISSIONI, IVA_*, TAX_* |

**Indicazioni per il passo 3**
- Le curve di `05a`/`05b` sono costruite sul Mix 74/20/6, che comprende studi da 5+ poltrone. Per il target 1–3 sono **prudenti** sul carico: vanno segnalate come tali, oppure riscalate con le equazioni per profilo di `07` §4.
- Per l'LTV, le tabelle T1–T6 devono separare la parte **variabile** (per poltrona, per studio, per utilizzo) dalla parte fissa o a scaglioni (LTV_COSTI).
- Ogni tabella di attività (T5, T6, T7, T9, T11) indica il carico e il costo esterno separatamente, così che le coperture interne non duplichino i costi del personale (T8).
- Le voci compliance di `07` §2 sono aggregate: vanno separate (DPO, pentest, legale privacy, manutenzione fiscale, RC) per poterle attivare singolarmente.
- Tutte le voci senza fonte (G&A, vendita, assistenza, formazione) richiedono una stima con fonte o un range dichiarato come ipotesi. Se manca, restano **DS** e non diventano zero.

## 8. Integrazioni del passo 3

Input aggiunti dal passo 3 perché indispensabili per calcolare i costi. Valori, natura e fonte sono in [03_costi.md](./03_costi.md) e [03_costi_dati.csv](./03_costi_dati.csv); nessuna variabile esistente cambia significato.

| Area | Nuovi ID | Scopo |
|---|---|---|
| Infrastruttura | `TEC_INFRA_PRE`, `TEC_INFRA_PRE_MESI`, `TEC_DATI_STUDIO`, `TEC_CAMBIO_SOVRAPP` | Ambiente di collaudo prima del primo studio; GB per l'egress di uscita; doppia infrastruttura al cambio provider |
| AI | `TEC_AI_VOL`, `TEC_AI_PICCO`, `TEC_AI_MLOPS`, `FX_USD_EUR` | Volumi d'uso per 1/2/3 poltrone; picco per le GPU di B2; lavoro MLOps separato dal costo del provider; cambio USD/EUR (1,11) |
| Connettori e servizi | `TEC_CONN_DOC`, `TEC_CONN_WS_MANUT`, `SRV_WA_COSTO`, `SRV_FEA_COSTO`, `SRV_FEA_VOLUME`, `SRV_CONSERV_COSTO`, `SRV_MARKUP` | Prezzo per documento; manutenzione del WS TS come lavoro; un'unica fonte di costo per servizio; ricarico sulle rifatturazioni |
| Attivazione e assistenza | `ONB_SETUP`, `ONB_ORA_INT`, `ONB_ORA_EXT`, `AST_UTILIZZO`, `AST_STRUMENTI` | Configurazione assistita; costo orario interno (solo allocazione) ed esterno; capacità di assistenza |
| Risorse e vendita | `RIS_COEFF_GS`, `CAN_DEMO_ORE`, `CAN_CHIUSURA_ORE`, `CAN_PROVV_AGENTE`, `CAN_ENASARCO` | Compenso amministratore; carico per demo e chiusura; provvigione e contributo Enasarco |
| Compliance, G&A, fisco | `CMP_LEG_01A`–`CMP_LEG_03B`, `CMP_PRIVACY_MANUT`, `CMP_TEST_INIZ`, `GEA_TASSA_LIBRI`, `GEA_CCIAA`, `INC_COMM_CARTA`, `INC_COMM_SDD`, `INC_COMM_BILLING`, `INC_COMM_BONIFICO`, `INC_SDI_TOOF`, `IVA_ACQUISTI` | Componenti del legale iniziale attivabili singolarmente; manutenzione privacy; pentest iniziale; imposte fisse societarie; commissioni per strumento; IVA sugli acquisti |

**Revisione 1 del passo 3** (3/12/2026): input aggiunti per soglie e collaudo.

| Area | Nuovi ID | Scopo |
|---|---|---|
| AI, B2 | `TEC_AI_GPU_IMPEGNO`, `TEC_AI_B2_TRANSIZIONE`, `TEC_AI_SWITCH_MESE` | Impegno di 12 mesi per GPU; mesi di doppio costo STT; mese di passaggio a B2 scelto in configurazione (nessun passaggio automatico) |
| Sviluppo e collaudo | `TEC_TEST_INIZIO`, `TEC_AI_TEST_MODO`, `TEC_AI_TEST`, `TEC_AI_TEST_BUDGET`, `TEC_CONN_TEST` | Consumi AI e connettori prima e dopo il primo studio, separati dai consumi dei clienti; zero solo come scelta esplicita o gratuità documentata |
| WS TS | `TEC_CONN_DOC_VISITA`, `TEC_WS_ORIZZONTE`, `TEC_WS_RIF_STORICO` | Documenti per visita; orizzonte di valutazione; 250 studi come riferimento storico, non trigger |

## 9. Integrazioni del passo 4

Modifiche introdotte dal passo 4 ([04_clienti_ricavi.md](./04_clienti_ricavi.md)); valori e natura in [04_input.toml](./04_input.toml). Nessuna variabile esistente cambia significato, salvo la precisazione su RIMB_REGOLA.

**Input aggiunti**, indispensabili al calcolo:

| ID | Scopo | Base | Natura |
|---|---|---|---|
| `ACQ_SIGNIFICATO` | Dichiara se i numeri della rampa sono contratti firmati o attivazioni desiderate | contratti firmati | D |
| `PIL_INIZIO`, `PIL_DURATA` | Mese di avvio e durata dei piloti (il calendario completo è del passo 5; `PIL_DURATA` è `CAL_PIL_DURATA`) | DS | S/D |
| `INC_PERDITA_MESI` | Mesi da credito scaduto a perdita definitiva | 6 | P (deducibilità DV) |
| `IVA_INSOLUTI_RECUPERO` | Recupero dell'IVA sulle perdite con nota di variazione (art. 26 DPR 633/1972) | no | DV |
| `CON_RESIDUO_INSOLUTI` | Quota non incassata dei canoni residui fatturati (alternativa «dovuti con insoluto») | DS | P |
| `REF_PERMANENZA_MESI` | Mesi di permanenza del presentato con `REF_DECORRENZA` = permanenza | DS | D |
| `SRV_WA_PREZZO`, `SRV_FEA_PREZZO`, `SRV_CONSERV_PREZZO`, `SRV_MIG_PREZZO` | Prezzi dei servizi in modalità add-on o a pagamento | DS | D |
| `CAN_IMBUTO` (ritardo demo e chiusura per canale), `CAN_CAPACITA_DEMO` | Forma operativa di `CAN_CICLO` e `CAN_CAPACITA` × `CAN_FTE` | DS | P |
| `STUDI_NOTI` | Studi reali con contratto (righe distinte dalle ipotesi, K-16) | nessuno | V |
| `SEME` | Riproducibilità della scelta di chi esce e di chi presenta; non cambia i conteggi | 1 | — |

**Precisazioni** emerse nell'implementazione:
1. **RIMB_REGOLA = nessuno.** La frase «i ricavi non ancora maturati non vengono mai rilevati» lasciava indefinito l'anticipo trattenuto dopo una cessazione. Il passo 4 lo rileva come ricavo alla cessazione, in una riga separata (`ricavi_residui_cessazione`), perché non resta servizio da rendere. Va confermato con il commercialista (DV).
2. **ONB_GO_LIVE** in settimane diventa un ritardo in mesi: firma + ⌈7 × settimane / 30,4⌉. Il primo mese di servizio e di fatturazione è il primo mese intero dopo il go-live: 2–4 settimane → 1 mese; 6 settimane → 2.
3. **ONB_CAPACITA «calcolata».** Nel passo 4 è un input a gradini (studi/mese per periodo) oppure «illimitata» come scelta esplicita. Il collegamento a FTE e costi è del passo 5.
4. **PRZ_FATTURAZIONE.** Il periodo di fatturazione deve anche dividere la durata dell'impegno (es. trimestrale su 12 mesi), oltre a non superarla (K-05).
5. **INC_DECORRENZA = firma** resta un'alternativa, ma non è implementata: richiede una regola sugli anticipi degli studi in coda di attivazione. Il modello la rifiuta in modo esplicito.
6. **REF_REQ_PRESENTATO = pagamento del 1° anno.** Con fatturazione annuale anticipata coincide con «presentato attivo alla fine della prova» (base `REF_DECORRENZA` = fine_prova). Per presentati fatturati mensilmente si usa `REF_DECORRENZA` = permanenza con 12 mesi.

## 10. Integrazioni del passo 5

Modifiche introdotte dal passo 5 ([05_finanza.md](./05_finanza.md)); valori, natura e proposte in [05_input.toml](./05_input.toml). Nessuna variabile esistente cambia significato, salvo le precisazioni in fondo.

**Input aggiunti**, indispensabili al calcolo:

| ID | Scopo | Base | Natura |
|---|---|---|---|
| `SRV_FEA_WHOLESALE_DAL` | Mese da cui si usa il fornitore FEA wholesale (stessa tariffa per costo e rifatturazione) | mai (Openapi) | D |
| `CAL_SVI_INIZIO`, `CAL_LANCIO_MODO`, `CAL_LANCIO_MESE`, `CAL_LANCIO_RITARDO` | Inizio dello sviluppo retribuito; lancio calcolato o inserito (segnalato se precede il realizzabile); ritardo | raccolta · calcolato · — · 0 | D/0S |
| `CAL_M1_MIN_MESI`, `CAL_M2_MIN_MESI`, `CAL_PIL_DURATA_MIN` | Tempi esterni incomprimibili (pareri, pentest, CASA, Meta) e durata minima del pilota | 2 · 2 · DS (PROP 3) | S/DS |
| `SVI_FTE_POST`, `SVI_EVENTI`, `SVI_E04_SOGLIA`, `SVI_E34_MESI` | Capacità di sviluppo dopo M2; eventi tecnici dentro la capacità o esterni; soglia di E-04; distribuzione di E-34 | DS (PROP 2,0) · capacità · 400 · 12 | DS/D/S/P |
| `RIS_ORE_GG`, `RIS_TOLLERANZA`, `RIS_MENSILITA`, `RIS_RITENUTE`, `RIS_SDR_VARIABILE`, `RIS_UTILIZZO` | Conversione ore; carico assorbito prima di un'assunzione; mensilità; quota trattenuta e versata il mese dopo; variabile SDR; ore utili per ruolo | 8 · DS · DS · DS · DS · DS (PROP 0,1 · 13 · 25% · 6.500 · per ruolo) | P/DS |
| `RIS_NON_RETRIB_ORE`, `RIS_ECCEDENZA`, `RIS_MAX_FTE` | Capacità non retribuita (non attribuita a persone); regola per il carico scoperto (esterna o blocco); tetti di FTE | 0 · esterna · nessuno | 0S/D |
| `FON_REGIME`, `FON_CAPACITA_FTE` | Compenso da amministratore (Gestione Separata) o da dipendente; FTE per founder usabili dalle coperture (input economico) | amministratore · 0 | D/0S |
| `COP_SVILUPPO`, `COP_SRE`, `COP_MLOPS`, `COP_ONBOARDING`, `COP_ASSISTENZA`, `COP_VENDITA` | Coperture per fasi (dal mese o dagli studi serviti) con quote `esterna`, ruolo, `founder`, `non_retribuita` | full-stack; altri DS (PROP) | D/DS |
| `COP_TEST_SICUREZZA`, `COP_DPO`, `COP_LEGALE` | Forma di copertura di pentest, DPO e legale | esterna | D |
| `ONB_EXT_MAX_ORE` | Ore di onboarding acquistabili all'esterno: genera la coda del passo 4 se insufficienti | DS (PROP 160) | DS |
| `CAN_DEMO_PER_FIRMA` | Demo per contratto firmato in modalità «inserite» (carico commerciale) | DS (PROP 3) | DS |
| `TEC_AI_PIANO`, `TEC_AI_APPROV`, `TEC_AI_PREZZO_MOLT`, `FX_USD_EUR` | Stack AI per periodo (nessun passaggio automatico); approvazione OpenAI; moltiplicatore e cambio dei listini | A2 → B1 al lancio · DS (PROP lancio) · 1 · 1,11 | D/DS/P/S |
| `TEC_FISCALE_WS_DAL`, `TEC_CAMBIO`, `TEC_GMAIL_READONLY` | Mese del WS TS diretto; cambio di provider in corsa; funzione Gmail (CASA) | mai · nessuno · sì | D |
| `PAG_FORNITORI_MESI`, `IVA_RIMBORSO`, `IVA_FORNITORI`, `TAX_MODO`, `TAX_IRAP_BASE` | Pagamenti a 30 giorni; credito IVA solo riportato; trattamento IVA per voce; imposte calcolate; base IRAP | 1 · no · per voce · calcolate · EBIT + amministratori | P/S/DV |
| `FIN_PRE`, `FIN_PRE_FONTE`, `FIN_CASSA_INIZIALE`, `FIN_ALTRE`, `FIN_TRANCHE` | Spese prima della raccolta; cassa iniziale; altre fonti separate; modalità capitale disponibile | vietate · — · 0 · nessuna · vuoto | D/R/0S |
| `LTV_ORIZZ`, `BREAKEVEN_MESI` | Orizzonte dell'LTV; mesi consecutivi per il pareggio | 36 · 3 | P |

**Valori PROP.** Il passo 5 introduce la natura **PROP**: valore proposto e motivato per un DS, solo nel livello `[proposta]` di `05_input.toml`. Il dizionario resta DS; eseguito senza proposte, il modello elenca i 32 DS mancanti e non esporta numeri.

**Precisazioni**:
1. **FEA wholesale** (`SRV_FEA_COSTO`): la tariffa 0,70 € non dipende più da N > 200, ma dalla scelta esplicita del fornitore, con E-31 completato e contratto da verificare. Il CSV di `03` è stato corretto (unica fonte); vale per costo e rifatturazione.
2. **ARPA**: `arpa_commerciale` e `arpa_lordo` usano la stessa popolazione (clienti commerciali, compresi quelli azzerati dal referral); `arpa_paganti` è un indicatore distinto. Sostituiscono `ARPA` e `ARPA_LORDO` di §5 nelle uscite.
3. **FIN_RISERVA** «mesi di uscite»: media delle uscite lorde di cassa (fornitori, personale, IVA, imposte, rimborsi) dei 12 mesi che terminano al minimo di cassa senza raccolta.
4. **CAL_INIZIO** (revisione del passo 5): solo gennaio di qualsiasi anno. Anni fiscali, IVA trimestrale, mensilità aggiuntive e scadenze annuali sono legati al numero del mese; un altro mese è respinto con errore esplicito.
5. **INC_COMMISSIONI** (revisione del passo 5): una sola regola per conto economico e metriche, `% × importo incassato + fisso × transazioni d'incasso effettive` (+ Billing sul fatturato), con le tariffe di `INC_COMM_SDD`, `INC_COMM_CARTA`, `INC_COMM_BONIFICO`, `INC_COMM_BILLING` del CSV.
6. **CAC, LTV e payback** (revisione del passo 5): metriche per coorte sulla stessa popolazione (studi attivati, ex piloti, firmati in coda), con CAC attribuito per studio e premio referral nel CAC del presentato in convenzione A (`05_finanza.md` §8). I rapporti annuali sono «indicatori annuali», non CAC di coorte.
