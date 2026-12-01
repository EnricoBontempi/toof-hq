#!/usr/bin/env python3
"""
Filone 07 — Modello dei costi (Toof). Output neutro: nessuna raccomandazione.

Script riproducibile, solo libreria standard (Python >= 3.9).
Esegue TUTTI i calcoli citati in REPORT.md / SINTESI.md e rigenera
MODELLO-COSTI.md (tabelle complete) nella stessa cartella.

    python3 research/07-costi-decisione/model_07.py

Convenzioni:
- Euro, IVA esclusa. Cambio 1 EUR = 1,11 USD (D-007).
- Ogni costante porta la fonte: [01]..[06] = SINTESI/REPORT dei filoni,
  [EXT-x] = fonte esterna in fonti.md, [P-x] = parametro di scenario di 07
  (NON e' un dato: e' una leva esplicita, sempre accompagnata da sensitivita').
- "lo, hi" = range minimo-massimo della fonte; "mid" = media aritmetica.
"""
from __future__ import annotations

import math
import os
from typing import Callable, Dict, List, Sequence, Tuple

HERE = os.path.dirname(os.path.abspath(__file__))
FX = 1.11                                   # D-007
GG_MESE = 220 / 12                          # 220 gg lavorativi/anno [ASSUNZIONI §2]
NS = [10, 50, 200, 1000, 5000, 10000, 20000]
MIX = {"Piccolo": 0.74, "Medio": 0.20, "Grande": 0.06}      # [04] §1.2
POLTRONE = {"Piccolo": 1.5, "Medio": 3.5, "Grande": 6.0}    # [ASSUNZIONI §0]
VISITE = {"Piccolo": 160, "Medio": 440, "Grande": 900}      # visite/mese [ASSUNZIONI §0]
FATTURE = {"Piccolo": 80, "Medio": 220, "Grande": 450}      # fatture/mese [ASSUNZIONI §0]
STT_MIN = {"Piccolo": 1152, "Medio": 4620, "Grande": 12960}  # min audio/mese [04] §1.2


def mid(a: float, b: float) -> float:
    return (a + b) / 2


def mix_avg(d: Dict[str, float]) -> float:
    return sum(MIX[k] * d[k] for k in MIX)


def interp(points: Sequence[Tuple[float, float]], x: float) -> float:
    """Interpolazione lineare a tratti; costante fuori dal dominio sinistro,
    estrapolazione lineare dell'ultimo tratto a destra (mai usata oltre 20.000)."""
    pts = sorted(points)
    if x <= pts[0][0]:
        return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    (x0, y0), (x1, y1) = pts[-2], pts[-1]
    return y1 + (y1 - y0) * (x - x1) / (x1 - x0)


# ---------------------------------------------------------------------------
# 1. COSTI RICORRENTI (COGS) — dati dei filoni a monte
# ---------------------------------------------------------------------------
# AI [04] SINTESI, tabella Mix Reale IT, €/mese totali.
AI_B1_STUDIO = 17.50                          # B1 Ibrida API (0-660 studi)
AI_A2_STUDIO = 16.29                          # A2 Mistral UE (variante bassa)
AI_A1_STUDIO = 27.84                          # A1 Terra UE pura (variante alta)
AI_B2_TOT = {1000: 16001, 5000: 68543, 10000: 134670, 20000: 262159}
AI_SWITCH_B2 = 660                            # N* B2<B1 Mix IT [04]
# B1 per profilo [04] REPORT §2.2
AI_B1_PROFILO = {"Piccolo": 9.21, "Medio": 30.25, "Grande": 77.23}
VOXTRAL_EUR_MIN = 0.00385 / FX                # STT Voxtral Mini 3 UE [04] §2.1

# Infrastruttura OVHcloud HDS [05a] SINTESI §3 (€/mese totali)
INFRA_OVH_MIX = {10: 643, 50: 838, 200: 1309, 1000: 3238, 5000: 10601, 10000: 18305, 20000: 35342}
INFRA_OVH_MEDIO = {10: 681, 50: 841, 200: 1334, 1000: 3597, 5000: 15626, 10000: 28509, 20000: 52903}
INFRA_OVH_CNPG = {5000: 5862, 10000: 10087, 20000: 18911}
INFRA_AWS_MIX = {10: 532, 50: 734, 200: 1355, 1000: 3586, 5000: 15986, 10000: 27993, 20000: 53673}
INFRA_PILOTA_NO_HDS = 393                     # pilota M1 senza Business Support HDS [05a]

# Connettori core Lean (AdE €0, WS STS diretto da 250) [05b] SINTESI §3
CONN_MIX = {10: 116, 50: 259, 200: 637, 1000: 601, 5000: 1882, 10000: 2989, 20000: 4161}
CONN_MEDIO = {10: 130, 50: 306, 200: 1032, 1000: 798, 5000: 2645, 10000: 3635, 20000: 6495}
CONN_PILOTA = 52                              # pilota M1 senza CASA [05b] nota 3

# SRE/DevOps FTE [05a] REPORT riga 523 (10k interpolato linearmente 5k-20k)
SRE_FTE = {10: 0.15, 50: 0.20, 200: 0.35, 1000: 0.75, 5000: 1.50, 20000: 2.50}
SRE_EUR_FTE_MESE = 6500                       # [05a] §6.3D

# Compliance ricorrente annua (lo, hi) — [02] REPORT §8.2 (DPO+pentest+legale privacy)
COMPL_02 = {10: (1000, 6000), 50: (8500, 16000), 200: (13500, 26000), 1000: (22000, 41000)}
# [03] REPORT §6.2 manutenzione normativa fiscale/commercialista
COMPL_03 = {10: (1000, 2500), 50: (1500, 3000), 200: (2000, 4000), 1000: (3000, 6000)}
# [01] RC Prodotto / Tech E&O (lo, hi) €/anno — fonte unica, valida fino a 200 studi
RC_01 = (1500, 5000)


def _extrap_power(series: Dict[int, Tuple[float, float]], n: float, which: int) -> float:
    """Oltre 1.000 studi nessuna fonte: [S-07] legge di potenza con l'elasticita'
    implicita nella fonte stessa tra 200 e 1.000 studi: X(N)=X(1000)*(N/1000)^e,
    e = ln(X1000/X200)/ln(5)."""
    x200, x1000 = series[200][which], series[1000][which]
    if n <= 1000:
        return interp([(k, v[which]) for k, v in series.items()], n)
    e = math.log(x1000 / x200) / math.log(5)
    return x1000 * (n / 1000) ** e


def compl_annua(n: float, which: int) -> Dict[str, float]:
    """which: 0=lo, 1=hi. Ritorna componenti annue."""
    c02 = _extrap_power(COMPL_02, n, which)
    c03 = _extrap_power(COMPL_03, n, which)
    if n <= 200:
        rc = RC_01[which]
    else:  # [S-07] stessa elasticita' di [02] applicata al premio RC oltre 200
        e = math.log(COMPL_02[1000][which] / COMPL_02[200][which]) / math.log(5)
        rc = RC_01[which] * (n / 200) ** e
    return {"02 DPO+pentest+legale privacy": c02, "03 manut. fiscale": c03, "01 RC Prodotto": rc}


def compl_mese(n: float, which: str = "mid") -> float:
    if which == "mid":
        return mid(sum(compl_annua(n, 0).values()), sum(compl_annua(n, 1).values())) / 12
    return sum(compl_annua(n, 0 if which == "lo" else 1).values()) / 12


def ai_tot(n: float, ai_mult: float = 1.0, variant: str = "base") -> float:
    if variant == "A2":
        return n * AI_A2_STUDIO * ai_mult
    if variant == "A1":
        return n * AI_A1_STUDIO * ai_mult
    if n < AI_SWITCH_B2:
        return n * AI_B1_STUDIO * ai_mult
    pts = [(AI_SWITCH_B2, AI_B1_STUDIO)] + [(k, v / k) for k, v in AI_B2_TOT.items()]
    return n * interp(pts, n) * ai_mult


def infra_tot(n: float, variant: str = "ovh") -> float:
    table = {"ovh": INFRA_OVH_MIX, "aws": INFRA_AWS_MIX}[variant]
    return interp(list(table.items()), n)


def conn_tot(n: float) -> float:
    return interp(list(CONN_MIX.items()), n)


def sre_fte(n: float) -> float:
    return interp(list(SRE_FTE.items()), n)


def cogs_diretti(n: float, ai_mult: float = 1.0, infra_variant: str = "ovh") -> Dict[str, float]:
    return {
        "AI": ai_tot(n, ai_mult),
        "Infra": infra_tot(n, infra_variant),
        "Connettori": conn_tot(n),
        "SRE": sre_fte(n) * SRE_EUR_FTE_MESE,
    }


