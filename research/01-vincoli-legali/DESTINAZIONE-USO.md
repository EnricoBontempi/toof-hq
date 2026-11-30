# 01 — Destinazione d'uso (Intended Purpose) e Paletti di Prodotto ⚖️

**Versione:** v1 · **Data:** 2026-11-30 · **Stato:** bozza operativa da validare con avvocato regolatorio (`⚖️`) prima del Gate 1 / rilascio commerciale.  
**Riferimenti:** Regolamento (UE) 2017/745 (MDR) art. 2 e Allegato VIII Regola 11; MDCG 2019-11 rev.1 (giugno 2025); Regolamento (UE) 2024/1689 (AI Act) artt. 4 e 50; Legge 23 settembre 2025, n. 132 artt. 7 e 13.

---

## 1. Dichiarazione di Destinazione d'uso (Intended Purpose)

> **Toof** è una piattaforma software gestionale e organizzativa per studi odontoiatrici, progettata per supportare le attività amministrative, documentali e di segreteria dello studio (gestione anagrafiche, agenda, comunicazioni, preventivi, amministrazione, archiviazione documentale e ricerca testuale).
>
> Le funzionalità basate su intelligenza artificiale integrate in Toof (trascrizione vocale post-visita, impaginazione redazionale in bozza di appunti dettati dal professionista e assistente operativo di segreteria) svolgono un ruolo **esclusivamente strumentale, amministrativo e redazionale**.
>
> **Esclusione di finalità medica:** Toof **non è un dispositivo medico** ai sensi del Regolamento (UE) 2017/745 (MDR). Il software non è destinato alla diagnosi, prevenzione, monitoraggio, previsione, prognosi, trattamento o attenuazione di malattie, lesioni o disabilità, né fornisce supporto decisionale clinico (*Clinical Decision Support*), raccomandazioni terapeutiche, valutazioni di immagini diagnostiche o segnalazioni di allerta clinica.
>
> **Responsabilità e supervisione umana:** ogni bozza o testo generato dalle funzionalità di intelligenza artificiale costituisce un mero semilavorato redazionale privo di autonomia decisionale. La verifica integrale, la correzione, l'approvazione e la responsabilità clinica e medico-legale del contenuto della cartella clinica e di ogni atto sanitario spettano in via esclusiva all'odontoiatra o all'esercente la professione sanitaria abilitato (ai sensi della L. 24/2017 e della L. 132/2025).

---

## 2. Lista esplicita: cosa NON costruire (codice, prompt, architettura)

| Area | Divieto tecnico / funzionale | Perché è bloccante | Requisito |
|---|---|---|---|
| **Prompt Scribe (`DRAFT_SYSTEM_PROMPT`)** | **NON** istruire il modello a inferire diagnosi, dedurre patologie non pronunciate, suggerire esami/terapie, proporre codici clinici o completare campi mancanti per ragionamento medico. | Supera lo Step 3 di MDCG 2019-11 rev.1 e attiva la Regola 11a MDR (Classe IIa). | R-02 |
| **Prompt Agente (`TOOF_SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`)** | **NON** consentire all'agente di rispondere a domande cliniche ("che terapia consigli?", "c'è un'interazione tra questi farmaci?"), fare triage o generare alert clinici automatici. Inserire rifiuto esplicito nel system prompt. | Qualifica l'agente come Clinical Decision Support → MDR Classe IIa. | R-02 |
| **Piani di cura (`pc_*`)** | **NON** generare, suggerire o ordinare cure/prestazioni cliniche tramite IA (`pc_proposte_visita` deve restare esclusivamente amministrativo/organizzativo o manuale). | Regola 11a MDR (informazioni per decisioni terapeutiche → Classe IIa). | R-02 |
| **Vision / Immagini (`LLM_VISION_ENABLED`)** | **NON** inviare radiografie (OPT, endorali, CBCT), scansioni o foto intraorali a modelli Vision/LLM per analisi o estrazione di reperti clinici. | Analisi diagnostica di immagini mediche → MDR Classe IIa/IIb certa. | R-03 |
| **Odontogramma (`stati_dentali`)** | **NON** calcolare score di rischio (carie, parodontite, prognosi) né aggiornare stati dentali automaticamente senza dettato esplicito e conferma puntuale del clinico. | Trasformazione di dati clinici a fini diagnostici/prognostici → MDR. | R-02, R-04 |
| **Workflow approvazione (`visits`, `change_proposals`)** | **NON** salvare bozze AI direttamente come definitive; **NON** introdurre bottoni "Approva tutto" senza visualizzazione; **NON** nascondere i `punti_incerti`. | Viola HITL, L. 132/2025 art. 7 c. 5 e aggrava l'esposizione ex D.Lgs. 211/2026 e L. 24/2017. | R-04, R-05, R-06 |
| **Assicurazioni (`den_ass_*`)** | **NON** introdurre modelli IA di valutazione del rischio, pricing o selezione/esclusione di pazienti su polizze sanitarie. | Attiva AI Act Allegato III, punto 5(c) (Alto Rischio) e viola L. 132/2025 art. 7 c. 2. | R-12 |

---

## 3. Lista esplicita: cosa NON scrivere (UI, sito web, pitch, documentazione)

Ai sensi di MDCG 2019-11 rev.1, l'*Intended Purpose* è determinato dall'insieme delle dichiarazioni del fabbricante (inclusi testi UI, sito web, brochure, demo e materiale commerciale).

| ❌ Vietato scrivere / dichiarare | ✅ Alternativa conforme Extra-MDR |
|---|---|
| "Assistente clinico AI" / "Co-pilota clinico" | "Gestionale odontoiatrico con supporto redazionale e di segreteria AI" |
| "Supporta la diagnosi / le decisioni terapeutiche" | "Supporta l'organizzazione amministrativa e la redazione di bozze su dettatura" |
| "Genera piani di cura con l'IA" | "Gestisce i piani di cura definiti dall'odontoiatra e i relativi preventivi" |
| "Analizza radiografie / referti clinici" | "Archivia allegati e consente la ricerca testuale nei documenti dello studio" |
| "Riduce gli errori clinici / migliora gli esiti di cura" | "Riduce il tempo di trascrizione manuale e di gestione amministrativa" |
| "Cartella clinica compilata automaticamente dall'IA" | "Bozza redazionale generata da trascrizione vocale, sempre soggetta a verifica e approvazione dell'odontoiatra" |
| "Allerta clinica automatica su allergie/rischi" | "Visualizzazione delle note anamnestiche inserite dallo studio" |

---

## 4. Vincoli minimi di interfaccia (UI)

1. **Etichetta AI visibile (`R-07`):** ogni bozza generata dallo Scribe, ogni riassunto (`muse_chats.riassunto`) e ogni proposta dell'agente (`change_proposals`) deve riportare un badge esplicito `"Bozza generata da IA — da verificare"` (AI Act Art. 50).
2. **Stato bloccato fino ad approvazione (`R-04`):** una visita in stato `bozza` deve essere visivamente distinta (colore/banner) da una visita `approvata` e non deve essere esportabile come cartella clinica definitiva senza firma/approvazione esplicita dell'operatore.
3. **Risoluzione `punti_incerti` (`R-06`):** i campi marcati incerti dallo Scribe devono essere evidenziati in UI e richiedere conferma o modifica prima del click su "Approva visita".
4. **Banner persistente (`R-16`):** piè di pagina o barra discreta nella vista visita e chat: *"Toof è uno strumento di supporto redazionale e organizzativo, non un dispositivo medico. La verifica clinica è a carico dell'odontoiatra."*
