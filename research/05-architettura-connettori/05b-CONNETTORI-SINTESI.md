# 05b — Connettori Esterni (Posta/PEC/Calendar, WhatsApp, SDI/STS/Conservazione, FEA OTP) · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** Solo connettori esterni (`05b`; esclusi architettura `05a` e importatori gestionali `05c`) · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `SINTESI.md` 01–03, `05a-ARCHITETTURA-SINTESI.md` · **Cambio:** `1 € = 1,11 USD` (`D-007`, IVA escl.)

---

## 1. Verdetti Netti sui 4 Blocchi (Cosa Fare in v1, Cosa Evitare, Workaround CASA)

1. **Email, PEC e Calendar (Google CASA, Microsoft 365, PEC):**
   - **Scoperta chiave Google CASA (nov. 2026):** `gmail.send` e `calendar.events` sono scope **`Sensitive`** (verifica Google gratuita, **NO CASA**); solo `gmail.readonly` / `gmail.modify` sono **`Restricted`** e attivano **CASA AL1** (ex-Tier 2, lab-verified: **$499–$855/anno** con Secusy/TAC Security = **€610–€770/anno** ≈ **€64/mese totali** sull'intera piattaforma; **AL2** ex-Tier 3 manuale: **~€4.500/anno** a ≥ 5.000 studi). Obbligatoria clausola *Google Workspace Limited Use* (divieto training AI, già coperta da ZDR `P-03`).
   - **Verdetto & workaround v1:** in **pilota M1** (≤ 100 utenti test) partire a **€0** con `gmail.send` + `calendar.events` (Sensitive) + IMAP/SMTP generico/PEC; per il lancio commerciale **M2 fare subito CASA AL1 con TAC Security (~€770/anno)** invece di degradare la UX di `muse.py` con App Password fragili o inoltri dedicati (Google ha dismesso i *Less Secure Apps* il 14/03/2025). **Evitare** `gmail.modify` e `mail.google.com`.
   - **Microsoft 365 & Calendar:** OAuth multi-tenant + **Microsoft Publisher Verification (MCPP)** a **€0 una tantum / €0/anno** (nessun audit annuale). Sync 100% **webhook-based** (eliminato polling): Google `events.watch` (~7 gg TTL) + `syncToken` e MS Graph Subscriptions (**max 4.230 min / 2,93 gg TTL**) + `deltaLink`, rinnovati automaticamente su `q_messaging_sync` (`calendar_events` = Source of Truth, export minimizzato senza dati clinici `P-13`).
   - **PEC (Aruba, Legalmail/InfoCert, Namirial, Register):** connettore nativo **IMAP TLS (993) + SMTP TLS (465)** con **Password Applicativa** (obbligatoria con 2FA attiva), credenziali cifrate in `TenantSecretsService` (OKMS UE), polling incrementale per `UID` su `q_messaging_sync`, parser `daticert.xml` / `postacert.eml` / `smime.p7s` con correlazione ricevute di accettazione/consegna e archiviazione integra su S3 UE (Bucket 2/3 WORM). **Costo per Toof: €0.**

2. **WhatsApp Business Cloud API (Multi-Tenant, Vincolo `P-13`):**
   - **Verdetto netto:** accreditarsi direttamente come **Meta Tech Provider** (€0 fissi, €0 setup, 2–4 sett.) con **Embedded Signup v4/v5 + WhatsApp Coexistence (`whatsapp_business_app_onboarding: On`)**. Ogni studio collega il proprio numero WhatsApp Business in 5 minuti **senza perdere l'app mobile** (unico vincolo: aprire l'app 1 volta ogni 14 gg) e mantiene la **titolarità diretta del proprio WABA** (coerente con `02`: Meta è Responsabile diretto dello studio, **€0 COGS per Toof**). Guardrail `P-13` bloccante su template puramente logistici senza dati clinici.
   - **Listino ufficiale Meta Italia (+39, nov. 2026, post-riforma 1/10/2026):** **Utility €0,0248/msg** ($0,0300, a pagamento anche in finestra 24h), **Marketing €0,0658/msg** ($0,0795), **Service €0 fino a 1.000 msg/mese/numero** (tutti i profili Piccolo/Medio/Grande restano a **€0**!). Costo diretto allo studio: **€8,72–€10,32/mese** (Mix IT: 312,5 Utility + 39,1 Recall; range Utility→Marketing sui recall) · **€14,73–€17,44/mese** (Profilo Medio). SMS fallback 10% (opzionale a consumo): Brevo UE **+€1,37/studio/mese**.
   - **Cosa evitare:** **NO BSP intermediari!** Twilio aggiunge **$0,005/msg anche sui messaggi in entrata** (+€2,52/studio/m = +€604k/anno a 20k studi); 360dialog costa **€49/mese/numero** (+€11,76M/anno a 20k studi).

