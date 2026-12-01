# 04 — AI: Open-Weight in casa vs API · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29), `01-vincoli-legali/SINTESI.md` v1, `02-gdpr-sicurezza/SINTESI.md` v1  
**Valuta:** Euro (€), IVA esclusa · **Cambio:** 1 € = 1,11 USD (BCE, 11–12/11/2026)  
**Script riproducibile:** [`plot_curves.py`](./plot_curves.py) · **Grafico:** [`curve_costi_ai.png`](./curve_costi_ai.png)

> **Perimetro regolatorio ereditato (Filoni 01 e 02):** L'analisi esclude in partenza i provider non conformi a GDPR Art. 9 (OpenAI API standard US, Anthropic API diretta, Vertex senza contratto Enterprise). Tutti i costi e le architetture rispettano: residenza 100% UE + ZDR contrattuale (`P-02`, `P-03`), `LLM_VISION_ENABLED=false` su immagini cliniche (`R-03`), zero dati reali in `eval_draft.py` (`P-15`), tracciabilità versione modello/prompt (`R-05`) e guardrail anti-inferenza clinica (`R-02`).

---

## 1. Verifica reale dei consumi per studio e correzione mix di mercato

### 1.1 Audit della stima `ASSUNZIONI.md` rispetto al codice (`00-codebase-snapshot.md`)

In `ASSUNZIONI.md` (§3–§4) il consumo dell'agente è stimato in **35.000 token input/turno (75% in cache)** e **1.200 token output/turno**, più **6.000 input / 1.500 output** per bozza Scribe. La verifica sul codice reale (`services/toof_agente.py`, `services/llm.py`, `services/toof_strumenti.py`, `services/toof_scritture.py`) conferma la coerenza strutturale con tre precisazioni operative:

1. **Prefisso statico dell'agente (~8.000–12.500 token/giro):**
   - **28 tool** (14 lettura + 14 scrittura) con descrizioni in italiano e JSON Schema tipizzati: ~160–240 token/tool → **4.500–6.700 token**.
   - **System prompt e persona** (`TOOF_SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`, `persona.py`, guardrail `R-02`): **1.500–2.500 token**.
   - **Memoria conversazionale:** riassunto `muse_chats.riassunto` (≤1.200 caratteri ≈ 350 token), `toof_ricordi`/`toof_preferenze`, messaggi fuori finestra compatti (220 char) e finestra breve: **2.000–3.300 token**.
   - **Verdetto:** il valore di `ASSUNZIONI.md` (~11.000 token/giro × 2,5 giri + ~3.000 token di tool results ≈ 35.000 input/turno) è **conservativo (+10–15%)** e valido come baseline prudenziale finché non è disponibile la telemetria `toof_turni`.
