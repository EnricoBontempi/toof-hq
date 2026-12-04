# Roadmap business plan Toof

Aggiornata: 4 dicembre 2026. Stato: passi 1–6 in archivio storico (assunzioni organizzative superate); **passo 7 riprogettato e consegnato come modello operativo aggiornato**.

## Obiettivo

Costruire da zero un modello semplice da usare e documentato che risponda a:
- Quanti soldi chiediamo agli investitori, quando servono e come li spendiamo?
- Quali risultati e traguardi raggiungiamo con quei soldi?
- Quando raggiungiamo il pareggio economico e quello di cassa? Quanto possiamo guadagnare?
- Come cambiano le risposte variando prezzi, clienti, utilizzo AI, infrastruttura e organizzazione?

Prima il modello e l'Excel; poi il simulatore interattivo. Pitch deck e backup slides saranno costruiti sui risultati verificati.

## Regole di lavoro

- Tutto in questa cartella di `toof-hq`, direttamente su `main`.
- Un agente alla volta, un passo alla volta, nell'ordine 1–7. Ogni agente legge questa roadmap e le consegne precedenti, esegue solo il passo assegnato e si ferma per la discussione prima del successivo.
- Riutilizzare le ricerche in [research](../research/) e [pivano_usa_dati](../pivano_usa_dati/). Verificare in modo mirato solo dati mancanti, contraddittori o superati che cambiano il risultato; non rifare sette ricerche indipendenti.
- Le alternative sono variabili selezionabili: per esempio AWS/altro provider, API/self-hosting, configurazioni infrastrutturali. Il modello deve aggiornare costi, tempi e risorse conseguenti, segnalando combinazioni incompatibili.
- Distinguere dati verificati, stime e ipotesi. Ogni input deve avere fonte, data, unità e spiegazione; ogni risultato deve essere riconducibile agli input e alle formule.
- Ricostruire il modello da zero. I vecchi Excel servono solo come confronto storico. Mantenere pochi fogli chiari e documentazione proporzionata.
- A fine passo aggiornare qui lo stato e i link alle consegne, indicando ipotesi, dubbi e ciò che serve al passo seguente. Nessuna decisione commerciale o tecnica aperta va presentata come già approvata.

## Base di partenza

- Prodotto: gestionale completo con AI agents; primo target studi indipendenti da 1–3 poltrone.
- Prezzo base: **89 €/poltrona/mese con fatturazione annuale**. Prezzo e modalità/tempi di incasso devono essere espliciti e modificabili; separare sempre IVA e ricavi.
- Referral: ogni nuovo studio presentato che diventa cliente dà un terzo di sconto per 12 mesi; tre studi danno un anno gratis. Decorrenza, applicazione con pagamento annuale, requisiti e rinnovi vanno chiariti e parametrizzati prima dei calcoli.
- Tre founder: nessuno stipendio prima della raccolta; compensi possibili dopo, con importi e decorrenza variabili.
- L'obiettivo è finanziare le spese iniziali e la crescita senza apporti personali: il modello deve verificare il fabbisogno, senza dare per acquisiti margini o pareggio.
- Traction, conversioni e rinnovi devono distinguere risultati reali e ipotesi: demo e interesse non equivalgono a clienti paganti.

## 1. Inventario delle informazioni esistenti e delle lacune

**Stato: completato.** Consegna: [01_inventario.md](./01_inventario.md).

Questioni aperte principali (dettaglio nei §4–5 della consegna; nessuna blocca il passo 2, si rappresentano come alternative o parametri):
- vendita, onboarding, assistenza, costi aziendali generali e compensi non hanno fonti nella repo: vanno modellati come spese esplicite e modificabili, anche pari a zero;
- i vecchi modelli usano 100 €/studio/mese incassati mensilmente e un mix con studi da 5+ poltrone: da ricalcolare su 89 €/poltrona annuale, target 1–3 poltrone, IVA separata;
- regole di referral, incasso, servizi inclusi e piloti da parametrizzare; nessun cliente pagante documentato;
- RC prodotto, DPO e pentest presentati come obblighi nelle ricerche: da trattare come voci attivabili, con interpretazione da validare; scenario MDR condizionale.

Raccogliere ciò che serve dalle ricerche esistenti: costi, alternative, vincoli, lavoro ancora necessario e decisioni aperte. Partire anche da [MODELLO-COSTI](../research/07-costi-decisione/MODELLO-COSTI.md) e [BACKLOG](../research/06-gap-stima/BACKLOG.md), controllando date e assunzioni.

**Consegna:** mappa sintetica delle fonti utilizzabili, delle contraddizioni e dei soli dati mancanti che richiedono verifica o confronto con i founder.

