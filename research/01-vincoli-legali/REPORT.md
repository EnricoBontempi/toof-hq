# 01 — Vincoli legali bloccanti · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `00-codebase-snapshot.md` (2026-11-29), `ASSUNZIONI.md` v1  
**Legenda:** `⚖️` = punto che richiede validazione finale da parte di un avvocato regolatorio / medico-legale prima del rilascio commerciale (Gate 1 / Gate 3).

---

## 1. Sintesi del quadro normativo al 30 novembre 2026

Per un gestionale odontoiatrico AI-native con AI Scribe e agente operativo destinato al mercato italiano, convergono quattro corpi normativi con impatto diretto sull'architettura di prodotto, sui prompt, sull'interfaccia e sulla responsabilità civile:

1. **Regolamento (UE) 2017/745 (MDR)** sui dispositivi medici, letto attraverso la guida **MDCG 2019-11 rev.1** (pubblicata nel giugno 2025) e la guida congiunta **MDCG 2025-6 / AIB 2025-1** sull'interazione MDR–AI Act. È il vincolo a maggiore impatto economico e temporale: il passaggio in Classe IIa comporta 12–24 mesi di certificazione con Organismo Notificato e trasforma automaticamente il sistema in IA ad alto rischio ex AI Act.
2. **Regolamento (UE) 2024/1689 (EU AI Act)**, come modificato dal **Regolamento (UE) 2026/1744 (Digital Omnibus on AI)**, entrato in vigore il **27 luglio 2026**. Alla data odierna (30 novembre 2026) sono **già pienamente in vigore** i divieti (art. 5), l'alfabetizzazione IA (art. 4, dal 2/2/2025), gli obblighi sui modelli GPAI (dal 2/8/2025) e gli **obblighi di trasparenza (art. 50, dal 2/8/2026)**; sono state invece differite le scadenze per i sistemi ad alto rischio (Allegato III al **2 dicembre 2027**; Allegato I — inclusi i dispositivi medici — al **2 agosto 2028**).
3. **Legge 23 settembre 2025, n. 132** (Legge italiana sull'IA, GU n. 223 del 25/9/2025, in vigore dal **10 ottobre 2025**), che impone obblighi specifici **già vigenti** per l'ambito sanitario (art. 7) e per le professioni intellettuali (art. 13): ruolo esclusivamente ausiliario dell'IA, decisione clinica riservata al sanitario, **informativa preventiva chiara, semplice ed esaustiva al paziente**, e verifica/aggiornamento periodico dei sistemi.
4. **Responsabilità da prodotto e sanitaria:** l'Italia ha recepito la **Direttiva (UE) 2024/2853** con il **D.Lgs. 6 novembre 2026, n. 211** (GU n. 272 del 21/11/2026, in vigore dal **6 dicembre 2026**, applicabile ai prodotti immessi sul mercato dal **9 dicembre 2026**), riformando gli artt. 114–127 del Codice del Consumo. Il **software** (inclusi gli aggiornamenti di sicurezza e i sistemi con capacità di apprendimento/IA) è espressamente qualificato come **prodotto** soggetto a responsabilità oggettiva verso il danneggiato, con ordine giudiziale di esibizione prove e presunzioni di difettosità. Tale regime coesiste con la **Legge Gelli-Bianco (L. 24/2017)** sulla responsabilità dello studio e dell'odontoiatra.

---

## 2. MDR (Regolamento UE 2017/745) e MDCG 2019-11 rev.1

### 2.1 Quadro giuridico di qualificazione e classificazione

Ai sensi dell'**art. 2, par. 1, del Regolamento (UE) 2017/745 (MDR)**, il software è un dispositivo medico (*Medical Device Software — MDSW*) quando è destinato dal fabbricante a essere impiegato sull'uomo, da solo o in combinazione, per una o più finalità mediche specifiche (diagnosi, prevenzione, monitoraggio, previsione, prognosi, trattamento o attenuazione di malattie, lesioni o disabilità).

La guida **MDCG 2019-11 rev.1 (giugno 2025)** chiarisce due principi decisivi per Toof:
- **Principio di esclusione (Decision Step 3):** il software la cui azione sui dati è **strettamente limitata a archiviazione (*storage*), conservazione (*archiving*), comunicazione, ricerca semplice (*simple search*) o compressione senza perdita** NON è un dispositivo medico. Rientrano inoltre fuori dal perimetro MDR i software strettamente amministrativi (agenda, fatturazione, gestione anagrafica).
- **Centralità della Destinazione d'uso (*Intended Purpose*) e software modulare:** la rev.1 del giugno 2025 elimina il concetto obsoleto di "stand-alone software", integra espressamente i software con IA (*MDAI*) e disciplina i **sistemi modulari**: se un applicativo contiene moduli non-medici (es. agenda, fatturazione) e moduli che svolgono azioni mediche sui dati a beneficio del singolo paziente, la qualificazione si applica al modulo medico e ai moduli che ne influenzano sicurezza e prestazioni.

Quando un software supera la soglia di qualificazione e diventa MDSW, scatta l'**Allegato VIII, Regola 11** dell'MDR:
- **Regola 11a (Classe IIa minimo):** *"Il software destinato a fornire informazioni utilizzate per prendere decisioni a fini diagnostici o terapeutici rientra nella classe IIa"*, salendo in **Classe IIb** se tali decisioni possono causare un grave deterioramento dello stato di salute o un intervento chirurgico, e in **Classe III** in caso di morte o deterioramento irreversibile.
- **Regola 11b (Classe IIa / IIb):** monitoraggio di processi fisiologici (non pertinente a Toof).
- **Regola 11c (Classe I):** *"Tutti gli altri software rientrano nella classe I"*.

### 2.2 Posizionamento degli AI Scribe in UE e irrigidimento regolatorio 2025–2026 ⚖️

Il mercato europeo degli AI Scribe (ambient voice technologies) mostra al novembre 2026 una **spaccatura netta** tra due strategie, fortemente condizionata dalle azioni di sorveglianza del 2025–2026:

1. **Orientamento restrittivo delle autorità (caso Läkemedelsverket, maggio 2026):** l'Autorità competente svedese (*Läkemedelsverket*) ha condotto un'ispezione mirata di sorveglianza del mercato sugli AI medical scribe. La conclusione ufficiale (maggio 2026) è stata netta: quando un AI Scribe ascolta la visita e **sintetizza/struttura note cliniche destinate a confluire nella cartella sanitaria e a guidare decisioni di cura successive**, non solo si qualifica come MDSW, ma l'autocertificazione in **Classe I (Regola 11c) è inadeguata**; il software ricade nella **Regola 11a → minimo Classe IIa**, con obbligo di valutazione da parte di un Organismo Notificato.
2. **Chi ha scelto la via MDR Classe IIa:** player come **Tandem Health** hanno abbandonato l'autocertificazione Classe I e ottenuto la **marcatura CE MDR Classe IIa** tramite Organismo Notificato per il proprio AI Scribe e Coding Assistant, posizionandolo come infrastruttura clinica certificata. Altri operatori (es. Heidi Health, Nabla, Tortus) differenziano le funzionalità per giurisdizione o stanno percorrendo iter di certificazione per i mercati europei più esigenti.
3. **Chi resta fuori dall'MDR (perimetro "non-MDSW"):** resta giuridicamente difendibile il posizionamento **extra-MDR** **solo** se lo strumento è progettato, limitato tecnicamente e commercializzato rigorosamente come **strumento di trascrizione vocale fedele e formattazione redazionale/amministrativa** di ciò che il professionista detta o enuncia esplicitamente, **senza** sintesi clinica inferenziale, **senza** estrazione automatica di diagnosi/codici clinici/piani terapeutici, e con **revisione e responsabilità editoriale integrale del clinico** prima che il testo entri nella cartella definitiva.

> **Valutazione oggettiva del rischio per Toof (`⚖️` ALTO):** nel prototipo attuale (`00-codebase-snapshot.md`), l'AI Scribe genera automaticamente le sezioni strutturate della visita (`visits.sezioni`, `DRAFT_SYSTEM_PROMPT`) e l'agente dispone di `proponi_sezione` e `pc_proposte_visita`. Questa è la **zona grigia a più alto rischio MDR** dell'intera piattaforma. Anche se in Italia il Ministero della Salute non ha ancora pubblicato una circolare ad hoc sugli AI Scribe analoga a Läkemedelsverket, l'orientamento MDCG 2019-11 rev.1 (giugno 2025) e il precedente svedese creano un rischio concreto di riqualificazione qualora Toof superi il confine della mera trascrizione/formattazione fedele. È quindi **indispensabile** (a) applicare i paletti tecnici e contrattuali `R-01`–`R-06`, (b) isolare modularmente lo Scribe (`R-14`) e (c) acquisire parere scritto di un avvocato regolatorio MDR prima del lancio commerciale (`⚖️`).

### 2.3 Matrice Funzione Toof → Regime applicabile

*(Versione sintetica; dettaglio esteso con riferimenti puntuali al codice in `MATRICE-FUNZIONI.md`)*

| # | Funzione Toof (da `00-codebase-snapshot.md`) | Tabelle / Moduli coinvolti | Regime MDR (2017/745 + MDCG 2019-11 rev.1) | Regime EU AI Act (2024/1689 + 2026/1744) | Condizione per restare Extra-MDR | Requisiti | ⚖️ |
|---|---|---|---|---|---|---|---|
| 1 | **AI Scribe — Registrazione audio e trascrizione verbale** | `RecordBar.tsx`, `POST /recordings`, `/stt`, `gpt-transcribe`, `transcriptions` | **Extra-MDR** (trascrizione vocale pura) | **Rischio minimo / limitato** (Art. 4, Art. 50) | Solo conversione speech-to-text fedele senza interpretazione clinica; audio cancellato post-trascrizione (`KEEP_AUDIO=false`). | R-01, R-07, R-08, R-09 | |
| 2 | **AI Scribe — Compilazione bozza cartella clinica strutturata** | `DRAFT_SYSTEM_PROMPT`, `visits.sezioni`, `visits.punti_incerti`, `approvata_il/da` | **ZONA GRIGIA AD ALTO RISCHIO MDR** (potenziale Classe IIa, Regola 11a se sintetizza/inferisce dati clinici) | **Rischio limitato** (Art. 50) se Extra-MDR; **Alto Rischio (Allegato I)** se MDR Classe IIa | Limitare il prompt alla sola strutturazione redazionale fedele di quanto detto dal clinico; zero inferenze/diagnosi; HITL vincolante e versioning; isolamento modulare. | R-01, R-02, R-04, R-05, R-06, R-07, R-14, R-15 | ⚖️ |
| 3 | **Odontogramma e stati dentali** | `stati_dentali` → `patients.id` | **Extra-MDR** (se inserimento manuale o trascrizione fedele di dettato FDI) | **Fuori AI Act** (se manuale) o **Rischio limitato** (se da dettato) | Vietato popolare `stati_dentali` da analisi immagini o calcolare score di rischio/carie/parodontali automatici. | R-01, R-02, R-04 | |
| 4 | **Piani di cura** | `pc_piani`, `pc_cure`, `pc_eventi_cura`, `pc_proposte_visita` | **Extra-MDR** (solo se redazione/pianificazione manuale del dentista) → **MDR Classe IIa** se l'IA propone cure | **Fuori AI Act** (manuale) / **Alto Rischio** se MDSW | `pc_proposte_visita` e i piani di cura devono essere esclusivamente amministrativi/organizzativi o redatti dal dentista; vietato generare o suggerire terapie via IA. | R-01, R-02 | ⚖️ |
| 5 | **Proposte di modifica sezioni cliniche e anagrafica** | `proponi_sezione`, `proponi_anagrafica`, `proponi_modello`, `change_proposals` | `proponi_anagrafica`/`modello`: **Extra-MDR**; `proponi_sezione`: **ZONA GRIGIA MDR** | **Rischio limitato** (Art. 50) | `proponi_sezione` ammessa solo come riformulazione/inserimento di testo esplicitamente dettato dal dentista, mai su iniziativa clinica autonoma; conferma umana obbligatoria. | R-02, R-04, R-05, R-07 | ⚖️ |
| 6 | **Chat / Agente operativo (tool lettura cartella e documenti)** | `toof_agente.py`, `muse.py`, `scheda_paziente`, `visite`, `documenti`, `leggi_documento`, `allegati_chat`, `leggi_allegato`, `toof_ricordi` | **Extra-MDR** finché limitato a *simple search* / recupero testuale; **MDR Classe IIa** se fa ragionamento clinico / alert / CDS | **Rischio limitato** (Art. 50) | Guardrail rigidi su `TOOF_SYSTEM_PROMPT` e `CHAT_SYSTEM_PROMPT`: vietato rispondere a quesiti clinici, formulare ipotesi diagnostiche, segnalare interazioni o suggerire farmaci/terapie. | R-01, R-02, R-07, R-16 | ⚖️ |
| 7 | **Chat / Agente operativo (tool amministrativi, agenda, posta)** | `crea/sposta/cancella_appuntamento`, `crea_promemoria`, `crea_paziente`, `prepara_mail`, `prepara_risposta`, `eventi`, `impegni_esterni`, `cerca_posta`, `leggi_mail`, `in_sospeso`, `archivia_allegato` | **Extra-MDR** (MDCG 2019-11: amministrativo, comunicazione, archiviazione) | **Rischio limitato** (Art. 50) | Conferma umana prima dell'invio mail/azioni (`toof_azioni`); nessuna selezione discriminatoria di accesso alle cure (L. 132/2025 art. 7 c. 2). | R-07, R-09 | |
| 8 | **Vision / Lettura immagini e allegati PDF** | `llm_vision_enabled` (default `false`), fino a 4 pagine, upload RX/foto | **MDR Classe IIa/IIb** se usato su RX, OPT, CBCT, foto intraorali; **Extra-MDR** se solo OCR amministrativo | **Alto Rischio (Allegato I)** se su immagini diagnostiche | Mantenere `LLM_VISION_ENABLED=false` per immagini cliniche; eventuale OCR futuro ammesso solo con blocco tecnico su file diagnostici/radiografici. | R-03 | ⚖️ |
| 9 | **Agenda, segreteria, messaggistica e assicurazioni** | `calendar_events`, `google_calendar_accounts`, `den_consensi`, `den_messaggi` (`wa.me`), `den_richieste_pazienti`, `den_ass_*` | **Extra-MDR** (gestione amministrativa e comunicazione) | **Rischio minimo/limitato** (Art. 50(1) se messaggi AI verso pazienti); **rischio Allegato III 5(c)** se `den_ass_*` fa profilazione/underwriting | `den_ass_*` solo gestione amministrativa pratiche/rimborsi (mai valutazione rischio/pricing); messaggi AI verso pazienti sempre etichettati o rivisti dall'operatore. | R-07, R-08, R-12 | |
| 10 | **Preventivi, pagamenti, fatture e riepiloghi** | `amm_*`, `amm_stampa.py`, `amm_riepilogo.py` | **Extra-MDR** (contabile/amministrativo) | **Fuori AI Act** | Nessuna automazione clinica; solo calcolo economico su voci di listino selezionate dallo studio. | R-01 | |

### 2.4 Paletti operativi e tecnici: cosa NON costruire e cosa NON scrivere

Per preservare il posizionamento Extra-MDR, la coerenza tra **codice/prompt**, **interfaccia (UI)** e **comunicazione commerciale** è giuridicamente vincolante (MDCG 2019-11 rev.1 valuta l'*intended purpose* dalle dichiarazioni del fabbricante, inclusi sito web, brochure, istruzioni d'uso e UI):

- **Cosa NON fare nel codice e nei prompt (`R-02`, `R-03`):**
  - NON chiedere agli LLM (`DRAFT_SYSTEM_PROMPT`, `TOOF_SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`) di "suggerire diagnosi", "proporre piani di cura", "identificare patologie", "segnalare anomalie cliniche", "verificare interazioni farmacologiche", "calcolare indici di rischio" o "completare dati clinici mancanti per deduzione".
  - NON generare automaticamente righe in `pc_piani`, `pc_cure`, `pc_proposte_visita` o `stati_dentali` tramite inferenza AI non dettata esplicitamente.
  - NON inviare radiografie (OPT, endorali, CBCT) o foto intraorali a modelli Vision (`LLM_VISION_ENABLED=false`).
  - NON salvare mai automaticamente una bozza AI come cartella clinica definitiva/approvata (`visits.stato`, `approvata_il/da`).
  - NON implementare "alert clinici" (es. "Attenzione: paziente allergico / rischio emorragico") calcolati dall'IA (un sistema di alert clinico attivo è un caso da manuale di MDSW in MDCG 2019-11).
- **Cosa NON scrivere in UI, documentazione e marketing (`R-01`):**
  - **Parole/claim vietati:** "assistente clinico", "supporto alla diagnosi", "supporto decisionale clinico (CDS)", "aiuta a diagnosticare/curare", "riduce gli errori clinici", "analizza radiografie", "genera piani di trattamento", "monitora la salute del paziente", "intelligenza clinica".
  - **Parole/claim ammessi:** "gestionale odontoiatrico", "supporto redazionale e di segreteria", "trascrizione vocale e impaginazione bozze su dettatura del professionista", "ricerca documentale", "automazione amministrativa di agenda, comunicazioni e preventivi".

*(Bozza completa di Destinazione d'uso in §6 e nel file dedicato `DESTINAZIONE-USO.md`.)*

### 2.5 Benchmark di rischio: scenario "dentro MDR (Classe IIa)"

Qualora Toof decidesse di includere funzioni cliniche (o qualora l'autorità competente riqualificasse lo Scribe come MDSW), la classe minima applicabile per Regola 11a è la **Classe IIa**, con intervento obbligatorio di un **Organismo Notificato (NB)** e automatica classificazione come **sistema IA ad alto rischio** (AI Act art. 6(1) + Allegato I, MDCG 2025-6).

**Standard e adempimenti obbligatori:**
- Sistema di Gestione Qualità certificato **ISO 13485**;
- Ciclo di vita del software **IEC 62304** (tracciabilità requisiti–codice–test, inventario SOUP per ogni libreria Python/JS e modello/API);
- Gestione del rischio **ISO 14971** e ingegneria dell'usabilità **IEC 62366-1**;
- **Valutazione Clinica (CER)** ex art. 61 e Allegato XIV MDR, documentazione tecnica Allegati II–III, **GSPR** (Allegato I), registrazione **EUDAMED** e **UDI**, nomina di una **PRRC** (Persona Responsabile del Rispetto della Normativa, art. 15 MDR);
- Integrazione dei requisiti AI Act ad alto rischio (artt. 8–15: data governance, logging automatico, robustezza, supervisione umana) nel QMS MDR (scadenza Allegato I: **2 agosto 2028**, Reg. UE 2026/1744);
- Sorveglianza post-commercializzazione (**PMS**) e **PSUR** biennale (Classe IIa).

**Stima oggettiva di costi diretti esterni (IVA esclusa) e tempi** *(escluso il costo interno dei giorni-persona di sviluppo/remediation)*:

| Voce (scenario MDR Classe IIa) | Costo una tantum (€ IVA escl.) | Costo ricorrente annuo (€ IVA escl.) | Note / Base di stima |
|---|---|---|---|
| Impianto QMS **ISO 13485** + consulenza regolatoria + eQMS | 15.000 – 35.000 € | 5.000 – 12.000 € | Consulenza setup, licenza eQMS, mantenimento |
| Documentazione tecnica (IEC 62304, ISO 14971, IEC 62366, CER, cybersecurity/pen test) | 12.000 – 40.000 € | 4.000 – 10.000 € | Dipende dalla necessità di dati clinici/usabilità |
| **Organismo Notificato (NB)** — audit QMS + revisione Fascicolo Tecnico | 20.000 – 50.000 € | 8.000 – 18.000 € | Tariffe NB (TÜV, DEKRA, BSI, IMQ, ecc.) + audit sorveglianza annui |
| **PRRC** esterna (art. 15 MDR, ammessa per micro/piccole imprese) | — | 6.000 – 15.000 € | Retainer annuo |
| **Totale stimato esterno** | **47.000 – 125.000 €** | **23.000 – 55.000 € / anno** | *Escluse ore interne di engineering (tipicamente 6–12 mesi-uomo)* |

- **Tempi realistici end-to-end:** **12 – 24 mesi** (6–12 mesi di preparazione/remediation interna + 6–12/18 mesi di coda e valutazione presso l'Organismo Notificato).
- **Strategia di mitigazione (isolamento modulare):** la guida **MDCG 2019-11 rev.1** riconosce esplicitamente l'architettura modulare. Isolare lo Scribe clinico tramite feature flag e confine architetturale netto (`R-14`) consente di commercializzare il gestionale core senza ritardi e, in futuro, decidere se certificare solo un eventuale modulo clinico avanzato.

---

## 3. EU AI Act (Regolamento UE 2024/1689 e Regolamento UE 2026/1744)

### 3.1 Classificazione di Toof e calendario aggiornato (al 30 novembre 2026)

Il **Regolamento (UE) 2026/1744 (Digital Omnibus on AI)**, adottato l'8 luglio 2026, pubblicato in GUUE il 24 luglio 2026 ed entrato in vigore il **27 luglio 2026**, ha rimodulato il calendario dell'AI Act senza rinviare gli obblighi di trasparenza:

| Scadenza | Norma / Obbligo | Stato al 30/11/2026 | Impatto su Toof |
|---|---|---|---|
| **2 febbraio 2025** | Art. 5 (pratiche vietate) e **Art. 4 (alfabetizzazione IA)** | **IN VIGORE** | Toof (provider) e studi (deployer) devono garantire alfabetizzazione IA del personale (`R-09`). |
| **2 agosto 2025** | Capo V (modelli GPAI) | **IN VIGORE** | In capo ai fornitori dei modelli base (OpenAI, Anthropic); Toof è provider di sistema a valle, non di modello GPAI (salvo fine-tuning/modifiche sostanziali). |
| **2 agosto 2026** | **Art. 50 (obblighi di trasparenza)** | **IN VIGORE** *(non rinviato dal Digital Omnibus)* | Obbligo di trasparenza su interazioni AI con persone fisiche e marcatura/etichettatura di contenuti generati da IA (`R-07`). |
| **2 dicembre 2026** | Termine transitorio Art. 50(2) (sistemi già sul mercato prima del 2/8/2026) e nuovi divieti Art. 5 (Reg. 2026/1744) | **IMMINENTE** (tra 2 giorni) | Per Toof, essendo nuovo sul mercato, l'Art. 50 è **immediatamente applicabile dal giorno 1**. |
| **2 dicembre 2027** | **Sistemi ad alto rischio Allegato III** *(rinviato di 16 mesi dal 2/8/2026 via Reg. 2026/1744)* | Futura | **Non applicabile a Toof** se restano esclusi triage di emergenza (punto 5(d)) e underwriting/risk assessment assicurativo in `den_ass_*` (punto 5(c)) (`R-12`). |
| **2 agosto 2028** | **Sistemi ad alto rischio Allegato I** *(rinviato di 12 mesi dal 2/8/2027 via Reg. 2026/1744)* | Futura | Applicabile **solo se** Toof (o un suo modulo) viene qualificato come **dispositivo medico MDR Classe IIa+**. |

### 3.2 Ruoli e obblighi: Fornitore (Toof) vs Deployer (Studio odontoiatrico)

Nell'architettura target Extra-MDR, Toof è un **sistema di IA a rischio limitato/minimo** (non vietato ex art. 5, non ad alto rischio ex art. 6):
- **Toof = Fornitore (*Provider*, art. 3(3)):**
  - Garantire alfabetizzazione IA del proprio personale (art. 4);
  - Progettare l'interfaccia in modo che l'utente (e, se esposto, il paziente) sappia di interagire con un sistema di IA (art. 50(1)) e che i contenuti generati/rielaborati dall'IA (bozze di visita, riassunti, bozze email/messaggi) siano chiaramente identificabili come generati da IA (art. 50(2), `R-07`) ⚖️;
  - Fornire documentazione chiara su capacità, limiti e supervisione umana richiesta (`R-09`).
- **Studio odontoiatrico = Deployer (art. 3(4)):**
  - Garantire alfabetizzazione IA del personale di studio (odontoiatri, igienisti, ASO, segreteria) (art. 4);
  - Informare i pazienti e supervisionare ogni output prima dell'uso clinico o dell'invio esterno.

---

## 4. Legge italiana sull'IA (Legge 23 settembre 2025, n. 132)

La **Legge 23 settembre 2025, n. 132** (GU n. 223 del 25/9/2025, in vigore dal **10 ottobre 2025**) integra l'AI Act nell'ordinamento italiano e introduce obblighi specifici **già pienamente vigenti** per gli studi odontoiatrici:

1. **Art. 7 — Uso dell'IA in ambito sanitario:**
   - **Comma 2 (Non discriminazione):** divieto assoluto di utilizzare sistemi di IA per selezionare o condizionare l'accesso alle prestazioni sanitarie secondo criteri discriminatori.
   - **Comma 3 (Diritto all'informativa del paziente):** *"L'interessato ha diritto di essere informato sull'impiego di tecnologie di intelligenza artificiale"*. Toof deve fornire allo studio un flusso nativo di informativa e registrazione in `den_consensi` (`R-08`).
   - **Comma 5 (Decisione medica esclusiva):** i sistemi di IA costituiscono **esclusivamente un supporto** nei processi di prevenzione, diagnosi, cura e scelta terapeutica; **la decisione resta sempre rimessa agli esercenti la professione sanitaria**.
   - **Comma 6 (Affidabilità e aggiornamento):** i sistemi di IA e i dati utilizzati in sanità devono essere **affidabili, periodicamente verificati e aggiornati** al fine di minimizzare il rischio di errori (`R-10`).
2. **Art. 13 — Professioni intellettuali:**
   - **Comma 1 (Funzione ancillare):** l'uso dell'IA nelle professioni intellettuali (l'odontoiatra è iscritto all'Albo FNOMCeO) è ammesso **esclusivamente per attività strumentali e di supporto**; deve sempre prevalere il **lavoro intellettuale personale** del professionista.
   - **Comma 2 (Informativa preventiva):** il professionista deve comunicare preventivamente al cliente/paziente i sistemi di IA utilizzati con **linguaggio chiaro, semplice ed esaustivo** (`R-08`).
3. **Art. 11 — Ambito lavorativo (input per filone 02):** obbligo per il datore di lavoro (titolare dello studio) di informare i lavoratori (ASO, segreteria, dipendenti) sull'utilizzo di sistemi di IA nei processi lavorativi (rinvio al D.Lgs. 152/1997).
4. **Autorità di vigilanza nazionali:** **AgID** (Agenzia per l'Italia Digitale) e **ACN** (Agenzia per la Cybersicurezza Nazionale), in raccordo con il Ministero della Salute e il Garante Privacy.

---

## 5. Responsabilità da prodotto e responsabilità sanitaria

### 5.1 Direttiva (UE) 2024/2853 e recepimento italiano (D.Lgs. 6 novembre 2026, n. 211)

**Stato verificato al 30 novembre 2026:** l'Italia ha **già recepito** la Direttiva (UE) 2024/2853 con il **Decreto Legislativo 6 novembre 2026, n. 211** (*GU Serie Generale n. 272 del 21 novembre 2026*), in attuazione della legge di delegazione europea n. 36/2026. Il decreto sostituisce integralmente gli **artt. 114–127 del Codice del Consumo (D.Lgs. 206/2005)**:
- **Entrata in vigore:** **6 dicembre 2026**.
- **Applicabilità:** prodotti immessi sul mercato o messi in servizio a partire dal **9 dicembre 2026** (quindi **si applicherà integralmente a Toof** al lancio commerciale).
- **Implicazioni critiche per Toof:**
  1. **Il software è un "prodotto":** la responsabilità **oggettiva** (indipendente dalla colpa) copre espressamente i software commerciali e i servizi digitali correlati.
  2. **Difettosità evolutiva:** un software può essere giudicato difettoso anche per **mancato rilascio di aggiornamenti di sicurezza**, vulnerabilità di cybersicurezza o comportamenti imprevisti legati alla capacità del sistema di apprendere/adattarsi dopo il rilascio (`R-10`).
  3. **Ordine di esibizione (*disclosure*) e presunzioni:** il giudice può ordinare alla software house di esibire log, documentazione tecnica, prompt e versioni; in caso di mancata esibizione o di eccessiva complessità tecnica per il danneggiato, scattano **presunzioni legali di difettosità e/o di nesso causale** a favore del danneggiato (`R-05`, `R-15`).
  4. **Danni risarcibili e termini:** danni alla persona (incluso danno psico-fisico accertabile medico-legalmente), danni a beni e distruzione/corruzione di dati non professionali; decadenza **10 anni**, estesa fino a **25 anni** per lesioni a latenza prolungata.
  5. **Inderogabilità verso il danneggiato:** le clausole di esclusione o limitazione della responsabilità verso il danneggiato (paziente) sono **nulle**. I contratti B2B possono solo regolare i rapporti interni di manleva/regresso tra Toof e lo studio (`R-11`), rendendo essenziale una copertura assicurativa adeguata (`R-13`).

### 5.2 Interazione con la Legge Gelli-Bianco (L. 8 marzo 2017, n. 24)

In caso di danno al paziente derivante da un errore nella documentazione clinica (es. allucinazione dello Scribe su un'allergia, un dente FDI o un dosaggio non corretta dal dentista):
- **Studio / Struttura sanitaria (art. 7, c. 1, L. 24/2017):** risponde a titolo **contrattuale** verso il paziente (prescrizione 10 anni, onere della prova aggravato) anche per l'idoneità e la gestione degli strumenti software adottati.
- **Odontoiatra (art. 7, c. 3, L. 24/2017):** risponde a titolo **extracontrattuale** (5 anni, salvo contratto diretto col professionista titolare dello studio monoprofessionale, caso frequente nel 51% degli studi italiani). L'odontoiatra mantiene la **posizione di garanzia** e il dovere di diligenza qualificata (art. 1176 c. 2 c.c.): l'accettazione acritica di un output AI palesemente errato configura colpa professionale (negligenza/imprudenza).
- **Toof (software house):** risponde (a) **contrattualmente** verso lo studio per inadempimento SLA/vizi, (b) **oggettivamente** verso il paziente ex **D.Lgs. 211/2026** se un difetto del software (es. bug che sovrascrive un dato validato, corruzione dati, UI fuorviante che induce approvazione cieca) concorre al danno, e (c) in **azione di regresso** promossa dallo studio o dalla sua compagnia assicurativa.

### 5.3 Requisiti minimi di sicurezza clinica e Human-in-the-Loop (HITL)

Per difendere sia l'odontoiatra sia Toof sul piano probatorio (L. 24/2017 + D.Lgs. 211/2026), l'architettura applicativa deve garantire almeno quattro presidi tecnici non negoziabili:
1. **Separazione netta bozza IA vs atto clinico validato (`R-04`):** lo stato di bozza (`visits.stato = 'bozza'`) deve essere visivamente inequivocabile e mai esportabile/stampabile come cartella definitiva prima della conferma esplicita del professionista (`approvata_il`, `approvata_da`). Vietato il "bulk approve" cieco.
2. **Tracciabilità immutabile e diff (`R-05`):** conservare in modo immutabile (append-only) la trascrizione originale, l'output grezzo generato dall'IA (con identificativo del modello e versione del prompt), le modifiche manuali eseguite dal clinico e la versione finale approvata. In sede giudiziale, questo dimostra in modo oggettivo se l'errore fosse una distorsione silenziosa del software o una mancata correzione umana.
3. **Evidenziazione forzata dell'incertezza (`R-06`):** i `punti_incerti` già presenti nello schema `visits` devono essere resi obbligatoriamente visibili e risolti (o confermati) dal clinico prima dell'approvazione.
4. **Banner di responsabilità persistente (`R-16`):** avviso chiaro in UI che qualifica l'output come bozza redazionale da verificare.

---

## 6. Bozza di Destinazione d'uso (Intended Purpose) ⚖️

*(Versione operativa completa in `DESTINAZIONE-USO.md`)*

> **Destinazione d'uso di Toof (bozza v1 — da validare `⚖️`):**  
> Toof è un software gestionale amministrativo e organizzativo per studi odontoiatrici, dotato di funzionalità di supporto redazionale basate su intelligenza artificiale per la gestione di agenda, anagrafiche, comunicazioni con i pazienti, preventivi, documentazione amministrativa e trascrizione/impaginazione fedele in bozza di appunti vocali dettati dall'odontoiatra.  
> Toof **non è un dispositivo medico** ai sensi del Regolamento (UE) 2017/745. Il software non è destinato a scopi di diagnosi, prevenzione, monitoraggio, previsione, prognosi, trattamento o attenuazione di malattie o lesioni, né a fornire supporto decisionale clinico, raccomandazioni terapeutiche, valutazioni di immagini diagnostiche o segnalazioni di allerta clinica. Ogni testo o bozza prodotta dalle funzionalità di IA ha natura meramente strumentale e redazionale e deve essere integralmente verificata, modificata e approvata dal professionista sanitario prima di qualsiasi utilizzo o inserimento nella cartella clinica definitiva.

---

## 7. Elenco completo dei requisiti tecnici e di prodotto (`R-01` – `R-16`)

| ID | Requisito | Fonte | Priorità | Via | ⚖️ |
|---|---|---|---|---|---|
| **R-01** | Formalizzare e pubblicare la **Destinazione d'uso (Intended Purpose)** extra-MDR, allineando contratto, documentazione, UI e marketing ed eliminando ogni claim diagnostico/clinico/terapeutico. | MDR art. 2; MDCG 2019-11 rev.1 | **MUST** | contratto / processo | ⚖️ |
| **R-02** | Imporre guardrail rigidi nel codice e nei prompt (`DRAFT_SYSTEM_PROMPT`, `TOOF_SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`) per vietare inferenze cliniche, diagnosi, triage, alert clinici e generazione AI di piani di cura (`pc_proposte_visita`, `proponi_sezione`). | MDR Allegato VIII Regola 11; MDCG 2019-11 rev.1 | **MUST** | codice / processo | ⚖️ |
| **R-03** | Mantenere `LLM_VISION_ENABLED=false` per immagini cliniche/diagnostiche (RX, OPT, CBCT, foto intraorali); eventuale OCR futuro ammesso solo su documenti amministrativi con blocco tecnico sugli allegati clinici. | MDR art. 2 e Regola 11; MDCG 2019-11 rev.1 | **MUST** | codice / infra | ⚖️ |
| **R-04** | Implementare **Human-in-the-Loop (HITL) vincolante** su ogni bozza clinica AI (`visits.sezioni`, `change_proposals`, `stati_dentali`): nessuna scrittura definitiva senza revisione attiva e approvazione esplicita (`approvata_il`, `approvata_da`); vietare approvazioni massive cieche. | L. 132/2025 artt. 7 c. 5, 13 c. 1; L. 24/2017; MDCG 2019-11 rev.1 | **MUST** | codice | ⚖️ |
| **R-05** | Garantire **versioning immutabile e tracciabilità** tra trascrizione originale, bozza AI grezza (con modello/versione/timestamp), edit del clinico e versione finale approvata. | D.Lgs. 211/2026 (esibizione prove); L. 24/2017 | **MUST** | codice | |
| **R-06** | Rendere obbligatoriamente visibili e non silenziabili i **`punti_incerti`** della bozza Scribe in UI, richiedendone la risoluzione o conferma esplicita prima dell'approvazione della visita. | L. 24/2017; D.Lgs. 211/2026 | **MUST** | codice | |
| **R-07** | Implementare la **trasparenza AI Act Art. 50** (in vigore dal 2/8/2026): etichettatura esplicita in UI di ogni contenuto generato/rielaborato da IA e informativa chiara per qualsiasi interazione AI rivolta a persone fisiche. | Reg. (UE) 2024/1689 art. 50; Reg. (UE) 2026/1744 | **MUST** | codice / contratto | ⚖️ |
| **R-08** | Integrare in Toof un flusso nativo per l'**informativa preventiva al paziente sull'uso dell'IA** in linguaggio chiaro, semplice ed esaustivo, con tracciamento della presa visione in `den_consensi`. | L. 132/2025 art. 7 c. 3 e art. 13 c. 2 | **MUST** | codice / processo | |
| **R-09** | Attuare programmi di **alfabetizzazione IA** per il personale Toof e fornire istruzioni d'uso/kit di onboarding per gli studi (deployer) su limiti, allucinazioni e ruolo ausiliario. | Reg. (UE) 2024/1689 art. 4; L. 132/2025 art. 7 c. 5 | **MUST** | processo / contratto | |
| **R-10** | Istituire un processo documentato di **verifica/valutazione periodica** della qualità dei modelli/prompt (`eval_draft.py` su dataset sintetici) e di rilascio tempestivo degli aggiornamenti di sicurezza. | L. 132/2025 art. 7 c. 6; D.Lgs. 211/2026 | **MUST** | codice / processo | |
| **R-11** | Redigere **Termini di Servizio / Contratto SaaS B2B** con clausole chiare di ripartizione delle responsabilità (ruolo ausiliario, divieto di uso off-label, obbligo di verifica del clinico ex L. 24/2017, manleva per uso improprio), tenendo conto dell'inderogabilità verso il paziente ex D.Lgs. 211/2026. | L. 24/2017; D.Lgs. 211/2026; L. 132/2025 | **MUST** | contratto | ⚖️ |
| **R-12** | Mantenere i moduli assicurativi (`den_ass_*`) strettamente limitati alla gestione amministrativa di pratiche e rimborsi, vietando qualsiasi funzione di valutazione del rischio o pricing assicurativo. | Reg. (UE) 2024/1689 Allegato III, punto 5(c) | **MUST** | codice | |
| **R-13** | Attivare una polizza assicurativa **RC Prodotto / Tech E&O** adeguata alla responsabilità oggettiva del software prima dell'immissione commerciale (post 9/12/2026). | D.Lgs. 211/2026 (Dir. UE 2024/2853) | **MUST** | processo / contratto | ⚖️ |
| **R-14** | Isolare architetturalmente il modulo **AI Scribe / bozza clinica** tramite confine modulare e feature flag per studio, per consentirne la disattivazione o la certificazione MDR separata senza bloccare il gestionale core. | MDCG 2019-11 rev.1 (software modulare) | **SHOULD** | codice / infra | |
| **R-15** | Redigere e mantenere un **Non-MDSW Technical Justification File** interno basato sui 5 Decision Steps di MDCG 2019-11 rev.1, pronto per eventuali verifiche del Ministero della Salute o richieste giudiziali. | MDCG 2019-11 rev.1; D.Lgs. 211/2026 | **SHOULD** | processo | |
| **R-16** | Mostrare un **avviso persistente e non invasivo** nella schermata di revisione visita e nella chat dell'agente sul ruolo puramente redazionale dell'IA e sull'obbligo di verifica del professionista. | L. 132/2025 art. 7 c. 5; L. 24/2017 | **SHOULD** | codice | |

---

## 8. Costi della validazione legale `⚖️` (input per filone 07)

Per chiudere i punti marcati `⚖️` prima del lancio commerciale (escluso lo scenario MDR Classe IIa di §2.5), sono stimabili le seguenti voci una tantum presso studi legali specializzati in diritto sanitario/regolatorio e IP/IT in Italia *(range di mercato IVA esclusa, da confermare con preventivi)*:
- **Parere regolatorio MDR / AI Act + revisione Intended Purpose e prompt/UI (`R-01`, `R-02`, `R-03`, `R-07`, `R-15`):** 4.000 – 10.000 € una tantum.
- **Redazione Termini di Servizio SaaS B2B, clausole di responsabilità (L. 24/2017 + D.Lgs. 211/2026) e modello informativa IA paziente (`R-08`, `R-11`):** 3.000 – 7.000 € una tantum.
- **Polizza assicurativa RC Prodotto / Tech E&O (`R-13`):** 1.500 – 5.000 € / anno (dipende da massimale e fatturato).
