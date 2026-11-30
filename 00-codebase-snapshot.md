# Toof (AIdentist) — Codebase Snapshot

Fotografia tecnica del prototipo (repo `AI_dentist`), generata il 2026-11-29 leggendo il codice (grep e lettura file; nessun test eseguito). Righe approssimate. Solo nomi di variabili d'ambiente, nessun valore segreto.

## 1. ARCHITETTURA E STACK

**Frontend** (`frontend/`)
- Next.js 16.4.6, React 19.3, TypeScript, Tailwind 4, `three` 0.170.
- Test con Vitest e Playwright. I tipi arrivano da `contract/openapi.yaml` tramite `openapi-typescript`.
- Contiene un client mock (`frontend/src/lib/api/mock.ts`), attivo se `NEXT_PUBLIC_USE_MOCK` non vale `false`. La build su Vercel si rifiuta se il mock è attivo.
- Il browser chiama solo il proprio dominio. `frontend/next.config.ts` fa `rewrites()` verso `BACKEND_ORIGIN`, così il cookie di sessione resta same-origin.

**Backend** (`backend/app`)
- FastAPI, SQLAlchemy 2, Alembic (48 migrazioni), Pydantic, httpx, argon2-cffi, cryptography (Fernet), pypdf, pypdfium2, psycopg3.
- SDK dei modelli: `openai` e `anthropic`.
- Unico monolite Python, senza microservizi. Non c'è nessuno script WhatsApp separato (vedi §4).
- `backend/scripts/` contiene 20 script di prova manuale (`prova_*.py`, `eval_draft.py`), non usati in produzione.

**Piattaforme**

| Piattaforma | Cosa gira |
|---|---|
| Vercel | Frontend Next.js. Si pubblica da `.github/workflows/vercel.yml` (GitHub Actions), perché `git.deploymentEnabled=false`. |
| Render Free | Backend FastAPI in Docker, regione Frankfurt, 1 istanza, health check su `/ready`. Autodeploy da `main` dopo CI verde. All'avvio `deploy/render-avvio.sh` lancia `alembic upgrade head` e poi il server. |
| Supabase | PostgreSQL (`DATABASE_URL`) e Storage con bucket privato `aidentist-files`, usato via REST con la service key. |
| Google | OAuth e API REST di Gmail e Calendar, chiamate da httpx. |
| OpenAI | Chat, trascrizione e vision. |

**Comunicazione**: browser → Vercel (rewrite) → Render → Supabase, OpenAI e Google.

**Task asincroni**
- L'unico meccanismo è FastAPI `BackgroundTasks`, in `routers/recordings.py`, per trascrizione e bozza della visita.
- All'avvio `recupera_interrotte` porta a errore riprovabile le registrazioni rimaste in corso. Il codice assume una sola istanza e un solo processo.
- Non ci sono cron job, code, Celery o scheduler. Non ci sono webhook in ingresso, né di Google né di WhatsApp.
- I follow-up e i promemoria email sono record con `esegui_il`. Il codice letto li mostra e li gestisce come eventi di calendario. Non è stato trovato un processo che li invii da solo.
- CI: 5 job in `ci.yml`: `changes`, `backend`, `frontend`, `postgres`, `docker`.

## 2. DATABASE, STORAGE E MULTI-TENANCY

**Schema**: circa 70 tabelle, definite con SQLAlchemy in `models.py`, `models_amm.py`, `models_den.py`, `models_piani.py`. SQLite è il default locale; in produzione è Postgres su Supabase. Le chiavi esterne dichiarate sono poche: molti `patient_id` sono stringhe senza FK.

- **Cartella clinica**
  - `patients`: nome, cognome, data_nascita, contatti, note_generali, scheda_clinica, codice_fiscale.
  - `visits`: patient_id, data, template_id, stato, sezioni, punti_incerti, trascrizione_id, approvata_il/da.
  - `templates`, `transcriptions`.
  - `stati_dentali` → `patients.id`.
  - `documents`: tipo, titolo, testo_estratto, file_url, cura_id.
  - `recordings` → `users`, `templates`, `visits`.
  - `change_proposals`.
  - `chat_attachments`.