## 2. Definizione delle variabili, comprese le alternative tecniche

**Stato: completato.** Consegna: [02_variabili.md](./02_variabili.md) (integrazioni del passo 3 nel §8, del passo 4 nel §9).

Nota: circa 30 variabili principali e parametri di dettaglio per area, ciascuno con identificativo, unità, base o «da stimare», natura e fonte; selettori tecnici con conseguenze collegate, scenari separati dalle configurazioni, controlli e definizioni delle metriche. Precisata la regola referral di `01` L-08: il cliente si conta una volta, ma conserva i costi commerciali residui. Rev. 1 (3/12): LTV come somma mensile dei margini di una coorte con sopravvivenza su rinnovi, cessazioni e rimborsi, entro un orizzonte esplicito; convenzione unica per il premio referral in LTV/CAC/payback, con esempio di riconciliazione; contratto, fatturazione e incasso separati (la perdita di clienti dipende dal contratto); attività necessarie distinte dalla spesa esterna, con coperture per quote e controllo sulle attività non coperte. Questioni residue (§6): spese prima della raccolta, mix 1/2/3 e poltrona fatturabile, applicazione del referral con canone annuale, migrazione assistita inclusa o a pagamento, pagamento mensile e prezzo dei piloti.

Definire gli input modificabili: prezzo, poltrone per studio, vendite, rinnovi, referral, utilizzo AI, provider, personale, compensi e date di avvio. Per ogni input indicare valore base, intervallo sensato, fonte e dipendenze. Definire orizzonte e granularità mensile del piano.

**Consegna:** dizionario unico degli input e configurazioni confrontabili. I range esplorativi (es. 70–150 €/poltrona e 20–20.000 studi) sono sensibilità, non previsioni di vendita.

## 3. Tabelle dei costi collegate alle variabili

**Stato: completato.** Consegna: [03_costi.md](./03_costi.md) con i valori in [03_costi_dati.csv](./03_costi_dati.csv) (fonte autorevole).

Nota: tabelle T1–T12 con natura, fonte e data per ogni valore; carichi separati dai costi e coperture interne/esterne senza duplicare il personale; costi AI ricalcolati per studi da 1/2/3 poltrone (target 26/59/15: B1 13,4 €, A2 12,5 €/studio/mese; B2 confrontato con regola su orizzonte, non a soglia fissa); interpolazione esplicita delle curve a scaglioni e pavimento a 10 studi; selettore provider con infrastruttura, SRE, effort, egress e cambio in corsa; un'unica fonte di costo per ogni servizio accessorio. Formule verificate su sette casi (§4.2). Lacune materiali: componenti commerciali (CAC), compensi dei founder, G&A ricorrenti senza preventivo, manutenzione dopo M2; applicabilità DV (DPO, RC, IVA/IRAP). Da discutere: volumi d'uso per dimensione, stack AI iniziale, valorizzazione dei costi commerciali, servizi inclusi.

Revisione 1 (3/12): la soglia B1 → B2 non è più un trigger unico. Primo incrocio a 958 studi, poi intervalli alterni per i gradini di GPU e MLOps, stabile da 1.494; la decisione di migrazione considera E-20, la transizione e l'impegno GPU di 12 mesi. Aggiunti consumi AI e connettori di sviluppo e collaudo, separati dai clienti (zero solo se scelto o documentato). WS TS: risparmio operativo, investimento, recupero e convenienza su orizzonte distinti; 250 studi solo come caso illustrativo. Verifiche riproducibili in [03_verifiche.py](./03_verifiche.py), che legge solo il CSV.

Tradurre le ricerche in costi iniziali, fissi, per utilizzo e a scaglioni: infrastruttura, AI, integrazioni, sviluppo, migrazione, assistenza, vendita, costituzione, consulenti e gestione aziendale. Includere tempi di pagamento, capacità e assunzioni necessarie alla crescita, evitando doppi conteggi.

**Consegna:** tabelle documentate che ricalcolano i costi al cambiare di clienti, utilizzo, provider e organizzazione.

## 4. Calcoli di clienti, vendite, ricavi e incassi

**Stato: completato.** Consegna: [04_clienti_ricavi.md](./04_clienti_ricavi.md), con motore [04_modello.py](./04_modello.py), input [04_input.toml](./04_input.toml), verifiche [04_verifiche.py](./04_verifiche.py) e risultati in [04_output/](./04_output/) (`python3 business_plan/04_modello.py`).

