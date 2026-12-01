# 05b — Connettori Esterni (Posta/PEC/Calendar, WhatsApp, SDI/STS/Conservazione, FEA OTP) · FONTI

**Data ultima verifica:** 2026-11-30  
**Criterio:** Solo documentazione primaria, listini ufficiali, specifiche ministeriali/AgID e provider autorizzati aggiornati a novembre 2026.

---

## 1. Email, Google CASA, Microsoft Graph, PEC e Calendar

| # | Titolo / Argomento | Ente / Fornitore | URL | Data consultazione |
|---|---|---|---|---|
| F01 | Gmail API — OAuth 2.0 Scopes (`gmail.send` Sensitive vs `gmail.readonly`/`gmail.modify` Restricted) | Google Developers | https://developers.google.com/workspace/gmail/api/auth/scopes | 2026-11-30 |
| F02 | Google Workspace API User Data Policy & Limited Use (divieto training modelli AI/ML generalizzati) | Google Developers | https://developers.google.com/workspace/workspace-api-user-data-developer-policy | 2026-11-30 |
| F03 | OAuth API Verification FAQs & Security Assessment (CASA) | Google Cloud Help | https://support.google.com/cloud/answer/13460464 | 2026-11-30 |
| F04 | Google Cloud Help — Security Assessments & Annual Recertification | Google Cloud Help | https://support.google.com/cloud/answer/10133246 | 2026-11-30 |
| F05 | CASA (Cloud Application Security Assessment) Framework v2 — Assurance Levels (AL1 / AL2) | App Defense Alliance (ADA) | https://appdefensealliance.dev/casa | 2026-11-30 |
| F06 | ADA Authorized Labs Directory (ISO/IEC 17025) | App Defense Alliance (ADA) | https://appdefensealliance.org/casa-authorized-labs | 2026-11-30 |
| F07 | ESOF AppSec ADA CASA Pricing (AL1 Basic $675 / Premium $855 / Enterprise $4.500; AL2 $4.500+) | TAC Security (ADA Lab) | https://tacsecurity.com/casa-tier-2-assessment/ | 2026-11-30 |
| F08 | CASA Tier 2 / AL1 & Tier 3 / AL2 Assessment Pricing ($3.000–$6.000 AL1; $5.000–$8.000+ AL2) | Leviathan Security Group (ADA Lab) | https://www.leviathansecurity.com/services/casa | 2026-11-30 |
| F09 | CASA AL1 ($499–$999) & AL2 ($2.999–$5.400 + $500 TrustCB) Transparent Pricing | Secusy / ValueMentor (ADA Lab) | https://secusy.ai/casa-tier-2-assessment/ | 2026-11-30 |
| F10 | Transition from Less Secure Apps (LSA) to OAuth in Google Workspace (enforcement 14/03/2025) & App Passwords with 2SV | Google Workspace Updates | https://workspaceupdates.googleblog.com/2023/09/winding-down-google-sync-and-less-secure-apps-support.html | 2026-11-30 |
| F11 | Google Calendar API — Push Notifications (`events.watch`), Expiration & Incremental Sync (`syncToken`) | Google Developers | https://developers.google.com/workspace/calendar/api/guides/push | 2026-11-30 |
| F12 | Microsoft Graph — Change Notifications for Outlook Mail/Calendar (TTL max 4.230 min, 1.000 sub/mailbox, Lifecycle Notifications) | Microsoft Learn | https://learn.microsoft.com/en-us/graph/api/resources/subscription | 2026-11-30 |
| F13 | Microsoft Graph — Use Delta Query to Track Changes in Mail & Calendar | Microsoft Learn | https://learn.microsoft.com/en-us/graph/delta-query-overview | 2026-11-30 |
| F14 | Microsoft Entra ID — Publisher Verification Overview (Microsoft AI Cloud Partner Program) | Microsoft Learn | https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview | 2026-11-30 |
| F15 | Configurazione PEC Aruba (`imaps.pec.aruba.it:993`, `smtps.pec.aruba.it:465`, Password Applicativa 2FA) | Aruba PEC Guide | https://guide.pec.it/posta-pec/utilizzo-pec/parametri-configurazione-client-posta.aspx | 2026-11-30 |
| F16 | Configurazione Legalmail InfoCert (`mbox.cert.legalmail.it:993`, `sendm.cert.legalmail.it:465`, Password Applicativa) | InfoCert Assistenza | https://help.infocert.it/guide/legalmail-configurazione-client/ | 2026-11-30 |
| F17 | Configurazione PEC Namirial (`imaps.sicurezzapostale.it:993`, `smtps.sicurezzapostale.it:465`, 2FA & Client) | Namirial Support | https://www.namirial.it/assistenza-pec/ | 2026-11-30 |
| F18 | Configurazione PEC Register.it (`pop.securemail.pro:993`, `authsmtp.securemail.pro:465`) | Register.it Guide | https://www.register.it/assistenza/configurazione-pec-client-posta/ | 2026-11-30 |
| F19 | Regole tecniche PEC — Busta di trasporto (`postacert.eml`), ricevute e `daticert.xml` (DPR 68/2005 e DM 2/11/2005) | AgID | https://www.agid.gov.it/it/piattaforme/posta-elettronica-certificata | 2026-11-30 |

