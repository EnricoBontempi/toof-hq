# 01 — Vincoli legali bloccanti · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29)

## Risposte (una riga per domanda chiave del PLAN §5)
1. **Funzioni e MDR:** Agenda, amministrazione, preventivi, messaggistica, ricerca semplice e trascrizione verbale pura sono **Extra-MDR** (MDCG 2019-11 rev.1, giu. 2025); la **bozza strutturata Scribe**, `proponi_sezione` e l'agente su dati clinici sono in **zona grigia ad alto rischio MDR (Classe IIa, Regola 11a)** alla luce del precedente Läkemedelsverket (mag. 2026), mentre **Vision su immagini cliniche** e **piani di cura proposti da IA** sono **certamente MDR Classe IIa+** (`⚖️`).
2. **Scenario MDR Classe IIa:** Richiede ISO 13485, IEC 62304, ISO 14971, IEC 62366, valutazione clinica, PRRC e Organismo Notificato: **47.000–125.000 € una tantum** (esterni, escluse ore interne) + **23.000–55.000 €/anno** ricorrenti e **12–24 mesi**; la via sostenibile è **restare Extra-MDR** con paletti rigidi e **isolare modularmente lo Scribe** via feature flag (`R-14`) per eventuale disaccoppiamento futuro.
3. **AI Act (Reg. 2024/1689 + Digital Omnibus Reg. 2026/1744, in vigore dal 27/7/2026):** In configurazione Extra-MDR Toof è a **rischio limitato/minimo** (non Allegato I né Allegato III); **Art. 4** (alfabetizzazione) e **Art. 50** (trasparenza, dal 2/8/2026, NON rinviato) sono **già in vigore**, mentre Allegato III è rinviato al **2/12/2027** e Allegato I al **2/8/2028**; Toof è *provider*, lo studio è *deployer*.
4. **Legge italiana IA (L. 132/2025, in vigore dal 10/10/2025):** Impone ruolo esclusivamente ausiliario e decisione clinica riservata al sanitario (art. 7 c. 5, art. 13 c. 1), **informativa preventiva chiara, semplice ed esaustiva al paziente** (art. 7 c. 3, art. 13 c. 2), divieto di discriminazione (art. 7 c. 2) e verifica/aggiornamento periodico dei sistemi (art. 7 c. 6).
5. **Responsabilità:** La Dir. (UE) 2024/2853 è **già recepita in Italia** con **D.Lgs. 6 novembre 2026, n. 211** (GU 21/11/2026, applicabile dal **9/12/2026**): il **software è un prodotto** con responsabilità oggettiva inderogabile verso il paziente, disclosure giudiziale e presunzioni di difettosità; coesiste con la **L. 24/2017 (Gelli-Bianco)** (studio contrattuale, odontoiatra garante della verifica clinica).
6. **Sicurezza clinica / HITL:** Obbligatori separazione netta bozza/cartella definitiva, approvazione esplicita senza bulk-approve cieco, evidenziazione bloccante dei `punti_incerti` e **versioning immutabile** (trascrizione → bozza IA → edit clinico → versione approvata).