Nota: simulazione mensile per studio, con:
- firme, coda di onboarding a capacità parametrica, piloti gratuiti/scontati/paganti con conversione, prova, cessazioni e rinnovi in sequenza;
- contratti separati da fatturazione e incasso (anche annuale pagato mensilmente);
- referral con presentatore esplicito e regole selezionabili (credito al rinnovo, rimborso, proroga, banca/finestre, tetto, decadenza);
- ricavi, fatture, note di credito, IVA vendite, incassi, insoluti e perdite, risconti; volumi d'uso per i costi del passo 3.

Acquisizioni inserite o da imbuto, mai sommate. Input DS segnalati e risultati dipendenti bloccati: il dizionario da solo non produce serie. Scenari prudente/base/espansivo (e base con imbuto) solo illustrativi, con ipotesi ILL dichiarate. Verifiche: 121/121 su casi calcolati a mano, più 23 riconciliazioni per scenario (dopo i raccordi e la revisione del passo 5: ARPA con popolazioni coerenti e FEA per fornitore scelto, non per soglia di studi).

Da discutere: risconto trattenuto alla cessazione come ricavo (DV), valori ILL di piloti/prova/referral/capacità, servizi rifatturati durante i piloti. Non supportati in modo esplicito: fatturazione alla firma, passaggio al mensile al rinnovo, tetto referral in euro.

Costruire una crescita mensile spiegabile con contatti, demo, conversioni e capacità commerciale/onboarding. Calcolare nuovi studi, studi attivi, poltrone, rinnovi e abbandoni; applicare referral e sconti senza contare due volte le acquisizioni. Distinguere ricavi maturati e incassi annuali.

**Consegna:** andamento mensile di clienti, ricavi, incassi e metriche commerciali, con scenari coerenti con le risorse disponibili.

## 5. Calcoli di cassa, finanziamento e risultati

**Stato: completato.** Consegna: [05_finanza.md](./05_finanza.md), con motore [05_modello.py](./05_modello.py) (importa il motore del passo 4), input [05_input.toml](./05_input.toml), verifiche [05_verifiche.py](./05_verifiche.py) e risultati in [05_output/](./05_output/) (`python3 business_plan/05_modello.py`).

Nota: conto economico, cassa, IVA, imposte e stato patrimoniale mensili, in equilibrio ogni mese. Il calendario (fine M1, piloti, lancio) è calcolato prima del passo 4, senza circolarità. Personale e coperture seguono i carichi:
- interni, esterni, misti o non retribuiti;
- eccedenze segnalate;
- coda di onboarding se la capacità non basta.

Configurazioni tecniche confrontate sullo stesso percorso (provider, stack AI, B2 con GPU impegnate, WS TS e FEA wholesale, cambio provider). Fabbisogno = deficit massimo + riserva di 6 mesi di uscite; modalità «capitale disponibile» con data di esaurimento. Metriche per coorte (LTV, LTV/CAC, payback economico e di cassa) nelle due convenzioni referral, riconciliate.

Capitale illustrativo (risultato condizionato a configurazioni e ipotesi proposte, non una cifra approvata dai founder):

| Scenario | Capitale | Composizione | Pareggio EBITDA |
|---|---:|---|---|
| Base | 1,50 M€ | deficit 0,96 + riserva 0,54 | m54 |
| Espansivo | 1,18 M€ | — | m45 |
| Prudente | 2,05 M€, solo fino a m60 | — | non raggiunto |

32 valori PROP dichiarati per i DS; senza di essi il modello elenca i mancanti e non esporta numeri. Verifiche: 120/120 su casi calcolati a mano, più 39 riconciliazioni per esecuzione.

Revisione del 4/12 (§13 di `05_finanza.md`): commissioni d'incasso con una sola regola per metodo, importi e transazioni effettive (capitale −8 €); LTV e payback con i costi della configurazione effettiva (stesse regole del conto economico, perimetro marginale/allocato riconciliato); cassa senza perdite attese sottratte due volte e accantonamento per il servizio futuro distinto; CAC attribuito per studio sulla stessa popolazione dell'LTV, premio referral nel CAC del presentato e premi futuri separati; inizio del piano solo a gennaio, con errore esplicito.

Da discutere:
- rampa di vendita, costi commerciali e piloti, che sono illustrativi e muovono il capitale più di ogni scelta tecnica;
- compensi dei founder e copertura dello sviluppo;
- incasso annuale anticipato (vale circa 0,8 M€);
- fiscalità semplificata (DV).

Unire ricavi e costi per stimare risultato economico, flussi di cassa, massimo fabbisogno, margine di sicurezza e raccolta necessaria. Collegare l'uso dei fondi a tempi e traguardi; mostrare anche quanto si riesce a fare dato un investimento. Gli anticipi annuali devono coprire il servizio futuro, non apparire come utile immediato.

