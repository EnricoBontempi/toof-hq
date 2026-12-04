#!/usr/bin/env python3
"""Verifica di parità completa TypeScript vs Python (motore approvato passi 4–5).

Confronta serie mensili (tutti i 60 mesi) e metriche aggregate/coorte/orizzonte su 24 casi:
- base, prudente, espansivo
- prezzo modificato (70 € e 110 €)
- contratto annuale pagato mensilmente
- SEPA contro carta
- configurazioni e cambio provider (AWS+A3, Scaleway+A2, cambio OVH→AWS m36)
- variazione utilizzo AI (volumi ×1,5 e listini ×1,3)
- compensi e coperture dello sviluppo (founder 0, founder 5.000, sviluppo esterno, sviluppo dai founder)
- B2 e impegno GPU (b2_m49 + B2 abbandonato a m36)
- WS TS e FEA wholesale (m37)
- referral spento
- 1 referral, 3 referral (+4° escluso dal tetto), caso intenso fino alla gratuità (100% × 12m, 30% referral)
- capitale insufficiente (750k €) e raccolta tardiva
- orizzonte del round 18 e 24 mesi
- dati mancanti (DS) e combinazioni non supportate (inizio marzo, firma, passaggio mensile, proroga+finestre, ecc.)
"""
import importlib.util
import json
import math
import os
import subprocess
import sys

SIM_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP_DIR = os.path.dirname(SIM_DIR)

spec5 = importlib.util.spec_from_file_location("modello5", os.path.join(BP_DIR, "05_modello.py"))
M5 = importlib.util.module_from_spec(spec5)
spec5.loader.exec_module(M5)
M4 = M5.M4

COSTI = M4.Costi()
TOL_ABS = 1e-6  # 1 milionesimo di euro: stessa aritmetica IEEE-754 e stesso MT19937!