- **Toof**
  - `muse_chats`, `muse_chat_messages`.
  - `toof_turni` (telemetria: token, durata, strumenti).
  - `toof_azioni`, `toof_ricordi`, `toof_preferenze`, `toof_suggerimenti_visti`, `toof_impostazioni`.
- **Agenda e posta**
  - `calendar_events`, `google_calendar_accounts`.
  - `email_accounts` (con `token_cifrato`), `email_oauth_states`, `email_drafts`, `email_follow_ups`.
- **Accesso**: `users` (ruolo `admin` o `membro`), `sessions`, `invitations`, `audit_log`.
- **Amministrazione** (`amm_*`)
  - `amm_voci_listino`, `amm_preventivi`, `amm_versioni_preventivo`, `amm_righe_preventivo`, `amm_scadenze_rate`.
  - `amm_pagamenti`, `amm_assegnazioni`, `amm_rimborsi`, `amm_imputazioni_rimborso`.
  - `amm_idempotenza`, `amm_registro`, `amm_proposte_visita`, `amm_intestazione`, `amm_contatori_preventivi`.
- **Segreteria** (`den_*`)
  - Assicurazioni: `den_ass_fondi`, `den_ass_voci`, `den_ass_coperture`, `den_ass_abbinamenti`, `den_ass_pratiche`, `den_ass_righe_pratica`.
  - Consensi e messaggi: `den_consensi`, `den_lotti_messaggi`, `den_messaggi`, `den_condizioni_pagamento`, `den_richieste_pazienti`.
  - Agenda: `den_orari_operatore`, `den_piani_spostamento`, `den_proposte_spostamento`, `den_risposte_messaggi`.
  - Importazione: `den_importazioni`, `den_import_righe`.
- **Piani di cura** (`pc_*`): `pc_piani`, `pc_cure`, `pc_eventi_cura`, `pc_eventi_agenda`, `pc_agenda_cure`, `pc_proposte_visita`, `pc_idempotenza`.

**Autenticazione**
- Non usa Supabase Auth. È un'auth propria: password con Argon2, cookie `session` (httponly, samesite=lax, secure fuori da sviluppo), token di sessione e di invito salvati come hash.
- Ruoli `admin` e `membro`, accesso su invito, rate limit sul login.

**RLS e multi-tenancy**
- Non c'è nessuna RLS: nessun `ROW LEVEL`, policy o `studio_id`/`tenant` in modelli e migrazioni.
- L'app è single-tenant: un solo database è un solo studio. L'accesso si controlla nel codice, non nel database. Supabase è usato come semplice Postgres e storage.
- Dentro lo studio, pazienti, visite, agenda e posta sono condivisi tra gli utenti. Chat, ricordi e allegati hanno `user_id`.

**Storage**
- `backend/app/storage.py` copia nel bucket le cartelle `files/`, `chat_files/` e `audio/`.
- Il disco è solo una copia di lavoro: se Render riavvia, il file si riscarica dal bucket.
- Non c'è pgvector né altre estensioni: nessun uso di `vector` o `CREATE EXTENSION`, e il docstring di `services/retrieval.py` dice «niente vector DB».

## 3. MOTORE AI E AGENTE