3. **Connettore Fiscale Unico: SDI + Sistema TS + Conservazione AgID (`F-02`, `F-04`, `F-06`, `F-07`):**
   - **Verdetto v1 (0 → ~250 studi):** **A-Cube (`acubeapi.com`)** dietro `FiscalGatewayPort` (`SdiPort` + `StsPort`) — **unico provider API-first moderno (REST/JSON, OpenAPI, Webhook real-time, Sandbox gratuita, €0 setup)** che copre tutti e 3 i pilastri. Onboarding STS con **credenziali dirette TS cifrate** (`Username`/`Password`/`Pincode` in `TenantSecretsService`, alert scadenza pwd 90 gg) + coda ACID `q_fiscal_sts_sdi` con alert bloccante finestra **5 gg** (`F-06`).
   - **Break-even esatto WS SOAP STS diretto:** **152–172 studi** (Profilo Medio, 198 STS/m) · **256–291 studi** (Mix Reale IT, 117,2 STS/m) considerando build 20 gg ammortizzato 24m + €250/m manutenzione (`€750/m` vs €0,022–€0,025/doc). **A ~250 studi (M3)** switchare la sola `StsPort` sul **WS SOAP STS diretto (€0/doc)**, tenendo l'API intermediario solo per il **10% SDI** (`13 fatture/studio/m`): risparmio **€20.124/anno a 1k studi** e **€267.058/anno a 20k studi**!
   - **Trappola Conservazione AgID da evitare:** dal 1/1/2027 alcuni provider (es. Openapi.com) introducono **€30/anno/P.IVA** (€600k/anno a 20k studi!). In v1 usare come default la **Conservazione gratuita AdE (15 anni, €0/studio)** guidata in onboarding per il 10% SDI, negoziando tariffe wholesale (€0,25–€0,80/studio/m) per chi vuole la conservazione gestita in-app.

4. **Add-on Firma FEA OTP via Browser (`C-03`, `C-04`, `D-002`):**
   - **Verdetto netto:** confermato al 100% **modello pass-through a consumo** (pacchetti prepagati allo studio → **€0 COGS nel canone base**, che include il flusso gratuito stampa + firma autografa + upload). In **v1 (0–200 studi)** integrare **Openapi.com `eSignature`** (€0 canone fisso, **€0,69/firma FEA OTP** + €0,15–€0,25 TSA/Conservazione AgID = **€0,85–€1,10/firma** all-in); da **≥ 200 studi** migrare a contratto diretto **Namirial `eSignAnyWhere`** (o **Aruba + DocFly**) scendendo a **€0,45–€0,70/firma** con Conservazione AgID nativa. **Evitare** Yousign (canone fisso €1.248–€1.548/anno + no Conservatore AgID) e Zucchetti (concorrente Windent).

---

## 2. Matrici Comparative Provider (SDI/STS/Conservazione & FEA OTP)

### 2.1 Provider Fiscali API-First Multi-Tenant (Nov. 2026)

| Provider | SDI | STS 730 | Cons. AgID 10y | API / Webhook / Sandbox | Listino Verificato (IVA escl.) | Scelta |
|---|---|---|---|---|---|---|
| **A-Cube** ★ | SÌ | **SÌ nativo** | **SÌ nativa** | REST/JSON, Webhook, Sandbox €0 | €0 setup; volume custom (~€0,04→€0,013/doc) | **v1 (0–250 studi)** |
| **WS SOAP STS Diretto** ★ | NO | **SÌ diretto** | NO (solo B2C) | SOAP/XML + `SanitelCF.cer` | **€0/doc** (+€250–€400/m maint; build 20 gg) | **M3 (≥250 studi)** |
| **Openapi.com** | SÌ | NO nativo | **€30/a/P.IVA (2027!)** | REST/JSON, Wallet, Sandbox €0 | SDI €0,049 → €0,0135/doc | Solo backup SDI |
| **Fatt. Elett. + STS API** | SÌ | SÌ (2° serv.) | Esterna (AdE) | REST, 2 API, Sandbox €0 | `M500` €25/m · `M5000` €100/m (€0,02) · `M50k` €850/m | Runner-up v1 |
| **Aruba / Namirial / TS** | SÌ | NO / Verticali | SÌ (QTSP) | REST/SOAP, partner B2B | Canoni per P.IVA (~€29,90+/a) o enterprise | Solo Cons. wholesale |

### 2.2 Provider FEA OTP via Browser + Conservazione AgID (Nov. 2026)

