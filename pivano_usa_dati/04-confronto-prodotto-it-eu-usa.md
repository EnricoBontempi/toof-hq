# Step 4 — Confronto prodotto: codice Toof vs competitor Italia · Europa · USA

> Ricognizione fattuale. Data di consultazione di tutte le fonti web: **2026-12-02**.
> Ogni affermazione sui competitor ha una fonte pubblica (codici `[S4-…]` in [`fonti.md`](./fonti.md), sezione "Step 4"). Dove un dato non è pubblico: `[non verificato da fonti pubbliche]` (abbreviato `[nv]` nelle tabelle).
> Le cifre su clienti, utenti, accuratezza e risparmi di tempo pubblicate dai fornitori sono **dichiarazioni dei fornitori**, non dati verificati da terzi.
>
> **Note di metodo (limiti di questa sessione).**
> - **Codice Toof.** L'accesso diretto alla repo del codice (`AI_dentist`) **non è stato concesso** in questa sessione (richiesta di collegamento negata dai permessi). L'inventario del §1 si basa quindi su `00-codebase-snapshot.md` (fotografia generata **leggendo il codice** il 2026-11-29) e sulle mappature modulo-per-modulo di `research/01-vincoli-legali/MATRICE-FUNZIONI.md` e `research/06-gap-stima/REPORT.md`, che citano tabelle e file reali. Modifiche al codice successive al 2026-11-29 non sono riflesse.
> - **Recensioni.** G2, Capterra e Reddit hanno rifiutato la lettura automatica (HTTP 403 / fetch rifiutato). Le lamentele del §2.4 provengono da **estratti dei motori di ricerca** su quelle pagine (fonti secondarie, campioni piccoli, date spesso vecchie): sono riportate come tali.
> - **Excel.** Letta solo la tab `Startup Ecosystem` del file `TOOF_Fundraising_Intelligence_Master.xlsx` (e `Funding Deals` solo per gli importi dei round). I codici `S-0xx` e `R-0xx` rimandano alle righe del file.

---

## 1. Inventario fattuale del codice di Toof (stato al 2026-11-29)

### 1.1 Stack e vincoli strutturali

| Elemento | Stato nel codice | Riferimento |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind 4, `three` 0.170; client tipizzato da `contract/openapi.yaml` | snapshot §1 |
| Backend | Monolite FastAPI + SQLAlchemy 2 + Alembic (48 migrazioni), ~70 tabelle, ~37.700 righe in `app/` + ~33.800 righe di test | snapshot §1, §2, §7 |
| Hosting | Vercel (frontend), Render Free Frankfurt (1 istanza), Supabase (Postgres + Storage) | snapshot §1 |
| Multi-tenancy | **Assente**: nessun `studio_id`, nessuna RLS; un database = un solo studio | snapshot §2, §6 |
| Asincronia | Solo `BackgroundTasks` FastAPI; nessuna coda, cron, webhook | snapshot §1 |
| Auth | Propria (Argon2, cookie di sessione, inviti), ruoli `admin`/`membro` | snapshot §2 |
| Dimensione | ~75.000 righe di codice applicativo + ~38.000 di test | snapshot §7 |

### 1.2 Moduli core (gestionale)

| Modulo | Cosa esiste nel codice | Cosa **non** esiste | Riferimento |
|---|---|---|---|
| **Anagrafica / cartella** | `patients` (incl. `codice_fiscale`, `scheda_clinica`), `visits` con `sezioni`, `punti_incerti`, stato e approvazione (`approvata_il/da`), `templates`, `documents` con testo estratto, `change_proposals` | Conservazione a norma, firma FEA | snapshot §2; `06` R-04, C-03 |
| **Odontogramma** | Tabella `stati_dentali` (→ `patients.id`), notazione FDI secondo `05c` | Collegamento a codifiche procedurali esterne (CDT, nomenclatori) | snapshot §2; `01` MATRICE riga 3; `05c` |
| **Agenda** | `calendar_events`, orari operatore, piani e proposte di spostamento (`den_piani_spostamento`, `den_proposte_spostamento`), controllo sovrapposizioni con Google Calendar in sola lettura | Prenotazione online lato paziente, sincronizzazione bidirezionale | snapshot §2, §4 |
| **Piani di cura** | `pc_piani`, `pc_cure`, `pc_eventi_cura`, `pc_eventi_agenda`, `pc_agenda_cure`, `pc_proposte_visita` (~2.400 righe `piani_*`) | — | snapshot §2, §7 |
| **Preventivi e pagamenti** | `amm_voci_listino`, `amm_preventivi` con versioni e righe, rate (`amm_scadenze_rate`), pagamenti, rimborsi e imputazioni, registro, stampa (`amm_stampa.py`), riepiloghi (~4.600 righe `amm_*`) | **Fattura elettronica**: nessuna tabella `amm_fatture`, nessun SDI, nessun Sistema TS/STS, nessun bollo; nessuna integrazione Stripe / Fatture in Cloud | snapshot §4; `06` F-03, F-08 |
| **Assicurazioni / fondi** | `den_ass_fondi`, `den_ass_voci`, `den_ass_coperture`, `den_ass_abbinamenti`, `den_ass_pratiche`, `den_ass_righe_pratica` (solo amministrativi) | Invio telematico a fondi o assicurazioni | `06` R-12 |
| **Segreteria / messaggi** | `den_messaggi`, lotti, risposte registrate a mano, `den_richieste_pazienti`, `den_consensi`, condizioni di pagamento | **Invio automatico**: WhatsApp solo via link `wa.me` aperto a mano; nessun SMS, nessun agente telefonico | snapshot §4 |
| **Posta** | Gmail OAuth/PKCE (`readonly` + `send`), bozze e follow-up; invio solo dopo conferma | Un solo account globale; follow-up senza processo di invio automatico | snapshot §1, §4 |
| **Importazione** | `den_importazioni`, `den_import_righe` | Adapter per AlfaDocs, XDENT, OrisDent ecc. (pianificati in `05c`, non nel codice) | snapshot §2; `06` T-15–T-18 |

### 1.3 Pipeline AI

