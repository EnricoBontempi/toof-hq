# 04 — AI: Open-Weight in casa vs API · SINTESI

**Versione:** v1 · **Data:** 2026-11-30 · **Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29), `01-vincoli-legali/SINTESI.md` v1, `02-gdpr-sicurezza/SINTESI.md` v1  
**Script & Grafico:** [`plot_curves.py`](./plot_curves.py) · [`curve_costi_ai.png`](./curve_costi_ai.png) · **Cambio:** 1 € = 1,11 USD (IVA escl.)

## Risposte chiave (verdetto tecnico-economico)
1. **Consumi reali e mix di mercato:** La stima `ASSUNZIONI.md` (35k input/turno al 75% cache, 1,2k output) è coerente e leggermente conservativa (+10–15%) rispetto ai 28 tool e prompt in `00-codebase-snapshot.md` (con cache Scribe corretta al 40%). Sul **Mix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande = 2,17 poltrone)** i consumi medi sono **2.554 min/mese STT** e **903 turni/mese** (−45% audio e −38% turni rispetto al profilo Medio). Su API frontier UE, lo **STT pesa il 41–54%** della bolletta, la bozza LLM Scribe solo il **5–7%**.
2. **Miglior stack Day-1 (0–500 studi):** **API UE conformi con routing (Opzione B1 / A2)**. Per evitare il blocco contrattuale Sales/MAM (`P-03`) di OpenAI UE (+10%) e Azure UE (+20%), **Mistral AI UE** (`Large 3` + `Voxtral Mini 3`, ZDR nativo su PAYG, fuori US CLOUD Act) costa **16,29 €/studio/mese** (Mix IT); **B1 Ibrida** (40% `gpt-6.1-terra` / 60% `gpt-6-luna` + `Voxtral`) costa **17,50 €/studio/mese** (−37% vs Terra pura 27,84 €). AWS Bedrock UE (`Claude Sonnet`, ZDR nativo) è più caro (43,91 €).
3. **Miglior stack a scala (660–20.000 studi):** **Opzione B2 (Ibrida Ottimale: LLM Routing API UE + STT Self-Hosted `faster-whisper` su GPU UE HDS N+1)**. Scende a **16,00 €** (1.000 studi) e **13,11 €/studio/mese** (20.000 studi), battendo **sempre** il full self-hosting LLM fino a 20.000 studi.
4. **Perché il full self-hosting LLM (C e D) perde contro B2:** A causa della **penalità del picco diurno odontoiatrico** (studi aperti ~30% della settimana, picco sincrono alle 10:30, margine burst 1,5× + N+1), le GPU self-hosted restano scariche l'80–85% del mese. Il full self-hosting batte **Terra UE pura (A1)** a **1.690 studi** (C2 autoscaling) o **3.630 studi** (D2 Colocation 8× B200), ma batte **B1** solo a **6.820–13.130 studi** e **non batte mai B2** entro 20.000 studi.
5. **Qualità clinica e 28 tool:** `gpt-6.1-terra` e `Claude Sonnet` guidano su 28 tool e aderenza `R-02`; `Mistral Large 3` e `Qwen3-235B-A22B` sono vicini ma richiedono validazione obbligatoria tramite suite sintetica `eval_draft.py` (`P-15`, `R-10`). `LLM_VISION_ENABLED=false` (`R-03`).

## Tabella costi comparativa — Mix Reale Italiano (10 → 20.000 studi)
*(Prima riga: **€/studio/mese** · Seconda riga: **€/mese totale**, IVA esclusa)*

| Studi ($N$) | A1: OpenAI Terra UE | A2: Mistral Large 3 UE | A3: Bedrock Sonnet UE | B1: Ibrida API Routing | **B2: Ibrida + STT Casa** | C1: GPU Affitto Res UE | C2: GPU Affitto Auto UE | D1: Colo 8× H200 UE | D2: Colo 8× B200 UE |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **10** | 27,84 €<br>*(278 €)* | **16,29 €**<br>*(163 €)* | 43,91 €<br>*(439 €)* | 17,50 €<br>*(175 €)* | 276,89 €<br>*(2.769 €)* | 1.871,15 €<br>*(18.712 €)* | 1.516,05 €<br>*(15.160 €)* | 4.569,10 €<br>*(45.691 €)* | 5.423,10 €<br>*(54.231 €)* |
| **50** | 27,84 €<br>*(1.392 €)* | **16,29 €**<br>*(814 €)* | 43,91 €<br>*(2.196 €)* | 17,50 €<br>*(875 €)* | 62,33 €<br>*(3.116 €)* | 374,35 €<br>*(18.718 €)* | 303,33 €<br>*(15.166 €)* | 913,90 €<br>*(45.695 €)* | 1.084,70 €<br>*(54.235 €)* |
| **200** | 27,84 €<br>*(5.567 €)* | **16,29 €**<br>*(3.257 €)* | 43,91 €<br>*(8.783 €)* | 17,50 €<br>*(3.500 €)* | 25,93 €<br>*(5.186 €)* | 97,53 €<br>*(19.506 €)* | 77,89 €<br>*(15.579 €)* | 228,55 €<br>*(45.710 €)* | 271,25 €<br>*(54.250 €)* |
| **1.000** | 27,84 €<br>*(27.837 €)* | 16,29 €<br>*(16.287 €)* | 43,91 €<br>*(43.914 €)* | 17,50 €<br>*(17.498 €)* | **16,00 €**<br>*(16.001 €)* | 46,08 €<br>*(46.082 €)* | 31,13 €<br>*(31.126 €)* | 67,02 €<br>*(67.017 €)* | 60,51 €<br>*(60.512 €)* |
| **5.000** | 27,84 €<br>*(139.185 €)* | 16,29 €<br>*(81.436 €)* | 43,91 €<br>*(219.572 €)* | 17,50 €<br>*(87.489 €)* | **13,71 €**<br>*(68.543 €)* | 30,96 €<br>*(154.800 €)* | 18,13 €<br>*(90.673 €)* | 30,61 €<br>*(153.070 €)* | 24,96 €<br>*(124.815 €)* |
| **10.000** | 27,84 €<br>*(278.370 €)* | 16,29 €<br>*(162.872 €)* | 43,91 €<br>*(439.143 €)* | 17,50 €<br>*(174.978 €)* | **13,47 €**<br>*(134.670 €)* | 28,77 €<br>*(287.656 €)* | 16,26 €<br>*(162.577 €)* | 25,03 €<br>*(250.268 €)* | 18,52 €<br>*(185.218 €)* |
| **20.000** | 27,84 €<br>*(556.739 €)* | 16,29 €<br>*(325.744 €)* | 43,91 €<br>*(878.286 €)* | 17,50 €<br>*(349.956 €)* | **13,11 €**<br>*(262.159 €)* | 27,23 €<br>*(544.602 €)* | 14,90 €<br>*(297.995 €)* | 22,46 €<br>*(449.155 €)* | 15,53 €<br>*(310.515 €)* |