# ---------------------------------------------------------------------------
# 2. COSTI PER PROFILO (Piccolo / Medio / Grande)
# ---------------------------------------------------------------------------
def _split_fixed_var(n: int, tot_mix: float, tot_medio: float, w: Dict[str, float]) -> Tuple[float, float]:
    """[S-07] Totale(N, profilo) = F(N) + v(N)*w_profilo*N, con w = driver di carico.
    Due equazioni (Mix e Medio della fonte) -> F e v. Ritorna (F, v)."""
    w_mix, w_med = mix_avg(w), w["Medio"]
    v = (tot_medio - tot_mix) / (n * (w_med - w_mix))
    f = tot_mix - v * n * w_mix
    return f, v


def ai_profilo(n: int, prof: str) -> float:
    if n < AI_SWITCH_B2:
        return AI_B1_PROFILO[prof]
    # B2: LLM routing per profilo = B1 - STT Voxtral; STT self-hosted al costo/min implicito di [04]
    llm = AI_B1_PROFILO[prof] - STT_MIN[prof] * VOXTRAL_EUR_MIN
    llm_mix = mix_avg({p: AI_B1_PROFILO[p] - STT_MIN[p] * VOXTRAL_EUR_MIN for p in MIX})
    stt_min_mix = mix_avg(STT_MIN)
    eur_min = (ai_tot(n) / n - llm_mix) / stt_min_mix
    return llm + STT_MIN[prof] * eur_min


def costo_profilo(n: int, prof: str, ai_mult: float = 1.0) -> Dict[str, float]:
    fi, vi = _split_fixed_var(n, INFRA_OVH_MIX[n], INFRA_OVH_MEDIO[n], VISITE)
    fc, vc = _split_fixed_var(n, CONN_MIX[n], CONN_MEDIO[n], FATTURE)
    return {
        "AI": ai_profilo(n, prof) * ai_mult,
        "Infra": fi / n + vi * VISITE[prof],
        "Connettori": fc / n + vc * FATTURE[prof],
        "SRE+Compliance (quota fissa)": (sre_fte(n) * SRE_EUR_FTE_MESE + compl_mese(n)) / n,
    }


# ---------------------------------------------------------------------------
# 3. COSTI UNA TANTUM — consolidamento e de-duplicazione
# ---------------------------------------------------------------------------
# Bundle legali/fiscali come prezzati dalle fonti (lo, hi, tipo, n. deliverable)
# V = validazione/parere professionale (non comprimibile), D = redazione documentale
BUNDLES = [
    ("01-A Parere MDR/AI Act + Intended Purpose + prompt/UI + Art.50 + Non-MDSW", 4000, 10000, "V", 5, "[01] REPORT §6"),
    ("01-B ToS SaaS B2B + clausole L.24/D.Lgs.211 + informativa IA paziente", 3000, 7000, "D", 3, "[01] REPORT §6"),
    ("02-A Validazione privacy + giuslavorista (Art.4 L.300, Art.11 L.132, base giur. Scribe, TIA)", 3000, 7000, "V", 4, "[02] REPORT §8.1"),
    ("02-B Kit privacy: DPA, DPIA-template, Reg. Art.30, TOMs, informative paz./lav., clausole Data Act", 3500, 8000, "D", 6, "[02] REPORT §8.1"),
    ("03-A Validazione commercialista (B2C/B2B, bollo, deleghe STS, export)", 2000, 5000, "V", 4, "[03] REPORT §6.1"),
    ("03-B Validazione medico-legale (cartella, consenso FEA, FSE 2.0)", 2000, 4500, "V", 3, "[03] REPORT §6.1"),
    ("03-C Setup intermediario SDI+STS+Cons.", 0, 1500, "D", 1, "[03] REPORT §6.1"),
]
# De-duplicazioni esplicite
DEDUP_03C = (0, 1500)          # sostituito da [05b]: setup A-Cube/Openapi = €0
DEDUP_INFORMATIVA = (3500 / 6, 8000 / 6)   # quota 1/6 di 02-B (informativa paziente), coperta da 01-B
PENTEST = (4000, 9000)         # [02] = [06]: contato UNA volta, pre-M2
LEAN_REVIEW_K = 0.5            # [P-1] costo di sola revisione/firma su bozza AI = 50% della redazione
LEAN_TOOLING = (100 / FX, 200 / FX)   # [EXT-6] Claude Max $100 / Ultra $200 al mese
TEAM_TOOLING = 3 * 100 / FX           # [EXT-6] 3 posti Team Premium $100/mese (annuale)
MIGR_INIZ = (228, 342)          # €/studio fase iniziale (<=50 studi) [05c] (interno, esterno)
MIGR_MATURA = (110, 165)        # €/studio fase matura [05c]
# Tariffe dipendente equivalente €/gg [06] §7.2 (lo, hi)
R_FS = (310, 400)
R_DEVOPS = (355, 420)
R_DATAOPS = (280, 360)
# Calendario [06]: Team M1 4-5 mesi, M2 +2-2,5 mesi; founder solo ~1,2 FTE AI-assisted
TEAM_M1_MESI = (4, 5)
TEAM_M2_MESI = (2, 2.5)
EFFORT_M1_AI = (145.5, 197)
EFFORT_M2_AI = (57, 79.5)
FOUNDER_FTE = 1.2               # [06] REPORT riga 185


def legal_team() -> Tuple[float, float]:
    lo = sum(b[1] for b in BUNDLES) - DEDUP_03C[0] - DEDUP_INFORMATIVA[0]
    hi = sum(b[2] for b in BUNDLES) - DEDUP_03C[1] - DEDUP_INFORMATIVA[1]
    return lo, hi


def legal_lean() -> Tuple[float, float]:
    """V: range [min, mid] della fonte (stesso lavoro professionale, scelta del preventivo piu' basso).
    D: LEAN_REVIEW_K x [min, mid] (bozza generata da AI, professionista rivede e firma)."""
    lo = hi = 0.0
    for name, a, b, t, _, _ in BUNDLES:
        if name.startswith("03-C"):
            continue  # de-duplicato: €0 da [05b]
        k = 1.0 if t == "V" else LEAN_REVIEW_K
        lo += k * a
        hi += k * mid(a, b)
    lo -= LEAN_REVIEW_K * DEDUP_INFORMATIVA[0]
    hi -= LEAN_REVIEW_K * mid(3500, 8000) / 6
    return lo, hi


def migrazione(n_da: int, n_a: int, which: int = 0) -> float:
    """Costo di migrazione per i nuovi studi da n_da (escluso) a n_a (incluso):
    primi 50 studi a tariffa iniziale, oltre a tariffa matura [05c]."""
    tot = 0.0
    for i in range(n_da + 1, n_a + 1):
        tot += MIGR_INIZ[which] if i <= 50 else MIGR_MATURA[which]
    return tot


def team_mese(fte_fs: float, fte_devops: float, fte_dataops: float, which: int) -> float:
    return (fte_fs * R_FS[which] + fte_devops * R_DEVOPS[which] + fte_dataops * R_DATAOPS[which]) * GG_MESE


