# Passo 6 — Excel del business plan

Consegna: [Toof_Business_Plan.xlsx](./Toof_Business_Plan.xlsx), generato da [06_excel.py](./06_excel.py) e confrontato con il modello Python del passo 5 da [06_verifica.py](./06_verifica.py) (rapporto in [06_output/confronto.md](./06_output/confronto.md), dati in [06_output/confronto.csv](./06_output/confronto.csv)).

Il workbook è autonomo: input, parametri di costo, formule, controlli e grafici sono nel file. Non contiene macro, script, collegamenti esterni né risultati incollati da Python: cambiando una variabile si ricalcolano clienti, ricavi, costi, cassa, capitale e metriche. Le regole sono quelle approvate nei passi 3–5 (`03_costi_dati.csv`, `04_input.toml`, `05_input.toml`, `05_modello.py`); nessuna ricerca di mercato nuova, nessuna modifica del modello di business.

Gli scenari restano costruiti su ipotesi dichiarate (fonti, proposte PROP, valori illustrativi ILL): non sono previsioni. Il capitale mostrato è il fabbisogno calcolato per lo scenario scelto, non una raccolta decisa.

## 1. File e comandi

| File | Contenuto |
|---|---|
| `Toof_Business_Plan.xlsx` | il workbook (8 fogli, circa 111.000 formule, 2,1 MB con i valori calcolati) |
| `06_excel.py` | genera il workbook dalle stesse fonti dei passi 3–5 (nessun valore ricopiato a mano) |
| `06_verifica.py` | ricalcola il workbook con LibreOffice su 16 casi e lo confronta con `05_modello.py` |
| `06_output/confronto.md`, `confronto.csv` | esito del confronto, caso per caso e grandezza per grandezza |

```bash
python3 business_plan/06_excel.py        # rigenera Toof_Business_Plan.xlsx
python3 business_plan/06_verifica.py     # confronto Excel/Python (circa 3 minuti; richiede LibreOffice)
```

Il file generato da `06_excel.py` contiene solo formule: Excel le calcola all'apertura (calcolo completo impostato nel file). La copia consegnata contiene anche i valori già calcolati, così si legge pure in un'anteprima che non ricalcola.

## 2. Come si usa

1. Nel foglio **Input**, cella gialla C4, scegliere lo scenario: Prudente, Base, Espansivo o **Personalizzato**.
2. Con Prudente, Base ed Espansivo il modello usa i valori del passo 5 (colonne C–E, sola lettura).
3. Con Personalizzato usa la colonna **F** (celle gialle, testo blu), precompilata con la base: si cambia qui ogni variabile.
4. La colonna **G «In uso»** è ciò che il modello calcola. Le colonne «Unità», «Natura» (V, S, B fonte; P, PROP, D ipotesi; ILL illustrativo; DV da validare; 0S zero scelto; DS da stimare; R roadmap) e «Note e fonte» spiegano ogni valore.
5. Risultati: **Dashboard**, **Piano mensile**, **Metriche**; esiti dei controlli nel foglio **Controlli** (riassunti in alto nella Dashboard).

Regole degli input:
- **Da stimare (DS)**: in colonna G compare `#N/D` (in rosso). Un DS non è mai trasformato in zero: se entra in un calcolo, i risultati dipendenti mostrano `#N/D` e il controllo «celle in errore» segnala ERRORE. Nella base i DS rimasti non sono usati (prezzi degli addon con servizi inclusi; riserva in euro con criterio in mesi; mese di lancio inserito con lancio calcolato; permanenza referral con decorrenza a fine prova).
- **Zero scelto (0S)** si vede come 0 o 0,0%: è un valore deciso, distinto da DS.
- Menu a tendina per le scelte (provider, stack AI, servizi, contratto, coperture…), quote vincolate fra 0 e 1.
- Il **mese 1 è sempre gennaio** (anni del piano = anni solari per IVA, imposte e mensilità); si sceglie solo l'anno.

Input principali (66, sezioni A–I): calendario e raccolta; prezzo per poltrona, mix 1/2/3 poltrone, durata e periodicità di fatturazione del contratto, maggiorazione; rampa delle firme, rinnovi, cessazioni, piloti (numero, prezzo, conversione) e ritardo del lancio; referral (attivo, quota, sconto, mesi, applicazione); utilizzo AI (volumi, listini), tre stack AI con mese di inizio, provider cloud, cambio di provider, WS TS diretto; servizi WhatsApp, FEA, conservazione (inclusi, addon, rifatturati a consumo, contratto diretto dello studio, non attivi), migrazione, FEA wholesale; founder (numero, compensi, regime, capacità, imputazione), FTE di sviluppo prima e dopo il lancio; spesa commerciale (fissa, per contratto, demo per firma, anticipo); finanziamento (fabbisogno calcolato o capitale disponibile con tre tranche importo/mese), riserva (mesi di uscite o importo).

