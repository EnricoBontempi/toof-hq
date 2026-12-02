# Step 3 — Mercato Dental USA (PMS, AI, HIPAA, FDA)

> Ricognizione fattuale. Data di consultazione di tutte le fonti: **2026-12-02**.
> Solo fatti riportati da fonti pubbliche; nessun giudizio, consiglio o verdetto.
> Dove un dato non è stato trovato: `[non verificato da fonti pubbliche]`.
> I codici tra parentesi quadre (es. [PMS3], [AI5], [US2]) rimandano a [`fonti.md`](./fonti.md), sezione "Step 3".
>
> **Note di metodo.**
> - Le cifre su clienti, utenti e prestazioni pubblicate dai fornitori sono **dichiarazioni dei fornitori stessi** (siti o comunicati), non dati verificati da terzi.
> - I round di finanziamento sono ripresi da comunicati e stampa di settore. I totali cumulati provengono da aggregatori (CB Insights) e **divergono tra fonti**: sono riportati come tali.
> - I siti fda.gov (HTTP 401) e hhs.gov (HTTP 403) non hanno restituito contenuto da questo ambiente. Le norme federali sono citate dal testo del U.S. Code e del 45 CFR pubblicato da Cornell LII. La guidance FDA sul CDS è citata tramite fonti secondarie (studi legali), segnalate come tali.
> - Eaglesoft (HTTP 503) e tab32 (risposta vuota) non hanno restituito contenuto dai rispettivi siti.

---

## 1. Mappa competitiva del mercato Dental USA (fine 2026)

### 1.1 PMS (Practice Management Software)

**Quote di mercato.** Nessuna fonte pubblica consultata riporta quote percentuali di mercato dei PMS dentali USA per fornitore: `[non verificato da fonti pubbliche]`. Le uniche grandezze disponibili sono i numeri di studi o utenti dichiarati dai fornitori (tabella sotto), che misurano grandezze diverse (studi, sedi, utenti) e non sono confrontabili tra loro.

| PMS | Proprietà | Modello | Base dichiarata | Target dichiarato | Prezzo pubblico | API / integrazioni | Fonte |
|---|---|---|---|---|---|---|---|
| **Dentrix** (+ Dentrix Ascend, cloud) | Henry Schein One (JV Henry Schein + Internet Brands, Step 2 [M5]) | Dentrix: on-premise; Ascend: cloud ("on premises control or cloud flexibility") | "35,000+" studi (dentrix.com). Henry Schein One nel suo complesso: "more than 48,000 practices in the U.S." e "90 percent of the top 50" DSO (comunicato, estratto di ricerca) | "practices of every size", "single or multi-location". Ascend presentato nel 2026 per "DSOs and Growth Focused Practices" | `[non verificato da fonti pubbliche]` | "Dentrix API Exchange": "A community of software vendors…". API di lettura Dentrix indicata da un aggregatore a 47 $/sede/mese con 30.000 chiamate incluse (fonte secondaria) | [PMS1], [PMS2], [PMS3] |
| **Eaglesoft** | Patterson Dental | On-premise | G2: "nearly 30,000 users" (fonte secondaria). Sito non raggiungibile (HTTP 503) | `[non verificato da fonti pubbliche]` | `[non verificato da fonti pubbliche]` | `[non verificato da fonti pubbliche]` | [PMS4] |
| **Open Dental** | Open Dental Software (indipendente) | Self-hosted ("Customer hosts the program locally…"); Open Dental Cloud a parte | `[non verificato da fonti pubbliche]` | Studi indipendenti e gruppi (sconti 4–9 sedi; 10+ sedi su richiesta) | **USA: 199 $/mese/sede** per 12 mesi, poi **149 $/mese/sede**; fino a 3 provider, +20 $/provider. Add-on: eServices 165 $, ODMobile 35 $, AI Image Analysis 149 $/mese/sede | **API pubblica a pagamento per sede, a carico dello sviluppatore**: Read All gratis (1 richiesta/5 s); 15 $, 30 $, 35 $/mese/sede per livelli di scrittura. Prezzi invariati da settembre 2020 | [PMS5], [PMS6] |
| **Curve Dental** (Curve Hero) | Curve Dental | Cloud dal 2004 ("runs entirely in the cloud through your browser") | "100,000+" utenti attivi USA e Canada; "6,000+" sedi | Studi indipendenti, multi-sede, start-up | "Pricing depends on practice size…"; Software Advice indica 399 $/mese (fonte secondaria, in conflitto con "custom") | Pagina "Integration Partners"; partnership con Bola AI | [PMS7], [AI9] |
| **Denticon** (+ Cloud 9 orto) | Planet DDS | Cloud-native | Sito: nessun numero. Sito di comparazione affiliato: "13,000+ practices" (fonte secondaria) | "The dental enterprise platform for multi-location groups"; "Trusted by leading DSOs" | Pagina prezzi: solo demo. Fonti secondarie: da 280–300 $/mese | "open APIs" con partner verificati | [PMS8] |
| **CareStack** | CareStack (Good Methods Global) | Cloud | "3000+ Dental Practices" | "DSOs, Multi-Location Groups and Single Offices" (DSO elencate per prime) | Pagina "Pricing" senza cifre | "integrates with all major healthcare applications" | [PMS9] |
| **Archy** | Archy | Cloud ("Replace 5+ products…") | "35,000+" utenti attivi; "5.2 MILLION+" pazienti | Start-up, gruppi, DSO/multi-sede | Pagina /pricing non letta | Moduli AI integrati: Archy Scribe (nota clinica), Archy Revenue (claims), Archy Intelligence; "Archy Verify" e "Archy Connect" "Coming soon" | [PMS10] |
| **tab32** | tab32 | Cloud su Google Cloud ("largest dental client" di Google Cloud, blog 2023) | `[non verificato da fonti pubbliche]` (sito non leggibile) | `[non verificato da fonti pubbliche]` | `[non verificato da fonti pubbliche]` | Dichiara HIPAA e SOC 2 (estratto di ricerca) | [PMS11] |

