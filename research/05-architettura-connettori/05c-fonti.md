# 05c — Importatori e Migrazione Dati dai Gestionali Odontoiatrici Italiani · FONTI

**Data ultima verifica:** 2026-12-01  
**Criterio:** Fonti primarie, documentazione/KB ufficiali dei vendor, normativa europea e italiana vigente. Dove un formato di database o schema proprietario non è documentato pubblicamente dal fornitore, tale assenza è dichiarata esplicitamente nel report come dato **da verificare su campo**.

---

## 1. Gestionali Odontoiatrici Italiani (Target & Coda Lunga)

| # | Titolo / Argomento | Ente / Fornitore | URL | Data consultazione |
|---|---|---|---|---|
| F01 | CGM XDENT — Gestionale odontoiatrico (Windows/macOS/Linux/Cloud, Xbackup, pacchetti Ready 2GO / Clinic, migrazione dati) | CompuGroup Medical Italia (CGM) | https://www.xdent.it/ | 2026-12-01 |
| F02 | XDENT / CGM — Approfondimento architettura multipiattaforma e servizio Xbackup | Odontoiatria33 / Doctor OS | https://www.odontoiatria33.it/ · https://www.doctoros.it/ | 2026-12-01 |
| F03 | 4D (4th Dimension) — Database relazionale multipiattaforma (Windows/macOS con SQL kernel) usato storicamente in gestionali cross-platform | 4D SAS / DBDB | https://dbdb.io/db/4d | 2026-12-01 |
| F04 | OrisDent Q & OrisLine — Gestionale odontoiatrico con database SQL crittografato, GDPR, backup remoti e portabilità | OrisLine / Henry Schein One Italia | https://www.orisline.com/ · https://www.medicalexpo.com/prod/orisline/product-118207-925437.html | 2026-12-01 |
| F05 | OrisDent Air — Versione cloud distribuita su Microsoft Azure Marketplace | Henry Schein One / Microsoft Marketplace | https://azuremarketplace.microsoft.com/ | 2026-12-01 |
| F06 | Windent / Quaderno Elettronico — Gestionale odontoiatrico acquisito dal Gruppo Zucchetti (Windows desktop/LAN, backup remoti Zucchetti, interfacce imaging) | Zucchetti S.p.A. / Quaderno Elettronico | https://www.zucchetti.it/ · https://www.quadernoelettronico.cloud/ | 2026-12-01 |
| F07 | Swident — Produttore italo-svizzero di riuniti/poltrone odontoiatriche (conferma: NON è un software gestionale) | Swident S.r.l. | https://www.swident.it/ | 2026-12-01 |
| F08 | AlfaDocs — Guida importazione pazienti CSV, esportazione Fatture CSV (standard e con prestazioni), esportazione listino prestazioni e contabilità | AlfaDocs Academy / Support | https://www.alfadocs.com/ | 2026-12-01 |
| F09 | AlfaDocs — Procedura ufficiale di verifica migrazione (Archivio di Prova / Test Import, ID Archivio, controllo anagrafiche/agenda/piani/fatture) | AlfaDocs Support | https://www.alfadocs.com/ | 2026-12-01 |
| F10 | AlfaDocs — Integrazione API (`Impostazioni > Studio > Chiavi API`, `Practice ID`, `Archive ID`) e connettore Make.com / Google Calendar Sync | Make.com / AlfaDocs | https://www.make.com/en/help/apps/productivity/alfadocs | 2026-12-01 |
| F11 | UNO — Suite gestionale odontoiatrica client-server LAN + app UNO Segreteria Digitale + My Business Cloud (MBC), tracciabilità UDI | Dental Trey (Gruppo Henry Schein) | https://www.dentaltrey.it/ · https://www.infodent.it/ | 2026-12-01 |
| F12 | GipoNext / GipoDental — Gestionale cloud per poliambulatori e studi dentistici (coda lunga) | Gipo (Docplanner) | https://www.gipo.it/ | 2026-12-01 |

---

## 2. Normativa Portabilità, Switching Cloud e Diritto ai Dati

| # | Titolo / Argomento | Ente / Fonte | URL | Data consultazione |
|---|---|---|---|---|
| F13 | Regolamento (UE) 2023/2854 (EU Data Act) — Capo VI (Artt. 23–31): switching tra servizi di elaborazione dati (SaaS/PaaS/IaaS), preavviso max 2 mesi, transizione 30 gg, **azzeramento assoluto switching/egress fees dal 12 gennaio 2027** (in vigore dal 12 settembre 2025) | Gazzetta Ufficiale UE (EUR-Lex) | https://eur-lex.europa.eu/eli/reg/2023/2854/oj | 2026-12-01 |
| F14 | Regolamento (UE) 2016/679 (GDPR) — Art. 20 (portabilità dati interessato) e Art. 28(3)(g) (obbligo di restituzione integrale dei dati al Titolare alla cessazione del servizio da parte del Responsabile) | EUR-Lex | https://eur-lex.europa.eu/eli/reg/2016/679/oj | 2026-12-01 |
| F15 | Legge 18 giugno 1998, n. 192 — Art. 9 (Abuso di dipendenza economica nei rapporti B2B, rilevante per lock-in ingiustificato di dati on-premise) | Normattiva | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1998-06-18;192 | 2026-12-01 |
| F16 | Legge 8 marzo 2017, n. 24 (Gelli-Bianco) e CAD (D.Lgs. 82/2005) — Immodificabilità e tracciabilità della cartella clinica (separazione storico importato vs nuovi atti clinici) | Normattiva / AgID | https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2017-03-08;24 | 2026-12-01 |
| F17 | Regolamento (UE) 2017/745 (MDR) Art. 18, 27 e Allegato XIII — Retention 15 anni per dispositivi medici impiantabili / UDI (`C-05`) | EUR-Lex | https://eur-lex.europa.eu/eli/reg/2017/745/oj | 2026-12-01 |