**Modelli e provider**
- **Chat**: `LLM_PROVIDER=openai` (default) o `anthropic`. In produzione `gpt-4.1-mini`; il default del codice è `gpt-4o-mini`. Il motore a strumenti usa l'OpenAI Responses API. L'output strutturato usa `chat.completions` con schema rigido, con ripiego su `json_object`. Il costo è calcolato con `toof_prezzo_input_milione=0.40` e `toof_prezzo_output_milione=1.60`.
- **Trascrizione**: OpenAI `audio.transcriptions` con `gpt-transcribe` in produzione (default `whisper-1`), lingua `it`.
- **Vision**: opzionale (`llm_vision_enabled`, default false), fino a 4 pagine.
- **Non presenti**: embeddings e TTS.
- **Test**: esistono provider finti (`llm_finto.py`, `toof_llm_finto.py`). In produzione sono vietati.

**Agente** (`services/toof_agente.py`)
- Ciclo a mano su OpenAI SDK raw, senza LangGraph né Vercel AI SDK.
- Limiti: 5 giri, 90 s per turno, 40 s per chiamata.
- `muse.py` (1539 righe) è il motore «classico». Il motore si sceglie con l'impostazione `motore_toof`, il cui default è «strumenti».

**Tool di lettura** (`services/toof_strumenti.py`): 14 tool.
- Anagrafica e cartella: `cerca_pazienti`, `modelli`, `scheda_paziente`, `visite`, `documenti`, `leggi_documento`.
- Agenda e posta: `eventi`, `impegni_esterni`, `cerca_posta`, `leggi_mail`, `posta_in_arrivo`.
- Allegati e stato: `allegati_chat`, `leggi_allegato`, `in_sospeso`.

**Tool di scrittura** (`services/toof_scritture.py`): 14 tool.
- Agenda e anagrafica: `crea_appuntamento`, `sposta_appuntamento`, `cancella_appuntamento`, `crea_promemoria`, `crea_paziente`.
- Proposte di modifica: `proponi_anagrafica`, `proponi_sezione`, `proponi_modello`.
- Allegati e memoria: `archivia_allegato`, `ricorda`, `ricordi`, `dimentica`.
- Posta: `prepara_mail`, `prepara_risposta`.
- Le scritture sono azioni che il dentista conferma (tabella `toof_azioni`, con finestra di annullo `annullabile_fino_a`).

**Memoria**
- Finestra breve degli ultimi messaggi, più un riassunto in DB (`muse_chats.riassunto`, massimo 1200 caratteri). Il riassunto si aggiorna dopo la risposta con una chiamata al modello ogni `SOGLIA` messaggi fuori finestra (`toof_riassunto.py`).
- I messaggi fuori finestra e non ancora riassunti entrano in forma compatta, 220 caratteri ciascuno.
- Ricordi espliciti in `toof_ricordi` (ambito utente, paziente o studio) e preferenze in `toof_preferenze`.
- Non c'è RAG vettoriale. Il recupero è con tool e keyword (`retrieval.py`).

**AI Scribe**
- **Registrazione**: il browser usa `MediaRecorder` (`RecordBar.tsx`) e a fine registrazione fa un upload multipart a `POST /recordings`. È trascrizione post-visita: non c'è streaming né trascrizione live.
- **Elaborazione**: il backend salva l'audio, lo carica nel bucket e avvia in background trascrizione e bozza della visita. La trascrizione gira in `asyncio.to_thread`. L'utente può correggere il testo (`transcript` PATCH), riprovare e rigenerare la bozza.
- **Audio salvato?** Non per default. Dopo la trascrizione riuscita il file viene cancellato, dal disco e dal bucket, salvo `KEEP_AUDIO=true` (default false), che lascia una copia `kept_`. Se la trascrizione fallisce, l'audio resta per il «Riprova».
- **Endpoint `/stt`** (`routers/stt.py`): trascrive per la chat e cancella subito il file.
- **Testo**: la trascrizione resta nella tabella `transcriptions`.

## 4. INTEGRAZIONI ESTERNE

**Gmail** (`services/gmail.py`)
- Chiamate REST con httpx, senza librerie Google.
- OAuth 2.0 con PKCE (`code_verifier` in `email_oauth_states`).
- Scope: `gmail.readonly` e `gmail.send`.
- Il refresh token è cifrato con Fernet (`TOKEN_ENCRYPTION_KEY`) in `email_accounts.token_cifrato`.
- Le mail si inviano solo dopo la conferma del dentista.