CASES = [
    {"id": "base", "scenario": "base", "orizzonti": [12, 18, 24, 36, 60]},
    {"id": "prudente", "scenario": "prudente", "orizzonti": [18, 24, 60]},
    {"id": "espansivo", "scenario": "espansivo", "orizzonti": [18, 24, 60]},
    {"id": "prezzo_70", "scenario": "base", "p4": {"PRZ_POLTRONA": 70}},
    {"id": "prezzo_110", "scenario": "base", "p4": {"PRZ_POLTRONA": 110}},
    {
        "id": "annuale_mensile",
        "scenario": "base",
        "p4": {
            "CON_MIX": [
                {"id": "12m_mensile", "durata": 12, "fatturazione": 1, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 1.0}
            ]
        },
    },
    {"id": "incasso_carta", "scenario": "base", "p5": {"INC_METODO": "carta"}},
    {"id": "cfg_b_aws_a3", "scenario": "base", "cfg": "cfg_b"},
    {"id": "cfg_c_scaleway_a2", "scenario": "base", "cfg": "cfg_c"},
    {"id": "cambio_aws_m36", "scenario": "base", "cfg": "cambio_aws_m36"},
    {"id": "ai_vol_15", "scenario": "base", "p4": {"TEC_AI_VOL_MOLT": 1.5}},
    {"id": "ai_prz_13", "scenario": "base", "p5": {"TEC_AI_PREZZO_MOLT": 1.3}},
    {"id": "fon_0", "scenario": "base", "p5": {"FON_COMP": 0}},
    {"id": "fon_5000", "scenario": "base", "p5": {"FON_COMP": 5000}},
    {"id": "svi_esterno", "scenario": "base", "p5": {"COP_SVILUPPO": [{"quote": {"esterna": 1.0}}]}},
    {
        "id": "svi_founder",
        "scenario": "base",
        "p5": {
            "COP_SVILUPPO": [{"quote": {"founder": 1.0}}],
            "FON_CAPACITA_FTE": 1.0,
            "FON_IMPUTAZIONE": {"rnd": 1.0},
        },
    },
    {"id": "b2_m49", "scenario": "base", "cfg": "b2_m49"},
    {"id": "b2_abbandono_m36", "scenario": "base", "p5": {"TEC_AI_PIANO": [[1, "A2"], ["lancio", "B1"], [30, "B2"], [36, "B1"]]}},
    {"id": "ws_fea_m37", "scenario": "base", "cfg": "ws_fea_m37"},
    {"id": "ref_spento", "scenario": "base", "p4": {"REF_ATTIVO": False}},
    {
        "id": "ref_1_studio",
        "scenario": "base",
        "solo_m4": True,
        "p4": {
            "CAL_ORIZZONTE": 24,
            "PIL_N": 0,
            "ACQ_RAMPA": {"inizio": 1, "iniziale": 0, "crescita": 0, "tetto": 0},
            "ONB_GO_LIVE": 0,
            "REN_TASSO": 1.0,
            "CES_ANNUA": 0.0,
            "RIMB_PROVA": 30,
            "RIMB_PROVA_QUOTA": 0.0,
            "INC_INSOLUTI": 0.0,
            "REF_QUOTA": 0.0,
            "SRV_FEA": "diretto",
            "STUDI_NOTI": [
                {"id": "P", "dimensione": 2, "firma": 1},
                {"id": "R1", "dimensione": 2, "firma": 3, "canale": "referral", "presentatore": "P"},
            ],
        },
    },
    {
        "id": "ref_3_e_tetto",
        "scenario": "base",
        "solo_m4": True,
        "p4": {
            "CAL_ORIZZONTE": 24,
            "PIL_N": 0,
            "ACQ_RAMPA": {"inizio": 1, "iniziale": 0, "crescita": 0, "tetto": 0},
            "ONB_GO_LIVE": 0,
            "REN_TASSO": 1.0,
            "CES_ANNUA": 0.0,
            "RIMB_PROVA": 30,
            "RIMB_PROVA_QUOTA": 0.0,
            "INC_INSOLUTI": 0.0,
            "REF_QUOTA": 0.0,
            "SRV_FEA": "diretto",
            "STUDI_NOTI": [
                {"id": "P", "dimensione": 2, "firma": 1},
                {"id": "R1", "dimensione": 2, "firma": 2, "canale": "referral", "presentatore": "P"},
                {"id": "R2", "dimensione": 2, "firma": 3, "canale": "referral", "presentatore": "P"},
                {"id": "R3", "dimensione": 2, "firma": 4, "canale": "referral", "presentatore": "P"},
                {"id": "R4", "dimensione": 2, "firma": 5, "canale": "referral", "presentatore": "P"},
            ],
        },
    },
    {
        "id": "ref_intenso_gratuita",
        "scenario": "base",
        "p4": {"REF_QUOTA": 0.30, "REF_SCONTO": {"pct": 1.0, "mesi": 12}},
    },
    {
        "id": "capitale_insufficiente_750k",
        "scenario": "base",
        "p5": {"FIN_TRANCHE": [{"mese": 1, "eur": 750000}]},
        "orizzonti": [18, 24, 36],
    },
    {"id": "ds_dizionario_p5", "scenario": "base", "livello": "dizionario"},
    {"id": "err_inizio_marzo", "scenario": "base", "p4": {"CAL_INIZIO": "2027-03"}},
    {"id": "err_decorrenza_firma", "scenario": "base", "p4": {"INC_DECORRENZA": "firma"}},
    {"id": "err_passaggio_mensile", "scenario": "base", "p4": {"CON_RINNOVO": "passaggio_mensile"}},
    {"id": "err_proroga_finestre", "scenario": "base", "p4": {"REF_APPLICAZIONE": "proroga", "REF_SOVRAPPOSIZIONE": "finestre"}},
    {"id": "err_exp_polt", "scenario": "base", "p4": {"EXP_POLT": 0.05}},
]