Input avanzati (gruppo comprimibile «PARAMETRI AVANZATI», 80 righe più 54 quote di copertura): calendario di sviluppo, effort, eventi tecnici, prezzi di rinnovo, prova e recessi, incassi e insoluti, sconto di lancio, regole referral, prezzi degli addon, parametri del personale, assistenza, spese generali, compliance, IVA, imposte, cambio USD/EUR, convenzioni delle metriche e, nella sezione P, le **coperture**: per sviluppo, SRE, MLOps, onboarding, assistenza e vendita la quota coperta da ruolo interno, esterni, founder e lavoro non retribuito, in due fasi (la seconda da una soglia di studi serviti).

Il foglio **Costi e fonti** contiene le righe di `03_costi_dati.csv` usate dal modello, con min · base · max modificabili, la colonna «in uso», natura, fonte e data: si può cambiare un costo unitario senza toccare le formule.

## 3. Fogli

| Foglio | Contenuto |
|---|---|
| Dashboard | capitale (deficit, riserva, capitale necessario, capitale disponibile, orizzonte finanziato, cassa minima e finale); clienti e ricavi (lancio, studi, MRR, ARR, ricavi, incassi, quota delle uscite coperta dagli incassi); redditività e pareggi (margine lordo, EBITDA, risultato netto, pareggi EBITDA, netto e cassa); metriche per coorte (CAC B, LTV B, LTV/CAC, payback economico e di cassa); 4 grafici: cassa con riserva e zero, studi e MRR, ricavi/costi/EBITDA/netto per anno, uso dei fondi per area con incassi |
| Input | scenario, variabili per scenario, colonna modificabile, in uso, unità, natura, fonte |
| Piano mensile | 60 mesi e anni A1–A5: clienti, ricavi, conto economico, cassa per area, capitale, riserva, mese finanziato, organico, stato patrimoniale e squadratura |
| Metriche | metriche per coorte (studi iniziali, acquisizione, attivazione, CAC A e B, premi, LTV marginale/B/A con tipo e età, LTV/CAC, tre payback, accantonamento); indicatori annuali; uso dei fondi per periodo (pre-lancio, A1–A5, fino al minimo di cassa); traguardi |
| Costi e fonti | parametri di costo del CSV e curve (infrastruttura, SRE, egress, documenti, conservazione, AI, MLOps, compliance) |
| Controlli | 35 controlli con esito OK · ATTENZIONE · ERRORE · INFO e spiegazione |
| Calcoli | motore mensile (supporto): calendario, clienti, referral, ricavi e fatture, volumi, carichi, coperture e personale, registro dei costi con IVA e pagamento per voce, conto economico, imposte, IVA, cassa e finanziamento, stato patrimoniale, pareggi, attribuzione del CAC |
| Coorti | matrici per coorte di attivazione (supporto): studi, canoni, premi referral, fatture, incassi, costi del perimetro, e tabelle per età che alimentano le metriche |

I fogli di supporto sono visibili e leggibili (ogni riga ha chiave, descrizione, unità e totale), ma non vanno modificati.

## 4. Come calcola

**Identico a `05_modello.py`** (stesse regole, formule mensili): calendario M1/M2/piloti/lancio; scelte tecniche per mese (stack AI, transizione a B2 con GPU impegnate, provider e cambio con doppio esercizio ed egress, WS TS, FEA wholesale); volumi e costi unitari dalle curve del passo 3; carichi delle attività, coperture in due fasi, assunzioni con anticipo e senza riduzioni, ore oltre la capacità; personale per classe con mensilità aggiuntive, ritenute e contributi il mese dopo, TFR, compensi founder e imputazione; registro dei costi con classe, IVA e pagamento per voce (fornitori dopo `PAG_FORNITORI_MESI`, imposte e commissioni nel mese, premi annuali anticipati); conto economico con capitalizzazione facoltativa; IRES con riporto delle perdite e IRAP, saldo e acconti; IVA trimestrale o mensile con credito riportato e interessi; incassi con ritardo, insoluti e IVA recuperabile; cassa, riserva, fabbisogno, capitale disponibile e tranche tardive; stato patrimoniale in equilibrio ogni mese; pareggi; attribuzione di acquisizione e attivazione alle firme e alle attivazioni.

