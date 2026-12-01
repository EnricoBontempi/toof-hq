# 02 — GDPR sanitario, sicurezza e diritto del lavoro · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29), `01-vincoli-legali/SINTESI.md` v1

> **Nota metodologica.** Tutte le affermazioni normative e contrattuali si basano esclusivamente su fonti primarie verificate al 2026-11-30 (elencate con URL in `fonti.md`). I punti marcati con `⚖️` richiedono validazione formale da parte di un avvocato privacy/giuslavorista o DPO prima del lancio commerciale. Tutti i costi sono espressi in euro IVA esclusa, senza assunzioni sul capitale disponibile del fondatore.

---

## 1. Ruoli GDPR, DPA e Base giuridica (Artt. 6, 9, 28 GDPR)

### 1.1 Architettura dei ruoli nella filiera

| Soggetto | Ruolo GDPR | Base normativa | Perimetro di responsabilità |
|---|---|---|---|
| **Studio odontoiatrico** (libero professionista, associato, Srl, StP) | **Titolare del trattamento** (*Controller*) | Art. 4(7) GDPR | Determina finalità e mezzi della cura, informa pazienti e lavoratori, raccoglie eventuali consensi, risponde agli interessati e notifica data breach al Garante (72h). |
| **Toof** | **Responsabile del trattamento** (*Processor*) | Art. 4(8), Art. 28 GDPR | Tratta i dati clinici, anagrafici, agenda, audio e messaggi **esclusivamente su istruzione documentata dello studio** tramite DPA (Data Processing Agreement) allegato al contratto SaaS. |
| **Toof** (solo telemetria tecnica aggregata/anonima `toof_turni`, fatturazione B2B allo studio) | **Titolare autonomo** (*Controller*) | Art. 4(7), Art. 6(1)(b)/(f) GDPR | Limitato ai dati di contatto B2B dello studio e a metriche tecniche prive di dati personali/sanitari di pazienti. |
| **Fornitori Cloud, DB, Storage, LLM/STT** scelti da Toof | **Sub-responsabili** (*Sub-processors*) | Art. 28(2), Art. 28(4) GDPR | Nominati da Toof con DPA a cascata (stessi obblighi di sicurezza e riservatezza). Lo studio concede autorizzazione generale scritta con **preavviso di almeno 30 giorni** per nuovi sub-responsabili e diritto di opposizione. |
| **Google (Gmail / Calendar)** e **Meta (WhatsApp Business)** su account dello studio | **Responsabili diretti dello studio** (non sub-responsabili di Toof) | Art. 28 GDPR | Se lo studio collega il proprio account Google Workspace o WhatsApp Business, il rapporto contrattuale/DPA è diretto tra studio e Google/Meta; Toof agisce come Responsabile per il solo connettore/sincronizzazione. *Eccezione:* se Toof usa un BSP WhatsApp centralizzato a proprio nome, il BSP è **sub-responsabile** di Toof. |

**Contenuto minimo obbligatorio del DPA (Art. 28(3) GDPR):** oggetto, durata, natura e finalità del trattamento; tipologie di dati (inclusi dati ex Art. 9 salute) e categorie di interessati (pazienti, minori, dipendenti/collaboratori); istruzioni documentate (incluso divieto di riuso/training AI); obbligo di riservatezza del personale autorizzato; misure tecniche ex Art. 32; regime sub-responsabili; assistenza per diritti interessati (Artt. 15–22), data breach (target notifica Toof→Studio **≤ 24 ore**), DPIA (Art. 35) e consultazione preventiva (Art. 36); cancellazione o restituzione integrale dei dati a fine contratto (coordinata con EU Data Act); diritto di audit/ispezione.

### 1.2 Matrice delle basi giuridiche per ogni trattamento di Toof

