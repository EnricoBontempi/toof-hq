# 03 — Fisco e obblighi clinici dello studio · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** studi odontoiatrici privati **NON accreditati SSN** · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md`, `01-vincoli-legali/SINTESI.md` v1, `02-gdpr-sicurezza/SINTESI.md` v1

## Risposte (una riga per domanda chiave del PLAN §5)
1. **Fatturazione sanitaria B2C e SDI:** Con l'**art. 2 D.Lgs. 81/2025** (GU 134/2025) il divieto di fatturazione elettronica via SDI verso persone fisiche è **definitivo e permanente** (stop alle proroghe annuali): fatture B2C in PDF/carta con esenzione IVA Art. 10 n. 18 e bollo **2,00 € > 77,47 €** (fisico o virtuale autorizzato Art. 15 DPR 642/72); **SDI obbligatorio** per B2B, fondi sanitari (`den_ass_*`), assicurazioni e prestazioni non sanitarie (bollo virtuale automatico XML).
2. **Sistema Tessera Sanitaria (STS):** Con l'**art. 5 D.Lgs. 81/2025** e il **DM MEF 29/10/2025** la periodicità è definitivamente **annuale** (scadenza 31 gennaio; per spese 2026: **1° febbraio 2027**), pur restando consigliati invii periodici; obbligatori `pagamentoTracciato` (SI/NO) e gestione opposizione; sanzione **100 €/doc** (max 50.000 €, finestra correzione 5 gg). In v1 conviene **API intermediario** (es. A-Cube), valutando Web Service SOAP diretto da ≥ 200 studi (`⚖️`).
3. **Conservazione a norma:** Obbligatoria per **10 anni** (DM 17/6/2014, AgID) per fatture SDI (via Conservatore Qualificato incluso nell'intermediario API o adesione gratuita AdE); Supabase Storage non è conservazione a norma.
4. **Compensi collaboratori e POS:** Compensi/ritenute 20% (Art. 25 DPR 600/73) sono comodità amministrativa rimandabile a v2 (`F-10`); gli studi che emettono **solo fatture** (no scontrini/RT) sono **esonerati** dal collegamento POS–RT 2026 (`F-11`).
5. **Cartella clinica e firma:** Obbligatoria immodificabilità **progressiva per seduta** (no PDF unico finale) con audit trail WORM 10 anni (`R-04`, `R-05`, `P-08`, `P-14`); in v1 basta approvazione autenticata MFA + append-only (`C-01`), mentre FEQ remota medico + TSA + conservazione AgID cartella sono rimandabili a v2 (`C-02`) `⚖️`.
6. **Consenso informato (L. 219/2017):** Forma scritta in `den_consensi` coordinata con informativa IA (`R-08`) e privacy (`P-12`); in v1 flusso base **stampa + firma autografa + upload scansione** + add-on opzionale **FEA OTP via browser** (compatibile con `D-002`, no tavolette USB) con conservazione AgID (`C-03`, `C-04`) `⚖️`.
7. **FSE 2.0:** La discriminante è l'**autorizzazione sanitaria**, non l'accreditamento SSN: obbligo a regime dal **1/4/2026** (DM 7/9/2023 + DM 11/11/2025, HL7 CDA R2 entro 5 gg) per strutture/studi privati autorizzati, mentre i liberi professionisti puri non autorizzati restano fuori dall'esigibilità immediata e i gateway regionali sono disomogenei → **v2 via middleware** (`C-08`) `⚖️`.
8. **Ricetta bianca elettronica (NRBE):** Obbligatoria per principio (L. 207/2024 art. 1 cc. 317–318; estesa a stupefacenti tab. B–E dal 23/11/2026), ma senza sanzioni dirette e coperta dal portale web TS gratuito → **v2** (`C-07`) `⚖️`.
9. **Dispositivi su misura e impianti (MDR):** Bloccante Giorno 1: prescrizione laboratorio, allegato Dichiarazione conformità (All. XIII), codice UDI/lotto e stampa Tessera Impianto (Art. 18), con **retention 15 anni** per impiantabili (`C-05`).
10. **Radioprotezione (D.Lgs. 101/2020 + DM 3/11/2023):** Bloccante Giorno 1 la registrazione informatica in cartella di esposizione/classe di dose/DAP/DLP (manuale o da tag DICOM caricati, no agente locale `D-002`); endorali esonerate da invio regionale, CBCT entro **31/12/2027**, extraorali 2D entro **31/12/2031** (`C-06`).

## Requisiti (sintesi)
| ID | Requisito | Fonte | Priorità / Natura | Via | ⚖️ |
|---|---|---|---|---|---|
| F-01 | Fatturazione B2C extra-SDI (PDF/carta, IVA Art. 10 n. 18, acconti, NC) | Art. 2 D.Lgs. 81/2025; DPR 633/72 | **G1** (`MUST`) | codice | |
| F-02 | Fatturazione elettronica attiva SDI (XML) per B2B, fondi, assicurazioni | D.Lgs. 127/2015 | **G1** (`MUST`) | API interm. | |
| F-03 | Bollo 2 € (> 77,47 €): fisico, virtuale Art. 15 DPR 642/72 (B2C) e XML (SDI) | DPR 642/1972 artt. 13, 15 | **G1** (`MUST`) | codice | |
| F-04 | Invio Sistema TS (cadenza annuale 31/1 + invii periodici/on-demand) | Art. 5 D.Lgs. 81/2025; DM 29/10/25 | **G1** (`MUST`) | API interm. | ⚖️ |
| F-05 | Tracciabilità pagamento (`SI`/`NO`) e Opposizione paziente in fattura/STS | L. 160/2019; DM MEF 19/10/2020 | **G1** (`MUST`) | codice | |
| F-06 | Deleghe/credenziali STS, esiti/ricevute, alert scarti (finestra 5 gg) | Art. 3 c. 5-bis D.Lgs. 175/2014 | **G1** (`MUST`) | codice/infra | |
| F-07 | Conservazione a norma AgID (10 anni) per fatture SDI (e B2C digitali) | CAD artt. 43–44; DM 17/6/2014 | **G1** (`MUST`) | API interm. | ⚖️ |
| F-08 | Export contabile commercialista (prima nota, fatture, NC, riepilogo bolli) | DPR 633/72; DPR 600/73 | **G1** (`MUST`) | codice | |
| F-09 | Ciclo passivo SDI (fatture fornitori/laboratori/collaboratori) | D.Lgs. 127/2015 | v2 (`SHOULD`) | API interm. | |
| F-10 | Calcolo compensi collaboratori e dati ritenuta d'acconto 20% | DPR 600/1973 art. 25 | v2 (`SHOULD`) | codice | ⚖️ |
| F-11 | POS e collegamento POS–RT 2026 (esonerati studi a sola fattura) | L. 207/2024; Provv. AdE 2026 | v2 (`SHOULD`) | processo/cod. | ⚖️ |
| C-01 | Cartella clinica immodificabile per seduta (append-only, WORM 10 anni) | CAD; AgID; L. 24/2017 (`R-05`,`P-14`) | **G1** (`MUST`) | codice/infra | |
| C-02 | FEQ remota medico + Marca Temporale (TSA) + Conservazione AgID cartella | CAD artt. 21, 43; eIDAS | v2 (`SHOULD`) | API provider | ⚖️ |
| C-03 | Consenso L. 219/2017 + IA (`R-08`) + Privacy (`P-12`): carta+upload / FEA OTP | L. 219/2017; DPCM 22/2/2013 | **G1** (`MUST`) | codice/API | ⚖️ |
| C-04 | Conservazione a norma AgID dei consensi nativi digitali FEA | L. 219/2017; CAD artt. 43–44 | **G1 se FEA** | API provider | |
| C-05 | Tracciabilità dispositivi su misura (All. XIII) e Impianti (UDI, Tessera, 15 anni) | MDR Artt. 18, 27, All. XIII | **G1** (`MUST`) | codice | |
| C-06 | Radioprotezione: registro dose/DAP/DLP in cartella + export CBCT entro 2027 | D.Lgs. 101/2020; DM 3/11/2023 | **G1** (`MUST`) | codice | |
| C-07 | Ricetta bianca elettronica dematerializzata (NRBE) via Web Service TS | L. 207/2024 art. 1 cc. 317–318 | v2 (`SHOULD`) | WS TS | ⚖️ |
| C-08 | Alimentazione FSE 2.0 (HL7 CDA R2, 5 gg) per studi privati autorizzati | DM 7/9/2023; DM 11/11/2025 | v2 (`MUST` aut.) | middleware | ⚖️ |

## Numeri per ASSUNZIONI.md (proposte di modifica)
Nessuna modifica ai volumi di `ASSUNZIONI.md` (confermati 220/450 fatture/mese). **Integrazione retention (`P-14`):** aggiungere eccezione **15 anni** per record impianti/dispositivi impiantabili (MDR All. XIII). **Costi per filone 07 (IVA escl.):** una tantum **4.000–11.000 €**; ricorrenti core v1 (API SDI+STS+Cons. + manutenzione fiscale) **1,6–4,5 k€ (10 studi) · 4–9 k€ (50) · 10,5–22 k€ (200) · 39–76 k€ (1.000)** (profilo Medio); **add-on FEA OTP** (5–12 k€ a 10 studi fino a 200–450 k€ a 1.000 studi) da offrire come **pass-through a consumo**, non nel canone base.

## Input per i filoni a valle
- **05 (Architettura/Connettori):** Integrare in v1 un provider API-first multi-tenant unico per **SDI + STS + Conservazione** (es. A-Cube/OpenAPI), con astrazione pronta al passaggio a **Web Service STS diretto** a ≥ 200 studi; coda asincrona idempotente per invii/ricevute STS (`F-06`); estendere archivio WORM a **15 anni** per impianti (`C-05`); FEA OTP solo via browser/API (rispetto `D-002`).
- **06 (Gap) & 07 (Costi):** Stimare effort per «Gestionale Minimo Sostituibile» (`F-01`–`F-08`, `C-01`, `C-03`, `C-05`, `C-06`); modellare in `07` il break-even tra intermediario STS e build diretto a 200 studi e tenere FEA OTP come add-on a consumo.

## Scadenze da aggiornare / aggiungere in SCADENZE.md
- **S-11 (aggiornare):** Divieto fattura elettronica SDI verso persone fisiche → **PERMANENTE / DEFINITIVO** (Art. 2 D.Lgs. 81/2025, nessuna proroga annuale).
- **S-12 (aggiornare):** Sistema TS → cadenza **ANNUALE** (Art. 5 D.Lgs. 81/2025 + DM 29/10/2025); prossima scadenza spese 2026: **1° febbraio 2027** (opposizione cittadino 9/2–8/3/2027).
- **S-13 (aggiornare):** FSE 2.0 per strutture/studi privati autorizzati → **IN VIGORE dal 1/4/2026** (DM 11/11/2025, target PNRR giugno 2026), ma esigibilità condizionata ai gateway regionali.
- **Nuova (S-18):** Radioprotezione CBCT (DM Salute 3/11/2023) → trasmissione dati dosimetrici aggregati alle Regioni entro **31/12/2027** (extraorali 2D entro **31/12/2031**).
- **Nuova (S-19):** Ricetta bianca elettronica (L. 207/2024 cc. 317–318) → **IN VIGORE** (estensione stupefacenti tab. B–E dal **23/11/2026**; carta ancora accettata nel transitorio).