| Componente | Stato nel codice | Riferimento |
|---|---|---|
| **AI Scribe** | Registrazione nel browser (`MediaRecorder`), upload a fine visita, trascrizione **post-visita** (no streaming, no live), bozza strutturata della visita in background; testo correggibile, «Riprova», rigenerazione. Audio cancellato dopo la trascrizione salvo `KEEP_AUDIO=true` | snapshot §3 |
| **Modelli** | Chat/agente: OpenAI (`gpt-4.1-mini` in produzione) o Anthropic via `LLM_PROVIDER`; STT: OpenAI `gpt-transcribe`, lingua `it`; vision opzionale e spenta (`LLM_VISION_ENABLED=false`); nessun embedding, nessun TTS | snapshot §3 |
| **Output strutturato** | `chat.completions` con schema rigido, ripiego su `json_object` | snapshot §3 |
| **Agente operativo «Toof»** | Ciclo agentico scritto a mano (5 giri, 90 s/turno) con **14 tool di lettura** (pazienti, visite, documenti, agenda, posta, allegati) e **14 tool di scrittura** (appuntamenti, promemoria, pazienti, proposte di modifica di anagrafica/sezioni/modelli, memoria, bozze mail) | snapshot §3 |
| **HITL** | Ogni scrittura dell'agente è un'azione da confermare (`toof_azioni`) con finestra di annullo (`annullabile_fino_a`); le modifiche cliniche passano da proposte (`change_proposals`, `proponi_sezione`) e approvazione della visita | snapshot §3; `06` R-04 |
| **Memoria** | Riassunto conversazione in DB, ricordi espliciti per utente/paziente/studio, preferenze; recupero a parole chiave, nessun RAG vettoriale | snapshot §3 |
| **Telemetria** | `toof_turni` (token, durata, strumenti; non il testo) | snapshot §2, §5 |

### 1.4 Elementi di workflow differenzianti (solo quelli visibili nel codice)

1. **Agente conversazionale interno con 28 tool e scritture confermate** su agenda, anagrafica, cartella e posta, con finestra di annullo. Assistenti AI interni sono dichiarati anche da Deskvibe («Chiedi a voce o in chat a Oscar»), Hydradent (7 funzioni AI) e MedicHub (assistente MCP), ma i loro siti **non documentano** quali scritture l'assistente possa eseguire né un meccanismo di conferma/annullo `[nv]` (§3). Negli USA gli agenti finanziati sono prevalentemente **verticali** (claims e pagamenti, telefono, verifica assicurativa) (§2).
2. **Scribe → bozza a sezioni con `punti_incerti`** e approvazione esplicita della visita. In Italia funzioni di dettatura/nota vocale sono dichiarate da Hydradent, Deskvibe, Clodia (beta) e GestionaleDentale: lo Scribe **non è un elemento unico** sul mercato italiano.
3. **Integrazione Gmail** dentro il gestionale (lettura, bozze, invio confermato): non trovata tra le funzioni dichiarate nei siti dei competitor letti (assenza di menzione, non prova di assenza).
4. **Privacy by default sull'audio** (cancellazione dopo la trascrizione).

Elementi **non** differenzianti o assenti rispetto al mercato: nessuna trascrizione live/ambient, nessun voice charting (perio o odontogramma a voce), nessuna analisi di immagini RX, nessun canale di messaggistica automatico, nessun agente telefonico, nessuna fatturazione elettronica.

### 1.5 Portabilità: componenti riutilizzabili vs legati all'Italia

| Componente | Portabile | Legato all'Italia (nel codice) | Evidenza |
|---|---|---|---|
| Motore agentico, tool, HITL/`toof_azioni`, memoria | Sì (logica indipendente dal Paese) | Descrizioni dei tool e prompt in italiano, «ora di Roma» nei testi | snapshot §3, §6 |
| Pipeline Scribe (registrazione, upload, job, bozza) | Sì | `STT_LANGUAGE=it`; `DRAFT_SYSTEM_PROMPT` in italiano; template di scheda clinica italiani (`tpl_scheda_clinica_v1`, variante AlfaDocs) | snapshot §3, §6 |
| Agenda, piani di cura, odontogramma (struttura dati) | Sì (FDI è usato in Europa; negli USA è prevalente la numerazione Universal `[nv]` in questa sessione) | — | snapshot §2 |
| Preventivi, rate, pagamenti | Parzialmente | Logica IVA/bollo non implementata; stampa con intestazione italiana | snapshot §4, §6 |
| Assicurazioni (`den_ass_*`) | No negli USA (modello fondi integrativi italiani, nessun EDI X12) | Sì | `06` R-12; Step 3 §2.3 |
| Anagrafica | Parzialmente | `codice_fiscale` come campo; telefono `+39` fisso (`den_telefono.py`); fuso `Europe/Rome` | snapshot §2, §6 |
| Integrazioni Gmail / Calendar | Sì | — | snapshot §4 |
| Fiscale (SDI, STS, FEA) | — | **Non presenti nel codice** (pianificati in `06` per M1–M2) | snapshot §4; `06` |
| Hosting / conformità | No per USA (stack UE, nessun BAA) | Render Frankfurt, Supabase; piano `research/05a` su cloud UE | snapshot §1; Step 3 §2.1 |

**Fatto di sintesi:** ciò che è specifico dell'Italia nel codice oggi è soprattutto **lingua, prompt, formati locali (CF, +39, fuso)** e il modello dei fondi integrativi. I connettori fiscali italiani (SDI, STS), che sono il principale requisito di legge del mercato italiano, **non sono ancora implementati**: oggi il codice non ha né il vantaggio fiscale locale né i moduli richiesti negli USA (CDT, X12, clearinghouse).

---

## 2. Competitor USA

### 2.1 Nuovi sfidanti AI dall'Excel (oltre ai player dello Step 3)

