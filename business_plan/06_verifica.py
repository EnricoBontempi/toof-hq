#!/usr/bin/env python3
"""Passo 6 — Confronto fra il workbook Toof_Business_Plan.xlsx e il modello Python del passo 5.

Per ogni caso: (1) copia del workbook con gli input del caso (scenario o colonna «Personalizzato» del foglio
Input), (2) ricalcolo completo con LibreOffice in modalità headless, (3) lettura dei valori, (4) esecuzione di
05_modello.py con le stesse ipotesi, (5) confronto con tolleranze dichiarate (06_excel.md §6).

Uso:    python3 business_plan/06_verifica.py                  # tutti i casi
        python3 business_plan/06_verifica.py base prezzo70    # solo alcuni casi
Richiede LibreOffice (comando soffice) e openpyxl. Scrive business_plan/06_output/confronto.md e confronto.csv.
"""
import csv, importlib.util, math, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

import openpyxl

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(HERE, "Toof_Business_Plan.xlsx")
OUT = os.path.join(HERE, "06_output")
_spec = importlib.util.spec_from_file_location("modello5", os.path.join(HERE, "05_modello.py"))
M5 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M5)
H = 60
C0C = 9                      # colonna del mese 1 nel foglio Calcoli

# --------------------------------------------------------------------------- casi
CONTRATTO_MENSILE = [{"id": "12m_mensile", "durata": 12, "fatturazione": 1, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 1.0}]
CASI = [
    {"id": "base", "nome": "Base", "scen": "Base", "py": {}},
    {"id": "prudente", "nome": "Prudente", "scen": "Prudente", "py": {"scenario": "prudente"}},
    {"id": "espansivo", "nome": "Espansivo", "scen": "Espansivo", "py": {"scenario": "espansivo"}},
    {"id": "esatto", "nome": "Caso deterministico (mix 100% 2 poltrone, rinnovo 100%, nessuna cessazione, recesso o referral)",
     "xl": {"CLI_MIX_1": 0, "CLI_MIX_2": 1, "CLI_MIX_3": 0, "REN_TASSO": 1, "CES_ANNUA": 0, "RIMB_PROVA_QUOTA": 0, "REF_ATTIVO": "no"},
     "py": {"p4": {"CLI_MIX": {"1": 0.0, "2": 1.0, "3": 0.0}, "REN_TASSO": 1.0, "CES_ANNUA": 0.0, "RIMB_PROVA_QUOTA": 0.0, "REF_ATTIVO": False}}},
    {"id": "prezzo70", "nome": "Prezzo 70 €/poltrona", "xl": {"PRZ_POLTRONA": 70}, "py": {"p4": {"PRZ_POLTRONA": 70}}},
    {"id": "fatt_mensile", "nome": "Impegno annuale fatturato mensilmente", "xl": {"CON_FATT": 1}, "py": {"p4": {"CON_MIX": CONTRATTO_MENSILE}}},
    {"id": "cfg_b", "nome": "Provider AWS Milano + stack A3 (cfg B)", "xl": {"TEC_CLOUD": "AWS_MILANO", "TEC_AI_STACK1": "A3", "TEC_AI_STACK2": "—"},
     "py": {"cfg": "cfg_b"}},
    {"id": "cambio_aws_m36", "nome": "Cambio da OVH ad AWS Milano al mese 36",
     "xl": {"TEC_CAMBIO_ATTIVO": "si", "TEC_CAMBIO_MESE": 36, "TEC_CAMBIO_DEST": "AWS_MILANO"}, "py": {"cfg": "cambio_aws_m36"}},
    {"id": "b2_m49", "nome": "Stack B2 (trascrizione su GPU impegnate) dal mese 49", "xl": {"TEC_AI_STACK3": "B2"}, "py": {"cfg": "b2_m49"}},
    {"id": "ws_fea_m37", "nome": "WS TS diretto e FEA wholesale dal mese 37",
     "xl": {"TEC_FISCALE_WS": "si", "TEC_FISCALE_WS_DAL": 37, "SRV_FEA_WHOLESALE": "si", "SRV_FEA_WHOLESALE_DAL": 37}, "py": {"cfg": "ws_fea_m37"}},
    {"id": "ai_vol15", "nome": "Volumi d'uso AI ×1,5", "xl": {"TEC_AI_VOL_MOLT": 1.5}, "py": {"p4": {"TEC_AI_VOL_MOLT": 1.5}}},
    {"id": "fon5000", "nome": "Compensi founder 5.000 €/mese", "xl": {"FON_COMP": 5000}, "py": {"p5": {"FON_COMP": 5000}}},
    {"id": "svi_esterno", "nome": "Sviluppo interamente esterno", "xl": {"COP_SVI_1R": 0, "COP_SVI_1E": 1},
     "py": {"p5": {"COP_SVILUPPO": [{"quote": {"esterna": 1.0}}]}}},
    {"id": "ref_off", "nome": "Referral disattivato", "xl": {"REF_ATTIVO": "no"}, "py": {"p4": {"REF_ATTIVO": False}}},
    {"id": "ref_gratuita", "nome": "Referral fino alla gratuità (premio = 12 mesi di canone al 100%, quota referral 30%)",
     "xl": {"REF_SCONTO_PCT": 1, "REF_SCONTO_MESI": 12, "REF_QUOTA": 0.3},
     "py": {"p4": {"REF_SCONTO": {"pct": 1.0, "mesi": 12}, "REF_QUOTA": 0.3}}},
    {"id": "capitale_750k", "nome": "Capitale disponibile insufficiente (750.000 € al mese 1)",
     "xl": {"FIN_MODO": "capitale disponibile", "FIN_T1_MESE": 1, "FIN_T1_EUR": 750000},
     "py": {"p5": {"FIN_TRANCHE": [{"mese": 1, "eur": 750000}]}}},
]