**Ricavi, fatture e servizi per coorte.** Clienti e canoni sono calcolati per coorte di attivazione (60 coorti dirette più piloti in corso e piloti convertiti) con un modello a **valore atteso**:
- sono interi come in Python, con lo stesso arrotondamento a resto cumulato: firme della rampa, firme da referral, piloti, conversioni, recessi nella prova;
- sono valori attesi invece di estrazioni per studio: cessazioni durante l'impegno, mancati rinnovi, mix 1/2/3 poltrone (canone e volumi medi del mix), assegnazione dei premi referral ai presentatori.

È l'unica differenza di metodo rispetto a Python, che estrae studio per studio con semi fissi. Con mix a una sola dimensione, rinnovo al 100%, nessuna cessazione, recesso o referral, il workbook coincide con Python **al centesimo** su tutte le grandezze confrontate (§6). Negli altri casi lo scarto è quello fra valore atteso ed estrazione (§6).

Approssimazioni dichiarate (misurate in §6):
1. **Premi referral senza coda per presentatore**: i premi maturati sono distribuiti in valore atteso sui presentatori idonei e applicati senza accodare i crediti del singolo; il tetto per presentatore (`REF_TETTO`) non è applicato. Effetto trascurabile quando i premi coprono una piccola parte del canone (base: 8%); con premi intensi il workbook li anticipa. Controlli 32–33.
2. **Premi nel CAC A**: attribuiti ai gruppi di coorte dei presentati con una finestra mobile dei premi maturati; i premi futuri (oltre m60) non sono stimati, come in Python.
3. **Numero di fatture nei periodi gratuiti** (piloti, premi): conteggio atteso; incide solo su SDI e commissioni fisse (centesimi per fattura).
4. **Coda di onboarding** (onboarding interamente esterno oltre `ONB_EXT_MAX_ORE`): non modellata; il controllo 17 segnala ERRORE.

**Combinazioni non implementate** (non selezionabili dai menu, oppure segnalate dai controlli): più contratti nel mix; fatturazione posticipata; canoni residui fatturati alla cessazione; rimborso pro quota; fatturazione dalla firma; acquisizione a imbuto e rampa di attivazioni desiderate; canali diversi dal diretto; tetti di FTE; tetto dei premi referral; proroga e premio al presentato; spese prima della raccolta; altre fonti di finanziamento; orizzonte diverso da 60 mesi; inizio diverso da gennaio. Restano disponibili in `05_modello.py`. Nessun passaggio automatico a B2, WS TS o altro provider per soglie di studi: le scelte tecniche si inseriscono con il loro mese.

Limiti del passo 5 che restano: imposte e IVA semplificate (DV); scenari di mercato illustrativi; costi di vendita e piloti illustrativi; fabbisogno limitato a 60 mesi quando a fine piano la cassa operativa è ancora negativa (prudente).

## 5. Compatibilità

- **Versione minima: Excel 2010** (Windows o Mac). Funzioni usate: SUM, SUMPRODUCT, SUMIF, COUNTIF, INDEX, MATCH, MIN, MAX, AVERAGE, IF, AND, OR, NOT, INT, MOD, ROUND, CHOOSE, ISNUMBER, ISNA, ISERROR, IFERROR, N, NA, TEXT, LEFT. Nessuna funzione dinamica (XLOOKUP, LET, FILTER…), nessuna formula matriciale da confermare, nessuna macro, nessun collegamento esterno.
- **LibreOffice Calc 7 o successivo**: verificato (è il motore usato da `06_verifica.py`).
- Google Fogli e Numbers non sono stati provati.
- Calcolo automatico; un ricalcolo completo richiede alcuni secondi. Il file usa nomi definiti per tutti gli input e i parametri (es. `PRZ_POLTRONA`, `k_LANCIO`, `c_IVA`), visibili nella Gestione nomi.

## 6. Verifiche

`06_verifica.py` modifica una copia del workbook (scenario o colonna F), la ricalcola con LibreOffice, legge i risultati e li confronta con `05_modello.py` eseguito con le stesse ipotesi. Per ogni caso: studi serviti, MRR, ricavi, COGS, EBITDA, risultato netto, incassi, cassa senza capitale (A1–A5), capitale necessario, riserva, deficit, mese di lancio e del minimo, pareggi EBITDA e di cassa e, per ogni coorte, studi iniziali, CAC B, LTV B, payback economico e di cassa (77–79 confronti per caso).