## Requisiti
| ID | Requisito | Fonte | MUST/SHOULD | Via | ⚖️ |
|---|---|---|---|---|---|
| R-01 | Formalizzare Destinazione d'uso Extra-MDR coerente tra contratto, UI e marketing | MDR art. 2; MDCG 2019-11 rev.1 | MUST | contratto/processo | ⚖️ |
| R-02 | Guardrail su codice/prompt (`DRAFT/TOOF/CHAT_SYSTEM_PROMPT`): zero inferenze cliniche, diagnosi, alert o piani cura AI | MDR Regola 11; MDCG 2019-11 rev.1 | MUST | codice/processo | ⚖️ |
| R-03 | `LLM_VISION_ENABLED=false` per immagini cliniche/RX; eventuale OCR solo amministrativo con blocco tecnico | MDR art. 2, Regola 11 | MUST | codice/infra | ⚖️ |
| R-04 | HITL vincolante su `visits.sezioni`, `change_proposals`, `stati_dentali`; vietato bulk-approve cieco | L. 132/2025 artt. 7, 13; L. 24/2017 | MUST | codice | ⚖️ |
| R-05 | Versioning immutabile (trascrizione → bozza IA + metadati modello → edit clinico → versione approvata) | D.Lgs. 211/2026; L. 24/2017 | MUST | codice | |
| R-06 | Evidenziazione obbligatoria e risoluzione esplicita dei `punti_incerti` prima dell'approvazione visita | L. 24/2017; D.Lgs. 211/2026 | MUST | codice | |
| R-07 | Trasparenza AI Act Art. 50: badge IA su bozze/riassunti/proposte e informativa su interazioni AI | Reg. 2024/1689 art. 50; Reg. 2026/1744 | MUST | codice/contratto | ⚖️ |
| R-08 | Flusso nativo in Toof per informativa preventiva IA al paziente + registrazione in `den_consensi` | L. 132/2025 art. 7 c. 3, art. 13 c. 2 | MUST | codice/processo | |
| R-09 | Alfabetizzazione IA interna (Toof) e kit istruzioni/limiti per studi (deployer) | Reg. 2024/1689 art. 4; L. 132/2025 | MUST | processo/contratto | |
| R-10 | Processo periodico di eval qualità modelli/prompt (`eval_draft.py`) e patch di sicurezza | L. 132/2025 art. 7 c. 6; D.Lgs. 211/2026 | MUST | codice/processo | |
| R-11 | Contratto SaaS B2B con ripartizione responsabilità, divieto uso off-label e manleva (fermo D.Lgs. 211/2026) | L. 24/2017; D.Lgs. 211/2026 | MUST | contratto | ⚖️ |
| R-12 | Moduli `den_ass_*` solo amministrativi (zero scoring/pricing/underwriting assicurativo) | Reg. 2024/1689 Allegato III 5(c) | MUST | codice | |
| R-13 | Polizza assicurativa RC Prodotto / Tech E&O attiva prima del lancio commerciale | D.Lgs. 211/2026 | MUST | processo/contratto | ⚖️ |
| R-14 | Isolamento modulare + feature flag per studio del modulo AI Scribe / bozza clinica | MDCG 2019-11 rev.1 | SHOULD | codice/infra | |
| R-15 | Redigere Non-MDSW Technical Justification File interno (5 Decision Steps MDCG 2019-11 rev.1) | MDCG 2019-11 rev.1; D.Lgs. 211/2026 | SHOULD | processo | |
| R-16 | Banner persistente in UI su ruolo redazionale IA e obbligo di verifica clinica | L. 132/2025 art. 7 c. 5; L. 24/2017 | SHOULD | codice | |

## Numeri per ASSUNZIONI.md (proposte di modifica)
Nessuna modifica ai parametri tecnici/di carico di `ASSUNZIONI.md`. Costi regolatori stimati per il filone 07 (IVA esclusa): validazione legale `⚖️` + contratti **7.000–17.000 € una tantum**; polizza RC Prodotto/Tech E&O **1.500–5.000 €/anno**; benchmark rischio MDR Classe IIa **47.000–125.000 € una tantum + 23.000–55.000 €/anno** (12–24 mesi).

## Input per i filoni a valle
- **02 (GDPR/Sicurezza):** Integrare informativa lavoratori IA (L. 132/2025 art. 11) accanto ad art. 4 L. 300/1970; gestire retention del versioning immutabile `R-05` e dei log di disclosure D.Lgs. 211/2026; patch management obbligatorio (`R-10`).
- **03 (Clinico):** Coordinare flusso `den_consensi` per informativa IA (`R-08`) con consenso informato L. 219/2017 e firma/immodificabilità cartella (`R-04`, `R-05`).
- **04 (AI):** Escludere `LLM_VISION` clinico (`R-03`); includere nei test `eval_draft.py` guardrail anti-inferenza clinica (`R-02`, `R-10`) e tracciamento versione modello/prompt (`R-05`).
- **05 (Architettura):** Prevedere feature flag/isolamento modulare Scribe (`R-14`) e storage append-only per versioni bozza/approvazione (`R-05`).
- **06 (Gap) & 07 (Costi):** Stimare effort per `R-02`–`R-08`, `R-10`, `R-14`, `R-16`; inserire in 07 validazioni `⚖️`, RC Prodotto/Tech E&O (`R-13`) e sensitività scenario MDR Classe IIa.

## Scadenze da aggiungere / aggiornare in SCADENZE.md
- **S-03 (aggiornare):** AI Act Art. 50 (trasparenza) **IN VIGORE dal 2/8/2026** (transitorio Art. 50(2) al 2/12/2026); Allegato III (alto rischio) **rinviato al 2/12/2027** (Reg. UE 2026/1744, in vigore 27/7/2026).
- **S-04 (aggiornare):** AI Act Allegato I (alto rischio in MDR) **rinviato al 2/8/2028** (Reg. UE 2026/1744).
- **S-05 (aggiornare):** Dir. (UE) 2024/2853 **RECEPITA** con **D.Lgs. 6/11/2026, n. 211** (GU n. 272 del 21/11/2026): in vigore dal **6/12/2026**, applicabile ai software immessi dal **9/12/2026**.
- **Nuova (S-17):** Legge italiana IA (**L. 23/9/2025, n. 132**, GU 25/9/2025) — **IN VIGORE dal 10/10/2025** (artt. 7, 11, 13).