def una_tantum() -> Dict[str, Dict[str, Tuple[float, float]]]:
    lt, ll = legal_team(), legal_lean()
    # Team: M1 = 2 FS (founder+Sr) + 0,5 DevOps; M2 = 2 FS + 0,75 DevOps/SRE (+0,25 SRE [06])
    team_m1 = (team_mese(2, 0.5, 0, 0) * TEAM_M1_MESI[0], team_mese(2, 0.5, 0, 1) * TEAM_M1_MESI[1])
    team_m2 = (team_mese(2, 0.75, 0, 0) * TEAM_M2_MESI[0], team_mese(2, 0.75, 0, 1) * TEAM_M2_MESI[1])
    lean_m1_mesi = (EFFORT_M1_AI[0] / (FOUNDER_FTE * GG_MESE), EFFORT_M1_AI[1] / (FOUNDER_FTE * GG_MESE))
    lean_m2_mesi = (EFFORT_M2_AI[0] / (FOUNDER_FTE * GG_MESE), EFFORT_M2_AI[1] / (FOUNDER_FTE * GG_MESE))
    out = {
        "Lean": {
            "M1: Sviluppo (founder + agenti AI, cassa)": (0.0, 0.0),
            "M1: Strumenti AI di sviluppo (Max→Ultra) x mesi M1": (LEAN_TOOLING[0] * lean_m1_mesi[0], LEAN_TOOLING[1] * lean_m1_mesi[1]),
            "M1: Legale/privacy/fiscale ⚖️ (de-duplicato, bozze AI + revisione)": ll,
            "M1: RC Prodotto / Tech E&O (1° premio annuo)": RC_01,
            "M1: Migrazione 10 studi pilota (founder, 57 h)": (0.0, 0.0),
            "M2: Strumenti AI di sviluppo x mesi M2": (LEAN_TOOLING[0] * lean_m2_mesi[0], LEAN_TOOLING[1] * lean_m2_mesi[1]),
            "M2: Penetration Test terzo (incomprimibile)": PENTEST,
            "M2: Migrazione studi 11→50 (Data Ops interno/esterno)": (migrazione(10, 50, 0), migrazione(10, 50, 1)),
            "M2: Migrazione studi 51→200 (fase matura)": (migrazione(50, 200, 0), migrazione(50, 200, 1)),
        },
        "Team": {
            "M1: Sviluppo 2,5 FTE (2 FS + 0,5 DevOps) x 4–5 mesi": team_m1,
            "M1: Strumenti AI (3 posti Team Premium) x mesi M1": (TEAM_TOOLING * TEAM_M1_MESI[0], TEAM_TOOLING * TEAM_M1_MESI[1]),
            "M1: Legale/privacy/fiscale ⚖️ (de-duplicato, redazione completa)": lt,
            "M1: RC Prodotto / Tech E&O (1° premio annuo)": RC_01,
            "M1: Migrazione 10 studi pilota": (migrazione(0, 10, 0), migrazione(0, 10, 1)),
            "M2: Sviluppo 2,75 FTE (2 FS + 0,75 DevOps/SRE) x 2–2,5 mesi": team_m2,
            "M2: Strumenti AI x mesi M2": (TEAM_TOOLING * TEAM_M2_MESI[0], TEAM_TOOLING * TEAM_M2_MESI[1]),
            "M2: Penetration Test terzo (incomprimibile)": PENTEST,
            "M2: Migrazione studi 11→50": (migrazione(10, 50, 0), migrazione(10, 50, 1)),
            "M2: Migrazione studi 51→200 (fase matura)": (migrazione(50, 200, 0), migrazione(50, 200, 1)),
        },
    }
    out["_meta"] = {
        "lean_m1_mesi": lean_m1_mesi, "lean_m2_mesi": lean_m2_mesi,
        "legal_team": lt, "legal_lean": ll,
    }
    return out


# ---------------------------------------------------------------------------
# 4. P&L A REGIME (steady state) e break-even
# ---------------------------------------------------------------------------
ARPA_BASE = 100.0              # €/studio/mese = 1.200 €/anno [ASSUNZIONI §12]
CHURN_BASE = 0.01              # [P-2] churn mensile di scenario (sensitivita' 2%, 3%)


def team_fte_scala(n: float) -> Dict[str, float]:
    """FTE fissi di prodotto (incl. founder) per la modalita' Team/Scala:
    <=200: 2,0 FTE FS [06]; 1.000: 3,0 [06 M3: 2-3 product eng + founder, valore basso];
    >=5.000: 4,0 [S-07, fuori fonte: tenuto fermo]. DevOps di piattaforma = max(0, 0,5 - SRE)."""
    fs = interp([(200, 2.0), (1000, 3.0), (5000, 4.0)], n)
    return {"FS": fs, "DevOps extra": max(0.0, 0.5 - sre_fte(n))}


def pl_regime(n: float, arpa: float = ARPA_BASE, mode: str = "Team", ai_mult: float = 1.0,
              churn: float = CHURN_BASE, which_rate: int = -1, infra_variant: str = "ovh") -> Dict[str, float]:
    c = cogs_diretti(n, ai_mult, infra_variant)
    rev = n * arpa
    if mode == "Lean":
        c["SRE"] = 0.0
    cogs = sum(c.values())
    compl = compl_mese(n)
    if mode == "Lean":
        team = mid(*LEAN_TOOLING)
    else:
        f = team_fte_scala(n)
        if which_rate == -1:
            team = mid(team_mese(f["FS"], f["DevOps extra"], 0, 0), team_mese(f["FS"], f["DevOps extra"], 0, 1)) + TEAM_TOOLING
        else:
            team = team_mese(f["FS"], f["DevOps extra"], 0, which_rate) + TEAM_TOOLING
    migr_rimpiazzo = n * churn * mid(*MIGR_MATURA) if n > 50 else n * churn * mid(*MIGR_INIZ)
    ebitda = rev - cogs - compl - team - migr_rimpiazzo
    return {"Ricavi": rev, **c, "COGS diretti": cogs, "Margine lordo": rev - cogs,
            "GM%": (rev - cogs) / rev if rev else float("nan"), "Compliance": compl,
            "Team fisso": team, "Migrazioni rimpiazzo churn": migr_rimpiazzo, "EBITDA": ebitda}


def break_even(arpa: float = ARPA_BASE, mode: str = "Team", ai_mult: float = 1.0,
               churn: float = CHURN_BASE, founder_pagato: bool = False) -> int:
    for n in range(1, 20001):
        p = pl_regime(n, arpa, mode, ai_mult, churn)
        e = p["EBITDA"]
        if founder_pagato and mode == "Lean":
            e -= mid(*R_FS) * GG_MESE
        if e >= 0:
            return n
    return -1


# ---------------------------------------------------------------------------
# 5. CAC PAYBACK
# ---------------------------------------------------------------------------
def costo_marginale(n: float, ai_mult: float = 1.0) -> float:
    """Costo variabile di uno studio in piu' a scala N: derivata numerica simmetrica
    (h=1) dei COGS diretti (AI + Infra + Connettori + SRE). Compliance esclusa (fissa)."""
    f = lambda x: sum(cogs_diretti(x, ai_mult).values())
    return (f(n + 1) - f(max(n - 1, 1))) / ((n + 1) - max(n - 1, 1))


def contrib_studio(n: float, arpa: float) -> float:
    """Margine di contribuzione unitario = ARPA - costo marginale."""
    return arpa - costo_marginale(n)


def payback_mesi(cac: float, n: float, arpa: float, promo_y1: float = 0.0) -> float:
    """Mesi per recuperare il CAC con il margine di contribuzione unitario (ARPA - costo
    marginale). promo_y1 = sconto % nei primi 12 mesi."""
    c_full = contrib_studio(n, arpa)
    c_y1 = contrib_studio(n, arpa) - arpa * promo_y1
    cum, m = 0.0, 0
    while cum < cac and m < 600:
        m += 1
        cum += c_y1 if m <= 12 else c_full
    return m - (cum - cac) / (c_y1 if m <= 12 else c_full)