| Player | Categoria | Cosa fa (da fonte) | Prezzo pubblico | Integrazioni PMS dichiarate | Trazione dichiarata | Capitale documentato | Stato | Fonte |
|---|---|---|---|---|---|---|---|---|
| **Lassie** | Agente back-office (pagamenti/claims) | Iscrizioni, conversione e riconciliazione EFT, posting dei pagamenti nel PMS, gestione domande sui claim; «98% of posting is handled autonomously» | Non pubblico; «Lassie gets paid when it does work for your office» | Solo Dentrix citato nella demo; nessun elenco | «more than 700 practices across 49 states»; «more than $10 million in annualized revenue» (investitore) | Serie A **35 M$** (giu. 2026, lead a16z); totale **47 M$**; valutazione «around $250 million» (fonte anonima, stampa) | Live; firma BAA | [S4-U1]–[S4-U4]; XLS S-082, R-063 |
| **Avora** | AI Scribe + coaching accettazione piani | Scribe con citazioni alla conversazione, agenti voice perio, coaching e scorecard per la presentazione dei casi, analytics di gruppo | Non pubblico («Book a demo») | OpenDental, Dentrix, Eaglesoft, Denticon, Dentrix Ascend; anche senza PMS | «hundreds of practices»; +22% accettazione piani (dichiarato) | Seed **2,3 M$** (giu. 2026, lead CRV, con YC) | Live; badge «HIPAA Compliant» | [S4-U5], [S4-U6]; XLS S-027, R-023 |
| **DentScribe** | AI Scribe + practice intelligence | Note SOAP in tempo reale, voice perio, CoPilot (trattamenti non risolti), briefing giornaliero, riepiloghi per il paziente; app iOS/Android; brevetto USA citato | Non pubblico (pagina /pricing 404) | Dentrix, Open Dental, Eaglesoft («3 connectors») | Nessun conteggio; un caso: −1,6 h/giorno di charting | `[nv]` | Live; «BAA availability» | [S4-U7], [S4-U8]; XLS S-028 |
| **AiroDental** | Receptionist AI (Laine) + piattaforma staff (Saige) | Risposta chiamate 24/7 e prenotazione; SOP, formazione e task interni | Non pubblico (/pricing 404); Saige «Start using for free» | Nessun PMS nominato | `[nv]` | «Nessun capitale esterno dichiarato» (XLS) | Live; «BAA available» | [S4-U9]; XLS S-030 |
| **Newton** | Front office AI (telefono) | Agente «Sophia»: chiamate 24/7, prenotazioni, recall, incassi, verifica assicurativa; chat online | Non pubblico | Dentrix, Eaglesoft, Open Dental, Curve, Denticon («two-way sync») | «hundreds of dental practices and DSO's» | Seed **3,8 M$** (ott. 2025); YC W24 | Live | [S4-U10], [S4-U11]; XLS S-023, R-019 |
| **Patientdesk.ai** | Front e back office AI | Receptionist inbound/outbound, portale di prenotazione, verifica assicurativa durante la chiamata, claims, pagamenti, recensioni | Non pubblico; post del fondatore: piattaforma «starting at $7,500/month» (obiettivo dichiarato, non listino) | Open Dental, Dental4Web, Core Practice, CareStack, Dentally, Principle | «60+ clinics live across the US, Australia, and the UK»; «$17K → $50K MRR in 8 weeks» | Pre-seed **1 M$** (feb. 2026, YC W26 + e2vc); totale **3,8 M$** (ago. 2026) | Live | [S4-U12]–[S4-U15]; XLS S-024, R-020 |
| **Toothy AI** | Agenti assicurazioni e billing | Verifica copertura (anche chiamate vocali ai pagatori), creazione e invio claim, correzione dinieghi, posting | `[nv]` | Nessun PMS nominato | «dozens of forward-thinking dental practices» | `[nv]`; YC W25 | Live | [S4-U16]; XLS S-025 |
| **Peerlogic** | AI vocale, telefonia, call analytics | Agente «Aimee» (SMS su chiamate perse, prenotazioni), voice AI, telefonia, analytics | Non pubblico in home | «most major practice management systems» | «3,000+ practices» come base di benchmark, non come clienti | Seed **5,65 M$** | Live («Voice + Text AI Now Live») | [S4-U17], [S4-U18]; XLS S-022, R-018 |
| **Oryx Dental** | PMS cloud con AI integrata | PMS completo (charting, imaging, agenda, billing, eleggibilità, RCM, pagamenti); Oryx AI: trascrizione/sintesi, AI exam charting, imaging AI (Pearl o Overjet), voice perio | **Pro 650 $/mese; Automate 899 $/mese; AI 1.399 $/mese** per sede (2 provider; +100–200 $/provider); start-up 0–400 $/mese per 12 mesi | È un PMS; migra da «more than 50 dental software platforms» | «~2,000 Practices Across 5 Continents»; «20,000+ Clinicians» | `[nv]` | Live; HIPAA e PIPEDA dichiarati; Google Cloud | [S4-U19], [S4-U20]; XLS S-017 |
| **NexHealth** | Patient experience + API di integrazione PMS | Agenda e booking online, recall, messaggistica, moduli, pagamenti, verifica assicurativa, API («15 health record systems in 1 sprint»). AI non menzionata in home | Non pubblico («Custom plans») | Open Dental, Dentrix (Ascend, Enterprise), Eaglesoft, Denticon, Curve, CareStack, Dolphin… | «20,000+ PRACTICES» | **176 M$** dichiarati a fine 2022; Serie C **125 M$** | Live | [S4-U21]–[S4-U23]; XLS S-032, R-025 |

### 2.2 Altri player USA 2025–2026 non presenti nell'Excel né nello Step 3

| Player | Cosa fa | Capitale | Note | Fonte |
|---|---|---|---|---|
| **Vocca** | Agenti voce e testo per scheduling e accesso dei pazienti, multi-specialità (dentale come segmento) | Serie A **20 M$** (ott. 2026, lead Norrsken VC); totale 25 M$ | Dichiara ~1.500 studi; Dentrix, Eaglesoft, Open Dental, Curve (via fonte secondaria); sedi New York e Parigi (attivo USA + Europa) | [S4-U26] |
| **HeyDonto** | «Conduit»: interoperabilità PMS dentali ↔ EHR medici, pagatori, app (HL7 FHIR) | Seed **20 M$** a valutazione 200 M$ (apr. 2026) | Nessun PMS nominato | [S4-U27] |
| **Denta** | «AI back office for dental practices» (YC S26) | `[nv]` | Solo directory di terze parti | [S4-U28] |
| **LightSpun**, **GoTu**, **HOOTL**, **Dentira** | Amministrazione assicurativa AI (LightSpun 13 M$ Serie A), staffing (GoTu 45 M$), altri | Importi da blog di un rivenditore senza fonti citate | Da trattare come non verificati | [S4-U31] |
| **Curve Dental** (aggiornamento) | Impegno di **200 M$** in R&D annunciato il 20/8/2026 (non è un round); ~100 M$ ARR dichiarati | — | — | [S4-U30] |
| **VideaHealth / Henry Schein One** (aggiornamento) | Videa «Voice Notes», scribe ambient (ott. 2025); HS One: voce nativamente integrata in Dentrix (2025) | — | Gli incumbent integrano lo Scribe nel PMS | [S4-U32], [S4-U33] |

