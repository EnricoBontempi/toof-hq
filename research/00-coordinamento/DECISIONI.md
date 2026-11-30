# DECISIONI — registro

Formato: ID · data · decisione · motivazione · impatto. Le decisioni si chiudono qui e si riassumono in `STATE.md`.

| ID | Data | Decisione | Motivazione | Impatto |
|---|---|---|---|---|
| D-000 | 2026-11-30 | Il branch `claude/friendly-keller-i4p56t` (PLAN v2) è unito su `main`. Da ora si lavora e si pubblica **direttamente su `main`**, senza branch di lavoro. | Richiesta del fondatore. | Sostituisce la regola "un commit per filone sul branch di lavoro" del PLAN §7: ora un commit per filone su `main`. |
| D-001 | 2026-11-30 | **PLAN.md v2 approvato.** Creata la struttura `research/00`–`07` del §4. | Avvio Ondata 0. | Ogni filone produce `REPORT.md`, `SINTESI.md`, `fonti.md` + deliverable del §5. |
| D-002 | 2026-11-30 | **Nessun agente locale per imaging e periferiche** nel filone 05. La domanda 12 si riduce a: import manuale di file (JPEG/PDF/DICOM come allegato) e firma/stampa via browser. | Scelta del fondatore: tenere il prodotto 100% cloud, senza software da installare in studio. | 05 non progetta né stima un agente locale; 06 non lo mette in backlog. Lo stress di storage include le radiografie caricate a mano. |
| D-003 | 2026-11-30 | Scenari di scala fissi: **10, 50, 200, 1.000 studi**. | Architettura da progettare per crescita aggressiva. | Estende il PLAN §2 (10/50/200). 04, 05, 07 calcolano tutti e quattro. |
| D-004 | 2026-11-30 | `ASSUNZIONI.md` contiene **solo parametri tecnici e di carico oggettivi**. Capitale e budget del fondatore **non** compaiono nei file letti dai filoni 01–06; entrano solo in 07 al gate G3. | Imparzialità delle ricerche a valle. | Il PLAN §2 riga "Capitale disponibile" non vive in `ASSUNZIONI.md`. |
| D-005 | 2026-11-30 | Tre profili di studio: Piccolo, **Medio = base**, Grande = stress (più una variante "Grande stress" per i picchi). | Stress-test di costi e architettura. | Ogni calcolo per studio si dà per Medio (base) e Grande (stress). |
| D-006 | 2026-11-30 | Baseline AI di calcolo: LLM `gpt-6.1-terra`, STT `gpt-transcribe`, entrambi via endpoint UE (+10%). | Modello target indicato dal fondatore; disponibilità UE verificata sulla guida OpenAI. | È una **baseline di calcolo**, non il verdetto: 04 confronta comunque API e open-weight. |
| D-007 | 2026-11-30 | Cambio di calcolo: 1 € = 1,11 USD. | Cambio BCE di metà novembre 2026. | Tutti i filoni convertono con questo valore. |
| D-008 | 2026-11-30 | Prezzo 1.000 / 1.200 / 1.500 €/anno per studio: **solo sensibilità in 07**. | Evitare che il prezzo condizioni le scelte tecniche. | 01–06 non lo usano. |