# ---------------------------------------------------------------------------
# 6. SIMULAZIONE DI CASSA MENSILE (Strade A, B-subito, B-post-M1)
# ---------------------------------------------------------------------------
def simula(strada: str, mesi: int = 36, arpa: float = ARPA_BASE, ramp_post_m2: float = None,
           churn: float = CHURN_BASE, ai_mult: float = 1.0, effort_mult: float = 1.0,
           cac_comm: float = 0.0, promo_y1: float = 0.0, extra_una_tantum: float = 0.0,
           extra_ricorrente_anno: float = 0.0, target_n: int = None) -> Dict[str, object]:
    """strada (modalita' operativa, nessuna ipotesi su chi finanzia):
    'A' = S1 sviluppo Lean (founder + agenti AI) · 'B0' = S2 sviluppo Team da M0 ·
    'B1' = S3 Lean fino a M1, Team da M1+1.
    Ritorna serie mensili e KPI. Mese 1 = gennaio 2027."""
    lean_m1 = math.ceil(mid(*una_tantum()["_meta"]["lean_m1_mesi"]) * effort_mult)
    lean_m2 = lean_m1 + math.ceil(mid(*una_tantum()["_meta"]["lean_m2_mesi"]) * effort_mult)
    team_m1 = math.ceil(mid(*TEAM_M1_MESI) * effort_mult)
    team_m2 = team_m1 + math.ceil(mid(*TEAM_M2_MESI) * effort_mult)
    if strada == "A":
        m1, m2 = lean_m1, lean_m2
        ramp = 10 if ramp_post_m2 is None else ramp_post_m2       # [P-3]
    elif strada == "B0":
        m1, m2 = team_m1, team_m2
        ramp = 40 if ramp_post_m2 is None else ramp_post_m2       # [P-3]
    else:  # B1 (S3): lean fino a M1, Team da M1+1; M2 in 3 mesi di Team
        m1 = lean_m1
        m2 = m1 + math.ceil(mid(*TEAM_M2_MESI) * effort_mult)
        ramp = 40 if ramp_post_m2 is None else ramp_post_m2
    team_mode = lambda m: (strada == "B0") or (strada == "B1" and m > m1)
    legal = mid(*legal_team()) if strada == "B0" else mid(*legal_lean())
    n = 0.0
    cassa = 0.0
    serie = []
    raggiunto = None
    for m in range(1, mesi + 1):
        costi = 0.0
        nuovi = 0.0
        # studi
        if m == m1 + 1:
            nuovi = 10
        elif m > m2:
            nuovi = ramp
        persi = n * churn if m > m2 else 0.0
        n_prev = n
        n = n + nuovi - persi
        # ricavi (promo: sconto sul 1° anno dei nuovi -> approssimato sui ricavi dei primi 12 mesi di coorte)
        ricavi = n * arpa
        if promo_y1:
            # quota studi con anzianita' < 12 mesi: somma dei nuovi degli ultimi 12 mesi
            recenti = sum(s["nuovi"] for s in serie[-11:]) + nuovi
            ricavi -= min(recenti, n) * arpa * promo_y1
        # una tantum
        if m in (1, 2):
            costi += legal / 2 + extra_una_tantum / 2
        if m == 1 or (m - 1) % 12 == 0:
            costi += mid(*RC_01)
        if m == m2 - 1 or (m2 == 1 and m == 1):
            costi += mid(*PENTEST)
        # strumenti / team
        if team_mode(m):
            if m <= m1:
                costi += mid(team_mese(2, 0.5, 0, 0), team_mese(2, 0.5, 0, 1))
            elif m <= m2:
                costi += mid(team_mese(2, 0.75, 0, 0), team_mese(2, 0.75, 0, 1))
            else:
                f = team_fte_scala(n)
                costi += mid(team_mese(f["FS"], f["DevOps extra"], 0, 0), team_mese(f["FS"], f["DevOps extra"], 0, 1))
                costi += sre_fte(n) * SRE_EUR_FTE_MESE
            costi += TEAM_TOOLING
        else:
            costi += mid(*LEAN_TOOLING)
            if n > 200:  # oltre 200 studi il founder non copre piu' l'SRE [05a]
                costi += sre_fte(n) * SRE_EUR_FTE_MESE
        # infrastruttura / AI / connettori
        if m >= m1:  # staging + pilota dal mese di chiusura M1
            if m <= m2:
                costi += INFRA_PILOTA_NO_HDS + CONN_PILOTA
            else:
                costi += infra_tot(n) + conn_tot(n)
        costi += ai_tot(n, ai_mult)
        # compliance ricorrente: 03 dal pilota, 02 (DPO/pentest/legale) da M2
        if m > m1:
            c03 = mid(*(compl_annua(max(n, 10), i)["03 manut. fiscale"] for i in (0, 1))) / 12
            costi += c03
        if m > m2:
            c02 = mid(*(compl_annua(max(n, 10), i)["02 DPO+pentest+legale privacy"] for i in (0, 1))) / 12
            costi += c02
        costi += extra_ricorrente_anno / 12 if m > m1 else 0.0
        # migrazioni (variabili) + CAC commerciale
        pilot_free = (strada in ("A", "B1")) and m == m1 + 1
        if nuovi and not pilot_free:
            n_int_prev = int(round(n_prev))
            costi += migrazione(n_int_prev, n_int_prev + int(round(nuovi)), 0) * 0.5 + \
                     migrazione(n_int_prev, n_int_prev + int(round(nuovi)), 1) * 0.5
        if nuovi and m > m2:
            costi += cac_comm * nuovi
        flusso = ricavi - costi
        cassa += flusso
        serie.append({"mese": m, "studi": n, "nuovi": nuovi, "ricavi": ricavi, "costi": costi,
                      "flusso": flusso, "cassa": cassa})
        if target_n and raggiunto is None and n >= target_n:
            raggiunto = m
    picco18 = min(s["cassa"] for s in serie[:18])
    picco = min(s["cassa"] for s in serie)
    be_mese = next((s["mese"] for s in serie if s["mese"] > m2 and s["flusso"] >= 0), None)
    return {"serie": serie, "m1": m1, "m2": m2, "picco18": picco18, "picco": picco,
            "be_mese": be_mese, "n18": serie[17]["studi"], "raggiunto": raggiunto, "ramp": ramp}


# ---------------------------------------------------------------------------
# 7. FORMATTAZIONE E REPORT
# ---------------------------------------------------------------------------
def e(x: float, dec: int = 2) -> str:
    s = f"{x:,.{dec}f}"
    return s.replace(",", "X").replace(".", ",").replace("X", ".")


def eur(x: float, dec: int = 2) -> str:
    return f"{e(x, dec)} €"


def pct(x: float) -> str:
    return f"{e(100 * x, 1)}%"


def table(header: List[str], rows: List[List[str]], align: str = None) -> str:
    al = align or ("---|" + "---:|" * (len(header) - 1))
    out = "| " + " | ".join(header) + " |\n|" + al + "\n"
    for r in rows:
        out += "| " + " | ".join(r) + " |\n"
    return out



# ---------------------------------------------------------------------------
# 7-bis. TABELLE NEUTRE (solo presentazione: riusano le funzioni sopra)
# ---------------------------------------------------------------------------
MODI = {"A": "S1 — Sviluppo Lean (founder + agenti AI)", "B0": "S2 — Sviluppo Team da M0",
        "B1": "S3 — Lean fino a M1, Team da M1+1"}
PREZZO_POLTRONA = 46.08                                    # €/poltrona/mese (100 / 2,17 arrotondato)
ARPA_POLTRONA = PREZZO_POLTRONA * mix_avg(POLTRONE)        # ricavo medio Mix con prezzo per poltrona
STS_WS_MAINT = (250, 400)                                  # €/mese manutenzione WS SOAP STS [05b]
CASA_AL1 = (610, 770)                                      # €/anno [05b]
CASA_AL2 = 4500                                            # €/anno a >= 5.000 studi [05b]
ISO27001 = ((12000, 25000), (3000, 6000))                  # opzionale [02]
MDR_IIA = ((47000, 125000), (23000, 55000))                # condizionale [01]
EFFORT_M3_AI = (57.5, 83.5)                                # gg-p [06]
EFFORT_V2_AI = (33, 48)                                    # gg-p [06]
EFFORT_ADAPTER_ONPREM = (31, 46)                           # gg-p classici, on-demand [05c]


def rng(a: float, b: float, dec: int = 0) -> str:
    return f"{eur(a, dec)} – {eur(b, dec)}" if abs(a - b) > 1e-9 else eur(a, dec)