| Trattamento / Modulo Toof | Dati trattati | Base giuridica Art. 6 | Condizione Art. 9 (Salute) | Consenso richiesto? | Vincoli e note operative |
|---|---|---|---|---|---|
| **Cartella clinica, visite, odontogramma, piani di cura, documenti clinici** (`patients`, `visits`, `stati_dentali`, `pc_*`, `documents`) | Dati identificativi, CF, anamnesi, diagnosi, terapie, allegati | Art. 6(1)(b) esecuzione contratto di cura; Art. 6(1)(c) obblighi legali | **Art. 9(2)(h)** + **Art. 9(3)** (finalità di diagnosi/cura da professionista soggetto a segreto professionale) + Art. 75 D.Lgs. 196/2003 | **NO** (Provv. Garante n. 55 del 7/3/2019) | Obbligatoria informativa completa Art. 13 GDPR. |
| **Amministrazione, preventivi, pagamenti, fatturazione, assicurazioni** (`amm_*`, `den_ass_*`) | Dati fiscali, prestazioni sanitarie, polizze | Art. 6(1)(b) contratto; Art. 6(1)(c) obbligo fiscale/TS | **Art. 9(2)(h)** (gestione servizi sanitari) / **Art. 9(2)(a)** se trasmissione a fondi/assicurazioni terzi | **NO** per fatturazione/TS (salvo diritto di opposizione TS); **SÌ** per trasmissione a fondi sanitari terzi | `R-12`: zero scoring assicurativo. |
| **AI Scribe — registrazione audio, trascrizione e bozza visita** (`recordings`, `transcriptions`, `visits` bozza) | Voce (dato personale + contenuto sanitario), trascrizione testo | Art. 6(1)(b) (strumento di redazione) oppure Art. 6(1)(a) | **Art. 9(2)(h)** (tesi strumentale) vs **Art. 9(2)(a)** consenso esplicito (tesi prudenziale) `⚖️` | **Prudenzialmente SÌ (opt-in / consenso specifico o diritto di rifiuto documentato)** + informativa preventiva obbligatoria (`R-08`, L. 132/2025 artt. 7 c. 3 e 13 c. 2) | `KEEP_AUDIO=false` obbligatorio. Per **minori**: informativa e consenso da entrambi i genitori/tutore (L. 219/2017 art. 3; Art. 2-quinquies D.Lgs. 196/2003). Il rifiuto della registrazione **non può mai** pregiudicare la prestazione clinica. |
| **Agente chat e memoria** (`muse_chats`, `muse_chat_messages`, `muse_chats.riassunto`, `toof_ricordi`, `toof_preferenze`) | Query del clinico, estratti cartella, preferenze | Art. 6(1)(b)/(f) | **Art. 9(2)(h)** (solo se strettamente strumentale alla cura/gestione studio) | **NO** (se incluso nell'informativa generale di cura + informativa IA `R-08`) | Rischio minimizzazione (Art. 5(1)(c)): `toof_ricordi` e `riassunto` non devono duplicare o conservare dati sanitari oltre il necessario; prevedere TTL/cancellazione automatica. |
| **Promemoria appuntamenti** via email / SMS / WhatsApp (`den_messaggi`, `email_drafts`) | Nome/contatto, data e ora appuntamento (**zero dati clinici**) | Art. 6(1)(b) esecuzione prestazione / Art. 6(1)(a) per canale WhatsApp | **Nessun dato Art. 9 ammesso nel messaggio** | **SÌ consenso al canale** (prassi Garante per WhatsApp) | Divieto tecnico/template di inserire patologie, terapie o referti in chiaro su WhatsApp o email non cifrate. |
| **Recall / richiami igiene periodici o comunicazioni promozionali** (`den_lotti_messaggi`) | Contatti, data ultima igiene | **Art. 6(1)(a)** consenso (o soft-spam non applicabile a dati salute) | **Art. 9(2)(a)** se il richiamo rivela uno stato clinico specifico | **SÌ consenso esplicito e separato** (`den_consensi`), revocabile | Provv. Garante n. 55/2019: fidelizzazione/marketing richiedono sempre consenso specifico. |
| **Telemetria tecnica** (`toof_turni`) | Token, latenza, nomi tool (zero testo clinico) | Art. 6(1)(f) legittimo interesse (stabilità/billing) | N/A (nessun dato Art. 9) | **NO** | Verificare periodicamente che `toof_turni` e i log non catturino mai payload clinici o PII. |
| **Eval qualità e miglioramento prompt/modelli** (`eval_draft.py`) | Dati clinici / trascrizioni di test | **Art. 6(1)(a)** se dati reali (sconsigliato) / **Fuori GDPR** se dati sintetici o anonimizzati | **Art. 9(2)(a)** se reali (impraticabile B2B) / **Fuori GDPR** se anonimi | **VIETATO usare dati reali dei pazienti** | `eval_draft.py` (richiesto da `R-10`) deve girare **esclusivamente su dataset sintetici o rigorosamente anonimizzati** (Opinion WP216: irreversibilità). Zero training sui dati dei clienti. |

---

## 2. Registrazione audio in studio (AI Scribe): Pazienti e Lavoratori

### 2.1 Tutela dei pazienti (e minori)
1. **Informativa preventiva obbligatoria:** prima di avviare la registrazione in riunito, il paziente deve essere informato in modo chiaro e semplice (Art. 13 GDPR + Artt. 7 c. 3 e 13 c. 2 L. 132/2025, requisito `R-08`) che la visita viene trascritta da un sistema di IA per redigere la bozza della scheda clinica, che l'audio viene cancellato immediatamente dopo la trascrizione (`KEEP_AUDIO=false`) e che può opporsi senza alcuna conseguenza sulla cura.
2. **Natura del consenso (`⚖️`):** sebbene la redazione della cartella rientri nell'Art. 9(2)(h), la registrazione audio della voce in ambulatorio non è strettamente indispensabile per erogare la cura (il dentista può scrivere la cartella manualmente). Pertanto, la prassi più sicura davanti al Garante è **raccogliere un consenso/accettazione specifico in `den_consensi`** (con opt-out per singola visita) e disabilitare qualsiasi funzionalità di diarizzazione biometrica o archiviazione audio (`KEEP_AUDIO=false` imposto lato codice/configurazione in produzione).
3. **Minori:** per i pazienti minorenni la registrazione richiede l'informativa e il consenso dei genitori esercenti la responsabilità genitoriale (L. 219/2017 art. 3).

### 2.2 Tutela dei lavoratori: Art. 4 Statuto dei Lavoratori (L. 300/1970) + Art. 11 L. 132/2025 (`⚖️`)

Durante una visita odontoiatrica, oltre al dentista titolare e al paziente, sono normalmente presenti in stanza **dipendenti o collaboratori** (ASO — Assistente di Studio Odontoiatrico, igienisti dentali, odontoiatri collaboratori) le cui voci vengono captate dal microfono.

#### Quadro normativo applicabile
- **Art. 4, comma 1, L. 300/1970 (Statuto dei Lavoratori):** gli impianti audiovisivi e gli altri strumenti dai quali derivi **anche** la possibilità di controllo a distanza dell'attività dei lavoratori possono essere impiegati esclusivamente per esigenze organizzative/produttive, sicurezza o tutela del patrimonio, **previo accordo collettivo (RSA/RSU) o autorizzazione preventiva dell'Ispettorato Nazionale del Lavoro (INL)**. Il consenso individuale del lavoratore **non sostituisce** mai l'accordo sindacale o l'autorizzazione INL (orientamento consolidato Garante e INL).
- **Art. 4, comma 2, L. 300/1970:** la procedura autorizzativa non si applica agli *"strumenti utilizzati dal lavoratore per rendere la prestazione lavorativa"*. Tuttavia, la prassi INL e del Garante esclude che la **registrazione audio ambientale o continuativa** sia uno "strumento di lavoro", qualificandola come strumento ad alto rischio di controllo preterintenzionale.
- **Art. 4, comma 3, L. 300/1970:** le informazioni raccolte sono utilizzabili solo previa adeguata informazione ai lavoratori e nel rispetto del GDPR.
- **Art. 11 L. 23 settembre 2025, n. 132** (in vigore dal 10/10/2025): impone al datore di lavoro/committente di **informare preventivamente i lavoratori** sull'utilizzo di sistemi di IA, richiamando i casi e le modalità dell'**art. 1-bis del D.Lgs. 152/1997** (Decreto Trasparenza): finalità, logica di funzionamento, categorie di dati trattati, misure di controllo e sicurezza, divieto di discriminazione.

#### Analisi del rischio e configurazione tecnica per escludere/mitigare Art. 4 c. 1

| Modalità d'uso di AI Scribe | Rischio Art. 4 c. 1 L. 300/1970 | Requisiti obbligatori |
|---|---|---|
| **A. Dettatura post-visita del solo odontoiatra** (o in assenza di dipendenti subordinati) | **NULLO** (nessun lavoratore subordinato registrato) | Solo informativa paziente (se si dettano dati clinici) e informativa lavoratori Art. 11 L. 132/2025 se usata anche da dipendenti abilitati. |
| **B. Registrazione durante la visita con ASO/dipendenti presenti** | **MEDIO-ALTO** (`⚖️`): anche con audio cancellato subito, la trascrizione testuale salvata in `transcriptions` potrebbe teoricamente permettere al titolare di verificare ciò che l'ASO ha detto/fatto in stanza. | 1. **Avvio esclusivamente manuale per singola visita** (mai registrazione continua/automatica/ambientale);<br>2. **Indicatore visivo persistente** ("Registrazione in corso") ben visibile;<br>3. **`KEEP_AUDIO=false` non sovrascrivibile** (zero archivio audio ascoltabile ex post);<br>4. **Nessuna diarizzazione/etichettatura per dipendente** (nessun speaker-ID associato all'ASO);<br>5. **Zero reportistica/KPI di produttività o tempi sui lavoratori**;<br>6. **Divieto contrattuale di utilizzo disciplinare**;<br>7. **Informativa scritta lavoratori** (Art. 4 c. 3 L. 300/1970 + Art. 11 L. 132/2025 + Art. 13 GDPR). |