---

## 2. WhatsApp Business Cloud API, Meta Tech Provider & SMS Fallback

| # | Titolo / Argomento | Ente / Fornitore | URL | Data consultazione |
|---|---|---|---|---|
| F20 | WhatsApp Business Platform — Pricing (Per-message model, riforma 1/10/2026: 1.000 Service/mese gratis/numero, Utility in finestra a pagamento, Volume Tiers per WABA) | Meta for Developers | https://developers.facebook.com/docs/whatsapp/pricing | 2026-11-30 |
| F21 | WhatsApp Business Platform Rate Card Italia (+39) — Nov. 2026 (EUR: Utility €0,0248, Auth €0,0248, Marketing €0,0658; USD: $0,0300 / $0,0795) | Meta Rate Card (via partner rate sheets) | https://developers.facebook.com/docs/whatsapp/pricing#rate-cards | 2026-11-30 |
| F22 | WhatsApp Tech Provider Program & Embedded Signup v4/v5 (onboarding multi-tenant WABA) | Meta for Developers | https://developers.facebook.com/docs/whatsapp/embedded-signup | 2026-11-30 |
| F23 | Onboarding WhatsApp Business App Users (Coexistence — `whatsapp_business_app_onboarding`, vincolo apertura app ogni 14 gg) | Meta for Developers | https://developers.facebook.com/docs/whatsapp/embedded-signup/custom-flows/onboarding-business-app-users | 2026-11-30 |
| F24 | WhatsApp Message Template Guidelines — Utility vs Marketing (promemoria appuntamento, checkup/recall senza promozioni) | Meta for Developers | https://developers.facebook.com/docs/whatsapp/updates-to-pricing/new-template-guidelines | 2026-11-30 |
| F25 | Twilio WhatsApp Business API Pricing ($0,005/msg inbound & outbound + tariffe Meta) | Twilio | https://www.twilio.com/en-us/whatsapp/pricing | 2026-11-30 |
| F26 | 360dialog WhatsApp Business API Pricing (€49/mese Regular, €99/mese Premium per numero, 0% markup) | 360dialog | https://www.360dialog.com/whatsapp-business-api/pricing | 2026-11-30 |
| F27 | SMS API Pricing Italia (+39): Brevo (~€0,043–€0,045/SMS), Skebby Alta Qualità (€0,075–€0,0925/SMS), Twilio ($0,0927 ≈ €0,084/SMS) | Brevo / Skebby / Twilio | https://www.brevo.com/pricing/ · https://www.skebby.it/prezzi/ · https://www.twilio.com/en-us/sms/pricing/it | 2026-11-30 |

---

## 3. Connettore Fiscale Unico: SDI, Sistema TS 730 e Conservazione a Norma AgID