def cronologia() -> List[List[str]]:
    """Mappa Cosa · Quanto · Quando. Ogni importo e' calcolato dalle costanti di fonte."""
    ut = una_tantum()
    meta = ut.pop("_meta")
    lt, ll = meta["legal_team"], meta["legal_lean"]
    eff = lambda g: (g[0] * R_FS[0], g[1] * R_FS[1])
    m1 = (EFFORT_M1_AI[0] * R_FS[0], EFFORT_M1_AI[1] * R_FS[1])
    m2 = (EFFORT_M2_AI[0] * R_FS[0], EFFORT_M2_AI[1] * R_FS[1])
    R = []
    add = lambda q, cosa, tipo, quanto, fonte: R.append([q, cosa, tipo, quanto, fonte])
    # Pre-M1
    for name, a, b, t, _, src in BUNDLES:
        if name.startswith("03-C"):
            add("Pre-M1", name + " → **0 €** (de-dup: setup gratuito)", "una tantum", rng(0, 0), "[05b]")
            continue
        add("Pre-M1", name, "una tantum", rng(a, b), src)
    add("Pre-M1", "De-dup informativa paziente (quota 1/6 di 02-B)", "una tantum", f"−{eur(DEDUP_INFORMATIVA[0])} – −{eur(DEDUP_INFORMATIVA[1])}", "07 §1.2")
    add("Pre-M1", "**Totale legale/fiscale netto** (redazione professionale · bozza AI + revisione)", "una tantum",
        f"{rng(*lt, 2)} · {rng(*ll, 2)}", "07")
    add("Pre-M1", "RC Prodotto / Tech E&O (D.Lgs. 211/2026 applicabile dal 9/12/2026)", "annuo", rng(*RC_01) + "/anno", "[01]")
    add("Pre-M1", f"Sviluppo M1: {e(EFFORT_M1_AI[0],1)}–{e(EFFORT_M1_AI[1],0)} gg-p AI-assisted, valore a 310–400 €/gg (esborso di cassa: S1 0 €; S2 vedi §1.3)", "una tantum",
        rng(*m1), "[06]")
    add("Pre-M1", "Strumenti AI di sviluppo (1 posto Max/Ultra · 3 posti Team Premium)", "mensile",
        f"{rng(*LEAN_TOOLING, 2)} · {eur(TEAM_TOOLING)}/mese", "[EXT-6]")
    add("Pre-M1", "Setup connettori (OAuth Google Sensitive, MCPP, Meta Tech Provider, sandbox A-Cube/Openapi)", "una tantum", rng(0, 0), "[05b]")
    # M1
    add("M1 (10 studi)", "Infrastruttura OVH HDS pilota (senza · con Business Support HDS)", "mensile",
        f"{eur(INFRA_PILOTA_NO_HDS,0)} · {eur(INFRA_OVH_MIX[10],0)}/mese", "[05a]")
    add("M1 (10 studi)", "AI B1 (17,50 €/studio)", "mensile", eur(ai_tot(10), 0) + "/mese", "[04]")
    add("M1 (10 studi)", "Connettori pilota (senza · con CASA)", "mensile", f"{eur(CONN_PILOTA,0)} · {eur(CONN_MIX[10],0)}/mese", "[05b]")
    add("M1 (10 studi)", "Manutenzione normativa fiscale / commercialista", "annuo", rng(*COMPL_03[10]) + "/anno", "[03]")
    add("M1 (10 studi)", "Legale privacy ricorrente (DPO volontario facoltativo)", "annuo", rng(*COMPL_02[10]) + "/anno", "[02]")
    add("M1 (10 studi)", "Migrazione chiavi in mano 10 studi (228–342 €/studio)", "per studio", rng(migrazione(0, 10, 0), migrazione(0, 10, 1)), "[05c]")
    add("M1 (10 studi)", "SRE 0,15 FTE", "mensile", eur(SRE_FTE[10] * SRE_EUR_FTE_MESE, 0) + "/mese", "[05a]")
    # M2
    add("M2 (50–200 studi)", "Penetration Test terzo + remediation (P-20)", "una tantum", rng(*PENTEST), "[02]")
    add("M2 (50–200 studi)", f"Sviluppo M2: {e(EFFORT_M2_AI[0],0)}–{e(EFFORT_M2_AI[1],1)} gg-p AI-assisted (310–400 €/gg)", "una tantum", rng(*m2), "[06]")
    add("M2 (50–200 studi)", "DPO obbligatorio + pentest annuale + legale privacy (50 → 200 studi)", "annuo",
        f"{rng(*COMPL_02[50])} → {rng(*COMPL_02[200])}/anno", "[02]")
    add("M2 (50–200 studi)", "Google CASA AL1 (scope gmail.readonly)", "annuo", rng(*CASA_AL1) + "/anno", "[05b]")
    add("M2 (50–200 studi)", "Infrastruttura OVH HDS con Business Support (50 → 200)", "mensile",
        f"{eur(INFRA_OVH_MIX[50],0)} → {eur(INFRA_OVH_MIX[200],0)}/mese", "[05a]")
    add("M2 (50–200 studi)", "AI B1 (50 → 200)", "mensile", f"{eur(ai_tot(50),0)} → {eur(ai_tot(200),0)}/mese", "[04]")
    add("M2 (50–200 studi)", "Connettori core incl. CASA (50 → 200)", "mensile", f"{eur(CONN_MIX[50],0)} → {eur(CONN_MIX[200],0)}/mese", "[05b]")
    add("M2 (50–200 studi)", "SRE 0,20 → 0,35 FTE", "mensile",
        f"{eur(SRE_FTE[50]*SRE_EUR_FTE_MESE,0)} → {eur(SRE_FTE[200]*SRE_EUR_FTE_MESE,0)}/mese", "[05a]")
    add("M2 (50–200 studi)", "Manutenzione fiscale (50 → 200)", "annuo", f"{rng(*COMPL_03[50])} → {rng(*COMPL_03[200])}/anno", "[03]")
    add("M2 (50–200 studi)", "Migrazione nuovi studi 11→50 · 51→200", "per studio",
        f"{rng(migrazione(10,50,0), migrazione(10,50,1))} · {rng(migrazione(50,200,0), migrazione(50,200,1))}", "[05c]")
    # M3 trigger
    add("Trigger ≥ 250", "Switch StsPort su WS SOAP STS diretto (build in effort M3; manutenzione)", "mensile",
        rng(*STS_WS_MAINT) + "/mese (già nella curva connettori)", "[05b]")
    add("Trigger ≥ 200–250", "FEA OTP su Namirial / Aruba (pass-through allo studio)", "per firma", "0 € COGS (0,45–0,70 €/firma allo studio)", "[05b]")
    add("Trigger ~400", "Valkey HA + Read Replica", "mensile", "incluso nella curva infra (200 → 1.000: " +
        f"{eur(INFRA_OVH_MIX[200],0)} → {eur(INFRA_OVH_MIX[1000],0)}/mese)", "[05a]")
    add("Trigger 660", "STT self-hosted faster-whisper su GPU UE HDS (stack B2)", "mensile",
        f"AI {eur(ai_tot(660)/660)} → {eur(ai_tot(1000)/1000)}/studio (660 → 1.000)", "[04]")
    add("Trigger 1.500–2.000", "Cell-based sharding (celle DB aggiuntive)", "mensile",
        f"incluso nella curva infra ({eur(INFRA_OVH_MIX[1000],0)} a 1.000 → {eur(INFRA_OVH_MIX[5000],0)} a 5.000)", "[05a]")
    add("Trigger ≥ 5.000", "Google CASA AL2", "annuo", eur(CASA_AL2, 0) + "/anno (375 €/mese nei connettori)", "[05b]")
    add("Trigger ≥ 5.000", "Opzione CloudNativePG su OVH HDS (risparmio)", "mensile",
        f"−{eur(INFRA_OVH_MIX[5000]-INFRA_OVH_CNPG[5000],0)} (5.000) · −{eur(INFRA_OVH_MIX[20000]-INFRA_OVH_CNPG[20000],0)}/mese (20.000)", "[05a]")
    add("M3 (su trigger)", f"Sviluppo M3: {e(EFFORT_M3_AI[0],1)}–{e(EFFORT_M3_AI[1],1)} gg-p AI-assisted (310–400 €/gg)", "una tantum",
        rng(EFFORT_M3_AI[0]*R_FS[0], EFFORT_M3_AI[1]*R_FS[1]), "[06]")
    add("M3 (on-demand)", "4 adapter on-premise XDENT/OrisDent/Windent/UNO: 31–46 gg-p classici (310–400 €/gg)", "una tantum",
        rng(EFFORT_ADAPTER_ONPREM[0]*R_FS[0], EFFORT_ADAPTER_ONPREM[1]*R_FS[1]), "[05c]")
    add("Opzionale", "ISO/IEC 27001 (setup · mantenimento)", "una tantum + annuo",
        f"{rng(*ISO27001[0])} · {rng(*ISO27001[1])}/anno", "[02]")
    add("Opzionale v2", f"Moduli v2 (FSE 2.0, NRBE, FEQ, compensi, ciclo passivo, POS): {e(EFFORT_V2_AI[0],0)}–{e(EFFORT_V2_AI[1],0)} gg-p", "una tantum",
        rng(EFFORT_V2_AI[0]*R_FS[0], EFFORT_V2_AI[1]*R_FS[1]), "[06]")
    add("Condizionale", "Scenario MDR Classe IIa (solo se l'esito ⚖️ lo richiede): una tantum · annuo · 12–24 mesi", "una tantum + annuo",
        f"{rng(*MDR_IIA[0])} · {rng(*MDR_IIA[1])}/anno", "[01]")
    return R


def economia(n: int, arpa: float) -> Dict[str, float]:
    """Grandezze economiche a regime (riusa pl_regime). 'Spazio residuo' = EBITDA tecnico."""
    p = pl_regime(n, arpa)
    return {"Ricavi": p["Ricavi"], "ARR": p["Ricavi"] * 12, "AI": p["AI"], "Infra": p["Infra"], "Connettori": p["Connettori"],
            "SRE": p["SRE"], "Compliance": p["Compliance"], "Team": p["Team fisso"], "Migr": p["Migrazioni rimpiazzo churn"],
            "MargineLordo": p["Margine lordo"], "GM%": p["GM%"], "Spazio": p["EBITDA"]}


def griglia_cassa() -> List[Dict[str, object]]:
    out = []
    for k in ("A", "B0", "B1"):
        for ramp in (10, 20, 40):
            for cac in (0, 500, 1000):
                for promo in (0.0, 0.5):
                    r = simula(k, 48, ramp_post_m2=ramp, cac_comm=cac, promo_y1=promo, target_n=1000)
                    out.append({"modo": k, "ramp": ramp, "cac": cac, "promo": promo, "m1": r["m1"], "m2": r["m2"],
                                "p18": -r["picco18"], "p48": -r["picco"], "be": r["be_mese"], "n18": r["n18"],
                                "n48": r["serie"][47]["studi"], "k1000": r["raggiunto"]})
    return out