> **Conclusione operativa (`⚖️` — validazione giuslavorista obbligatoria prima di G3):**
> - In modalità **dettatura del solo medico** (o studio senza dipendenti), Art. 4 c. 1 non scatta.
> - In modalità **registrazione visita in presenza di ASO dipendenti**, le cautele tecniche di cui sopra (manual start, `KEEP_AUDIO=false`, zero diarizzazione, zero KPI dipendenti) sono **necessarie ma potrebbero non bastare** a escludere al 100% la richiesta di autorizzazione INL in caso di ispezione, perché la trascrizione resta leggibile dal datore di lavoro. Toof deve: (i) implementare tutte le garanzie tecniche di cui sopra di default; (ii) supportare esplicitamente la modalità "Dettatura post-visita"; (iii) avvisare contrattualmente lo studio che l'uso in presenza di personale dipendente richiede la verifica (ed eventuale istanza INL, gratuita/marca da bollo, gestita dallo studio o dal consulente del lavoro) prima dell'attivazione.

---

## 3. Fornitori AI e Cloud: Verifica ZDR, Residenza UE e Trasferimenti Extra-UE

### 3.1 Quadro giuridico sui trasferimenti Extra-UE e rischio CLOUD Act
- **Art. 44–49 GDPR:** i trasferimenti verso gli USA sono leciti tramite **EU-US Data Privacy Framework (DPF)** (Decisione di adeguatezza UE 2023/1795, per i fornitori certificati) o **Standard Contractual Clauses (SCC 2021/914)** accompagnate da **Transfer Impact Assessment (TIA)** e misure supplementari (Raccomandazioni EDPB 01/2020).
- **Rischio US CLOUD Act vs Art. 48 GDPR:** per i fornitori con capogruppo statunitense (OpenAI, Anthropic, AWS, Microsoft, Google, Vercel, Render, Supabase), le autorità USA possono teoricamente richiedere dati ovunque conservati se il fornitore detiene le chiavi tecniche di decifratura. L'EDPB ribadisce che un ordine unilaterale CLOUD Act non costituisce base giuridica valida ex Art. 48 GDPR.
- **Mitigazione tecnica per Art. 9 (dati sanitari):**
  1. **Residenza ed elaborazione garantite in UE** (EEA) per storage, DB, backup e inferenza AI;
  2. **Zero Data Retention (ZDR)** sui provider AI (nessuna persistenza di prompt/risposte, zero human review su abuse logs, zero training);
  3. **Pseudonimizzazione / minimizzazione** prima delle chiamate LLM (rimozione di nome, cognome, CF, contatti dove non necessari);
  4. Per **storage e DB primari**, preferire **cloud 100% europeo/sovereign** (Hetzner, OVHcloud, Scaleway, o AWS European Sovereign Cloud — GA dal 15/1/2026) oppure cifratura applicativa con chiavi gestite in UE (KMS/BYOK) se su hyperscaler USA.

### 3.2 Tabella Fornitori AI e Cloud (verificata al 2026-11-30)

#### A. Fornitori AI (LLM e STT)

| Fornitore | Residenza UE (Processing & Storage) | ZDR disponibile e a che tier | DPA / SCC / DPF | Verdetto per Art. 9 | Note / Costi extra |
|---|---|---|---|---|---|
| **OpenAI API Standard** (`api.openai.com`) | **NO** (processing/logs negli USA) | Solo su approvazione Sales (default: 30 gg abuse logs, no training) | DPA + SCC + DPF (verificare certificazione attiva) | **SCONSIGLIATO / VIETATO** (senza UE+ZDR) | Non garantisce residenza UE né ZDR di default; da sostituire in produzione. |
| **OpenAI API UE** (`eu.api.openai.com`) | **SÌ** (SEE + Svizzera: processing e storage in regione, su progetto creato ad hoc, irreversibile) | **SÌ, ma NON self-serve:** richiede approvazione **Sales / Enterprise** per ZDR e Data Residency (`eu.api.openai.com`) | DPA + SCC (US parent → rischio residuo CLOUD Act mitigato da ZDR) | **AMMESSO CON CONDIZIONI CONTRATTUALI** | Sovrapprezzo **+10%** su modelli usciti dal 5/3/2026 (es. `gpt-6.1-terra`, v. `ASSUNZIONI.md` §9). Bloccato fino ad approvazione scritta Sales di **UE + ZDR** (incl. `/v1/audio/transcriptions`). |
| **Anthropic API diretta** (`api.anthropic.com`) | **NO garantita** (infrastruttura primaria USA per API diretta) | **SÌ, solo su approvazione Sales** (commercial/enterprise; default: retention temporanea + safety classifiers) | DPA + SCC (Anthropic Ireland / US parent) | **SCONSIGLIATO** su API diretta (preferire via **AWS Bedrock UE**) | Per usare Claude su dati Art. 9 conviene passare da AWS Bedrock UE (ZDR nativo + residenza UE certa). |
| **Azure OpenAI (Microsoft)** (regioni UE: Italy North, Sweden Central, West Europe) | **SÌ** (EU Data Boundary; human review solo personale SEE se abuso attivo) | **SÌ via Modified Abuse Monitoring (MAM):** richiede modulo **Limited Access** approvato da Microsoft (`ContentLogging: false`) | Microsoft Products & Services DPA + SCC + DPF + EU Data Boundary | **AMMESSO CON CONDIZIONI CONTRATTUALI** | Nessun sovrapprezzo per MAM (solo approvazione Microsoft). Richiede gestione di risorse Azure; verificare disponibilità modelli target (`gpt-6.1-terra` / STT) in regione UE. |
| **AWS Bedrock** (regioni UE: `eu-central-1` Francoforte, `eu-south-1` Milano, `eu-west-3` Parigi) | **SÌ** (elaborazione in regione UE o profili cross-region strettamente UE) | **SÌ DI DEFAULT (tutti i tier):** non memorizza né logga prompt/risposte, zero accesso ai vendor dei modelli, zero training | AWS GDPR DPA + SCC + DPF + **CISPE Code of Conduct** (Bedrock incluso) | **AMMESSO SUBITO** (con DPA AWS accettato e logging disattivo) | Miglior profilo compliance out-of-the-box tra gli hyperscaler USA (ZDR nativo senza gate Sales). Copre Claude, Mistral, Llama, ecc. (non modelli OpenAI). |
| **Google Vertex AI** (regioni UE: `europe-west8` Milano, `europe-west1` Belgio, `eu`) | **SÌ** (solo usando endpoint regionali UE, non global) | **Condizionato:** default abusi fino a 90 gg; ZDR richiede **contratto Enterprise (CMA/invoiced billing)** + esenzione abuse monitoring + disattivazione caching implicito | Google Cloud CDPA + SCC + DPF | **AMMESSO CON CONDIZIONI CONTRATTUALI** | Più complesso ottenere ZDR formale rispetto a Bedrock; necessario accordo Enterprise con account team Google Cloud. |
| **Mistral AI** (`La Plateforme`, Parigi, FR) | **SÌ di default** (hosting e processing in SEE, società francese) | **SÌ su tier Pay-as-you-go** (abilitabile/richiedibile su organizzazione per endpoint stateless: chat, audio transcriptions, OCR; esclusi Files/Batch/Agents) | DPA UE (società francese, **fuori giurisdizione primaria US CLOUD Act**) | **AMMESSO SUBITO** (su Pay-as-you-go con ZDR attivo e solo endpoint stateless) | Unico provider API nativo UE; zero sovrapprezzi UE. Valutazione qualità italiana clinica demandata al filone `04`. |
| **Self-hosted su GPU UE** (Scaleway FR / OVHcloud FR-IT / Hetzner DE) | **SÌ 100% UE** (nessun sub-responsabile AI esterno) | **SÌ TOTALE** (controllo fisico/logico integrale, zero log esterni) | DPA UE (società UE, **zero CLOUD Act**; Scaleway e OVHcloud hanno certificazione **HDS**) | **AMMESSO SUBITO** | Massimo livello di sovranità dati. Costi fissi GPU e carico operativo valutati nei filoni `04` e `05`. |