**Esiti (16 casi, 1.234 confronti, verifica completata il 4/12/2026; dettaglio in `06_output/confronto.md`):**

| Caso | OK | Spiegati | N.C. | Fuori | Capitale K Excel | K Python |
|---|---:|---:|---:|---:|---:|---:|
| Base | 77 | 0 | 0 | 0 | 1.503.076 | 1.501.552 |
| Prudente | 71 | 2 | 4 | 0 | 2.043.164 | 2.046.186 |
| Espansivo | 77 | 0 | 0 | 0 | 1.178.406 | 1.176.382 |
| Deterministico (coincidenza al centesimo) | 77 | 0 | 0 | 0 | 1.364.943 | 1.364.943 |
| Prezzo 70 €/poltrona | 76 | 1 | 0 | 0 | 2.112.376 | 2.111.964 |
| Impegno annuale fatturato mensilmente | 76 | 1 | 0 | 0 | 2.300.876 | 2.334.379 |
| AWS Milano + stack A3 (cfg B) | 77 | 0 | 0 | 0 | 1.864.902 | 1.866.656 |
| Cambio OVH → AWS al mese 36 | 77 | 0 | 0 | 0 | 1.458.200 | 1.455.557 |
| B2 con GPU impegnate dal mese 49 | 77 | 0 | 0 | 0 | 1.503.076 | 1.501.552 |
| WS TS e FEA wholesale dal mese 37 | 75 | 2 | 0 | 0 | 1.454.536 | 1.485.880 |
| Volumi AI ×1,5 | 77 | 0 | 0 | 0 | 1.613.298 | 1.612.467 |
| Compensi founder 5.000 €/mese | 77 | 0 | 0 | 0 | 2.019.399 | 2.019.836 |
| Sviluppo interamente esterno | 77 | 0 | 0 | 0 | 1.880.589 | 1.878.307 |
| Referral disattivato | 74 | 3 | 0 | 0 | 1.509.307 | 1.475.616 |
| Referral fino alla gratuità (12 mesi al 100%, 30% di referral) | 68 | 3 | 0 | **6** | 1.793.430 | 1.576.829 |
| Capitale disponibile insufficiente (750.000 €) | 79 | 0 | 0 | 0 | 1.503.076 | 1.501.552 |

Nessun errore di formula in alcun caso (gli unici `#N/D` sono i DS voluti nella colonna In uso di Input). Le riconciliazioni del foglio Controlli sono a zero in tutti i casi. Nel caso con capitale insufficiente il workbook segnala ERRORE (cassa negativa, proiezione non finanziata) come Python. Le differenze di K fra Excel e Python oltre il 2% (referral disattivato, WS TS/FEA, fatturazione mensile) dipendono dal mese del minimo di cassa: al mese del minimo di Python la riserva di Excel coincide entro la tolleranza.

**Scostamenti non spiegati: 6, tutti nel caso «referral fino alla gratuità»** (MRR A2 −5%, cassa senza capitale A4–A5 −4%/−12%, deficit +2,3%, mese del minimo m49 contro m42, payback economico A1 45 contro 38 mesi). Causa: approssimazione 1 del §4 (premi applicati senza coda per presentatore), che con premi così intensi anticipa l'uso dei premi del 10–15%. Il workbook lo segnala da sé (controlli 32–33 in ATTENZIONE). In quella zona di ipotesi fa fede `05_modello.py`.

**Per riprendere o ripetere le verifiche** (dalla radice del repository; richiede LibreOffice):

```bash
python3 business_plan/06_verifica.py
```

Un solo caso o alcuni (stampa solo gli esiti non OK e non riscrive il rapporto):

```bash
python3 business_plan/06_verifica.py ref_gratuita base
```

Identificativi dei casi: base, prudente, espansivo, esatto, prezzo70, fatt_mensile, cfg_b, cambio_aws_m36, b2_m49, ws_fea_m37, ai_vol15, fon5000, svi_esterno, ref_off, ref_gratuita, capitale_750k.

**Tolleranze e motivazioni.**