# --------------------------------------------------------------------------- tolleranze (06_excel.md §6)
# Il workbook calcola cessazioni, rinnovi, mix e premi referral come valori attesi; Python estrae per studio
# (semi fissi). Gli scostamenti attesi sono quindi piccoli e non sistematici, tranne nel caso deterministico.
TOL = {
    "rel_flussi": 0.03,       # somme annuali (ricavi, COGS, incassi) e grandezze di fine anno: 3% o 0,5/√N …
    "abs_flussi": 3000.0,     # … oppure 3.000 € (anni con importi piccoli)
    "rel_capitale": 0.02,     # capitale K, riserva, deficit: 2%
    "rel_ebitda": 0.06,       # EBITDA e risultato annuali: 6% del valore oppure 2% dei costi dell'anno (differenza di grandi numeri)
    "mesi": 2,                # mesi di pareggio, minimo di cassa: ± 2
    "rel_coorte": 0.10,       # CAC, LTV per coorte: 10% o 1/√(studi iniziali); coorti con meno di 5 studi non confrontabili
    "mesi_payback": 4,        # payback: ± 4 mesi, oppure soglia: contributo Excel all'età di Python entro ±10% del CAC
    "soglia_payback": 0.10,
    "esatto": 0.01,           # caso deterministico: 1 centesimo (importi) e 1e-6 (studi)
}


# --------------------------------------------------------------------------- LibreOffice
MACRO = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE script:module PUBLIC "-//OpenOffice.org//DTD OfficeDocument 1.0//EN" "module.dtd">
<script:module xmlns:script="http://openoffice.org/2000/script" script:name="Module1" script:language="StarBasic">
    Sub Ricalcola()
      ThisComponent.calculateAll()
      ThisComponent.store()
      ThisComponent.close(True)
    End Sub
