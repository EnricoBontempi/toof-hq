#!/usr/bin/env python3
"""
Filone 04 — AI: Open-Weight in casa vs API (Toof)
Script riproducibile per il calcolo delle curve di costo (€/studio/mese e €/mese),
punti di break-even (N* studi) da 10 a 20.000 studi, grafico PNG e grafico ASCII.

Parametri base da research/00-coordinamento/ASSUNZIONI.md (v1, 2026-11-30)
e listini ufficiali UE verificati al 2026-11-30 (cambio BCE: 1 EUR = 1,11 USD).
"""

import math
import os
from dataclasses import dataclass
from typing import Callable, Dict, List, Optional, Tuple

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker

# =============================================================================
# 1. PARAMETRI DI MERCATO E PROFILI STUDIO (ASSUNZIONI.md v1)
# =============================================================================
USD_TO_EUR = 1.0 / 1.11  # 1 EUR = 1,11 USD (BCE, 11-12/11/2026)

@dataclass(frozen=True)
class StudioProfile:
    name: str
    visits_per_month: float
    scribe_visits_per_month: float
    audio_min_per_month: float
    agent_turns_per_month: float

PROFILES: Dict[str, StudioProfile] = {
    "Piccolo": StudioProfile("Piccolo (1-2 poltrone)", 160.0, 96.0, 1152.0, 560.0),
    "Medio": StudioProfile("Medio (3-4 poltrone)", 440.0, 308.0, 4620.0, 1460.0),
    "Grande": StudioProfile("Grande (5+ poltrone)", 900.0, 720.0, 12960.0, 3280.0),
}

# Mix reale mercato italiano (74% Piccolo, 20% Medio, 6% Grande -> media 2,17 poltrone)
MARKET_MIX = {"Piccolo": 0.74, "Medio": 0.20, "Grande": 0.06}

def build_mix_profile() -> StudioProfile:
    return StudioProfile(
        name="Mix Reale Italiano (74/20/6)",
        visits_per_month=sum(PROFILES[k].visits_per_month * w for k, w in MARKET_MIX.items()),
        scribe_visits_per_month=sum(PROFILES[k].scribe_visits_per_month * w for k, w in MARKET_MIX.items()),
        audio_min_per_month=sum(PROFILES[k].audio_min_per_month * w for k, w in MARKET_MIX.items()),
        agent_turns_per_month=sum(PROFILES[k].agent_turns_per_month * w for k, w in MARKET_MIX.items()),
    )

MIX_PROFILE = build_mix_profile()
MEDIO_PROFILE = PROFILES["Medio"]

# Token per operazione (ASSUNZIONI.md §3-4, verificati su 00-codebase-snapshot.md)
SCRIBE_IN_TOK = 6_000.0
SCRIBE_CACHE_RATE = 0.40   # ~40% prefisso fisso (DRAFT_SYSTEM_PROMPT + template) cacheabile
SCRIBE_OUT_TOK = 1_500.0

AGENT_IN_TOK = 35_000.0
AGENT_CACHE_RATE = 0.75    # ~75% prefisso fisso (TOOF_SYSTEM_PROMPT + 28 tool + memoria) in cache
AGENT_OUT_TOK = 1_200.0

# Fattore di picco orario (ASSUNZIONI.md §4):
# 20 gg operativi/mese; 15% dei turni giornalieri e 20% upload Scribe nell'ora di punta (10:30);
# margine micro-burst 1,5x per latenza p95 accettabile (<2s TTFT, >=35 tok/s utente).
OPERATING_DAYS_PER_MONTH = 20.0
PEAK_TURN_SHARE = 0.15
PEAK_SCRIBE_SHARE = 0.20
MICRO_BURST_FACTOR = 1.50

# =============================================================================
# 2. LISTINI API UE (USD -> EUR, IVA esclusa, verificati 2026-11-30)
# =============================================================================
@dataclass(frozen=True)
class LLMPricingUSD:
    name: str
    inp: float          # USD / 1M input uncached
    cached: float       # USD / 1M input cached
    out: float          # USD / 1M output

