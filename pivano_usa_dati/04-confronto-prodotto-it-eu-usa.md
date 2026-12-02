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

1. **Agente conversazionale con scritture confermate** su agenda, anagrafica, cartella e posta, con finestra di annullo: nessuno dei competitor italiani letti dichiara un agente con questo perimetro (vedi §3); negli USA esistono agenti, ma prevalentemente verticali (claims, telefono, verifica assicurativa) (vedi §2).
2. **Scribe → bozza a sezioni con `punti_incerti`** e approvazione esplicita della visita.
3. **Integrazione Gmail** dentro il gestionale (lettura, bozze, invio confermato), non trovata come funzione dichiarata nei siti dei competitor letti `[nv]` per assenza.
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