</script:module>"""


class LibreOffice:
    def __init__(self):
        if not shutil.which("soffice"):
            sys.exit("06_verifica.py: serve LibreOffice (comando soffice) per ricalcolare il workbook")
        self.tmp = tempfile.mkdtemp(prefix="toof_lo_")
        self.url = Path(self.tmp, "profilo").as_uri()
        self.env = dict(os.environ, SAL_USE_VCLPLUGIN="svp")
        subprocess.run(["soffice", "--headless", "--terminate_after_init", f"-env:UserInstallation={self.url}"],
                       env=self.env, capture_output=True, timeout=120)
        d = Path(self.tmp, "profilo", "user", "basic", "Standard")
        d.mkdir(parents=True, exist_ok=True)
        (d / "Module1.xba").write_text(MACRO)

    def ricalcola(self, path, timeout=900):
        subprocess.run(["soffice", "--headless", "--norestore", f"-env:UserInstallation={self.url}",
                        "vnd.sun.star.script:Standard.Module1.Ricalcola?language=Basic&location=application", path],
                       env=self.env, capture_output=True, timeout=timeout)

    def chiudi(self):
        shutil.rmtree(self.tmp, ignore_errors=True)


# --------------------------------------------------------------------------- lettura del workbook
def prepara(caso, cartella):
    wb = openpyxl.load_workbook(XLSX)
    ws = wb["Input"]
    righe = {ws.cell(r, 1).value: r for r in range(9, ws.max_row + 1) if ws.cell(r, 1).value}
    ws["C4"] = caso.get("scen", "Personalizzato")
    for k, v in caso.get("xl", {}).items():
        ws.cell(righe[k], 6).value = v
    out = os.path.join(cartella, f"{caso['id']}.xlsx")
    wb.save(out)
    return out


def leggi(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb["Calcoli"]
    s, sc = {}, {}
    for r in range(10, ws.max_row + 1):
        k = ws.cell(r, 1).value
        if not k:
            continue
        v = ws.cell(r, C0C).value
        if ws.cell(r, C0C - 1).value is not None and v is None:
            sc[k] = ws.cell(r, C0C - 1).value
        else:
            s[k] = [None] + [ws.cell(r, C0C + t - 1).value for t in range(1, H + 1)]
    met = wb["Metriche"]
    coorti = {}
    for r in range(7, 16):
        g = met.cell(r, 1).value
        if g in ("A1", "A2", "A3", "A4", "A5", "ex piloti"):
            coorti[g] = {"n0": met.cell(r, 3).value, "cacB": met.cell(r, 6).value, "ltvB": met.cell(r, 12).value,
                         "pbE": met.cell(r, 16).value, "pbC": met.cell(r, 17).value}
    ko = wb["Coorti"]
    cum = {}
    for r in range(1, ko.max_row + 1):
        a = ko.cell(r, 1).value
        if isinstance(a, str) and " · cum" in a:
            g, q = a.split(" · ")
            cum[(g, q)] = [None] + [ko.cell(r, 16 + e - 1).value for e in range(1, H + 1)]
    ctrl = wb["Controlli"]
    esiti = {ctrl.cell(r, 2).value: (ctrl.cell(r, 3).value, ctrl.cell(r, 5).value) for r in range(5, ctrl.max_row + 1)
             if ctrl.cell(r, 5).value in ("OK", "ATTENZIONE", "ERRORE", "INFO")}
    errori = []
    for w in wb.worksheets:
        for row in w.iter_rows():
            for c in row:
                if isinstance(c.value, str) and c.value.startswith("#") and c.value[1:4].isupper():
                    if not (w.title == "Input" and c.column == 7) and not (w.title == "Metriche" and c.value == "#N/A"):
                        errori.append(f"{w.title}!{c.coordinate} {c.value}")
    return {"s": s, "sc": sc, "coorti": coorti, "esiti": esiti, "errori": errori, "cum": cum}


# --------------------------------------------------------------------------- Python
def python(caso):
    a = dict(caso.get("py", {}))
    sc = a.pop("scenario", "base")
    m = M5.esegui(sc, cfg=a.get("cfg", "cfg_a"), p5=a.get("p5"), p4=a.get("p4"))
    R = m.m4.righe
    s = {"N": [None] + [m.N[t] for t in range(1, H + 1)], "mrr": [None] + [R[t - 1]["mrr"] for t in range(1, H + 1)],
         "ce_ric": m.ce["ricavi"], "ce_cogs": m.ce["cogs"], "ebitda": m.ce["ebitda"], "netto": m.ce["risultato_netto"],
         "incassi": m.cf["incassi"], "cassa0": m.cf["cassa_senza_capitale"], "cassa": m.cf["cassa"], "fl_op": m.cf["flusso_operativo"],
         "firme": [None] + [R[t - 1]["contratti_firmati"] for t in range(1, H + 1)]}
    f, p = m.fin, m.metr["pareggio"]
    sc_ = {"k_K": f["K"], "k_RISERVA": f["riserva"], "k_DEFICIT": f["deficit_max"], "k_TMIN": f["mese_minimo"], "k_LANCIO": m.lancio,
           "k_BE_EBITDA": p["ebitda_primo"] or 999, "k_BE_CASSA": p["cassa_12m"] or 999}
    if f.get("modo") == "capitale_disponibile":
        sc_["k_PRIMO_NEG"] = f["B"]["primo_mese_negativo"] or 999
        sc_["k_AGGIUNTIVO"] = f["B"]["aggiuntivo"]
    coorti = {}
    for c in m.coorti_metr:
        if c["coorte"] in ("A1", "A2", "A3", "A4", "A5", "ex piloti"):
            coorti[c["coorte"]] = {"n0": c["studi_iniziali"], "cacB": c["cac_totale_B"], "ltvB": c["ltv_B"],
                                   "pbE": c["payback_economico_mesi"], "pbC": c["payback_cassa_mesi"]}
    return {"s": s, "sc": sc_, "coorti": coorti, "non_realizzabile": m.non_realizzabile, "avvisi": m.avvisi}


# --------------------------------------------------------------------------- confronto
def num(x):
    if x is None or isinstance(x, str):
        return None
    return float(x)


def confronta(caso, xl, py):
    esatto = caso["id"] == "esatto"
    righe = []

    def add(gruppo, nome, vx, vp, tol, esito):
        righe.append({"caso": caso["id"], "gruppo": gruppo, "grandezza": nome, "excel": vx, "python": vp,
                      "diff": (None if num(vx) is None or num(vp) is None else num(vx) - num(vp)), "tolleranza": tol, "esito": esito})

    def flusso(k, nome, tipo="sum", rel=TOL["rel_flussi"], ab=TOL["abs_flussi"], peso=None, stat=True):
        for y in range(1, 6):
            a, b = 12 * (y - 1) + 1, 12 * y
            if tipo == "sum":
                vx = sum(num(xl["s"][k][t]) for t in range(a, b + 1))
                vp = sum(py["s"][k][t] for t in range(a, b + 1))
            else:
                vx, vp = num(xl["s"][k][b]), py["s"][k][b]
            if esatto:
                lim = TOL["esatto"] if k not in ("N",) else 1e-6
                tol = f"± {lim}"
            else:
                base = max(abs(vp), abs(peso[y]) if peso else 0.0)
                r_ = rel
                if stat:                       # conteggi estratti per studio in Python: mezza deviazione relativa di Poisson
                    r_ = max(rel, 0.5 / math.sqrt(max(py["s"]["N"][b], 1.0)))
                lim = max(r_ * base, ab)
                tol = f"± max({r_:.1%} × {'costi' if peso else 'valore'}; {ab:,.0f})".replace(",", ".")
            add(nome, f"{nome} A{y}", vx, vp, tol, "OK" if abs(vx - vp) <= lim + 1e-9 else "FUORI")

    costi = {y: sum(py["s"]["ce_ric"][t] - py["s"]["ebitda"][t] for t in range(12 * (y - 1) + 1, 12 * y + 1)) for y in range(1, 6)}
    flusso("N", "Studi serviti (fine anno)", "last", ab=2.0)
    flusso("mrr", "MRR (fine anno)", "last", ab=500.0)
    flusso("ce_ric", "Ricavi")
    flusso("ce_cogs", "COGS")
    flusso("ebitda", "EBITDA", rel=TOL["rel_ebitda"], peso=costi, stat=False)
    flusso("netto", "Risultato netto", rel=TOL["rel_ebitda"], peso=costi, stat=False)
    flusso("incassi", "Incassi")
    flusso("cassa0", "Cassa senza capitale (fine anno)", "last", rel=TOL["rel_capitale"], ab=5000.0, stat=False)
    # La riserva è la media delle uscite dei 12 mesi fino al minimo di cassa: se la curva è piatta vicino al minimo,
    # Excel e Python possono trovare il minimo in mesi diversi. Controllo di componente: riserva e K di Excel
    # ricalcolati al mese del minimo di Python.
    tx, tp = int(num(xl["sc"]["k_TMIN"])), int(py["sc"]["k_TMIN"])
    us = xl["s"]["usc_lorde"]
    n_ris = num(xl["sc"]["k_RISERVA"]) / num(xl["sc"]["k_USC_MEDIE"]) if num(xl["sc"]["k_USC_MEDIE"]) else 0.0
    ris_tp = n_ris * sum(num(us[t]) for t in range(max(1, tp - 11), tp + 1)) / (tp - max(1, tp - 11) + 1)
    alt = {"k_RISERVA": ris_tp, "k_K": max(0.0, ris_tp - num(xl["s"]["cassa0"][tp]))}
    for k, nome in (("k_K", "Capitale necessario K"), ("k_RISERVA", "Riserva"), ("k_DEFICIT", "Deficit massimo"), ("k_AGGIUNTIVO", "Capitale aggiuntivo (modalità B)")):
        if k not in py["sc"]:
            continue
        vx, vp = num(xl["sc"][k]), py["sc"][k]
        lim = TOL["esatto"] if esatto else max(TOL["rel_capitale"] * abs(vp), 5000.0)
        es = "OK" if abs(vx - vp) <= lim else "FUORI"
        tol = f"± {lim:,.0f}".replace(",", ".")
        if es == "FUORI" and k in alt and tx != tp and abs(alt[k] - vp) <= lim:
            es = "SPIEGATO"
            tol += f"; al minimo di Python (m{tp}, Excel m{tx}) Excel dà {alt[k]:,.0f}".replace(",", ".")
        add("Capitale", nome, vx, vp, tol, es)
    for k, nome in (("k_LANCIO", "Mese di lancio"), ("k_TMIN", "Mese del minimo di cassa"), ("k_BE_EBITDA", "Pareggio EBITDA"),
                    ("k_BE_CASSA", "Pareggio di cassa"), ("k_PRIMO_NEG", "Primo mese di cassa negativa (modalità B)")):
        if k not in py["sc"]:
            continue
        vx, vp = num(xl["sc"][k]), py["sc"][k]
        lim = 0 if (esatto or k == "k_LANCIO") else TOL["mesi"]
        add("Mesi", nome, vx, vp, f"± {lim} mesi", "OK" if abs(vx - vp) <= lim else "FUORI")
    def rapporto_cac(g, q, eta, cx):
        """Contributo cumulato per studio di Excel all'età data, diviso il CAC B di Excel."""
        c = xl["cum"].get((g, q))
        if not c or eta is None or eta < 1 or eta > H or not num(cx.get("n0")) or not num(cx.get("cacB")):
            return None
        return num(c[int(eta)]) / num(cx["n0"]) / num(cx["cacB"])

    for g, cp in py["coorti"].items():
        cx = xl["coorti"].get(g, {})
        n0p = cp["n0"] or 0
        if not esatto and n0p < 5:
            for k, nome in (("cacB", "CAC B"), ("ltvB", "LTV B"), ("pbE", "payback economico"), ("pbC", "payback di cassa")):
                add(f"Coorte {g}", f"{g}: {nome}", cx.get(k), cp[k] if cp[k] is not None else "non raggiunto",
                    f"coorte di {n0p:.0f} studi: esito di poche estrazioni", "N.C.")
            add(f"Coorte {g}", f"{g}: studi iniziali", cx.get("n0"), n0p, "esatto", "OK" if abs(num(cx.get("n0")) - n0p) < 1e-6 else "FUORI")
            continue
        for k, nome in (("n0", "studi iniziali"), ("cacB", "CAC B"), ("ltvB", "LTV B"), ("pbE", "payback economico"), ("pbC", "payback di cassa")):
            vx, vp = cx.get(k), cp[k]
            if k in ("pbE", "pbC"):
                fx = num(vx) if not isinstance(vx, str) else None
                lim = 0 if esatto else TOL["mesi_payback"]
                q = "cumB" if k == "pbE" else "cumC"
                if vp is None and fx is None:
                    es, tol = "OK", "entrambi non raggiunti"
                elif vp is not None and fx is not None and abs(fx - vp) <= lim:
                    es, tol = "OK", f"± {lim} mesi"
                else:
                    # soglia: il payback è il primo mese in cui il cumulato supera il CAC; con la fatturazione annuale
                    # il cumulato di cassa sale a gradini e una piccola differenza sposta il mese di un periodo intero.
                    es, tol = "FUORI", f"± {lim} mesi"
                    if not esatto:
                        sb = TOL["soglia_payback"]
                        if vp is not None and (fx is None or fx > vp):
                            rc = rapporto_cac(g, q, vp, cx)          # Excel non ancora al CAC all'età di Python
                            if rc is not None and rc >= 1 - sb:
                                es = "SPIEGATO"
                            tol += f"; Excel all'età {vp}: {rc:.0%} del CAC" if rc is not None else ""
                        elif fx is not None:
                            rc = rapporto_cac(g, q, fx, cx)          # Excel supera il CAC di poco
                            rp = rapporto_cac(g, q, fx - 1, cx)
                            if rc is not None and rc <= 1 + sb:
                                es = "SPIEGATO"
                            tol += f"; Excel all'età {fx}: {rc:.0%} del CAC (età {fx - 1}: {rp:.0%})" if rc is not None and rp is not None else ""
                add(f"Coorte {g}", f"{g}: {nome}", vx if vx is not None else "—", vp if vp is not None else "non raggiunto", tol, es)
            else:
                if num(vx) is None and vp is None:
                    add(f"Coorte {g}", f"{g}: {nome}", "n.d.", "n.d.", "", "OK")
                    continue
                vx_, vp_ = num(vx), vp
                if vx_ is None or vp_ is None:
                    add(f"Coorte {g}", f"{g}: {nome}", vx, vp, "", "FUORI")
                    continue
                if esatto:
                    lim = 1e-6 if k == "n0" else TOL["esatto"]
                elif k == "n0":
                    lim = max(0.05 * abs(vp_), 1.0)
                else:
                    lim = max(max(TOL["rel_coorte"], 1 / math.sqrt(n0p)) * abs(vp_), 50.0)
                add(f"Coorte {g}", f"{g}: {nome}", vx_, vp_, f"± {lim:,.2f}".replace(",", "."), "OK" if abs(vx_ - vp_) <= lim else "FUORI")
    return righe