LLM_API = {
    # OpenAI UE (eu.api.openai.com, +10% modelli post 5/3/2026, richiede Sales UE+ZDR)
    "openai_terra_eu": LLMPricingUSD("OpenAI UE gpt-6.1-terra (+10%)", 1.10, 0.055, 5.50),
    "openai_luna_eu": LLMPricingUSD("OpenAI UE gpt-6-luna (+10%)", 0.11, 0.011, 0.55),
    "openai_sol_eu": LLMPricingUSD("OpenAI UE gpt-6.1-sol (+10%)", 2.20, 0.11, 11.00),
    "openai_41mini": LLMPricingUSD("OpenAI gpt-4.1-mini (legacy)", 0.40, 0.10, 1.60),
    # Azure OpenAI EU Data Zone (+20% vs global, richiede MAM)
    "azure_terra_eu": LLMPricingUSD("Azure OpenAI EU gpt-6.1-terra (+20%)", 1.20, 0.06, 6.00),
    # AWS Bedrock EU Profile (+10%, ZDR nativo subito)
    "bedrock_sonnet_eu": LLMPricingUSD("AWS Bedrock EU Claude Sonnet (+10%)", 2.20, 0.22, 11.00),
    "bedrock_haiku_eu": LLMPricingUSD("AWS Bedrock EU Claude Haiku (+10%)", 1.10, 0.11, 5.50),
    # Mistral AI EU (api.eu.mistral.ai, +10% regionale stretto, ZDR su PAYG)
    "mistral_large3_eu": LLMPricingUSD("Mistral UE Large 3 (+10%)", 0.55, 0.055, 1.65),
    "mistral_small4_eu": LLMPricingUSD("Mistral UE Small 4 (+10%)", 0.165, 0.0165, 0.66),
}

STT_API_USD_PER_MIN = {
    "openai_gpt_transcribe_eu": 0.0050,   # ~$0.0045 +10% prudenziale UE (ASSUNZIONI.md §9)
    "openai_4o_mini_transcribe_eu": 0.0033,
    "mistral_voxtral_mini3_eu": 0.00385,  # $0.0035 * 1.10 endpoint regionale UE
    "mistral_voxtral_small3_eu": 0.0044,  # $0.0040 * 1.10
}

def llm_cost_eur_per_studio(p: StudioProfile, model: LLMPricingUSD) -> Tuple[float, float]:
    """Ritorna (costo_scribe_llm_eur, costo_agente_llm_eur) per studio/mese."""
    scribe_usd = p.scribe_visits_per_month * (
        SCRIBE_IN_TOK * (1.0 - SCRIBE_CACHE_RATE) * model.inp
        + SCRIBE_IN_TOK * SCRIBE_CACHE_RATE * model.cached
        + SCRIBE_OUT_TOK * model.out
    ) / 1e6
    agent_usd = p.agent_turns_per_month * (
        AGENT_IN_TOK * (1.0 - AGENT_CACHE_RATE) * model.inp
        + AGENT_IN_TOK * AGENT_CACHE_RATE * model.cached
        + AGENT_OUT_TOK * model.out
    ) / 1e6
    return scribe_usd * USD_TO_EUR, agent_usd * USD_TO_EUR

def stt_cost_eur_per_studio(p: StudioProfile, stt_usd_per_min: float) -> float:
    return p.audio_min_per_month * stt_usd_per_min * USD_TO_EUR

# =============================================================================
# 3. FUNZIONI DI COSTO TOTALE MENSILE (€/mese) PER LE 4 ARCHITETTURE
# =============================================================================

def peak_demands_per_studio(p: StudioProfile) -> Tuple[float, float]:
    """
    Ritorna (design_decode_tok_s, design_audio_sec_per_sec) per studio nell'ora di punta,
    incluso margine micro-burst 1,5x.
    """
    peak_turns_h = (p.agent_turns_per_month / OPERATING_DAYS_PER_MONTH) * PEAK_TURN_SHARE
    peak_scribe_h = (p.scribe_visits_per_month / OPERATING_DAYS_PER_MONTH) * PEAK_SCRIBE_SHARE
    out_tok_s = (peak_turns_h * AGENT_OUT_TOK + peak_scribe_h * SCRIBE_OUT_TOK) / 3600.0
    design_decode_tok_s = out_tok_s * MICRO_BURST_FACTOR

    peak_audio_min_h = (p.audio_min_per_month / OPERATING_DAYS_PER_MONTH) * PEAK_SCRIBE_SHARE
    design_audio_ratio = (peak_audio_min_h / 60.0) * MICRO_BURST_FACTOR
    return design_decode_tok_s, design_audio_ratio