def run_python_case(c):
    try:
        if c.get("solo_m4"):
            raw4 = M4.carica_input(c.get("scenario", "base"), sovrascrivi=c.get("p4"))
            m4 = M4.Modello(raw4, COSTI, c["id"]).esegui()
            return {
                "ok": True,
                "mancanti": sorted(m4.P.mancanti),
                "gruppi_bloccati": sorted(m4.P.gruppi_bloccati()),
                "controlli_n": len(m4.controlli),
                "mensile": [
                    {
                        "mese": r["mese"],
                        "studi_serviti": r["studi_serviti"],
                        "studi_paganti": r["studi_paganti"],
                        "clienti_commerciali": r["clienti_commerciali"],
                        "mrr": r["mrr"],
                        "ricavi_totali": r["ricavi_totali"],
                        "fatturato_netto": r["fatturato_netto"],
                        "incassi": r["incassi"],
                        "rimborsi": r["rimborsi"],
                        "ref_maturati_n": r["ref_maturati_n"],
                        "ref_esclusi_tetto_n": r["ref_esclusi_tetto_n"],
                        "ref_utilizzati_eur": r["ref_utilizzati_eur"],
                        "periodi_gratuiti": r["periodi_gratuiti"],
                    }
                    for r in m4.righe
                ],
            }

        if c.get("livello") == "dizionario":
            raw5, passo4, sov4 = M5.carica5(c.get("scenario", "base"), c.get("cfg", "cfg_a"), c.get("p5"), c.get("p4"), "dizionario")
            m5 = M5.Modello5(raw5, passo4, sov4, c["id"], COSTI)
            err = None
            try:
                m5.esegui()
            except Exception as e:
                err = f"{type(e).__name__}: {e}"
            return {"ok": True, "mancanti": sorted(m5.P.mancanti), "err": err}

        m = M5.esegui(c.get("scenario", "base"), cfg=c.get("cfg", "cfg_a"), p5=c.get("p5"), p4=c.get("p4"), nome=c["id"], costi=COSTI)
        H = m.H
        mensile = []
        for t in range(1, H + 1):
            r = m.m4.righe[t - 1]
            mensile.append(
                {
                    "mese": t,
                    "studi_serviti": r["studi_serviti"],
                    "clienti_commerciali": r["clienti_commerciali"],
                    "studi_paganti": r["studi_paganti"],
                    "mrr": r["mrr"],
                    "ricavi": m.ce["ricavi"][t],
                    "cogs": m.ce["cogs"][t],
                    "ebitda": m.ce["ebitda"][t],
                    "risultato_netto": m.ce["risultato_netto"][t],
                    "incassi": m.cf["incassi"][t],
                    "uscite_lorde": m.cf["uscite_lorde"][t],
                    "flusso_operativo": m.cf["flusso_operativo"][t],
                    "cassa_senza_capitale": m.cf["cassa_senza_capitale"][t],
                    "cassa": m.cf["cassa"][t],
                    "iva_vendite": m.iva_out[t],
                    "iva_acquisti": m.iva_acq[t],
                    "versamenti_iva": m.vers_iva[t],
                    "versamenti_imposte": m.vers_imposte[t],
                    "risconti_passivi": m.sp["risconti_passivi"][t],
                    "squadratura": m.sp["squadratura"][t],
                    "ref_utilizzati_eur": r["ref_utilizzati_eur"],
                    "ref_esclusi_tetto_n": r["ref_esclusi_tetto_n"],
                    "gpu_pagate": m.gpu[t],
                }
            )
        # Orizzonte del round calcolato direttamente dalle funzioni pure Python
        orizzonti = {}
        for T in c.get("orizzonti", []):
            R_T, tmin_T, _ = M5.riserva(m.fin["criterio_riserva"], m.cf["uscite_lorde"], m.cf["cassa_senza_capitale"], T)
            f_T = M5.fabbisogno(m.cf["cassa_senza_capitale"], R_T, T)
            if m.fin["modo"] == "capitale_disponibile":
                tranche = m.P("FIN_TRANCHE")
                b_full = M5.capitale_disponibile(m.cf["cassa_senza_capitale"], tranche, m.fin["riserva"], H)
                esaur = b_full["primo_mese_negativo"]
                mesi_fin = H if esaur is None else max(0, esaur - 1)
                m_val = min(T, mesi_fin)
            else:
                esaur = f_T["primo_mese_deficit"] if (f_T["primo_mese_deficit"] is not None and f_T["primo_mese_deficit"] < m.racc) else None
                mesi_fin = T if esaur is None else max(0, esaur - 1)
                m_val = T
            r_val = m.m4.righe[m_val - 1] if m_val > 0 else None
            orizzonti[str(T)] = {
                "capitale_necessario_orizzonte": f_T["K"],
                "deficit_orizzonte": f_T["deficit_max"],
                "riserva_orizzonte": R_T,
                "mese_minimo_orizzonte": tmin_T,
                "studi_serviti": r_val["studi_serviti"] if r_val else 0,
                "mrr": r_val["mrr"] if r_val else 0,
                "mesi_finanziati": mesi_fin,
                "mese_esaurimento": esaur,
            }

        return {
            "ok": True,
            "controlli_m4": len(m.m4.controlli),
            "controlli_m5": len(m.controlli),
            "mancanti": sorted(m.P.mancanti),
            "non_realizzabile": m.non_realizzabile,
            "avvisi_n": len(m.avvisi),
            "lancio": m.lancio,
            "pil_inizio": m.pil_inizio,
            "m1_fine": m.m1_fine,
            "fin": {
                "K": m.fin["K"],
                "riserva": m.fin["riserva"],
                "deficit_max": m.fin["deficit_max"],
                "mese_minimo": m.fin["mese_minimo"],
                "primo_mese_deficit": m.fin["primo_mese_deficit"],
                "cassa_fine": m.fin["cassa_fine"],
                "brucia_a_fine_piano": m.fin["brucia_a_fine_piano"],
                "B_primo_negativo": m.fin.get("B", {}).get("primo_mese_negativo"),
                "B_primo_sotto_riserva": m.fin.get("B", {}).get("primo_mese_sotto_riserva"),
                "B_aggiuntivo": m.fin.get("B", {}).get("aggiuntivo"),
            },
            "pareggio": m.metr["pareggio"],
            "coorti": [
                {
                    "coorte": x["coorte"],
                    "studi_iniziali": x["studi_iniziali"],
                    "cac_totale_B": x["cac_totale_B"],
                    "cac_totale_A": x["cac_totale_A"],
                    "ltv_marginale": x["ltv_marginale"],
                    "ltv_B": x["ltv_B"],
                    "ltv_A": x["ltv_A"],
                    "payback_economico_mesi": x["payback_economico_mesi"],
                    "payback_cassa_mesi": x["payback_cassa_mesi"],
                    "payback_cassa_accantonamento_mesi": x["payback_cassa_accantonamento_mesi"],
                    "premi_futuri_tot": x["premi_futuri_tot"],
                }
                for x in m.coorti_metr
            ],
            "orizzonti": orizzonti,
            "mensile": mensile,
        }
    except Exception as e:
        return {"ok": False, "error_name": type(e).__name__, "error_message": str(e)}