# --------------------------------------------------------------------------- rapporto
def fmt(v):
    if v is None:
        return "—"
    if isinstance(v, str):
        return v
    if abs(v) >= 100:
        return f"{v:,.0f}".replace(",", ".")
    return f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def rapporto(tutti, extra):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "confronto.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["caso", "gruppo", "grandezza", "excel", "python", "diff", "tolleranza", "esito"], delimiter=";")
        w.writeheader()
        for r in tutti:
            w.writerow(r)
    L = ["# Passo 6 — Confronto fra il workbook e il modello Python (generato da 06_verifica.py)", "",
         f"Workbook ricalcolato con LibreOffice in modalità headless; Python: 05_modello.py con le stesse ipotesi. "
         f"Tolleranze e motivazioni in 06_excel.md §6. Data: {time.strftime('%Y-%m-%d')}.", "",
         "## Sintesi", "",
         "Esiti: OK = entro la tolleranza; SPIEGATO = fuori dalla tolleranza diretta ma entro il controllo di componente "
         "indicato (stesso mese del minimo di cassa; payback vicino alla soglia del CAC); N.C. = coorte con meno di 5 studi, "
         "esito di poche estrazioni casuali in Python; FUORI = scostamento non spiegato.", "",
         "| Caso | Confronti | OK | Spiegati | N.C. | Fuori | Errori di formula | Capitale K Excel | K Python | Controlli del workbook (non OK) |",
         "|---|---:|---:|---:|---:|---:|---:|---:|---:|---|"]
    for c in CASI:
        if c["id"] not in extra:
            continue
        rr = [r for r in tutti if r["caso"] == c["id"]]
        e = extra[c["id"]]
        ctrl = ", ".join(f"{k[:48]}: {v[1]}" for k, v in e["esiti"].items() if v[1] in ("ERRORE", "ATTENZIONE")) or "tutti OK/INFO"
        cnt = lambda x: sum(r["esito"] == x for r in rr)
        kk = next((r for r in rr if r["grandezza"] == "Capitale necessario K"), {})
        L.append(f"| {c['nome']} | {len(rr)} | {cnt('OK')} | {cnt('SPIEGATO')} | {cnt('N.C.')} | {cnt('FUORI')} | {len(e['errori'])} | "
                 f"{fmt(kk.get('excel'))} | {fmt(kk.get('python'))} | {ctrl} |")
    L += ["", "Avvisi di realizzabilità di 05_modello.py: " + ("; ".join(f"{c['id']}: {', '.join(extra[c['id']]['non_realizzabile'])}"
                                                                 for c in CASI if c["id"] in extra and extra[c["id"]]["non_realizzabile"]) or "nessuno") + "."]
    for c in CASI:
        if c["id"] not in extra:
            continue
        L += ["", f"## {c['nome']}", "", "| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |", "|---|---:|---:|---:|---|---|"]
        for r in tutti:
            if r["caso"] == c["id"]:
                L.append(f"| {r['grandezza']} | {fmt(r['excel'])} | {fmt(r['python'])} | {fmt(r['diff'])} | {r['tolleranza']} | {r['esito']} |")
        if extra[c["id"]]["errori"]:
            L.append("")
            L.append("Errori di formula: " + ", ".join(extra[c["id"]]["errori"][:20]))
    open(os.path.join(OUT, "confronto.md"), "w").write("\n".join(L) + "\n")