**Consegna:** scenari prudente/base/espansivo con pareggio, burn, runway e principali metriche SaaS (MRR/ARR, ricavo medio per studio, margine lordo, CAC, payback). LTV e altre metriche senza storico vanno mostrate come stime dipendenti dalle ipotesi.

## 6. Excel completo e verificato

**Stato: consegnato con limiti documentati.** Consegna: [Toof_Business_Plan.xlsx](./Toof_Business_Plan.xlsx) con guida [06_excel.md](./06_excel.md), generatore [06_excel.py](./06_excel.py) e confronto con Python [06_verifica.py](./06_verifica.py) (esiti in [06_output/confronto.md](./06_output/confronto.md)).

Nota: workbook autonomo (Excel 2010 o successivo, nessuna macro né collegamento esterno) con Dashboard, Input a scenari più colonna personalizzabile, Piano mensile, Metriche, Costi e fonti, Controlli (35) e due fogli di supporto. Stesse regole del passo 5; clienti e premi referral per coorte a valore atteso invece che per estrazione. Confronto su 16 casi: il caso deterministico coincide al centesimo; base, prudente, espansivo e le varianti di prezzo, fatturazione, provider, B2, WS TS/FEA, AI, compensi, coperture, referral spento e capitale insufficiente sono entro tolleranze dichiarate (capitale base 1.503.076 € contro 1.501.552 €). Limite: con premi referral molto intensi (gratuità di 12 mesi e 30% di referral) il workbook anticipa i premi (deficit +2%), segnalato dai controlli; lì fa fede Python. Da discutere: lettura del capitale sensibile al mese del minimo di cassa.

Realizzare l'Excel con input riconoscibili, formule collegate, dashboard e pochi grafici utili: cassa, clienti, ricavi/costi, uso dei fondi e sensibilità. Aggiungere definizioni e fonti per spiegare ogni numero agli investitori.

**Consegna:** file utilizzabile e ricalcolabile, con controlli su scenari, cambio provider, referral fino alla gratuità, rinnovi e differenza fra cassa e ricavi. Registrare gli esiti delle verifiche.

## 7. Simulatore interattivo operativo (modello aggiornato)

**Stato: riprogettato e consegnato.** Consegna: app statica in [simulatore/](./simulatore/) (guida [simulatore/README.md](./simulatore/README.md)) e rapporto [07_simulatore.md](./07_simulatore.md).

Nota (rev. 2, 4/12): il simulatore è ora il **modello operativo aggiornato** di Toof per il mercato italiano (studi indipendenti 1–3 poltrone), mentre i file dei passi 4–6 (`04_modello.py`, `05_modello.py`, `Toof_Business_Plan.xlsx`) restano in archivio storico e **non sono equivalenti** (le loro assunzioni di lancio derivato da effort al mese 9, sviluppatori/assunzioni automatiche per carichi e budget commerciale fisso sono superate; elenco completo in [07_simulatore.md](./07_simulatore.md)). Novità principali:
- lancio commerciale come input diretto (ipotesi iniziale mese 4), sviluppo svolto dai 3 founder con AI, compensi founder separati e modificabili, nessuna assunzione automatica;
- tabelle libere **Persone e collaboratori** (vuota = 0 €) e **Fornitori e altre spese** (una tantum o ricorrenti, senza duplicazioni);
- due modalità esclusive di acquisizione (diretta con editor mese per mese oppure per canale con outreach email a contatti unici vs messaggi ripetuti, visite dirette, pagati e referral; budget commerciale anche 0 €);
- alternative tecniche (cloud, stack AI, connettori) da `03_costi_dati.csv` senza personale o ritardi nascosti; distinzione tra obblighi normativi verificati e misure prudenziali opzionali;
- interfaccia a due colonne in italiano comprensibile (input a sinistra, risultati a destra, grafico cassa sincronizzato con capitale e orizzonte scelti);
- motore deterministico per coorti mensili aggregate $O(T^2)$ sul solo orizzonte richiesto (12/18/24/36/60m): ~1,8 ms su 24m, ~5 ms anche con 25.000–100.000 studi su 60m; sensibilità (14 varianti) avviata solo su richiesta (~26 ms). Verifiche: 11/11 test Vitest + 7/7 riconciliazioni interne + verifiche E2E nel browser reale (desktop/mobile, 0 errori).

Costruire il sito per esplorare le variabili e vedere l'effetto su fabbisogno, margini, pareggio e crescita. Riutilizzare le stesse definizioni, ipotesi e regole di calcolo del modello approvato, mostrando le fonti e distinguendo simulazioni e previsioni.

**Consegna:** simulatore con scenari salvabili/condivisibili e risultati riconciliati con il modello Python approvato su casi di prova comuni. Da qui estrarre numeri e grafici per deck e backup slides.