def compare_values(path_str, py_v, ts_v, diffs):
    if py_v is None and ts_v is None:
        return
    if isinstance(py_v, bool) or isinstance(ts_v, bool):
        if py_v != ts_v:
            diffs.append(f"{path_str}: py={py_v} vs ts={ts_v}")
        return
    if isinstance(py_v, (int, float)) and isinstance(ts_v, (int, float)):
        if math.isnan(py_v) or math.isnan(ts_v) or abs(py_v - ts_v) > TOL_ABS:
            diffs.append(f"{path_str}: py={py_v} vs ts={ts_v} (diff={abs(py_v - ts_v):.3e})")
        return
    if isinstance(py_v, dict) and isinstance(ts_v, dict):
        all_keys = sorted(set(py_v.keys()) | set(ts_v.keys()))
        for k in all_keys:
            compare_values(f"{path_str}.{k}", py_v.get(k), ts_v.get(k), diffs)
        return
    if isinstance(py_v, list) and isinstance(ts_v, list):
        if len(py_v) != len(ts_v):
            diffs.append(f"{path_str}: len py={len(py_v)} vs ts={len(ts_v)}")
            return
        for idx, (a, b) in enumerate(zip(py_v, ts_v)):
            compare_values(f"{path_str}[{idx}]", a, b, diffs)
        return
    if py_v != ts_v:
        diffs.append(f"{path_str}: py={py_v!r} vs ts={ts_v!r}")


def main():
    py_results = {c["id"]: run_python_case(c) for c in CASES}
    proc = subprocess.run(
        ["npx", "tsx", os.path.join(SIM_DIR, "scripts", "run_ts_cases.ts")],
        input=json.dumps(CASES),
        text=True,
        capture_output=True,
        cwd=SIM_DIR,
        check=False,
    )
    if proc.returncode != 0:
        print("ERRORE esecuzione TypeScript:", proc.stderr, file=sys.stderr)
        sys.exit(1)
    ts_results = json.loads(proc.stdout)

    failed = 0
    total_points = 0
    for c in CASES:
        cid = c["id"]
        py_r = py_results[cid]
        ts_r = ts_results[cid]
        diffs = []
        if not py_r["ok"] and not ts_r["ok"]:
            if py_r["error_name"] != ts_r["error_name"]:
                diffs.append(f"error_name: py={py_r['error_name']} vs ts={ts_r['error_name']}")
        elif py_r["ok"] != ts_r["ok"]:
            diffs.append(f"ok mismatch: py={py_r} vs ts={ts_r}")
        else:
            compare_values(cid, py_r, ts_r, diffs)
            if "mensile" in py_r:
                total_points += len(py_r["mensile"]) * len(py_r["mensile"][0])

        if diffs:
            failed += 1
            print(f"KO  {cid} ({len(diffs)} scostamenti)")
            for d in diffs[:10]:
                print("    ", d)
        else:
            extra = ""
            if py_r["ok"] and "fin" in py_r:
                extra = f" · K={py_r['fin']['K']:,.2f} € · min=m{py_r['fin']['mese_minimo']} · 60 mesi OK"
            elif not py_r["ok"]:
                extra = f" · bloccato ({py_r['error_name']})"
            elif "mancanti" in py_r and py_r["mancanti"]:
                extra = f" · {len(py_r['mancanti'])} DS rilevati"
            print(f"OK  {cid}{extra}")

    print(f"\nEsito parità TS vs Python: {len(CASES) - failed}/{len(CASES)} casi superati (tolleranza {TOL_ABS:.0e} €, ~{total_points:,} punti mensili verificati)")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