#### B. Fornitori Cloud, Hosting e Infrastruttura (Attuali vs Alternative UE)

| Fornitore | Residenza UE | ZDR / Isolamento / Sanità | DPA / SCC / DPF | Verdetto per Art. 9 | Note / Costi extra |
|---|---|---|---|---|---|
| **Vercel** *(attuale frontend + `rewrites()` proxy API)* | **PARZIALE / CRITICA:** funzioni pinnabili in UE, ma la rete Edge globale, TLS termination e gateway/edge logs possono transitare/replicare fuori UE | Hobby/Pro **non adatti** a dati sanitari; BAA/HIPAA solo su piano **Enterprise** (costoso, custom). **Critico:** oggi `next.config.ts` fa `rewrites()` di TUTTE le chiamate API con dati Art. 9 attraverso Vercel! | DPA su Pro/Enterprise + DPF + SCC (US parent) | **SCONSIGLIATO / VIETATO come proxy dati Art. 9** (Ammesso solo se serve **asset statici UI senza dati sanitari**, con API dirette su dominio backend UE) | **Impatto diretto su `05`:** rimuovere `rewrites()` su Vercel facendo chiamare dal browser direttamente `api.toof.it` (su backend UE con CORS/cookie same-site), oppure spostare anche il frontend Next.js in UE (container su cloud UE). |
| **Render** *(attuale backend, Frankfurt)* | **SÌ per compute/DB** (`eu-central-1` Francoforte), ma control plane e gestione aziendale USA | Piano Free **VIETATO** in produzione (zero SLA/compliance). Workspace HIPAA/access-restricted solo su piani **Scale / Enterprise** | DPA + SCC + DPF (US parent) | **AMMESSO CON CONDIZIONI CONTRATTUALI** (solo piani pagati Scale/Pro+ con DPA firmato e zero PII nei log; valutare migrazione a cloud UE/hyperscaler in `05`) | Manca controllo granulare rete/KMS rispetto ad AWS/OVH/Scaleway; control plane USA. |
| **Supabase** *(attuale Postgres + Storage)* | **SÌ per DB/Storage** (se pinnato a regione AWS UE es. Francoforte), ma control plane/logs/edge possono coinvolgere infrastruttura USA | Piano Free **VIETATO**. SOC 2 Type II, cifratura at-rest; BAA solo su Team/Enterprise (non applicabile a GDPR puro). Oggi usato senza RLS. | DPA + SCC (US parent) | **AMMESSO CON CONDIZIONI CONTRATTUALI** (piano Pro/Team+ in regione UE, DPA firmato, RLS/isolamento tenant, backup UE) | Alternativa più pulita per `05`: Postgres gestito + Object Storage nativi su cloud UE (Hetzner/OVH/Scaleway/AWS UE) per ridurre la catena dei sub-responsabili. |
| **AWS UE** (Milano `eu-south-1`, Francoforte `eu-central-1`) / **AWS European Sovereign Cloud** (Brandeburgo, GA 15/1/2026) | **SÌ** (residenza totale UE; Sovereign Cloud ha entità UE, personale residente UE e separazione fisica/logica) | Isolamento totale, KMS/BYOK, CloudTrail, WORM S3 Object Lock, ISO 27001/27017/27018, qualificazione ACN | AWS GDPR DPA + SCC + DPF + CISPE (Sovereign Cloud: governance UE) | **AMMESSO SUBITO** | Riferimento enterprise; KMS per tenant e S3 Object Lock nativi per `R-05` e audit log. |
| **Azure UE** (Italy North) / **GCP UE** (Milano `europe-west8`) | **SÌ** (regioni Italia/UE) | Isolamento enterprise, KMS/CMEK, audit log immutabili, ISO 27001, qualificazione ACN | DPA + SCC + DPF | **AMMESSO SUBITO** | Equivalenti ad AWS UE; verificare costi e semplicità operativa in `05`. |
| **OVHcloud** (FR/IT/DE) | **SÌ 100% UE** (anche regione Milano/Gravelines/Francoforte) | **Certificato HDS** (Hébergeur de Données de Santé), ISO 27001/27017/27018/27701 | DPA UE (società francese, **immune da US CLOUD Act**) | **AMMESSO SUBITO** | Eccellente per dati Art. 9 e sovranità europea; disponibile anche con GPU UE. |
| **Scaleway** (FR/NL/PL — gruppo Iliad) | **SÌ 100% UE** (Parigi, Amsterdam, Varsavia) | **Certificato HDS** (incluse istanze CPU/GPU, Object & Block Storage), ISO 27001:2022 | DPA UE (società francese, **immune da US CLOUD Act**) | **AMMESSO SUBITO** | Ottimo per combinare Managed Postgres/S3 + eventuali GPU UE per self-hosting AI (`04`/`05`). |
| **Hetzner** (DE/FI) | **SÌ 100% UE** (Norimberga, Falkenstein, Helsinki) | ISO 27001, BSI C5 Type 2; **non** ha certificazione HDS né DB gestiti nativi (richiede gestione IaaS/K8s in casa) | DPA/AVV tedesco (società tedesca, **immune da US CLOUD Act**) | **AMMESSO SUBITO** (con gestione sicurezza/backup/KMS a carico di Toof) | Costo infrastrutturale più basso, ma carico operativo (DevOps/patching/backup) interamente su Toof (`05`). |

