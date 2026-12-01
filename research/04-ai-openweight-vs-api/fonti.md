# 04 — AI: Open-Weight in casa vs API · Fonti

Tutte le fonti, i listini ufficiali e i benchmark sono stati verificati in data **2026-11-30**.

## 1. API Commerciali UE (LLM, STT, Data Residency, ZDR)

1. **OpenAI API Pricing (GPT-6.1 Terra, Sol, Luna, Astra, Batch/Flex, Audio/Transcribe)**  
   Ente: OpenAI  
   URL: `https://developers.openai.com/api/docs/pricing` (e `https://openai.com/api/pricing/`)  
   Data di consultazione: 2026-11-30
2. **OpenAI Data Residency in Europe (`eu.api.openai.com`, +10% uplift post 5/3/2026, ZDR & Sales gate)**  
   Ente: OpenAI  
   URL: `https://developers.openai.com/api/docs/guides/your-data` · `https://platform.openai.com/docs/guides/your-data#data-residency`  
   Data di consultazione: 2026-11-30
3. **Azure OpenAI Service / Microsoft Foundry Pricing (EU Data Zone +20% multiplier, PTU, Prompt Caching)**  
   Ente: Microsoft Azure  
   URL: `https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/`  
   Data di consultazione: 2026-11-30
4. **Azure OpenAI Data, Privacy, and Security (EU Data Boundary & Modified Abuse Monitoring — MAM)**  
   Ente: Microsoft Learn  
   URL: `https://learn.microsoft.com/en-us/legal/cognitive-services/openai/data-privacy`  
   Data di consultazione: 2026-11-30
5. **Amazon Bedrock Pricing (Europe Frankfurt `eu-central-1` / Ireland `eu-west-1`, EU Geographic Profile +10%, Claude Sonnet/Haiku, Llama, Mistral, Batch −50%)**  
   Ente: Amazon Web Services (AWS)  
   URL: `https://aws.amazon.com/bedrock/pricing/`  
   Data di consultazione: 2026-11-30
6. **Amazon Bedrock Data Protection & Zero Data Retention (ZDR nativo + CISPE Code of Conduct)**  
   Ente: Amazon Web Services (AWS)  
   URL: `https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html`  
   Data di consultazione: 2026-11-30
7. **Mistral AI API Pricing (`La Plateforme`: Mistral Large 3, Medium 3.5, Small 4, Ministral 3, Voxtral 3 STT, Regional EU +10% & ZDR)**  
   Ente: Mistral AI (Parigi, FR)  
   URL: `https://mistral.ai/pricing` · `https://docs.mistral.ai/deployment/laplateforme/pricing/`  
   Data di consultazione: 2026-11-30

## 2. Cloud GPU UE (Affitto On-Demand / Reserved e Certificazione HDS)

8. **Scaleway GPU Instances Pricing (L40S, H100 PCIe/SXM, B300-SXM, fatturazione al minuto, certificazione HDS)**  
   Ente: Scaleway (gruppo Iliad, Parigi, FR)  
   URL: `https://www.scaleway.com/en/pricing/gpu/`  
   Data di consultazione: 2026-11-30
9. **OVHcloud Public Cloud GPU Instances Pricing (L4, L40S, H100, certificazione HDS)**  
   Ente: OVHcloud (Roubaix, FR)  
   URL: `https://www.ovhcloud.com/en/public-cloud/prices/`  
   Data di consultazione: 2026-11-30
10. **Hetzner Dedicated GPU Servers (`GEX44`, `GEX45`, `GEX130`, `GEX131`, prezzi mensili EUR IVA escl.)**  
    Ente: Hetzner Online GmbH (Gunzenhausen, DE)  
    URL: `https://www.hetzner.com/dedicated-rootserver/matrix-gpu/`  
    Data di consultazione: 2026-11-30

## 3. Hardware GPU Proprietario (CAPEX Server) e Colocation UE

11. **NVIDIA HGX H200 / HGX B200 / 8× L40S Server CAPEX & Power Draw Benchmarks (OEM Supermicro/Dell/DGX)**  
    Ente: Fonti di mercato enterprise & integratori (Mercatus AI, Enzu, Modal, Thunder Compute)  
    URL: `https://www.nvidia.com/en-us/data-center/dgx-b200/` · `https://www.nvidia.com/en-us/data-center/h200/` · `https://www.nvidia.com/en-us/data-center/l40s/`  
    Data di consultazione: 2026-11-30
12. **European High-Density Colocation Pricing (Frankfurt, Paris, Milan — €/kW/mese, PUE, liquid cooling)**  
    Ente: Analisi mercato colocation UE (Metro Colo Advisory, DataLok, QuoteColo)  
    URL: `https://www.quotecolo.com/colocation-pricing/`  
    Data di consultazione: 2026-11-30

## 4. Modelli Open-Weight, Motore di Inferenza e Benchmark (Tool Calling & Italiano)

13. **Berkeley Function Calling Leaderboard (BFCL v3/v4 — Tool Calling, Multi-Turn, Irrelevance Detection)**  
    Ente: UC Berkeley Gorilla Project  
    URL: `https://gorilla.cs.berkeley.edu/leaderboard.html`  
    Data di consultazione: 2026-11-30
14. **Qwen3 Model Family (`Qwen3-235B-A22B`, `Qwen3-32B` — architettura MoE, multilingua/italiano, tool calling)**  
    Ente: Alibaba Qwen / Hugging Face  
    URL: `https://huggingface.co/Qwen/Qwen3-235B-A22B`  
    Data di consultazione: 2026-11-30
15. **SGLang (RadixAttention, XGrammar structured outputs) & vLLM Serving Benchmarks (H100/H200/B200 FP8)**  
    Ente: LMSYS Org / vLLM Project  
    URL: `https://github.com/sgl-project/sglang` · `https://github.com/vllm-project/vllm`  
    Data di consultazione: 2026-11-30
16. **Whisper Large-v3-Turbo (`faster-whisper` / CTranslate2) vs Voxtral Italian WER & RTFx Throughput**  
    Ente: OpenAI / SYSTRAN (`faster-whisper`) / Mistral AI  
    URL: `https://github.com/SYSTRAN/faster-whisper` · `https://huggingface.co/openai/whisper-large-v3-turbo`  
    Data di consultazione: 2026-11-30

## 5. Riferimenti interni al progetto

17. `00-codebase-snapshot.md` (2026-11-29) — architettura agente, 28 tool, prompt, AI Scribe.
18. `research/00-coordinamento/ASSUNZIONI.md` v1 (2026-11-30) — profili studio, mercato italiano ANDI/Key-Stone, cambio BCE 1 € = 1,11 USD.
19. `research/01-vincoli-legali/SINTESI.md` v1 (2026-11-30) — requisiti `R-02`, `R-03`, `R-05`, `R-10`.
20. `research/02-gdpr-sicurezza/SINTESI.md` v1 (2026-11-30) — requisiti `P-02`, `P-03`, `P-15` e matrice fornitori Art. 9.