| Provider | FEA DPCM 22/2/13 | Cons. AgID Nativa | Canone Fisso | Costo FEA OTP (IVA escl.) | Scelta |
|---|---|---|---|---|---|
| **Openapi.com `eSignature`** ★ | SÌ | Esterna (+€0,15–0,25) | **€0/mese** | **€0,69/firma** (+€0,15 TSA) | **v1 (0–200 studi, pass-through)** |
| **Namirial `eSignAnyWhere`** ★ | SÌ (QTSP) | **SÌ (LTA AgID)** | Contratto partner | **€0,45–€0,70/firma** (volume) | **Scala ≥200 studi (pass-through)** |
| **Aruba Sign + DocFly** | SÌ (QTSP) | **SÌ (DocFly)** | €99,90/a base / Partner | **€0,40–€0,90/firma** | Runner-up scala |
| **InfoCert GoSign + LegalDoc** | SÌ (QTSP) | **SÌ (LegalDoc)** | Enterprise / Wallet | **€0,70–€1,40/firma** | Enterprise (più caro) |
| **Yousign / Youtrust** | Parziale (`⚖️`) | **NO** | **€1.248–€1.548/a** | €1,00–€2,00/firma AES | **Scartato** |

---

## 3. Tabella Costi Connettori: 10 → 20.000 Studi (Mix Reale Italiano, IVA escl. — Input per `07`)

**Costi esterni una tantum connettori:** **€0** (OAuth Google Sensitive, MS MCPP, Meta Tech Provider, Sandbox/Setup A-Cube & Openapi, accreditamento WS MEF sono tutti gratuiti; l'effort di sviluppo entra in `06`).  
**Costi ricorrenti mensili** *(prima riga: **€/studio/mese** · seconda riga: **€/mese totale**)*:

| Studi ($N$) | Google CASA *(AL1→AL2)* | Fiscale Ibrido *(SDI+STS, AdE €0)* | Cons. AgID Gestita *(opz.)* | **COGS CORE TOOF (Lean: AdE €0)** ★ | **COGS CORE TOOF (+Cons. AgID)** | *Pass-Through Studio: WA Meta (Ut→Prud)* ¹ | *Ref. All-In (Core+Cons+WA)* ² |
|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** ³ | 64 € ³ | 52 € | 10 € | **11,63 €**<br>*(116 €)* ³ | **12,63 €**<br>*(126 €)* | 8,72–10,32 €<br>*(87–103 €)* | 22,95 €<br>*(229 €)* |
| **50** | 64 € | 195 € | 50 € | **5,19 €**<br>*(259 €)* | **6,19 €**<br>*(309 €)* | 8,72–10,32 €<br>*(436–516 €)* | 16,51 €<br>*(825 €)* |
| **200** | 64 € | 573 € | 160 € | **3,19 €**<br>*(637 €)* | **3,99 €**<br>*(797 €)* | 8,72–10,32 €<br>*(1.744–2.064 €)* | 14,31 €<br>*(2.861 €)* |
| **1.000** ⁴ | 64 € | 536 € ⁴ | 500 € | **0,60 €**<br>*(601 €)* | **1,10 €**<br>*(1.101 €)* | 8,72–10,32 €<br>*(8.718–10.320 €)* | 11,42 €<br>*(11.420 €)* |
| **5.000** | 375 € | 1.507 € | 1.750 € | **0,38 €**<br>*(1.882 €)* | **0,73 €**<br>*(3.632 €)* | 8,72–10,32 €<br>*(43.591–51.598 €)* | 11,05 €<br>*(55.230 €)* |
| **10.000** | 375 € | 2.613 € | 2.500 € | **0,30 €**<br>*(2.989 €)* | **0,55 €**<br>*(5.489 €)* | 8,72–10,32 €<br>*(87.182–103.197 €)* | 10,87 €<br>*(108.685 €)* |
| **20.000** | 375 € | 3.785 € | 5.000 € | **0,21 €**<br>*(4.161 €)* | **0,46 €**<br>*(9.161 €)* | 8,72–10,32 €<br>*(174.364–206.393 €)* | 10,78 €<br>*(215.554 €)* |

*¹ WhatsApp fatturato direttamente da Meta allo studio sul proprio WABA (€0 COGS Toof). SMS fallback opzionale: +€1,37/studio/m pass-through. FEA OTP add-on opzionale: €0,85→€0,55/firma pass-through (€0 COGS sul canone base). ² Solo riferimento se Toof decidesse di includere WhatsApp+Cons. nel canone. ³ In pilota M1 (≤100 utenti senza CASA): Core Lean = **52 €/m (5,21 €/studio/m)**. ⁴ Switch WS SOAP STS diretto da ≥250 studi. **Sensitività Profilo Medio BASE (Core Lean / Core + Cons.):** 10 studi `130 € / 140 €` · 50 studi `306 € / 356 €` · 200 studi `1.032 € / 1.192 €` · 1.000 studi `798 € / 1.298 €` · 5.000 studi `2.645 € / 4.395 €` · 10.000 studi `3.635 € / 6.135 €` · 20.000 studi `6.495 € / 11.495 €/mese`.*

**Aggiornamento proposto per `ASSUNZIONI.md` §6:** tariffe ufficiali Meta Italia nov. 2026 = **€0,0248 Utility/Auth · €0,0658 Marketing · €0 Service fino a 1.000 msg/mese/numero**.
