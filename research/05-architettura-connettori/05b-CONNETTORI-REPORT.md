# 05b — Connettori Esterni (Posta/PEC/Calendar, WhatsApp, SDI/STS/Conservazione, FEA OTP) · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** Connettori esterni (Posta/PEC/Calendar, WhatsApp Business Cloud API, Connettore Fiscale SDI/STS/Conservazione AgID, Add-on FEA OTP via browser) · **Escluso:** Architettura core (`05a`), Importatori gestionali (`05c`), AI (`04`)  
**Basi:** `PLAN.md` v2, `00-codebase-snapshot.md` (2026-11-29), `ASSUNZIONI.md` v1, `DECISIONI.md` (`D-002`, `D-003`, `D-007`), `SINTESI.md` 01–03, `05a-ARCHITETTURA-SINTESI.md`  
**Valuta e cambio:** Euro IVA esclusa · `1 € = 1,11 USD` (`D-007`) · Listini e policy verificati al **2026-11-30** (`05b-fonti.md`)

> **Vincoli bloccati ereditati da `05a`:**
> 1. **Code asincrone persistenti (`Procrastinate` su PostgreSQL):** tutti i job fiscali girano su `q_fiscal_sts_sdi` (transactional outbox ACID + `job_idempotency_keys` + alert DLQ finestra 5 gg `F-06`); tutti i sync/invii Email, PEC, Calendar e WhatsApp girano su `q_messaging_sync` (con retry esponenziale e rate-limit per tenant).
> 2. **Segreti e credenziali:** rimozione definitiva di Fernet globale (`email_accounts.token_cifrato`); tutti i token OAuth, App Password PEC/IMAP, credenziali/Pincode STS e token WABA sono cifrati tramite **`TenantSecretsService`** (AES-256-GCM con DEK per `studio_id` avvolta da **OVHcloud OKMS** `P-05`).
> 3. **Ingress Webhook UE:** endpoint pubblico unico `https://app.toof.it/api/v1/webhooks/{provider}` con verifica firma crittografica (HMAC-SHA256 / token) e handoff asincrono `< 200 ms` verso le code (zero elaborazione sincrona, zero dati sanitari nei log `P-09`).
> 4. **Zero hardware/agenti locali (`D-002`):** tutti i connettori (inclusa FEA OTP) operano 100% via cloud/browser API.

---

## 0. Architettura Trasversale dei Connettori (Aggancio a `05a`)

```text
                      ┌────────────────────────────────────────────────────────┐
                      │   INGRESS UE: https://app.toof.it/api/v1/webhooks/*    │
                      │   /google-cal  /ms-graph  /whatsapp  /fiscal  /fea     │
                      │   • Verifica firma HMAC/token  • Dedup idempotency_key │
                      │   • Handoff <200 ms → Procrastinate (zero sync logic)  │
                      └──────────────────────────┬─────────────────────────────┘
                                                 ▼
     ┌───────────────────────────────────────────┴───────────────────────────────────────────┐
     │                      PROCRASTINATE WORKERS (OVHcloud MKS Milano 3-AZ)                 │
     │                                                                                       │
     │  [ q_messaging_sync ]                               [ q_fiscal_sts_sdi ]              │
     │  ├─ Email/PEC Sync (Gmail API / MS Graph / IMAP)    ├─ Transactional Outbox ACID      │
     │  ├─ Calendar Watch/Sub Renewal + Delta Sync         ├─ SDI Active (B2B/Fondi ~10%)    │
     │  ├─ WhatsApp Outbound (P-13 guardrail) + Inbound    ├─ Sistema TS 730 (B2C ~90%)      │
     │  └─ FEA OTP Dispatch + Callback Archival            └─ Esiti/Ricevute + Alert 5gg F-06│
     └───────────────────┬───────────────────────────────────────────────┬───────────────────┘
                         │ Decifratura on-demand in RAM                  │ Archiviazione
                         ▼                                               ▼
         ┌───────────────────────────────┐               ┌───────────────────────────────┐
         │   TenantSecretsService (OKMS) │               │  OVHcloud S3 UE ({studio_id}) │
         │   • OAuth refresh Google/MS   │               │  • Bucket 2: allegati, PEC    │
         │   • PEC App Password          │               │  • Bucket 3 WORM: ricevute    │
         │   • STS User/Pass/Pincode     │               │    PEC/STS, consensi FEA      │
         │   • WABA System/Biz Token     │               │                               │
         └───────────────────────────────┘               └───────────────────────────────┘
```