### 2.3 Prezzi pubblici di riferimento (USA)

| Prodotto | Prezzo | Fonte |
|---|---|---|
| Archy Platform | **899 $/mese per sede** (utenti, provider, claim, eleggibilità, SMS illimitati); 400 $/mese per studi nuovi fino a 400 pazienti o 1 anno; suite Clinical/Front Office/Marketing su preventivo | [S4-U24] |
| Oryx | 650 / 899 / 1.399 $/mese per sede | [S4-U20] |
| Denti.AI | 333–499 $/mese (Step 3) | Step 3 [AI8] |
| Open Dental | 149–199 $/mese/sede (Step 3) | Step 3 [PMS5] |
| Bola, Lassie, Avora, DentScribe, Newton, NexHealth, Peerlogic | Non pubblici (demo / custom) | [S4-U1], [S4-U5], [S4-U7], [S4-U10], [S4-U17], [S4-U22], [S4-U25] |

Archy (dalla pagina prezzi) include **AI Scribe e AI Voice Perio** nella piattaforma, l'imaging AI tramite Pearl, la verifica assicurativa tramite Vyne ed e-prescribing tramite DoseSpot [S4-U24]: lo Scribe è venduto come funzione inclusa nel PMS, non come prodotto separato.

### 2.4 Limiti e lamentele ricorrenti (fonti secondarie)

G2, Capterra e Reddit non sono stati leggibili direttamente (403). Gli estratti seguenti derivano dai risultati dei motori di ricerca su quelle pagine.

| Prodotto | Valutazione / campione | Lamentele ricorrenti (estratti) | Fonte |
|---|---|---|---|
| **Archy** | Software Advice 4,7 su **6** recensioni; G2 4,1 su 7 | Ledger che «works differently than most dental software»; trasferimento dei dati dal vecchio software «difficult but doable». Campione troppo piccolo per una tendenza | [S4-R1] |
| **CareStack** | Capterra 4,8, circa 200+ recensioni | «very complex and requires quite a bit of training»; assenza di scorciatoie e passaggi in eccesso nel charting; lentezza legata alla connessione; non ottimizzato per mobile; «not designed with actual dentists… in mind» (voce minoritaria) | [S4-R2] |
| **Curve Dental** | Capterra: sentiment 87% positivo su 285 recensioni | Billing e pagamenti «confusing» (lamentela più comune secondo il riepilogo Capterra); aumenti di prezzo; imaging lento e dipendenza dalla connessione. Molte recensioni 2014–2018 | [S4-R3] |
| **Bola AI** | Nessuna valutazione aggregata letta | Accuratezza 99% solo autodichiarata; necessità di microfoni o cuffie dedicate (articolo comparativo); articolo Dentaltown lug. 2026 «Why AI Voice Perio Charting Still Feels Hard in the Hygiene Chair» (contenuto non letto); thread r/Dentistry su accuratezza e responsabilità citati da un blog di un fornitore | [S4-R4], [S4-R5] |
| **Denti.AI, Avora, DentScribe, Lassie, Newton** | `[nv]` | Nessuna recensione indipendente letta | — |

**Fatti di sintesi USA.** (a) Lo Scribe dentale è ormai incluso in PMS cloud (Archy, Oryx) e negli strumenti degli incumbent (HS One, Videa) [S4-U24], [S4-U19], [S4-U32], [S4-U33]. (b) Gli agenti con più capitale e trazione dichiarata sono verticali sul ciclo dei ricavi assicurativi (Lassie 47 M$, 700+ studi) e sul telefono (Newton, Patientdesk, Vocca) [S4-U2], [S4-U10], [S4-U15], [S4-U26]. (c) Quasi tutti dichiarano integrazione bidirezionale con Dentrix, Eaglesoft e Open Dental, e molti la firma di un BAA [S4-U1], [S4-U7], [S4-U9], [S4-U25].

---

## 3. Competitor Italia ed Europa

### 3.1 Italia: sfidanti vs incumbent