| # | Titolo / Argomento | Ente / Fornitore | URL | Data consultazione |
|---|---|---|---|---|
| F28 | A-Cube Developer Documentation — Italy SDI, Sistema Tessera Sanitaria (`POST /sistema-ts/expenses`, `GET /receipts`, Webhooks) & Global Preservation API (AgID) | A-Cube | https://docs.acubeapi.com/ | 2026-11-30 |
| F29 | A-Cube Platform Overview (Sandbox gratuita, €0 attivazione, piani volume software house) | A-Cube | https://www.acubeapi.com/ | 2026-11-30 |
| F30 | Openapi.com — Fatturazione Elettronica SDI API Pricing (€0,049 Wallet → €0,0135 abbonamento, €0 setup) | Openapi S.p.A. | https://openapi.com/products/sdi | 2026-11-30 |
| F31 | Openapi.com Flash News — Conservazione a norma fatture SDI: canone €30 + IVA/anno per P.IVA dal 1° gennaio 2027 | Openapi S.p.A. | https://openapi.com/flash-news | 2026-11-30 |
| F32 | Fattura Elettronica API — Listino abbonamenti (`M50` €10/m, `M500` €25/m, `M5000` €100/m, `M50000` €850/m) e Ricariche (`R10000` €300, `R100000` €2.000) | Fattura Elettronica API | https://fattura-elettronica-api.it/prezzi/ | 2026-11-30 |
| F33 | Sistema TS API — Modello abbonamento / ricarica per invio spese sanitarie 730 via REST | Sistema TS API | https://www.sistema-ts-api.it/ | 2026-11-30 |
| F34 | Aruba Fatturazione Elettronica API REST, Utenza Premium Multicedente & Conservazione 10 anni (assenza modulo nativo STS) | Aruba S.p.A. | https://www.pec.it/fatturazione-elettronica.aspx · https://api.fatturazioneelettronica.aruba.it/ | 2026-11-30 |
| F35 | Invoicetronic API — SDI REST Pricing (€0,10 → €0,02/transazione, Sandbox gratuita, no STS) | Invoicetronic | https://invoicetronic.com/en/pricing/ | 2026-11-30 |
| F36 | Specifiche Tecniche Web Service SOAP Sistema Tessera Sanitaria (`InvioTelematicoSpeseSanitarie730p`, `DocumentoSpesa730p`, certificato `SanitelCF.cer`, deleghe Entratel) | MEF — Ragioneria Generale dello Stato / Sogei | https://sistemats1.sanita.finanze.it/portale/spese-sanitarie-specifiche-tecniche | 2026-11-30 |
| F37 | Servizio gratuito di Conservazione Elettronica Fatture SDI (15 anni, Portale Fatture e Corrispettivi) | Agenzia delle Entrate | https://ivaservizi.agenziaentrate.gov.it/portale/ | 2026-11-30 |

---

## 4. Add-on Firma FEA OTP via Browser e Conservazione AgID

| # | Titolo / Argomento | Ente / Fornitore | URL | Data consultazione |
|---|---|---|---|---|
| F38 | Openapi.com `eSignature` Unified API — Prezzi FEA OTP (€0,69/chiamata base), FES OTP (€0,09–€0,15), Marca Temporale UE (+€0,15), QES (€0,05 → €0,013) | Openapi S.p.A. | https://openapi.com/products/esignature | 2026-11-30 |
| F39 | Namirial `eSignAnyWhere` / Namirial Sign API & Long-Term Archiving AgID (QTSP eIDAS + DPCM 22/2/2013) | Namirial S.p.A. | https://www.namirial.com/en/esignanywhere/ | 2026-11-30 |
| F40 | Aruba Firma Remota / FEA OTP API (`Certified Platform` €99,90/anno base) & DocFly Conservazione a Norma AgID | Aruba S.p.A. | https://www.pec.it/firma-digitale.aspx · https://www.aruba.it/conservazione-digitale.aspx | 2026-11-30 |
| F41 | InfoCert GoSign API (`InfoCert Developers`) & LegalDoc Conservazione Digitale AgID | InfoCert S.p.A. (Tinexta) | https://www.infocert.it/gosign/ · https://developer.infocert.digital/ | 2026-11-30 |
| F42 | Yousign (Youtrust) API Pricing (`API Plus` €1.248/anno, `API Pro` €1.548/anno + add-on AES/KYC; no Conservatore AgID nativo) | Yousign / Youtrust | https://yousign.com/pricing | 2026-11-30 |
| F43 | Elenco Conservatori Qualificati / Marketplace AgID e Regole Tecniche FEA (DPCM 22 febbraio 2013) | AgID | https://www.agid.gov.it/it/piattaforme/conservazione | 2026-11-30 |