### Principio Architetturale Chiave: Titolarità e Confine di Costo (`COGS` vs `Pass-Through`)
Per la scalabilità economica da **10 a 20.000 studi** e per la conformità GDPR (`02`), i connettori vanno separati nettamente in **tre classi**:
1. **Connettori Zero-Variable-Cost (Protocolli/API gratuite):** Microsoft Graph, Google Calendar, PEC IMAP/SMTP, Web Service SOAP STS diretto (≥ 250 studi). Costo variabile per studio = **€0**.
2. **Connettori COGS Piattaforma Toof (Inclusi nel canone SaaS):** Google CASA annuale (fisso per l'intera piattaforma), API SDI + STS (fino a ~250 studi, poi solo il 10% SDI) + eventuale Conservazione AgID gestita.
3. **Connettori Pass-Through / Titolarità Diretta dello Studio:**
   - **WhatsApp Business Cloud API:** lo studio è titolare diretto del proprio WABA (coerente con `02`: Meta è Responsabile diretto dello studio, NON sub-responsabile di Toof) e paga Meta direttamente (`€0` COGS per Toof; se Toof decidesse di includerlo in un bundle, il costo vivo è modellato separatamente nel §5).
   - **Add-on FEA OTP via Browser (`C-03`/`C-04`):** opzionale a consumo a pacchetti prepagati allo studio, accanto al flusso base gratuito stampa + firma autografa + upload scansione (`€0` COGS nel canone base).
   - **SMS fallback:** ricarica opzionale a consumo dello studio.

---

## 1. Blocco 1 — Email, PEC e Calendar (Gmail CASA, Microsoft 365, PEC)

### 1.1 Gmail API & Google CASA (Stato reale a fine 2026)

Nel prototipo attuale (`services/gmail.py`), Toof usa OAuth 2.0 PKCE con gli scope `gmail.readonly` e `gmail.send` (mentre `muse.py` / `toof_strumenti.py` invocano `cerca_posta`, `leggi_mail`, `posta_in_arrivo`, `prepara_mail`, `prepara_risposta`).

#### Classificazione ufficiale degli scope Gmail & Calendar (Google Developers, nov. 2026 [F01, F11])
| Scope OAuth | Classificazione Google | Verifica richiesta | Trigger CASA? |
|---|---|---|---|
| `https://www.googleapis.com/auth/gmail.send` | **Sensitive** | Verifica OAuth standard (branding, privacy policy, video demo — **€0**, 1–2 sett.) | **NO** |
| `https://www.googleapis.com/auth/calendar.events` / `calendar.readonly` | **Sensitive** | Verifica OAuth standard (**€0**, 1–2 sett.) | **NO** |
| `https://www.googleapis.com/auth/gmail.readonly` | **Restricted** | Verifica OAuth Restricted + **Audit CASA annuale obbligatorio** | **SÌ** |
| `https://www.googleapis.com/auth/gmail.modify` / `mail.google.com` | **Restricted** | Verifica OAuth Restricted + **Audit CASA annuale obbligatorio** | **SÌ** |

> **Scoperta tecnica decisiva (`F01`):** **`gmail.send` è uno scope `Sensitive` e NON `Restricted`**. Il trigger dell'audit CASA in `Toof` deriva **esclusivamente** da `gmail.readonly` (o `gmail.modify`), necessario per leggere la posta in arrivo nei tool di `muse.py` (`cerca_posta`, `leggi_mail`, `posta_in_arrivo`).

#### Stato Google CASA v2 (App Defense Alliance — AL1 / AL2, nov. 2026 [F03–F09])
Google e l'App Defense Alliance (ADA) hanno formalizzato la transizione dalla nomenclatura "Tier 2 / Tier 3" agli **Assurance Levels (AL1 / AL2)**, basati su **OWASP ASVS**:
- **Soglia di attivazione:** in modalità *Testing* (massimo 100 utenti test, refresh token con scadenza forzata a 7 giorni) non serve CASA; per pubblicare l'app in produzione oltre i 100 utenti con `gmail.readonly`, Google Trust & Safety assegna obbligatoriamente **AL1** o **AL2** (il developer non sceglie il livello: Google lo assegna in base a sensibilità dati, volume utenti e flussi AI).
- **CASA AL1 (ex-Tier 2 — Lab-Verified):** lo sviluppatore esegue scansioni AST/DAST (es. OWASP ZAP / Burp) e compila il SAQ (50+ controlli OWASP ASVS su auth, sessioni, TLS, cifratura token, cancellazione dati); un laboratorio autorizzato ADA (ISO/IEC 17025) verifica le evidenze ed emette la **Letter of Validation (LoV)**.
  - **Costi reali nov. 2026 (listini laboratori ADA):**
    - **Secusy (ValueMentor):** `$499` Basic / `$599` Advanced (retest illimitati) / `$999` Express (**450–900 €/anno**).
    - **TAC Security (Google-preferred partner):** `$675` Basic (2 retest) / `$855` Premium (retest illimitati) (**610–770 €/anno**).
    - **Leviathan Security Group:** `$3.000` No Rush / `$4.500` Standard / `$6.000` Priority (**2.700–5.405 €/anno**).
  - **Tempi:** 2–4 settimane (inclusa verifica OAuth iniziale Google + remediation + LoV).
- **CASA AL2 (ex-Tier 3 — Lab-Tested):** penetration test manuale completo sull'applicazione e sull'infrastruttura da parte degli ingegneri del laboratorio ADA; richiesto da Google ad alti volumi di utenti / elevato profilo di rischio (es. migliaia di caselle con agenti AI) o per il badge *Google Workspace Marketplace*.
  - **Costi reali nov. 2026:** `$3.000–$8.000/anno` + `$500` fee certificazione TrustCB (**2.700–7.650 €/anno**; riferimento operativo TAC Security/Secusy: **~4.500 €/anno**).
  - **Tempi:** 3–6 settimane.
- **Rinnovo annuale:** la LoV scade dopo **12 mesi esatti**; mancato rinnovo = revoca degli scope Restricted e blocco immediato del sync Gmail per tutti gli studi.
- **Vincolo AI Google Workspace Limited Use (`F02`):** la *Google Workspace API User Data Policy* **vieta tassativamente** di usare dati ottenuti via Gmail API per addestrare o migliorare modelli AI/ML generalizzati (anche anonimizzati). L'elaborazione AI è ammessa **solo** per fornire una feature visibile all'utente stesso (come `muse.py` sul proprio account), con **ZDR contrattuale** sul provider LLM (`P-03`) e clausola esplicita di conformità *Limited Use* nella Privacy Policy di Toof.

#### Valutazione Workaround Puliti per la v1 (Pro/Contro su UX di `muse.py`)

| Opzione Gmail v1 | Costo CASA | Impatto su UX di `muse.py` | Rischi & Frizione Onboarding | Verdetto |
|---|---|---|---|---|
| **A. Solo `gmail.send` (Sensitive) + IMAP/SMTP App Password per lettura** | **€0** | Medio-alto: `cerca_posta`/`leggi_mail` funzionano via IMAP, ma nessuna ricerca nativa Gmail API, sync più lento, 2 configurazioni separate per lo studio. | Alto: Google ha dismesso i *Less Secure Apps* il **14/03/2025** (`F10`); le App Password funzionano solo se lo studio attiva 2SV e genera un codice a 16 caratteri; molti admin Google Workspace le disabilitano per policy. | **Solo fallback di emergenza** (o per domini IMAP generici non-Gmail). |
| **B. Solo `gmail.send` (Sensitive) + Inoltro automatico verso `inbox-{studio_id}@mail.toof.it`** | **€0** | Medio-basso: zero storico email pregresso, il dentista deve configurare una regola di inoltro in Gmail; thread e bozze in Gmail non sincronizzati. | Basso tecnicamente, ma rompe la promessa "connetti Gmail in 1 click" e complica DMARC/SPF/DKIM in risposta. | **Sconsigliato** come modalità primaria Gmail. |
| **C. Pilota M1 senza CASA (`gmail.send` + `calendar.events` Sensitive) → CASA AL1 (TAC Security ~$855 ≈ €770/anno) prima del lancio M2** | **€0 in M1; ~€770/anno (~€64/mese totali) da M2** | **Ottimo (100% nativo):** 1 click OAuth, `cerca_posta`, `leggi_mail`, `posta_in_arrivo`, `prepara_risposta` su thread reali, webhook Pub/Sub Gmail opzionale. | Minimo: TAC Security/Secusy costano **~€64/mese sull'intera piattaforma** (già a 50 studi = **€1,28/studio/mese**; a 1.000 studi = **€0,06/studio/mese**!). Inoltre il Pentest annuale obbligatorio di `02` (`P-20`) produce evidenze direttamente riutilizzabili per CASA AL1/AL2. | **RACCOMANDATO** |

> **Verdetto netto Gmail/CASA:** **NON sacrificare la UX di `muse.py` con workaround fragili per risparmiare €64/mese!** In pilota M1 (≤ 100 utenti / design partner) partire con `gmail.send` + `calendar.events` (verifica Sensitive gratuita) o test user Gmail; prima del lancio commerciale M2 completare **CASA AL1 via TAC Security (~€770/anno)** ottenendo `gmail.readonly` + `gmail.send` completi. Pianificare **CASA AL2 (~€4.500/anno)** oltre i 2.000–5.000 studi (allineato al pentest annuale `P-20`). **Non richiedere `gmail.modify` né `mail.google.com`** se non strettamente indispensabile (principio di minimo privilegio richiesto da Google).

---

### 1.2 Microsoft 365 / Outlook (Microsoft Graph)

- **Architettura OAuth Multi-Tenant:** singola App Registration su Microsoft Entra ID (`signInAudience: AzureADMultipleOrgs` + account personali se necessario) con permessi delegati minimi: `Mail.Read`, `Mail.Send`, `Calendars.ReadWrite`, `offline_access`. Token refresh cifrati in `TenantSecretsService`.
- **Verifica Publisher Microsoft (`F14`):** obbligatoria in produzione per evitare che i tenant Microsoft 365 aziendali (studi associati/Srl) blocchino il consenso utente con schermata *"Unverified publisher"*.
  - **Requisiti:** iscrizione gratuita al **Microsoft AI Cloud Partner Program (MCPP)** per ottenere un PartnerID verificato (verifica legale società italiana + dominio `toof.it`), collegamento del PartnerID all'app Entra ID.
  - **Costi e tempi:** **€0 una tantum, €0/anno** (nessun audit annuale a pagamento tipo CASA!). Tempi: 1–3 settimane.
- **Webhook & Delta Sync (`F12`, `F13`):**
  - **Costi API:** **€0** per chiamate Mail/Calendar standard, Delta Query e Change Notifications standard (non usare `$select` con `includeResourceData` cifrato né `Export` API a pagamento).
  - **Handshake obbligatorio:** su `POST /subscriptions`, Graph invia `POST https://app.toof.it/api/v1/webhooks/ms-graph?validationToken=...` → rispondere entro **10 s** con `200 OK`, `Content-Type: text/plain` e body uguale al token URL-decoded.
  - **TTL massimo Mail & Calendar:** **4.230 minuti (~2,93 giorni)** (`F12`), max 1.000 subscription per mailbox.
  - **Pattern operativo su `q_messaging_sync`:**
    1. Job cron ogni 12 ore che rinnova via `PATCH /subscriptions/{id}` tutte le subscription con scadenza `< 24 ore`.
    2. Gestione delle **Lifecycle Notifications** (`reauthorizationRequired`, `subscriptionRemoved`, `missed`) su `lifecycleNotificationUrl`.
    3. **Delta Query (`/me/mailFolders/inbox/messages/delta` e `/me/calendarView/delta`)** innescata dal webhook (payload minimale, poi fetch delta) + riconciliazione di sicurezza ogni 6 ore (poiché Graph droppa le notifiche dopo 4 ore di retry se l'endpoint è irraggiungibile).

---

### 1.3 PEC (Posta Elettronica Certificata) & IMAP/SMTP Generico

La PEC è **obbligatoria per legge per ogni odontoiatra iscritto all'albo** (art. 16 c. 7 D.L. 185/2008; 16,2M caselle attive in Italia [ASSUNZIONI §11]). La casella PEC è di titolarità diretta dello studio (**costo connettore per Toof: €0/mese**).

#### Parametri tecnici verificati dei 4 principali provider PEC italiani (nov. 2026 [F15–F18])

| Provider PEC | Server IMAP (TLS 993) | Server SMTP (TLS 465) | Autenticazione 2026 (2FA / REM) |
|---|---|---|---|
| **Aruba PEC** (`@pec.it`, `@arubapec.it`, `@mypec.eu`) | `imaps.pec.aruba.it:993` | `smtps.pec.aruba.it:465` | 2FA spinta/obbligatoria su webmail → **Password Applicativa** dedicata da abilitare in *Sicurezza > Client di posta* |
| **Legalmail / InfoCert** (`@legalmail.it`) | `mbox.cert.legalmail.it:993` | `sendm.cert.legalmail.it:465` | **Password Applicativa** (16 caratteri) obbligatoria con 2FA attiva |
| **Namirial PEC** (`@sicurezzapostale.it`, `@pec.namirial.it`) | `imaps.sicurezzapostale.it:993` | `smtps.sicurezzapostale.it:465` | Abilitazione esplicita client IMAP/SMTP + **Password per Client** da pannello sicurezza |
| **Register.it PEC** | `pop.securemail.pro:993` | `authsmtp.securemail.pro:465` | **Password Applicativa / Token** da Area Clienti PEC |
| *PosteCert (bonus)* | `mail.postecert.it:993` | `mail.postecert.it:465` | Password dedicata/app da pannello PosteCert |

#### Architettura di integrazione affidabile su `q_messaging_sync`
1. **Onboarding guidato (zero frizione):** wizard in Toof con preset precompilati per i 4 provider (selezione provider → guida visuale 3 step per generare la Password Applicativa → test handshake TLS 993/465). Credenziali salvate cifrate in `TenantSecretsService` (AES-256-GCM + DEK per studio su OVHcloud OKMS `P-05`).
2. **Protocollo sync affidabile:** evitare connessioni IMAP IDLE persistenti per migliaia di caselle (sature di socket e soggette a drop dai server PEC); usare **polling incrementale stateless per UID (`UIDVALIDITY` + `last_synced_uid`)** schedulato su `q_messaging_sync` ogni **5–15 minuti** (a 20.000 studi = ~22–66 connessioni/s distribuite sui worker, con backoff automatico su rate-limit provider e circuit breaker se la Password Applicativa scade → alert UI immediato allo studio).
3. **Parser legale buste PEC (`F19` — DPR 68/2005 e DM 2/11/2005):**
   - Ogni messaggio PEC ricevuto è una **busta di trasporto** (`multipart/signed` S/MIME con `smime.p7s` firmato dal gestore PEC) contenente:
     - `daticert.xml`: metadati certificati con valore legale (`tipo`: `posta-certificata`, `accettazione`, `avvenuta-consegna`, `mancata-consegna`, `preavviso-errore-consegna`; `identificativo` = `<Message-ID>` univoco; `dati.data` / `ora` opponibili a terzi; `mittente`, `destinatari`).
     - `postacert.eml`: il messaggio originale vero e proprio (corpo + allegati, es. referti/comunicazioni ASL/Ordine/fornitori).
   - **Correlazione automatica ricevute:** quando lo studio invia una PEC da Toof via SMTP:465, Toof genera e memorizza un `Message-ID` deterministico; il worker IMAP intercetta le ricevute `accettazione` e `avvenuta-consegna`, le parsea via `daticert.xml`, le aggancia al record `pec_messages` originale e aggiorna lo stato (`inviata → accettata → consegnata / errore`).
4. **Archiviazione S3 UE:** l'intero `.eml` grezzo firmato (comprensivo di `smime.p7s` + `daticert.xml` + `postacert.eml` intatti, MAI alterati!) viene salvato in **Bucket 2 (`{studio_id}/pec/{anno}/{msg_uuid}/raw.eml`)** e, per PEC con rilevanza legale/fiscale/clinica marcate dallo studio, replicato in **Bucket 3 WORM 10 anni (`toof-compliance-worm-eu`)**.
5. **IMAP/SMTP generico (Aruba Mail, Register, domini studio):** riutilizza lo **stesso connettore Python (`aioimaplib` / `aiosmtplib`)** senza il layer di parsing `daticert.xml`.

---

### 1.4 Calendar Bidirezionale (`calendar_events`)

Nel prototipo attuale `google_calendar.py` è **sola lettura** (`calendar.readonly`). L'architettura target mantiene **`calendar_events` in Toof come Source of Truth** (coerente con `PLAN.md` §5.8 e vincolo privacy `P-13`: sugli eventi esportati verso calendari esterni Google/Outlook **non si esportano MAI diagnosi, note cliniche o terapie**, ma solo orario, sala/poltrona e titolo minimizzato/opzionale es. `"Appuntamento studio"` o `"Iniziali paziente"` configurabile dallo studio).

| Componente | Google Calendar API (`F11`) | Microsoft Graph Calendar (`F12`, `F13`) |
|---|---|---|
| **Scope minimo** | `calendar.events` (**Sensitive**, no CASA) | `Calendars.ReadWrite` (Publisher Verified) |
| **Push Webhook** | `POST /calendars/{id}/events/watch` → `/api/v1/webhooks/google-cal` | `POST /subscriptions` (`me/events`) → `/api/v1/webhooks/ms-graph` |
| **Payload webhook** | Vuoto (`X-Goog-Resource-State: exists`) → trigger fetch | Minimale (`resourceData.id`) → trigger fetch |
| **Incremental Sync** | `events.list(syncToken=...)` (gestione `410 Gone` → full resync) | `/me/calendarView/delta` (`@odata.deltaLink`) |
| **Scadenza canale & rinnovo** | Scadenza fissa ~7 giorni (campo `expiration`) → cron su `q_messaging_sync` ogni 24h rinnova canali con TTL `< 48h` + `channels.stop` vecchio canale | Scadenza max **4.230 min (~2,93 gg)** → cron su `q_messaging_sync` ogni 12h fa `PATCH` se TTL `< 24h` |
| **Prevenzione loop infinito** | Tag esteso `extendedProperties.private.toof_event_id` + `etag` + `toof_sync_hash` (ignora echo se hash identico) | `singleValueExtendedProperties` (`toof_event_id`) + `changeKey` + `toof_sync_hash` |
| **Risoluzione conflitti** | *Last-Write-Wins* con precedenza agli slot clinici `calendar_events` in caso di collisione e notifica in-app alla segreteria | Idem |

**Eliminazione del polling:** 100% event-driven via webhook + job leggero di riconciliazione/rinnovo su `q_messaging_sync` (a 20.000 studi con 1,5 calendari medi/studio = 30.000 canali → ~15.000 rinnovi/giorno = **0,17 req/s**, carico trascurabile!).

---

## 2. Blocco 2 — WhatsApp Business Cloud API (Multi-Tenant, Vincolo `P-13`)

### 2.1 Architettura Multi-Tenant Ufficiale: Meta Tech Provider + Embedded Signup + Coexistence

Nel prototipo attuale (`services/den_canale.py`), WhatsApp è un semplice link manuale `https://wa.me/...`. Per automatizzare promemoria, conferme e gestione risposte rispettando GDPR (`02`) e `P-13`:

- **Ruolo Meta:** Toof si accredita come **Meta Tech Provider** (senza intermediari BSP) integrando **Embedded Signup v4/v5** con opzione **WhatsApp Coexistence (`whatsapp_business_app_onboarding: On`)** (`F22`, `F23`).
- **Perché Coexistence è game-changer per gli studi odontoiatrici italiani:**
  - Storicamente collegare un numero alla Cloud API obbligava a cancellare l'account dall'app mobile WhatsApp Business, cosa inaccettabile per il 90% delle segreterie odontoiatriche italiane.
  - Con **WhatsApp Coexistence** (pienamente disponibile globalmente nel 2026 [F23]), lo studio con **WhatsApp Business App v2.24.17+** collega in 5 minuti il **proprio numero esistente** dentro Toof (senza perdere l'app mobile né lo storico chat!), mantenendo la **titolarità diretta del proprio WABA** (e la propria carta di pagamento in Meta Business Manager).
  - **Unico vincolo operativo Coexistence:** la segreteria deve aprire l'app WhatsApp Business sul telefono almeno **1 volta ogni 14 giorni** (`F23`) — del tutto naturale per uno studio attivo; Toof monitora comunque lo stato del webhook e avvisa in caso di disconnessione.
  - **Conformità GDPR (`02`):** poiché ogni studio possiede il proprio WABA, **Meta Platforms Ireland Ltd è Responsabile diretto dello studio** (non sub-responsabile di Toof).
- **Requisiti, tempi e costi di approvazione Meta Tech Provider (`F22`):**
  1. Meta Business Portfolio verificato per Toof (visura camerale, dominio `toof.it`, email aziendale).
  2. App Meta configurata con use-case WhatsApp + App Review per i permessi `whatsapp_business_management` e `whatsapp_business_messaging` (screencast onboarding + invio/ricezione).
  3. Registrazione nel programma Tech Provider (assegnazione `Solution ID` e `Config ID` Embedded Signup).
  - **Tempi stimati:** **2–4 settimane**.
  - **Costi fissi Meta:** **€0 una tantum, €0/mese, €0 markup**.
- **Guardrail tecnico `P-13` (Zero dati clinici su WhatsApp):**
  - Tutti i template outbound creati da Toof per lo studio sono **pre-bloccati su schemi puramente logistici** (es. *"Gentile {{1}}, le ricordiamo l'appuntamento presso {{2}} il {{3}} alle {{4}}. Risponda per confermare o spostare."* — nessuna menzione di denti, interventi, impianti, igiene, diagnosi o referti).
  - Filtro regex/policy lato server prima dell'invio che blocca allegati clinici e termini clinici nei template custom (`P-13`).
  - Webhook inbound su `https://app.toof.it/api/v1/webhooks/whatsapp` (verifica `X-Hub-Signature-256` con `APP_SECRET`) → `q_messaging_sync` → popolamento automatico di `den_risposte_messaggi` + aggiornamento conferma appuntamento.

### 2.2 Listino Ufficiale Meta Italia (+39) — Novembre 2026 & Calcolo Costi

Dalla verifica primaria del **2026-11-30** (`F20`, `F21`, `F24`) sul modello **per-message billing** post-riforma del **1° ottobre 2026**:

| Categoria Messaggio Meta | Regola Tariffaria Italia (+39) — Nov. 2026 | Tariffa EUR | Tariffa USD | Note Operative Odontoiatriche |
|---|---|---|---|---|
| **Utility** (promemoria, conferme, spostamenti) | Fatturato **per singolo messaggio consegnato** (dal 1/10/2026 a pagamento anche dentro la finestra 24h!) | **€0,0248** | `$0,0300` | Copre i promemoria e conferme (`1,2 × visite/mese`). Sconti volume (5–25%) calcolati **per singolo WABA** (uno studio non raggiunge le soglie volume). |
| **Authentication** (OTP) | Fatturato per messaggio consegnato | **€0,0248** | `$0,0300` | Non usato nel core v1 (MFA utenti Toof è TOTP/WebAuthn `P-06`). |
| **Marketing** (promozioni / campagne) | Fatturato per messaggio consegnato (zero sconti volume) | **€0,0658** | `$0,0795` | **Rischio ri-classificazione Recall:** secondo `F24`, un richiamo periodico (*checkup/recall* `0,15 × visite/mese`) privo di promozioni/sconti è eleggibile come **Utility (€0,0248)**, ma il classificatore automatico Meta può declassarlo a **Marketing (€0,0658)** se percepito come re-engagement senza appuntamento attivo. |
| **Service** (risposte libere in finestra 24h) | **1.000 msg/mese GRATIS per numero**; oltre 1.000: tariffa Utility | **€0,00** *(≤1.000)*<br>€0,0248 *(>1.000)* | `$0,00`<br>`$0,0300` | I profili Piccolo (128), Medio (352) e Grande (720) restano **sempre a €0/mese**! Solo il profilo *Grande STRESS* (1.088 msg) eccede di 88 msg → €2,18/mese. |
| **Messaggi in entrata (paziente → studio)** | Sempre gratuiti | **€0,00** | `$0,00` | Zero costo su Meta Cloud API diretta (su Twilio costerebbero $0,005 ciascuno!). |

#### Costo Reale Mensile WhatsApp (+ SMS Fallback) per Studio (Italia, Nov. 2026 — IVA escl.)

| Profilo Studio (`ASSUNZIONI.md`) | Utility/m | Recall/m | Service/m *(≤1k = €0)* | **WhatsApp (Recall = Utility)** | **WhatsApp Prudenziale (Recall = Marketing)** | **SMS Fallback 10% Utility** *(Brevo €0,044 · Skebby €0,080)* |
|---|---:|---:|---:|---:|---:|---:|
| **Piccolo** (1–2 poltrone, 160 visite) | 192 | 24 | 128 (€0) | **5,36 €/m** | **6,34 €/m** | +0,84 € · +1,54 € |
| **Medio — BASE** (3–4 poltrone, 440 visite) | 528 | 66 | 352 (€0) | **14,73 €/m** | **17,44 €/m** | +2,32 € · +4,22 € |
| **Grande** (5+ poltrone, 900 visite) | 1.080 | 135 | 720 (€0) | **30,13 €/m** | **35,67 €/m** | +4,75 € · +8,64 € |
| **Mix Reale Italiano (74/20/6)** | **312,5** | **39,1** | **208,3 (€0)** | **8,72 €/m** | **10,32 €/m** | **+1,37 € · +2,50 €** |

*(Nota per `ASSUNZIONI.md`: sostituire i valori non ufficiali di §6 `~0,057 € Marketing / ~0,025 € Utility` con i valori verificati Italia nov. 2026: **€0,0658 Marketing / €0,0248 Utility & Auth / €0 Service fino a 1.000/mese/numero**.)*

### 2.3 Confronto: Meta Cloud API Diretta vs BSP Intermediari (Twilio, 360dialog)

| Criterio | **Meta Cloud API Diretta (Tech Provider)** ★ | Twilio WhatsApp API (`F25`) | 360dialog (`F26`) |
|---|---|---|---|
| **Canone fisso / numero / mese** | **€0** | €0 | **€49/mese** Regular (€99 Premium) |
| **Markup per messaggio** | **€0** | **$0,005 (€0,0045)** su **outbound E inbound** | €0 |
| **Coexistence App Business mobile** | **SÌ (nativa v4/v5)** | Parziale / ritardi rollout | SÌ |
| **Titolarità WABA / GDPR (`02`)** | **Diretta dello studio** (no sub-resp. Toof) | Intermediario USA (extra sub-resp.) | Intermediario DE (extra sub-resp.) |
| **Sovrapprezzo puro rispetto a Meta (Mix IT: 352 out + 208 in = 560 msg)** | **€0,00 / studio / mese** | **+2,52 € / studio / mese** | **+49,00 € / studio / mese** |
| **Sovrapprezzo annuo piattaforma a 1.000 studi** | **€0 / anno** | **+30.240 € / anno** | **+588.000 € / anno** |
| **Sovrapprezzo annuo piattaforma a 20.000 studi** | **€0 / anno** | **+604.800 € / anno** | **+11.760.000 € / anno** |

**Verdetto netto WhatsApp:** **Meta Cloud API diretta come Meta Tech Provider con Embedded Signup + Coexistence.** Il BSP non conviene **a nessuna scala**: Twilio erode €2,52/studio/mese anche sui messaggi gratuiti in entrata e introduce un sub-responsabile USA; 360dialog (€49/mese/numero) è economicamente distruttivo per un SaaS multi-tenant verticale. L'effort per implementare Embedded Signup + webhook su FastAPI/Procrastinate è contenuto (~5–8 gg) e si ripaga immediatamente. Per il solo **SMS fallback (10% non consegnati, opzionale a consumo dello studio)** integrare **Brevo API UE (~€0,044/SMS)** o **Skebby Alta Qualità Italia (~€0,075–€0,080/SMS)** con crediti prepagati.

---

## 3. Blocco 3 — Connettore Fiscale Unico: SDI + Sistema TS + Conservazione AgID (`F-02`, `F-04`, `F-06`, `F-07`)

Ricordiamo la ripartizione volumi stabilita da `03` (Art. 2 D.Lgs. 81/2025: divieto permanente SDI su fatture sanitarie B2C):
- **~90% delle fatture** (B2C pazienti non opponenti) → **Sistema TS 730** (`117,2 invii/studio/mese` Mix IT; `198/mese` Medio BASE).
- **~10% delle fatture** (B2B, fondi sanitari `den_ass_*`, assicurazioni, prestazioni non sanitarie) → **SDI XML FatturaPA** (`13,0 fatture/studio/mese` Mix IT; `22/mese` Medio BASE) + **Conservazione a norma AgID 10 anni** (`F-07`).

### 3.1 Confronto Provider Italiani API-First Multi-Tenant (Verificati Nov. 2026)

| Provider | SDI (XML) | Sistema TS 730 | Conservazione AgID 10y | Qualità API / Webhook / Sandbox | Frizione Onboarding Studio | Modello Prezzi Verificato (Nov. 2026, IVA escl.) | Verdetto |
|---|---|---|---|---|---|---|---|
| **A-Cube** (`acubeapi.com`) [F28, F29] ★ | **SÌ** (attivo & passivo, FatturaPA) | **SÌ (nativo)** (`POST /sistema-ts/expenses`, `GET /receipts`) | **SÌ (nativa)** (`Global Preservation API` AgID) | **Eccellente:** REST/JSON + OpenAPI, JWT, Webhook real-time (SDI & STS), Sandbox gratuita | **Bassa:** API multi-tenant per software house; €0 setup | **€0 setup**; piani prepagati/volume custom B2B (benchmark API mercato IT: ~€0,040 → €0,013/doc a volume + conservazione negoziabile) | **VINCITORE v1 (0 → ~250 studi)** — Unico stack REST unificato su tutti e 3 i pilastri |
| **Openapi.com** (`openapi.it`) [F30, F31] | **SÌ** | **NO nativo** (demandato a partner/verticali) | **SÌ**, MA **€30/anno/P.IVA dal 1/1/2027!** | **Eccellente:** REST/JSON, Wallet, Sandbox gratuita | **Bassa** per SDI; assente per STS | **€0 setup**; SDI €0,049 Wallet → €0,0135 abbonamento; **ATTENZIONE: conservazione €30/anno/P.IVA dal 1/1/2027** (€600k/anno a 20k studi!) | Ottimo backup **solo SDI** (con AdE conservazione gratuita), **scartato come connettore unico** |
| **Fattura Elettronica API + Sistema TS API** [F32, F33] | **SÌ** | **SÌ** (servizio gemello REST) | **Parziale / Esterna** (spesso AdE gratuita) | **Buona:** REST, Sandbox gratuita, 2 API separate | **Bassa:** self-service | **Listino pubblico trasparente:** `M50` €10/m, `M500` €25/m (€0,05), `M5000` €100/m (€0,02), `M50000` €850/m (€0,017); Ricariche `R10k` €300, `R100k` €2.000 (€0,02) | **Runner-up** trasparente in v1 se si usa AdE gratuita per conservazione; minore SLA enterprise rispetto ad A-Cube |
| **Aruba Enterprise / Fatt. Elettronica API** [F34] | **SÌ** (Utenza Premium Multicedente) | **NO nativo** | **SÌ** (inclusa / DocFly AgID) | **Media:** REST/OAuth2 + 2FA, DX meno moderna | **Media:** contratti Partner/Multicedente | Retail €29,90/anno/P.IVA (non scalabile SaaS); listini Enterprise/Partner su volume | **Scartato in v1** per assenza Sistema TS; valutabile in M3 solo come conservatore DocFly wholesale |
| **Namirial (Effatta) / TeamSystem (TS Digital) / Zucchetti** | **SÌ** | **Parziale / Verticali** | **SÌ (QTSP AgID)** | **Media-Bassa** per SaaS indie (orientati a rivendita/ERP) | **Medio-Alta:** contratti partner, setup, rivendita per P.IVA | Canoni per P.IVA o minimi garantiti partner; Zucchetti è concorrente diretto (Windent) | **Scartati** per conflitto/costi fissi per P.IVA e frizione onboarding |
| **Invoicetronic / B2Brouter** [F35] | **SÌ** | **NO** | **Esterna / Add-on** | **Eccellente** (REST moderna, Sandbox gratuita) | **Bassa** | Invoicetronic €0,10 → €0,02/doc | **Scartati** come connettore unico (manca STS); Invoicetronic ottimo fallback solo-SDI |

### 3.2 Frizione di Onboarding dello Studio & Gestione Finestra 5 Giorni (`F-06`)

1. **Onboarding SDI (`F-02`) — 2 minuti, zero burocrazia:**
   - Per emettere fatture attive B2B/fondi (`~10%`) via API intermediario non serve registrare alcun codice destinatario sul portale AdE (necessario solo in v2 per il ciclo passivo `F-09`). Lo studio completa la propria anagrafica fiscale (`amm_intestazione` multi-tenant) e firma il mandato digitale verso il provider SDI.
2. **Conservazione a Norma AgID SDI (`F-07`) — Attenzione alla trappola dei €30/anno/P.IVA:**
   - **Via Lean (Default v1 — €0/studio):** in onboarding Toof guida lo studio in 2 minuti ad attivare il servizio **gratuito di Conservazione Elettronica dell'Agenzia delle Entrate (15 anni)** nel portale *Fatture e Corrispettivi* (`F37`), che conserva automaticamente tutte le fatture SDI transitate.
   - **Via Managed (Turnkey / Opzione Premium):** conservazione AgID automatica via API (`A-Cube Global Preservation` o `Aruba DocFly` wholesale negoziato a volume: ~€0,80–€1,00/studio/mese fino a 200 studi → €0,25–€0,50/studio/mese a 1k–20k studi). **Evitare tassativamente** listini retail per P.IVA come €30/anno/P.IVA (€2,50/studio/mese = €50.000/mese a 20k studi!).
3. **Onboarding Sistema TS (`F-04`, `F-06`) — Credenziali Dirette vs Delega Terzo Inviante:**
   - **Via raccomandata (Credenziali Dirette STS cifrate):** lo studio inserisce una tantum in Toof `Username` + `Password` + `Pincode` TS (prelevati dalla sezione *"Stampa Pincode"* del portale Sistema TS). Salvati cifrati con DEK per studio in `TenantSecretsService` (OKMS UE). **Zero iter di delega burocratico**, attivazione immediata in 3 minuti! Poiché la password del portale TS scade periodicamente (90 gg), Toof espone un alert proattivo a −15 gg e guida l'aggiornamento in 30 secondi.
   - **Nota sulla Delega Terzo Inviante (`F36`):** sul portale TS la delega a soggetto terzo richiede che il delegato sia **intermediario abilitato Entratel** ex art. 3 c. 3 DPR 322/1998 (commercialisti, CAF, ecc.) — una software house SaaS S.r.l. non lo è automaticamente. L'uso delle credenziali dirette del titolare (o della struttura sanitaria) cifrate lato server è lo standard di mercato di tutti i gestionali medici cloud italiani (`⚖️` validazione commercialista già prevista in `03`).
4. **Resilienza, Idempotenza e Finestra 5 Giorni (`F-06`):**
   - Ogni fattura B2C non-opposta inserisce atomically (stessa transazione DB) un record in `fiscal_outbox` + job Procrastinate su `q_fiscal_sts_sdi` con `job_idempotency_key = sha256(studio_id + invoice_id + op_type)`.
   - **Invio continuativo (settimanale/mensile o real-time on-demand)** invece di aspettare il 31 gennaio (pur rispettando la cadenza annuale del DM 29/10/2025): evita i picchi di congestione Sogei di fine gennaio e massimizza il margine di correzione!
   - **Gestione scarti & finestra 5 giorni (sanzione 100 €/doc, max 50.000 €):** il webhook A-Cube (o il polling esiti WS diretto ogni 2h su `q_fiscal_sts_sdi`) scarica il protocollo e il CSV/XML degli errori; in caso di **scarto o accoglimento con warning**, Toof apre un banner bloccante rosso in dashboard segreteria + email/notifica al Titolare con countdown esplicito **"Correggi e reinvia entro 5 giorni dalla scadenza"** e bottone di correzione rapida CF/importo/tracciabilità (`F-05`).

### 3.3 Break-Even Esatto: API Intermediario STS vs Web Service SOAP STS Diretto

Uno dei risultati più rilevanti di `05b` è il calcolo esatto del punto di pareggio per costruire in casa il connettore **Web Service SOAP STS diretto** (`DocumentoSpesa730p` / `InvioTelematicoSpeseSanitarie730p`, XSD MEF, cifratura RSA PKCS#1 del CF e Pincode con certificato pubblico `SanitelCF.cer`, client mTLS/SOAP verso Sogei, test ambiente di prova MEF [F36]), che ha **costo variabile €0,00/documento**:

- **Stima effort build diretto WS SOAP STS (input per `06`):** **15–25 giorni-persona** Senior Backend (media **20 gg** → benchmark **12.000 €** una tantum a 600 €/gg, ammortizzato su 24 mesi = **500 €/mese**).
- **Manutenzione ricorrente annua WS SOAP STS** (aggiornamenti XSD MEF, rinnovo annuale `SanitelCF.cer`, adeguamenti normativi): **~3–5 gg/anno** = **3.000 €/anno** (**250 €/mese** fino a 1.000 studi; **400 €/mese** da 5.000 studi).
- **Costo mensile totale WS STS diretto (TCO ammortizzato 24m):** **750 €/mese** (solo OPEX manutenzione post-ammortamento: **250 €/mese**).
- **Risparmio unitario per studio/mese sostituendo il 90% dei volumi (STS) con WS diretto:**
  - **Mix Reale Italiano (`117,2 STS/mese`):** a €0,025/doc = **€2,93/studio/mese** (a €0,022/doc = **€2,58/studio/mese**).
  - **Profilo Medio BASE (`198 STS/mese`):** a €0,025/doc = **€4,95/studio/mese** (a €0,022/doc = **€4,36/studio/mese**).

| Metrica Break-Even (WS SOAP STS Diretto vs API Intermediario) | Profilo Medio BASE (`198 STS/m`) | **Mix Reale Italiano (`117,2 STS/m`)** |
|---|---:|---:|
| **Break-even puro OPEX manutenzione** (€250/mese ÷ risparmio/studio @ €0,025/doc) | **51 studi** | **85 studi** |
| **Break-even TCO completo (build ammortizzato 24m + manutenzione = €750/mese)** @ €0,025/doc | **152 studi** | **256 studi** |
| **Break-even TCO completo** @ €0,022/doc (fascia volume medio) | **172 studi** | **291 studi** |
| **Risparmio netto annuo a 1.000 studi** *(Hybrid WS STS + API 10% SDI vs API All)* | **+35.900 €/anno** | **+20.124 €/anno** |
| **Risparmio netto annuo a 5.000 studi** | **+142.000 €/anno** | **+83.476 €/anno** |
| **Risparmio netto annuo a 20.000 studi** | **+440.000 €/anno** | **+267.058 €/anno** |

> **Verdetto netto Fiscale (`05b`):**
> 1. **0 → ~250 studi (v1 / M1–M2):** integrare **A-Cube** dietro un'interfaccia astratta `FiscalGatewayPort` (due porte separate: `SdiPort` e `StsPort`) per coprire SDI + STS + Conservazione in 1 sola integrazione REST (€0 setup, €52–€573/mese totali da 10 a 200 studi).
> 2. **A ~250 studi (M3 — Break-even confermato tra 152 e 291 studi):** attivare lo switch trasparente della sola `StsPort` sul **Web Service SOAP STS diretto (€0/doc)**, mantenendo A-Cube (o Openapi/Invoicetronic) **solo per il 10% di fatture SDI** (`13 fatture/studio/mese` → appena **€0,19–€0,35/studio/mese**!).
> 3. **Conservazione SDI (`F-07`):** default v1 tramite **AdE Conservazione Gratuita (15 anni, €0/studio)** con onboarding guidato; Conservazione AgID gestita in-app tramite contratto wholesale volume (mai €30/anno/P.IVA retail!).

---

## 4. Blocco 4 — Add-on Firma FEA OTP via Browser (`C-03`, `C-04`, `D-002`)

Nel vincolo `D-002` (**nessun hardware/tavoletta grafometrica USB né agente locale**), il consenso informato clinico (`L. 219/2017`) + Informativa IA (`R-08`) + Privacy (`P-12`) segue un **doppio binario**:
1. **Flusso Base v1 (Incluso nel canone — €0 COGS):** generazione PDF da `den_consensi` → stampa in studio → firma autografa paziente → upload scansione in Bucket 2 S3 UE.
2. **Add-on Paperless Opzionale — FEA OTP via Browser (`C-03`, `C-04`):** il paziente legge il consenso sul tablet/PC di segreteria (o sul proprio smartphone via link temporaneo), si identifica (verifica documento d'identità registrata in segreteria ai sensi del **DPCM 22/2/2013** `⚖️`), inserisce il codice **OTP ricevuto via SMS/email**, appone la firma **FEA (PAdES)** con audit trail certificato e il PDF firmato viene versato in **Conservazione a norma AgID 10 anni** (`C-04`).

### 4.1 Matrice Comparativa Provider API FEA OTP + Conservazione AgID (Nov. 2026)

| Provider | Conformità DPCM 22/2/2013 (FEA IT) | Conservazione AgID 10y Nativa | Canone Fisso API | Costo Unitario FEA OTP (IVA escl.) | Qualità API / DX | Verdetto |
|---|---|---|---|---|---|---|
| **Openapi.com `eSignature`** *(motore QTSP Namirial/eIDAS)* [F38] ★ | **SÌ** (FEA OTP eIDAS/CAD) | **Esterna** (abbinabile via API Conservatore AgID +€0,15–€0,25) | **€0 / mese** *(puro Wallet pay-per-use!)* | **€0,69 / firma FEA OTP** *(+€0,15 TSA UE; sconti in abbonamento fino ~€0,45–€0,55)* | **Eccellente:** REST/JSON moderna, sandbox gratuita, €0 setup | **VINCITORE v1 (0 → 200 studi)** — Zero costi fissi, ideale per add-on a consumo puro |
| **Namirial** (`eSignAnyWhere` / Namirial Sign + LTA) [F39] ★ | **SÌ (QTSP leader IT)** | **SÌ (nativa AgID LTA)** | Contratto Corporate/Partner (canone/minimi volume) | **€0,50 – €1,20 / firma** *(scende a €0,35–€0,60 a volumi alti)* | **Molto buona:** REST API orchestrata, iframe/browser white-label | **VINCITORE scala (≥ 200 studi)** — Unico QTSP con FEA + LTA AgID nativa a volumi enterprise |
| **Aruba** (`Aruba Sign / FEA OTP API` + `DocFly`) [F40] | **SÌ (QTSP IT)** | **SÌ (DocFly AgID)** | Certified Platform €99,90/anno base; API Partner su volume | **€0,40 – €0,90 / firma** *(+ DocFly a GB/doc)* | **Media:** mix REST/SOAP, onboarding commerciale più lento | **Runner-up scala** — Miglior prezzo a volumi elevati, DX inferiore a Namirial/Openapi |
| **InfoCert** (`GoSign API` + `LegalDoc`) [F41] | **SÌ (QTSP Tinexta)** | **SÌ (LegalDoc AgID)** | Enterprise / Wallet su preventivo | **€0,70 – €1,40 / firma** *(+ LegalDoc)* | **Buona:** portale developer solido, taglio enterprise | Solido, ma meno competitivo sui prezzi per PMI odontoiatriche |
| **Yousign / Youtrust** [F42] | **Parziale** (eIDAS AES; verificare requisiti specifici DPCM 22/2/2013 `⚖️`) | **NO** (non Conservatore AgID → serve 2° provider!) | **€1.248/anno** (`API Plus`) / **€1.548/anno** (`API Pro`) | **€1,00 – €2,00 / firma AES+OTP** (oltre canone fisso!) | **Eccellente:** miglior UX browser e API REST | **Scartato in Italia** per canone fisso + costo alto AES + assenza Conservazione AgID |
| **Zucchetti** (`ZSign` / Digital Hub) | **SÌ** | **SÌ (AgID)** | Contratto Partner/ERP | Su preventivo | Media | **Scartato:** concorrente diretto sul gestionale odontoiatrico (**Windent**) |

### 4.2 Conferma Modello Economico Pass-Through a Consumo
- **Costo unitario all-in (FEA OTP + TSA + Conservazione AgID 10 anni):**
  - **v1 (Openapi.com + Conservazione AgID):** **€0,85 – €1,10 / firma** (zero canoni fissi per Toof!).
  - **Scala ≥ 200 studi (Namirial / Aruba Partner volume):** **€0,45 – €0,70 / firma**.
- **Impatto economico se fosse assorbita nel canone base** (volumi `03`: ~1.000 consensi/anno Medio BASE = 83/mese; Mix Reale IT ≈ 53 consensi/mese = 640/anno):
  - Mix Reale IT: `53 × €0,85` = **€45/studio/mese** in v1 (`€29/studio/mese` a scala) → **€580.000/mese a 20.000 studi**!
  - Profilo Medio BASE: `83 × €0,85` = **€71/studio/mese** in v1 (`€46/studio/mese` a scala)!
- **Verdetto confermato al 100%:** la **FEA OTP via browser NON va MAI inclusa nel canone base**, ma offerta esclusivamente come **Add-on opzionale pass-through a pacchetti prepagati** (es. pacchetti da 100 / 500 / 1.000 firme venduti allo studio a consumo con ricarica automatica → **COGS netto sul canone base Toof = €0/studio/mese**).

---

## 5. Modello Economico Completo dei Connettori: 10 → 20.000 Studi (Input per Filone `07`)

Tutti i valori sono in **€ IVA esclusa**, calcolati con cambio `1 € = 1,11 USD` (`D-007`) sui volumi di `ASSUNZIONI.md` v1 e del **Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande)** di `04`/`05a`.

### 5.1 Costi Una Tantum dei Connettori (Escluso Effort Sviluppo stimato in `06`)

| Voce Una Tantum | Milestone | Costo (€ IVA escl.) | Note |
|---|---|---|---|
| Verifica OAuth Google Sensitive (`gmail.send`, `calendar.events`) | M1 | **0 €** | Gratuita (1–2 settimane) |
| Microsoft Publisher Verification (MCPP PartnerID) | M1–M2 | **0 €** | Gratuita (1–3 settimane) |
| Approvazione Meta Tech Provider + Embedded Signup + Coexistence | M2 | **0 €** | Gratuita (2–4 settimane) |
| Setup API A-Cube (SDI + STS + Conservazione) / Openapi.com FEA | M1–M2 | **0 €** | €0 attivazione, Sandbox gratuite |
| Accreditamento & test ambiente prova MEF per WS SOAP STS diretto | M3 (≥ 250 studi) | **0 €** *(solo effort dev ~15–25 gg in `06`)* | Nessuna tassa MEF/Sogei per accesso WS |
| **Totale Costi Esterni Una Tantum Connettori** | **M1–M3** | **0 €** | *(Effort dev stimato nel filone `06`; validazioni legali/fiscali già incluse in `02`/`03`)* |

### 5.2 Costi Ricorrenti Mensili — Mix Reale Italiano (10 → 20.000 Studi, IVA escl.)

*(Architettura raccomandata: Google CASA AL1 €64/m [€0 in pilota M1] → AL2 €375/m da ≥5k studi; Fiscale Ibrido = A-Cube SDI+STS fino a 200 studi → switch WS SOAP STS diretto da ≥250 studi + API solo per il 10% SDI + €250–€400/m manutenzione STS; Microsoft Graph €0; PEC €0; Calendar €0; FEA OTP pass-through €0 sul canone base. Prima riga: **€/studio/mese** · Seconda riga: **€/mese totale**.)*

| Studi ($N$) | Google CASA *(AL1→AL2)* | Fiscale Ibrido *(SDI+STS, AdE €0)* | Conserv. AgID Gestita *(opz. wholesale)* | **COGS CORE TOOF (Lean: AdE €0)** ★ | **COGS CORE TOOF (+Cons. AgID)** | *Ref. Pass-Through: WhatsApp Meta (Ut → Prud)* ¹ | *Ref. All-In (Core+Cons+WA Prud)* ² |
|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** ³ | 64 € ³ | 52 € | 10 € | **11,63 €**<br>*(116 €)* ³ | **12,63 €**<br>*(126 €)* | 8,72–10,32 €<br>*(87–103 €)* | 22,95 €<br>*(229 €)* |
| **50** | 64 € | 195 € | 50 € | **5,19 €**<br>*(259 €)* | **6,19 €**<br>*(309 €)* | 8,72–10,32 €<br>*(436–516 €)* | 16,51 €<br>*(825 €)* |
| **200** | 64 € | 573 € | 160 € | **3,19 €**<br>*(637 €)* | **3,99 €**<br>*(797 €)* | 8,72–10,32 €<br>*(1.744–2.064 €)* | 14,31 €<br>*(2.861 €)* |
| **1.000** ⁴ | 64 € | 536 € ⁴ | 500 € | **0,60 €**<br>*(601 €)* | **1,10 €**<br>*(1.101 €)* | 8,72–10,32 €<br>*(8.718–10.320 €)* | 11,42 €<br>*(11.420 €)* |
| **5.000** | 375 € | 1.507 € | 1.750 € | **0,38 €**<br>*(1.882 €)* | **0,73 €**<br>*(3.632 €)* | 8,72–10,32 €<br>*(43.591–51.598 €)* | 11,05 €<br>*(55.230 €)* |
| **10.000** | 375 € | 2.613 € | 2.500 € | **0,30 €**<br>*(2.989 €)* | **0,55 €**<br>*(5.489 €)* | 8,72–10,32 €<br>*(87.182–103.197 €)* | 10,87 €<br>*(108.685 €)* |
| **20.000** | 375 € | 3.785 € | 5.000 € | **0,21 €**<br>*(4.161 €)* | **0,46 €**<br>*(9.161 €)* | 8,72–10,32 €<br>*(174.364–206.393 €)* | 10,78 €<br>*(215.554 €)* |

*Note alla tabella:*
1. **WhatsApp Meta (Pass-Through diretto studio → Meta):** con architettura Tech Provider + WABA dello studio, questo costo è fatturato **direttamente da Meta allo studio** (`€0` nel P&L di Toof). Range: `€8,72/studio/m` (tutti Utility incl. recall) → `€10,32/studio/m` (prudenziale: recall classificati Marketing a €0,0658). SMS fallback opzionale (10% Utility, Brevo): `+€1,37/studio/m` pass-through.
2. **All-In di riferimento:** indica il costo totale se Toof decidesse commercialmente di assorbire sia la Conservazione AgID gestita sia il traffico WhatsApp Meta nel proprio canone SaaS (esclusi FEA OTP e SMS fallback).
3. **Pilota M1 (10 studi ≤ 100 utenti):** senza CASA AL1 attivo, il COGS Core Lean scende a **52 €/mese (5,21 €/studio/mese)**.
4. **Effetto Break-Even WS SOAP STS diretto (≥ 250 studi):** a 1.000 studi il costo fiscale **diminuisce in valore assoluto** passando da 573 €/m (200 studi via API) a 536 €/m (1.000 studi via WS STS diretto + API solo per il 10% SDI!), risparmiando **€20.124/anno a 1.000 studi** e **€267.058/anno a 20.000 studi**!

### 5.3 Sensitività Profilo Medio BASE (220 fatture/m, 594 WA/m — € IVA escl.)

| Studi ($N$) | **COGS CORE TOOF (Lean: AdE €0)** | **COGS CORE TOOF (+Cons. AgID)** | *Ref. Pass-Through: WhatsApp Meta (Ut → Prud)* |
|---:|---:|---:|---:|
| **10** | **13,02 €/st** *(130 €/m)* | **14,02 €/st** *(140 €/m)* | 14,73–17,44 €/st *(147–174 €/m)* |
| **50** | **6,12 €/st** *(306 €/m)* | **7,12 €/st** *(356 €/m)* | 14,73–17,44 €/st *(737–872 €/m)* |
| **200** | **5,16 €/st** *(1.032 €/m)* | **5,96 €/st** *(1.192 €/m)* | 14,73–17,44 €/st *(2.946–3.487 €/m)* |
| **1.000** | **0,80 €/st** *(798 €/m)* | **1,30 €/st** *(1.298 €/m)* | 14,73–17,44 €/st *(14.731–17.437 €/m)* |
| **5.000** | **0,53 €/st** *(2.645 €/m)* | **0,88 €/st** *(4.395 €/m)* | 14,73–17,44 €/st *(73.656–87.186 €/m)* |
| **10.000** | **0,36 €/st** *(3.635 €/m)* | **0,61 €/st** *(6.135 €/m)* | 14,73–17,44 €/st *(147.312–174.372 €/m)* |
| **20.000** | **0,32 €/st** *(6.495 €/m)* | **0,57 €/st** *(11.495 €/m)* | 14,73–17,44 €/st *(294.624–348.744 €/m)* |

---

## 6. Tabella Riassuntiva Schede Connettori (Priorità v1 vs v2)

| Connettore | Metodo / Protocollo | Titolare Account | Priorità | Audit / Approvazioni Periodiche | Rischio Sospensione & Mitigazione |
|---|---|---|---|---|---|
| **Gmail (`gmail.readonly`+`send`)** | Gmail REST API + OAuth2 PKCE | Studio | **v1** (`send` M1; `readonly` M2) | **CASA AL1 annuale** (~€770/a; AL2 ~€4.500/a ≥5k) + Limited Use AI policy | Medio se rinnovo CASA ritardato → alert scadenza LoV −90 gg; fallback IMAP |
| **Microsoft 365 Mail** | Microsoft Graph REST + Webhook + Delta | Studio | **v1 (M2)** | Publisher Verification MCPP una tantum (€0) | Basso; rinnovo sub ogni 48h + delta fallback 6h |
| **PEC & IMAP/SMTP** | IMAP TLS 993 + SMTP TLS 465 + Parser `daticert.xml` | Studio | **v1 (M1/M2)** | Nessuna | Medio su scadenza Password Applicativa → healthcheck & alert immediato studio |
| **Calendar Bidirezionale** | Google `events.watch` (`calendar.events`) + MS Graph | Studio (Toof = SoT) | **v1 (M1/M2)** | Google Sensitive OAuth (€0) + MS Publisher (€0) | Basso; job rinnovo automatico TTL su `q_messaging_sync` |
| **WhatsApp Cloud API** | Meta Cloud API Diretta (Tech Provider + Embedded Signup + Coexistence) | **Studio (WABA proprio)** | **v1 (M2)** | Business Verification + App Review una tantum (€0) | Medio su template/policy sanitarie → guardrail `P-13` anti-dati clinici + template bloccati |
| **SMS Fallback** | Brevo / Skebby REST API UE | Toof (ricarica studio) | **v1 opz. / v2** | Registrazione alias mittente AGCOM | Basso |
| **SDI + STS + Conservazione** | **v1:** A-Cube REST API (`F-02`/`F-04`/`F-07`)<br>**M3 (≥250):** WS SOAP STS diretto + API solo 10% SDI | Studio (credenziali TS cifrate; mandato SDI) | **v1 Bloccante G1** | Rinnovo annuale certificato `SanitelCF.cer` (M3); scadenza pwd TS 90 gg | Alto (sanzione 100 €/doc) → Outbox ACID `q_fiscal_sts_sdi` + alert scarti 5 gg `F-06` |
| **FEA OTP via Browser** | **v1:** Openapi.com `eSignature` (€0 fissi)<br>**M3 (≥200):** Namirial / Aruba Partner | Toof (pass-through studio) | **v1 Add-on opz.** | Verifica legale DPCM 22/2/2013 (`⚖️`) | Basso; flusso base carta+upload sempre disponibile |