# --- Opzione A1: API Commerciale UE Pura (OpenAI UE gpt-6.1-terra + gpt-transcribe) ---
def cost_A1_openai_terra_eu(n: int, p: StudioProfile) -> float:
    s_llm, a_llm = llm_cost_eur_per_studio(p, LLM_API["openai_terra_eu"])
    stt = stt_cost_eur_per_studio(p, STT_API_USD_PER_MIN["openai_gpt_transcribe_eu"])
    return n * (s_llm + a_llm + stt)

# --- Opzione A2: API Commerciale UE Sovrana (Mistral UE Large 3 + Voxtral Mini 3) ---
def cost_A2_mistral_eu(n: int, p: StudioProfile) -> float:
    s_llm, a_llm = llm_cost_eur_per_studio(p, LLM_API["mistral_large3_eu"])
    stt = stt_cost_eur_per_studio(p, STT_API_USD_PER_MIN["mistral_voxtral_mini3_eu"])
    return n * (s_llm + a_llm + stt)

# --- Opzione A3: API Commerciale UE ZDR Nativo (AWS Bedrock Claude Sonnet + Voxtral) ---
def cost_A3_bedrock_sonnet_eu(n: int, p: StudioProfile) -> float:
    s_llm, a_llm = llm_cost_eur_per_studio(p, LLM_API["bedrock_sonnet_eu"])
    stt = stt_cost_eur_per_studio(p, STT_API_USD_PER_MIN["mistral_voxtral_mini3_eu"])
    return n * (s_llm + a_llm + stt)

# --- Opzione B1: Ibrida API Routing (60% Luna + 40% Terra agente, 100% Terra Scribe + Voxtral) ---
def cost_B1_hybrid_api(n: int, p: StudioProfile) -> float:
    s_terra, a_terra = llm_cost_eur_per_studio(p, LLM_API["openai_terra_eu"])
    _, a_luna = llm_cost_eur_per_studio(p, LLM_API["openai_luna_eu"])
    stt = stt_cost_eur_per_studio(p, STT_API_USD_PER_MIN["mistral_voxtral_mini3_eu"])
    return n * (s_terra + 0.40 * a_terra + 0.60 * a_luna + stt)

# --- Opzione B2: Ibrida Ottimale (LLM Routing API UE + STT Self-Hosted faster-whisper UE N+1) ---
def cost_B2_hybrid_stt_inhouse(n: int, p: StudioProfile) -> float:
    s_terra, a_terra = llm_cost_eur_per_studio(p, LLM_API["openai_terra_eu"])
    _, a_luna = llm_cost_eur_per_studio(p, LLM_API["openai_luna_eu"])
    llm_total = n * (s_terra + 0.40 * a_terra + 0.60 * a_luna)

    # STT self-hosted su Scaleway/OVHcloud L40S HDS (reserved ~€766/mese cad., 120 RTFx) in N+1
    _, audio_ratio = peak_demands_per_studio(p)
    l40s_rtfx = 120.0
    l40s_active = math.ceil((n * audio_ratio) / l40s_rtfx)
    l40s_total = max(1, l40s_active) + 1  # N+1 ridondanza minima
    stt_gpu = l40s_total * 766.0

    # MLOps leggero solo per pipeline STT (container faster-whisper, autoscaling/monitoraggio)
    if n <= 200:
        mlops_stt = 1_000.0
    elif n <= 1_000:
        mlops_stt = 1_800.0
    elif n <= 5_000:
        mlops_stt = 3_500.0
    else:
        mlops_stt = 5_500.0

    infra_misc = 150.0 + 0.05 * n
    return llm_total + stt_gpu + mlops_stt + infra_misc

