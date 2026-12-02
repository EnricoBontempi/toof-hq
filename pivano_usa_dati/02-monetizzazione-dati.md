# Step 2 — Monetizzazione dei dati odontoiatrici (UE & USA)

> Ricognizione fattuale. Data di consultazione di tutte le fonti: **2026-12-02**.
> Solo fatti riportati da fonti pubbliche; nessun giudizio, consiglio o verdetto.
> Dove un dato non è stato trovato: `[non verificato da fonti pubbliche]`.
> I codici tra parentesi quadre (es. [D9], [H2], [M4]) rimandano a [`fonti.md`](./fonti.md), sezione "Step 2".
> **Nota di metodo:** EUR-Lex non ha restituito contenuto da questo ambiente il 2026-12-02. Gli articoli del GDPR e delle direttive UE citati con [D1]/[D17] sono riferimenti normativi il cui testo **non è stato riletto in questa sessione**. Il testo dell'EHDS è stato letto tramite il mirror non ufficiale StreamLex e la pagina ufficiale della Commissione [D15]. Le pagine HHS (hhs.gov) hanno risposto HTTP 403. Per esse si usano gli estratti restituiti dai motori di ricerca, segnalati come tali.

---

## 1. Tassonomia dei dati generati da un gestionale AI odontoiatrico

### 1.1 Mappa delle categorie

La colonna "UE — inquadramento da fonti" riporta solo ciò che le fonti consultate dicono. La colonna "USA — HIPAA" riporta la qualificazione testuale del 45 CFR quando il dato è detenuto da una *covered entity* o da un *business associate*.