def build() -> str:
    md: List[str] = []
    A = md.append
    A("# 07 — MODELLO-COSTI (generato da `model_07.py`)\n")
    A("> File generato automaticamente: non modificare a mano. Euro IVA esclusa, cambio 1 € = 1,11 USD. "
      "Ogni numero è ricalcolabile con `python3 research/07-costi-decisione/model_07.py`.\n")

    # --- 1. una tantum
    ut = una_tantum()
    meta = ut.pop("_meta")
    A("## 1. Costi una tantum M0 → M1 → M2 (de-duplicati)\n")
    A("### 1.1 Bundle legali/fiscali delle fonti e de-duplicazione\n")
    rows = []
    for name, a, b, t, k, src in BUNDLES:
        rows.append([name, t, str(k), eur(a, 0), eur(b, 0), src])
    rows.append(["**Somma lorda (= `06` «17,5–43 k€ lordo»)**", "", "", eur(sum(b[1] for b in BUNDLES), 0), eur(sum(b[2] for b in BUNDLES), 0), "[06] §4.4"])
    rows.append(["− De-dup 1: setup intermediario 03-C → €0 ([05b]: A-Cube/Openapi setup €0)", "", "", "−" + eur(DEDUP_03C[0], 0), "−" + eur(DEDUP_03C[1], 0), "[05b] §1.3"])
    rows.append(["− De-dup 2: informativa paziente in 02-B già in 01-B (quota 1/6 di 02-B)", "", "", "−" + eur(DEDUP_INFORMATIVA[0]), "−" + eur(DEDUP_INFORMATIVA[1]), "regola §1.2"])
    lt, ll = meta["legal_team"], meta["legal_lean"]
    rows.append(["**Netto Team (redazione completa)**", "", "", f"**{eur(lt[0])}**", f"**{eur(lt[1])}**", ""])
    rows.append([f"**Netto Lean (V = min…mid; D = {e(LEAN_REVIEW_K,1)} × min…mid)**", "", "", f"**{eur(ll[0])}**", f"**{eur(ll[1])}**", "[P-1]"])
    A(table(["Bundle", "Tipo", "# deliv.", "Min", "Max", "Fonte"], rows, "---|:---:|---:|---:|---:|---|"))
    A("\nVoci contate **una sola volta** pur citate in più filoni: Pentest terzo (`02`=`06`), RC Prodotto (`01`=`06`), "
      "DPO (`02`=`06`, ricorrente), Google CASA AL1 (`05b`=`06`, ricorrente nei connettori), validazione STS (`03`=`06`).\n")
    A(f"\nDurata Lean (founder {e(FOUNDER_FTE,1)} FTE, effort AI-assisted `06`): M1 = {e(meta['lean_m1_mesi'][0],2)}–{e(meta['lean_m1_mesi'][1],2)} mesi; "
      f"M2 = +{e(meta['lean_m2_mesi'][0],2)}–{e(meta['lean_m2_mesi'][1],2)} mesi.\n")

    A("### 1.2 Fabbisogno una tantum per modalità\n")
    for mode in ("Lean", "Team"):
        rows = []
        tm1 = [0.0, 0.0]
        tm2 = [0.0, 0.0]
        for k, (a, b) in ut[mode].items():
            rows.append([k, eur(a), eur(b)])
            tgt = tm1 if k.startswith("M1") else tm2
            tgt[0] += a
            tgt[1] += b
        rows.append(["**Totale pre-M1 (10 studi)**", f"**{eur(tm1[0])}**", f"**{eur(tm1[1])}**"])
        m2_50 = [tm2[0] - ut[mode]["M2: Migrazione studi 51→200 (fase matura)"][0],
                 tm2[1] - ut[mode]["M2: Migrazione studi 51→200 (fase matura)"][1]]
        rows.append(["**Totale M1→M2 (fino a 50 studi)**", f"**{eur(m2_50[0])}**", f"**{eur(m2_50[1])}**"])
        rows.append(["**Totale M1→M2 (fino a 200 studi)**", f"**{eur(tm2[0])}**", f"**{eur(tm2[1])}**"])
        rows.append(["**Cumulato M0→M2 (50 studi)**", f"**{eur(tm1[0]+m2_50[0])}**", f"**{eur(tm1[1]+m2_50[1])}**"])
        rows.append(["**Cumulato M0→M2 (200 studi)**", f"**{eur(tm1[0]+tm2[0])}**", f"**{eur(tm1[1]+tm2[1])}**"])
        A(f"\n**Modalità {mode}**\n")
        A(table(["Voce", "Min", "Max"], rows))
    A("\n*Esclusi dal fabbisogno una tantum (sono ricorrenti, nel §2 e nella cassa §6): infrastruttura, AI, connettori, DPO, pentest annuale, CASA AL1.*\n")

    # --- 2. COGS consolidati
    A("## 2. Costi ricorrenti consolidati 10 → 20.000 studi (Mix Reale IT 74/20/6)\n")
    A("Formule: `AI(N)` = B1 17,50 €/studio per N < 660, poi B2 interpolato su [04]; `Infra(N)`, `Conn(N)` = interpolazione lineare delle tabelle [05a]/[05b]; "
      "`SRE(N)` = FTE [05a] × 6.500 €/mese; `Compliance(N)` = ([02] + [03] + RC [01]) / 12, media min–max, oltre 1.000 studi legge di potenza [S-07].\n")
    rows = []
    for n in NS:
        c = cogs_diretti(n)
        tot = sum(c.values())
        cm = compl_mese(n)
        rows.append([e(n, 0), eur(c["AI"]), eur(c["Infra"]), eur(c["Connettori"]), eur(c["SRE"]),
                     f"**{eur(tot)}**", eur(tot / n), eur(cm), f"**{eur((tot + cm) / n)}**"])
    A(table(["Studi", "AI", "Infra OVH HDS", "Connettori", "SRE", "**COGS diretti/mese**", "COGS €/studio",
             "Compliance/mese", "**Costo ricorrente €/studio**"], rows))
    A("\n**Delta di sensitività infrastruttura (AWS Milano vs OVHcloud HDS) e opzione CNPG [05a]:**\n")
    rows = []
    for n in NS:
        d = INFRA_AWS_MIX[n] - INFRA_OVH_MIX[n]
        cn = INFRA_OVH_CNPG.get(n)
        rows.append([e(n, 0), eur(INFRA_OVH_MIX[n], 0), eur(INFRA_AWS_MIX[n], 0), ("+" if d >= 0 else "") + eur(d, 0),
                     eur(d / n), eur(cn, 0) if cn else "—"])
    A(table(["Studi", "OVH HDS", "AWS Milano", "Δ AWS/mese", "Δ €/studio", "OVH + CNPG (≥5k)"], rows))
    A("\n**Compliance ricorrente annua per componente (min–max):**\n")
    rows = []
    for n in NS:
        lo, hi = compl_annua(n, 0), compl_annua(n, 1)
        rows.append([e(n, 0)] + [f"{eur(lo[k],0)}–{eur(hi[k],0)}" for k in lo] +
                    [f"{eur(sum(lo.values()),0)}–{eur(sum(hi.values()),0)}"] + (["fonte"] if n <= 1000 else ["[S-07] estrap."]))
    A(table(["Studi", "02 DPO+pentest+legale privacy", "03 manut. fiscale", "01 RC Prodotto", "Totale/anno", "Natura"], rows))
    A("\n**Migrazione chiavi in mano gratuita ([05c], costo variabile per nuovo studio):** "
      f"fase iniziale (≤50 studi) {eur(MIGR_INIZ[0],0)}–{eur(MIGR_INIZ[1],0)}; fase matura {eur(MIGR_MATURA[0],0)}–{eur(MIGR_MATURA[1],0)}. "
      f"Cumulato: 10 studi {eur(migrazione(0,10,0),0)}–{eur(migrazione(0,10,1),0)} · 50 {eur(migrazione(0,50,0),0)}–{eur(migrazione(0,50,1),0)} · "
      f"200 {eur(migrazione(0,200,0),0)}–{eur(migrazione(0,200,1),0)} · 1.000 {eur(migrazione(0,1000,0),0)}–{eur(migrazione(0,1000,1),0)}.\n")

    # --- 3. P&L
    A("## 3. Ricavi, Margine lordo, EBITDA tecnico a regime (ARPA 100 €/mese, modalità Team/Scala)\n")
    A("EBITDA tecnico = Ricavi − COGS diretti − Compliance − Team fisso di prodotto − migrazioni di rimpiazzo churn (1%/mese). "
      "**Non include** vendite, marketing, supporto clienti, G&A (fuori perimetro `PLAN.md` §0): l'ultima colonna è lo spazio per coprirli.\n")
    rows = []
    for n in NS:
        p = pl_regime(n)
        rows.append([e(n, 0), eur(p["Ricavi"], 0), eur(p["COGS diretti"], 0), eur(p["Margine lordo"], 0), f"**{pct(p['GM%'])}**",
                     eur(p["Compliance"], 0), eur(p["Team fisso"], 0), eur(p["Migrazioni rimpiazzo churn"], 0),
                     f"**{eur(p['EBITDA'], 0)}**", pct(p["EBITDA"] / p["Ricavi"]), eur(p["EBITDA"] / n)])
    A(table(["Studi", "Ricavi/mese", "COGS diretti", "Margine lordo", "**GM%**", "Compliance", "Team fisso",
             "Migr. rimpiazzo", "**EBITDA tecnico/mese**", "EBITDA %", "Spazio GTM+supporto €/studio"], rows))
    A("\n**Modalità Lean fino a M2 (founder non pagato, SRE svolto dal founder, strumenti AI 135,14 €/mese):**\n")
    rows = []
    for n in (10, 50, 200):
        p = pl_regime(n, mode="Lean")
        rows.append([e(n, 0), eur(p["Ricavi"], 0), eur(p["COGS diretti"], 0), pct(p["GM%"]), eur(p["Compliance"], 0),
                     eur(p["Team fisso"], 0), f"**{eur(p['EBITDA'], 0)}**"])
    A(table(["Studi", "Ricavi/mese", "COGS diretti (senza SRE)", "GM%", "Compliance", "Strumenti AI", "**EBITDA Lean/mese**"], rows))
    A("\n**Sensitività prezzo (GM% e EBITDA tecnico/mese):**\n")
    rows = []
    for n in NS:
        r = [e(n, 0)]
        for arpa in (1000 / 12, 100.0, 125.0):
            p = pl_regime(n, arpa)
            r.append(f"{pct(p['GM%'])} · {eur(p['EBITDA'], 0)}")
        rows.append(r)
    A(table(["Studi", "83,33 €/m (1.000 €/a)", "100 €/m (1.200 €/a)", "125 €/m (1.500 €/a)"], rows))

    # --- 4. per profilo
    A("## 4. Sensitività per profilo (Piccolo / Medio / Grande)\n")
    A("Costo variabile del profilo = AI del profilo ([04]) + quota variabile di Infra (driver: visite) e Connettori (driver: fatture), "
      "ricavata dalle due equazioni Mix/Medio di [05a]/[05b] [S-07]. Quota fissi = parte fissa di Infra e Connettori + SRE + Compliance, "
      "ripartita in parti uguali tra gli N studi. GM contribuzione = (prezzo − costo variabile)/prezzo; GM pieno = (prezzo − costo pieno)/prezzo.\n")
    for n in (200, 1000, 20000):
        fi, vi = _split_fixed_var(n, INFRA_OVH_MIX[n], INFRA_OVH_MEDIO[n], VISITE)
        fc, vc = _split_fixed_var(n, CONN_MIX[n], CONN_MEDIO[n], FATTURE)
        fissi = (fi + fc + sre_fte(n) * SRE_EUR_FTE_MESE + compl_mese(n)) / n
        rows = []
        for prof in ("Piccolo", "Medio", "Grande"):
            ai = ai_profilo(n, prof)
            var = ai + vi * VISITE[prof] + vc * FATTURE[prof]
            pieno = var + fissi
            pp = 100 / mix_avg(POLTRONE) * POLTRONE[prof]
            rows.append([prof, eur(ai), eur(vi * VISITE[prof] + vc * FATTURE[prof]), f"**{eur(var)}**", eur(fissi), f"**{eur(pieno)}**",
                         pct((100 - var) / 100), f"**{pct((100 - pieno) / 100)}**", eur(pieno / 0.3), eur(pp), pct((pp - pieno) / pp)])
        A(f"\n**N = {e(n,0)} studi**\n")
        A(table(["Profilo", "AI", "Infra+Conn. var.", "**Costo variabile**", "Quota fissi", "**Costo pieno**",
                 "GM contrib. a 100 € flat", "**GM pieno a 100 € flat**", "Prezzo min GM pieno 70%",
                 "Prezzo per poltrona (46,08 €)", "GM pieno per poltrona"], rows))
    neutro = 100 / mix_avg(POLTRONE)
    A(f"\nPrezzo per poltrona **neutro sui ricavi** rispetto a 100 € flat sul Mix: 100 / {e(mix_avg(POLTRONE),2)} poltrone medie = **{eur(neutro)}/poltrona/mese** "
      f"(Piccolo {eur(neutro*1.5)} · Medio {eur(neutro*3.5)} · Grande {eur(neutro*6)}).\n")

    # --- 5. Break-even
    A("## 5. Break-even operativo N* (EBITDA tecnico ≥ 0, a regime)\n")
    rows = []
    for arpa in (1000 / 12, 100.0, 125.0):
        rows.append([eur(arpa), e(break_even(arpa, "Lean"), 0), e(break_even(arpa, "Lean", founder_pagato=True), 0),
                     e(break_even(arpa, "Team"), 0)])
    A(table(["ARPA", "N* Lean (founder non pagato)", "N* Lean (founder pagato 355 €/gg)", "N* Team/Scala"], rows))

    # --- 6. CAC payback
    A("## 6. CAC payback (CAC tecnico = migrazione gratuita)\n")
    rows = []
    for (lab, n, cac) in (("Iniziale (N=50)", 50, mid(*MIGR_INIZ)), ("Iniziale max (N=50)", 50, MIGR_INIZ[1]),
                          ("Matura (N=1.000)", 1000, mid(*MIGR_MATURA)), ("Matura max (N=1.000)", 1000, MIGR_MATURA[1])):
        c = contrib_studio(n, 100)
        ref_cac = cac + 12 * 100 / 3
        rows.append([lab, eur(cac), eur(costo_marginale(n)), eur(c), e(payback_mesi(cac, n, 100), 2), e(payback_mesi(cac, n, 100, 0.5), 2),
                     eur(ref_cac), e(payback_mesi(ref_cac, n, 100), 2),
                     e(payback_mesi(cac + 1000, n, 100), 2)])
    A(table(["Caso", "CAC tecnico", "Costo marginale/mese", "Contribuzione/mese", "Payback (mesi)", "Promo −50% anno 1",
             "CAC con referral 3→1 anno gratis", "Payback referral", "Payback + CAC comm. 1.000 €"], rows))

    # --- 7. Cassa
    A("## 7. Simulazione di cassa (mese 1 = gennaio 2027; ritmi di default: S1 10, S2/S3 40 studi/mese post-M2)\n")
    res = {k: simula(k, 48, target_n=1000) for k in ("A", "B0", "B1")}
    rows = []
    lab = MODI
    for k, r in res.items():
        rows.append([lab[k], str(r["m1"]), str(r["m2"]), e(r["ramp"], 0), e(r["n18"], 1), f"**{eur(-r['picco18'], 0)}**",
                     eur(-r["picco"], 0), str(r["be_mese"]), str(r["raggiunto"] or "> 48")])
    A(table(["Modalità", "Mese M1", "Mese M2", "Nuovi studi/mese post-M2 [P-3]", "Studi al mese 18",
             "**Picco cassa 18 mesi**", "Picco cassa 48 mesi", "Mese flusso ≥ 0", "Mese 1.000 studi"], rows))
    A("\n**Serie trimestrale (cassa cumulata, €):**\n")
    rows = []
    for m in (3, 6, 9, 12, 15, 18, 24, 30, 36, 42, 48):
        rows.append([str(m)] + [f"{e(res[k]['serie'][m-1]['studi'],0)} st · {eur(res[k]['serie'][m-1]['cassa'],0)}" for k in res])
    A(table(["Mese", lab["A"], lab["B0"], lab["B1"]], rows))
    A("\n**CAC commerciale (parametro, non da fonte) → picco di fabbisogno a 48 mesi:**\n")
    rows = []
    for cc in (0, 500, 1000, 2000):
        r0 = simula("B0", 48, cac_comm=cc, target_n=1000)
        r1 = simula("B1", 48, cac_comm=cc, target_n=1000)
        ra = simula("A", 48, cac_comm=cc, target_n=1000)
        rows.append([eur(cc, 0), eur(-ra["picco"], 0), eur(-r0["picco"], 0), eur(-r1["picco"], 0)])
    A(table(["CAC commerciale/studio", "S1 picco 48m", "S2 picco 48m", "S3 picco 48m"], rows))

    # --- 8. Sensitività rischi
    A("## 8. Sensitività (input → output)\n")
    scen = [
        ("Base", {}),
        ("Churn 3%/mese", {"churn": 0.03}),
        ("AI +30%", {"ai_mult": 1.3}),
        ("Acquisizione lenta (−50% studi/mese)", {"ramp": 0.5}),
        ("Effort reale +30% (06)", {"effort_mult": 1.3}),
        ("Prezzo 83,33 €/m", {"arpa": 1000 / 12}),
        ("Promo −50% anno 1 su tutti i nuovi", {"promo_y1": 0.5}),
        ("Esito MDR Classe IIa (01, valori medi)", {"extra_una_tantum": mid(47000, 125000), "extra_ricorrente_anno": mid(23000, 55000)}),
    ]
    rows = []
    for nome, kw in scen:
        r = {}
        for k in ("A", "B0", "B1"):
            kk = dict(kw)
            base_ramp = 10 if k == "A" else 40
            if "ramp" in kk:
                kk["ramp_post_m2"] = base_ramp * kk.pop("ramp")
            sim_kw = {x: y for x, y in kk.items() if x in ("arpa", "ramp_post_m2", "churn", "ai_mult", "effort_mult",
                                                         "promo_y1", "extra_una_tantum", "extra_ricorrente_anno")}
            r[k] = simula(k, 48, target_n=1000, **sim_kw)
        arpa = kw.get("arpa", 100.0)
        be_t = break_even(arpa, "Team", kw.get("ai_mult", 1.0), kw.get("churn", CHURN_BASE))
        gm = pl_regime(1000, arpa, ai_mult=kw.get("ai_mult", 1.0))["GM%"]
        rows.append([nome, eur(-r["A"]["picco18"], 0), eur(-r["A"]["picco"], 0), eur(-r["B0"]["picco"], 0),
                     eur(-r["B1"]["picco"], 0), str(r["B0"]["raggiunto"] or "> 48"), e(be_t, 0), pct(gm)])
    A(table(["Scenario", "S1 picco 18m", "S1 picco 48m", "S2 picco 48m", "S3 picco 48m", "S2 mese 1.000 st.", "N* Team", "GM% @1.000"], rows))
    # --- 9. Cronologia
    A("## 9. Mappa cronologica «Cosa · Quanto · Quando»\n")
    A(table(["Quando", "Cosa", "Tipo", "Quanto (min – max, IVA escl.)", "Fonte"], cronologia(), "---|---|---|---:|---|"))

    # --- 10. Economia per N
    A("## 10. Costi, ricavi e margini in funzione degli studi paganti (Mix 74/20/6, a regime)\n")
    A(f"Prezzo per poltrona {eur(PREZZO_POLTRONA)} × {e(mix_avg(POLTRONE),2)} poltrone medie = ARPA {eur(ARPA_POLTRONA)}. "
      "Spazio residuo = Ricavi − AI − Infra − Connettori − SRE − Compliance − Team tecnico di prodotto − migrazioni di rimpiazzo churn 1%/mese.\n")
    for lab_p, arpa in (("100,00 €/studio/mese (flat medio)", 100.0), (f"{eur(PREZZO_POLTRONA)}/poltrona/mese", ARPA_POLTRONA)):
        rows = []
        for n in NS:
            x = economia(n, arpa)
            rows.append([e(n, 0), eur(x["Ricavi"], 0), eur(x["ARR"], 0), eur(x["AI"], 0), eur(x["Infra"], 0), eur(x["Connettori"], 0),
                         eur(x["SRE"], 0), eur(x["Compliance"], 0), eur(x["Team"], 0), eur(x["Migr"], 0),
                         f"{eur(x['MargineLordo'], 0)} ({pct(x['GM%'])})", f"**{eur(x['Spazio'], 0)}**", eur(x["Spazio"] / n)])
        A(f"\n**Prezzo {lab_p}**\n")
        A(table(["Studi", "Ricavi/mese", "ARR", "AI", "Infra", "Connettori", "SRE", "Compliance", "Team tecnico",
                 "Migr. rimpiazzo", "Margine lordo (GM%)", "**Spazio residuo/mese**", "Spazio €/studio/mese"], rows))
    A(f"\nMigrazione per nuovo studio ([05c]): {rng(*MIGR_INIZ)} (primi 50) · {rng(*MIGR_MATURA)} (oltre).\n")

    # --- 11. Griglia cassa
    A("## 11. Fabbisogno di cassa — griglia parametrica (input → output, 48 mesi)\n")
    rows = []
    for g in griglia_cassa():
        rows.append([MODI[g["modo"]], e(g["ramp"], 0), eur(g["cac"], 0), pct(g["promo"]), f"{g['m1']} / {g['m2']}",
                     eur(g["p18"], 0), eur(g["p48"], 0), str(g["be"] or "> 48"), e(g["n18"], 0), e(g["n48"], 0),
                     str(g["k1000"] or "> 48")])
    A("Picco = minimo della cassa cumulata nell'orizzonte indicato. Se «Mese flusso ≥ 0» è «> 48», la cassa cumulata è ancora in discesa al mese 48 "
      "e il picco a 48 mesi non è il picco finale.\n")
    A(table(["Modalità", "Studi/mese post-M2", "CAC comm./studio", "Promo anno 1", "M1 / M2", "Picco 18m", "Picco 48m",
             "Mese flusso ≥ 0", "Studi m18", "Studi m48", "Mese 1.000 studi"], rows))
    return "\n".join(md)