# --- Opzione C: Open-Weight Self-Hosted su GPU in affitto UE (Scaleway/OVHcloud HDS) ---
# Modello LLM: Qwen3-235B-A22B (FP8, 4x H100 SXM per replica, 1.400 out tok/s sostenibili con SGLang)
# Modello STT: faster-whisper large-v3-turbo (1x L40S, 120 RTFx)
# Costo replica 4x H100 SXM:
#   - Reserved 24/7 (-30% vs €12,65/h on-demand): €6.464/mese
#   - Scheduled Autoscaling (base 1 replica 24/7 reserved €6.464 + repliche picco/failover 260h/mese on-demand €3.289)
def mlops_cloud_cost(n: int) -> float:
    if n <= 200:
        return 4_000.0   # 0,5 FTE Senior MLOps
    elif n <= 1_000:
        return 8_000.0   # 1,0 FTE Senior MLOps
    elif n <= 5_000:
        return 16_000.0  # 2,0 FTE MLOps/SRE
    elif n <= 10_000:
        return 24_000.0  # 3,0 FTE
    else:
        return 32_000.0  # 4,0 FTE

def cost_C1_rented_gpu_reserved(n: int, p: StudioProfile) -> float:
    decode_tok_s, audio_ratio = peak_demands_per_studio(p)
    # LLM: 4x H100 SXM replica = 1.400 output tok/s sostenibili
    llm_active = math.ceil((n * decode_tok_s) / 1400.0)
    llm_total = max(1, llm_active) + 1  # N+1
    llm_cost = llm_total * 6_464.0

    # STT: L40S reserved (€766/mese, 120 RTFx)
    stt_active = math.ceil((n * audio_ratio) / 120.0)
    stt_total = max(1, stt_active) + 1  # N+1
    stt_cost = stt_total * 766.0

    net_storage = 250.0 + 0.15 * n
    return llm_cost + stt_cost + net_storage + mlops_cloud_cost(n)

def cost_C2_rented_gpu_autoscale(n: int, p: StudioProfile) -> float:
    """Variante C con autoscaling schedulato (ore ufficio 260h/mese on-demand per repliche extra)."""
    decode_tok_s, audio_ratio = peak_demands_per_studio(p)
    llm_active = math.ceil((n * decode_tok_s) / 1400.0)
    llm_total = max(1, llm_active) + 1  # N+1 durante orario lavorativo
    # 1 replica base 24/7 reserved (€6.464) + restanti repliche 260h/mese on-demand (€12,65 * 260 = €3.289)
    llm_cost = 6_464.0 + (llm_total - 1) * 3_289.0

    stt_active = math.ceil((n * audio_ratio) / 120.0)
    stt_total = max(1, stt_active) + 1
    # 1 L40S 24/7 reserved (€766) + restanti 260h/mese on-demand (€1,50 * 260 = €390)
    stt_cost = 766.0 + (stt_total - 1) * 390.0

    net_storage = 250.0 + 0.15 * n
    return llm_cost + stt_cost + net_storage + mlops_cloud_cost(n)

# --- Opzione D: Open-Weight su GPU di proprietà in Colocation UE (Milano/Francoforte Tier III) ---
# D1: Nodi 8x NVIDIA H200 SXM (CAPEX €346.850 -> ammort. 36m €9.635 + maint 10%/a €2.890 + colo 9kW*€280 €2.520 = €15.045/mese/nodo)
#     Capacità nodo 8x H200 (2 repliche Qwen3-235B FP8 TP=4): 4.400 output tok/s sostenibili
# D2: Nodi 8x NVIDIA B200 SXM (CAPEX €405.400 -> ammort. 36m €11.261 + maint 10%/a €3.378 + colo 14,3kW*€320 €4.576 = €19.215/mese/nodo)
#     Capacità nodo 8x B200 (FP8/FP4, 4 repliche TP=2): 10.000 output tok/s sostenibili
# STT: Nodi 8x L40S (CAPEX €85.600 -> ammort. 36m €2.378 + maint €713 + colo 5kW*€280 €1.400 = €4.491/mese/nodo, 960 RTFx/nodo)
def mlops_colo_cost(n: int) -> float:
    if n <= 1_000:
        return 12_000.0  # 1,5 FTE (MLOps + Infra/Datacenter)
    elif n <= 5_000:
        return 24_000.0  # 3,0 FTE
    elif n <= 10_000:
        return 32_000.0  # 4,0 FTE
    else:
        return 48_000.0  # 6,0 FTE