| Grandezza | Tolleranza | Motivo |
|---|---|---|
| Caso deterministico | 1 centesimo; 1e−6 studi; mesi esatti | nessuna estrazione casuale: deve coincidere |
| Studi, MRR, ricavi, COGS, incassi per anno | 3% oppure 0,5/√N (N = studi serviti a fine anno), con un minimo assoluto | Python estrae cessazioni, rinnovi e mix per studio: la differenza da un valore atteso decresce come 1/√N |
| EBITDA e risultato netto per anno | 6% del valore oppure 2% dei costi dell'anno | differenza fra grandezze grandi e simili: si misura sui costi |
| Cassa senza capitale, capitale, riserva, deficit | 2% (minimo 5.000 €) | accumulo degli scarti mensili |
| Mese del minimo, pareggi | ± 2 mesi | curve piatte vicino al minimo o allo zero |
| CAC, LTV per coorte | 10% oppure 1/√(studi iniziali) | coorti di decine di studi: poche estrazioni pesano |
| Payback | ± 4 mesi | vedi «spiegati» |

Esiti «spiegati» (fuori dalla tolleranza diretta, ricondotti a una causa verificata nel rapporto):
- **Riserva e capitale quando il minimo cade in un mese diverso**: la riserva è la media delle uscite dei 12 mesi che finiscono al minimo di cassa; se la cassa è piatta vicino al minimo, un piccolo scarto sposta il minimo di qualche mese e la riserva di alcuni punti. Lo script ricalcola riserva e capitale di Excel al mese del minimo di Python: rientrano in tolleranza. È una proprietà della definizione di riserva (vale anche fra due varianti di Python), da tenere presente leggendo il capitale.
- **Payback con fatturazione annuale anticipata**: il contributo di cassa cresce a gradini annuali, quindi uno scarto minimo sposta il payback di 12 mesi. Lo script verifica che all'età del payback dell'altro modello il contributo di Excel sia entro ±10% del CAC.
- **N.C.**: coorti con meno di 5 studi (prudente A1: 2 studi), dove il risultato di Python è una singola estrazione.

## 7. Controlli del workbook

Foglio Controlli, riassunti nella Dashboard (numero di errori e attenzioni):
- **Input**: mix = 100%; quote di copertura = 100% per attività e fase; DS presenti; celle in errore nei calcoli; periodo di fatturazione compatibile con l'impegno; cambio verso un provider diverso.
- **Realizzabilità** (regole di `05_modello.py`): lancio inserito non prima di quello realizzabile; stack A1/B1/B2 non prima dell'approvazione OpenAI UE; FEA wholesale solo dopo il WS TS diretto; supporto OVH HDS escluso solo fino a 50 studi; ore oltre la capacità per ciascuna attività (attenzione se acquistate all'esterno, errore per la vendita o con regola «blocco»); coda di onboarding non implementata.
- **Capitale**: deficit prima della raccolta; capitale disponibile insufficiente (primo mese di cassa negativa: da lì la proiezione non è finanziata, riga «Mese finanziato» del Piano mensile); cassa sotto la riserva; tranche tardive; fabbisogno limitato all'orizzonte.
- **Riconciliazioni**: stato patrimoniale in equilibrio ogni mese; cassa finale = capitale + incassi − rimborsi − uscite; EBITDA = ricavi − costi per classe − perdite + capitalizzato; fatture − note di credito − ricavi = risconti passivi finali; ricavi di canone delle tabelle per età = ricavi di canone del conto economico; studi serviti = somma delle coorti.
- **Esiti da leggere**: pareggio EBITDA e di cassa non raggiunti; metriche non definite (coorte vuota); premi referral rispetto al tetto non applicato e intensità dei premi; imposte non calcolate; scenario personalizzato.

## 8. Limiti materiali

- I numeri dipendono dalle ipotesi del passo 5, molte proposte o illustrative (rampa, costi commerciali, piloti, referral): il workbook le rende modificabili, non le valida.
- Approssimazione a valore atteso (§4): scarti di pochi punti percentuali sulle grandezze annuali, di norma sotto l'1% sul capitale; più ampi solo per coorti piccole e premi referral molto intensi (gratuità prolungata con molti referral: premi anticipati del 10–15%, deficit +2%).
- Capitale e riserva sono sensibili al mese del minimo di cassa quando la curva è piatta (§6); payback di cassa a gradini con fatturazione annuale.
- Fabbisogno e metriche coprono 60 mesi: oltre, nulla è osservato (LTV_PIANO per le coorti non complete, impegni e personale a fine piano nel passo 5).