#### C. Connettori di comunicazione (riferimento per filone `05`)

| Fornitore | Residenza UE | Idoneità dati Art. 9 | DPA / SCC / DPF | Verdetto | Note |
|---|---|---|---|---|---|
| **Google Workspace (Gmail / Calendar API)** | Solo su tier Workspace con **Data Regions UE** (API transita su rete globale) | **Ammesso con cautele** su Workspace con CDPA accettato dallo studio; **sconsigliato** su account Gmail consumer gratuiti (`@gmail.com`) | CDPA + SCC + DPF (rapporto diretto Studio–Google) | **AMMESSO CON CONDIZIONI** | Vietato inviare referti/dati clinici in chiaro via email senza allegato cifrato (password su canale separato). |
| **Meta WhatsApp Business Cloud API** | **NO** (routing/decifratura e retention fino a 30 gg su server Meta USA/globali) | **VIETATO per dati sanitari Art. 9** (Meta dichiara non idoneità HIPAA e detiene chiavi di routing; prassi Garante vieta dati clinici su WhatsApp) | WhatsApp Business Data Processing Terms + DPF (Meta) | **AMMESSO SOLO PER PROMEMORIA PRIVI DI DATI SANITARI** | Solo data/ora/studio; consenso canale del paziente; mai patologie, terapie o referti. |

---

## 4. Misure tecniche di sicurezza (Art. 32 GDPR), Retention e DPIA