def verifiche() -> None:
    """Controlli di coerenza con le fonti: se uno fallisce lo script si ferma."""
    assert abs(mix_avg(AI_B1_PROFILO) - AI_B1_STUDIO) < 0.01, "B1 per profilo non torna sul Mix [04]"
    assert abs(mix_avg(STT_MIN) - 2554.1) < 0.1, "minuti STT Mix [04]"
    assert abs(mix_avg(POLTRONE) - 2.17) < 1e-9, "poltrone medie Mix [04]"
    assert sum(b[1] for b in BUNDLES) == 17500 and sum(b[2] for b in BUNDLES) == 43000, "somma lorda = [06] 17,5-43 k"
    lt, ll = legal_team(), legal_lean()
    assert abs(lt[0] - 16916.67) < 0.01 and abs(lt[1] - 40166.67) < 0.01
    assert abs(ll[0] - 13958.33) < 0.01 and abs(ll[1] - 23645.83) < 0.01
    assert abs(ai_tot(1000) - AI_B2_TOT[1000]) < 1e-6 and abs(ai_tot(20000) - AI_B2_TOT[20000]) < 1e-6
    for n in NS:
        assert infra_tot(n) == INFRA_OVH_MIX[n] and conn_tot(n) == CONN_MIX[n]
        if n >= 1000:  # B2 per profilo ricostruito torna sul totale [04]
            assert abs(mix_avg({p: ai_profilo(n, p) for p in MIX}) - ai_tot(n) / n) < 1e-6
    assert abs(team_mese(2, 0.5, 0, 0) * 4 - 58483.33) < 0.01, "team M1 min"
    assert migrazione(0, 10, 0) == 2280 and migrazione(0, 50, 1) == 17100
    for n in (200, 1000, 20000):  # split fisso/variabile riproduce i totali Mix e Medio della fonte
        for tm, tmed, w in ((INFRA_OVH_MIX, INFRA_OVH_MEDIO, VISITE), (CONN_MIX, CONN_MEDIO, FATTURE)):
            f, v = _split_fixed_var(n, tm[n], tmed[n], w)
            assert abs(f + v * n * mix_avg(w) - tm[n]) < 1e-6 and abs(f + v * n * w["Medio"] - tmed[n]) < 1e-6
    assert abs(PREZZO_POLTRONA * mix_avg(POLTRONE) - 99.9936) < 1e-9, "ARPA per poltrona"
    for g in griglia_cassa():
        if g["ramp"] == (10 if g["modo"] == "A" else 40) and g["cac"] == 0 and g["promo"] == 0:
            assert abs(g["p48"] + min(s_["cassa"] for s_ in simula(g["modo"], 48)["serie"])) < 1e-6
    print("# verifiche: OK")


def main() -> None:
    verifiche()
    out = build()
    path = os.path.join(HERE, "MODELLO-COSTI.md")
    with open(path, "w", encoding="utf-8") as f:
        f.write(out + "\n")
    print(out)


if __name__ == "__main__":
    main()