**Finanziamenti PMS cloud (round documentati).**

| PMS | Round documentati | Totale (aggregatori, divergenti) | Fonte |
|---|---|---|---|
| CareStack | 16 M$ (2018, Accel, F-Prime, Eight Roads); 28 M$ (2019, Steadview, Delta Dental of California); 22,5 M$ (2021); investimento di minoranza Straumann (lug. 2022, CB Insights) | 66,5 M$ (ZoomInfo) / 74,05 M$ (CB Insights) | [PMS12] |
| Archy | 10 M$ (2022, Axios); Serie A 15 M$ (2024, Entrée Capital); Serie B 20 M$ (30/10/2025, TCV, con Bessemer, CRV, Entrée e 25 dentisti); Serie C 50 M$ (sito Archy; lead JMI Equity secondo CityBiz; data `[non verificato da fonti pubbliche]`) | 45–47 M$ prima della Serie C (CB Insights / TechStartups) | [PMS10], [PMS13] |
| tab32 | Serie B, importo non dichiarato, lead Spark Growth Ventures | `[non verificato da fonti pubbliche]` | [PMS11] |
| Dentrix, Eaglesoft, Open Dental, Curve, Planet DDS | Non applicabile (gruppi quotati o società private senza round pubblici consultati) / `[non verificato da fonti pubbliche]` | — | — |

### 1.2 Player Dental AI, AI Scribe e Front-Office