| Player | Tipo | Funzioni dichiarate | AI: stato reale dichiarato | Prezzo pubblico | Fiscale IT (SDI / TS) | Trazione / società | Capitale | Fonte |
|---|---|---|---|---|---|---|---|---|
| **AlfaDocs** | PMS cloud | Agenda, cartelle e radiografie, documenti e firme da qualsiasi dispositivo, analisi e fatturazione, WhatsApp, preventivi | Nessuna funzione AI descritta nella pagina | Non pubblico («Richiedi un preventivo gratuito»; /prezzi 404) | Sistema TS («invio mensile… in 5 minuti»); SDI non nominato nella pagina | «4.000+ utenti già registrati»; «13 milioni di pazienti gestiti»; AlfaDocs GmbH (Monaco) | **2 M€ + 3,7 M€** (estensione Serie A; BayBG, Bayern Kapital) | [S4-I1], [S4-I2]; XLS S-001, R-001, R-002 |
| **Progetto32 (Shugar Lab)** | PMS co-progettato | Agenda, cartelle, piani di cura e pagamento, compensi collaboratori, controllo di gestione | Nessuna funzione AI di prodotto (AI usata «come leva di sviluppo») | Nessuna cifra; licenza «una tantum… fino alla fine del 2026» | Non nominato | **Pre-lancio**: «Siamo vicini alla messa online con i primi studi»; 20+ odontoiatri co-progettisti; startup preincubata I3P, Torino | Primo round chiuso a fine dic. 2025, importo `[nv]` | [S4-I3], [S4-I4]; XLS S-002 |
| **Clodia.ai** | PMS AI | Odontogramma FDI, «Voce → odontogramma», piano di cura, agenda multi-poltrona, firma, audit append-only, «AI clinica» | **Beta privata** («Beta privata · 74 posti»; «Apertura Q3 2026» ancora indicata al 2/12/2026) | **49 / 99 / 199 €/mese** per studio; beta 3 mesi gratis | «1click → TS»; «FatturaPA + SDI» nel piano Pro Plus | «26 studi attivi» (beta); società, P.IVA e sede legale `[nv]` | `[nv]` | [S4-I5]; XLS S-003 |
| **Deskvibe** | PMS + agenti vocali | Segreteria vocale «Mia» 24/7, chatbot e assistente «Oscar», app paziente, cartella in 10 moduli, odontogramma FDI, piani di cura su WhatsApp, firma FOCA, dettatura vocale, magazzino UDI | Presentata come inclusa nel canone; nessuna etichetta beta | **Da 408 €/mese + IVA** (490 €/mese mensile, da estratto); setup 1.200 € (0 € per i primi 10 studi) | «fatturazione SDI», «Sistema TS» | Nessun conteggio studi; 1 testimonianza; soggetto indicato nel footer: **Proactive Lab AI LLC**, Albuquerque (USA) (da estratto) | `[nv]` | [S4-I6]; XLS S-065 |
| **Hydradent (MindBitLabs)** | PMS cloud | Agenda, cartella FDI, preventivi e piani con firma SES, consensi, portale paziente; AI: nota della visita dalla voce, anamnesi in chat, lettura referti PDF, bozze messaggi | «AI integrata su 7 funzioni — gratis» (nessuna etichetta beta) | **20 / 39 / 69 / 139 €/mese**; Enterprise da 250 €/mese | «Sistema TS in 1 click»; fatturazione «(senza SdI)»; trasmissione SdI B2B e conservazione AgID «in arrivo Q3 2026» | «P.IVA in registrazione» (SRLS in costituzione) | `[nv]` | [S4-I7]; XLS S-004 |
| **Odontia.cloud (Ingenia)** | PMS cloud | 32 moduli: odontogramma FDI, diario, piani, agenda, fatture XML SDI, Sistema TS, firma grafometrica FEA, WhatsApp/SMS, portale e app paziente, booking online, «Assistente AI» (compilazione vocale, segreteria virtuale, «suggerimenti diagnostici») | Modulo elencato senza stato | Non pubblico (demo) | SDI e TS dichiarati | Ingenia Srl, Avellino, PMI innovativa; ISO 9001/27001/27017/27018 | `[nv]` | [S4-I8]; XLS S-007 |
| **GestionaleDentale (GesDent)** | PMS | Agenda e richiami, cartella e odontogramma, preventivi e firme, fatture elettroniche in entrata e uscita, Sistema TS, consensi, comandi vocali | AI su radiografie «Opzionale · da abilitare»; app «non ancora pubblicata negli store» | **49,99 €/mese** (Base) / **74,99 €/mese** (Completo), minimo 12 mesi | SDI e TS dichiarati | Ditta individuale (Avsof di Enrico Bisco) | `[nv]` | [S4-I9]; XLS S-005 |
| **Dental Hub Solution** | AI agentica | Agenti AI per finanza, marketing, gestione pazienti, team, assicurazioni, supply chain; consulenza e franchising | Nessuna evidenza di prodotto live; «OdontoRadar» non trovato | `[nv]` | `[nv]` | Startup innovativa, Foligno; SMAU Paris 2026 | Raccolta promossa, chiusura `[nv]` | [S4-I15]; XLS S-011 |
| **DACOS Dental (Savante AI)** | Front office AI vocale | Risposta telefonica AI, chiamate outbound, conferme (email, WhatsApp/SMS, chiamata), disdette, recall, recupero preventivi | Presentata come operativa | **890 / 1.350 / 2.200 €** una tantum + **0,50 €/minuto**; WhatsApp 0,10 €/messaggio | Non applicabile | 16 loghi clienti; «Partner ufficiale AlfaDocs», integrazioni XDENT, UNO, ConfiDent; ditta in regime forfetario, Ancona | `[nv]` | [S4-I10]; XLS S-067 |
| **ESSIA Voice** | Segreteria AI | Risposta, prenotazione su Google Calendar, promemoria SMS; «Nessun dato clinico raccolto» | Presentata come operativa | Non pubblico (dipende dal volume) | Non applicabile | Società e P.IVA non indicate | `[nv]` | [S4-I11]; XLS S-068 |
| **MedicHub** | PMS medico e dentale | Agenda, odontogramma FDI, preventivo per dente con rate, Sistema TS, consensi firmati su pad | Assistente AI (MCP) «spenti finché il responsabile non li accende» | **Da 800 €/anno** (2 medici) + 200 € di setup | TS sì; SDI esplicitamente no per le prestazioni ai pazienti | Server in Italia e Svizzera | `[nv]` | [S4-I14]; XLS S-066 |
| **XDENT (CGM)** | Incumbent | Pagina CGM: «unico gestionale… nativo per Mac e Windows, ora con esclusive funzioni di AI» (nessuna funzione AI nominata) | `[nv]` | Non pubblico | `[nv]` (sito xdent.it non raggiungibile, 503) | CGM Italia: 30.000 clienti in tutti i settori (non solo XDENT) | Gruppo quotato (CompuGroup Medical SE) | [S4-I12]; XLS S-008 |
| **OrisLine (OrisDent)** | Incumbent | Gestionale per studi e software per laboratori | `[nv]` (sito vuoto, HTTP 202) | `[nv]` | `[nv]` | Acquisita da Henry Schein One (lug. 2019) | Gruppo HS One | [S4-I13]; XLS S-009 |

**Fatti di sintesi Italia.**
- Su 10 sfidanti dell'Excel, **2 sono pre-lancio o in beta** (Progetto32, Clodia), **1 non mostra un prodotto verificabile** (Dental Hub Solution), **2 sono solo front-office vocale** (DACOS, ESSIA). I PMS con prezzo pubblico vanno da **20 €/mese** (Hydradent Starter) a **408 €/mese** (Deskvibe) [S4-I5]–[S4-I11].
- **SDI e Sistema TS** sono dichiarati da quasi tutti i PMS sfidanti (Clodia, Deskvibe, Odontia, GestionaleDentale; Hydradent solo TS, SDI B2B «in arrivo»; MedicHub solo TS) [S4-I5]–[S4-I9], [S4-I14]. Toof non ha né l'uno né l'altro nel codice (§1).
- **Dettatura / nota vocale** è dichiarata da Hydradent, Deskvibe, Clodia (beta), GestionaleDentale, Odontia [S4-I5]–[S4-I9]. **Segreteria vocale AI** da Deskvibe, Odontia, DACOS, ESSIA [S4-I6], [S4-I8], [S4-I10], [S4-I11].
- Capitale documentato: solo AlfaDocs (5,7 M€ tra round ed estensione) e un round non quantificato di Progetto32 [S4-I2], [S4-I4]. Gli incumbent appartengono a gruppi internazionali (CGM, Henry Schein One).