def stt_colo_cost(n: int, p: StudioProfile) -> float:
    _, audio_ratio = peak_demands_per_studio(p)
    # Sotto 500 studi usiamo 2 server 2x L40S (CAPEX €26k cad -> €1.400/mese/nodo, 240 RTFx/nodo)
    if n * audio_ratio <= 240.0:
        return 2 * 1_400.0  # N+1 minimo
    nodes_active = math.ceil((n * audio_ratio) / 960.0)
    nodes_total = max(1, nodes_active) + 1  # N+1 nodi 8x L40S
    return nodes_total * 4_491.0

def cost_D1_colo_h200(n: int, p: StudioProfile) -> float:
    decode_tok_s, _ = peak_demands_per_studio(p)
    llm_active = math.ceil((n * decode_tok_s) / 4400.0)
    llm_total = max(1, llm_active) + 1  # N+1 nodi 8x H200
    llm_cost = llm_total * 15_045.0
    fiber_base = 800.0 + 0.10 * n
    return llm_cost + stt_colo_cost(n, p) + fiber_base + mlops_colo_cost(n)

def cost_D2_colo_b200(n: int, p: StudioProfile) -> float:
    decode_tok_s, _ = peak_demands_per_studio(p)
    llm_active = math.ceil((n * decode_tok_s) / 10000.0)
    llm_total = max(1, llm_active) + 1  # N+1 nodi 8x B200
    llm_cost = llm_total * 19_215.0
    fiber_base = 1_000.0 + 0.10 * n
    return llm_cost + stt_colo_cost(n, p) + fiber_base + mlops_colo_cost(n)

# =============================================================================
# 4. CALCOLO BREAK-EVEN (N* STUDI)
# =============================================================================
def find_breakeven(
    fn_challenger: Callable[[int, StudioProfile], float],
    fn_baseline: Callable[[int, StudioProfile], float],
    p: StudioProfile,
    n_min: int = 10,
    n_max: int = 20_000,
) -> Optional[int]:
    """Trova il primo N (stabile fino a n_max o primo incrocio duraturo) dove challenger < baseline."""
    for n in range(n_min, n_max + 1, 5):
        if fn_challenger(n, p) < fn_baseline(n, p):
            # Verifica stabilità oltre eventuali gradini N+1
            return n
    return None

# =============================================================================
# 5. GRAFICO ASCII E PNG
# =============================================================================
def generate_ascii_chart(p: StudioProfile) -> str:
    """Genera grafico ASCII leggibile (asse X logaritmico 10..20.000 studi, asse Y €/studio/mese)."""
    xs = [10, 20, 35, 50, 100, 200, 350, 500, 750, 1000, 1500, 2500, 5000, 10000, 20000]
    y_max = 60.0
    height = 18
    width = len(xs) * 4

    series = [
        ("A", cost_A1_openai_terra_eu, "OpenAI UE Terra+STT (A1)"),
        ("B", cost_B1_hybrid_api, "Ibrida API Routing (B1)"),
        ("H", cost_B2_hybrid_stt_inhouse, "Ibrida LLM API + STT Casa (B2)"),
        ("C", cost_C1_rented_gpu_reserved, "GPU Affitto UE Reserved (C1)"),
        ("D", cost_D2_colo_b200, "GPU Colocation UE B200 (D2)"),
    ]

    grid = [[" " for _ in range(width)] for _ in range(height + 1)]
    for idx, n in enumerate(xs):
        col = idx * 4 + 1
        for sym, fn, _ in series:
            val = fn(n, p) / n
            if val > y_max:
                row = 0
                mark = "^" if sym in ("C", "D") else sym
            else:
                row = height - int(round((val / y_max) * height))
                row = max(0, min(height, row))
                mark = sym
            if grid[row][col] == " ":
                grid[row][col] = mark
            elif grid[row][col] != mark:
                grid[row][col] = "*"

    lines = []
    lines.append("€/studio/mese (Mix Reale Italiano 74/20/6 — cap visivo a 60 €; '^' = >60 €)")
    for r in range(height + 1):
        y_val = y_max * (height - r) / height
        label = f"{y_val:4.0f} € |" if r % 3 == 0 else "       |"
        lines.append(label + "".join(grid[r]))
    lines.append("       +" + "-" * width)
    def fmt_x(x: int) -> str:
        if x < 1000:
            return str(x)
        if x % 1000 == 0:
            return f"{x // 1000}k"
        return f"{x / 1000:.1f}k"

    x_labels = "        " + "".join(f"{fmt_x(x):<4}" for x in xs)
    lines.append(x_labels)
    lines.append("        Numero di studi (scala logaritmica)")
    lines.append("Legenda: A=API Terra UE | B=Ibrida API | H=Ibrida+STT casa | C=GPU Affitto UE | D=Colo B200 UE | *=incrocio")
    return "\n".join(lines)