### 4.1 Misure tecniche obbligatorie (input diretto per filone `05`)
1. **Isolamento multi-tenant rigoroso:** oggi il codice è single-tenant (nessun `studio_id`, nessuna RLS, bucket unico). Per commercializzare multi-studio è obbligatorio garantire segregazione forte (DB separato per tenant oppure DB condiviso con `studio_id` + PostgreSQL RLS + test automatici anti-cross-tenant) e isolamento dello storage per prefisso/bucket con credenziali scoped per tenant.
2. **Cifratura in transito e a riposo:** TLS 1.2/1.3 obbligatorio (HSTS) su ogni tratta; AES-256 a riposo su DB, storage e backup; cifratura applicativa (KMS/envelope encryption, idealmente con **chiave dati per tenant / DEK** e master key su KMS UE) per segreti/token OAuth (già presente Fernet) e, in via raccomandata, per allegati e campi clinici sensibili (mitiga anche il rischio CLOUD Act su hyperscaler USA).
3. **Autenticazione forte (MFA):** obbligatoria (TOTP o WebAuthn/Passkey) per tutti gli utenti dello studio e per il personale amministrativo/DevOps di Toof; session timeout per inattività (es. 15–30 min in ambulatorio condiviso), password Argon2 (già presente) con policy robusta.
4. **Controllo accessi basato sui ruoli (RBAC):** superare il modello attuale binario (`admin`/`membro`). Definire almeno 4 profili in base al principio di necessità (Art. 5(1)(c), Provv. Garante 331/2015): **Titolare/Direttore Sanitario**, **Odontoiatra/Igienista**, **ASO**, **Segreteria/Amministrazione** (quest'ultima limitata ad agenda, anagrafica, fatturazione e messaggistica, senza accesso ai dettagli clinici/trascrizioni salvo autorizzazione esplicita).
5. **Audit log immutabili degli accessi sanitari:** in linea con il **Provv. Garante n. 331/2015** (Dossier sanitario, parametro di riferimento tecnico in Italia), ogni operazione sulla cartella del paziente — **inclusa la sola lettura/consultazione** — deve generare un record immutabile (append-only / WORM) con: `user_id`, `tenant_id`, `patient_id`, timestamp UTC, tipo operazione (`VIEW`, `CREATE`, `UPDATE`, `EXPORT`, `DELETE`, `APPROVE`), IP/dispositivo. Conservazione **minimo 24 mesi** + meccanismo di alert per accessi anomali (es. export massivi o consultazioni fuori orario).
6. **Sanificazione log applicativi e osservabilità:** zero dati sanitari, trascrizioni o PII nei log applicativi/APM. **Fix immediato sul prototipo:** rimuovere il logging in chiaro degli indirizzi email in `services/muse.py:546` (`00-codebase-snapshot.md` §5).
7. **Minimizzazione e pseudonimizzazione verso LLM:** prima di inviare un contesto all'LLM (es. generazione bozza da trascrizione o riassunto), strippare gli identificativi diretti non necessari (nome, cognome, codice fiscale, email, telefono) sostituendoli con segnaposto temporanei (`[PAZIENTE]`) re-idratati lato backend.
8. **Backup, resilienza e Data Breach (Artt. 32–34 GDPR):** backup giornalieri cifrati in regione UE con test periodico di ripristino documentato (almeno trimestrale); procedura di Incident Response con notifica da Toof allo studio **entro 24 ore** dalla scoperta (per rispettare la finestra di **72 ore** verso il Garante ex Art. 33).
9. **Patch management e Penetration Test (`R-10` + Art. 32):** scansione automatica vulnerabilità dipendenze (SCA/SAST in CI), SLA di patching (critiche ≤ 72h, alte ≤ 14 gg), e **Penetration Test (web + API + isolamento tenant)** eseguito da soggetto terzo indipendente prima del lancio multi-tenant (M2) e ripetuto annualmente (o a ogni modifica architetturale maggiore).

### 4.2 Tabella dei tempi di conservazione (Retention)

| Categoria di dato / Tabella | Tempo di conservazione | Fonte / Razionale giuridico | Modalità a scadenza |
|---|---|---|---|
| **Cartella clinica ambulatoriale** (`patients`, `visits` approvate, `stati_dentali`, `pc_*`, `documents` clinici, `den_consensi`) | **10 anni dall'ultima prestazione** (configurabile oltre dal Titolare in caso di contenzioso) | Art. 2946 c.c. (prescrizione ordinaria responsabilità contrattuale L. 24/2017); la Circolare Min. Sanità 19/12/1986 (conservazione illimitata) riguarda i soli ricoveri ospedalieri, non gli studi privati | Cancellazione sicura o anonimizzazione su istruzione Titolare |
| **Documentazione radiografica / imaging** (se conservata dallo studio) | **Minimo 10 anni** | D.M. 14 febbraio 1997 (se non consegnata in originale al paziente) | Cancellazione sicura |
| **Versioning immutabile bozze/approvazioni (`R-05`) e trascrizioni collegate** (`transcriptions`, storico versioni `visits`) | **10 anni dall'approvazione** | Allineamento a cartella clinica + termine di decadenza **10 anni D.Lgs. 211/2026** (responsabilità da prodotto software) e prova medico-legale L. 24/2017 | Archivio WORM/cold storage cifrato ad accesso ristretto, poi purge |
| **Log tecnici di disclosure / versioni modello e prompt** (`R-05`, `R-10`) | **10 anni** | D.Lgs. 211/2026 (onere disclosure giudiziale e tracciabilità difettosità) | Purge automatico a scadenza |
| **File audio AI Scribe** (`audio/` in bucket/disco) | **0 giorni** (cancellazione immediata post-trascrizione; TTL max **24 ore** se job in errore) | Art. 5(1)(c)-(e) GDPR (minimizzazione) + mitigazione Art. 4 L. 300/1970 | Hard delete automatico (`KEEP_AUDIO=false` forzato in prod) |
| **Fatture, preventivi accettati, pagamenti, invii TS** (`amm_*`) | **10 anni** | Art. 2220 c.c. e normativa fiscale (approfondito in filone `03`) | Conservazione a norma / purge |
| **Chat agente e memoria** (`muse_chats`, `muse_chat_messages`, `toof_ricordi`) | **12–24 mesi** (default 12 mesi, configurabile dallo studio) | Art. 5(1)(e) GDPR: evitare duplicazione indefinita di dati sanitari fuori cartella | Purge automatico schedulato |
| **Messaggi e bozze email** (`den_messaggi`, `email_drafts`, `den_risposte_messaggi`) | **24 mesi** (salvo allegati contrattuali/preventivi: 10 anni) | Art. 5(1)(e) GDPR | Purge automatico schedulato |
| **Audit log accessi sanitari** (`audit_log`) | **Minimo 24 mesi** (consigliato 24–36 mesi) | Provv. Garante n. 331/2015 (Linee guida Dossier sanitario) | Rotazione WORM e purge |
| **Backup di sistema** | **30–90 giorni** (rolling) | Art. 32 GDPR (disponibilità/resilienza) | Sovrascrittura ciclica + crypto-shredding per cancellazioni Art. 17 |

### 4.3 DPIA (Art. 35 GDPR) e Nomina DPO (Art. 37 GDPR)

- **DPIA (Valutazione d'Impatto sulla Protezione dei Dati):**
  - **È obbligatoria?** **SÌ.** Ai sensi dell'Art. 35 GDPR, delle Linee guida **WP248 rev.01** (EDPB) e del **Provv. Garante n. 467 dell'11/10/2018** (Allegato 1), il trattamento con Toof cumula almeno **tre criteri di rischio elevato**: (i) dati sanitari Art. 9; (ii) soggetti vulnerabili (pazienti, minori, dipendenti — punto 4 Provv. 467/2018); (iii) **uso di nuove tecnologie / intelligenza artificiale** (punto 6 Provv. 467/2018) con registrazione vocale.
  - **Chi deve farla?** L'obbligo giuridico grava sullo **studio dentistico (Titolare)**. Tuttavia, ex Art. 28(3)(f) GDPR, Toof deve assistere il Titolare fornendo una **DPIA-template precompilata** (descrizione tecnica dei flussi, architettura, misure di sicurezza, sub-responsabili, valutazione rischi AI Scribe) che lo studio completa e sottoscrive prima della messa in produzione.
- **DPO / RPD (Responsabile della Protezione dei Dati — Art. 37 GDPR + WP243 rev.01):**
  - **Per lo studio dentistico:** NON obbligatorio per il singolo odontoiatra monoprofessionale (Considerando 91 GDPR; Provv. Garante n. 55/2019); obbligatorio per cliniche/strutture complesse o gruppi che trattano dati sanitari su larga scala.
  - **Per Toof (Responsabile del trattamento):** l'Art. 37(1)(c) si applica **anche ai Responsabili** le cui attività principali consistono nel trattamento **su larga scala** di dati Art. 9. Aggregando i pazienti di decine/centinaia di studi dentistici sulla propria piattaforma SaaS, Toof rientra pienamente nella nozione di "larga scala" (WP243 rev.01):
    - *Fase pilota (1–10 studi):* zona grigia, designazione fortemente raccomandata;
    - *Fase commerciale multi-tenant (≥ 50 studi, e a fortiori 200 / 1.000 studi):* **OBBLIGATORIO per legge** nominare un DPO (esterno in outsourcing o interno) e comunicarne i dati al Garante.

---

## 5. Normative correlate (Impatto reale su Toof)

| Normativa | Applicabilità reale a Toof | Scadenze chiave | Obblighi tecnici/organizzativi concreti |
|---|---|---|---|
| **ISO/IEC 27001** | **NON obbligatoria per legge** per vendere a studi dentistici privati non accreditati SSN (Art. 32 GDPR non impone certificazioni). **Forte leva commerciale** per grandi cliniche/gruppi. Diventa **OBBLIGATORIA** (con 27017, 27018 e ISO 9001) solo se Toof intende vendere a strutture pubbliche/accreditate SSN (Qualificazione Cloud PA — ACN). | Nessuna scadenza legale per mercato privato | Adottare controlli allineati a ISO 27001/27701 fin da subito; certificazione formale rimandabile a fase di scala (200+ studi) o ingresso PA/accreditati. |
| **NIS2** (Dir. UE 2022/2555; **D.Lgs. 4/9/2024, n. 138**) | I fornitori di **cloud computing (incluso SaaS)** rientrano nell'Allegato I, ma si applica la regola dimensionale (*size-cap*): obbligo diretto solo per **medie/grandi imprese** (≥ 50 dipendenti e fatturato/bilancio > 10 M€), salvo designazione eccezionale ACN (Art. 3 c. 4–5). **Toof micro/piccola impresa è esclusa dall'obbligo diretto**, ma esposta a **requisiti indiretti di supply-chain** se vende a grandi gruppi sanitari soggetti a NIS2. | Censimento annuale ACN (1 gen–28 feb) solo se si superano le soglie o su notifica ACN | Monitorare la soglia dimensionale; predisporre gestione incidenti con pre-allarme **24h** e sicurezza supply-chain per soddisfare eventuali clienti NIS2. |
| **Cyber Resilience Act — CRA** (Reg. UE 2024/2847) | **NON APPLICABILE** a Toof fintanto che resta **pure SaaS** via browser. Il Considerando 11–12 e l'Art. 3(2) escludono i servizi cloud/SaaS puri, includendo solo le *remote data processing solutions* indispensabili al funzionamento di un prodotto digitale/software installato. Avendo escluso l'agente locale (`D-002`), Toof è fuori perimetro. | 11/9/2026 (segnalazione vulnerabilità); 11/12/2027 (piena applicazione) — **solo se si introduce software installabile/app nativa** | Nessun obbligo CRA in architettura pure SaaS. Rivalutare obbligatoriamente prima di rilasciare eventuali app desktop/mobile native o agenti locali. |
| **EU Data Act** (Reg. UE 2023/2854 — Capo VI, Artt. 23–31) | **PIENAMENTE APPLICABILE** a Toof come fornitore di servizi di elaborazione dati (SaaS). | **12/9/2025 (GIÀ IN VIGORE):** obblighi di switching e portabilità; **12/1/2027 (IMMINENTE):** divieto assoluto di *switching charges* / egress fees (Art. 29). | 1. Clausole contrattuali di switching (preavviso max 2 mesi, transizione 30 gg, cancellazione completa post-uscita);<br>2. **Funzione tecnica di export integrale per tenant** (DB + allegati/documenti + storico visite) in formato strutturato aperto (JSON/CSV + PDF/ZIP) a **costo zero** dal 12/1/2027. |

---

## 6. Requisiti numerati Privacy e Sicurezza (`P-01` – `P-20`)

| ID | Requisito | Fonte | MUST/SHOULD | Via | ⚖️ |
|---|---|---|---|---|---|
| **P-01** | **DPA Art. 28 + registro sub-responsabili** con preavviso modifiche ≥ 30 gg e divieto assoluto di training/riuso dati | GDPR Art. 28 | MUST | contratto | ⚖️ |
| **P-02** | **Residenza dati 100% UE** per DB, storage, backup e inferenza AI; rimuovere il transito di dati Art. 9 attraverso proxy Edge extra-UE (es. `rewrites()` Vercel) | GDPR Capo V (Artt. 44–49); EDPB 01/2020 | MUST | infra/codice | |
| **P-03** | **Zero Data Retention (ZDR) contrattuale** sui provider AI prima di inviare dati reali (OpenAI UE+ZDR approvato Sales, oppure AWS Bedrock UE, Azure OpenAI UE+MAM, Mistral UE+ZDR, o self-hosted UE) | GDPR Artt. 5(1)(e), 28, 32 | MUST | contratto/infra | |
| **P-04** | **Isolamento multi-tenant forte** (DB per tenant oppure `studio_id` + PostgreSQL RLS + storage prefissato per tenant + test automatici anti-leak) | GDPR Art. 32 | MUST | codice/infra | |
| **P-05** | **Cifratura TLS 1.3 in transito e AES-256 a riposo** (DB, storage, backup) + cifratura applicativa segreti/token (KMS UE) | GDPR Art. 32 | MUST | infra/codice | |
| **P-06** | **MFA obbligatoria** (TOTP/WebAuthn) per utenti studio e admin Toof + session timeout di inattività | GDPR Art. 32 | MUST | codice | |
| **P-07** | **RBAC granulare per profilo di studio** (Titolare/Direttore Sanitario, Clinico, ASO, Segreteria) con principio del minimo privilegio | GDPR Artt. 5(1)(c), 32; Provv. Garante 331/2015 | MUST | codice | |
| **P-08** | **Audit log immutabili (WORM/append-only)** di tutti gli accessi e consultazioni cartella paziente, conservati **≥ 24 mesi**, con alert anomalie | GDPR Art. 32; Provv. Garante 331/2015 | MUST | codice/infra | |
| **P-09** | **Sanificazione totale dei log applicativi:** zero dati sanitari o PII in log/APM; correggere `services/muse.py:546` | GDPR Artt. 5(1)(c), 32 | MUST | codice | |
| **P-10** | **`KEEP_AUDIO=false` bloccato in produzione:** cancellazione immediata file audio post-trascrizione e auto-purge TTL ≤ 24h per job falliti | GDPR Art. 5(1)(c)-(e); Art. 4 L. 300/1970 | MUST | codice/infra | |
| **P-11** | **Guardrail AI Scribe anti-controllo lavoratori:** avvio esclusivamente manuale per singola visita, indicatore visivo "REC", zero diarizzazione dipendenti, zero KPI lavoratori, supporto modalità "Dettatura solo medico" | Art. 4 L. 300/1970; Art. 11 L. 132/2025 | MUST | codice/processo | ⚖️ |
| **P-12** | **Gestione consensi granulari in `den_consensi`:** registrazione separata di informativa cura/IA (`R-08`), registrazione Scribe (e genitori per minori), canale WhatsApp, recall/marketing | GDPR Artt. 6, 7, 9; Provv. Garante 55/2019; L. 132/2025 | MUST | codice | ⚖️ |
| **P-13** | **Divieto dati sanitari su WhatsApp/email in chiaro:** template promemoria bloccati su soli dati logistici (data/ora/studio); eventuale invio documenti clinici via email solo se cifrati con password su canale separato | GDPR Art. 32; prassi Garante | MUST | codice/processo | |
| **P-14** | **Policy di retention automatica e archivio WORM 10 anni** per cartella clinica, versioning `R-05` e log disclosure D.Lgs. 211/2026; purge automatico chat/memoria (12–24 mesi) e messaggi (24 mesi) | GDPR Art. 5(1)(e); Art. 2946 c.c.; D.Lgs. 211/2026 | MUST | codice/infra | |
| **P-15** | **`eval_draft.py` solo su dati sintetici o rigorosamente anonimizzati** (divieto di usare dati reali di pazienti per test/tuning) | GDPR Artt. 5, 9; WP216 | MUST | processo/codice | |
| **P-16** | **Procedura Data Breach (notifica Toof→Studio ≤ 24h)**, backup cifrati UE con test di ripristino periodico e **patch management** (SLA critiche ≤ 72h, SCA in CI, collegato a `R-10`) | GDPR Artt. 32, 33, 34; D.Lgs. 211/2026 | MUST | processo/infra | |
| **P-17** | **Export integrale per tenant a costo zero (EU Data Act):** esportazione self-service/assistita di DB + allegati + storico in formato aperto (JSON/CSV/PDF) e clausole switching (30 gg) | Reg. UE 2023/2854 Capo VI (Artt. 23–31) | MUST | codice/contratto | |
| **P-18** | **Kit documentale privacy + DPIA-template precompilata** da consegnare allo studio all'onboarding (incl. informativa lavoratori Art. 11 L. 132/2025) | GDPR Artt. 13, 28, 35; Provv. Garante 467/2018; L. 132/2025 | MUST | processo/contratto | ⚖️ |
| **P-19** | **Nomina DPO (RPD) per Toof** (comunicazione al Garante) prima della scala commerciale multi-tenant (M2 / ≥ 50 studi; raccomandato già in M1) | GDPR Art. 37(1)(c); WP243 rev.01 | MUST (M2) / SHOULD (M1) | processo | ⚖️ |
| **P-20** | **Pseudonimizzazione automatica PII prima dell'LLM** + **cifratura per tenant con chiavi KMS UE (BYOK/HYOK)** + **Penetration Test annuale** da terza parte | GDPR Art. 32; EDPB 01/2020 | SHOULD (Pentest: **MUST pre-M2**) | codice/infra/processo | |

---

## 7. Indice del Kit Documentale Privacy Minimo da Consegnare allo Studio

1. **DPA (Accordo Nomina Responsabile del Trattamento ex Art. 28 GDPR)** con allegati: (a) descrizione trattamenti e retention; (b) misure tecniche e organizzative (TOMs ex Art. 32); (c) elenco aggiornato dei sub-responsabili e relative sedi/garanzie.
2. **DPIA-Template precompilata (Art. 35 GDPR)** specifica per uso gestionale cloud + AI Scribe + Agente Toof, pronta per la personalizzazione e firma del Titolare (studio).
3. **Modello Informativa Privacy Pazienti (Art. 13 GDPR)** coordinato con **Informativa preventiva IA (L. 132/2025 artt. 7 c. 3 e 13 c. 2, `R-08`)** + **Moduli consenso separati** (registrazione AI Scribe + versione minori, canale WhatsApp, recall/marketing).
4. **Modello Informativa Lavoratori e Collaboratori** (Art. 13 GDPR + Art. 4 c. 3 L. 300/1970 + **Art. 11 L. 132/2025** / Art. 1-bis D.Lgs. 152/1997) + nota operativa sull'eventuale istanza INL per uso Scribe in presenza di dipendenti (`⚖️`).
5. **Scheda di sicurezza, SLA Data Breach (≤ 24h) e guida operativa** (gestione credenziali/MFA, profili RBAC, procedura diritti interessati Art. 15–22, procedura export/switching EU Data Act).
6. **Registro interno di Toof (Responsabile ex Art. 30(2) GDPR)** + Transfer Impact Assessment (TIA) se presenti sub-responsabili a capogruppo USA.

---

## 8. Stima oggettiva dei costi di compliance, privacy e sicurezza (per filone `07`)

Valori in **euro IVA esclusa**, basati su range di mercato italiani 2025–2026 per PMI/startup SaaS sanitarie. Non includono le ore di sviluppo interno (stimate in `06`) né le voci già conteggiate nel filone `01` (validazione MDR/AI Act e polizza RC Prodotto).

### 8.1 Costi una tantum (setup pre-lancio / M1–M2)

| Voce | Range (€ IVA escl.) | Milestone | Note |
|---|---|---|---|
| **Validazione legale privacy + giuslavorista (`⚖️`)** (Art. 4 L. 300/1970, Art. 11 L. 132/2025, base giuridica Scribe, TIA) | **3.000 – 7.000 €** | M1 (pre-pilota) | Integrabile con il budget legale di `01` se affidato allo stesso studio legale |
| **Redazione Kit Documentale Privacy + DPA + DPIA-template + Registro Art. 30** | **3.500 – 8.000 €** | M1 (pre-pilota) | Include allegato TOMs, informative pazienti/lavoratori e clausole Data Act |
| **Penetration Test iniziale** (Web App + API + verifica isolamento multi-tenant, terza parte indipendente) | **4.000 – 9.000 €** | M2 (pre-multi-tenant) | Obbligatorio prima di scalare su più studi (`P-20`) |
| **Totale una tantum (obbligatorio M1–M2)** | **10.500 – 24.000 €** | — | — |
| *(Opzionale / solo se PA o grandi cliniche)* **Setup & Certificazione ISO/IEC 27001** (consulenza + audit ente accreditato) | *12.000 – 25.000 €* | M3+ (opzionale) | Non obbligatoria per legge per studi privati; +5–8 k€ se si aggiungono 27017/27018/ACN |

### 8.2 Costi ricorrenti annui (per scenario di scala)

| Voce | 10 studi (M1) | 50 studi (M2) | 200 studi (M3) | 1.000 studi | Note |
|---|---|---|---|---|---|
| **DPO esterno in outsourcing** (Art. 37 GDPR, inclusa gestione audit/DPIA/richieste) | 0 € *(oppure 2.400–4.000 € volontario)* | **3.000 – 6.000 €/anno** | **5.000 – 9.000 €/anno** | **8.000 – 15.000 €/anno** | Obbligatorio da M2 (`P-19`); canone cresce col numero di studi/audit clienti |
| **Penetration Test annuale & Vulnerability Assessment** | 0 € *(coperto da setup M2)* | **4.000 – 7.000 €/anno** | **6.000 – 12.000 €/anno** | **10.000 – 18.000 €/anno** | Rinnovo annuale + re-test post-release maggiori |
| **Manutenzione legale privacy / aggiornamenti DPA, TIA, sub-responsabili** | **1.000 – 2.000 €/anno** | **1.500 – 3.000 €/anno** | **2.500 – 5.000 €/anno** | **4.000 – 8.000 €/anno** | Adeguamento provvedimenti Garante / nuovi connettori |
| **Totale ricorrente annuo (obbligatorio)** | **1.000 – 6.000 €/anno** | **8.500 – 16.000 €/anno** | **13.500 – 26.000 €/anno** | **22.000 – 41.000 €/anno** | Esclusa ISO 27001 opzionale (*3.000–6.000 €/anno* di mantenimento/sorveglianza) |