### 3.2 Europa: player dell'Excel

| Player | Paese | Cosa fa | Stato | Prezzo pubblico | Presenza in Italia | Capitale | Fonte |
|---|---|---|---|---|---|---|---|
| **Askara** | FR | Dittafono IA, cartella paziente autocompilata, agente conversazionale, generazione di 9 tipi di documenti; Askara 360 (CCAM, preventivi, fatture, FSE, agenda) | Scribe e documenti «Disponibile»; agenda, fatturazione, preventivi «Accesso progressivo»; **iscrizioni in pausa** («Iscriviti alla lista d'attesa»); Askara 360 «Prezzo in arrivo» | **Pro 33,25 €/mese** (399 €/anno); **Premium 99 €/mese** (1.188 €/anno), IVA inclusa | Sito in italiano e CGV tradotte (vincolante la versione francese); hosting in Francia; **Italia non nominata come mercato**; integrazioni solo **Julie e Logos** (PMS francesi) | Nessun importo dichiarato | [S4-E1]–[S4-E3]; XLS S-006 |
| **Aivory** | NL | PMS completo: agenda, dossier a comando vocale, piano di trattamento e preventivo, workflow, comunicazione paziente, assistente telefonico AI («Nieuw») | Live | Non pubblico; «fisso per poltrona, non per utente» | Solo Paesi Bassi | Round guidato da **European Dental Group** (lug. 2026), importo non dichiarato; fondata nel 2025 | [S4-E4], [S4-E5]; XLS S-081 |
| **Dentally** | UK | PMS cloud: charting, AI notes, imaging con rilevamento AI, messaggistica, booking, integrazione NHS | Live; AI notes «Limited trial» su Starter, 45–90 trascrizioni/mese per poltrona sui piani superiori | **Da 134 £ a 1.021 £/mese** (per 3 poltrone, IVA esclusa; mappatura per piano non chiara nel testo) | UK, AU, CA, IE, NZ; Italia no | Henry Schein One (acquisita 2020) | [S4-E6], [S4-E7]; XLS S-018 |
| **Kiroku** | UK | Note vocali AI, editor, lettere, consensi elettronici, video esplicativi, 80+ template, audit | Live; prova 14 giorni | Due livelli: **29,99/26,99 £** e **99,99/89,99 £ al mese** | UK/IE, AU/NZ; Italia no | `[nv]` | [S4-E8], [S4-E9]; XLS S-040 |
| **Linda AI** | IE/UK | Receptionist vocale 24/7, prenotazione nel PMS, conferme (chiamata, SMS, WhatsApp), recall, acconti | Live; «75% of conversations» risolte (dichiarato) | Non letto | UK e Irlanda; Italia no | Pre-seed **2,6 M€** (feb. 2026, 6 Degrees Capital); la pagina blog indica «$3M fundraise» | [S4-E10]–[S4-E12]; XLS S-039, R-034 |
| **Allisone** | FR (ES, UK) | Aiuto diagnostico su RX, riconoscimento impianti, assistente vocale (trascrizioni) | Live; marcatura **CE Classe IIa** (feb. 2026) e UKCA | Non pubblico | FR, ES, UK; Italia no | **10 M€** (set. 2022) | [S4-E13], [S4-E14]; XLS S-041, R-035 |
| **DentistryGPT** | BE | «AI team» dello studio; telefonia «Clara» a parte | Live: **61 clienti paganti**, MRR 5.618 € (ott. 2026) | Abbonamento medio ipotizzato 150–184 €/mese | Piano: FR/BE, poi resto UE dal 2027, USA dal 2029 | Crowdfunding Spreds in corso (110.200 € o 213.700 € raccolti secondo due campi della stessa pagina; pre-money 4,5 M€) | [S4-E15], [S4-E16]; XLS S-084 |
| **Vocca** | FR/USA | Agenti voce/testo per accesso pazienti, multi-specialità | Live | `[nv]` | `[nv]` | Serie A 20 M$ (ott. 2026) | [S4-U26] |

### 3.3 Germania, Francia, Spagna: PMS principali e barriere locali

| Mercato | PMS principali (da fonte) | AI dichiarata dai PMS locali | Barriera locale documentata | Fonte |
|---|---|---|---|---|
| **Germania** | **Dampsoft** (DS-WIN on-premise; DS4 web/«cloudfähig»; «+12.500 zufriedene Kunden», 450+ dipendenti, fondata 1986); **solutio charly** (abbonamento, «fast 300 integrierten Abrechnungskomplexen»); **EVIDENT** (50+ anni). Nessun prezzo pubblico | Dampsoft: AIVA («KI-Sprachdokumentation»), ATHENA («KI-Röntgencheck»), connettore TI in cloud; charly: «charly-KI», comando vocale «Hallo charly!» | **Telematikinfrastruktur**: accesso a ePA, KIM, E-Rezept «über das jeweilige PVS»; il dentista deve dimostrare alla KZV il supporto delle applicazioni «in der jeweils aktuellen Version» per il rimborso forfettario pieno. **Certificazione del PVS**: secondo fonti KBV, senza certificazione «darf ein PVS nicht mehr für die Abrechnung über die Kassenärztlichen Vereinigungen eingesetzt werden» (§372 SGB V); per il dentale l'«Eignungsfeststellung» è pubblicata dalla KZBV (criteri `[nv]`). ~63.000 dentisti, 17 KZV | [S4-E17]–[S4-E19], [S4-E23], [S4-E24], [S4-E26] |
| **Francia** | **Julie** (dal 1983), **LOGOSw** (LOGOS Informatique, indipendente secondo fonti secondarie; sito non raggiungibile), **Doctolib** (modulo dentale; partnership con Weclever Dental, dic. 2024; sito 403) | Askara e Allisone (startup); Julie: nessuna AI in home | **SESAM-Vitale / CNDA**: catalogo di «plus de 1.000 logiciels» etichettati; per il dentale la CCAM bucco-dentaire è integrata nel software di fatturazione e il CNDA pubblica l'elenco delle soluzioni «agréées ou homologuées CCAM pour l'activité bucco-dentaire»; l'omologazione vale solo per l'intera soluzione. Obbligo giuridico per ogni software `[nv]` | [S4-E20], [S4-E25], [S4-E27], [S4-E29], [S4-E30] |
| **Spagna** | **Gesden** (Infomed, gruppo Henry Schein dal 2012; G5 desktop Windows, Gesden ONE cloud; «unas 14.000 clínicas» secondo un concorrente); **Clinic Cloud** (Doctoralia/Docplanner, multi-specialità, «+12.000 doctores») | Clinic Cloud: «Historial con IA», Noa Notes, Noa Reception (telefono AI) | Fatturazione **VERIFACTU** (dichiarata da Clinic Cloud). Sistema sanitario pubblico con copertura dentale limitata: `[nv]` in questa sessione | [S4-E21], [S4-E28] |
| **UK** | **Dentally** e **Software of Excellence (EXACT)**, entrambi Henry Schein One | Dentally AI notes; SoE «Second Opinion AI» (Pearl) | Integrazione **NHS** (England, Wales, Scotland, HSC NI) dichiarata da Dentally; requisiti tecnici NHS per i fornitori `[nv]` (pagina NHS non letta) | [S4-E6], [S4-E22] |

**Fatti di sintesi Europa.**
- Henry Schein One possiede PMS in UK (Dentally, SoE), Spagna (Gesden/Infomed) e Italia (OrisLine) [S4-E6], [S4-E22], [S4-E28], [S4-I13]; CGM possiede XDENT [S4-I12]. In Germania i PMS principali letti sono aziende nazionali con decenni di attività e moduli di fatturazione verso le casse integrati [S4-E17], [S4-E18].
- In Francia, Germania e UK l'accesso al mercato passa per **integrazioni obbligatorie con sistemi pubblici di rimborso** (SESAM-Vitale/CCAM, TI/KZV, NHS) [S4-E23], [S4-E25], [S4-E6]. In Italia l'equivalente è SDI + Sistema TS (Step 1–3, `research/03`).
- Le startup AI europee dell'Excel (Askara, Kiroku, Linda, Allisone, DentistryGPT) sono **monopaese o bipaese**; nessuna nomina l'Italia tra i mercati serviti. Askara ha solo un sito tradotto in italiano e iscrizioni in pausa [S4-E1].

---

## 4. Matrice comparativa: codice Toof vs Italia / Europa / USA

Legenda: ✅ presente · 🟡 parziale/limitato · ❌ assente · `[nv]` non verificato. Colonne competitor = funzioni **dichiarate** sui siti (non testate).

| Funzionalità / Workflow | Toof (nel codice oggi) | Sfidanti IT (AlfaDocs / Clodia / Deskvibe) | Player EU (Askara / Aivory / Dentally) | Player USA (Archy / Lassie / Bola / Avora) |
|---|---|---|---|---|
| Agenda multi-operatore | ✅ `calendar_events`, orari operatore, spostamenti; Google Calendar solo lettura | ✅ tutti e tre | 🟡 Askara «accesso progressivo»; ✅ Aivory, Dentally | ✅ Archy; ❌ Lassie, Bola, Avora (non PMS) |
| Cartella / visite | ✅ `visits` a sezioni con approvazione | ✅ tutti e tre | ✅ Askara (autocompilata), Aivory, Dentally | ✅ Archy; 🟡 Avora/Bola scrivono nel PMS altrui |
| Odontogramma | ✅ `stati_dentali` (FDI) | `[nv]` AlfaDocs; ✅ Clodia (FDI, anche a voce, beta); ✅ Deskvibe (FDI) | ✅ Dentally (charting); `[nv]` Askara, Aivory | ✅ Archy; ✅ Bola (voice restorative) |
| Piani di cura | ✅ `pc_*` | ✅ Clodia, Deskvibe; `[nv]` AlfaDocs | ✅ Aivory; `[nv]` altri | ✅ Archy; 🟡 Avora (coaching accettazione) |
| Preventivi / rate / pagamenti | ✅ `amm_*` (versioni, rate, rimborsi, stampa) | ✅ AlfaDocs (preventivi); ✅ Clodia; ✅ Deskvibe | 🟡 Askara «accesso progressivo»; ✅ Aivory | ✅ Archy (text-to-pay); ✅ Lassie (posting pagamenti) |
| Fiscale / rimborsi locali | ❌ nessun SDI, STS, FSE, X12 | ✅ TS (AlfaDocs); ✅ SDI + TS (Clodia Pro Plus, Deskvibe) | 🟡 Askara FSE/CCAM in «accesso progressivo»; ✅ Dentally NHS; ✅ Aivory Vecozo | ✅ Archy claims ed eleggibilità; ✅ Lassie EFT/claims |
| Firma consensi | 🟡 `den_consensi` senza FEA | ✅ tutti e tre (Deskvibe FOCA) | ✅ Kiroku e-consent; `[nv]` Askara | `[nv]` |
| AI Scribe | 🟡 post-visita (upload a fine visita), lingua `it` | ❌ AlfaDocs; 🟡 Clodia (beta); ✅ Deskvibe (dettatura) | ✅ Askara (dittafono, live); ✅ Aivory (dossier vocale); 🟡 Dentally (AI notes con limiti mensili) | ✅ Archy; ✅ Bola; ✅ Avora (con citazioni); Lassie ❌ |
| Voice charting (perio / odontogramma) | ❌ | ✅ Clodia «Voce → odontogramma» (beta); `[nv]` altri | `[nv]` | ✅ Archy Voice Perio; ✅ Bola Perio e Restorative; ✅ Avora perio |
| Agente operativo interno con scritture confermate | ✅ 14+14 tool, `toof_azioni` con annullo | 🟡 Deskvibe «Oscar» (perimetro `[nv]`); ❌ AlfaDocs, Clodia `[nv]` | 🟡 Askara «agente conversazionale» (perimetro `[nv]`) | 🟡 Lassie: agente autonomo ma solo back-office assicurativo |
| Receptionist vocale / telefono AI | ❌ | ✅ Deskvibe «Mia»; ❌ AlfaDocs (via partner DACOS) | ✅ Aivory (nuovo); ❌ Askara, Dentally | ❌ i quattro; ✅ Newton, Patientdesk, Peerlogic, Vocca |
| Messaggistica automatica | ❌ solo link `wa.me` manuale | ✅ WhatsApp (AlfaDocs, Deskvibe) | ✅ Aivory, Dentally (automated messaging) | ✅ Archy (texting illimitato) |
| Analisi RX | ❌ (vision spenta) | 🟡 Clodia «AI clinica» `[nv]` | ✅ Dentally (AI detection); ✅ Allisone (CE IIa) | ✅ Archy via Pearl; ❌ Lassie, Bola, Avora |
| Integrazione email (Gmail) | ✅ lettura, bozze, invio confermato | `[nv]` | `[nv]` | `[nv]` |
| Importazione da altri PMS | 🟡 tabelle `den_importazioni`, nessun adapter | `[nv]` | ✅ Aivory «Overstappen in één dag» | ✅ Archy (conversioni da 6 PMS) |
| Multi-studio / multi-tenant | ❌ single-tenant | ✅ (SaaS) | ✅ (SaaS) | ✅ (SaaS, multi-sede) |
| Certificazioni / compliance dichiarate | ❌ (pianificate in `research/02`, `06`) | `[nv]` (Odontia: ISO 27001) | Aivory NEN 7510, ISO 27001; Askara hosting FR | HIPAA/BAA dichiarati da Lassie, Bola, Avora, DentScribe |
| Prezzo pubblico | Ipotesi 100 €/studio/mese (`research/07`), non sul mercato | `[nv]` AlfaDocs; Clodia 49–199 €; Deskvibe da 408 € | Askara 33–99 €; Dentally 134–1.021 £; Aivory `[nv]` | Archy 899 $; altri non pubblici |

Fonti della matrice: §1 (Toof); [S4-I1], [S4-I5], [S4-I6] (IT); [S4-E1]–[S4-E7] (EU); [S4-U1]–[S4-U6], [S4-U24], [S4-U25] (USA).

### 4.1 Competitività per mercato (fatti e divari)

| Mercato | 1. Vantaggi reali del codice attuale | 2. Gap funzionali, normativi e di distribuzione | 3. Densità competitiva e capitale nei rivali diretti |
|---|---|---|---|
| **Italia (iniziale)** | (a) Agente con 28 tool e conferma/annullo delle scritture: perimetro non documentato nei siti dei rivali IT. (b) Scribe con bozza a sezioni, `punti_incerti` e approvazione. (c) Gmail integrata. (d) Moduli amministrativi ampi (preventivi versionati, rate, rimborsi, fondi integrativi). (e) Prompt, STT e template già in italiano. Codice esistente: ~75k righe + ~38k di test | **Funzionali:** voice charting, segreteria vocale, invio automatico WhatsApp/SMS, booking online, adapter di migrazione. **Normativi:** SDI, Sistema TS, bollo, FEA e conservazione assenti nel codice ma dichiarati da quasi tutti i rivali PMS; multi-tenant, RLS e hosting conforme da costruire (`research/06`: M1). **Distribuzione:** zero clienti paganti; AlfaDocs dichiara 4.000+ utenti; incumbent in gruppi internazionali | **Alta numerosità, capitale basso.** ≥10 sfidanti (2 in beta/pre-lancio, 2 solo vocali) + incumbent CGM e HS One. Capitale documentato: AlfaDocs 5,7 M€; Progetto32 importo `[nv]`; altri `[nv]`. Prezzi da 20 a 408 €/mese: la fascia ~100 €/mese ipotizzata per Toof è già occupata (Clodia Pro 99 €, Askara Premium 99 €) |
| **Espansione Europa** | (a) Motore agentico, pipeline Scribe e moduli core sono indipendenti dal Paese (§1.5). (b) Odontogramma FDI, la notazione usata nei PMS europei letti. (c) Selezione del provider LLM via configurazione (`LLM_PROVIDER`) | **Funzionali:** localizzazione di prompt, STT, template, telefoni e fuso (oggi fissi a IT). **Normativi:** integrazione con i sistemi di rimborso nazionali per sostituire il PMS: SESAM-Vitale/CCAM e omologazione CNDA (FR), TI e certificazione PVS (DE), NHS (UK), VERIFACTU (ES); per lo Scribe da solo basta integrarsi nel PMS locale, ma Toof non ha connettori verso PMS terzi. **Distribuzione:** in ogni Paese un PMS locale radicato (Dampsoft 12.500 clienti; Gesden ~14.000 cliniche secondo un concorrente) e startup AI locali | **Mercati difesi da incumbent nazionali e da HS One** (UK, ES, IT) e CGM; Doctolib e Docplanner presenti in FR/ES. Startup AI finanziate: Allisone 10 M€, Linda 2,6 M€, Aivory (EDG, importo `[nv]`), Vocca 25 M$ (multi-specialità); Askara con 4.000 utenti dichiarati e iscrizioni in pausa. Nessun player AI europeo dichiara oggi l'Italia come mercato |
| **Ingresso USA** | (a) Architettura agentica generica e HITL riutilizzabili. (b) Provider LLM già selezionabile tra OpenAI e Anthropic (entrambi firmano BAA, Step 3). (c) Nessun elemento del codice è oggi specifico per lo studio USA | **Funzionali:** Scribe ambient/live, voice perio e restorative, write-back su Dentrix/Eaglesoft/Open Dental (Bola, Avora, DentScribe li dichiarano tutti), CDT, X12 837D/835/270-271, clearinghouse, verifica assicurativa, telefono AI. **Normativi:** HIPAA/BAA a catena, stack USA, SOC 2 `[nv]` come requisito di fatto (Step 3). **Distribuzione:** lingua e terminologia USA, società USA, rete di vendita verso studi e DSO; costi API per sede dei PMS ospitanti (Step 3) | **Densità e capitale molto alti.** PMS AI-native: Archy ~95 M$ (10+15+20+50), CareStack 145 M$ (dichiarati), Oryx, Curve (impegno R&D 200 M$). Agenti: Lassie 47 M$ (700+ studi), NexHealth 176 M$ (al 2022), HeyDonto 20 M$, Vocca 25 M$, Peerlogic 5,65 M$, Newton 3,8 M$, Patientdesk 3,8 M$, Avora 2,3 M$, più YC W24–S26 (Newton, Toothy, Patientdesk, Denta). AI su RX: Overjet, Pearl, Videa (Step 3). Lo Scribe è incluso nel prezzo di PMS come Archy (899 $/mese) |

Fonti della tabella: §1–§3; Step 3 (`03-mercato-usa.md`); `research/06`, `research/07` (SINTESI).

---

*Fine Step 4. Sintesi in [`SINTESI.md`](./SINTESI.md) §5; fonti in [`fonti.md`](./fonti.md), sezione "Step 4".*