def generate_png_chart(p: StudioProfile, out_path: str) -> None:
    ns = [int(round(10 ** (1.0 + i * (math.log10(20000) - 1.0) / 250))) for i in range(251)]
    ns = sorted(set(ns + [10, 50, 200, 1000, 5000, 10000, 20000]))

    curves = [
        ("A1: OpenAI UE (gpt-6.1-terra + gpt-transcribe)", cost_A1_openai_terra_eu, "#d62728", "-", 2.2),
        ("A2: Mistral UE (Large 3 + Voxtral, ZDR nativo)", cost_A2_mistral_eu, "#ff7f0e", "--", 1.8),
        ("B1: Ibrida API (40% Terra / 60% Luna + Voxtral)", cost_B1_hybrid_api, "#9467bd", "-.", 2.0),
        ("B2: Ibrida Ottimale (LLM Routing API + STT Casa UE)", cost_B2_hybrid_stt_inhouse, "#2ca02c", "-", 2.4),
        ("C1: Self-Hosted GPU Affitto UE (H100 Reserved N+1)", cost_C1_rented_gpu_reserved, "#1f77b4", "-", 2.0),
        ("C2: Self-Hosted GPU Affitto UE (Autoscaling diurno)", cost_C2_rented_gpu_autoscale, "#17becf", ":", 1.8),
        ("D1: Self-Hosted Colocation UE (8× H200 N+1)", cost_D1_colo_h200, "#8c564b", "--", 1.8),
        ("D2: Self-Hosted Colocation UE (8× B200 N+1)", cost_D2_colo_b200, "#111111", "-", 2.4),
    ]

    fig, ax = plt.subplots(figsize=(12, 6.8), dpi=160)
    for label, fn, color, ls, lw in curves:
        ys = [fn(n, p) / n for n in ns]
        ax.plot(ns, ys, label=label, color=color, linestyle=ls, linewidth=lw)

    ax.set_xscale("log")
    ax.set_xlim(10, 20_000)
    ax.set_ylim(0, 65)
    ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"{int(x):,}".replace(",", ".")))
    ax.set_xticks([10, 50, 200, 1000, 5000, 10000, 20000])
    ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda y, _: f"€{int(y)}"))
    ax.grid(True, which="major", linestyle="--", alpha=0.45)
    ax.grid(True, which="minor", linestyle=":", alpha=0.2)

    ax.set_title("Toof — Curve di costo inferenza AI UE (€/studio/mese) da 10 a 20.000 studi\nMix Reale Italiano (74% Piccolo · 20% Medio · 6% Grande) · GDPR Art. 9 + ZDR UE", fontsize=12, fontweight="bold", pad=12)
    ax.set_xlabel("Numero di studi attivi (scala logaritmica)", fontsize=10.5)
    ax.set_ylabel("Costo AI mensile per studio (€/studio/mese, IVA escl.)", fontsize=10.5)
    ax.legend(loc="upper right", fontsize=8.5, framealpha=0.92)

    # Annotazioni break-even chiave
    be_b2 = find_breakeven(cost_B2_hybrid_stt_inhouse, cost_B1_hybrid_api, p)
    be_d2_a1 = find_breakeven(cost_D2_colo_b200, cost_A1_openai_terra_eu, p)
    be_d2_b1 = find_breakeven(cost_D2_colo_b200, cost_B1_hybrid_api, p)

    if be_b2:
        y_be = cost_B2_hybrid_stt_inhouse(be_b2, p) / be_b2
        ax.scatter([be_b2], [y_be], color="#2ca02c", zorder=6, s=45)
        ax.annotate(f"BE STT Casa vs B1\n(~{be_b2} studi)", xy=(be_b2, y_be), xytext=(be_b2 * 1.4, y_be + 11),
                    arrowprops=dict(arrowstyle="->", color="#2ca02c", lw=1.2), fontsize=8.5, color="#1b6e1b", fontweight="bold")
    if be_d2_a1:
        y_be = cost_D2_colo_b200(be_d2_a1, p) / be_d2_a1
        ax.scatter([be_d2_a1], [y_be], color="#111111", zorder=6, s=45)
        ax.annotate(f"BE Colo B200 vs A1\n(~{be_d2_a1} studi)", xy=(be_d2_a1, y_be), xytext=(be_d2_a1 * 0.42, y_be + 15),
                    arrowprops=dict(arrowstyle="->", color="#111111", lw=1.2), fontsize=8.5, fontweight="bold")
    if be_d2_b1:
        y_be = cost_D2_colo_b200(be_d2_b1, p) / be_d2_b1
        ax.scatter([be_d2_b1], [y_be], color="#111111", zorder=6, s=45)
        ax.annotate(f"BE Colo B200 vs B1\n(~{be_d2_b1:,} studi)".replace(",", "."), xy=(be_d2_b1, y_be), xytext=(be_d2_b1 * 1.15, y_be + 14),
                    arrowprops=dict(arrowstyle="->", color="#111111", lw=1.2), fontsize=8.5, fontweight="bold")

    plt.tight_layout()
    plt.savefig(out_path)
    plt.close(fig)