2. **Cache hit rate differenziato tra Agente e Scribe:**
   - **Agente Operativo (`toof_agente.py`):** con 2,5 giri medi per turno e sessioni multi-turno ravvicinate, il prefisso fisso (system prompt + 28 tool) rimane caldo nel TTL di prompt caching (5–10 min OpenAI/Bedrock; RadixAttention su SGLang). Il **75% di cache hit sull'input dell'agente** è tecnicamente realistico.
   - **AI Scribe (`DRAFT_SYSTEM_PROMPT`):** ogni bozza invia ~3.000 token di prompt/template (cacheabili se arrivano richieste entro il TTL) e ~3.000 token di trascrizione sempre nuova (0% cacheabile). Il tetto teorico di cache è 50%; si applica prudenzialmente un **40% di cache hit sulla bozza Scribe** (separato dal 75% dell'agente).
3. **Componenti esclusi o trascurabili:**
   - **LLM Vision = 0 €:** disattivata su immagini cliniche/RX per `R-03` (`LLM_VISION_ENABLED=false`).
   - **Embeddings / TTS = 0 €:** assenti nel codice (`00-codebase-snapshot.md` §3).
   - **Endpoint `/stt` chat:** <5% del volume Scribe (`ASSUNZIONI.md` §3), coperto dal margine prudenziale.

### 1.2 Separazione AI Scribe vs Agente Operativo e Mix Reale Italiano

Il mercato odontoiatrico italiano (46.953 studi attivi, media 2,2 riuniti/studio — `ASSUNZIONI.md` §1) è composto per il **74% da studi Piccoli (1–2 poltrone)**, **20% Medi (3–4)** e **6% Grandi (5+)** (media pesata: **2,17 poltrone/studio**). Calcolare i costi solo sul profilo Medio sovrastima la spesa AI media di mercato del **+70%** sull'audio e del **+62%** sui turni agente.

| Parametro mensile per studio | Piccolo (1–2) | **Medio (BASE)** | Grande (5+) | **Mix Reale IT (74/20/6)** |
|---|---|---|---|---|
| Visite / mese (20 gg) | 160 | 440 | 900 | **260,4** |
| **AI Scribe — Visite registrate / mese** | 96 (60%) | 308 (70%) | 720 (80%) | **175,8** |
| **AI Scribe — Audio STT / mese** | 1.152 min (19,2 h) | 4.620 min (77,0 h) | 12.960 min (216,0 h) | **2.554,1 min (42,6 h)** |
| **AI Scribe — LLM Bozze (in · out)** | 0,58 M · 0,14 M | 1,85 M · 0,46 M | 4,32 M · 1,08 M | **1,06 M · 0,26 M** |
| **Agente Operativo — Turni / mese** | 560 | 1.460 | 3.280 | **903,2** |
| **Agente Operativo — LLM (in · out)** | 19,60 M · 0,67 M | 51,10 M · 1,75 M | 114,80 M · 3,94 M | **31,61 M · 1,08 M** |
| **Totale Token LLM / mese (in · out)** | 20,18 M · 0,82 M | 52,95 M · 2,21 M | 119,12 M · 5,02 M | **32,67 M · 1,35 M** |

---

## 2. Confronto delle 4 architetture AI ammesse in UE (listini al 30/11/2026)

### 2.1 Opzione A — API Commerciali UE (tutti i tier conformi)

| Provider & Endpoint UE | Modello (ID ufficiale) | Input / Cached / Output ($/1M tok, **UE**) | STT UE ($/min) | Compliance GDPR Art. 9 & Gate `P-03` |
|---|---|---|---|---|
| **OpenAI UE** (`eu.api.openai.com`, **+10%** post 5/3/26) | `gpt-6.1-terra` *(target)* | $1,10 / $0,055 / $5,50 | `gpt-transcribe`: $0,0050 | **GATE SALES/ENTERPRISE:** richiede approvazione scritta per progetto UE + ZDR |
| **OpenAI UE** (`eu.api.openai.com`, **+10%**) | `gpt-6-luna` *(economy)* | $0,11 / $0,011 / $0,55 | `gpt-4o-mini-transcribe`: $0,0033 | Come sopra (stesso gate Sales UE+ZDR) |
| **OpenAI UE** (`eu.api.openai.com`, **+10%**) | `gpt-6.1-sol` *(agentico)* | $2,20 / $0,11 / $11,00 | — | Come sopra |
| **OpenAI UE** *(legacy prototipo)* | `gpt-4.1-mini` | $0,40 / $0,10 / $1,60 | `whisper-1`: $0,0060 | Come sopra (pre-5/3/2026) |
| **Azure OpenAI UE** (EU Data Zone, **+20%**) | `gpt-6.1-terra` | $1,20 / $0,06 / $6,00 | ~$0,0054 | **GATE MAM:** richiede approvazione Microsoft *Modified Abuse Monitoring* (`ContentLogging: false`) |
| **AWS Bedrock UE** (`eu-central-1` / `eu-west-1`, **+10%**) | Claude Sonnet (EU profile) | $2,20 / $0,22 / $11,00 | *(abbinare Voxtral UE)* | **ZDR NATIVO SUBITO** su tutti i tier (zero gate Sales; CISPE + DPA AWS) |
| **AWS Bedrock UE** (`eu-central-1` / `eu-west-1`, **+10%**) | Claude Haiku (EU profile) | $1,10 / $0,11 / $5,50 *(light: $0,11/$0,011/$0,55)* | *(abbinare Voxtral UE)* | **ZDR NATIVO SUBITO** |
| **Mistral AI UE** (`api.eu.mistral.ai`, Parigi, **+10%** geo) | `mistral-large-3` | $0,55 / $0,055 / $1,65 | `voxtral-mini-transcribe-3`: $0,00385 | **ZDR NATIVO SUBITO** su Pay-as-you-go (endpoint stateless); società UE (**fuori US CLOUD Act**) |
| **Mistral AI UE** (`api.eu.mistral.ai`, Parigi, **+10%** geo) | `mistral-small-4` | $0,165 / $0,0165 / $0,66 | `voxtral-small-transcribe-3`: $0,0044 | Come sopra |

*Nota Azure OpenAI:* l'uplift EU Data Zone del +20% rende Azure più caro di ~9% rispetto a OpenAI UE (+10%) a parità di modello, mantenendo comunque il gate contrattuale MAM. *Nota AWS Bedrock:* Amazon Transcribe UE ($0,024/min) è ~6× più caro di Voxtral/OpenAI STT; conviene abbinare Bedrock LLM a Voxtral UE o STT self-hosted.

#### Costo unitario API UE per profilo (€/studio/mese, IVA esclusa)

| Stack API UE | Piccolo (1–2) | **Medio (BASE)** | Grande (5+) | **Mix Reale IT** | Ripartizione Mix Reale (STT · Scribe · Agente) |
|---|---|---|---|---|---|
| **A1 — OpenAI UE** (`gpt-6.1-terra` + `gpt-transcribe`) | 15,17 € | 47,48 € | 118,59 € | **27,84 €** | 11,50 € (41%) · 1,96 € (7%) · 14,38 € (52%) |
| **A2 — Mistral UE** (`Large 3` + `Voxtral Mini 3`) | 8,55 € | 28,13 € | 72,26 € | **16,29 €** | 8,86 € (54%) · 0,73 € (5%) · 6,70 € (41%) |
| **A3 — AWS Bedrock UE** (`Claude Sonnet` + `Voxtral Mini 3`) | 25,44 € | 73,22 € | 174,09 € | **43,91 €** | 8,86 € (20%) · 3,95 € (9%) · 31,10 € (71%) |
| **A4 — Azure OpenAI UE** (`gpt-6.1-terra` +20% + STT) | 16,52 € | 51,70 € | 129,12 € | **30,31 €** | 12,42 € (41%) · 2,14 € (7%) · 15,75 € (52%) |

**Evidenza chiave #1:** Su A1 e A2, **la sola trascrizione audio (STT) pesa tra il 41% e il 54% dell'intera bolletta AI**, mentre la generazione LLM della bozza clinica Scribe pesa appena il **5–7%** (€1,96/studio/mese su Terra UE).

---

### 2.2 Opzione B — Architettura Ibrida / Routing Intelligente

Il carico dell'agente non è omogeneo: circa il **60% dei turni** riguarda operazioni semplici (ricerca anagrafica, agenda in lettura, posta, riassunti `toof_riassunto.py`), mentre il **40% dei turni** (multi-tool complessi su 28 tool, scritture con conferma) e il **100% delle bozze cliniche Scribe** (rischio `R-02`) richiedono un modello frontier.

- **B1 — Ibrida API-Only (zero GPU in casa):**
  - 60% turni agente semplici → `gpt-6-luna` UE (o `Mistral Small 4` UE);
  - 40% turni agente complessi + 100% bozze Scribe → `gpt-6.1-terra` UE (o `Mistral Large 3` in fallback ZDR immediato);
  - STT → `Voxtral Mini Transcribe 3` UE ($0,00385/min, ZDR immediato).
  - **Costo Mix Reale:** **17,50 €/studio/mese** (Piccolo 9,21 € · Medio 30,25 € · Grande 77,23 €) → **−37,1% rispetto ad A1** preservando qualità frontier su 100% delle bozze cliniche.
- **B2 — Ibrida Ottimale (LLM Routing API UE + STT Self-Hosted UE in N+1):**
  - Mantiene il routing LLM via API UE (**8,64 €/studio/mese** sul Mix Reale) e sposta in casa **solo lo STT** (`faster-whisper` / `whisper-large-v3-turbo` su GPU UE HDS Scaleway/OVHcloud L40S in N+1).
  - Poiché lo STT non presenta rischi di ragionamento/tool-calling e gira a **120 RTFx sostenibili su singola L40S**, abbatte il costo da 17,50 € a **16,00 €/studio/mese a 1.000 studi** e **13,11 €/studio/mese a 20.000 studi** (risparmiando ~€4,4/studio/mese = ~€88.000/mese a 20.000 studi). *Nota:* usando GPU non-HDS (Hetzner GEX45 €214/mese, gestendo sicurezza in casa) il break-even STT scende da 660 a ~300 studi.

---

### 2.3 Opzione C — Open-Weight Self-Hosted su GPU in affitto UE

**Modelli open-weight selezionati (fine 2026):**
- **LLM primario (qualità equivalente su 28 tool + italiano clinico):** **`Qwen3-235B-A22B`** (MoE 235B tot / 22B attivi, FP8 ≈ 240 GB pesi, licenza Apache 2.0) oppure **`Mistral Large 3`** (FP8). Motore di inferenza: **SGLang** con **RadixAttention** (prefix caching nativo critico per i 28 tool) + XGrammar per JSON Schema rigido.
  - *Nota dimensionamento:* un modello denso minore (`Qwen3-32B` FP8 su 1× H100 / 2× L40S) dimezza i costi GPU ma mostra un divario misurabile su chiamate multi-tool parallele a 28 schemi (v. §3); per un confronto equo a parità di affidabilità clinica si dimensiona su `Qwen3-235B-A22B` FP8 (4× H100 SXM = 320 GB VRAM per replica).
- **STT open-weight:** **`whisper-large-v3-turbo`** via **`faster-whisper`** (CTranslate2 INT8/FP16, <2,5 GB VRAM, **120 RTFx sostenibili** con VAD su 1× L40S) o `Voxtral Small` self-hosted (WER leggermente inferiore, ~55 RTFx, 24+ GB VRAM).

**Formule di dimensionamento sul picco reale (ore 10:30, lun–ven 8:30–19:00):**
Gli studi operano ~220 h/mese (~30% delle 730 h/mese), ma la capacità GPU deve assorbire il picco del 15% dei turni giornalieri e 20% degli upload Scribe nell'ora di punta, con **fattore di sicurezza micro-burst $1,5\times$** (per garantire TTFT < 2 s e ≥35 tok/s/utente) e **ridondanza minima $N+1$**:

$$\text{Decode}_{\text{picco/studio}} = \frac{(T_{\text{gg}} \cdot 0{,}15 \cdot 1200) + (S_{\text{gg}} \cdot 0{,}20 \cdot 1500)}{3600} \times 1{,}5 = \mathbf{4{,}49\text{ tok/s}} \text{ (Mix IT)} \quad [\mathbf{7{,}36\text{ tok/s}}\text{ Medio}]$$

$$\text{Audio}_{\text{picco/studio}} = \frac{A_{\text{gg}} \cdot 0{,}20}{60} \times 1{,}5 = \mathbf{0{,}6385\text{ s}_{\text{audio}}/\text{s}} \text{ (Mix IT)} \quad [\mathbf{1{,}155\text{ s}_{\text{audio}}/\text{s}}\text{ Medio}]$$

- **Capacità per replica LLM (4× H100 SXM, SGLang FP8 + RadixAttention):** **1.400 output tok/s sostenibili** → **312 studi/replica** (Mix IT). Repliche totali = $\lceil N \cdot 4{,}49 / 1400 \rceil + 1$.
- **Capacità per GPU STT (1× L40S, `faster-whisper`):** **120 RTFx** → **188 studi/GPU** (Mix IT). GPU totali = $\lceil N \cdot 0{,}6385 / 120 \rceil + 1$.

**Listini cloud UE conformi (verificati 30/11/2026, IVA escl.):**
- **Scaleway FR (HDS):** `H100-SXM-8` €25,30/h (€12,65/h per replica 4× H100) · `L40S` €1,50/h (range €1,15–1,65/h) · `B300-SXM-8` €60,00/h. Con commitment **Reserved 1 anno (−30%)**: 4× H100 = **€6.464/mese**, L40S = **€766/mese**.
- **OVHcloud FR/IT (HDS):** `H100` ~€2,70–3,05/h · `L40S` ~€1,60–1,70/h · `L4` ~€0,85–0,95/h.
- **Hetzner DE (ISO 27001, no HDS):** `GEX45` (RTX Pro 4000 Blackwell 24 GB) €214/mese · `GEX130/131` €838–1.499/mese (ottimo per STT/dev, non ha nodi H100/H200 NVLink).

**Due modalità operative di Opzione C:**
- **C1 — Reserved 24/7 (SLA garantito, zero rischio stockout):** tutte le repliche pagate 730 h/mese al −30%.
- **C2 — Scheduled Autoscaling (ottimizzazione diurna):** 1 replica base 24/7 Reserved (€6.464) + repliche picco/failover accese solo in fascia operativa (260 h/mese on-demand = €3.289/replica). Riduce il costo GPU del **~45%**, ma espone a rischio di indisponibilità H100 spot/on-demand alle 8:30 in UE (da mitigare con fallback automatico su API UE).
- **MLOps + Banda/Storage inclusi nel TCO:** €4.000/mese (0,5 FTE, ≤200 studi) → €8.000 (1 FTE, 1.000) → €16.000 (2 FTE, 5.000) → €24.000 (3 FTE, 10.000) → €32.000 (4 FTE, 20.000) + €250 base + €0,15/studio/mese.

---

### 2.4 Opzione D — Open-Weight su GPU di proprietà in Colocation UE (scala monopolio)

Per grandi volumi (migliaia di studi) l'acquisto diretto di server NVIDIA ospitati in datacenter Tier III/ISO 27001 UE (Milano €220–340/kW/mese · Francoforte €250–380/kW/mese · Parigi €260–400/kW/mese) elimina il margine cloud:

| Configurazione Nodo | CAPEX Server (€, 1€=1,11$) | Ammort. 36 mesi | Manut. / Spares (10%/a) | Colocation + Power UE | **TCO / nodo / mese** | Capacità sostenuta | Studi / nodo (Mix IT) |
|---|---|---|---|---|---|---|---|
| **D1: 8× NVIDIA H200 SXM** (1.128 GB HBM3e) | 346.850 € *(~$385k incl. switch)* | 9.635 € | 2.890 € | 2.520 € *(9 kW × 280 €)* | **15.045 €** | 4.400 out tok/s (2× TP=4) | **980 studi** |
| **D2: 8× NVIDIA B200 SXM** (1.536 GB HBM3e) | 405.400 € *(~$450k OEM)* | 11.261 € | 3.378 € | 4.576 € *(14,3 kW × 320 €)* | **19.215 €** | 10.000 out tok/s (FP8/FP4) | **2.229 studi** |
| **STT: 8× NVIDIA L40S** (384 GB GDDR6) | 85.600 € *(~$95k)* | 2.378 € | 713 € | 1.400 € *(5 kW × 280 €)* | **4.491 €** | 960 RTFx (`faster-whisper`) | **1.503 studi** |

- **Ridondanza minima:** $N+1$ nodi (minimo 2 nodi attivi/failover → CAPEX minimo iniziale ~€750k–860k). Sotto 500 studi per STT si usano 2 server 2× L40S (€1.400/mese/nodo).
- **Team MLOps + Datacenter/Hardware Ops dedicato** (gestione bare metal, RMA, rete BGP, hardening ISO 27001): €12.000/mese (1,5 FTE, ≤1.000 studi) → €24.000 (3 FTE, 5.000) → €32.000 (4 FTE, 10.000) → €48.000 (6 FTE, 20.000) + €800–1.000/mese fibra/cross-connect + €0,10/studio.

---

## 3. Qualità sull'italiano odontoiatrico e affidabilità sui 28 tool

| Criterio critico per Toof | API Frontier UE (`gpt-6.1-terra`, `Claude Sonnet`) | API Sovrana UE (`Mistral Large 3`) | Open-Weight Frontier (`Qwen3-235B-A22B`) | Open-Weight Mid (`Qwen3-32B` / `Llama 4`) |
|---|---|---|---|---|
| **Terminologia odontoiatrica IT & numerazione FDI** *(es. 1.6, 4.8, parodontite, endodonzia, rialzo seno)* | **Eccellente** — gestione nativa di abbreviazioni cliniche e dettati disordinati | **Molto buona** — forte training su lingue romanze/europee | **Molto buona** — eccellente copertura multilingue (>100 lingue) | **Buona / Discontinua** — errori occasionali su FDI e sigle IT |
| **Affidabilità function calling su 28 tool (BFCL v3/v4)** | **Massima (>90–95%)** — bassa hallucination di parametri e ottima astensione (*irrelevance detection*) | **Alta (~88–92%)** — schema adherence nativa molto pulita | **Alta (~88–93%)** — tra i migliori open-weight su BFCL multi-turn | **Media (~78–85%)** — degrado marcato sopra 20 tool in parallelo |
| **Aderenza a `R-02` (zero inferenze cliniche / diagnosi)** | **Alta** — segue istruzioni negative complesse nel system prompt | **Medio-Alta** — richiede test sistematici su `punti_incerti` | **Medio-Alta** — necessita prompt rigorosi + XGrammar/constrained decoding | **Media** — tende a "completare" diagnosi non pronunciate |
| **Latenza percepita in studio (TTFT / tok/s)** | TTFT ~0,6–1,2 s · 60–100 tok/s (zero gestione coda) | TTFT ~0,5–1,0 s · 70–110 tok/s | TTFT ~0,8–1,8 s · 40–60 tok/s (dipende da tuning SGLang e coda al picco) | TTFT ~0,4–0,9 s · 60–90 tok/s |
| **STT Italiano clinico (WER su FLEURS / jargon)** | `gpt-transcribe`: WER molto basso, ottima punteggiatura clinica | `Voxtral 3`: tra i migliori su lingue UE (italiano superiore a Whisper Turbo su audio difficile) | `faster-whisper large-v3-turbo`: WER ottimo su parlato pulito, leggermente più sensibile a rumore aspiratore/turbina | — |

**Requisito operativo `eval_draft.py` (`R-10`, `P-15`):** Prima di qualsiasi switch di modello (da `gpt-6.1-terra` a `Mistral Large 3` o `Qwen3-235B-A22B`), è obbligatorio eseguire una suite di valutazione **100% sintetica** (zero dati reali pazienti ex `P-15`) con almeno 50 trascrizioni odontoiatriche simulate (numerazione FDI, rumore di fondo, casi ambigui con `punti_incerti`) e 100 scenari multi-turno sui 28 tool, fissando soglie minime: **0% allucinazioni cliniche (`R-02`)**, **≥95% validità JSON Schema**, **≥92% precisione selezione tool**. Ogni esecuzione in produzione deve salvare `model_id`, `model_version` e `prompt_hash` in DB (`R-05`).

---

## 4. Curve di costo, Break-Even (10–20.000 studi) e Roadmap di transizione

### 4.1 Tabella comparativa completa — Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande)

Valori espressi in **€/studio/mese** (prima riga) e **€/mese totale** (seconda riga, IVA esclusa). Output diretto da [`plot_curves.py`](./plot_curves.py).

| Studi ($N$) | A1: OpenAI Terra UE | A2: Mistral Large 3 UE | A3: Bedrock Sonnet UE | B1: Ibrida API Routing | **B2: Ibrida + STT Casa** | C1: GPU Affitto Res UE | C2: GPU Affitto Auto UE | D1: Colo 8× H200 UE | D2: Colo 8× B200 UE |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 27,84 €<br>*(278 €)* | **16,29 €**<br>*(163 €)* | 43,91 €<br>*(439 €)* | 17,50 €<br>*(175 €)* | 276,89 €<br>*(2.769 €)* | 1.871,15 €<br>*(18.712 €)* | 1.516,05 €<br>*(15.160 €)* | 4.569,10 €<br>*(45.691 €)* | 5.423,10 €<br>*(54.231 €)* |
| **50** | 27,84 €<br>*(1.392 €)* | **16,29 €**<br>*(814 €)* | 43,91 €<br>*(2.196 €)* | 17,50 €<br>*(875 €)* | 62,33 €<br>*(3.116 €)* | 374,35 €<br>*(18.718 €)* | 303,33 €<br>*(15.166 €)* | 913,90 €<br>*(45.695 €)* | 1.084,70 €<br>*(54.235 €)* |
| **200** | 27,84 €<br>*(5.567 €)* | **16,29 €**<br>*(3.257 €)* | 43,91 €<br>*(8.783 €)* | 17,50 €<br>*(3.500 €)* | 25,93 €<br>*(5.186 €)* | 97,53 €<br>*(19.506 €)* | 77,89 €<br>*(15.579 €)* | 228,55 €<br>*(45.710 €)* | 271,25 €<br>*(54.250 €)* |
| **1.000** | 27,84 €<br>*(27.837 €)* | 16,29 €<br>*(16.287 €)* | 43,91 €<br>*(43.914 €)* | 17,50 €<br>*(17.498 €)* | **16,00 €**<br>*(16.001 €)* | 46,08 €<br>*(46.082 €)* | 31,13 €<br>*(31.126 €)* | 67,02 €<br>*(67.017 €)* | 60,51 €<br>*(60.512 €)* |
| **5.000** | 27,84 €<br>*(139.185 €)* | 16,29 €<br>*(81.436 €)* | 43,91 €<br>*(219.572 €)* | 17,50 €<br>*(87.489 €)* | **13,71 €**<br>*(68.543 €)* | 30,96 €<br>*(154.800 €)* | 18,13 €<br>*(90.673 €)* | 30,61 €<br>*(153.070 €)* | 24,96 €<br>*(124.815 €)* |
| **10.000** | 27,84 €<br>*(278.370 €)* | 16,29 €<br>*(162.872 €)* | 43,91 €<br>*(439.143 €)* | 17,50 €<br>*(174.978 €)* | **13,47 €**<br>*(134.670 €)* | 28,77 €<br>*(287.656 €)* | 16,26 €<br>*(162.577 €)* | 25,03 €<br>*(250.268 €)* | 18,52 €<br>*(185.218 €)* |
| **20.000** | 27,84 €<br>*(556.739 €)* | 16,29 €<br>*(325.744 €)* | 43,91 €<br>*(878.286 €)* | 17,50 €<br>*(349.956 €)* | **13,11 €**<br>*(262.159 €)* | 27,23 €<br>*(544.602 €)* | 14,90 €<br>*(297.995 €)* | 22,46 €<br>*(449.155 €)* | 15,53 €<br>*(310.515 €)* |

### 4.2 Sensitività — Profilo Medio (BASE `ASSUNZIONI.md`, 3–4 poltrone)

| Studi ($N$) | A1: Terra UE | A2: Mistral UE | A3: Bedrock UE | B1: Ibrida API | **B2: Ibr+STT Casa** | C1: GPU Res UE | C2: GPU Auto UE | D1: Colo H200 | D2: Colo B200 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 47,48 € | **28,13 €** | 73,22 € | 30,25 € | 282,48 € | 1.871,15 € | 1.516,05 € | 4.569,10 € | 5.423,10 € |
| **50** | 47,48 € | **28,13 €** | 73,22 € | 30,25 € | 67,92 € | 374,35 € | 303,33 € | 913,90 € | 1.084,70 € |
| **200** | 47,48 € | **28,13 €** | 73,22 € | 30,25 € | 31,52 € | 129,85 € | 94,34 € | 228,55 € | 271,25 € |
| **1.000** | 47,48 € | 28,13 € | 73,22 € | 30,25 € | **24,65 €** | 62,07 € | 39,26 € | 71,51 € | 65,00 € |
| **5.000** | 47,48 € | 28,13 € | 73,22 € | 30,25 € | **22,67 €** | 47,26 € | 26,43 € | 42,34 € | 31,50 € |
| **10.000** | 47,48 € | 28,13 € | 73,22 € | 30,25 € | **22,35 €** | 44,99 € | 24,51 € | 36,75 € | 26,98 € |
| **20.000** | 47,48 € | 28,13 € | 73,22 € | 30,25 € | **21,99 €** | 43,78 € | 23,32 € | 34,71 € | 23,76 € |

### 4.3 Punti di Break-Even esatti ($N^*$ studi) e "Penalità del Picco Diurno"

| Confronto tra architetture | $N^*$ Mix Reale IT | $N^*$ Profilo Medio | Significato economico-tecnico |
|---|---:|---:|---|
| **B2 (Ibrida + STT Casa) < B1 (Ibrida API)** | **660 studi** | **365 studi** | Primo vero break-even operativo: spostare solo lo STT in casa batte le API pure già a scala intermedia. |
| **C2 (GPU Affitto Auto) < A1 (OpenAI Terra UE)** | **1.690 studi** | **665 studi** | Self-hosting LLM batte Terra pura solo spegnendo le GPU di notte/weekend. |
| **C1 (GPU Affitto Res 24/7) < A1 (OpenAI Terra UE)** | **14.010 studi** | **4.150 studi** | Pagare GPU cloud 24/7 per studi aperti il 30% delle ore è strutturalmente inefficiente. |
| **C2 (GPU Affitto Auto) < B1 (Ibrida API)** | **6.820 studi** | **2.770 studi** | Contro il routing API intelligente (B1), il cloud GPU richiede scala elevata + autoscaling. |
| **D2 (Colo 8× B200) < C1 (GPU Affitto Res 24/7)** | **1.880 studi** | **1.140 studi** | Sopra ~1.900 studi (Mix IT) comprare hardware B200 in colo batte l'affitto cloud 24/7. |
| **D1 (Colo 8× H200) < C1 (GPU Affitto Res 24/7)** | **2.810 studi** | **2.185 studi** | H200 richiede più nodi di B200 a parità di throughput; break-even più alto. |
| **D2 (Colo 8× B200) < A1 (OpenAI Terra UE)** | **3.630 studi** | **2.125 studi** | Colocation B200 batte API Terra pura a scala medio-alta. |
| **D2 (Colo 8× B200) < B1 (Ibrida API)** | **13.130 studi** | **6.260 studi** | Contro B1 (routing API), B200 in colocation vince solo a scala quasi monopolistica. |
| **D2 (Colo 8× B200) < B2 (Ibrida + STT Casa)** | **Mai (≤20.000)** | **Mai (≤20.000)** | **Risultato chiave:** contro B2, il full self-hosting LLM non pareggia mai entro 20.000 studi. |

**Perché il full self-hosting LLM fatica a battere B2 anche a 20.000 studi? La "Penalità del Picco Diurno":**
1. Gli studi dentistici italiani lavorano **tutti insieme** (8:30–19:00 lun–ven, ~30% delle ore settimanali) con picco sincrono alle 10:30. Una GPU di proprietà (D) o riservata 24/7 (C1) resta **inutilizzata ~80–85% della capacità teorica mensile**. I provider API (OpenAI, Mistral, AWS) invece aggregano traffico globale e batch notturni raggiungendo >70% di utilizzo.
2. Inoltre, a 5.000–20.000 studi (spesa API > €1M–3M/anno), i provider API applicano **sconti Enterprise Committed Spend del 20–40%**, spingendo B2 sotto i **10 €/studio/mese**.
3. L'unico scenario in cui **D2 (Colocation B200)** batte B2 è: (i) sovranità assoluta / fine-tuning proprietario obbligatorio, oppure (ii) routing interno 60% `Qwen3-32B` + 40% `Qwen3-235B` su B200 FP4 (~12,6 €/studio/mese a 20k studi) + rivendita/uso di capacità batch notturna.

### 4.4 Roadmap di transizione per fascia di scala e gestione rischio fornitore

1. **Fascia 0–500 studi (M1 → M2, lancio e validazione):**
   - **Stack:** **Opzione B1 (Ibrida API UE)** — `Mistral Large 3` + `Voxtral Mini 3` UE (ZDR nativo immediato, zero gate Sales, **16,29 €/studio/mese**) come baseline Day-1, oppure `gpt-6.1-terra` + `gpt-6-luna` UE (**17,50 €/studio/mese**) appena sbloccato il gate Sales OpenAI UE+ZDR (`P-03`).
   - **Azione tecnica:** astrarre il client LLM/STT (`LLM_PROVIDER` già presente in `config.py`) su interfaccia OpenAI-compatible con routing per complessità turno e fallback automatico tra OpenAI UE, Mistral UE e AWS Bedrock UE (zero lock-in).
2. **Fascia 500–2.000 studi (Scala commerciale):**
   - **Stack:** **Opzione B2 (Ibrida Ottimale)** — mantenere il routing LLM via API UE (negoziando sconti volume) e migrare **solo lo STT** su cluster `faster-whisper` (`whisper-large-v3-turbo`) in N+1 su GPU UE HDS (Scaleway/OVHcloud L40S). Costo: **16,00 → 14,50 €/studio/mese**.
3. **Fascia 2.000–20.000 studi (Scala enterprise / monopolio):**
   - **Stack primario:** **B2 con contratto Enterprise API (−25–35% committed spend)** → **~10–11 €/studio/mese**, rischio operativo minimo.
   - **Opzione strategica alternativa (>5.000 studi):** se emerge l'esigenza di modelli fine-tuned proprietari odontoiatrici o indipendenza totale dai vendor USA, introdurre **Opzione C2** (autoscaling diurno) come ponte e valutare **D2 (nodi 8× B200 in colocation Milano/Francoforte)** solo oltre **10.000–13.000 studi** con team MLOps dedicato.