| Player | Categoria | Cosa fa (da fonte) | FDA | Funding documentato | Trazione dichiarata | Prezzo pubblico | Integrazioni PMS | Fonte |
|---|---|---|---|---|---|---|---|---|
| **Overjet** | Diagnostica RX + voce + verifica assicurativa | "FDA-cleared vision AI x-ray analysis that detects and outlines disease and anatomy"; Voice; "Ivy verifies insurance before patients arrive" | 510(k) maggio 2021 (Dental Assist); estensione giugno 2023 (contorno carie, ≥ 12 anni); CBCT Assist dic. 2025 (estratto di ricerca) | Serie A 27 M$ (2021); Serie B 42,5 M$ (2021); Serie C 53,2 M$ (5/3/2024, lead March Capital, partecipa anche l'**ADA**), valutazione 550 M$; Serie C-II 24,56 M$ (24/12/2025, CB Insights) | "THOUSANDS OF DENTAL PROS"; loghi DSO (Dental Care Alliance, Jefferson Dental, Aligned Dental Partners…). Si definisce piattaforma "for Providers & Payers" | `[non verificato da fonti pubbliche]` ("Book a demo", "Try for free") | `[non verificato da fonti pubbliche]` | [AI1], [AI2] |
| **Pearl** | Diagnostica RX 2D/3D + practice intelligence + RCM + voce | Second Opinion, Second Opinion 3D, Practice Intelligence, RCM, Calibrate, Voice | **Primo** 510(k) per AI su RX dentali (marzo 2022). K242522 "Second Opinion CC": decisione **16/1/2025**, Classe II, **21 CFR 892.2070 "Medical Image Analyzer"**, product code **MYN**. 3D (2025) e panoramiche (dic. 2025) | Serie B 58 M$ (24/7/2024, lead Left Lane Capital); totale 69,25 M$ (CB Insights); valutazione 400 M$ (Bloomberg, riportato) | "More than 29,000 practices" (parte riassunta della pagina, non verbatim) | `[non verificato da fonti pubbliche]` | Loghi tra cui Dentrix Ascend, Eaglesoft, Open Dental, Denticon (non verbatim) | [AI3], [AI4], [US7] |
| **VideaHealth (Videa)** | Diagnostica RX + voce + RCM/verifica | Clinical Assist, Voice Notes, Voice Perio, Insights, Ambient Coaching, Clean Claims, AutoVerify | 510(k) maggio 2022 (Caries Assist); gennaio 2024 Videa Dental Assist (> 30 algoritmi, inclusa prima clearance pediatrica) | Serie A 20 M$ (2022, Spark Capital); Serie B 40 M$ (28/1/2025); totale 66,42 M$ (CB Insights) | "Trusted by 90,000+ clinicians"; loghi Heartland Dental, Aspen Dental, Sage Dental, dentalcorp | `[non verificato da fonti pubbliche]` | `[non verificato da fonti pubbliche]` | [AI5], [AI6] |
| **Denti.AI** | Diagnostica/charting RX + voice perio + AI Scribe | Scribe, Voice Perio, Detect, Auto-Chart | Auto-Chart: 510(k) (numerazione denti presenti/mancanti su RX 2D), "first" auto-charting. Voice Perio: nessuna clearance trovata | Pre-Serie A, importo `[non verificato da fonti pubbliche]` | "10,000+ dental professionals" USA e Canada; Voice Perio > 1 milione di chart (comunicato) | **OneStop Clinical 333 $/mese** (fatturato 3.990 $/anno; 399 $ mensile); **OneStop Clinical+ 499 $/mese** (5.990 $/anno); utenti illimitati, 1 sede | Dentrix, Dentrix Ascend, Denticon, CareStack, Open Dental, Eaglesoft, ClearDent, AbelDent, Curve, Oryx | [AI7], [AI8] |
| **Bola AI** | Voice charting + AI Scribe | AI Scribe, Voice Perio, Voice Restorative | Nessuna trovata | `[non verificato da fonti pubbliche]` (Irvine CA, fondata 2017, 34 dipendenti secondo Caplight) | "over 10,000 dentists and hygienists"; FAQ: "more than 3,000 dental practices". Contatori in conflitto (7 M vs 9 M esami) | "Custom pricing only" | Dentrix, Dentrix Ascend, Eaglesoft, Open Dental, Curve, Fuse. Partnership con Open Dental (integrazione nativa), Curve e Pearl | [AI9], [AI10] |
| **DeepCura** | AI Scribe + receptionist + billing (medicale generalista) | Piattaforma per ambulatori medici | Nessuna trovata | `[non verificato da fonti pubbliche]` | `[non verificato da fonti pubbliche]` | 129 $/mese (autodichiarato) | Il suo articolo afferma che DeepCura "does not currently integrate with dental practice management systems (Dentrix, Eaglesoft, Open Dental)" | [AI11] |
| **Arini** | AI receptionist (front-office vocale) | "The leading AI receptionist for dentists": chiamate in entrata, riattivazione, prenotazioni online | Non applicabile | Seed circa 0,5 M$ (feb. 2024; Y Combinator, Sanabil, altri). Totali alternativi fino a circa 0,63 M$ (aggregatori) | Casi cliente sul sito (es. "1600+" chiamate/mese per uno studio). Parte delle metriche del sito ha didascalie "Placeholder" | `[non verificato da fonti pubbliche]` | "integrates with your existing systems"; PMS specifici `[non verificato da fonti pubbliche]` | [AI12] |
| **Dental Intelligence** | Analytics + engagement + RCM + voce | "All-in-One Practice Performance Platform": analytics, pagamenti/RCM, scheduling, verifica assicurativa e claims | Non applicabile | Serie A 34 M$ (17/9/2019, lead K1) | "more than 10,000 practices" | `[non verificato da fonti pubbliche]` | Open Dental, Eaglesoft, Dentrix, Dentrix Ascend, Denticon, Fuse | [AI13] |
| **Sikka (sikka.ai)** | Middleware/API su PMS + dati + "Self-Driving Practice" (AI) | ONE API Platform; Galaxy (dati de-identificati in licenza, Step 2 [M4]) | Non applicabile | `[non verificato da fonti pubbliche]`; "profitable for three consecutive years" (sito) | "47,000+" studi connessi; "400+" PMS; "192M+" pazienti | **API (solo nuovi clienti): Silver 35 $, Gold 45 $, Platinum 175 $, Payments 125 $/mese/sede**, più "standard $350 per month license fee". Write-back a parte | 400+ PMS (dentale, veterinario, optometria…) | [AI14] |
| **Freed** | AI Scribe e front desk medicale | Specialità mediche e salute mentale | Non applicabile | `[non verificato da fonti pubbliche]` | "26k+" clinici; "1,300+" cliniche | "Starting at $39 / month" (Scribe); "$149 / month" (Front Desk) | Attività sul dentale: **nessuna menzione** sul sito | [AI15] |
| **Heidi Health** | AI Scribe medicale | Medici, sistemi sanitari, professioni sanitarie | Non applicabile | `[non verificato da fonti pubbliche]` | "175M+ patient interactions" | Piani Free / Clinician / Teams; cifre in USD non visibili nella pagina letta (un articolo terzo indica 150 $/mese annuale) | Attività sul dentale: **nessuna menzione** sul sito | [AI16], [AI11] |

**Fatti trasversali di mercato (solo da fonti).**
- Diversi player nati sulla diagnostica RX (Overjet, Pearl, Videa) dichiarano oggi anche moduli di voce/charting, RCM e verifica assicurativa [AI1], [AI3], [AI5].
- PMS cloud recenti (Archy, Curve) dichiarano funzioni AI integrate nel PMS (Scribe, claims) [PMS10], [PMS7].
- Open Dental offre un add-on "AI Image Analysis" a 149 $/mese/sede [PMS5].
- L'ADA ha partecipato al round Serie C di Overjet (2024) [AI2].

---

## 2. Requisiti tecnici, legali e operativi per operare negli USA (vs Italia/UE)

### 2.1 HIPAA e BAA

| Tema | Fatto | Fonte |
|---|---|---|
| Chi è *covered entity* | "(3) A health care provider who transmits any health information in electronic form in connection with a transaction covered by this subchapter" (45 CFR 160.103). Uno studio dentale che invia claim elettronici rientra nella definizione | [US1] |
| Fornitore SaaS che tratta PHI | È *business associate* (vedi Step 2 §2.2.3, [H4]) | Step 2 [H4] |
| Catena dei sub-fornitori | "A business associate may disclose protected health information to a business associate that is a subcontractor…" se ottiene "satisfactory assurances" per iscritto ai sensi del §164.504(e) — §164.502(e)(1)(ii) e (e)(2) | [US2] |
| Audit | "Implement hardware, software, and/or procedural mechanisms that record and examine activity in information systems that contain or use electronic protected health information" — §164.312(b). Nessuna durata minima di conservazione dei log nel testo dello standard | [US3] |
| Conservazione della documentazione | "Retain the documentation … for **6 years** from the date of its creation or the date when it last was in effect, whichever is later" — §164.316(b)(2)(i). Riguarda la documentazione di policy e procedure richiesta dal §164.316(b)(1) | [US4] |
| Notifica breach agli interessati | "without unreasonable delay and in no case later than **60 calendar days** after discovery" — §164.404(b) | [US5] |
| Notifica a HHS | ≥ 500 persone: contestuale alla notifica agli interessati; < 500: entro 60 giorni dalla fine dell'anno solare — §164.408(b)–(c) | [US5] |
| Notifica BA → covered entity | Stesso limite massimo di 60 giorni dalla scoperta — §164.410(b) | [US5] |
| Confronto con perimetro Toof | DPA con notifica breach ≤ 24 h; audit log WORM ≥ 24 mesi (P-01, P-08, P-16) | `research/02-gdpr-sicurezza/SINTESI.md` |
| Security Rule — proposta di revisione | NPRM pubblicata a gennaio 2025. Agenda regolatoria 2026: azione finale spostata a **luglio 2027**, status "long-term actions". Fino ad allora resta in vigore la Security Rule attuale (fonti secondarie) | [US6] |
| Privacy Rule — emendamento | Banner su 45 CFR 160.103 e 164.502: "amendment published at 91 FR 74962/74963, Nov. 19, 2026" (vedi Step 2 [H9]). Contenuto `[non verificato da fonti pubbliche]` | [US1], [US2] |
| Infrastruttura isolata negli USA | HIPAA non contiene un obbligo di localizzazione geografica dei dati nel testo consultato `[non verificato da fonti pubbliche]` come requisito normativo. Requisiti contrattuali di residenza USA da parte di studi/DSO: `[non verificato da fonti pubbliche]` | — |

**BAA dei fornitori cloud, LLM e STT (pagine ufficiali dei fornitori).**

| Fornitore | Firma il BAA? | Condizioni dichiarate | Servizi AI/STT citati | Fonte |
|---|---|---|---|---|
| AWS | Sì: "standard Business Associate Addendum (BAA)", accettato via AWS Artifact | PHI solo nei servizi "HIPAA-eligible" | Amazon Bedrock, Bedrock AgentCore, Transcribe (incl. HealthScribe) presenti nell'elenco (agg. 16/11/2026) | [US8] |
| Google Cloud | Sì: "Google enters into Business Associate Agreements as necessary under HIPAA" | Disattivare servizi non coperti; nessun servizio pre-GA con PHI; Speech-to-Text: "don't opt in to data logging" | Speech-to-Text e prodotti di AI generativa elencati | [US9] |
| Microsoft | Sì, disponibile "by default" tramite il Data Protection Addendum | Solo servizi in-scope | "Azure and Azure Government"; Azure OpenAI non nominato nella pagina letta | [US10] |
| OpenAI (API) | Sì: "An enterprise agreement is not required to sign a BAA for API services" | Self-serve con "established history of API usage"; non per ChatGPT Business | Elenco servizi API idonei non letto | [US11] |
| Anthropic | Sì: "a BAA covering our HIPAA-ready services" (API first-party, Enterprise) | Firma del Primary Owner e attivazione via sales. Funzioni API coperte o escluse elencate singolarmente. "Covered Models require 30-day data retention and aren't available with zero data retention (ZDR)" salvo autorizzazione | — | [US12] |
| Confronto con perimetro Toof | Fornitori AI ammessi oggi in UE: AWS Bedrock UE, Mistral UE, GPU self-hosted UE. Vietati OpenAI standard US e Anthropic API diretta (P-02/P-03, residenza UE) | — | — | `research/02-gdpr-sicurezza/SINTESI.md` |

**SOC 2 Type II.**

| Tema | Fatto | Fonte |
|---|---|---|
| Natura | Report di attestazione emesso da CPA (suite SOC dell'AICPA). Type 2: valuta il funzionamento dei controlli "across a period, usually three to twelve months"; Type 1: "snapshot" | [CO4], [CO5] |
| Obbligo di legge | SOC 2 non è citato nel testo HIPAA consultato. Obbligatorietà di legge: nessuna fonte trovata | [US2]–[US5] |
| Richiesta di fatto da studi/DSO USA | Percentuale di studi o DSO che lo richiedono in gara: `[non verificato da fonti pubbliche]`. Elemento documentato: tab32 dichiara HIPAA e SOC 2 tra le credenziali (estratto di ricerca) | [PMS11] |
| Avviso AICPA | La pagina AICPA riporta un'indagine su segnalazioni riguardanti un fornitore di servizi di compliance che offre servizi SOC | [CO5] |

### 2.2 FDA: confine tra software non-device e SaMD 510(k)

| Tema | Fatto | Fonte |
|---|---|---|
| Base normativa | 21 U.S.C. 360j(o) (FD&C Act §520(o), introdotto dal 21st Century Cures Act §3060): il termine "device" "shall not include a software function that is intended—" per gli scopi elencati | [US13] |
| Software amministrativo (§520(o)(1)(A)) | Escluso dalla definizione di device: "for administrative support of a health care facility, including the processing and maintenance of financial records". L'elenco include claims o fatturazione, agende, business analytics, gestione dello studio e del magazzino, determinazione dell'eleggibilità ai benefici | [US13] |
| CDS non-device (§520(o)(1)(E)) | Escluso dalla definizione di device **solo se** (a) **non** è destinato ad "acquire, process, or analyze a medical image or a signal…", **e** (i) mostra, analizza o stampa informazioni mediche, **e** (ii) supporta o fornisce raccomandazioni al professionista su prevenzione, diagnosi o trattamento, **e** (iii) consente al professionista di rivedere in modo indipendente la base delle raccomandazioni, così che non debba "rely primarily" su di esse | [US13] |
| Guidance FDA sul CDS | Versione finale di gennaio 2026 (6/1/2026, ripubblicata 29/1/2026 secondo fonti secondarie); town hall FDA l'11/3/2026. Enforcement discretion annunciata per alcune funzioni con un solo output clinicamente appropriato (fonti secondarie: Covington, FDA Law Blog, Cooley). Testo FDA non leggibile (HTTP 401) | [US14] |
| Analisi di immagini RX | Classificata come device. Esempio: Pearl "Second Opinion CC", K242522, Classe II, 21 CFR 892.2070 "Medical Image Analyzer", product code MYN, decisione 16/1/2025. Obblighi indicati nella lettera FDA: registrazione e listing (Part 807), etichettatura (Part 801), segnalazione eventi avversi (Part 803), sistema qualità (Part 820) | [US7] |
| Altri 510(k) dentali documentati | Overjet (2021, 2023, CBCT 2025); VideaHealth (2022, 2024); Denti.AI Auto-Chart (numerazione denti su RX) | [AI1], [AI5], [AI7] |
| AI Scribe / trascrizione / voice charting | Nessuna clearance FDA trovata per Bola, Denti.AI Voice Perio, Scribe di Archy o DeepCura. Inquadramento FDA specifico per gli AI Scribe nella guidance 2026: `[non verificato da fonti pubbliche]` (testo FDA non letto) | [AI7], [AI9], [AI11], [PMS10] |
| Confronto con perimetro Toof (UE) | Extra-MDR: agenda, amministrazione, trascrizione pura. Zona grigia: bozza strutturata Scribe. MDR Classe IIa+: Vision su immagini cliniche. `LLM_VISION_ENABLED=false` (R-03) | `research/01-vincoli-legali/SINTESI.md` |

### 2.3 Struttura del mercato odontoiatrico USA

**Dentisti, studi e DSO.**

| Voce | Dato | Fonte |
|---|---|---|
| Dentisti praticanti | "nearly 200,000 practicing dentists" (analisi HPI, dati 2024). Un'altra analisi HPI: 191.669 dentisti analizzati su 202.401 praticanti (estratto di ricerca) | [MK1], [MK2] |
| Numero di studi | Dato Census (CBP, NAICS 621210) non letto: `[non verificato da fonti pubbliche]`. Database commerciali: 221.624 (NAICS Association) e 224.468 (Dun & Bradstreet) "offices of dentists" | [MK3] |
| Dentisti affiliati a DSO | **16% nel 2024** (16,1% secondo Becker's); 10,4% nel 2019; 8,8% nel 2017. HPI indica che il metodo "likely slightly undercounts". Un dato più recente citato al 17% `[non verificato da fonti pubbliche]` (file XLSX 2025 non letto) | [MK2], [MK4] |
| Dentisti a inizio carriera | "In 2024, more than 1 in 4 dentists up to 10 years out of dental school were affiliated with a DSO" | [MK1] |
| Quota DSO sul fatturato del settore | `[non verificato da fonti pubbliche]` | — |

**Spesa e assicurazioni dentali.**

| Voce | Dato | Fonte |
|---|---|---|
| Spesa dentale nazionale | "**$189 billion in 2024**, representing 3.6% of total health expenditure" (HPI su dati CMS, gennaio 2026) | [MK5] |
| Andamento per pagatore 2023→2024 | Assicurazioni dentali private +2,3%; out-of-pocket +3,3%; programmi pubblici +9% ("largely due to Medicare") | [MK5] |
| Quote per pagatore 2024 | Nella pagina HPI le quote sono solo in un grafico non leggibile. Un documento CMS (estratto di ricerca) indica che "these two payers accounted for 80 percent of dental spending in 2024" senza nominarli nell'estratto. Ripartizione esatta `[non verificato da fonti pubbliche]` | [MK5], [MK6] |
| Percentuale di americani con copertura dentale | `[non verificato da fonti pubbliche]` (pagine NADP lette senza il dato) | [MK7] |
| Confronto Italia | Le fonti di questa cartella e di `01–07` non contengono una ripartizione della spesa dentale italiana per pagatore. Il carattere "prevalentemente out-of-pocket" citato nel perimetro dello Step 3 resta `[non verificato da fonti pubbliche]` in questa sessione | — |

**Standard di transazione e codifica (obbligatori per HIPAA).**

| Elemento | Fatto | Fonte |
|---|---|---|
| Codici di procedura dentale | Code set HIPAA per i servizi dentali: "Code on Dental Procedures and Nomenclature, as maintained and distributed by the American Dental Association" (CDT) — 45 CFR 162.1002 | [US15] |
| Versione CDT | La pagina ADA rimanda a "CDT 2027" (modifiche approvate dal Code Maintenance Committee il 13/3/2026) | [MK8] |
| Licenza CDT per software | Condizioni e costi di licenza per i fornitori di software `[non verificato da fonti pubbliche]` (pagina ADA licensing: HTTP 404) | — |
| Claim dentale | ASC X12 **837 Dental**, 005010X224 (errata A1) — 45 CFR 162.1102. Il testo prevede fasi di transizione al 14/8/2027 e al 14/4/2028 | [US16] |
| Remittance | ASC X12 **835**, 005010X221 — 45 CFR 162.1602 | [US17] |
| Eleggibilità | ASC X12 **270/271**, 005010X279 — 45 CFR 162.1202 | [US18] |
| Clearinghouse — DentalXChange | Servizi: credentialing, eligibility, claims, allegati, claim status, ERA, API (xconnect). "nearly 1,400 dental payers"; "300MM Dental Claims Annually" (dichiarato). Prezzi su preventivo | [MK9] |
| Clearinghouse — Change Healthcare | Attacco ransomware del febbraio 2024 con blocco di fatturazione e claim. Persone coinvolte: circa 190 milioni (gennaio 2025), poi 192,7 milioni sul portale OCR (fonti secondarie). Impatto specifico sul dentale `[non verificato da fonti pubbliche]` | [MK10] |
| Verifica assicurativa / RCM come prodotto | Moduli dichiarati da: Overjet (Ivy), Videa (AutoVerify, Clean Claims), Pearl (RCM), Archy (Revenue), Dental Intelligence (verifica e claims), DentalXChange (Eligibility AI, Reconcile AI) | [AI1], [AI5], [AI3], [PMS10], [AI13], [MK9] |
| Confronto con perimetro Toof (Italia) | Connettori fiscali e sanitari italiani: SDI (fattura elettronica), Sistema TS/STS (spese sanitarie), FEA; moduli `den_ass_*` solo amministrativi (R-12) | `research/07-costi-decisione/SINTESI.md`, `research/01-vincoli-legali/SINTESI.md` |

### 2.4 Costi e tempi documentati di ingresso (ordini di grandezza pubblici)

| Voce | Dato pubblico | Natura della fonte | Fonte |
|---|---|---|---|
| Delaware C-Corp — Stripe Atlas | **500 $** una tantum, incluse le tasse di deposito del Delaware e il primo anno di registered agent (poi 100 $/anno) | Sito del fornitore | [CO1] |
| Delaware C-Corp — Clerky | "Pay Per Use" **427 $**; "Company Lifetime Package" **819 $** (incluse le tasse di deposito accelerato di 203 $ e il registered agent del primo anno, 125 $). Add-on post-costituzione 299 $ | Sito del fornitore | [CO2] |
| Delaware — imposte annuali | Annual report **50 $**; franchise tax minima **175 $** (Authorized Shares) o **400 $** (Assumed Par Value Capital); scadenza **1° marzo**; penale 200 $ | Stato del Delaware | [CO3] |
| SOC 2 — audit | "A SOC 2 audit fee usually runs between **$10,000 and $50,000**" | Fornitore di software di compliance (Vanta) | [CO4] |
| SOC 2 — costo complessivo primo report | "between **$10,000 and $80,000 or more**" (readiness da circa 10.000 $, strumenti circa 10.000 $) | Vanta | [CO4] |
| SOC 2 — tempi | Periodo di osservazione Type 2: "three to twelve months" | Vanta | [CO4] |
| Piattaforme di compliance (Vanta) | Nessun prezzo pubblico ("Get personalized pricing") | Vanta | [CO4] |
| Compliance HIPAA (consulenza, risk analysis) | `[non verificato da fonti pubbliche]` | — | — |
| Assicurazione Tech E&O (SaaS) | Media 1.516 $/anno (limiti 1 M$/1 M$, franchigia 2.500 $), in bundle con cyber | Broker (Insureon) | [CO6] |
| Assicurazione Cyber (piccole imprese) | Media 1.609 $/anno; intervallo 400–8.000+ $/anno | Broker (Insureon) | [CO6] |
| Cyber per start-up sanitarie | 5.000–10.000 $/anno (fonte secondaria) | Fornitore di compliance (Secureframe) | [CO6] |
| API Open Dental | 0 $ (lettura) / 15–35 $/mese/sede (scrittura), pagati dallo sviluppatore | Open Dental | [PMS6] |
| API Sikka | 35–175 $/mese/sede + licenza standard 350 $/mese (nuovi clienti) | Sikka | [AI14] |
| API Dentrix | 47 $/sede/mese con 30.000 chiamate (aggregatore, non verificato sul sito Henry Schein One) | Fonte secondaria | [PMS3] |
| Partnership Dentrix / Eaglesoft | Condizioni del programma partner `[non verificato da fonti pubbliche]` | — | — |
| Clearinghouse dentale | Prezzi su preventivo (DentalXChange) | Fornitore | [MK9] |
| Licenza CDT | `[non verificato da fonti pubbliche]` | — | — |
| 510(k) — costi e tempi | `[non verificato da fonti pubbliche]` in questa sessione (pagine FDA non leggibili) | — | — |
| Confronto con perimetro Toof | Legale/fiscale netto pre-M1 16,9–40,2 k€; RC Prodotto/Tech E&O 1,5–5 k€/anno; ISO 27001 opzionale 12–25 k€ + 3–6 k€/anno; pentest 4–9 k€ | `research/07-costi-decisione/SINTESI.md` |

---

## 3. Tabella degli scostamenti rispetto a Toof (`01–07`)

Tabella descrittiva. Colonna "Perimetro attuale" da `research/01`, `02` e `07` (SINTESI). Le altre colonne elencano elementi che le fonti di questo Step associano a ciascuno scenario. Nessuna valutazione di opportunità.

- **Scenario USA-1:** AI Layer / Scribe / Front-Office sopra PMS USA esistenti (Open Dental, Dentrix, Sikka…).
- **Scenario USA-2:** PMS completo sostitutivo negli USA (con billing assicurativo, CDT, clearinghouse EDI).

### 3.1 Cosa cambia / si aggiunge rispetto al piano attuale `01–07`

| Asse | Perimetro attuale Toof (`01–07`) | Scenario USA-1 — AI Layer sopra PMS USA | Scenario USA-2 — PMS completo sostitutivo USA |
|---|---|---|---|
| **Legale / Compliance** | GDPR art. 9 (Studio Titolare, Toof Responsabile art. 28, P-01). MDR: Extra-MDR con zona grigia per la bozza Scribe (R-01, R-02). AI Act art. 4 e 50; L. 132/2025; D.Lgs. 211/2026; DPO a M2; breach ≤ 24 h | (a) Toof come **business associate** con BAA verso ogni studio/DSO; BAA o "satisfactory assurances" a valle con ogni sub-fornitore che tratta PHI (cloud, LLM, STT) [US2]. (b) Notifiche breach entro 60 giorni; HHS contestuale se ≥ 500 persone [US5]. (c) Documentazione conservata 6 anni [US4]. (d) FDA: una funzione Scribe o di charting vocale che non analizza immagini è esclusa dalla definizione di device solo se rientra in un'esclusione del §520(o)(1), cioè (A) amministrativa o (E) CDS con i suoi criteri. La qualificazione specifica degli AI Scribe resta `[non verificato da fonti pubbliche]` [US13]. Analisi RX = device Classe II (es. 892.2070, MYN) [US7]. (e) Leggi statali sui dati sanitari (Step 2 [H10], [H11]). (f) Requisiti contrattuali di DSO o partner API (es. SOC 2) `[non verificato da fonti pubbliche]` | Tutto quanto in USA-1, più: (a) lo studio diventa covered entity tramite le transazioni elettroniche che il PMS genera (claim 837D, 270/271, 835) [US1], [US16]–[US18]. (b) Uso obbligatorio del code set CDT (ADA) [US15] e licenza CDT `[non verificato da fonti pubbliche]`. (c) Rapporti contrattuali con clearinghouse [MK9]. (d) Funzioni amministrative (billing, claims, eleggibilità, agenda) escluse dalla definizione di device dal §520(o)(1)(A) [US13] |
| **Architettura / Infra** | Residenza 100% UE (OVH HDS), P-02. AI ammessi: Bedrock UE, Mistral UE, GPU self-hosted UE; vietati OpenAI US e Anthropic diretta. Audit WORM ≥ 24 mesi; retention 10 anni; `KEEP_AUDIO=false` | (a) Stack separato su cloud con BAA (AWS, GCP, Azure: BAA standard) [US8]–[US10]. (b) LLM e STT solo su servizi coperti da BAA: Bedrock e Transcribe eleggibili [US8]; OpenAI API (BAA self-serve) [US11]; Anthropic (BAA con retention 30 giorni sui Covered Models) [US12]. (c) Connettori in lettura/scrittura verso PMS: API Open Dental (per sede) [PMS6]; Sikka (400+ PMS) [AI14]; Dentrix API Exchange [PMS2]. (d) Audit controls §164.312(b) [US3] | Tutto quanto in USA-1, più: (a) moduli EDI X12 837D / 835 / 270/271 / 276/277 e integrazione clearinghouse [US16]–[US18], [MK9]. (b) Database clinico e amministrativo USA completo (odontogramma, piani di cura con codici CDT). (c) Migrazione dati da Dentrix, Eaglesoft, Open Dental e altri: competitor cloud dichiarano conversioni da questi sistemi [PMS7]. (d) Rischio di dipendenza dalla clearinghouse documentato (Change Healthcare, 2024) [MK10] |
| **Prodotto / Workflow** | Gestionale + AI Scribe italiano. Connettori SDI, Sistema TS/STS, FEA, WhatsApp, Google. HITL e versioning (R-04, R-05). Informativa IA al paziente (R-08). Vision clinica disattivata (R-03). Prezzo 100 €/studio/mese | (a) Funzioni presenti nei concorrenti USA: voice perio, voice restorative charting, note cliniche, write-back nel PMS [AI7], [AI9]; receptionist AI vocale [AI12]; verifica assicurativa e claims [AI1], [AI5]. (b) Terminologia e codifica clinica USA (CDT, numerazione dentale) `[non verificato da fonti pubbliche]` per i requisiti specifici di charting. (c) Prezzi pubblici di riferimento: Denti.AI 333–499 $/mese; Freed da 39 $/mese; DeepCura 129 $/mese [AI8], [AI15], [AI11] | (a) Billing assicurativo, eleggibilità, ERA, claim status, allegati come funzioni base del PMS [MK9]. (b) Concorrenti cloud con AI integrata: Archy (Scribe, Revenue), Curve, CareStack, Denticon [PMS7]–[PMS10]. (c) Prezzi pubblici di riferimento: Open Dental 149–199 $/mese/sede (self-hosted) [PMS5]; altri PMS su preventivo o non verificati |
| **Go-to-Market** | Italia: studi privati indipendenti. Tappe M1 (10 studi) e M2 (50–200 studi). Migrazione chiavi in mano 228–342 €/studio | (a) Base installata dei PMS ospitanti: Dentrix "35,000+"; HS One "48,000" studi USA; Sikka "47,000+" connessi [PMS1], [PMS2], [AI14]. (b) DSO: 16% dei dentisti (2024); oltre 1 su 4 tra i dentisti a inizio carriera [MK1], [MK2]. (c) Concorrenti già presenti con migliaia di studi dichiarati: Pearl, Videa, Denti.AI, Bola, Dental Intelligence [AI3]–[AI13]. (d) Costo di accesso ai dati del PMS a carico del fornitore AI: Open Dental 0–35 $/sede/mese; Sikka 35–175 $ + 350 $ [PMS6], [AI14]. (e) Società USA: Delaware C-Corp 427–819 $ di setup; tasse minime 175–400 $ + 50 $/anno [CO1]–[CO3] | (a) Sostituzione del PMS esistente con migrazione dati. (b) Concorrenza con incumbent (Henry Schein One, Patterson) e PMS cloud finanziati (CareStack 66,5–74 M$; Archy Serie C 50 M$) [PMS12], [PMS13]. (c) Segmento DSO servito esplicitamente da Denticon, CareStack, Dentrix Ascend [PMS8], [PMS9], [PMS2]. (d) Componenti di costo aggiuntive per clearinghouse e licenza CDT `[non verificato da fonti pubbliche]` |

### 3.2 Voci trasversali ai due scenari (costi pubblici)

| Voce | Perimetro attuale Toof | USA-1 e USA-2 | Fonte |
|---|---|---|---|
| Attestazione di sicurezza | ISO 27001 opzionale (12–25 k€ + 3–6 k€/anno) | SOC 2: audit 10–50 k$; primo report complessivo 10–80+ k$; osservazione Type 2 3–12 mesi | `07`; [CO4] |
| Assicurazione | RC Prodotto / Tech E&O 1,5–5 k€/anno | Tech E&O SaaS circa 1,5 k$/anno di media; cyber circa 1,6 k$/anno di media (0,4–8+ k$); start-up sanitarie 5–10 k$ (fonti di broker o vendor) | `07`; [CO6] |
| Veicolo societario | Società italiana | Delaware C-Corp: 427–819 $ di setup; franchise tax minima 175 $ o 400 $; annual report 50 $ | [CO1]–[CO3] |
| Regolazione di prodotto | MDR / AI Act | FDA §520(o); 510(k) per l'analisi di immagini | [US13], [US7] |

---

*Fine Step 3. Sintesi complessiva in [`SINTESI.md`](./SINTESI.md).*