**Google Calendar** (`services/google_calendar.py`)
- Stesso schema OAuth/PKCE, scope solo `calendar.readonly`.
- È sola lettura: l'agenda vera è in `calendar_events`. Gli impegni Google si mostrano a parte (tool `impegni_esterni`) e entrano nel controllo delle sovrapposizioni.

**WhatsApp**
- Non esiste uno script Python né un'API Meta. Non ci sono webhook, librerie non ufficiali o automazione browser.
- Il canale (`services/den_canale.py`) genera solo un link `https://wa.me/<tel>?text=...`, che l'utente apre a mano. Lo stato resta `da_inviare` finché l'utente non lo segna inviato.
- Esiste anche un canale `simulato`, scelto con l'impostazione `canale_whatsapp`.
- I messaggi si preparano in `den_messaggi`. Le risposte dei pazienti si registrano a mano in `den_risposte_messaggi`.

**Fatturazione, preventivi, statistiche**
- Preventivi, pagamenti, rate e rimborsi sono record in DB (`amm_*`), con stampa in `services/amm_stampa.py`.
- Non c'è nessuna API esterna di fatturazione: nessun riferimento a Stripe, Fatture in Cloud o SDI nel codice.
- Esistono riepiloghi: `amm_riepilogo.py` e `den_riepilogo.py`.

## 5. SICUREZZA E DATI SENSIBILI

**Token e credenziali**
- Refresh token Google cifrati con Fernet. Sessioni e inviti come hash. Password con Argon2.
- Il bucket è privato e la chiave di servizio resta sul server.
- La validazione in produzione (`config.py`) esige `PROVIDER_MODE=real` e le chiavi richieste.

**Variabili d'ambiente**
- Backend: `APP_ENV`, `PROVIDER_MODE`, `CONSENTI_PROVIDER_FAKE`, `LLM_PROVIDER`, `LLM_MODEL`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `ANTHROPIC_API_KEY`, `STT_PROVIDER`, `STT_MODEL`, `STT_LANGUAGE`, `OPENAI_STT_API_KEY`, `OPENAI_STT_BASE_URL`, `DATABASE_URL`, `STORAGE_BACKEND`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_BUCKET`, `CORS_ORIGINS`, `APP_BASE_URL`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_INVITE_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `TOKEN_ENCRYPTION_KEY`, `STUDIO_TIMEZONE`, `KEEP_AUDIO`, `LLM_VISION_ENABLED`, `MAX_AUDIO_MB`, `MAX_UPLOAD_MB`.
- Frontend e deploy: `BACKEND_ORIGIN`, `NEXT_PUBLIC_USE_MOCK`, `BUILD_TARGET`, `VERCEL`.
- I nomi sono dedotti da `config.py` e `render.yaml`. I nomi dei segreti di GitHub Actions per Vercel non sono stati verificati.

**Log**
- `logging_config.py` disattiva l'access log di uvicorn. Per ogni richiesta registra solo metodo, modello di rotta, stato, durata e id.
- Ogni record perde traceback e testo dell'eccezione: resta solo il tipo.
- Nei log applicativi letti non risultano trascrizioni o dati clinici. I messaggi sono generici e riportano categoria o tipo di errore.
- **Eccezione verificata**: `services/muse.py:546` scrive in `logger.warning` due indirizzi email (`destinatario del modello %r ignorato, uso il mittente %r`).
- `print` compare solo in `seed.py`.
- `toof_turni` salva in DB telemetria e strumenti usati, non il testo.

## 6. DEBITO TECNICO E HARDCODING

- **URL del backend**: `https://aidentist-backend-vmge.onrender.com` è fisso in due punti di `.github/workflows/vercel.yml` (righe 75 e 87).
- **Render**: il nome servizio, la regione `frankfurt` e il bucket `aidentist-files` sono fissi in `render.yaml`.
- **Fuso e lingua**: `studio_timezone="Europe/Rome"` e `stt_language="it"` sono default di config. «Ora di Roma» è scritto anche nelle descrizioni dei tool e del prompt.
- **Telefoni**: `services/den_telefono.py` assume il prefisso `+39` (formattazione `+39 333 ...`).
- **Prompt**: tutti i prompt sono in italiano e dentro il codice:
  - `DRAFT_SYSTEM_PROMPT`, `TOOF_SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`, `RIASSUNTO_SYSTEM_PROMPT`, `SUMMARY_SYSTEM_PROMPT` in `services/llm.py`;
  - la persona in `services/persona.py`, il prompt in `services/den_richieste.py`.