| # | Categoria | Esempi concreti in uno studio | UE — inquadramento da fonti | USA — HIPAA |
|---|---|---|---|---|
| 1 | **Clinici / diagnostici** | Anamnesi, diagnosi (carie, parodontite), odontogramma/stati dentali, piani di cura, cartella clinica, RX/OPT/CBCT, foto intraorali, scansioni intraorali, trascrizioni visita | Art. 4(15) GDPR: "dati relativi alla salute". Considerando 35: include informazioni raccolte "nel corso della registrazione" o della "prestazione di servizi di assistenza sanitaria" [D1] | PHI se *individually identifiable* e trasmessa/conservata in qualsiasi forma (§160.103) [H5] |
| 2 | **Prestazioni estetico-cosmetiche in studio** | Sbiancamento, faccette, allineatori trasparenti, ricontorno, medicina estetica del volto (filler ecc.) | **Nessun provvedimento Garante/EDPB trovato specifico per l'estetica odontoiatrica** `[non verificato da fonti pubbliche]`. Elementi documentati: (a) il Garante ha qualificato come "dati sanitari" le foto prima/dopo di un **lifting** (chirurgia estetica), ingiunzione n. 769 del 12/12/2024, 20.000 € [D6]; (b) un centro di medicina estetica sanzionato con 8.000 € per un video di rinoplastica non chirurgica (feb. 2024), per assenza di consenso specifico ed esplicito [D7]; (c) la CGUE (C-21/23 *Lindenapotheke*, 4/10/2024) qualifica come dati sanitari gli ordini di **farmaci da banco non soggetti a prescrizione**, anche se il legame con il cliente è solo probabile [D2]; (d) la CGUE (C-184/20, 1/8/2022) include nell'art. 9 i dati da cui un dato sensibile può essere **dedotto indirettamente** [D3] | PHI se informazione sanitaria identificabile creata o ricevuta da un *health care provider* covered entity (§160.103) [H5]. Distinzione specifica estetico/clinico `[non verificato da fonti pubbliche]` |
| 3 | **Prescrizioni e raccomandazioni di prodotti** | Farmaci (antibiotici, FANS), collutori, dentifrici desensibilizzanti, spazzolini, integratori, prodotti sbiancanti domiciliari | C-21/23: dati di ordine di farmaci non soggetti a prescrizione = dati sanitari [D2]. Prodotti sbiancanti con perossido di idrogeno tra 0,1% e 6%: per la Dir. 2011/84/UE la prima applicazione è riservata all'odontoiatra [D17] | PHI se associata al paziente. Dati aggregati a livello di **prescrittore** (non di paziente): la Corte Suprema USA (*Sorrell v. IMS Health*, 2011, 6–3) ha dichiarato incostituzionale la legge del Vermont che ne limitava la vendita a fini di marketing [H12] |
| 4 | **Preventivi, prezziari, accettazione, codici prestazione** | Preventivi per paziente, tariffario dello studio, tasso di accettazione, codici prestazione | Il preventivo legato al paziente rientra nella "prestazione di servizi di assistenza sanitaria" (considerando 35) [D1]. Prezziario dello studio senza pazienti: nessuna disposizione specifica trovata `[non verificato da fonti pubbliche]`. Codifica nazionale unica per le prestazioni odontoiatriche private in Italia `[non verificato da fonti pubbliche]` | PHI se legato al paziente. USA: benchmark per codice CDT/CPT e area geografica (*geozip*) concessi in licenza da FAIR Health [M7] |
| 5 | **Materiali, impianti, dispositivi, ordini a laboratori** | Consumo di compositi, impianti (marca/lotto) per paziente, ordini all'odontotecnico (dispositivi su misura), magazzino | Dato legato al paziente → contesto della prestazione sanitaria (considerando 35) [D1]. Consumo aggregato a livello di studio senza pazienti: dato riferito allo studio. Se lo studio è un professionista persona fisica, resta dato personale (art. 4(1)) ma non art. 9 [D1] | Elenco Safe Harbor: identificatori e numeri di serie dei dispositivi (§164.514(b)(2)(i)(M)) [H2] |
| 6 | **Operativi / gestionali** | Agenda, tempi alla poltrona, no-show, recall, incassi, flussi finanziari, KPI produttività | Appuntamento con paziente identificato = registrazione/prestazione di assistenza sanitaria (considerando 35) [D1]. Il trattamento di KPI riferiti a dipendenti è soggetto anche ad art. 4 L. 300/1970 (vedi `02-gdpr-sicurezza/SINTESI.md`, P-11) | Elenco Safe Harbor: tutte le date (eccetto l'anno) direttamente collegate all'individuo (§164.514(b)(2)(i)(C)) [H2] |

### 1.2 Fatti trasversali sulla qualificazione

| Fatto | Fonte |
|---|---|
| CGUE C-21/23 (4/10/2024): la nozione di "dati relativi alla salute" va interpretata in senso ampio. Non rileva la distinzione tra farmaci con e senza prescrizione. Basta una probabilità che il prodotto sia destinato all'acquirente | [D2] |
| CGUE C-184/20 (1/8/2022): sono dati art. 9 anche quelli da cui un dato sensibile può essere dedotto indirettamente | [D3] |
| CGUE C-252/21 *Meta v Bundeskartellamt*, par. 89 (citata dall'EDPB): un dataset misto, se le parti non sono trattabili separatamente, va trattato interamente come categoria particolare | [D9] (nota 31) |
| EDPB Guidelines 02/2026: un dataset che contiene un misto di dati personali e anonimi va trattato interamente come dato personale se le parti non sono trattate separatamente | [D9] (par. 36) |
| Competenze dell'odontoiatra in medicina estetica del volto (L. 409/1985 e successive modifiche): fonti secondarie riferiscono un'estensione nel 2023 ai trattamenti non invasivi o mininvasivi sul terzo superiore, medio e inferiore del volto. Le fonti divergono sulla tossina botulinica. Testo consolidato `[non verificato da fonti pubbliche]` | [D18] |

---

## 2. Inquadramento normativo per monetizzazione e uso secondario

### 2.1 Unione Europea

#### 2.1.1 Anonimizzazione vs pseudonimizzazione

| Tema | Fatto | Fonte |
|---|---|---|
| Natura dell'anonimizzazione (WP29, 2014) | "Anonymisation constitutes a further processing of personal data; as such, it must satisfy the requirement of compatibility" | [D8] p. 3 |
| Pseudonimizzazione ≠ anonimizzazione (WP29) | "pseudonymisation is not a method of anonymisation. It merely reduces the linkability" | [D8] p. 3 |
| Tre rischi (WP29) | *Singling out*, *linkability*, *inference* | [D8] |
| Limiti della k-anonymity (WP29) | Tabella riassuntiva: con aggregazione/k-anonymity il *singling out* è escluso, mentre restano possibili *linkability* e *inference*. "The main issue with k-anonymity is that it does not prevent inference attacks" | [D8] p. 17 e tab. p. 24 |
| Dati pseudonimizzati (EDPB 01/2025, adottate 16/1/2025, versione per consultazione) | "pseudonymised data, which could be attributed to a natural person by the use of additional information, remains information related to an identifiable natural person, and thus is personal data" | [D10] |
| EDPB Guidelines 02/2026 sull'anonimizzazione | Adottate il **7/7/2026** come v1.0 per consultazione pubblica (chiusa il 30/10/2026). Versione finale `[non verificato da fonti pubbliche]` | [D9] |
| Tre criteri (EDPB 02/2026) | "1) no record isolation, 2) no linkage, and 3) no inference" | [D9] (news) |
| Approccio relativo (EDPB 02/2026) | Identificabilità valutata con i "means reasonably likely to be used", che "will depend on the relevant entity's perspective". Richiama CGUE C-413/23 P *EDPS v SRB* (4/9/2025) | [D9], [D5] |
| Dati aggregati (EDPB 02/2026) | L'aggregazione corretta "will usually satisfy the No Record Isolation criterion" (par. 58). L'inferenza però "also applies to aggregate data" (es. 19: istogramma di diagnosi da cui si può inferire la diagnosi individuale) | [D9] |
| Soglie numeriche di k o di cella minima nelle linee guida UE | Nessuna soglia numerica trovata in WP216 né nelle EDPB 02/2026 `[non verificato da fonti pubbliche]` | [D8], [D9] |
| Rivalutazione periodica | "good practice for any entity to periodically reassess the likelihood of re-identification" (nota 3). Un incidente di sicurezza può portare a rivalutare l'anonimato (par. 42) | [D9] |
| Trasparenza | I titolari "should not use descriptions like 'anonymous', 'de-identified' or 'de-personalised' if individuals are actually still identifiable" (par. 40). Obbligo di documentare il processo e i test (par. 41) | [D9] |

#### 2.1.2 Base giuridica del trattamento di anonimizzazione e ruoli

| Tema | Fatto | Fonte |
|---|---|---|
| Base giuridica dell'anonimizzazione | EDPB 02/2026, par. 38: "anonymisation must have a legal basis under Article 6 GDPR, and that one of the exemptions under Article 9(2) GDPR should apply if the dataset contains special category personal data" | [D9] |
| Coincidenza con la base originaria | Ibid.: base giuridica ed eccezione art. 9(2) "should be presumed to coincide" con quelle del trattamento precedente se l'anonimizzazione fa parte della stessa attività di trattamento e il titolare persegue le stesse finalità | [D9] par. 38 |
| Prospettiva del titolare che anonimizza | Se i dati sono anonimi per il destinatario ma non per il titolare che anonimizza, quest'ultimo "will still have to treat the given data as personal data" | [D9] par. 37 |
| Chi tratta per conto di altri | EDPB 02/2026, par. 15: se un soggetto tratta "on behalf of a controller", l'informazione "should also be considered personal data for the processing entity", che "should, therefore, be considered a processor" | [D9] par. 15 |
| Responsabile che determina le finalità | GDPR art. 28(10): il responsabile che determina finalità e mezzi del trattamento è considerato titolare per quel trattamento | [D1] |
| Ruoli attuali Toof (dai documenti interni) | Studio = Titolare. Toof = Responsabile ex art. 28, con DPA che include il divieto di training | `research/02-gdpr-sicurezza/SINTESI.md` (P-01) |
| Base art. 9 per la cartella clinica | Art. 9(2)(h) + 9(3), senza consenso (Provv. Garante 55/2019, come riportato nella SINTESI 02) | `research/02-gdpr-sicurezza/SINTESI.md` |
| Consenso esplicito del paziente per finalità commerciali di un fornitore | Nessuna fonte primaria trovata che risolva in modo specifico il caso "SaaS che anonimizza dati dei pazienti degli studi per scopi propri" `[non verificato da fonti pubbliche]` | — |
| Ricerca scientifica (EDPB 1/2026) | Guidelines 1/2026 sul trattamento per ricerca scientifica, adottate il 15/4/2026 (consultazione chiusa il 25/6/2026). Contengono sei fattori indicativi per qualificare una ricerca come "scientifica". Stato finale: una pagina EDPB indica "Final version", non confermato | [D11] |
| Italia — ricerca medica | L. 56/2024 ha riformulato l'art. 110 del Codice privacy (eliminata la consultazione preventiva obbligatoria del Garante). Garante, provv. n. 298 del 9/5/2024 sulle garanzie per la ricerca medica, biomedica ed epidemiologica | [D13] |
| Italia — art. 110-bis Codice | Riutilizzo a fini di ricerca o statistica da parte di terzi previa autorizzazione del Garante (esclusi i dati genetici). Secondo i commentatori, il silenzio di 45 giorni vale come rigetto. Testo vigente consolidato `[non verificato da fonti pubbliche]` | [D13] |
| Digital Omnibus (proposta Commissione, 2025/0360(COD)) | La Commissione aveva proposto di modificare la definizione di dato personale (art. 4(1)). Posizione del Consiglio (ottobre 2026): **mantiene la definizione attuale** e aggiunge una disposizione sulla pseudonimizzazione. Posizione del Parlamento e testo finale `[non verificato da fonti pubbliche]` | [D16] |

#### 2.1.3 Precedente UE: Cegedim Santé (Francia)

| Voce | Fatto | Fonte |
|---|---|---|
| Decisione | CNIL, 5/9/2024: sanzione di **800.000 €** a Cegedim Santé | [D12] |
| Oggetto | "Osservatorio" costruito con i dati del software gestionale di un panel di circa **2.000 medici volontari** | [D12] |
| Qualificazione | I dati **non** sono stati ritenuti anonimi ma pseudonimi: identificativo unico, profondità dei dati, possibilità di combinarli con altri dati detenuti dalla società | [D12] |
| Violazioni | Trattamento di dati sanitari senza autorizzazione o dichiarazione di conformità (formalità francesi). Art. 5(1)(a) GDPR | [D12] |
| Posizione della società | Contesta la qualificazione e sostiene che i dati fossero anonimi | [D12] |
| Contenzioso | Conseil d'État, decisione 13/2/2026 n. 498628 sui ricorsi. Esito `[non verificato da fonti pubbliche]` | [D12] |

#### 2.1.4 EHDS — Regolamento (UE) 2025/327

| Tema | Fatto | Fonte |
|---|---|---|
| Pubblicazione / entrata in vigore | GUUE 5/3/2025. In vigore dal **26/3/2025** (pagina della Commissione) | [D15] |
| Applicazione generale | "This Regulation shall apply from **26 March 2027**" (art. 105) | [D15] |
| Capo IV (uso secondario) | Si applica dal **26/3/2029**. Eccezioni: alcune disposizioni dal 26/3/2027. Art. 51(1)(b), (f), (g), (m), (p) dal **26/3/2031**. Art. 75(5) dal 26/3/2035 | [D15] (art. 105) |
| Timeline della Commissione | 2029: uso secondario per la maggior parte delle categorie (es. dati EHR). 2031: categorie restanti (es. genomica). 2035: paesi terzi in HealthData@EU | [D15] |
| Categorie minime (art. 51(1)) | Tra le altre: (a) dati EHR; (b) determinanti di salute; (e) dati amministrativi sanitari, incluse dispensazioni e richieste di rimborso; (h) dati generati da dispositivi medici; (i) dati da app di benessere; (j) status, specializzazione e struttura dei professionisti sanitari; (p) dati di coorti, questionari e survey | [D15] |
| Titolari dei dati esclusi (art. 50(1)) | Esclusi dagli obblighi del Capo IV: (a) persone fisiche, inclusi i singoli ricercatori; (b) **microimprese** (Racc. 2003/361/CE). Art. 50(2): gli Stati membri possono estendere gli obblighi a questi soggetti per legge nazionale | [D15] |
| Finalità consentite (art. 53(1)) | (a) interesse pubblico in sanità pubblica o del lavoro; (b) politiche e regolazione; (c) statistiche; (d) istruzione; (e) **ricerca scientifica** in ambito sanitario, che include sviluppo e innovazione di prodotti o servizi e training/test di algoritmi (anche AI, dispositivi medici); (f) miglioramento dell'assistenza. Le finalità (a)–(c) sono riservate a enti pubblici (art. 53(2)) | [D15] |
| Finalità vietate (art. 54) | (a) decisioni pregiudizievoli per persone o gruppi; (b) decisioni su offerte di lavoro, condizioni meno favorevoli per beni o servizi (incl. **esclusione da assicurazione o credito, modifica dei premi**); (c) **"advertising or marketing activities"**; (d) sviluppo di prodotti dannosi (droghe, alcol, tabacco, armi, prodotti che creano dipendenza); (e) attività in contrasto con norme etiche nazionali | [D15] |
| Percorso di accesso | Trattamento solo in base a permesso (art. 68), richiesta approvata (art. 69) o approvazione ex art. 67(3), rilasciati dagli **Health Data Access Bodies (HDAB)** | [D15] |
| Opt-out (art. 71) | Le persone possono opporsi "at any time, and without providing any reason" all'uso secondario. Effetto solo sui permessi o richieste approvati successivamente | [D15] |
| Compensi ai titolari dei dati | `[non verificato da fonti pubbliche]` (articoli sulle tariffe non letti in questa sessione) | — |
| Uso secondario commerciale fuori dal circuito HDAB | Secondo un estratto di ricerca (attribuzione non verificata tra TEHDAS e Sidley), l'art. 53 è esaustivo per l'accesso tramite EHDS. Rapporto con trattamenti di dati anonimi al di fuori dell'EHDS `[non verificato da fonti pubbliche]` | [D15], [D19] |

### 2.2 Stati Uniti — HIPAA Privacy Rule (45 CFR Parte 164)

Nota: le pagine eCFR/Cornell riportano un banner che rimanda a un **emendamento pubblicato a 91 FR, 19/11/2026**. Si tratta del final rule HHS "HIPAA Privacy Rule: Changes to Support Coordinated Care and Individual Engagement and Reduce Regulatory Burdens" (RIN 0945-AA00): efficacia a 60 giorni dalla pubblicazione, compliance a 240 giorni. Il contenuto dell'emendamento **non è stato letto** e il suo impatto sulle sezioni sotto è `[non verificato da fonti pubbliche]` [H9].

#### 2.2.1 Vendita di PHI

| Tema | Fatto (citazione) | Fonte |
|---|---|---|
| Divieto | "a covered entity or business associate may not sell protected health information", salvo autorizzazione ex §164.508(a)(4) — §164.502(a)(5)(ii)(A) | [H1] |
| Definizione di vendita | Si ha vendita quando il soggetto "directly or indirectly receives remuneration from or on behalf of the recipient ... in exchange for the protected health information" — (B)(1) | [H1] |
| Eccezioni — (B)(2) | (i) sanità pubblica; (ii) ricerca con solo un "reasonable cost-based fee"; (iii) trattamento e pagamento; (iv) vendita, fusione o cessione della covered entity; (v) "to or by a business associate for activities that the business associate undertakes on behalf of a covered entity"; (vi) all'interessato; (vii) obbligo di legge; (viii) altri usi consentiti | [H1] |
| Autorizzazione | "must obtain an authorization for any disclosure ... which is a sale" e l'autorizzazione "must state that the disclosure will result in remuneration" — §164.508(a)(4) | [H3] |

#### 2.2.2 De-identificazione

| Tema | Fatto | Fonte |
|---|---|---|
| Standard | Informazione che "does not identify an individual and with respect to which there is no reasonable basis to believe" che possa identificarlo — §164.514(a) | [H2] |
| Effetto | "The requirements of this subpart do not apply to information that has been de-identified" — §164.502(d)(2) | [H1] |
| Chi può de-identificare | La covered entity può usare PHI per creare informazioni de-identificate o comunicarle a un BA "for such purpose" — §164.502(d)(1) | [H1] |
| **Expert Determination** — §164.514(b)(1) | Un esperto determina e documenta che "the risk is very small" che l'informazione sia usata, da sola o con altre ragionevolmente disponibili, per identificare l'individuo. Soglia numerica nel testo normativo: assente | [H2] |
| **Safe Harbor** — §164.514(b)(2) | Rimozione dei 18 identificatori: nomi; suddivisioni geografiche inferiori allo Stato; date (eccetto l'anno) ed età > 89; telefono; fax; email; SSN; numero di cartella; numero di beneficiario del piano sanitario; numeri di conto; numeri di certificati o licenze; identificativi di veicoli; **identificativi e numeri di serie di dispositivi**; URL; IP; biometria; **foto del volto intero e immagini comparabili**; ogni altro numero o codice univoco. Più la condizione: nessuna "actual knowledge" di possibile re-identificazione | [H2] |
| Regola ZIP | Le prime 3 cifre sono ammesse solo se l'area contiene "more than 20,000 people", altrimenti si usa "000" | [H2] |
| Codice di re-identificazione | Ammesso se "not derived from or related to information about the individual" e se il meccanismo non viene divulgato — §164.514(c) | [H2] |
| Limited Data Set | PHI senza identificatori diretti (le date possono restare). Usabile solo per ricerca, sanità pubblica e operazioni sanitarie, con **Data Use Agreement** che vieta di re-identificare o contattare gli interessati — §164.514(e) | [H2] |
| Dati de-identificati vendibili? | Il Privacy Rule non si applica alle informazioni de-identificate (§164.502(d)(2)). Per HHS la loro comunicazione non è limitata dal Rule [H6], [H8]. Secondo l'analisi Petrie-Flom (Harvard), il modello di vendita di dati de-identificati di Practice Fusion era "fully legal under HIPAA" [M2] | [H1], [H6], [H8], [M2] |

#### 2.2.3 Business Associate Agreement (BAA)

| Tema | Fatto | Fonte |
|---|---|---|
| Limite del BAA | Il contratto "may not authorize the business associate to use or further disclose the information in a manner that would violate" il Rule se fatto dalla covered entity — §164.504(e)(2)(i) | [H4] |
| Eccezioni | (A) gestione e amministrazione del BA; (B) "data aggregation services relating to the health care operations of the covered entity" | [H4] |
| Data aggregation | Combinazione della PHI di più covered entity da parte del BA "to permit data analyses that relate to the health care operations of the respective covered entities" — §164.501 | [H4] |
| De-identificazione da parte del BA | FAQ HHS: "The process of de-identifying PHI constitutes a use of PHI. Thus, a HIO may only de-identify PHI it has on behalf of a covered entity to the extent that the business associate agreement authorizes" (estratto di ricerca; pagina HHS non leggibile, HTTP 403) | [H6] |
| Cloud provider con soli dati de-identificati | Secondo la FAQ HHS, non è business associate (estratto di ricerca) | [H8] |

#### 2.2.4 Leggi statali (oltre HIPAA)

| Norma | Fatto | Fonte |
|---|---|---|
| Washington — *My Health My Data Act* (RCW 19.373, firmato il 27/4/2023) | Vendita di "consumer health data" vietata senza "valid authorization" firmata. Copia conservata 6 anni da venditore e acquirente. In vigore dal 31/3/2024 (piccole imprese dal 30/6/2024). Esclude i dati de-identificati se il soggetto adotta misure ragionevoli e si impegna pubblicamente a non re-identificarli | [H10] |
| California — Civ. Code §1798.148 (AB 713, 2020) | I contratti di vendita o licenza di "deidentified patient information" devono dichiarare che i dati sono de-identificati e vietare la re-identificazione. Ulteriore divulgazione solo a terzi vincolati da restrizioni uguali o più severe. Obbligo di indicare nella privacy policy se si vendono questi dati e con quale metodo (Safe Harbor o Expert Determination). Si applica ai contratti dal 1/1/2021 | [H11] |
| Soglie di cella (prassi federale CMS) | La CMS Cell Suppression Policy vieta di mostrare celle con valori **da 1 a 10** negli output da dati CMS | [H13] |

---

## 3. Mercato reale dei dati odontoiatrici

### 3.1 Compratori per categoria (solo fatti documentati)

| Categoria | Soggetti | Cosa risulta documentato | Acquisto di dati da gestionali di terzi | Fonte |
|---|---|---|---|---|
| **FMCG Oral Care** | Haleon (Sensodyne) | Claim "#1 Dentist Recommended Brand" basato su **survey tra dentisti** (es. Ipsos, Filippine, 13/6–25/7/2022; "Dentist Survey, Ireland, 2025"). NAD (USA, 2019) ha ritenuto supportato il claim | `[non verificato da fonti pubbliche]` | [M13] |
| | Colgate-Palmolive | ASA (UK, gennaio 2007): il claim "80% of dentists recommend Colgate" giudicato fuorviante. La survey permetteva di indicare più marche e un concorrente era raccomandato quasi altrettanto spesso | `[non verificato da fonti pubbliche]` | [M14] |
| | Unilever/Mentadent, P&G/Oral-B, L'Oréal | Nessun documento pubblico trovato su acquisti di dati da studi o gestionali odontoiatrici | `[non verificato da fonti pubbliche]` | — |
| **Panel e piattaforme per FMCG** | IQVIA | "Dental In Touch" (Belgio): piattaforma digitale per dentisti e igienisti con servizi dei partner, incluso l'ordine di campioni | Dataset di prescrizioni odontoiatriche venduto a FMCG `[non verificato da fonti pubbliche]` | [M12] |
| **Dental MedTech** | Align Technology | Ecosistema proprietario: 22 milioni di pazienti Invisalign (28/10/2025). Oltre 66,4 milioni di scansioni ortodontiche iTero e oltre 14 milioni di scansioni restaurative (pagina non datata) | Acquisto da PMS di terzi `[non verificato da fonti pubbliche]` | [M15] |
| | Straumann, Dentsply Sirona (DS Core), Envista | — | `[non verificato da fonti pubbliche]` | — |
| **Distributori / PMS** | Henry Schein One (JV Henry Schein + Internet Brands; Dentrix) | Pubblica il benchmark annuale "Catalyst Index" (5ª edizione nel 2026; edizioni DSO e studi privati). Un precedente Benchmark Study copriva oltre 2.500 studi. Ha acquisito l'80% di Jarvis Analytics (25/5/2021) | Vendita di dati a terzi `[non verificato da fonti pubbliche]` | [M5] |
| **Data broker / analytics** | IQVIA, Komodo Health, HealthVerity, Truveta | Komodo: "Healthcare Map", oltre 330 milioni di pazienti de-identificati (USA e Canada), disponibile anche su Snowflake Marketplace. HealthVerity: oltre 340 milioni di pazienti de-identificati (330M+ su un'altra pagina). Truveta: EHR di oltre 120 milioni di pazienti da circa 30 sistemi sanitari, più claims di oltre 200 milioni di pazienti | Copertura specifica di dati odontoiatrici `[non verificato da fonti pubbliche]` | [M8], [M9], [M10] |
| **Assicurazioni / claims** | FAIR Health (non profit, USA) | Licenze di "FH Dental Benchmarks" (per codice CDT e geozip) a piani sanitari. Dataset de-identificati e aggregati per ricerca accademica, policy e commerciale. Repository di oltre 54 miliardi di claim record medici e dentali | Fonte dei dati: claims dei pagatori, non gestionali | [M7] |
| | Assicurazioni/fondi sanitari italiani | — | `[non verificato da fonti pubbliche]` | — |

### 3.2 Precedenti di monetizzazione in gestionali clinici e piattaforme

| Piattaforma | Modello documentato | Esiti / fatti rilevanti | Fonte |
|---|---|---|---|
| **Practice Fusion** (EHR ambulatoriale USA) | EHR gratuito finanziato con **pubblicità** di farmaci nell'interfaccia del medico e **vendita di dati de-identificati** a pharma, ricerca e piani sanitari. In seguito è passato a un canone mensile | DOJ, 27/1/2020: **145 milioni $** totali per kickback da un'azienda di oppioidi (circa 1 milione $ per un alert di *clinical decision support*) e altri 13 accordi CDS con pharma. Primo caso penale DOJ contro un vendor EHR. Acquisita da Allscripts nel 2018 | [M1], [M2] |
| **Flatiron Health** (EHR oncologico OncoEMR + RWE) | Software EHR oncologico e curatela di real-world evidence oncologica | Roche: acquisizione annunciata il 15/2/2018 per **1,9 miliardi $** (Roche deteneva già il 12,6%), completata il 6/4/2018. Flatiron è rimasta entità legale separata | [M3] |
| **Sikka (sikka.ai)** (API su PMS dentali USA) | "Sikka Insights": prodotti di dati per dentale, veterinario e optometria, incluse applicazioni per assicurazioni vita e benchmarking clinico. Report di mercato pubblici | Base dichiarata: 40K+ installazioni e 168M+ pazienti (Industry Trends), 47K+ studi (altra pagina). Report 2025 basato su un panel stabile di circa **17.000 studi**. Analisi cosmetica su **11.000 studi** "opt-in consent-based". Connessione dichiarata con oltre 400 PMS | [M4] |
| **Henry Schein One** | Benchmarking per gli studi clienti (Catalyst Index) | Vedi 3.1 | [M5] |
| **Dental Intelligence** (analytics dentale, Utah) | Analytics per studi. Acquisizioni: LocalMed (2019, prenotazioni online) e Modento (12/3/2021, comunicazione col paziente) | Vendita di dati a terzi `[non verificato da fonti pubbliche]`. Acquisizione da parte di Henry Schein One: **nessuna evidenza trovata** | [M6] |
| **Cegedim Santé** (gestionali per medici, Francia) | Osservatorio dati da un panel di circa 2.000 medici utenti del software | Sanzione CNIL di 800.000 € (dati pseudonimi trattati come anonimi). Vedi 2.1.3 | [D12] |
| **Health Search / IQVIA LPD** (Italia, medicina generale) | Database da cartelle informatizzate di MMG della rete Health Search (SIMG). Titolari dei dati IQVIA Solutions Italy e SIMG (catalogo EMA) | Circa 1.000 MMG (EMA). Circa 800 MMG validati al 31/12/2019 (SIMG). Numero di pazienti `[non verificato da fonti pubbliche]` | [M11] |
| **Agora Labs** (Step 1) | Nodo on-premise, dati anonimizzati per RWE. Commissione trattenuta da Agora | 50 strutture (stampa). Stima P101 del mercato RWE: da 5,4 mld $ (2025) a 10,8 mld $ (2030) | `01-pivano-agora.md` §2 |

### 3.3 Soglie di campione e ordini di grandezza

| Voce | Dato documentato | Fonte |
|---|---|---|
| Panel per report di mercato dentale USA | Circa 17.000 studi (Sikka 2025). 11.000 studi per l'analisi cosmetica | [M4] |
| Benchmark per studi clienti | Oltre 2.500 studi (Henry Schein One, Benchmark Study) | [M5] |
| Panel di gestionale medico (Francia) | Circa 2.000 medici (Cegedim) | [D12] |
| Panel MMG in Italia | Circa 800–1.000 MMG (Health Search) | [M11] |
| Reti RWE ospedaliere | 50 strutture (Agora). Circa 30 sistemi sanitari (Truveta) | Step 1 [A4]; [M10] |
| Soglia minima di cella (CMS) | Nessuna cella con valori da 1 a 10 | [H13] |
| Soglia geografica HIPAA Safe Harbor | Area ZIP a 3 cifre con più di 20.000 abitanti | [H2] |
| Soglia di k-anonymity in WP29 / EDPB | Nessuna soglia numerica | [D8], [D9] |
| Numero minimo di studi per la rilevanza statistica o commerciale di un dataset dentale | `[non verificato da fonti pubbliche]` | — |
| Prezzi di mercato dei dati dentali (per studio, paziente o report) | `[non verificato da fonti pubbliche]` | — |
| Ricavi dei data-business dei PMS dentali | `[non verificato da fonti pubbliche]` | — |

---

## 4. Scostamenti rispetto all'architettura attuale di Toof (`01–07`)

Tabella descrittiva: affianca il perimetro attuale documentato in `research/01-vincoli-legali/SINTESI.md` e `research/02-gdpr-sicurezza/SINTESI.md` agli elementi che le fonti di questo Step associano a una pipeline di dati anonimi o aggregati in Italia/UE. La tabella non esprime valutazioni di opportunità.

| Area | Perimetro attuale (01–07) | Cosa si aggiunge o cambia con una pipeline di dati anonimi/aggregati (elementi tratti dalle fonti) |
|---|---|---|
| **Legale & Contratti** (ToS/DPA, ruoli GDPR, informative, rev-share/benchmark) | Studio = Titolare, Toof = Responsabile art. 28 (P-01). DPA con **divieto di training**. Base art. 9(2)(h) per la cartella. Consensi granulari in `den_consensi` (P-12). `den_ass_*` solo amministrativi, zero scoring assicurativo (R-12). DPIA-template (P-18). DPO prima di M2 (P-19) | (a) L'anonimizzazione è un trattamento che richiede base art. 6 ed eccezione art. 9(2) [D9 par. 38; D8]. (b) Un responsabile che determina le finalità diventa titolare per quel trattamento (art. 28(10)) [D1]. Chi tratta per conto del titolare resta responsabile [D9 par. 15]. (c) Obbligo di dichiarare nelle informative il trattamento finalizzato all'anonimizzazione e divieto di definire "anonimi" dati ancora identificabili [D9 par. 40]. (d) Le clausole DPA attuali (divieto di training/uso) toccano la stessa materia. (e) Ricerca: art. 110 / 110-bis Codice e provv. Garante 298/2024 [D13]. (f) EHDS art. 54: divieto di "advertising or marketing" e di decisioni assicurative su premi o esclusioni per i dati ottenuti via HDAB, dal 26/3/2029 [D15]. (g) Clausole di rev-share o benchmark: nessun modello contrattuale pubblico trovato `[non verificato da fonti pubbliche]` |
| **Architettura & Pipeline dati** (separazione tenant, anonimizzazione irreversibile, k-anonymity/aggregazione, audit) | Multi-tenancy forte con `studio_id` + RLS (P-04). Residenza 100% UE (P-02). Audit log WORM ≥ 24 mesi (P-08). Pseudonimizzazione pre-LLM (P-20). `eval_draft.py` solo su dati sintetici o anonimizzati (P-15). Retention 10 anni (P-14) | (a) Valutazione sui tre criteri: nessun isolamento di record, nessun collegamento, nessuna inferenza [D9]. (b) Documentazione del processo e dei test di anonimizzazione, conservata [D9 par. 41]. (c) Rivalutazione periodica e dopo incidenti di sicurezza [D9 nota 3, par. 42]. (d) Il dataset misto è trattato come dato personale se le parti non sono separate [D9 par. 36]. (e) Inferenza possibile anche da aggregati [D9 es. 19]. Limiti della k-anonymity contro l'inferenza [D8]. (f) Precedente Cegedim: identificativo unico + profondità dei dati + combinabilità con altri dati = pseudonimi, non anonimi [D12]. (g) Riferimenti numerici esistenti solo in ambito USA: celle < 11 soppresse (CMS) e ZIP con più di 20.000 abitanti (HIPAA) [H13, H2]. Nessuna soglia numerica UE [D8, D9] |
| **Prodotto & Workflow dello studio** (cosa vede o firma il dentista o il paziente) | Informativa IA preventiva al paziente (R-08). Consensi separati per Scribe, WhatsApp e recall (P-12). HITL e versioning (R-04, R-05). Export Data Act (P-17) | (a) Informativa al paziente sul trattamento di anonimizzazione [D9 par. 40]. (b) Strumento di consenso dedicato `[non verificato da fonti pubbliche]` come requisito per questo specifico caso. Per l'estetica: consenso specifico ed esplicito richiesto dal Garante per la diffusione di immagini [D6, D7]. (c) Precedenti di prodotto: benchmark restituiti agli studi (Henry Schein One, Sikka) [M4, M5]. Panel su base opt-in "consent-based" (Sikka, 11.000 studi) [M4]. (d) Opt-out dall'uso secondario EHDS (art. 71) valido per i dati che passano dagli HDAB [D15]. (e) Visibilità per lo studio dei dati condivisi (rif. Agora: il centro clinico decide cosa condividere, con chi e per quanto tempo — Step 1 §2.4) |
| **Go-to-Market / Scala** (dipendenza dal numero di studi attivi) | Tappe di crescita M1/M2 (≥ 50 studi per DPO e pentest). Costi ricorrenti per 10, 50, 200 e 1.000 studi (SINTESI 02 §Numeri) | (a) Ordini di grandezza documentati per prodotti di dati dentali o ambulatoriali: 2.000 medici (Cegedim), 800–1.000 MMG (Health Search), 2.500 studi (HS One), 11.000–17.000 studi (Sikka) [D12, M11, M5, M4]. (b) Soglia minima di studi per un valore commerciale `[non verificato da fonti pubbliche]`. (c) Prezzi e ricavi di mercato `[non verificato da fonti pubbliche]`. (d) Esenzione EHDS per le microimprese titolari di dati (art. 50(1)(b)), estendibile dagli Stati membri (art. 50(2)) [D15]. (e) Dimensione di mercato RWE citata da P101: da 5,4 a 10,8 mld $ (2025–2030) (Step 1 [A5]) |

---

*Fine Step 2. La mappa competitiva USA (Blocco 3) è rinviata allo Step 3.*