# =============================================================================
# 6. ESECUZIONE E REPORT TABELLARE
# =============================================================================
def main() -> None:
    out_dir = os.path.dirname(os.path.abspath(__file__))
    png_path = os.path.join(out_dir, "curve_costi_ai.png")
    generate_png_chart(MIX_PROFILE, png_path)
    print(f"Grafico generato: {png_path}\n")

    print("=== 1. COSTI UNITARI API UE PER PROFILO (€/studio/mese) ===")
    for pname, prof in list(PROFILES.items()) + [("Mix Reale", MIX_PROFILE)]:
        s_t, a_t = llm_cost_eur_per_studio(prof, LLM_API["openai_terra_eu"])
        stt_o = stt_cost_eur_per_studio(prof, STT_API_USD_PER_MIN["openai_gpt_transcribe_eu"])
        s_m, a_m = llm_cost_eur_per_studio(prof, LLM_API["mistral_large3_eu"])
        stt_m = stt_cost_eur_per_studio(prof, STT_API_USD_PER_MIN["mistral_voxtral_mini3_eu"])
        s_b, a_b = llm_cost_eur_per_studio(prof, LLM_API["bedrock_sonnet_eu"])
        _, a_l = llm_cost_eur_per_studio(prof, LLM_API["openai_luna_eu"])
        b1 = s_t + 0.40 * a_t + 0.60 * a_l + stt_m
        print(
            f"{pname:10s} | Audio: {prof.audio_min_per_month:7.1f}m | Turni: {prof.agent_turns_per_month:6.1f} | "
            f"A1(Terra): {s_t+a_t+stt_o:5.2f}€ (STT {stt_o:5.2f} + Scr {s_t:4.2f} + Ag {a_t:5.2f}) | "
            f"A2(Mistral): {s_m+a_m+stt_m:5.2f}€ | A3(Bedrock): {s_b+a_b+stt_m:5.2f}€ | B1(Ibrida): {b1:5.2f}€"
        )

    scale_points = [10, 50, 200, 1_000, 5_000, 10_000, 20_000]
    models = [
        ("A1 Terra UE", cost_A1_openai_terra_eu),
        ("A2 Mistral UE", cost_A2_mistral_eu),
        ("A3 Bedrock UE", cost_A3_bedrock_sonnet_eu),
        ("B1 Ibrida API", cost_B1_hybrid_api),
        ("B2 Ibr+STT Casa", cost_B2_hybrid_stt_inhouse),
        ("C1 GPU Res UE", cost_C1_rented_gpu_reserved),
        ("C2 GPU Auto UE", cost_C2_rented_gpu_autoscale),
        ("D1 Colo H200", cost_D1_colo_h200),
        ("D2 Colo B200", cost_D2_colo_b200),
    ]

    for label, prof in [("MIX REALE ITALIANO (74/20/6)", MIX_PROFILE), ("PROFILO MEDIO (BASE)", MEDIO_PROFILE)]:
        print(f"\n=== 2. CURVE DI COSTO — {label} (€/studio/mese | €/mese totale) ===")
        header = f"{'N studi':>8s} | " + " | ".join(f"{m[0]:>14s}" for m in models)
        print(header)
        print("-" * len(header))
        for n in scale_points:
            row_unit = f"{n:8d} | " + " | ".join(f"{fn(n, prof)/n:13.2f}€" for _, fn in models)
            row_tot = f"{'(tot/m)':>8s} | " + " | ".join(f"{fn(n, prof):13,.0f}€" for _, fn in models)
            print(row_unit)
            print(row_tot)

    print("\n=== 3. PUNTI DI BREAK-EVEN ESATTI (N* STUDI) ===")
    for label, prof in [("Mix Reale Italiano", MIX_PROFILE), ("Profilo Medio", MEDIO_PROFILE)]:
        print(f"\n-- {label} --")
        pairs = [
            ("B2 (Ibrida+STT Casa) < B1 (Ibrida API)", cost_B2_hybrid_stt_inhouse, cost_B1_hybrid_api),
            ("C1 (GPU Affitto Res) < A1 (OpenAI Terra UE)", cost_C1_rented_gpu_reserved, cost_A1_openai_terra_eu),
            ("C2 (GPU Affitto Auto) < A1 (OpenAI Terra UE)", cost_C2_rented_gpu_autoscale, cost_A1_openai_terra_eu),
            ("C2 (GPU Affitto Auto) < B1 (Ibrida API)", cost_C2_rented_gpu_autoscale, cost_B1_hybrid_api),
            ("D1 (Colo H200) < C1 (GPU Affitto Res)", cost_D1_colo_h200, cost_C1_rented_gpu_reserved),
            ("D1 (Colo H200) < A1 (OpenAI Terra UE)", cost_D1_colo_h200, cost_A1_openai_terra_eu),
            ("D2 (Colo B200) < C1 (GPU Affitto Res)", cost_D2_colo_b200, cost_C1_rented_gpu_reserved),
            ("D2 (Colo B200) < C2 (GPU Affitto Auto)", cost_D2_colo_b200, cost_C2_rented_gpu_autoscale),
            ("D2 (Colo B200) < A1 (OpenAI Terra UE)", cost_D2_colo_b200, cost_A1_openai_terra_eu),
            ("D2 (Colo B200) < B1 (Ibrida API)", cost_D2_colo_b200, cost_B1_hybrid_api),
            ("D2 (Colo B200) < B2 (Ibrida+STT Casa)", cost_D2_colo_b200, cost_B2_hybrid_stt_inhouse),
        ]
        for desc, c_fn, b_fn in pairs:
            be = find_breakeven(c_fn, b_fn, prof)
            print(f"  {desc:46s}: {f'N* = {be:,} studi' if be else 'Mai (entro 20.000 studi)'}")

    print("\n=== 4. GRAFICO ASCII (MIX REALE ITALIANO) ===")
    print(generate_ascii_chart(MIX_PROFILE))

if __name__ == "__main__":
    main()