- **Prezzi token**: fissi in `config.py`, validi per un solo modello.
- **Intestazione dello studio**: riga singola in `amm_intestazione`, con segnaposto «Intestazione dello studio da configurare» (`amm_stampa.py`).
- **Impostazioni**: `toof_impostazioni` (chiave/valore globale) contiene `motore_toof`, `scheda_clinica` (default `tpl_scheda_clinica_v1`, alternativa AlfaDocs) e `canale_whatsapp`. Sono globali, non per tenant.
- **Un solo account**: esiste una sola riga `email_accounts` e una sola `google_calendar_accounts`, senza riferimento a studio o utente.
- **Dati demo**: in `app/demo_dati`, `app/den_prova` e `seed.py` (pazienti inventati). Gli indirizzi `@esempio.example` stanno in `mail_provider.py`, i valori `@studio.example` in CI e `deploy/prova_ripristino.py`.
- **Assenza di tenant**: non c'è un campo tenant/studio in nessuna tabella. Il multi-studio richiede una nuova colonna in ogni tabella, un nuovo schema di autorizzazione (o RLS), l'isolamento del bucket per prefisso e impostazioni e account Google per studio.
- **Altri vincoli**: istanza e processo unici (`recupera_interrotte`, `BackgroundTasks`). `muse.py` (1539 righe) è il motore «classico», ancora presente accanto a quello a strumenti.

## 7. DIMENSIONI APPROSSIMATIVE

| Modulo | File | Righe |
|---|---|---|
| Backend `app/` (sorgenti Python) | 161 | ~37.700 |
| — `routers/` | 33 | ~4.200 |
| — `models*.py` + `schemas*.py` | 8 | ~4.100 |
| Agente Toof (`toof_*.py`) | 12 | ~2.500 |
| Motore classico (`muse*.py`) | 2 | ~2.100 |
| Amministrazione (`amm_*.py`) | 12 | ~4.600 |
| Segreteria (`den_*.py`) | 28 | ~6.500 |
| Piani di cura (`piani_*.py`) | 8 | ~2.400 |
| Migrazioni Alembic | 48 | ~3.100 |
| Test backend | 196 | ~33.800 |
| Script di prova backend | 20 | ~4.000 |
| Frontend `src/` (esclusi i tipi generati) | 316 | ~37.900 |
| — tipi generati `schema.d.ts` | 1 | ~10.900 |
| — `mock.ts` | 1 | ~1.500 |
| Test E2E | 13 | ~4.000 |
| Contratto (`contract/`) | 21 | ~9.800 |
| Deploy, script locali, CI | 14 | ~1.200 |

Totale di codice applicativo (backend `app/` più frontend `src/`): circa 75.000 righe, più circa 38.000 di test.

I conteggi dei gruppi `toof_*`, `muse*`, `amm_*`, `den_*`, `piani_*` contano solo i file con quel prefisso in `services/`; i file rimanenti di `services/` (Gmail, calendario, bozze, storage e altri) non sono ripartiti per modulo.