def main(sel):
    casi = [c for c in CASI if not sel or c["id"] in sel]
    lo = LibreOffice()
    tutti, extra = [], {}
    try:
        with tempfile.TemporaryDirectory(prefix="toof_casi_") as d:
            for c in casi:
                t0 = time.time()
                p = prepara(c, d)
                lo.ricalcola(p)
                xl = leggi(p)
                py = python(c)
                rr = confronta(c, xl, py)
                tutti += rr
                extra[c["id"]] = {"esiti": xl["esiti"], "errori": xl["errori"], "non_realizzabile": py["non_realizzabile"]}
                print(f"{c['id']:16s} {len(rr):3d} confronti, {sum(r['esito'] == 'FUORI' for r in rr):2d} fuori, "
                      f"{sum(r['esito'] == 'SPIEGATO' for r in rr):2d} spiegati, {sum(r['esito'] == 'N.C.' for r in rr):2d} n.c., "
                      f"{len(xl['errori'])} errori di formula  ({time.time() - t0:.0f} s)", flush=True)
    finally:
        lo.chiudi()
    if not sel:
        rapporto(tutti, extra)
    else:
        for r in tutti:
            if r["esito"] != "OK":
                print("  ", r["esito"], r["caso"], r["grandezza"], fmt(r["excel"]), fmt(r["python"]), r["tolleranza"])
    return tutti


if __name__ == "__main__":
    main(sys.argv[1:])