*(Sensitività Profilo Medio BASE a 1.000 / 20.000 studi: A1 47,48 € · A2 28,13 € · B1 30,25 € · **B2 24,65 € / 21,99 €** · C2 39,26 € / 23,32 € · D2 65,00 € / 23,76 €.)*

## Punti di Break-Even esatti ($N^*$ studi)
| Confronto | $N^*$ Mix Reale IT | $N^*$ Profilo Medio |
|---|---:|---:|
| **B2 (Ibrida + STT Casa) < B1 (Ibrida API)** | **660 studi** | **365 studi** |
| **C2 (GPU Affitto Auto) < A1 (OpenAI Terra UE)** | **1.690 studi** | **665 studi** |
| **C1 (GPU Affitto Res 24/7) < A1 (OpenAI Terra UE)** | **14.010 studi** | **4.150 studi** |
| **C2 (GPU Affitto Auto) < B1 (Ibrida API)** | **6.820 studi** | **2.770 studi** |
| **D2 (Colo 8× B200) < C1 (GPU Affitto Res 24/7)** | **1.880 studi** | **1.140 studi** |
| **D2 (Colo 8× B200) < A1 (OpenAI Terra UE)** | **3.630 studi** | **2.125 studi** |
| **D2 (Colo 8× B200) < B1 (Ibrida API)** | **13.130 studi** | **6.260 studi** |
| **D2 (Colo 8× B200) < B2 (Ibrida + STT Casa)** | **Mai (≤20.000)** | **Mai (≤20.000)** |

## Grafico ASCII delle curve (Mix Reale Italiano, 10 → 20.000 studi)
```text
€/studio/mese (Mix Reale Italiano 74/20/6 — cap visivo a 60 €; '^' = >60 €)
  60 € | *   *   *   *   ^   ^   ^   ^   ^   ^                      
       |                                                            
       |                                                            
  50 € |                                 C       D                  
       |                                     C                      
       |                                                            
  40 € |                                         C   D              
       |                 H                           C              
       |                                                            
  30 € |                                                 C   C      
       | A   A   A   A   A   *   A   A   A   A   A   A   A   A   *  
       |                                                 D          
  20 € |                         H   H                       D      
       | B   B   B   B   B   B   B   B   *   *   *   B   B   B   *  
       |                                             H   H   H   H  
  10 € |                                                            
       |                                                            
       |                                                            
   0 € |                                                            
       +------------------------------------------------------------
        10  20  35  50  100 200 350 500 750 1k  1.5k2.5k5k  10k 20k 
        Numero di studi (scala logaritmica)
Legenda: A=API Terra UE | B=Ibrida API | H=Ibrida+STT casa | C=GPU Affitto UE | D=Colo B200 UE | *=incrocio
```

## Numeri per `ASSUNZIONI.md` (proposte di aggiornamento)
| Parametro | Valore attuale | Valore proposto | Fonte |
|---|---|---|---|
| Costo AI di riferimento (0–500 studi, Mix IT) | Solo prezzi unitari Terra | **16,29–17,50 €/studio/mese** (A2/B1) · Medio: **28,13–30,25 €** | Listini UE 30/11/2026 (`plot_curves.py`) |
| Costo AI a scala (≥1.000 studi, Mix IT) | Non specificato | **13,11–16,00 €/studio/mese** (B2: LLM API + STT Casa) | `plot_curves.py` |
| Cache hit rate bozza Scribe | Non separato (75% globale) | **40% Scribe** · **75% Agente** | Audit `00-codebase-snapshot.md` §3 |

## Input per i filoni a valle
- **05 (Architettura):** **Nessun cluster GPU LLM** nella v1/v2 (solo API UE multi-provider con router di complessità + fallback OpenAI UE / Mistral UE / Bedrock UE). Predisporre astratto `STT_PROVIDER` per eventuale migrazione a container `faster-whisper` su GPU UE HDS oltre 500–660 studi.
- **06 (Gap) & 07 (Costi):** Stimare effort per router LLM multi-provider, logging `model_id`/`prompt_hash` (`R-05`) e suite sintetica `eval_draft.py` (`P-15`, `R-10`). Usare in `07` il range **16,29–27,84 €/studio/mese** (Mix IT) e **28,13–47,48 €** (Medio) come OPEX AI ricorrente (zero CAPEX GPU fino a >10.000 studi).
