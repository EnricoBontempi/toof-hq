#!/usr/bin/env python3
"""Passo 6 — Generatore del workbook Toof_Business_Plan.xlsx.

Il workbook è autonomo: contiene input, parametri di costo e formule; nessuna macro, nessun collegamento
esterno, nessun risultato precalcolato da Python. Le fonti del generatore sono le stesse dei passi 3–5:
    03_costi_dati.csv   parametri di costo (letti riga per riga, mai ricopiati a mano)
    04_input.toml       input commerciali e scenari del passo 4
    05_input.toml       input economici, proposte PROP e scenari del passo 5
I valori degli scenari prudente/base/espansivo sono ottenuti con i caricatori dei modelli (04_modello.py,
05_modello.py), quindi coincidono con quelli usati in Python.

Uso:    python3 business_plan/06_excel.py            # scrive business_plan/Toof_Business_Plan.xlsx
        python3 business_plan/06_verifica.py         # ricalcola con LibreOffice e confronta con Python

Struttura del motore (dettaglio in 06_excel.md):
- calendario, coperture, costi, conto economico, IVA, imposte, cassa e finanziamento riproducono le regole
  di 05_modello.py con formule mensili;
- clienti e ricavi sono un modello a coorti per mese di attivazione «a valore atteso»: firme, referral,
  piloti e recessi in prova sono interi come in Python (arrotondamento a resto cumulato); cessazioni, mancati
  rinnovi, mix 1/2/3 poltrone e assegnazione dei premi referral sono valori attesi invece di estrazioni per
  studio. È l'unica approssimazione del workbook; lo scostamento è misurato da 06_verifica.py.
"""
import csv, importlib.util, math, os, sys, tomllib

from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, Reference, Series
from openpyxl.chart.layout import Layout, ManualLayout
from openpyxl.chart.text import RichText
from openpyxl.drawing.text import CharacterProperties, Paragraph, ParagraphProperties
from openpyxl.comments import Comment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as CL
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
F_XLSX = os.path.join(HERE, "Toof_Business_Plan.xlsx")
_spec = importlib.util.spec_from_file_location("modello5", os.path.join(HERE, "05_modello.py"))
M5 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M5)
M4 = M5.M4

H = 60                      # orizzonte (mesi) della base: fisso nel workbook
HX = 71                     # colonne estese per i canoni anticipati che coprono mesi oltre m60
SCEN = ("prudente", "base", "espansivo")
SCEN_LBL = {"prudente": "Prudente", "base": "Base", "espansivo": "Espansivo"}

# =========================================================================== stile
ARIAL = "Arial"
F_BASE = Font(name=ARIAL, size=9)
F_BOLD = Font(name=ARIAL, size=9, bold=True)
F_TITLE = Font(name=ARIAL, size=14, bold=True, color="1F3864")
F_SUB = Font(name=ARIAL, size=10, bold=True, color="1F3864")
F_NOTE = Font(name=ARIAL, size=8, italic=True, color="595959")
F_INPUT = Font(name=ARIAL, size=9, color="0000FF", bold=True)
F_SCEN = Font(name=ARIAL, size=9, color="7F7F7F")
F_LINK = Font(name=ARIAL, size=9, color="008000")
F_WHITE = Font(name=ARIAL, size=9, bold=True, color="FFFFFF")
FILL_IN = PatternFill("solid", fgColor="FFF2CC")
FILL_HEAD = PatternFill("solid", fgColor="1F3864")
FILL_SEC = PatternFill("solid", fgColor="D9E1F2")
FILL_TOT = PatternFill("solid", fgColor="F2F2F2")
FILL_KPI = PatternFill("solid", fgColor="EDF3FA")
NAT_FILL = {  # natura → (colore, etichetta della legenda)
    "V": ("C6EFCE", "fonte"), "S": ("C6EFCE", "fonte"), "B": ("C6EFCE", "fonte"),
    "P": ("FCE4D6", "ipotesi proposta"), "PROP": ("FCE4D6", "ipotesi proposta"), "D": ("FCE4D6", "decisione aperta"),
    "R": ("DDEBF7", "roadmap"), "ILL": ("E4DFEC", "illustrativo"), "DV": ("FFEB9C", "da validare"),
    "0S": ("EDEDED", "zero scelto"), "DS": ("FFC7CE", "da stimare"), "CAL5": ("EDEDED", "calcolato"),
}
THIN = Side(style="thin", color="BFBFBF")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)

FMT_EUR = '#,##0;(#,##0);"–"'
FMT_EUR2 = '#,##0.00;(#,##0.00);"–"'
FMT_NUM = '#,##0.0;(#,##0.0);"–"'
FMT_NUM2 = '#,##0.00;(#,##0.00);"–"'
FMT_INT = '#,##0;(#,##0);"–"'
FMT_PCT = '0.0%;(0.0%);"–"'
FMT_PCT2 = '0.00%;(0.00%);"–"'
FMT_X = '0.00"x"'
FMT_M = '"m"0'
FMT_GEN = "General"


def style(c, font=F_BASE, fill=None, fmt=None, align=None, border=None):
    c.font = font
    if fill:
        c.fill = fill
    if fmt:
        c.number_format = fmt
    if align:
        c.alignment = align
    if border:
        c.border = border
    return c


def q(s):
    """Stringa per una formula: virgolette raddoppiate."""
    return '"' + str(s).replace('"', '""') + '"'


# =========================================================================== fonti
class Fonti:
    """Letture da 03_costi_dati.csv, 04_input.toml e 05_input.toml (nessun valore ricopiato a mano)."""

    def __init__(self):
        self.C = M4.Costi()
        self.rows = self.C.rows
        with open(os.path.join(HERE, "04_input.toml"), "rb") as f:
            self.raw4 = tomllib.load(f)
        self.raw5 = M5.leggi_file()
        self.p4, self.p5 = {}, {}
        for sc in SCEN:
            p5, passo4, sov4 = M5.carica5(sc)
            self.p5[sc] = p5
            self.p4[sc] = M4.carica_input(passo4, sovrascrivi=sov4)
        self.dict5 = M5.carica5("base", livello="dizionario")[0]
        self.dict4 = M4.carica_input(None)

    def r(self, i, **f):
        return self.C._r(i, **f)[0]

    def base(self, i, **f):
        return float(self.r(i, **f)["base"])

    def fonte(self, i, **f):
        r = self.r(i, **f)
        return f"{r['fonte']} ({r['data_fonte']}) · natura {r['natura']}"

    def curva(self, i, opzione=None):
        rows = [r for r in self.rows if r["id"] == i and (opzione is None or r["opzione"] == opzione)]
        return sorted((float(r["punto"]), float(r["base"])) for r in rows)


# =========================================================================== workbook e nomi
class Libro:
    def __init__(self):
        self.wb = Workbook()
        self.wb.remove(self.wb.active)
        self.nomi = {}

    def foglio(self, nome, tab=None):
        ws = self.wb.create_sheet(nome)
        ws.sheet_view.showGridLines = False
        ws.sheet_properties.tabColor = tab
        return ws

    def nome(self, n, ws, ref):
        """Nome definito (riferimento assoluto)."""
        assert n not in self.nomi, n
        self.nomi[n] = f"'{ws.title}'!{ref}"
        self.wb.defined_names[n] = DefinedName(n, attr_text=self.nomi[n])


# =========================================================================== input
def _leaf(p, k):
    x = p.get(k, {})
    return x if isinstance(x, dict) else {"v": x}


def L4(k, sub=None, conv=None):
    def f(sc, F):
        x = _leaf(F.p4[sc], k)
        v = x.get("v")
        if sub is not None and v is not None:
            v = v.get(sub) if isinstance(v, dict) else None
        if conv and v is not None:
            v = conv(v)
        return v, x.get("n", "?"), x.get("nota", "")
    return f


def L5(k, sub=None, conv=None):
    def f(sc, F):
        x = _leaf(F.p5[sc], k)
        v = x.get("v")
        if sub is not None and v is not None:
            v = v.get(sub) if isinstance(v, dict) else None
        if conv and v is not None:
            v = conv(v)
        return v, x.get("n", "?"), x.get("nota", "")
    return f


def K(v, n, nota=""):
    return lambda sc, F: (v, n, nota)


SINO = lambda b: "si" if b else "no"


def _cop(att, fase, src):
    """Quota di copertura dalla lista di fasi di COP_<att> (05_input.toml)."""
    mappa = {"R": {"SVI": "full-stack senior", "SRE": "DevOps/SRE senior", "MLO": "DevOps/SRE senior",
                   "ONB": "data ops / onboarding", "AST": "assistenza clienti", "VEN": "commerciale SDR"}[att],
             "E": "esterna", "F": "founder", "N": "non_retribuita"}[src]
    key = {"SVI": "COP_SVILUPPO", "SRE": "COP_SRE", "MLO": "COP_MLOPS", "ONB": "COP_ONBOARDING",
           "AST": "COP_ASSISTENZA", "VEN": "COP_VENDITA"}[att]

    def f(sc, F):
        x = _leaf(F.p5[sc], key)
        fasi = x.get("v") or []
        if fase == 2 and len(fasi) < 2:
            fasi = fasi[:1]
        fz = fasi[min(fase, len(fasi)) - 1] if fasi else {"quote": {}}
        return float(fz["quote"].get(mappa, 0.0)), x.get("n", "?"), x.get("nota", "")
    return f


def _cop_soglia(att):
    key = {"SVI": "COP_SVILUPPO", "SRE": "COP_SRE", "MLO": "COP_MLOPS", "ONB": "COP_ONBOARDING",
           "AST": "COP_ASSISTENZA", "VEN": "COP_VENDITA"}[att]

    def f(sc, F):
        x = _leaf(F.p5[sc], key)
        fasi = x.get("v") or []
        v = fasi[1].get("dal_studi", 0) if len(fasi) > 1 else "—"
        return v, x.get("n", "?"), "studi serviti da cui vale la fase 2 (non reversibile); — = nessuna fase 2"
    return f


def _stack(i):
    def f(sc, F):
        x = _leaf(F.p5[sc], "TEC_AI_PIANO")
        v = x["v"]
        return (v[i][1] if len(v) > i else "—"), x["n"], x.get("nota", "")
    return f


def _stack_da(i, default):
    def f(sc, F):
        x = _leaf(F.p5[sc], "TEC_AI_PIANO")
        v = x["v"]
        return (v[i][0] if len(v) > i else default), x["n"], "mese del piano oppure «lancio»"
    return f


def _cambio(campo, default):
    def f(sc, F):
        x = _leaf(F.p5[sc], "TEC_CAMBIO")
        v = x["v"]
        if v == "nessuno":
            return {"attivo": "no", "mese": default, "dest": "AWS_MILANO"}[campo], x["n"], "nessun cambio nella base"
        return {"attivo": "si", "mese": v["mese"], "dest": v["destinazione"]}[campo], x["n"], ""
    return f


def _mai(k, campo, default, p=5):
    def f(sc, F):
        x = _leaf((F.p5 if p == 5 else F.p4)[sc], k)
        v = x.get("v")
        if campo == "attivo":
            return ("no" if v == "mai" else "si"), x["n"], x.get("nota", "")
        return (default if v == "mai" else v), x["n"], "usato solo se attivo"
    return f


def _rampa_offset(sc, F):
    """Il passo 5 sposta la rampa del passo 4 con il lancio: inizio effettivo = lancio + (inizio − lancio dell'esempio 4)."""
    r = F.p4[sc]
    v = r["ACQ_RAMPA"]["v"]["inizio"] - (r["PIL_INIZIO"]["v"] + r["PIL_DURATA"]["v"])
    return v, r["ACQ_RAMPA"].get("n", "?"), "passo 4: inizio della rampa − (inizio + durata del pilota illustrativo)"


# (sezione, id, etichetta, unità, estrattore, formato, opzioni)
# opzioni: lista per il menu a tendina, oppure None
MAIN, ADV = "principale", "avanzato"
INPUTS = [
    (MAIN, "A. Calendario e raccolta", None),
    ("CAL_ANNO", "Anno di inizio del piano (il mese 1 è sempre gennaio)", "anno",
     L4("CAL_INIZIO", conv=lambda v: int(str(v)[:4])), FMT_GEN, None),
    ("FIN_RACC_MESE", "Mese di disponibilità della raccolta (inizio dello sviluppo retribuito)", "mese del piano", L5("FIN_RACC_MESE"), FMT_GEN, None),
    ("CAL_LANCIO_RITARDO", "Ritardo del lancio rispetto al calendario calcolato", "mesi", L5("CAL_LANCIO_RITARDO"), FMT_GEN, None),
    (MAIN, "B. Prezzo, mix e contratto", None),
    ("PRZ_POLTRONA", "Prezzo di listino", "€/poltrona/mese", L4("PRZ_POLTRONA"), FMT_EUR2, None),
    ("CLI_MIX_1", "Mix nuovi studi: 1 poltrona", "quota", L4("CLI_MIX", "1"), FMT_PCT, None),
    ("CLI_MIX_2", "Mix nuovi studi: 2 poltrone", "quota", L4("CLI_MIX", "2"), FMT_PCT, None),
    ("CLI_MIX_3", "Mix nuovi studi: 3 poltrone", "quota", L4("CLI_MIX", "3"), FMT_PCT, None),
    ("CON_DURATA", "Durata dell'impegno contrattuale", "mesi", L4("CON_MIX", conv=lambda v: v[0]["durata"]), FMT_GEN, [1, 12, 24, 36]),
    ("CON_FATT", "Periodicità di fatturazione (anticipata)", "mesi", L4("CON_MIX", conv=lambda v: v[0]["fatturazione"]), FMT_GEN, [1, 3, 12]),
    ("CON_MAGG", "Maggiorazione della combinazione contrattuale", "quota", L4("CON_MIX", conv=lambda v: v[0]["maggiorazione"]), FMT_PCT, None),
    (MAIN, "C. Acquisizioni, rinnovi e piloti", None),
    ("ACQ_RAMPA_OFFSET", "Rampa firme: prime firme dopo il lancio (0 = nel mese del lancio)", "mesi", _rampa_offset, FMT_GEN, None),
    ("ACQ_RAMPA_INIZIALE", "Rampa firme: contratti al primo mese", "studi/mese", L4("ACQ_RAMPA", "iniziale"), FMT_NUM, None),
    ("ACQ_RAMPA_CRESCITA", "Rampa firme: crescita mensile", "quota/mese", L4("ACQ_RAMPA", "crescita"), FMT_PCT, None),
    ("ACQ_RAMPA_TETTO", "Rampa firme: tetto", "studi/mese", L4("ACQ_RAMPA", "tetto"), FMT_NUM, None),
    ("REN_TASSO", "Tasso di rinnovo alla scadenza", "quota", L4("REN_TASSO"), FMT_PCT, None),
    ("CES_ANNUA", "Cessazioni durante l'impegno", "quota/anno", L4("CES_ANNUA"), FMT_PCT, None),
    ("PIL_N", "Studi pilota", "studi", L4("PIL_N"), FMT_GEN, None),
    ("PIL_PREZZO", "Quota del listino pagata in pilota", "quota", L4("PIL_PREZZO"), FMT_PCT, None),
    ("PIL_CONV", "Piloti che diventano clienti", "quota", L4("PIL_CONV"), FMT_PCT, None),
    (MAIN, "D. Referral", None),
    ("REF_ATTIVO", "Referral attivo", "si/no", L4("REF_ATTIVO", conv=SINO), FMT_GEN, ["si", "no"]),
    ("REF_QUOTA", "Quota dei nuovi contratti da referral", "quota", L4("REF_QUOTA"), FMT_PCT, None),
    ("REF_SCONTO_PCT", "Premio al presentatore: sconto", "quota del canone", L4("REF_SCONTO", "pct"), FMT_PCT, None),
    ("REF_SCONTO_MESI", "Premio al presentatore: durata", "mesi", L4("REF_SCONTO", "mesi"), FMT_GEN, None),
    ("REF_APPLICAZIONE", "Applicazione del premio", "regola", L4("REF_APPLICAZIONE"), FMT_GEN,
     ["credito_rinnovo", "fatture_successive", "rimborso"]),
    (MAIN, "E. Utilizzo AI e infrastruttura", None),
    ("TEC_AI_VOL_MOLT", "Moltiplicatore dei volumi d'uso", "×", L4("TEC_AI_VOL_MOLT"), FMT_NUM2, None),
    ("TEC_AI_PREZZO_MOLT", "Moltiplicatore dei listini AI", "×", L5("TEC_AI_PREZZO_MOLT"), FMT_NUM2, None),
    ("TEC_AI_STACK1", "Stack AI iniziale (dal mese 1)", "stack", _stack(0), FMT_GEN, ["A1", "A2", "A3", "B1", "B2"]),
    ("TEC_AI_STACK2", "Secondo stack AI («—» = nessuno)", "stack", _stack(1), FMT_GEN, ["—", "A1", "A2", "A3", "B1", "B2"]),
    ("TEC_AI_STACK2_DA", "Secondo stack: dal mese («lancio» o numero)", "mese", _stack_da(1, "lancio"), FMT_GEN, None),
    ("TEC_AI_STACK3", "Terzo stack AI («—» = nessuno)", "stack", _stack(2), FMT_GEN, ["—", "A1", "A2", "A3", "B1", "B2"]),
    ("TEC_AI_STACK3_DA", "Terzo stack: dal mese (numero)", "mese", _stack_da(2, 49), FMT_GEN, None),
    ("TEC_CLOUD", "Provider cloud", "provider", L5("TEC_CLOUD"), FMT_GEN,
     ["OVH_HDS", "SCALEWAY_HDS", "AWS_MILANO", "AWS_SOVEREIGN", "HETZNER_CNPG", "RENDER_SUPABASE"]),
    ("TEC_CAMBIO_ATTIVO", "Cambio di provider in corsa", "si/no", _cambio("attivo", 36), FMT_GEN, ["si", "no"]),
    ("TEC_CAMBIO_MESE", "Cambio di provider: mese", "mese", _cambio("mese", 36), FMT_GEN, None),
    ("TEC_CAMBIO_DEST", "Cambio di provider: destinazione", "provider", _cambio("dest", 36), FMT_GEN,
     ["OVH_HDS", "SCALEWAY_HDS", "AWS_MILANO", "AWS_SOVEREIGN", "HETZNER_CNPG", "RENDER_SUPABASE"]),
    ("TEC_FISCALE_WS", "WS Tessera Sanitaria diretto (E-31)", "si/no", _mai("TEC_FISCALE_WS_DAL", "attivo", 37), FMT_GEN, ["si", "no"]),
    ("TEC_FISCALE_WS_DAL", "WS TS diretto: dal mese", "mese", _mai("TEC_FISCALE_WS_DAL", "mese", 37), FMT_GEN, None),
    (MAIN, "F. Servizi accessori", None),
    ("SRV_WA", "WhatsApp", "modalità", L4("SRV_WA"), FMT_GEN, ["incluso", "addon", "consumo", "diretto", "non_attivo"]),
    ("SRV_FEA", "Firma elettronica avanzata (FEA)", "modalità", L4("SRV_FEA"), FMT_GEN, ["incluso", "addon", "consumo", "diretto", "non_attivo"]),
    ("SRV_CONSERV", "Conservazione a norma", "modalità", L4("SRV_CONSERV"), FMT_GEN, ["incluso", "addon", "consumo", "diretto", "non_attivo"]),
    ("SRV_MIG", "Migrazione dei dati", "modalità", L4("SRV_MIG"), FMT_GEN, ["incluso", "pagamento"]),
    ("SRV_FEA_WHOLESALE", "FEA dal fornitore wholesale (richiede E-31 prima)", "si/no", _mai("SRV_FEA_WHOLESALE_DAL", "attivo", 37, p=4), FMT_GEN, ["si", "no"]),
    ("SRV_FEA_WHOLESALE_DAL", "FEA wholesale: dal mese", "mese", _mai("SRV_FEA_WHOLESALE_DAL", "mese", 37, p=4), FMT_GEN, None),
    (MAIN, "G. Personale e compensi", None),
    ("FON_N", "Founder retribuiti dopo la raccolta", "persone", L5("FON_N"), FMT_GEN, None),
    ("FON_COMP", "Compenso per founder (costo per la società)", "€/mese", L5("FON_COMP"), FMT_EUR, None),
    ("FON_REGIME", "Regime dei compensi", "regime", L5("FON_REGIME"), FMT_GEN, ["amministratore", "dipendente"]),
    ("FON_CAPACITA_FTE", "Capacità di lavoro per founder usabile dalle coperture", "FTE", L5("FON_CAPACITA_FTE"), FMT_NUM2, None),
    ("FON_IMP_RND", "Compensi non usati dalle coperture: quota a sviluppo", "quota", L5("FON_IMPUTAZIONE", conv=lambda v: v.get("rnd", 0.0)), FMT_PCT, None),
    ("FON_IMP_VENDITA", "… quota a vendita", "quota", L5("FON_IMPUTAZIONE", conv=lambda v: v.get("vendita", 0.0)), FMT_PCT, None),
    ("FON_IMP_GEA", "… quota a G&A", "quota", L5("FON_IMPUTAZIONE", conv=lambda v: v.get("gea", 0.0)), FMT_PCT, None),
    ("SVI_FTE", "Capacità di sviluppo fino al lancio", "FTE", L5("SVI_FTE"), FMT_NUM2, None),
    ("SVI_FTE_POST", "Capacità di sviluppo dopo il lancio", "FTE", L5("SVI_FTE_POST"), FMT_NUM2, None),
    (MAIN, "H. Spesa commerciale", None),
    ("ACQ_FISSO", "Marketing fisso (da ACQ_LAG mesi prima del lancio)", "€/mese", L5("ACQ_FISSO"), FMT_EUR, None),
    ("ACQ_CAC_VAR", "Costo esterno per contratto non da referral", "€/contratto", L5("ACQ_CAC_VAR"), FMT_EUR, None),
    ("CAN_DEMO_PER_FIRMA", "Demo per contratto firmato", "demo", L5("CAN_DEMO_PER_FIRMA"), FMT_NUM, None),
    ("ACQ_LAG", "Anticipo della spesa commerciale sulla firma", "mesi", L5("ACQ_LAG"), FMT_GEN, None),
    (MAIN, "I. Capitale e riserva", None),
    ("FIN_MODO", "Modalità: fabbisogno (calcola K) o capitale disponibile (tranche)", "modalità", K("fabbisogno", "D", "05 §6"), FMT_GEN,
     ["fabbisogno", "capitale disponibile"]),
    ("FIN_RISERVA_CRITERIO", "Riserva: criterio", "criterio", L5("FIN_RISERVA", "criterio"), FMT_GEN, ["mesi_uscite", "importo"]),
    ("FIN_RISERVA_MESI", "Riserva: mesi di uscite lorde medie", "mesi", L5("FIN_RISERVA", "mesi"), FMT_GEN, None),
    ("FIN_RISERVA_EUR", "Riserva: importo (solo criterio «importo»)", "€", K(None, "DS", "solo con criterio importo"), FMT_EUR, None),
    ("FIN_T1_MESE", "Capitale disponibile: tranche 1, mese", "mese", K(1, "ILL", "solo in modalità capitale disponibile"), FMT_GEN, None),
    ("FIN_T1_EUR", "Capitale disponibile: tranche 1, importo", "€", K(1500000, "ILL", "importo di prova, non una raccolta decisa"), FMT_EUR, None),
    ("FIN_T2_MESE", "Tranche 2, mese", "mese", K(13, "0S", ""), FMT_GEN, None),
    ("FIN_T2_EUR", "Tranche 2, importo (0 = nessuna)", "€", K(0, "0S", ""), FMT_EUR, None),
    ("FIN_T3_MESE", "Tranche 3, mese", "mese", K(25, "0S", ""), FMT_GEN, None),
    ("FIN_T3_EUR", "Tranche 3, importo (0 = nessuna)", "€", K(0, "0S", ""), FMT_EUR, None),
    # ------------------------------------------------------------------ avanzati
    (ADV, "J. Calendario e sviluppo", None),
    ("CAL_M1_MIN_MESI", "Durata minima di M1", "mesi", L5("CAL_M1_MIN_MESI"), FMT_GEN, None),
    ("CAL_M2_MIN_MESI", "Durata minima di M2", "mesi", L5("CAL_M2_MIN_MESI"), FMT_GEN, None),
    ("CAL_PIL_DURATA_MIN", "Durata minima del pilota prima del lancio", "mesi", L5("CAL_PIL_DURATA_MIN"), FMT_GEN, None),
    ("CAL_LANCIO_MODO", "Lancio calcolato o inserito", "modo", L5("CAL_LANCIO_MODO"), FMT_GEN, ["calcolato", "inserito"]),
    ("CAL_LANCIO_MESE", "Lancio inserito: mese", "mese", L5("CAL_LANCIO_MESE"), FMT_GEN, None),
    ("SVI_EFFORT_BASE", "Metodo di sviluppo", "metodo", L5("SVI_EFFORT_BASE"), FMT_GEN, ["AI-assistito", "classico"]),
    ("SVI_RANGE", "Punto del range di effort", "punto", L5("SVI_RANGE"), FMT_GEN, ["min", "base", "max"]),
    ("SVI_EFFORT_MOLT", "Moltiplicatore dell'effort", "×", L5("SVI_EFFORT_MOLT"), FMT_NUM2, None),
    ("SVI_E14", "E-14 pseudonimizzazione in M2", "si/no", L5("SVI_E14"), FMT_GEN, ["si", "no"]),
    ("SVI_EVENTI", "Eventi tecnici (E-04, E-20, E-31, E-34, cambio)", "copertura", L5("SVI_EVENTI"), FMT_GEN, ["capacita", "esterna"]),
    ("SVI_E04_SOGLIA", "E-04 (Valkey e replica): studi serviti", "studi", L5("SVI_E04_SOGLIA"), FMT_GEN, None),
    ("SVI_E34_MESI", "E-34 adapter on-premise: mesi dopo il lancio", "mesi", L5("SVI_E34_MESI"), FMT_GEN, None),
    ("SVI_CAPITALIZZA", "Capitalizzare lo sviluppo fino al lancio", "si/no", L5("SVI_CAPITALIZZA"), FMT_GEN, ["si", "no"]),
    ("SVI_VITA_UTILE", "Vita utile dello sviluppo capitalizzato", "anni", L5("SVI_VITA_UTILE"), FMT_GEN, None),
    ("TEC_MDR", "Scenario dispositivo medico classe IIa", "si/no", L5("TEC_MDR"), FMT_GEN, ["si", "no"]),
    ("MDR_DURATA", "Durata del percorso MDR", "mesi", L5("MDR_DURATA"), FMT_GEN, None),
    (ADV, "K. Clienti, incassi e prova", None),
    ("PRZ_POLT_FATT", "Poltrone fatturate / poltrone", "×", L4("PRZ_POLT_FATT"), FMT_NUM2, None),
    ("PRZ_RINNOVO", "Variazione di prezzo a ogni rinnovo", "quota", L4("PRZ_RINNOVO"), FMT_PCT, None),
    ("CHURN_MENS", "Disdette mensili (solo impegno di 1 mese)", "quota/mese", L4("CHURN_MENS"), FMT_PCT, None),
    ("ONB_GO_LIVE", "Settimane fra firma e go-live", "settimane", L4("ONB_GO_LIVE"), FMT_GEN, None),
    ("RIMB_PROVA", "Giorni di recesso con rimborso integrale", "giorni", L4("RIMB_PROVA"), FMT_GEN, None),
    ("RIMB_PROVA_QUOTA", "Nuovi studi che recedono nella prova", "quota", L4("RIMB_PROVA_QUOTA"), FMT_PCT, None),
    ("INC_GIORNI", "Giorni dalla scadenza della fattura all'incasso", "giorni", L4("INC_GIORNI"), FMT_GEN, [0, 30, 60, 90]),
    ("INC_INSOLUTI", "Quota non incassata delle fatture", "quota", L4("INC_INSOLUTI"), FMT_PCT, None),
    ("INC_PERDITA_MESI", "Mesi da scaduto a perdita", "mesi", L4("INC_PERDITA_MESI"), FMT_GEN, None),
    ("IVA_INSOLUTI_RECUPERO", "Recupero IVA sulle perdite (nota di variazione)", "si/no", L4("IVA_INSOLUTI_RECUPERO"), FMT_GEN, ["si", "no"]),
    ("SCO_LANCIO_PCT", "Sconto di lancio", "quota", L4("SCO_LANCIO", "pct"), FMT_PCT, None),
    ("SCO_LANCIO_MESI", "Sconto di lancio: mesi", "mesi", L4("SCO_LANCIO", "mesi"), FMT_GEN, None),
    ("SCO_LANCIO_DA", "Sconto di lancio: contratti iniziati dal mese", "mese", L4("SCO_LANCIO", "da"), FMT_GEN, None),
    ("SCO_LANCIO_A", "… al mese", "mese", L4("SCO_LANCIO", "a"), FMT_GEN, None),
    (ADV, "L. Referral: regole di dettaglio", None),
    ("REF_SOVRAPPOSIZIONE", "Più premi sullo stesso presentatore", "regola", L4("REF_SOVRAPPOSIZIONE"), FMT_GEN, ["banca", "finestre"]),
    ("REF_DECORRENZA", "Maturazione del premio", "regola", L4("REF_DECORRENZA"), FMT_GEN, ["firma", "attivazione", "fine_prova", "permanenza"]),
    ("REF_PERMANENZA_MESI", "Mesi di permanenza (solo «permanenza»)", "mesi", L4("REF_PERMANENZA_MESI"), FMT_GEN, None),
    ("REF_TETTO", "Premi per presentatore in 12 mesi (non applicato nel workbook: v. Controlli)", "premi", L4("REF_TETTO"), FMT_GEN, None),
    ("SRV_WA_PREZZO", "Prezzo WhatsApp (solo addon)", "€/studio/mese", L4("SRV_WA_PREZZO"), FMT_EUR2, None),
    ("SRV_FEA_PREZZO", "Prezzo FEA (solo addon)", "€/studio/mese", L4("SRV_FEA_PREZZO"), FMT_EUR2, None),
    ("SRV_CONSERV_PREZZO", "Prezzo conservazione (solo addon)", "€/studio/mese", L4("SRV_CONSERV_PREZZO"), FMT_EUR2, None),
    ("SRV_MIG_PREZZO", "Prezzo migrazione (solo pagamento)", "€/nuovo studio", L4("SRV_MIG_PREZZO"), FMT_EUR2, None),
    (ADV, "M. Risorse e personale", None),
    ("RIS_GG_MESE", "Giorni lavorativi al mese", "gg", L5("RIS_GG_MESE"), FMT_GEN, None),
    ("RIS_ORE_GG", "Ore per giorno", "h", L5("RIS_ORE_GG"), FMT_GEN, None),
    ("RIS_LAG_ASSUNZIONE", "Anticipo dell'assunzione sul carico", "mesi", L5("RIS_LAG_ASSUNZIONE"), FMT_GEN, None),
    ("RIS_TOLLERANZA", "Carico oltre la capacità prima di assumere", "FTE", L5("RIS_TOLLERANZA"), FMT_NUM2, None),
    ("RIS_MENSILITA", "Mensilità della RAL", "n", L5("RIS_MENSILITA"), FMT_GEN, [13, 14]),
    ("RIS_RITENUTE", "Ritenute del lavoratore (versate il mese dopo)", "quota", L5("RIS_RITENUTE"), FMT_PCT, None),
    ("RIS_SDR_VARIABILE", "Variabile SDR", "€/anno", L5("RIS_SDR_VARIABILE"), FMT_EUR, None),
    ("RIS_UTIL_FS", "Ore utili per FTE: full-stack", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["full-stack senior"]), FMT_PCT, None),
    ("RIS_UTIL_DEVOPS", "… DevOps/SRE", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["DevOps/SRE senior"]), FMT_PCT, None),
    ("RIS_UTIL_DATAOPS", "… data ops / onboarding", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["data ops / onboarding"]), FMT_PCT, None),
    ("RIS_UTIL_AST", "… assistenza clienti", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["assistenza clienti"]), FMT_PCT, None),
    ("RIS_UTIL_SDR", "… commerciale SDR", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["commerciale SDR"]), FMT_PCT, None),
    ("RIS_UTIL_FON", "… founder", "quota", L5("RIS_UTILIZZO", conv=lambda v: v["founder"]), FMT_PCT, None),
    ("RIS_NON_RETRIB_ORE", "Ore/mese di lavoro non retribuito disponibili", "h/mese", L5("RIS_NON_RETRIB_ORE"), FMT_GEN, None),
    ("RIS_ECCEDENZA", "Carico oltre la capacità coperta", "regola", L5("RIS_ECCEDENZA"), FMT_GEN, ["esterna", "blocco"]),
    ("AST_ORA_EXT", "Assistenza esterna", "€/h", L5("AST_ORA_EXT"), FMT_EUR2, None),
    ("AST_STRUMENTI", "Helpdesk per posto interno", "€/posto/mese", L5("AST_STRUMENTI"), FMT_EUR2, None),
    ("ONB_EXT_MAX_ORE", "Onboarding esterno acquistabile", "h/mese", L5("ONB_EXT_MAX_ORE"), FMT_GEN, None),
    (ADV, "N. G&A e compliance", None),
    ("GEA_COMMERCIALISTA", "Commercialista", "€/anno", L5("GEA_COMMERCIALISTA"), FMT_EUR, None),
    ("GEA_PAGHE", "Paghe", "€/cedolino/mese", L5("GEA_PAGHE"), FMT_EUR, None),
    ("GEA_BANCA", "Banca", "€/mese", L5("GEA_BANCA"), FMT_EUR, None),
    ("GEA_ASSICURAZIONI", "Assicurazioni generali", "€/anno", L5("GEA_ASSICURAZIONI"), FMT_EUR, None),
    ("GEA_LEGALE_RACCOLTA", "Legale della raccolta", "€/tranche", L5("GEA_LEGALE_RACCOLTA"), FMT_EUR, None),
    ("GEA_VARIE", "Varie", "quota delle G&A", L5("GEA_VARIE"), FMT_PCT, None),
    ("COP_TEST_SICUREZZA", "Test di sicurezza", "copertura", L5("COP_TEST_SICUREZZA"), FMT_GEN, ["esterna", "interna"]),
    ("COP_DPO", "DPO", "copertura", L5("COP_DPO"), FMT_GEN, ["esterna", "interna"]),
    ("COP_LEGALE", "Pareri legali di M1", "copertura", L5("COP_LEGALE"), FMT_GEN, ["esterna", "mista", "interna"]),
    ("CMP_DPO_SOGLIA", "DPO esterno da", "studi serviti", L5("CMP_DPO_SOGLIA"), FMT_GEN, None),
    ("CMP_RC_OLTRE_200", "Polizza RC oltre 200 studi", "€/anno", L5("CMP_RC_OLTRE_200"), FMT_EUR, None),
    ("CMP_ISO", "Certificazione ISO", "si/no", L5("CMP_ISO"), FMT_GEN, ["si", "no"]),
    ("TEC_GMAIL_READONLY", "Funzione Gmail (richiede Google CASA annuale)", "si/no", L5("TEC_GMAIL_READONLY"), FMT_GEN, ["si", "no"]),
    (ADV, "O. Tecnica, pagamenti, IVA e imposte", None),
    ("TEC_SUPPORTO_HDS", "Supporto HDS OVH (no ammesso solo fino a 50 studi)", "si/no", L5("TEC_SUPPORTO_HDS"), FMT_GEN, ["si", "no"]),
    ("TEC_AI_APPROV", "Approvazione OpenAI UE (A1/B1/B2)", "mese o «lancio»", L5("TEC_AI_APPROV"), FMT_GEN, None),
    ("FX_USD_EUR", "Cambio USD/EUR dei listini AI", "USD per €", L5("FX_USD_EUR"), FMT_NUM2, None),
    ("PAG_FORNITORI_MESI", "Pagamento dei fornitori", "mesi dopo", L5("PAG_FORNITORI_MESI"), FMT_GEN, [0, 1, 2, 3]),
    ("INC_METODO", "Metodo d'incasso", "metodo", L5("INC_METODO"), FMT_GEN, ["SDD", "carta", "bonifico"]),
    ("INC_BILLING", "Stripe Billing sulle fatture", "si/no", L5("INC_BILLING"), FMT_GEN, ["si", "no"]),
    ("IVA_LIQ", "Liquidazione IVA", "regime", L5("IVA_LIQ"), FMT_GEN, ["trimestrale_se_ammessa", "mensile"]),
    ("TAX_MODO", "Imposte sul reddito", "modo", L5("TAX_MODO"), FMT_GEN, ["calcolate", "0S"]),
    ("FIN_CASSA_INIZIALE", "Cassa iniziale (nessun apporto personale)", "€", L5("FIN_CASSA_INIZIALE"), FMT_EUR, None),
    ("LTV_ORIZZ", "Orizzonte dell'LTV", "mesi", L5("LTV_ORIZZ"), FMT_GEN, None),
    ("BREAKEVEN_MESI", "Mesi consecutivi per il pareggio EBITDA", "mesi", L5("BREAKEVEN_MESI"), FMT_GEN, None),
]

COP_ATT = [("SVI", "Sviluppo", "full-stack"), ("SRE", "Operations / SRE", "DevOps/SRE"), ("MLO", "MLOps (solo B2)", "DevOps/SRE"),
           ("ONB", "Onboarding", "data ops"), ("AST", "Assistenza", "assistenza clienti"), ("VEN", "Vendita (demo e chiusure)", "SDR")]
COP_SRC = [("R", "ruolo interno"), ("E", "esterna"), ("F", "founder"), ("N", "non retribuita")]


# =========================================================================== riferimenti fra fogli
class Reg:
    """Registro delle righe mensili: chiave → (foglio, riga, prima colonna del mese 1, ultimo mese).
    In modalità «dry» (prima passata, prima dell'allocazione) i riferimenti non ancora noti valgono segnaposto."""
    cur = None          # foglio in scrittura (per omettere il prefisso)
    righe = {}
    dry = False

    @classmethod
    def add(cls, key, ws, row, col0, last=H):
        assert key not in cls.righe, key
        cls.righe[key] = (ws, row, col0, last)


def _pref(ws):
    return "" if ws is Reg.cur else f"'{ws.title}'!"


def X(key, t, abs_row=False):
    """Cella della riga `key` al mese t (0 se t è fuori dall'orizzonte della riga)."""
    if Reg.dry and key not in Reg.righe:
        return "0"
    ws, r, c0, last = Reg.righe[key]
    if t < 1 or t > last:
        return "0"
    return f"{_pref(ws)}{CL(c0 + t - 1)}{'$' if abs_row else ''}{r}"


def XR(key, a=1, b=None):
    """Intervallo assoluto della riga `key` dai mesi a..b."""
    if Reg.dry and key not in Reg.righe:
        return "$A$1:$A$1"
    ws, r, c0, last = Reg.righe[key]
    b = last if b is None else b
    return f"{_pref(ws)}${CL(c0 + a - 1)}${r}:${CL(c0 + b - 1)}${r}"


def XI(key, idx):
    """Valore della riga `key` al mese calcolato `idx` (formula), 0 se fuori orizzonte."""
    if Reg.dry and key not in Reg.righe:
        return "0"
    ws, r, c0, last = Reg.righe[key]
    return f"IF(AND(({idx})>=1,({idx})<={last}),INDEX({XR(key)},{idx}),0)"


def XC(key, t):
    """Somma cumulata della riga `key` dal mese 1 al mese t."""
    if t < 1 or (Reg.dry and key not in Reg.righe):
        return "0"
    ws, r, c0, last = Reg.righe[key]
    return f"SUM({_pref(ws)}${CL(c0)}${r}:{CL(c0 + t - 1)}${r})"


# =========================================================================== interpolazioni (03 §3.1)
def interp(x, P, n, V, extrap=True):
    """Formula di interp_lin di 05_modello.py. x: espressione (meglio una cella); P: intervallo dei punti (1×n);
    V(k): valore al punto k (k espressione). Sotto il primo punto vale il primo; oltre l'ultimo estrapola o resta."""
    k = f"MATCH({x},{P},1)"
    p = lambda i: f"INDEX({P},{i})"
    last = (f"{V(n)}+({V(n)}-{V(n - 1)})*({x}-{p(n)})/({p(n)}-{p(n - 1)})" if extrap else V(n))
    mid = f"{V(k)}+({V(k + '+1')}-{V(k)})*({x}-{p(k)})/({p(k + '+1')}-{p(k)})"
    return f"IF({x}<={p(1)},{V(1)},IF({x}>={p(n)},{last},{mid}))"


# =========================================================================== foglio Costi e fonti
class Parametri:
    """Righe del CSV usate dal workbook: ogni riga ha min/base/max modificabili e un valore «in uso» con nome."""

    def __init__(self, lib, F):
        self.lib, self.F = lib, F
        self.ws = lib.foglio("Costi e fonti", "548235")
        self.row = 1
        self.cella = {}        # nome → riferimento assoluto della cella in uso

    def intest(self):
        ws = self.ws
        style(ws.cell(1, 1, "Costi e fonti"), F_TITLE)
        style(ws.cell(2, 1, "Parametri di costo letti da 03_costi_dati.csv (stesso id, voce, opzione e punto). Le colonne "
                            "min · base · max sono modificabili (celle gialle): il modello usa la colonna «in uso» (base, "
                            "oppure il punto del range scelto in SVI_RANGE per gli effort). Fonte, data e natura come nel CSV."), F_NOTE)
        ws.merge_cells("A2:M2")
        ws.row_dimensions[2].height = 30
        ws["A2"].alignment = Alignment(wrap_text=True, vertical="top")
        heads = ["Nome nel modello", "id CSV", "Voce", "Opzione", "Punto", "Unità", "min", "base", "max", "In uso", "Natura", "Fonte (data)", "URL"]
        for j, h in enumerate(heads, 1):
            style(ws.cell(4, j, h), F_WHITE, FILL_HEAD, align=Alignment(horizontal="center", vertical="center", wrap_text=True))
        for j, w in enumerate([22, 20, 42, 22, 9, 18, 10, 10, 10, 11, 8, 46, 28], 1):
            ws.column_dimensions[CL(j)].width = w
        ws.freeze_panes = "B5"
        self.row = 5

    def sez(self, txt):
        ws = self.ws
        for j in range(1, 14):
            ws.cell(self.row, j).fill = FILL_SEC
        style(ws.cell(self.row, 1, txt), F_SUB, FILL_SEC)
        self.row += 1

    def _num(self, x):
        try:
            return float(str(x).replace(",", "."))
        except ValueError:
            return x

    def riga(self, nome, rid, rango=False, valori=None, nota="", **f):
        """Una riga del CSV. valori: (min, base, max) numerici per i testi composti; rango: in uso = SVI_RANGE."""
        ws, i = self.ws, self.row
        r = self.F.r(rid, **f)
        style(ws.cell(i, 1, nome), F_BOLD)
        for j, k in ((2, "id"), (3, "voce"), (4, "opzione"), (5, "punto"), (6, "unita")):
            style(ws.cell(i, j, r[k]), F_BASE)
        mn, bs, mx = valori or (self._num(r["min"]), self._num(r["base"]), self._num(r["max"]))
        for j, v in ((7, mn), (8, bs), (9, mx)):
            c = ws.cell(i, j, v if v != "" else None)
            style(c, F_INPUT, FILL_IN, FMT_NUM2 if isinstance(v, float) and abs(v) < 100 else FMT_EUR2)
        if rango:
            f_ = f'=IF(SVI_RANGE="min",G{i},IF(SVI_RANGE="max",I{i},H{i}))'
        else:
            f_ = f"=H{i}"
        style(ws.cell(i, 10, f_), F_BOLD, fmt=FMT_NUM2 if isinstance(bs, float) and abs(bs) < 100 else FMT_EUR2)
        nat = r["natura"]
        style(ws.cell(i, 11, nat), F_BASE, PatternFill("solid", fgColor=NAT_FILL.get(nat, ("FFFFFF",))[0]),
              align=Alignment(horizontal="center"))
        style(ws.cell(i, 12, f"{r['fonte']} ({r['data_fonte']})" + (f" · {nota}" if nota else "")), F_NOTE)
        style(ws.cell(i, 13, r["url"] or None), F_NOTE)
        self.lib.nome(nome, ws, f"$J${i}")
        self.cella[nome] = f"'Costi e fonti'!$J${i}"
        self.row += 1
        return nome

    def curva(self, nome, rid, righe, punti, valore, tit):
        """Tabella di curve: righe (es. provider) × punti, valori collegati alle celle «in uso» dei parametri.
        Nomi: nome_PTS (punti), nome_VAL (valori), nome_KEY (etichette di riga)."""
        ws = self.ws
        i0 = self.row
        style(ws.cell(i0, 1, tit), F_BOLD)
        style(ws.cell(i0, 2, "punto →"), F_NOTE)
        for j, p in enumerate(punti):
            style(ws.cell(i0, 3 + j, p), F_BOLD, FILL_TOT, FMT_GEN, Alignment(horizontal="center"))
        for k, rr in enumerate(righe):
            style(ws.cell(i0 + 1 + k, 2, rr), F_BASE)
            for j, p in enumerate(punti):
                ref = valore(rr, p)
                style(ws.cell(i0 + 1 + k, 3 + j, f"={ref}" if ref else None), F_LINK, fmt=FMT_NUM2)
        n = len(punti)
        self.lib.nome(f"{nome}_PTS", ws, f"$C${i0}:${CL(2 + n)}${i0}")
        self.lib.nome(f"{nome}_VAL", ws, f"$C${i0 + 1}:${CL(2 + n)}${i0 + len(righe)}")
        self.lib.nome(f"{nome}_KEY", ws, f"$B${i0 + 1}:$B${i0 + len(righe)}")
        self.row = i0 + len(righe) + 2
        return n


def costruisci_parametri(lib, F):
    P = Parametri(lib, F)
    P.intest()
    rows = F.rows
    prov = ["OVH_HDS", "SCALEWAY_HDS", "AWS_MILANO", "AWS_SOVEREIGN", "HETZNER_CNPG", "RENDER_SUPABASE"]
    nomi = {}

    def rr(rid, **f):
        return [r for r in rows if r["id"] == rid and all(r[k] == v for k, v in f.items())]

    P.sez("1. Infrastruttura (T1) e SRE (T2)")
    for pv in prov:
        for r in rr("TEC_INFRA", opzione=pv):
            nomi[("INFRA", pv, r["punto"])] = P.riga(f"c_INFRA_{pv}_{r['punto']}", "TEC_INFRA", opzione=pv, punto=r["punto"])
    for pv in prov:
        for r in rr("TEC_SRE", opzione=pv):
            nomi[("SRE", pv, r["punto"])] = P.riga(f"c_SRE_{pv}_{r['punto']}", "TEC_SRE", opzione=pv, punto=r["punto"])
    for pv in prov:
        P.riga(f"c_EGRESS_{pv}", "TEC_EGRESS", opzione=pv)
    P.riga("c_SUPPORTO_HDS", "TEC_SUPPORTO_HDS")
    P.riga("c_INFRA_PRE_MESI", "TEC_INFRA_PRE_MESI")
    P.riga("c_CAMBIO_SOVRAPP", "TEC_CAMBIO_SOVRAPP")
    P.riga("c_DATI_STUDIO", "TEC_DATI_STUDIO")
    P.riga("c_CAMBIO_GG", "TEC_CAMBIO", nota="effort del cambio di provider (× SVI_EFFORT_MOLT)")
    P.riga("c_EFFORT_DELTA_AWS", "TEC_EFFORT_DELTA")
    P.sez("2. AI (T3): costo per studio, volumi, GPU, collaudo")
    for st in ("A1", "A2", "A3", "B1", "B2_VAR"):
        for d in (1, 2, 3):
            P.riga(f"c_AI_{st}_{d}", "TEC_AI_STUDIO", opzione=st, punto=f"{d} poltrone")
    for d in (1, 2, 3):
        for voce, k in (("visite/mese", "VIS"), ("audio/mese", "AUDIO")):
            P.riga(f"c_VOL_{k}_{d}", "TEC_AI_VOL", opzione=f"{d} poltrone", voce=f"Volume d'uso: {voce}")
    picco = rr("TEC_AI_PICCO")
    for r, k in zip(picco, ("Q_UP", "Q_TURNI", "BURST", "RTFX", "GG_OP", "RIDOND")):
        P.riga(f"c_PICCO_{k}", "TEC_AI_PICCO", opzione=r["opzione"])
    P.riga("c_B2_TRANS", "TEC_AI_B2_TRANSIZIONE")
    P.riga("c_GPU_IMPEGNO", "TEC_AI_GPU_IMPEGNO")
    P.riga("c_GPU_PREZZO", "TEC_AI_GPU_STT")
    P.riga("c_AI_VARIE_FISSO", "TEC_AI_VARIE", opzione="fisso")
    P.riga("c_AI_VARIE_STUDIO", "TEC_AI_VARIE", opzione="per studio")
    for r in rr("TEC_AI_MLOPS"):
        P.riga(f"c_MLOPS_{r['punto']}", "TEC_AI_MLOPS", punto=r["punto"])
    P.riga("c_AI_TEST_SVI", "TEC_AI_TEST", opzione="sviluppo")
    P.riga("c_AI_TEST_ESE", "TEC_AI_TEST", opzione="esercizio")
    P.sez("3. Connettori, documenti fiscali e servizi accessori (T4)")
    for r in rr("TEC_CONN_DOC"):
        P.riga(f"c_DOC_{r['punto']}", "TEC_CONN_DOC", punto=r["punto"])
    P.riga("c_DOC_VISITA", "TEC_CONN_DOC_VISITA")
    P.riga("c_QUOTA_STS", "TEC_CONN_QUOTE", opzione="STS")
    P.riga("c_TEST_DOC", "TEC_CONN_TEST", opzione="doc_produzione")
    P.riga("c_TEST_FEA", "TEC_CONN_TEST", opzione="fea_produzione")
    P.riga("c_TEST_WA", "TEC_CONN_TEST", opzione="whatsapp")
    P.riga("c_WA_UTILITY", "SRV_WA_TARIFFA", opzione="utility")
    P.riga("c_WS_MANUT", "TEC_CONN_WS_MANUT")
    P.riga("c_CASA", "TEC_CONN_CASA")
    P.riga("c_FEA_OPENAPI", "SRV_FEA_COSTO", opzione="Openapi")
    P.riga("c_FEA_WHOLESALE", "SRV_FEA_COSTO", opzione="wholesale (Namirial/Aruba)")
    P.riga("c_FEA_VISITA", "SRV_FEA_VOLUME")
    wa = [float(x.strip().replace(",", ".")) for x in F.r("SRV_WA_VOLUMI")["base"].split("/")]
    P.riga("c_WA_MSG_VISITA", "SRV_WA_VOLUMI", valori=(None, sum(wa), None), nota="somma utility + recall + service del testo composto")
    for d in (1, 2, 3):
        P.riga(f"c_WA_COSTO_{d}", "SRV_WA_COSTO", opzione=f"{d} poltrone")
    for r in rr("SRV_CONSERV_COSTO"):
        P.riga(f"c_CONSERV_{r['punto']}", "SRV_CONSERV_COSTO", punto=r["punto"])
    P.riga("c_MARKUP", "SRV_MARKUP")
    P.sez("4. Incassi, IVA e imposte (T12, T13)")
    P.riga("c_INC_SDD", "INC_COMM_SDD")
    car = M5.tariffa_incasso(F.r("INC_COMM_CARTA")["base"])
    P.riga("c_INC_CARTA_PCT", "INC_COMM_CARTA", valori=(None, car[0], None), nota="parte percentuale del testo «1,5% + 0,25»")
    P.riga("c_INC_CARTA_FISSO", "INC_COMM_CARTA", valori=(None, car[1], None), nota="parte fissa del testo «1,5% + 0,25»")
    P.riga("c_INC_BONIFICO", "INC_COMM_BONIFICO")
    P.riga("c_INC_BILLING", "INC_COMM_BILLING")
    P.riga("c_IVA", "IVA_ALIQUOTA")
    P.riga("c_IRES", "TAX_IRES")
    P.riga("c_IRAP", "TAX_IRAP")
    P.sez("5. Sviluppo: effort dei pacchetti (gg-persona; in uso = punto di SVI_RANGE)")
    for rid, k in (("SVI_M1", "M1"), ("SVI_M2", "M2"), ("SVI_M2_E19", "E19"), ("SVI_M2_E14", "E14"), ("SVI_M3_E04", "E04"),
                   ("SVI_M3_E20", "E20"), ("SVI_M3_E31", "E31"), ("SVI_M3_E34", "E34")):
        for op, s in (("AI-assistito", "AI"), ("classico", "CL")):
            P.riga(f"c_{k}_{s}", rid, rango=True, opzione=op)
    P.riga("c_SVI_MANUT", "SVI_MANUT")
    P.sez("6. Persone: retribuzioni, tariffe esterne, carichi per attività")
    for op, k in (("full-stack senior", "FS"), ("DevOps/SRE senior", "DO"), ("data ops / onboarding", "DATA"),
                  ("assistenza clienti", "AST"), ("commerciale SDR (fisso; variabile 5–8 k€)", "SDR")):
        P.riga(f"c_RAL_{k}", "RIS_RUOLI", opzione=op)
    for op, k in (("full-stack senior", "FS"), ("DevOps/SRE senior", "DO")):
        P.riga(f"c_EXT_GG_{k}", "RIS_COSTO_GG_EXT", opzione=op)
    P.riga("c_ONB_ORA_EXT", "ONB_ORA_EXT")
    P.riga("c_COSTO_AZIENDA", "RIS_COSTO_AZIENDA")
    P.riga("c_COEFF_GS", "RIS_COEFF_GS")
    P.riga("c_STRUMENTI", "RIS_STRUMENTI")
    for l in ("L1", "L2A", "L2B", "L2C"):
        P.riga(f"c_MIG_ORE_{l}", "ONB_MIG_ORE", opzione=l)
    for op, k in (("primi 50 nuovi studi", "0"), ("dal 51° nuovo studio", "1")):
        q = [float(x) / 100 for x in F.r("ONB_MIG_MIX", opzione=op)["base"].split("/")]
        for l, x in zip(("L1", "L2A", "L2B", "L2C"), q):
            P.riga(f"c_MIG_MIX{k}_{l}", "ONB_MIG_MIX", valori=(None, x, None), nota=f"quota {l} dal testo composto", opzione=op)
    P.riga("c_ONB_FORMAZIONE", "ONB_FORMAZIONE")
    P.riga("c_ONB_SETUP", "ONB_SETUP")
    ast = rr("AST_CARICO")
    i = P.row
    P.riga("c_AST_ANNO1", "AST_CARICO", valori=(float(ast[0]["min"]), float(ast[0]["base"]), float(ast[0]["max"])),
           nota="prima riga AST_CARICO: primo anno di vita dello studio")
    P.riga("c_AST_ANNI2", "AST_CARICO", valori=(float(ast[1]["min"]), float(ast[1]["base"]), float(ast[1]["max"])),
           nota="seconda riga AST_CARICO: anni 2 e successivi")
    P.riga("c_DEMO_ORE", "CAN_DEMO_ORE")
    P.riga("c_CHIUSURA_ORE", "CAN_CHIUSURA_ORE")
    P.sez("7. G&A (T10) e compliance (T11)")
    for k in ("GEA_COSTITUZIONE", "GEA_TASSA_LIBRI", "GEA_CCIAA", "GEA_SOFTWARE", "GEA_SEDE"):
        P.riga("c_" + k[4:], k)
    for k in ("01A", "01B", "02A", "02B", "03A", "03B"):
        P.riga(f"c_LEG_{k}", f"CMP_LEG_{k}")
    P.riga("c_TEST_INIZ", "CMP_TEST_INIZ")
    for rid, k in (("CMP_TEST_SICUREZZA", "SIC"), ("CMP_DPO", "DPO"), ("CMP_PRIVACY_MANUT", "PRV"), ("CMP_MANUT_FISC", "FIS")):
        for r in rr(rid):
            P.riga(f"c_{k}_{r['punto']}", rid, punto=r["punto"])
    P.riga("c_RC", "CMP_RC")
    for rid, k in (("CMP_MDR", "MDR"), ("CMP_ISO", "ISO")):
        r = F.r(rid)
        una, ann = zip(*[[float(x.replace(".", "")) for x in r[c].split(" + ")] for c in ("min", "base", "max")])
        P.riga(f"c_{k}_UNA", rid, valori=una, nota="parte una tantum del testo composto")
        P.riga(f"c_{k}_ANNUO", rid, valori=ann, nota="parte annua del testo composto")

    # ---------------------------------------------------------------- curve
    P.sez("8. Curve per numero di studi serviti (valori collegati alle righe sopra; interpolazione lineare 03 §3.1)")
    pts = lambda rid, op=None: [r["punto"] for r in rr(rid, **({"opzione": op} if op else {}))]
    p_inf = pts("TEC_INFRA", "OVH_HDS")
    for pv in prov:
        assert pts("TEC_INFRA", pv) == p_inf
    P.curva("cv_INFRA", "TEC_INFRA", prov, [int(p) for p in p_inf], lambda pv, p: f"c_INFRA_{pv}_{p}", "Infrastruttura €/mese")
    p_sre = pts("TEC_SRE", "OVH_HDS")
    for pv in prov:
        assert pts("TEC_SRE", pv) == p_sre
    P.curva("cv_SRE", "TEC_SRE", prov, [int(p) for p in p_sre], lambda pv, p: f"c_SRE_{pv}_{p}", "SRE FTE")
    P.curva("cv_EGRESS", "TEC_EGRESS", prov, ["€/GB"], lambda pv, p: f"c_EGRESS_{pv}", "Egress al cambio")
    P.curva("cv_DOC", "TEC_CONN_DOC", ["€/doc"], [int(p) for p in pts("TEC_CONN_DOC")], lambda _, p: f"c_DOC_{p}", "Documento fiscale")
    cp = [int(p) for p in pts("SRV_CONSERV_COSTO")]
    P.curva("cv_CONSERV", "SRV_CONSERV_COSTO", ["€/studio", "totale €"], cp,
            lambda k, p: f"c_CONSERV_{p}" if k == "€/studio" else f"c_CONSERV_{p}*{p}", "Conservazione (curva sui totali)")
    for rid, k in (("CMP_TEST_SICUREZZA", "SIC"), ("CMP_DPO", "DPO"), ("CMP_PRIVACY_MANUT", "PRV"), ("CMP_MANUT_FISC", "FIS")):
        P.curva(f"cv_{k}", rid, ["€/anno"], [int(p) for p in pts(rid)], lambda _, p, k=k: f"c_{k}_{p}", f"{rid} €/anno")
    st = ["A1", "A2", "A3", "B1", "B2"]
    P.curva("cv_AI", "TEC_AI_STUDIO", st, [1, 2, 3], lambda s, d: f"c_AI_{'B2_VAR' if s == 'B2' else s}_{d}",
            "AI €/studio/mese per poltrone (B2 = parte variabile)")
    ml = [r["punto"] for r in rr("TEC_AI_MLOPS")]
    P.curva("cv_MLOPS", "TEC_AI_MLOPS", ["€/mese"], [int(p) if p != "oltre" else 10 ** 9 for p in ml],
            lambda _, p: f"c_MLOPS_{'oltre' if p == 10 ** 9 else p}", "MLOps €/mese equivalenti fino a N studi")

    # ---------------------------------------------------------------- IVA dei fornitori
    P.sez("9. IVA sugli acquisti per categoria (05_input.toml IVA_FORNITORI): it22 detraibile · rc inversione contabile · fuori campo")
    iv = F.p5["base"]["IVA_FORNITORI"]["v"]
    i0 = P.row
    dv = DataValidation(type="list", formula1='"it22,rc,fuori"', allow_blank=False)
    P.ws.add_data_validation(dv)
    for k, (cat, v) in enumerate(iv.items()):
        style(P.ws.cell(i0 + k, 2, cat), F_BASE)
        c = style(P.ws.cell(i0 + k, 10, v), F_INPUT, FILL_IN, align=Alignment(horizontal="center"))
        dv.add(c)
    lib.nome("IVA_CAT_KEY", P.ws, f"$B${i0}:$B${i0 + len(iv) - 1}")
    lib.nome("IVA_CAT_VAL", P.ws, f"$J${i0}:$J${i0 + len(iv) - 1}")
    P.row = i0 + len(iv) + 1
    P.iva_cat = list(iv)
    return P


# =========================================================================== foglio Input
SCEN_OPZ = ["Prudente", "Base", "Espansivo", "Personalizzato"]


def righe_coperture():
    out = [(ADV, "P. Coperture delle attività (quote per fonte; fase 2 dalla soglia di studi serviti, non reversibile)", None)]
    for a, nome, ruolo in COP_ATT:
        out.append((f"COP_{a}_SOGLIA", f"{nome}: fase 2 da (studi serviti; — = nessuna fase 2)", "studi", _cop_soglia(a), FMT_GEN, None))
        for fase in (1, 2):
            for s, sn in COP_SRC:
                lab = f"{nome}, fase {fase}: quota {sn}" + (f" ({ruolo})" if s == "R" else "")
                out.append((f"COP_{a}_{fase}{s}", lab, "quota", _cop(a, fase, s), FMT_PCT, None))
    return out


def costruisci_input(lib, F):
    ws = lib.foglio("Input", "C00000")
    style(ws.cell(1, 1, "Input del business plan"), F_TITLE)
    style(ws.cell(2, 1, "Scegli lo scenario nella cella gialla. Con «Personalizzato» il modello usa la colonna F, modificabile "
                        "(precompilata con la base); con gli altri scenari usa il set di valori del passo 5, che resta in sola "
                        "lettura. La colonna «In uso» è ciò che il modello calcola: «#N/D» = dato da stimare (DS) usato dal "
                        "modello, mai trasformato in zero."), F_NOTE)
    ws.merge_cells("A2:J2")
    ws.row_dimensions[2].height = 40
    ws["A2"].alignment = Alignment(wrap_text=True, vertical="top")
    style(ws.cell(4, 1, "Scenario attivo"), F_BOLD)
    c = style(ws.cell(4, 3, "Base"), Font(name=ARIAL, size=11, bold=True, color="0000FF"), FILL_IN,
              align=Alignment(horizontal="center"), border=BOX)
    ws.merge_cells("C4:D4")
    dv = DataValidation(type="list", formula1='"' + ",".join(SCEN_OPZ) + '"', allow_blank=False)
    ws.add_data_validation(dv)
    dv.add("C4")
    lib.nome("SCENARIO", ws, "$C$4")
    ws["F4"] = '=MATCH(SCENARIO,{"Prudente","Base","Espansivo","Personalizzato"},0)'
    style(ws["F4"], F_NOTE)
    style(ws.cell(4, 5, "indice"), F_NOTE)
    lib.nome("k_SCEN", ws, "$F$4")
    style(ws.cell(4, 7, "Il mese 1 del piano è sempre gennaio (anni del piano = anni solari: IVA, imposte, mensilità)."), F_NOTE)
    # legenda
    style(ws.cell(5, 1, "Legenda"), F_BOLD)
    leg = [("Modificabile", FILL_IN, F_INPUT), ("fonte (V, S, B)", PatternFill("solid", fgColor="C6EFCE"), F_BASE),
           ("ipotesi proposta (P, PROP, D)", PatternFill("solid", fgColor="FCE4D6"), F_BASE),
           ("illustrativo (ILL)", PatternFill("solid", fgColor="E4DFEC"), F_BASE), ("da validare (DV)", PatternFill("solid", fgColor="FFEB9C"), F_BASE),
           ("zero scelto (0S)", PatternFill("solid", fgColor="EDEDED"), F_BASE), ("da stimare (DS)", PatternFill("solid", fgColor="FFC7CE"), F_BASE),
           ("roadmap (R)", PatternFill("solid", fgColor="DDEBF7"), F_BASE)]
    for j, (t, fl, fo) in enumerate(leg):
        style(ws.cell(6, 2 + j, t), fo, fl, align=Alignment(horizontal="center", wrap_text=True), border=BOX)
    ws.row_dimensions[6].height = 24
    heads = ["ID", "Variabile", "Prudente", "Base", "Espansivo", "Personalizzato (modificabile)", "In uso", "Unità", "Natura", "Note e fonte"]
    for j, h in enumerate(heads, 1):
        style(ws.cell(8, j, h), F_WHITE, FILL_HEAD, align=Alignment(horizontal="center", vertical="center", wrap_text=True))
    ws.row_dimensions[8].height = 28
    for j, w in enumerate([24, 58, 12, 12, 12, 16, 14, 14, 8, 60], 1):
        ws.column_dimensions[CL(j)].width = w
    ws.freeze_panes = "C9"
    i = 9
    dv_cache = {}
    dv_q = DataValidation(type="decimal", operator="between", formula1="0", formula2="1", allow_blank=True,
                          error="Quota fra 0 e 1 (es. 0,85 = 85%)", errorTitle="Valore non valido", showErrorMessage=True)
    ws.add_data_validation(dv_q)
    righe = {}
    gruppo_avanzato = None
    for it in INPUTS + righe_coperture():
        if it[0] in (MAIN, ADV):
            if it[0] == ADV and gruppo_avanzato is None:
                gruppo_avanzato = i
                style(ws.cell(i, 1, "PARAMETRI AVANZATI"), Font(name=ARIAL, size=11, bold=True, color="FFFFFF"), PatternFill("solid", fgColor="7F7F7F"))
                for j in range(2, 11):
                    ws.cell(i, j).fill = PatternFill("solid", fgColor="7F7F7F")
                style(ws.cell(i, 2, "regole di dettaglio del passo 5: di norma non si cambiano per un confronto fra scenari"),
                      Font(name=ARIAL, size=9, italic=True, color="FFFFFF"), PatternFill("solid", fgColor="7F7F7F"))
                i += 1
            style(ws.cell(i, 1, it[1]), F_SUB, FILL_SEC)
            for j in range(2, 11):
                ws.cell(i, j).fill = FILL_SEC
            i += 1
            continue
        rid, lab, unit, ex, fmt, opz = it
        fmt = fmt.replace(';"–"', "") if isinstance(fmt, str) else fmt      # negli input lo zero si vede (zero scelto ≠ DS)
        vals = [ex(sc, F) for sc in SCEN]
        style(ws.cell(i, 1, rid), F_BOLD)
        style(ws.cell(i, 2, lab), F_BASE, align=Alignment(wrap_text=True, vertical="top"))
        for j, (v, n, nota) in enumerate(vals):
            vv = "DS" if v is None else v
            style(ws.cell(i, 3 + j, vv), F_SCEN, fmt=fmt, align=Alignment(horizontal="center"))
        vb = vals[1][0]
        c = style(ws.cell(i, 6, "DS" if vb is None else vb), F_INPUT, FILL_IN, fmt, Alignment(horizontal="center"), BOX)
        if opz:
            key = tuple(opz)
            if key not in dv_cache:
                d = DataValidation(type="list", formula1='"' + ",".join(str(o) for o in opz) + '"', allow_blank=True,
                                   error="Scegli un valore dall'elenco", errorTitle="Valore non valido", showErrorMessage=True)
                ws.add_data_validation(d)
                dv_cache[key] = d
            dv_cache[key].add(c)
        elif unit == "quota" and rid not in ("CON_MAGG", "PRZ_RINNOVO"):
            dv_q.add(c)
        g = (f'=IF(k_SCEN=4,IF(OR(F{i}="",F{i}="DS"),NA(),F{i}),'
             f'IF(INDEX(C{i}:E{i},k_SCEN)="DS",NA(),INDEX(C{i}:E{i},k_SCEN)))')
        style(ws.cell(i, 7, g), F_BOLD, fmt=fmt, align=Alignment(horizontal="center"), border=BOX)
        style(ws.cell(i, 8, unit), F_NOTE)
        nat = vals[1][1]
        style(ws.cell(i, 9, nat), F_BASE, PatternFill("solid", fgColor=NAT_FILL.get(nat, ("FFFFFF",))[0]), align=Alignment(horizontal="center"))
        note = vals[1][2]
        diff = [SCEN_LBL[sc] for sc, v in zip(SCEN, vals) if v[2] and v[2] != note]
        style(ws.cell(i, 10, note + (f" · varia per scenario ({', '.join(diff)})" if diff else "")), F_NOTE,
              align=Alignment(wrap_text=False))
        lib.nome(rid, ws, f"$G${i}")
        righe[rid] = i
        i += 1
    ws.conditional_formatting.add(f"G9:G{i}", FormulaRule(formula=["ISNA(G9)"], fill=PatternFill("solid", fgColor="FFC7CE")))
    if gruppo_avanzato:
        ws.row_dimensions.group(gruppo_avanzato + 1, i - 1, outline_level=1, hidden=False)
    style(ws.cell(i + 1, 1, "Combinazioni non implementate nel workbook (non selezionabili): più contratti nel mix, fatturazione "
                           "posticipata, canoni residui fatturati, rimborso pro quota, fatturazione dalla firma, acquisizione a "
                           "imbuto, rampa di attivazioni desiderate, canali diversi dal diretto, tetti di FTE, tetto dei premi "
                           "referral, proroga e premio al presentato, spese prima della raccolta, altre fonti, orizzonte ≠ 60 "
                           "mesi, inizio diverso da gennaio. Restano disponibili in 05_modello.py."), F_NOTE)
    ws.merge_cells(start_row=i + 1, start_column=1, end_row=i + 1, end_column=10)
    ws.row_dimensions[i + 1].height = 36
    ws.cell(i + 1, 1).alignment = Alignment(wrap_text=True, vertical="top")
    lib.input_righe = righe
    lib.input_fine = i
    return ws


# =========================================================================== fogli mensili
class Mensile:
    """Foglio con scalari (colonna «valore») e righe mensili (mesi 1..last dalla colonna col0).
    Le formule sono funzioni f(t) che restituiscono testo senza «=»; i riferimenti alle altre righe passano per X/XR/XI,
    risolti dopo l'allocazione di tutte le righe (riferimenti in avanti ammessi)."""

    def __init__(self, lib, ws, col0, last=H, row0=10, attr_cols=0, title="", note=""):
        self.lib, self.ws, self.col0, self.last, self.row0 = lib, ws, col0, last, row0
        self.items = []
        self.attr_cols = attr_cols
        self.title, self.note = title, note

    def sez(self, txt, liv=1):
        self.items.append(("sez", txt, liv))

    def nota(self, txt):
        self.items.append(("nota", txt))

    def scal(self, name, label, formula, unit="", fmt=FMT_GEN, note=""):
        self.items.append(("scal", name, label, formula, unit, fmt, note))

    def riga(self, key, label, fn, unit="€", fmt=FMT_EUR, tot="sum", bold=False, attr=None, note=""):
        self.items.append(("riga", key, label, fn, unit, fmt, tot, bold, attr or (), note))

    def T(self, t):
        return f"{CL(self.col0 + t - 1)}$4"

    def alloca(self):
        r = self.row0
        self.pos = []
        for it in self.items:
            self.pos.append(r)
            if it[0] == "riga":
                Reg.add(it[1], self.ws, r, self.col0, self.last)
            elif it[0] == "scal":
                self.lib.nome(it[1], self.ws, f"${CL(self.col0 - 1)}${r}")
            r += 1
        self.fine = r

    def scrivi(self):
        ws, c0 = self.ws, self.col0
        Reg.cur = ws
        style(ws.cell(1, 1, self.title), F_TITLE)
        style(ws.cell(2, 1, self.note), F_NOTE)
        # intestazioni dei mesi
        for t in range(1, self.last + 1):
            c = c0 + t - 1
            style(ws.cell(4, c, t), F_WHITE, FILL_HEAD, FMT_GEN, Alignment(horizontal="center"))
            style(ws.cell(5, c, f"A{(t - 1) // 12 + 1}" if t <= 60 else "oltre"), F_BOLD, FILL_TOT, align=Alignment(horizontal="center"))
            mm = ("gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic")[(t - 1) % 12]
            style(ws.cell(6, c, mm), F_NOTE, align=Alignment(horizontal="center"))
            ws.column_dimensions[CL(c)].width = 10
        style(ws.cell(4, 1, "mese del piano →"), F_NOTE)
        style(ws.cell(5, 1, "anno del piano →"), F_NOTE)
        style(ws.cell(6, 1, "mese di calendario →"), F_NOTE)
        for it, r in zip(self.items, self.pos):
            k = it[0]
            if k == "sez":
                fill = FILL_HEAD if it[2] == 0 else FILL_SEC
                fo = F_WHITE if it[2] == 0 else F_SUB
                for j in range(1, c0 + self.last):
                    ws.cell(r, j).fill = fill
                style(ws.cell(r, 2, it[1]), fo, fill)
            elif k == "nota":
                style(ws.cell(r, 2, it[1]), F_NOTE)
            elif k == "scal":
                _, name, label, formula, unit, fmt, note = it
                style(ws.cell(r, 1, name), F_NOTE)
                style(ws.cell(r, 2, label), F_BASE)
                style(ws.cell(r, 3, unit), F_NOTE)
                style(ws.cell(r, c0 - 1, "=" + formula), F_BOLD, FILL_KPI, fmt, Alignment(horizontal="right"), BOX)
                if note:
                    style(ws.cell(r, c0, note), F_NOTE)
            else:
                _, key, label, fn, unit, fmt, tot, bold, attr, note = it
                style(ws.cell(r, 1, key), F_NOTE)
                style(ws.cell(r, 2, label), F_BOLD if bold else F_BASE)
                style(ws.cell(r, 3, unit), F_NOTE)
                for j, a in enumerate(attr):
                    style(ws.cell(r, 4 + j, a), F_NOTE, align=Alignment(horizontal="center"))
                fo = F_BOLD if bold else F_BASE
                for t in range(1, self.last + 1):
                    f = fn(t)
                    v = ("=" + f) if isinstance(f, str) else f
                    style(ws.cell(r, c0 + t - 1, v), fo, fmt=fmt)
                if tot:
                    a, b = f"{CL(c0)}{r}", f"{CL(c0 + min(self.last, H) - 1)}{r}"
                    tf = {"sum": f"=SUM({a}:{b})", "last": f"={b}", "max": f"=MAX({a}:{b})", "min": f"=MIN({a}:{b})"}[tot]
                    style(ws.cell(r, c0 - 1, tf), F_BOLD, FILL_TOT, fmt)
                if note:
                    ws.cell(r, 2).comment = Comment(note, "Toof")
                if bold:
                    for j in range(2, c0 + self.last):
                        ws.cell(r, j).border = Border(top=THIN)
        ws.freeze_panes = ws.cell(7, c0)
        ws.column_dimensions["A"].width = 16
        ws.column_dimensions["B"].width = 52
        ws.column_dimensions["C"].width = 9
        ws.column_dimensions[CL(c0 - 1)].width = 13
        Reg.cur = None


# =========================================================================== coorti (matrici di supporto)
NR = H + 2                       # righe di coorte: 60 coorti dirette (mese di attivazione) + piloti in corso + piloti convertiti
I_PRE, I_CONV = H, H + 1
C0K = 16                         # colonna del mese 1 nel foglio Coorti (P)
PARAM = ["tipo", "ancora", "base_eta", "idoneo_dal", "n_rest", "n_rec", "fine_prova", "soglia_ces", "fine_esclusi", "gruppo",
         "prima_att", "att_mese", "fatt_rec_tot", "storno"]
PCOL = {k: 2 + j for j, k in enumerate(PARAM)}       # colonne B..N


class Coorti:
    def __init__(self, lib):
        self.lib = lib
        self.ws = lib.foglio("Coorti", "808080")
        self.blocchi = []
        self.pos = {}

    def blocco(self, nome, label, fn, last=H, fmt=FMT_NUM2):
        self.blocchi.append((nome, label, fn, last, fmt))

    def alloca(self):
        r = 10
        self.prow0 = r + 1                       # righe dei parametri
        r += NR + 3
        for nome, label, fn, last, fmt in self.blocchi:
            self.pos[nome] = (r + 1, last)
            r += NR + 3
        self.fine = r

    # riferimenti
    def p(self, k, i, absol=True):
        return f"${CL(PCOL[k])}${self.prow0 + i}"

    def P(self, k):
        """Colonna intera di un parametro (per SUMPRODUCT) con prefisso se serve."""
        pre = _pref(self.ws)
        return f"{pre}${CL(PCOL[k])}${self.prow0}:${CL(PCOL[k])}${self.prow0 + NR - 1}"

    def c(self, nome, i, t):
        r0, last = self.pos[nome]
        if t < 1 or t > last:
            return "0"
        return f"{_pref(self.ws)}{CL(C0K + t - 1)}{r0 + i}"

    def col(self, nome, t, i0=0, i1=NR - 1):
        """Colonna del mese t di un blocco (tutte le righe di coorte o un sottoinsieme)."""
        r0, last = self.pos[nome]
        cc = CL(C0K + t - 1)
        return f"{_pref(self.ws)}{cc}{r0 + i0}:{cc}{r0 + i1}"

    def riga(self, nome, i, a=1, b=None):
        r0, last = self.pos[nome]
        b = last if b is None else b
        return f"{_pref(self.ws)}${CL(C0K + a - 1)}{r0 + i}:${CL(C0K + b - 1)}{r0 + i}"

    def rng_idx(self, nome, i, a_expr, b_expr):
        """Intervallo della riga di coorte i dal mese a_expr al mese b_expr (espressioni): INDEX(..):INDEX(..)."""
        rr = self.riga(nome, i)
        return f"INDEX({rr},{a_expr}):INDEX({rr},{b_expr})"

    def idx(self, nome, i, t_expr):
        r0, last = self.pos[nome]
        return f"IF(AND(({t_expr})>=1,({t_expr})<={last}),INDEX({self.riga(nome, i)},{t_expr}),0)"

    def T(self, t):
        return f"{CL(C0K + t - 1)}$4"


# =========================================================================== motore mensile («Calcoli»)
ATT6 = ["SVI", "SRE", "MLO", "ONB", "AST", "VEN"]
ATT_CLS = {"SVI": "rnd", "SRE": "cogs", "MLO": "cogs", "ONB": "attivazione", "AST": "cogs", "VEN": "vendita"}
RUOLI6 = {"FS": ["SVI"], "DO": ["SRE", "MLO"], "DATA": ["ONB"], "AST": ["AST"], "SDR": ["VEN"]}
RUOLO_UTIL = {"FS": "RIS_UTIL_FS", "DO": "RIS_UTIL_DEVOPS", "DATA": "RIS_UTIL_DATAOPS", "AST": "RIS_UTIL_AST", "SDR": "RIS_UTIL_SDR"}
RUOLO_CLS = {"FS": "rnd", "DO": "cogs", "DATA": "attivazione", "AST": "cogs", "SDR": "vendita"}
RUOLO_NOME = {"FS": "full-stack senior", "DO": "DevOps/SRE senior", "DATA": "data ops / onboarding", "AST": "assistenza clienti",
              "SDR": "commerciale SDR"}
CLS6 = ["cogs", "attivazione", "vendita", "rnd", "gea", "compliance"]
CLS_NOME = {"cogs": "Costo del servizio (COGS)", "attivazione": "Attivazione (onboarding)", "vendita": "Vendita e marketing",
            "rnd": "Sviluppo (R&D)", "gea": "Generali e amministrative", "compliance": "Legale e compliance"}
STACKS = '{"A1","A2","A3","B1","B2"}'
C0C = 9                          # colonna del mese 1 nel foglio Calcoli (I)
IMPOSTE_COSTITUZIONE = 200 + 156 + 110 + 309.87   # 05_modello.py: imposte fisse dell'atto (pagate subito, fuori campo IVA)


def eff(k):
    return f'IF(SVI_EFFORT_BASE="classico",c_{k}_CL,c_{k}_AI)*SVI_EFFORT_MOLT'


def motore(lib, KO, M=None):
    if M is not None:                       # seconda passata: stesse righe, riferimenti risolti
        M.items = []
        return _motore(M, KO)
    ws = lib.foglio("Calcoli", "808080")
    M = Mensile(lib, ws, C0C, attr_cols=4, title="Calcoli mensili (supporto)",
                note="Motore del piano: ogni riga è una formula mensile sugli input e sulle matrici di coorte. Colonne D–G: "
                     "classe di costo, categoria IVA, pagamento (f = fornitore dopo PAG_FORNITORI_MESI, 0 = nel mese, P = premio "
                     "annuale anticipato, n = solo competenza), aliquota IVA pagata. Colonna H: valore o totale 60 mesi.")
    return _motore(M, KO)


def _motore(M, KO):
    ws = M.ws
    S, R = M.scal, M.riga
    T = M.T
    x = X
    ws.cell(9, 4, "classe"), ws.cell(9, 5, "IVA"), ws.cell(9, 6, "pag."), ws.cell(9, 7, "aliq.")
    for j in range(4, 8):
        style(ws.cell(9, j), F_NOTE, align=Alignment(horizontal="center"))
    style(ws.cell(9, 8, "valore / totale"), F_NOTE)

    # ------------------------------------------------------------------ scalari
    M.sez("1. Calendario, contratto e parametri derivati", 0)
    S("k_ORE_FTE", "Ore per FTE al mese", "RIS_GG_MESE*RIS_ORE_GG", "h", FMT_NUM)
    S("k_SVI", "Inizio dello sviluppo retribuito (= mese della raccolta)", "FIN_RACC_MESE", "mese")
    S("k_USA_B", "Stack B1 o B2 nel piano (router E-19 necessario)",
      'IF(OR(TEC_AI_STACK1="B1",TEC_AI_STACK1="B2",TEC_AI_STACK2="B1",TEC_AI_STACK2="B2",TEC_AI_STACK3="B1",TEC_AI_STACK3="B2"),1,0)', "1/0")
    S("k_EFF_M1", "Effort M1 (con delta AWS)", f'{eff("M1")}+IF(LEFT(TEC_CLOUD,3)="AWS",c_EFFORT_DELTA_AWS,0)', "gg-persona", FMT_NUM2)
    S("k_EFF_M2", "Effort M2 (senza E-19 se nessuno stack B, senza E-14 se escluso)",
      f'{eff("M2")}-IF(k_USA_B=1,0,{eff("E19")})-IF(SVI_E14="si",0,{eff("E14")})', "gg-persona", FMT_NUM2)
    S("k_D1", "Durata di M1", "MAX(CAL_M1_MIN_MESI,-INT(-(k_EFF_M1/(SVI_FTE*RIS_GG_MESE)-1E-9)))", "mesi")
    S("k_D2", "Durata di M2", "MAX(CAL_M2_MIN_MESI,-INT(-(k_EFF_M2/(SVI_FTE*RIS_GG_MESE)-1E-9)))", "mesi")
    S("k_M1_FINE", "Fine di M1", "k_SVI+k_D1-1", "mese")
    S("k_PIL", "Inizio dei piloti", 'MAX(k_M1_FINE+1,IF(TEC_MDR="si",k_SVI+MDR_DURATA,0))', "mese")
    S("k_M2_FINE", "Fine di M2", "k_PIL+k_D2-1", "mese")
    S("k_LANCIO_CALC", "Lancio realizzabile", "k_PIL+MAX(k_D2,CAL_PIL_DURATA_MIN,1)+CAL_LANCIO_RITARDO", "mese")
    S("k_LANCIO", "Lancio commerciale", 'IF(CAL_LANCIO_MODO="inserito",MAX(CAL_LANCIO_MESE,k_PIL+1),k_LANCIO_CALC)', "mese")
    S("k_GOLIVE", "Mesi fra firma e attivazione", "IF(ONB_GO_LIVE>0,-INT(-(ONB_GO_LIVE*7/30.4-1E-9)),0)", "mesi")
    S("k_MP", "Mesi di prova (recesso con rimborso)", "IF(RIMB_PROVA>0,-INT(-(RIMB_PROVA/30-1E-9)),0)", "mesi")
    S("k_RIT", "Mesi dalla fattura all'incasso", "ROUND(INC_GIORNI/30,0)", "mesi")
    S("k_ANN", "Impegno annuale o pluriennale (1) o mensile (0)", "IF(CON_DURATA>=12,1,0)", "1/0")
    S("k_REN", "Rinnovo alla scadenza (solo impegni ≥ 12 mesi)", "IF(k_ANN=1,REN_TASSO,0)", "quota", FMT_PCT)
    S("k_CES", "Cessazioni mensili durante l'impegno", "IF(k_ANN=1,1-(1-CES_ANNUA)^(1/12),0)", "quota/mese", FMT_PCT2)
    S("k_CHURN", "Disdette mensili (impegno di 1 mese)", "IF(k_ANN=1,0,CHURN_MENS)", "quota/mese", FMT_PCT2)
    S("k_THR", "Prima età con cessazioni possibili (dopo la prova)", "MAX(k_MP,1)", "mesi")
    S("k_DIM", "Poltrone medie per nuovo studio (mix)", "CLI_MIX_1+2*CLI_MIX_2+3*CLI_MIX_3", "poltrone", FMT_NUM2)
    S("k_FEE", "Canone medio per nuovo studio, prima di sconti", "PRZ_POLTRONA*PRZ_POLT_FATT*(1+CON_MAGG)*k_DIM", "€/mese", FMT_EUR2)
    S("k_FEE_PIL", "Canone medio pagato da un pilota", "PRZ_POLTRONA*PRZ_POLT_FATT*k_DIM*PIL_PREZZO", "€/mese", FMT_EUR2)
    S("k_CONV_N", "Piloti convertiti in clienti", "INT(PIL_N*PIL_CONV+1E-9)", "studi")
    S("k_RAMPA0", "Primo mese della rampa delle firme", "k_LANCIO+ACQ_RAMPA_OFFSET", "mese")
    S("k_REF", "Referral attivo", 'IF(REF_ATTIVO="si",1,0)', "1/0")
    S("k_UNITS", "Premio referral in mesi di canone", "REF_SCONTO_PCT*REF_SCONTO_MESI", "mesi", FMT_NUM2)
    S("k_LSIGN", "Mesi dalla firma del presentato alla maturazione del premio",
      'IF(REF_DECORRENZA="firma",0,IF(REF_DECORRENZA="attivazione",k_GOLIVE,IF(REF_DECORRENZA="fine_prova",k_GOLIVE+k_MP,k_GOLIVE+REF_PERMANENZA_MESI)))', "mesi")
    S("k_G", "Passo di applicazione del credito (rinnovo o periodo di fattura)", 'IF(REF_APPLICAZIONE="fatture_successive",CON_FATT,CON_DURATA)', "mesi")
    S("k_RN", "Mesi interi di credito per premio", "INT(k_UNITS)", "mesi")
    S("k_RF", "Frazione residua di mese", "k_UNITS-k_RN", "mese", FMT_NUM2)
    S("k_RIMB", "Premio pagato con rimborso", 'IF(REF_APPLICAZIONE="rimborso",1,0)', "1/0")
    S("k_PRZ_AI", "Moltiplicatore dei prezzi AI (listino × cambio)", "TEC_AI_PREZZO_MOLT*1.11/FX_USD_EUR", "×", FMT_NUM2)
    S("k_IVA", "Aliquota IVA", "c_IVA/100", "quota", FMT_PCT)
    S("k_INC_PCT", "Commissione d'incasso: parte %", 'IF(INC_METODO="carta",c_INC_CARTA_PCT,0)', "quota", FMT_PCT2)
    S("k_INC_FISSO", "Commissione d'incasso: parte fissa", 'IF(INC_METODO="carta",c_INC_CARTA_FISSO,IF(INC_METODO="SDD",c_INC_SDD,c_INC_BONIFICO))', "€/transazione", FMT_EUR2)
    S("k_BILL", "Stripe Billing sul fatturato", 'IF(INC_BILLING="si",c_INC_BILLING/100,0)', "quota", FMT_PCT2)
    S("k_S2", "Secondo stack AI: dal mese (999 = mai)", 'IF(TEC_AI_STACK2="—",999,IF(TEC_AI_STACK2_DA="lancio",k_LANCIO,TEC_AI_STACK2_DA))', "mese")
    S("k_S3", "Terzo stack AI: dal mese (999 = mai)", 'IF(TEC_AI_STACK3="—",999,IF(TEC_AI_STACK3_DA="lancio",k_LANCIO,TEC_AI_STACK3_DA))', "mese")
    S("k_B2_DAL", "Primo mese con B2 (999 = mai)", 'MIN(IF(TEC_AI_STACK1="B2",1,999),IF(TEC_AI_STACK2="B2",k_S2,999),IF(TEC_AI_STACK3="B2",k_S3,999))', "mese")
    S("k_B2_PREV", "Stack usato nella transizione a B2", f'IF(AND(k_B2_DAL>1,k_B2_DAL<=61),INDEX({XR("stack")},k_B2_DAL-1),"B1")', "stack")
    S("k_APPR", "Approvazione OpenAI UE", 'IF(TEC_AI_APPROV="lancio",k_LANCIO,TEC_AI_APPROV)', "mese")
    S("k_WS", "WS TS diretto dal mese (999 = mai)", 'IF(TEC_FISCALE_WS="si",TEC_FISCALE_WS_DAL,999)', "mese")
    S("k_FW", "FEA wholesale dal mese (999 = mai)", 'IF(SRV_FEA_WHOLESALE="si",SRV_FEA_WHOLESALE_DAL,999)', "mese")
    S("k_CAMBIO", "Cambio di provider dal mese (999 = mai)", 'IF(TEC_CAMBIO_ATTIVO="si",TEC_CAMBIO_MESE,999)', "mese")
    S("k_CGS", "Coefficiente costo/lordo dei compensi founder", 'IF(FON_REGIME="amministratore",c_COEFF_GS,c_COSTO_AZIENDA)', "×", FMT_NUM2)
    mig = "+".join(f"c_MIG_MIX{{k}}_{l}*c_MIG_ORE_{l}" for l in ("L1", "L2A", "L2B", "L2C"))
    S("k_H_ATT0", "Ore di onboarding per attivazione (prime 50)", mig.format(k=0) + "+c_ONB_FORMAZIONE+c_ONB_SETUP", "h", FMT_NUM2)
    S("k_H_ATT1", "Ore di onboarding per attivazione (dalla 51ª)", mig.format(k=1) + "+c_ONB_FORMAZIONE+c_ONB_SETUP", "h", FMT_NUM2)
    S("k_VIS", "Visite al mese per studio servito (mix × volumi)", "(CLI_MIX_1*c_VOL_VIS_1+CLI_MIX_2*c_VOL_VIS_2+CLI_MIX_3*c_VOL_VIS_3)*TEC_AI_VOL_MOLT", "visite", FMT_NUM)
    S("k_AUDIO", "Minuti audio al mese per studio servito", "(CLI_MIX_1*c_VOL_AUDIO_1+CLI_MIX_2*c_VOL_AUDIO_2+CLI_MIX_3*c_VOL_AUDIO_3)*TEC_AI_VOL_MOLT", "min", FMT_NUM)
    S("k_WA_COSTO", "Costo WhatsApp per studio servito", "CLI_MIX_1*c_WA_COSTO_1+CLI_MIX_2*c_WA_COSTO_2+CLI_MIX_3*c_WA_COSTO_3", "€/mese", FMT_EUR2)
    for j, st in enumerate(("A1", "A2", "A3", "B1", "B2"), 1):
        S(f"k_AIU_{st}", f"AI {st}: costo medio per studio servito (listino, mix)",
          f"CLI_MIX_1*INDEX(cv_AI_VAL,{j},1)+CLI_MIX_2*INDEX(cv_AI_VAL,{j},2)+CLI_MIX_3*INDEX(cv_AI_VAL,{j},3)", "€/mese", FMT_EUR2)
    S("k_MANUT", "Manutenzione evolutiva dopo M2", "c_SVI_MANUT/100*(k_EFF_M1+k_EFF_M2)/12*RIS_ORE_GG", "h/mese", FMT_NUM)
    S("k_LEG", "Pareri legali di M1 (totale)",
      'IF(COP_LEGALE="interna",0,c_LEG_01A+c_LEG_02A+c_LEG_03A+IF(COP_LEGALE="mista",0.5,1)*(c_LEG_01B+c_LEG_02B+c_LEG_03B))', "€", FMT_EUR)
    S("k_T04", "Primo mese con studi serviti ≥ soglia E-04 (999 = mai)", f"MIN({XR('t04f')})", "mese")
    S("k_COST_IMP", "Imposte fisse dell'atto costitutivo (05_modello.py)", f"{IMPOSTE_COSTITUZIONE}", "€", FMT_EUR2)

    # ------------------------------------------------------------------ calendario per mese
    M.sez("2. Calendario e scelte tecniche per mese", 0)
    R("mc", "Mese di calendario (1 = gennaio)", lambda t: (t - 1) % 12 + 1, "n", FMT_GEN, None)
    R("anno", "Anno del piano", lambda t: (t - 1) // 12 + 1, "n", FMT_GEN, None)
    R("stack", "Stack AI in vigore", lambda t: f'IF({T(t)}>=k_S3,TEC_AI_STACK3,IF({T(t)}>=k_S2,TEC_AI_STACK2,TEC_AI_STACK1))', "stack", FMT_GEN, None)
    R("stack_c", "Stack AI per il costo a consumo (transizione B2)",
      lambda t: f'IF(AND({x("stack", t)}="B2",{T(t)}>=k_B2_DAL,{T(t)}<k_B2_DAL+c_B2_TRANS),k_B2_PREV,{x("stack", t)})', "stack", FMT_GEN, None)
    R("prov", "Provider cloud in vigore", lambda t: f'IF({T(t)}>=k_CAMBIO,TEC_CAMBIO_DEST,TEC_CLOUD)', "provider", FMT_GEN, None)

    # ------------------------------------------------------------------ clienti
    M.sez("3. Firme, attivazioni e studi serviti", 0)
    R("rampa", "Firme attese dalla rampa", lambda t: f'IF({T(t)}<k_RAMPA0,0,MIN(ACQ_RAMPA_INIZIALE*(1+ACQ_RAMPA_CRESCITA)^({T(t)}-k_RAMPA0),ACQ_RAMPA_TETTO))',
      "studi", FMT_NUM2)
    R("rampa_c", "… cumulate", lambda t: f'{x("rampa_c", t - 1)}+{x("rampa", t)}', "studi", FMT_NUM2, "last")
    R("firme", "Contratti firmati (interi, resto cumulato come in Python)",
      lambda t: f'INT({x("rampa_c", t)}+1E-9)-INT({x("rampa_c", t - 1)}+1E-9)', "studi", FMT_INT, bold=True)
    R("refq_c", "Referral attesi cumulati", lambda t: f'{x("refq_c", t - 1)}+k_REF*REF_QUOTA*{x("firme", t)}', "studi", FMT_NUM2, "last")
    R("nref_raw", "Firme da referral (interi)", lambda t: f'MIN({x("firme", t)},INT({x("refq_c", t)}+1E-9)-INT({x("refq_c", t - 1)}+1E-9))', "studi", FMT_INT)
    R("pool", "Presentatori idonei (clienti commerciali attivati prima del mese)",
      lambda t: f'SUMPRODUCT(--({KO.P("idoneo_dal")}<={T(t)}),{KO.col("ACT", t)})', "studi", FMT_NUM)
    R("nref", "Firme da referral con presentatore", lambda t: f'IF({x("pool", t)}>0,{x("nref_raw", t)},0)', "studi", FMT_INT)
    R("firme_dir", "Firme dirette (non referral)", lambda t: f'{x("firme", t)}-{x("nref", t)}', "studi", FMT_INT)
    R("accordi_pil", "Accordi pilota", lambda t: f'IF({T(t)}=k_PIL,PIL_N,0)', "studi", FMT_INT)
    R("attiv", "Attivazioni commerciali (firme di k_GOLIVE mesi prima)", lambda t: XI("firme", f"{T(t)}-k_GOLIVE"), "studi", FMT_INT, bold=True)
    R("prova_c", "Recessi attesi cumulati", lambda t: f'{x("prova_c", t - 1)}+RIMB_PROVA_QUOTA*{x("attiv", t)}', "studi", FMT_NUM2, "last")
    R("recessi", "Attivati che recedono nella prova (interi)", lambda t: f'INT({x("prova_c", t)}+1E-9)-INT({x("prova_c", t - 1)}+1E-9)', "studi", FMT_INT)
    R("attiv_pil", "Attivazioni dei piloti", lambda t: f'IF({T(t)}=k_PIL,PIL_N,0)', "studi", FMT_INT)
    R("conv", "Piloti convertiti (al lancio)", lambda t: f'IF({T(t)}=k_LANCIO,k_CONV_N,0)', "studi", FMT_INT)
    R("N", "Studi serviti (paganti, gratuiti, piloti e in prova)", lambda t: f'SUM({KO.col("ACT", t)})', "studi", FMT_NUM, "last", bold=True)
    R("piloti", "… di cui piloti in corso", lambda t: KO.c("ACT", I_PRE, t), "studi", FMT_NUM, "last")
    R("clienti", "Clienti commerciali (serviti non piloti)", lambda t: f'{x("N", t)}-{x("piloti", t)}', "studi", FMT_NUM, "last")
    R("anz012", "Studi serviti nel primo anno di vita", lambda t: f'SUMPRODUCT(--({KO.P("base_eta")}>{T(t)}-12),{KO.col("ACT", t)})', "studi", FMT_NUM)
    R("gratuiti_eq", "Studi senza canone (piloti gratuiti + mesi azzerati dal referral, equivalenti)",
      lambda t: f'IF(PIL_PREZZO>0,0,{x("piloti", t)})+SUMPRODUCT({KO.col("NONREC", t)},{KO.col("D", t)})', "studi", FMT_NUM)
    R("paganti_eq", "Studi paganti (equivalenti)", lambda t: f'{x("N", t)}-{x("gratuiti_eq", t)}', "studi", FMT_NUM, "last")

    # ------------------------------------------------------------------ referral
    M.sez("4. Referral: maturazione dei premi (valore atteso)", 0)
    R("pmat", "Quota dei premi che maturano (presentato ancora cliente)",
      lambda t: (f'IF(k_LSIGN-k_GOLIVE<0,1,(1-IF(AND(k_MP>=1,k_MP<=k_LSIGN-k_GOLIVE),'
                 f'IF({XI("attiv", f"{T(t)}+k_GOLIVE")}>0,{XI("recessi", f"{T(t)}+k_GOLIVE")}/{XI("attiv", f"{T(t)}+k_GOLIVE")},0),0))'
                 f'*IF(k_ANN=1,(1-k_CES)^MAX(0,k_LSIGN-k_GOLIVE-k_THR+1)*k_REN^INT((k_LSIGN-k_GOLIVE)/CON_DURATA),(1-k_CHURN)^(k_LSIGN-k_GOLIVE)))'),
      "quota", FMT_PCT)
    R("kap_s", "Premi per presentatore idoneo, per mese di firma", lambda t: f'IF({x("pool", t)}>0,{x("nref", t)}*{x("pmat", t)}/{x("pool", t)},0)', "premi", FMT_NUM2)
    R("kap", "Premi maturati per presentatore idoneo (mese di maturazione)", lambda t: XI("kap_s", f"{T(t)}-k_LSIGN"), "premi", FMT_NUM2)
    R("K", "… cumulati", lambda t: f'{x("K", t - 1)}+{x("kap", t)}', "premi", FMT_NUM2, "last")
    R("nmat", "Premi maturati nel mese", lambda t: f'{XI("nref", f"{T(t)}-k_LSIGN")}*{XI("pmat", f"{T(t)}-k_LSIGN")}', "premi", FMT_NUM2)
    R("nmat_g", "Gruppo di coorte del presentato (anno di attivazione; 6 = in coda)",
      lambda t: f'IF({T(t)}-k_LSIGN+k_GOLIVE>{H},6,INT(({T(t)}-k_LSIGN+k_GOLIVE-1)/12)+1)', "gruppo", FMT_GEN, None)

    # ------------------------------------------------------------------ ricavi
    M.sez("5. Ricavi, fatture, incassi (IVA separata)", 0)
    R("canone_lordo", "Canoni prima dei premi referral", lambda t: f'SUMPRODUCT({KO.col("ACT", t)},{KO.col("FEE", t)})', "€")
    R("sconto_ref", "Premi referral usati come sconto", lambda t: f'SUMPRODUCT({KO.col("NONREC", t)},{KO.col("FEE", t)},{KO.col("D", t)})', "€")
    R("mrr", "MRR: canone netto del mese", lambda t: f'SUM({KO.col("REV", t)})', "€", tot="last", bold=True)
    R("rett", "Rettifiche: storni dei recessi in prova e residui alla cessazione", lambda t: f'SUM({KO.col("RETT", t)})', "€")
    R("pr", "Premi referral pagati con rimborso (nota di credito)", lambda t: f'SUM({KO.col("PR", t)})', "€")
    R("ric_canoni", "Ricavi di canone", lambda t: f'{x("mrr", t)}+{x("rett", t)}-{x("pr", t)}', "€", bold=True)
    R("vis", "Visite al mese (tutti gli studi serviti)", lambda t: f'{x("N", t)}*k_VIS', "visite", FMT_INT)
    R("fea_u", "Tariffa FEA del fornitore in uso", lambda t: f'IF({T(t)}>=k_FW,c_FEA_WHOLESALE,c_FEA_OPENAPI)', "€/firma", FMT_EUR2, None)
    R("cons_u", "Conservazione per studio (curva sui totali)",
      lambda t: f'IF({x("N", t)}<=INDEX(cv_CONSERV_PTS,1),INDEX(cv_CONSERV_VAL,1,1),'
                + interp(x("N", t), "cv_CONSERV_PTS", 7, lambda k: f"INDEX(cv_CONSERV_VAL,2,{k})") + f'/{x("N", t)})', "€/studio", FMT_EUR2, None)
    mk = "(1+c_MARKUP/100)"
    R("ric_wa", "Ricavi WhatsApp (addon o consumo)",
      lambda t: f'IF(SRV_WA="addon",{x("N", t)}*SRV_WA_PREZZO,IF(SRV_WA="consumo",{x("N", t)}*k_WA_COSTO*{mk},0))', "€")
    R("ric_fea", "Ricavi FEA (addon o consumo)",
      lambda t: f'IF(SRV_FEA="addon",{x("N", t)}*SRV_FEA_PREZZO,IF(SRV_FEA="consumo",{x("vis", t)}*c_FEA_VISITA*{x("fea_u", t)}*{mk},0))', "€")
    R("ric_cons", "Ricavi conservazione (addon o consumo)",
      lambda t: f'IF(SRV_CONSERV="addon",{x("N", t)}*SRV_CONSERV_PREZZO,IF(SRV_CONSERV="consumo",{x("N", t)}*{x("cons_u", t)}*{mk},0))', "€")
    R("ric_mig", "Ricavi migrazione (a pagamento)", lambda t: f'IF(SRV_MIG="pagamento",{x("attiv", t)}*SRV_MIG_PREZZO,0)', "€")
    R("ric_acc", "Ricavi accessori", lambda t: f'{x("ric_wa", t)}+{x("ric_fea", t)}+{x("ric_cons", t)}+{x("ric_mig", t)}', "€")
    R("acc_n", "Documenti nelle fatture accessori (uno per servizio e studio)",
      lambda t: f'{x("N", t)}*(OR(SRV_WA="addon",SRV_WA="consumo")+OR(SRV_FEA="addon",SRV_FEA="consumo")+OR(SRV_CONSERV="addon",SRV_CONSERV="consumo"))'
                f'+IF(SRV_MIG="pagamento",{x("attiv", t)},0)', "n", FMT_NUM)
    R("ric_tot", "Ricavi totali", lambda t: f'{x("ric_canoni", t)}+{x("ric_acc", t)}', "€", bold=True)
    R("arr", "ARR (12 × MRR)", lambda t: f'12*{x("mrr", t)}', "€", tot="last")
    R("fatt_netto", "Fatturato (imponibile)", lambda t: f'SUM({KO.col("INVC", t)})+SUM({KO.col("INVR", t)})+{x("ric_acc", t)}', "€")
    R("ncr", "Note di credito ai recessi in prova", lambda t: f'SUMIF({KO.P("fine_prova")},{T(t)},{KO.P("fatt_rec_tot")})', "€")
    R("nc_netto", "Note di credito (imponibile)", lambda t: f'{x("ncr", t)}+{x("pr", t)}', "€")
    R("n_fatt", "Fatture emesse", lambda t: f'SUM({KO.col("NINV", t)})+{x("acc_n", t)}', "n", FMT_NUM)
    R("coll", "Fatture incassabili (imponibile, esclusi i recessi)", lambda t: f'SUM({KO.col("INVC", t)})+{x("ric_acc", t)}', "€")
    R("coll_n", "… numero", lambda t: f'SUM({KO.col("NCOLL", t)})+{x("acc_n", t)}', "n", FMT_NUM)
    R("incassi", "Incassi (IVA inclusa)", lambda t: f'(1-INC_INSOLUTI)*(1+k_IVA)*{XI("coll", f"{T(t)}-k_RIT")}', "€", bold=True)
    R("incassi_n", "Transazioni d'incasso", lambda t: f'IF(INC_INSOLUTI<1,{XI("coll_n", f"{T(t)}-k_RIT")},0)', "n", FMT_NUM)
    R("perdite_l", "Perdite su crediti (IVA inclusa)", lambda t: f'INC_INSOLUTI*(1+k_IVA)*{XI("coll", f"{T(t)}-k_RIT-INC_PERDITA_MESI")}', "€")
    R("iva_rec", "IVA recuperabile sulle perdite", lambda t: f'IF(IVA_INSOLUTI_RECUPERO="si",{x("perdite_l", t)}*k_IVA/(1+k_IVA),0)', "€")
    R("rimborsi", "Rimborsi ai clienti (IVA inclusa)", lambda t: f'{x("pr", t)}*(1+k_IVA)', "€")
    R("iva_out", "IVA a debito sulle vendite (netta di note e perdite recuperate)",
      lambda t: f'({x("fatt_netto", t)}-{x("nc_netto", t)})*k_IVA-{x("iva_rec", t)}', "€")
    R("crediti", "Crediti verso clienti (IVA inclusa)",
      lambda t: f'{x("crediti", t - 1)}+({x("fatt_netto", t)}-{x("ncr", t)})*(1+k_IVA)-{x("incassi", t)}-{x("perdite_l", t)}', "€", tot="last")
    R("risconti_p", "Risconti passivi (servizio fatturato da erogare)",
      lambda t: f'{x("risconti_p", t - 1)}+{x("fatt_netto", t)}-{x("nc_netto", t)}-{x("ric_tot", t)}', "€", tot="last")
    M.motore_parte2 = (S, R, T)
    return M


def motore2(M, KO):
    S, R, T = M.motore_parte2
    x = X

    # ------------------------------------------------------------------ volumi e costi unitari
    M.sez("6. Volumi d'uso e costi unitari", 0)
    R("x10", "Studi serviti per le curve (minimo 10)", lambda t: f'MAX({x("N", t)},10)', "studi", FMT_NUM, None)
    R("pdoc", "Prezzo del documento all'intermediario", lambda t: interp(x("x10", t), "cv_DOC_PTS", 7, lambda k: f"INDEX(cv_DOC_VAL,1,{k})", False),
      "€/doc", '0.0000', None)
    R("qint", "Quota dei documenti via intermediario", lambda t: f'IF({T(t)}>=k_WS,1-c_QUOTA_STS,1)', "quota", FMT_PCT, None)
    R("u_ai", "AI a consumo per studio servito",
      lambda t: f'CHOOSE(MATCH({x("stack_c", t)},{STACKS},0),k_AIU_A1,k_AIU_A2,k_AIU_A3,k_AIU_B1,k_AIU_B2)*TEC_AI_VOL_MOLT*k_PRZ_AI', "€/studio", FMT_EUR2, None)
    R("u_doc", "Documenti fiscali via intermediario per studio servito", lambda t: f'k_VIS*c_DOC_VISITA*{x("qint", t)}*{x("pdoc", t)}', "€/studio", FMT_EUR2, None)
    R("audio", "Minuti audio (tutti gli studi serviti)", lambda t: f'{x("N", t)}*k_AUDIO', "min", FMT_INT)

    # ------------------------------------------------------------------ carichi
    M.sez("7. Carichi delle attività (ore/mese)", 0)
    R("dev_piano", "Sviluppo a piano (capacità finanziata)", lambda t: f'IF({T(t)}>=k_SVI,IF({T(t)}<k_LANCIO,SVI_FTE,SVI_FTE_POST)*k_ORE_FTE,0)', "h", FMT_NUM)
    ev = [("ev_M1", "M1", lambda t: f'IF(AND({T(t)}>=k_SVI,{T(t)}<=k_M1_FINE),k_EFF_M1/k_D1*RIS_ORE_GG,0)'),
          ("ev_M2", "M2", lambda t: f'IF(AND({T(t)}>=k_PIL,{T(t)}<=k_M2_FINE),k_EFF_M2/k_D2*RIS_ORE_GG,0)'),
          ("ev_man", "Manutenzione evolutiva", lambda t: f'IF({T(t)}>=MAX(k_LANCIO,k_M2_FINE+1),k_MANUT,0)'),
          ("ev_E04", "E-04 Valkey e replica (2 mesi prima della soglia)", lambda t: f'IF(AND({T(t)}>=k_T04-2,{T(t)}<=k_T04-1),{eff("E04")}*RIS_ORE_GG/2,0)'),
          ("ev_E20", "E-20 GPU self-hosted (3 mesi prima di B2)", lambda t: f'IF(AND({T(t)}>=k_B2_DAL-3,{T(t)}<=k_B2_DAL-1),{eff("E20")}*RIS_ORE_GG/3,0)'),
          ("ev_E31", "E-31 WS TS diretto (3 mesi prima)", lambda t: f'IF(AND({T(t)}>=k_WS-3,{T(t)}<=k_WS-1),{eff("E31")}*RIS_ORE_GG/3,0)'),
          ("ev_WS", "Manutenzione WS TS", lambda t: f'IF({T(t)}>=k_WS,c_WS_MANUT/12*RIS_ORE_GG,0)'),
          ("ev_E34", "E-34 adapter on-premise", lambda t: f'IF(AND({T(t)}>=k_LANCIO,{T(t)}<=k_LANCIO+SVI_E34_MESI-1),{eff("E34")}/SVI_E34_MESI*RIS_ORE_GG,0)'),
          ("ev_cambio", "Cambio di provider (2 mesi prima)", lambda t: f'IF(AND({T(t)}>=k_CAMBIO-2,{T(t)}<=k_CAMBIO-1),c_CAMBIO_GG*SVI_EFFORT_MOLT*RIS_ORE_GG/2,0)')]
    R("t04f", "Mesi con studi serviti ≥ soglia E-04", lambda t: f'IF({x("N", t)}>=SVI_E04_SOGLIA,{T(t)},999)', "mese", FMT_GEN, None)
    for k, lab, fn in ev:
        R(k, f"Sviluppo: {lab}", fn, "h", FMT_NUM)
    R("dev_carico", "Carico di sviluppo (pacchetti ed eventi)", lambda t: "+".join(x(k, t) for k, _, _ in ev), "h", FMT_NUM)
    R("ev_est", "Eventi tecnici affidati all'esterno (SVI_EVENTI = esterna)",
      lambda t: f'IF(SVI_EVENTI="esterna",' + "+".join(x(k, t) for k in ("ev_E04", "ev_E20", "ev_E31", "ev_E34", "ev_cambio", "ev_WS")) + ",0)", "h", FMT_NUM)
    R("L_SVI", "Sviluppo: domanda (piano o carico, se maggiore)", lambda t: f'MAX({x("dev_piano", t)},{x("dev_carico", t)}-{x("ev_est", t)})', "h", FMT_NUM, bold=True)
    R("sre_fte", "SRE: FTE dalla curva del provider",
      lambda t: f'IF(AND({T(t)}>=k_PIL,{x("N", t)}>0),' + interp(x("N", t), "cv_SRE_PTS", 6, lambda k: f'INDEX(cv_SRE_VAL,MATCH({x("prov", t)},cv_SRE_KEY,0),{k})') + ",0)",
      "FTE", FMT_NUM2)
    R("L_SRE", "SRE: domanda", lambda t: f'{x("sre_fte", t)}*k_ORE_FTE', "h", FMT_NUM, bold=True)
    R("mlops_eur", "MLOps (solo B2): €/mese equivalenti a scaglioni",
      lambda t: f'IF(AND({x("stack", t)}="B2",{x("N", t)}>0),INDEX(cv_MLOPS_VAL,1,COUNTIF(cv_MLOPS_PTS,"<"&{x("N", t)})+1),0)', "€", FMT_EUR)
    R("L_MLO", "MLOps: domanda (6.500 €/FTE)", lambda t: f'{x("mlops_eur", t)}/6500*k_ORE_FTE', "h", FMT_NUM, bold=True)
    R("att_c", "Attivazioni cumulate (commerciali e piloti)", lambda t: f'{x("att_c", t - 1)}+{x("attiv", t)}+{x("attiv_pil", t)}', "studi", FMT_INT, "last")
    R("L_ONB", "Onboarding: domanda (prime 50 attivazioni con il mix iniziale)",
      lambda t: f'k_H_ATT0*(MIN({x("att_c", t)},50)-MIN({x("att_c", t - 1)},50))+k_H_ATT1*(({x("att_c", t)}-MIN({x("att_c", t)},50))-({x("att_c", t - 1)}-MIN({x("att_c", t - 1)},50)))',
      "h", FMT_NUM, bold=True)
    R("L_AST", "Assistenza: domanda", lambda t: f'{x("anz012", t)}*c_AST_ANNO1+({x("N", t)}-{x("anz012", t)})*c_AST_ANNI2', "h", FMT_NUM, bold=True)
    R("demo", "Demo svolte", lambda t: f'{x("firme", t)}*CAN_DEMO_PER_FIRMA+{x("accordi_pil", t)}', "n", FMT_NUM)
    R("L_VEN", "Vendita: domanda (demo e chiusure)", lambda t: f'{x("demo", t)}*c_DEMO_ORE+({x("firme", t)}+{x("accordi_pil", t)})*c_CHIUSURA_ORE', "h", FMT_NUM, bold=True)

    # ------------------------------------------------------------------ coperture
    M.sez("8. Coperture: ruoli interni, esterni, founder, lavoro non retribuito", 0)
    nomi_att = {a: n for a, n, _ in COP_ATT}
    for a in ATT6:
        M.sez(f"8.{ATT6.index(a) + 1} {nomi_att[a]}", 1)
        R(f"ph2_{a}", "Fase 2 in vigore", lambda t, a=a: f'IF(OR({x(f"ph2_{a}", t - 1)}=1,AND(ISNUMBER(COP_{a}_SOGLIA),{x("N", t)}>=N(COP_{a}_SOGLIA))),1,0)',
          "1/0", FMT_GEN, None)
        for s, sn in COP_SRC:
            R(f"d{s}_{a}", f"Domanda coperta da: {sn}", lambda t, a=a, s=s: f'IF({x(f"ph2_{a}", t)}=1,COP_{a}_2{s},COP_{a}_1{s})*{x(f"L_{a}", t)}', "h", FMT_NUM)
    M.sez("8.7 Ruoli interni: FTE (anticipo RIS_LAG_ASSUNZIONE, mai in calo), capacità e quota coperta", 1)
    for ro, acts in RUOLI6.items():
        util = RUOLO_UTIL[ro]
        if ro == "FS":
            R(f"piano_{ro}", f"{RUOLO_NOME[ro]}: ore di sviluppo a piano", lambda t: f'IF({x("ph2_SVI", t)}=1,COP_SVI_2R,COP_SVI_1R)*{x("dev_piano", t)}', "h", FMT_NUM)
        carichi = [a for a in acts if a != "SVI"]
        R(f"car_{ro}", f"{RUOLO_NOME[ro]}: FTE di carico (al mese + anticipo)",
          (lambda t, carichi=carichi, util=util: "(" + "+".join(XI(f"dR_{a}", f"MIN({H},{T(t)}+RIS_LAG_ASSUNZIONE)") for a in carichi) + f")/(k_ORE_FTE*{util})")
          if carichi else (lambda t: "0"), "FTE", FMT_NUM2)
        R(f"need_{ro}", f"{RUOLO_NOME[ro]}: FTE assunti per il carico",
          lambda t, ro=ro: f'MAX({x(f"need_{ro}", t - 1)},IF({x(f"car_{ro}", t)}<=1E-9,0,MAX(1,-INT(-({x(f"car_{ro}", t)}-RIS_TOLLERANZA-1E-9)))))', "FTE", FMT_NUM2)
        pf = (lambda t: f'{x("piano_FS", t)}/k_ORE_FTE') if ro == "FS" else (lambda t: "0")
        ph = (lambda t: x("piano_FS", t)) if ro == "FS" else (lambda t: "0")
        R(f"fte_{ro}", f"{RUOLO_NOME[ro]}: FTE in organico", lambda t, ro=ro, pf=pf: f'{x(f"need_{ro}", t)}+{pf(t)}', "FTE", FMT_NUM2, "max", bold=True)
        R(f"cap_{ro}", f"{RUOLO_NOME[ro]}: ore disponibili",
          lambda t, ro=ro, pf=pf, ph=ph, util=util: f'({x(f"fte_{ro}", t)}-{pf(t)})*k_ORE_FTE*{util}+IF({x(f"fte_{ro}", t)}>0,RIS_TOLLERANZA*k_ORE_FTE,0)+{ph(t)}',
          "h", FMT_NUM)
        R(f"tot_{ro}", f"{RUOLO_NOME[ro]}: ore richieste", lambda t, acts=acts: "+".join(x(f"dR_{a}", t) for a in acts), "h", FMT_NUM)
        R(f"f_{ro}", f"{RUOLO_NOME[ro]}: quota coperta",
          lambda t, ro=ro: f'IF({x(f"tot_{ro}", t)}<={x(f"cap_{ro}", t)}+1E-9,1,{x(f"cap_{ro}", t)}/{x(f"tot_{ro}", t)})', "quota", FMT_PCT, None)
        ral = f"(c_RAL_{ro}+RIS_SDR_VARIABILE)" if ro == "SDR" else f"c_RAL_{ro}"
        R(f"costo_{ro}", f"{RUOLO_NOME[ro]}: costo per la società", lambda t, ro=ro, ral=ral: f'{x(f"fte_{ro}", t)}*{ral}*c_COSTO_AZIENDA/12', "€")
    M.sez("8.8 Founder e lavoro non retribuito", 1)
    R("cap_F", "Founder: ore usabili dalle coperture", lambda t: f'IF({T(t)}>=k_SVI,FON_N*FON_CAPACITA_FTE*k_ORE_FTE*RIS_UTIL_FON,0)', "h", FMT_NUM)
    R("tot_F", "Founder: ore richieste", lambda t: "+".join(x(f"dF_{a}", t) for a in ATT6), "h", FMT_NUM)
    R("f_F", "Founder: quota coperta", lambda t: f'IF({x("tot_F", t)}<={x("cap_F", t)}+1E-9,1,{x("cap_F", t)}/{x("tot_F", t)})', "quota", FMT_PCT, None)
    R("cap_N", "Non retribuito: ore disponibili", lambda t: "RIS_NON_RETRIB_ORE", "h", FMT_NUM)
    R("tot_N", "Non retribuito: ore richieste", lambda t: "+".join(x(f"dN_{a}", t) for a in ATT6), "h", FMT_NUM)
    R("f_N", "Non retribuito: quota coperta", lambda t: f'IF({x("tot_N", t)}<={x("cap_N", t)}+1E-9,1,{x("cap_N", t)}/{x("tot_N", t)})', "quota", FMT_PCT, None)
    ruolo_di = {a: ro for ro, acts in RUOLI6.items() for a in acts}
    tariffa = {"SVI": "c_EXT_GG_FS/RIS_ORE_GG", "SRE": "c_EXT_GG_DO/RIS_ORE_GG", "MLO": "6500/k_ORE_FTE", "ONB": "c_ONB_ORA_EXT",
               "AST": "AST_ORA_EXT", "VEN": "0"}
    M.sez("8.9 Ore oltre la capacità coperta ed ore esterne", 1)
    for a in ATT6:
        ro = ruolo_di[a]
        extra = (lambda t: f'+MAX(0,{x("dE_ONB", t)}-ONB_EXT_MAX_ORE)') if a == "ONB" else (lambda t: "")
        R(f"ecc_{a}", f"{nomi_att[a]}: ore oltre la capacità coperta",
          lambda t, a=a, ro=ro, extra=extra: f'{x(f"dR_{a}", t)}*(1-{x(f"f_{ro}", t)})+{x(f"dF_{a}", t)}*(1-{x("f_F", t)})+{x(f"dN_{a}", t)}*(1-{x("f_N", t)}){extra(t)}',
          "h", FMT_NUM)
        base_e = (lambda t: f'MIN({x("dE_ONB", t)},ONB_EXT_MAX_ORE)') if a == "ONB" else (lambda t, a=a: x(f"dE_{a}", t))
        piu = (lambda t: f'+{x("ev_est", t)}') if a == "SVI" else (lambda t: "")
        acq = "0" if a == "VEN" else None
        R(f"ext_{a}", f"{nomi_att[a]}: ore esterne",
          lambda t, a=a, base_e=base_e, piu=piu, acq=acq: f'{base_e(t)}{piu(t)}+' + (acq or f'IF(AND({x(f"ecc_{a}", t)}>0.5,RIS_ECCEDENZA="esterna"),{x(f"ecc_{a}", t)},0)'),
          "h", FMT_NUM)
    M.sez("8.10 Persone per le spese generali", 1)
    R("persone", "Persone (FTE dei ruoli arrotondati + founder retribuiti)",
      lambda t: f'-INT(-(' + "+".join(x(f"fte_{ro}", t) for ro in RUOLI6) + f'-1E-9))+IF(AND({T(t)}>=k_SVI,FON_COMP>0),FON_N,0)', "persone", FMT_NUM)

    # ------------------------------------------------------------------ personale
    M.sez("9. Personale: competenza per classe e pagamenti (netto nel mese, ritenute e contributi il mese dopo)", 0)
    R("fon_costo", "Compensi founder (costo per la società)", lambda t: f'IF({T(t)}>=k_SVI,FON_N*FON_COMP,0)', "€")
    R("fon_uso", "Founder: quota del costo usata dalle coperture",
      lambda t: "(" + "+".join(f'{x(f"dF_{a}", t)}*{x("f_F", t)}' for a in ATT6) + f')/MAX({x("cap_F", t)},1E-9)', "quota", FMT_PCT, None)
    imp = {"rnd": "FON_IMP_RND", "vendita": "FON_IMP_VENDITA", "gea": "FON_IMP_GEA"}
    for k in CLS6:
        if k == "compliance":
            continue
        acts = [a for a in ATT6 if ATT_CLS[a] == k]
        ruoli = [ro for ro in RUOLI6 if RUOLO_CLS[ro] == k]

        def fon_k(t, acts=acts, k=k):
            u = "+".join(f'{x(f"dF_{a}", t)}*{x("f_F", t)}' for a in acts) or "0"
            return (f'{x("fon_costo", t)}*(({u})/MAX({x("cap_F", t)},1E-9)'
                    + (f'+MAX(0,1-{x("fon_uso", t)})*{imp[k]}' if k in imp else "") + ")")
        R(f"fon_{k}", f"Founder imputati a {CLS_NOME[k]}", fon_k, "€")
        R(f"emp_{k}", f"Ruoli interni di {CLS_NOME[k]}", (lambda t, ruoli=ruoli: "+".join(x(f"costo_{ro}", t) for ro in ruoli) or "0"), "€")
        R(f"pers_{k}", f"Personale di {CLS_NOME[k]} (competenza)", lambda t, k=k: f'{x(f"fon_{k}", t)}+{x(f"emp_{k}", t)}', "€")
    R("emp_costo", "Ruoli interni: costo totale", lambda t: "+".join(x(f"costo_{ro}", t) for ro in RUOLI6), "€")
    R("x_emp", "Lordo pagato / costo (mensilità aggiuntive a luglio e dicembre)",
      lambda t: f'12/(c_COSTO_AZIENDA*RIS_MENSILITA)*(1+IF(AND({x("mc", t)}=12,RIS_MENSILITA>=13),1,0)+IF(AND({x("mc", t)}=7,RIS_MENSILITA>=14),1,0))',
      "×", '0.0000', None)
    R("sf_emp", "Ritenute e contributi / lordo", lambda t: "RIS_RITENUTE+c_COSTO_AZIENDA-1-1/13.5", "×", '0.0000', None)
    R("emp_tfr", "TFR maturato", lambda t: f'{x("emp_costo", t)}/(c_COSTO_AZIENDA*13.5)', "€")
    R("fon_nf", "Founder: netto / costo", lambda t: 'IF(FON_REGIME="amministratore",1/k_CGS,1/c_COSTO_AZIENDA)*(1-RIS_RITENUTE)', "×", '0.0000', None)
    R("fon_sf", "Founder: versamenti del mese dopo / costo",
      lambda t: 'IF(FON_REGIME="amministratore",RIS_RITENUTE/k_CGS+1-1/k_CGS,(RIS_RITENUTE+c_COSTO_AZIENDA-1-1/13.5)/c_COSTO_AZIENDA)', "×", '0.0000', None)
    R("fon_tfr", "Founder: TFR (solo se dipendenti)", lambda t: f'IF(FON_REGIME="amministratore",0,{x("fon_costo", t)}/(c_COSTO_AZIENDA*13.5))', "€")
    R("tfr", "TFR maturato (totale)", lambda t: f'{x("emp_tfr", t)}+{x("fon_tfr", t)}', "€")
    for k in CLS6:
        if k == "compliance":
            continue
        R(f"pp_{k}", f"Pagamenti al personale di {CLS_NOME[k]}",
          lambda t, k=k: (f'{x(f"emp_{k}", t)}*{x("x_emp", t)}*(1-RIS_RITENUTE)+{x(f"emp_{k}", t - 1)}*{x("x_emp", t - 1)}*{x("sf_emp", t - 1)}'
                          f'+{x(f"fon_{k}", t)}*{x("fon_nf", t)}+{x(f"fon_{k}", t - 1)}*{x("fon_sf", t - 1)}'), "€")
    R("pers_comp", "Personale: competenza totale", lambda t: "+".join(x(f"pers_{k}", t) for k in CLS6 if k != "compliance"), "€", bold=True)
    R("pers_pag", "Personale: pagamenti totali", lambda t: "+".join(x(f"pp_{k}", t) for k in CLS6 if k != "compliance"), "€", bold=True)
    return tariffa


def motore3(M, KO, tariffa):
    S, R, T = M.motore_parte2
    x = X
    nomi_att = {a: n for a, n, _ in COP_ATT}
    M.sez("10. Registro dei costi (competenza mensile; IVA e pagamento per voce)", 0)
    M.nota("Classe: cogs · attivazione · vendita · rnd · gea · compliance. Pagamento: f = fornitore (+PAG_FORNITORI_MESI), "
           "0 = nel mese, P = premio annuale anticipato (solo cassa), n = quota di competenza del premio.")
    voci = []

    def V(key, label, cls, cat, pag, fn, note=""):
        voci.append(key)
        R(key, label, fn, "€", FMT_EUR, attr=(cls, cat, pag, None), note=note)

    def annuale(key, label, cls, cat, inizio, premio, cond="TRUE"):
        V(key + "_P", f"{label}: premio annuale pagato", cls, cat, "P",
          lambda t: f'IF(AND({cond},{T(t)}>={inizio},MOD({T(t)}-{inizio},12)=0),{premio(t)},0)')
        V(key, f"{label}: competenza (1/12 del premio)", cls, cat, "n",
          lambda t: f'SUM({XR(key + "_P", max(1, t - 11), t)})/12' if t >= 1 else "0")

    infra = lambda t, prov: interp(x("x10", t), "cv_INFRA_PTS", 7, lambda k: f'INDEX(cv_INFRA_VAL,MATCH({prov},cv_INFRA_KEY,0),{k})')
    V("TEC_INFRA", "Infrastruttura cloud", "cogs", "infra", "f",
      lambda t: f'IF({T(t)}>=k_PIL,{infra(t, x("prov", t))}-IF(AND({x("prov", t)}="OVH_HDS",TEC_SUPPORTO_HDS="no"),c_SUPPORTO_HDS,0),0)')
    V("TEC_CAMBIO_SOVRAPP", "Doppio esercizio al cambio di provider", "cogs", "infra", "f",
      lambda t: f'IF(AND({T(t)}>=k_PIL,{T(t)}>=k_CAMBIO,{T(t)}<k_CAMBIO+INT(c_CAMBIO_SOVRAPP)),{infra(t, "TEC_CLOUD")},0)')
    V("TEC_INFRA_PRE", "Infrastruttura di pre-produzione (prima dei piloti)", "rnd", "infra", "f",
      lambda t: f'IF(AND({T(t)}<k_PIL,{T(t)}>=k_PIL-c_INFRA_PRE_MESI,{T(t)}>=k_SVI),INDEX(cv_INFRA_VAL,MATCH({x("prov", t)},cv_INFRA_KEY,0),1)-IF({x("prov", t)}="OVH_HDS",c_SUPPORTO_HDS,0),0)')
    V("TEC_EGRESS", "Egress dei dati al cambio di provider", "cogs", "infra", "f",
      lambda t: f'IF({T(t)}=k_CAMBIO,{x("N", t)}*c_DATI_STUDIO*MAX({XC("N", t)}/MAX(1,{x("N", t)})/12,1/12)*INDEX(cv_EGRESS_VAL,MATCH(TEC_CLOUD,cv_EGRESS_KEY,0),1),0)')
    V("TEC_AI_STUDIO", "AI a consumo", "cogs", "ai", "f", lambda t: f'{x("N", t)}*{x("u_ai", t)}')
    R("gpu_need", "GPU necessarie (solo B2)",
      lambda t: f'IF(AND({x("stack", t)}="B2",{x("N", t)}>0),MAX(1,-INT(-({x("audio", t)}/c_PICCO_GG_OP*c_PICCO_Q_UP/60*c_PICCO_BURST/c_PICCO_RTFX-1E-9)))+c_PICCO_RIDOND,0)',
      "GPU", FMT_NUM, "max")
    R("gpu_add", "GPU impegnate nel mese (impegno di c_GPU_IMPEGNO mesi)",
      lambda t: f'MAX(0,{x("gpu_need", t)}-' + (f'SUM(INDEX({XR("gpu_add")},MAX(1,{T(t)}-c_GPU_IMPEGNO+1)):INDEX({XR("gpu_add")},{T(t)}-1))' if t > 1 else "0") + ")",
      "GPU", FMT_NUM)
    R("gpu_pag", "GPU pagate (impegni in corso)", lambda t: f'SUM(INDEX({XR("gpu_add")},MAX(1,{T(t)}-c_GPU_IMPEGNO+1)):INDEX({XR("gpu_add")},{T(t)}))', "GPU", FMT_NUM, "max")
    V("TEC_AI_GPU_STT", "GPU per la trascrizione (B2)", "cogs", "gpu", "f", lambda t: f'{x("gpu_pag", t)}*c_GPU_PREZZO')
    V("TEC_AI_VARIE", "Varie dell'esercizio GPU (B2)", "cogs", "gpu", "f",
      lambda t: f'IF({x("gpu_pag", t)}>0,c_AI_VARIE_FISSO+{x("N", t)}*c_AI_VARIE_STUDIO,0)')
    V("TEC_AI_TEST", "AI per sviluppo e collaudo", "rnd", "ai", "f",
      lambda t: f'IF({T(t)}>=k_SVI,IF({T(t)}<k_PIL,c_AI_TEST_SVI,c_AI_TEST_ESE)*CHOOSE(MATCH({x("stack", t)},{STACKS},0),c_AI_A1_2,c_AI_A2_2,c_AI_A3_2,c_AI_B1_2,c_AI_B1_2)*k_PRZ_AI,0)')
    V("TEC_CONN_TEST", "Connettori in collaudo (documenti e firme)", "rnd", "connettori", "f",
      lambda t: f'IF({T(t)}>=k_SVI,c_TEST_DOC*{x("pdoc", t)}+c_TEST_FEA*{x("fea_u", t)},0)')
    V("TEC_CONN_TEST_WA", "WhatsApp in collaudo", "rnd", "wa", "f", lambda t: f'IF({T(t)}>=k_SVI,c_TEST_WA*c_WA_UTILITY,0)')
    V("TEC_CONN_DOC", "Documenti fiscali all'intermediario", "cogs", "connettori", "f", lambda t: f'{x("N", t)}*{x("u_doc", t)}')
    V("SRV_FEA_COSTO", "Firme FEA (fornitore)", "cogs", "fea", "f",
      lambda t: f'IF(OR(SRV_FEA="diretto",SRV_FEA="non_attivo"),0,{x("vis", t)}*c_FEA_VISITA*{x("fea_u", t)})')
    V("SRV_WA_COSTO", "WhatsApp (fornitore)", "cogs", "wa", "f", lambda t: f'IF(OR(SRV_WA="diretto",SRV_WA="non_attivo"),0,{x("N", t)}*k_WA_COSTO)')
    V("SRV_CONSERV_COSTO", "Conservazione a norma (fornitore)", "cogs", "conserv", "f",
      lambda t: f'IF(OR(SRV_CONSERV="diretto",SRV_CONSERV="non_attivo"),0,{x("N", t)}*{x("cons_u", t)})')
    V("INC_SDI_TOOF", "Invio a SDI delle fatture di Toof", "cogs", "connettori", "f", lambda t: f'{x("n_fatt", t)}*{x("pdoc", t)}')
    annuale("TEC_CONN_CASA", "Google CASA (Gmail)", "cogs", "casa", "k_LANCIO", lambda t: "c_CASA", 'TEC_GMAIL_READONLY="si"')
    V("INC_COMMISSIONI", "Commissioni d'incasso", "cogs", "commissioni", "0",
      lambda t: f'{x("incassi", t)}*k_INC_PCT+{x("incassi_n", t)}*k_INC_FISSO+{x("fatt_netto", t)}*k_BILL')
    V("ACQ_FISSO", "Marketing fisso", "vendita", "marketing", "f", lambda t: f'IF({T(t)}>=MAX(k_SVI,k_LANCIO-ACQ_LAG),ACQ_FISSO,0)')
    V("ACQ_CAC_VAR", "Costo esterno per contratto non referral (ACQ_LAG mesi prima della firma)", "vendita", "marketing", "f",
      lambda t: (f'IF({T(t)}<k_SVI,0,IF({T(t)}=k_SVI,ACQ_CAC_VAR*IF(1+ACQ_LAG>{H},0,SUM(INDEX({XR("firme_dir")},1+ACQ_LAG):INDEX({XR("firme_dir")},MIN({H},k_SVI+ACQ_LAG)))),'
                 f'ACQ_CAC_VAR*{XI("firme_dir", f"{T(t)}+ACQ_LAG")}))'))
    for a in ATT6:
        V(f"EST_{a}", f"Lavoro esterno: {nomi_att[a]}", ATT_CLS[a], "esterni", "f", lambda t, a=a: f'{x(f"ext_{a}", t)}*{tariffa[a]}')
    V("RIS_STRUMENTI", "Strumenti per posto di sviluppo", "rnd", "strumenti", "f",
      lambda t: f'({x("dR_SVI", t)}*{x("f_FS", t)}+{x("dF_SVI", t)}*{x("f_F", t)}+{x("dN_SVI", t)}*{x("f_N", t)})/k_ORE_FTE*c_STRUMENTI')
    V("AST_STRUMENTI", "Helpdesk per posto di assistenza", "cogs", "strumenti", "f", lambda t: f'{x("fte_AST", t)}*AST_STRUMENTI')
    V("GEA_COSTITUZIONE", "Costituzione: onorari", "gea", "costituzione_onorario", "f", lambda t: f'IF({T(t)}=k_SVI,c_COSTITUZIONE-k_COST_IMP,0)')
    V("GEA_COSTITUZIONE_IMPOSTE", "Costituzione: imposte fisse", "gea", "imposte", "0", lambda t: f'IF({T(t)}=k_SVI,k_COST_IMP,0)')
    gea = [("GEA_TASSA_LIBRI", "Tassa vidimazione libri", "imposte", "0", lambda t: f'IF(AND({x("mc", t)}=3,{T(t)}>12),c_TASSA_LIBRI,0)'),
           ("GEA_CCIAA", "Diritto camerale", "imposte", "0", lambda t: f'IF({x("mc", t)}=6,c_CCIAA,0)'),
           ("GEA_COMMERCIALISTA", "Commercialista", "gea_servizi", "f", lambda t: "GEA_COMMERCIALISTA/12"),
           ("GEA_PAGHE", "Elaborazione paghe", "gea_servizi", "f", lambda t: f'GEA_PAGHE*{x("persone", t)}'),
           ("GEA_BANCA", "Banca", "banca", "0", lambda t: "GEA_BANCA"),
           ("GEA_SOFTWARE", "Software di produttività", "software", "f", lambda t: f'c_SOFTWARE*{x("persone", t)}'),
           ("GEA_SEDE", "Sede", "gea_servizi", "f", lambda t: "c_SEDE")]
    for k, lab, cat, pg, fn in gea:
        V(k, lab, "gea", cat, pg, lambda t, fn=fn: f'IF({T(t)}>=k_SVI,{fn(t)},0)')
    V("GEA_VARIE", "Varie G&A", "gea", "gea_servizi", "f", lambda t: "GEA_VARIE*(" + "+".join(x(k, t) for k, *_ in gea) + ")")
    annuale("GEA_ASSICURAZIONI", "Assicurazioni generali", "gea", "rc_polizza", "k_SVI", lambda t: "GEA_ASSICURAZIONI")
    V("GEA_LEGALE_RACCOLTA", "Legale della raccolta (a ogni tranche)", "gea", "legale", "f",
      lambda t: (f'GEA_LEGALE_RACCOLTA*IF(FIN_MODO="fabbisogno",IF({T(t)}=k_SVI,1,0),'
                 f'MIN(1,({T(t)}=FIN_T1_MESE)*(FIN_T1_EUR>0)+({T(t)}=FIN_T2_MESE)*(FIN_T2_EUR>0)+({T(t)}=FIN_T3_MESE)*(FIN_T3_EUR>0)))'))
    V("CMP_LEG", "Pareri legali di M1", "compliance", "legale", "f", lambda t: f'IF(AND({T(t)}>=k_SVI,{T(t)}<=k_M1_FINE),k_LEG/k_D1,0)')
    V("CMP_TEST_INIZ", "Test di sicurezza iniziale", "compliance", "compliance", "f",
      lambda t: f'IF(AND(COP_TEST_SICUREZZA="esterna",{T(t)}=k_LANCIO-1),c_TEST_INIZ,0)')
    cmp_ = lambda t, k: interp(x("x10", t), f"cv_{k}_PTS", 4, lambda j: f"INDEX(cv_{k}_VAL,1,{j})")
    V("CMP_TEST_SICUREZZA", "Test di sicurezza annuale", "compliance", "compliance", "f",
      lambda t: f'IF(AND(COP_TEST_SICUREZZA="esterna",{T(t)}>k_LANCIO,MOD({T(t)}-k_LANCIO,12)=0),{cmp_(t, "SIC")},0)')
    V("CMP_DPO", "DPO esterno", "compliance", "compliance", "f",
      lambda t: f'IF(AND({T(t)}>=k_LANCIO,{x("N", t)}>=CMP_DPO_SOGLIA,COP_DPO="esterna"),{cmp_(t, "DPO")}/12,0)')
    V("CMP_PRIVACY_MANUT", "Manutenzione privacy", "compliance", "compliance", "f", lambda t: f'IF({T(t)}>=k_LANCIO,{cmp_(t, "PRV")}/12,0)')
    V("CMP_MANUT_FISC", "Manutenzione fiscale", "compliance", "compliance", "f", lambda t: f'IF({T(t)}>=k_LANCIO,{cmp_(t, "FIS")}/12,0)')
    annuale("CMP_RC", "Polizza RC prodotto", "compliance", "rc_polizza", "k_SVI", lambda t: f'IF({x("N", t)}>200,CMP_RC_OLTRE_200,c_RC)')
    V("CMP_MDR", "Percorso MDR (una tantum)", "compliance", "mdr", "f",
      lambda t: f'IF(AND(TEC_MDR="si",{T(t)}>=k_SVI,{T(t)}<k_SVI+MDR_DURATA),c_MDR_UNA/MDR_DURATA,0)')
    V("CMP_MDR_ANNUO", "MDR: mantenimento", "compliance", "mdr", "f", lambda t: f'IF(AND(TEC_MDR="si",{T(t)}>=k_SVI+MDR_DURATA),c_MDR_ANNUO/12,0)')
    V("CMP_ISO", "Certificazione ISO", "compliance", "compliance", "f", lambda t: f'IF(AND(CMP_ISO="si",{T(t)}=k_LANCIO),c_ISO_UNA,0)')
    V("CMP_ISO_ANNUO", "ISO: mantenimento", "compliance", "compliance", "f", lambda t: f'IF(AND(CMP_ISO="si",{T(t)}>=k_LANCIO),c_ISO_ANNUO/12,0)')
    M.voci = voci
    return voci


def motore4(M, KO, voci):
    S, R, T = M.motore_parte2
    x = X
    v0, v1 = voci[0], voci[-1]
    ws = M.ws

    def blk(col):            # colonna d'attributo del registro (D..G) su tutte le voci
        r0, r1 = Reg.righe[v0][1], Reg.righe[v1][1]
        return f"${col}${r0}:${col}${r1}"

    def mese(t, off="0"):    # colonna del mese t − off nel registro (INDEX con riga 0)
        r0, r1 = Reg.righe[v0][1], Reg.righe[v1][1]
        blocco = f"${CL(C0C)}${r0}:${CL(C0C + H - 1)}${r1}"
        return f"INDEX({blocco},0,{T(t)}-{off})"

    M.sez("11. Costi per classe, IVA sugli acquisti, pagamenti", 0)
    for k in CLS6:
        R(f"comp_{k}", f"{CLS_NOME[k]}: competenza",
          lambda t, k=k: f'SUMPRODUCT(({blk("D")}="{k}")*({blk("F")}<>"P"),{mese(t)})' + (f'+{x(f"pers_{k}", t)}' if k != "compliance" else ""), "€")
    R("iva_acq", "IVA detraibile sugli acquisti", lambda t: f'SUMPRODUCT(({blk("F")}<>"n")*{blk("G")},{mese(t)})', "€")
    for k in CLS6:
        def pagf(t, k=k):
            f_ = f'IF({T(t)}-PAG_FORNITORI_MESI>=1,SUMPRODUCT(({blk("D")}="{k}")*({blk("F")}="f")*(1+{blk("G")}),{mese(t, "PAG_FORNITORI_MESI")}),0)'
            z = f'SUMPRODUCT(({blk("D")}="{k}")*(({blk("F")}="0")+({blk("F")}="P"))*(1+{blk("G")}),{mese(t)})'
            return f_ + "+" + z + (f'+{x(f"pp_{k}", t)}' if k != "compliance" else "")
        R(f"pag_{k}", f"{CLS_NOME[k]}: pagamenti (IVA inclusa)", pagf, "€")
    R("prepagati", "Risconti attivi (premi annuali pagati in anticipo)",
      lambda t: f'{x("prepagati", t - 1)}+SUMPRODUCT(({blk("F")}="P")-({blk("F")}="n"),{mese(t)})', "€", tot="last")

    # ------------------------------------------------------------------ conto economico
    M.sez("12. Conto economico", 0)
    R("ce_ric", "Ricavi", lambda t: x("ric_tot", t), "€", bold=True)
    R("ce_cogs", "Costo del servizio (COGS)", lambda t: x("comp_cogs", t), "€")
    R("ce_ml", "Margine lordo", lambda t: f'{x("ce_ric", t)}-{x("ce_cogs", t)}', "€", bold=True)
    R("ce_att", "Attivazione (onboarding)", lambda t: x("comp_attivazione", t), "€")
    R("ce_ven", "Vendita e marketing", lambda t: x("comp_vendita", t), "€")
    R("capx", "Sviluppo capitalizzato", lambda t: f'IF(AND(SVI_CAPITALIZZA="si",{T(t)}>=k_SVI,{T(t)}<k_LANCIO),{x("comp_rnd", t)},0)', "€")
    R("ce_rnd", "Sviluppo (R&D) a conto economico", lambda t: f'{x("comp_rnd", t)}-{x("capx", t)}', "€")
    R("ce_gea", "Generali e amministrative", lambda t: x("comp_gea", t), "€")
    R("ce_cmp", "Legale e compliance", lambda t: x("comp_compliance", t), "€")
    R("ce_perd", "Perdite su crediti (al netto dell'IVA recuperata)", lambda t: f'{x("perdite_l", t)}-{x("iva_rec", t)}', "€")
    R("ebitda", "EBITDA",
      lambda t: f'{x("ce_ml", t)}-{x("ce_att", t)}-{x("ce_ven", t)}-{x("ce_rnd", t)}-{x("ce_gea", t)}-{x("ce_cmp", t)}-{x("ce_perd", t)}', "€", bold=True)
    R("amm", "Ammortamenti",
      lambda t: f'IF(AND(SVI_CAPITALIZZA="si",{T(t)}>=k_LANCIO,{T(t)}<=k_LANCIO+SVI_VITA_UTILE*12-1),SUM({XR("capx")})/(SVI_VITA_UTILE*12),0)', "€")
    R("ebit", "EBIT", lambda t: f'{x("ebitda", t)}-{x("amm", t)}', "€")
    R("oneri", "Oneri finanziari (interessi IVA trimestrale)", lambda t: x("iva_int", t), "€")
    R("ebt", "Risultato prima delle imposte", lambda t: f'{x("ebit", t)}-{x("oneri", t)}', "€")
    M.sez("12.1 Imposte (IRES con riporto delle perdite, IRAP; registrate a dicembre)", 1)
    R("ebt_y", "Risultato dell'anno (a dicembre)", lambda t: f'IF({x("mc", t)}=12,SUM({XR("ebt", max(1, t - 11), t)}),0)', "€")
    R("birap_y", "Base IRAP dell'anno (EBIT + compensi amministratori)",
      lambda t: f'IF({x("mc", t)}=12,SUM({XR("ebit", max(1, t - 11), t)})+IF(FON_REGIME="amministratore",SUM({XR("fon_costo", max(1, t - 11), t)}),0),0)', "€")
    R("uso_pu", "Perdite illimitate usate", lambda t: f'IF(AND({x("mc", t)}=12,{x("ebt_y", t)}>0),MIN({x("pu", t - 1)},{x("ebt_y", t)}),0)', "€")
    R("uso_pl", "Perdite limitate usate (80%)",
      lambda t: f'IF(AND({x("mc", t)}=12,{x("ebt_y", t)}>0),MIN({x("pl", t - 1)},0.8*({x("ebt_y", t)}-{x("uso_pu", t)})),0)', "€")
    R("pu", "Perdite riportabili senza limite (primi tre periodi)",
      lambda t: f'{x("pu", t - 1)}-{x("uso_pu", t)}+IF(AND({x("mc", t)}=12,{x("ebt_y", t)}<0,{x("anno", t)}<=3),-{x("ebt_y", t)},0)', "€", tot="last")
    R("pl", "Perdite riportabili all'80%",
      lambda t: f'{x("pl", t - 1)}-{x("uso_pl", t)}+IF(AND({x("mc", t)}=12,{x("ebt_y", t)}<0,{x("anno", t)}>3),-{x("ebt_y", t)},0)', "€", tot="last")
    R("ires", "IRES", lambda t: f'IF(TAX_MODO="calcolate",MAX(0,{x("ebt_y", t)}-{x("uso_pu", t)}-{x("uso_pl", t)})*c_IRES/100,0)', "€")
    R("irap", "IRAP", lambda t: f'IF(TAX_MODO="calcolate",MAX(0,{x("birap_y", t)})*c_IRAP/100,0)', "€")
    R("imposte", "Imposte sul reddito", lambda t: f'{x("ires", t)}+{x("irap", t)}', "€")
    R("netto", "Risultato netto", lambda t: f'{x("ebt", t)}-{x("imposte", t)}', "€", bold=True)
    R("imp_dov", "Imposte dovute nel mese (saldo e acconti, metodo storico)",
      lambda t: (f'IF(AND({x("mc", t)}=6,{T(t)}>=18),{x("imposte", t - 6)}-{x("imposte", t - 18)}+0.4*{x("imposte", t - 6)},'
                 f'IF(AND({x("mc", t)}=11,{T(t)}>=23),0.6*{x("imposte", t - 11)},0))'), "€")
    R("imp_cred", "Credito d'imposta riportato",
      lambda t: f'IF(OR(AND({x("mc", t)}=6,{T(t)}>=18),AND({x("mc", t)}=11,{T(t)}>=23)),MAX(0,{x("imp_cred", t - 1)}-{x("imp_dov", t)}),{x("imp_cred", t - 1)})',
      "€", tot="last")
    R("vers_imp", "Versamenti di imposte", lambda t: f'MAX(0,{x("imp_dov", t)}-{x("imp_cred", t - 1)})', "€")

    # ------------------------------------------------------------------ IVA
    M.sez("13. Liquidazione IVA (trimestrale finché ammessa, credito riportato)", 0)
    R("fatt_y", "Fatturato dell'anno precedente", lambda t: "0" if t <= 12 else f'SUM({XR("fatt_netto", 12 * ((t - 1) // 12 - 1) + 1, 12 * ((t - 1) // 12))})', "€")
    R("iva_m", "Regime mensile (1) o trimestrale (0)",
      lambda t: f'IF(IVA_LIQ="mensile",1,IF(OR({x("anno", t)}=1,{x("fatt_y", t)}<=500000),0,1))', "1/0", FMT_GEN, None)
    R("iva_fine", "Fine del periodo di liquidazione", lambda t: f'IF(OR({x("iva_m", t)}=1,MOD({x("mc", t)},3)=0),1,0)', "1/0", FMT_GEN, None)
    R("iva_per", "Saldo del periodo in corso", lambda t: (f'IF({x("iva_fine", t - 1)}=1,0,{x("iva_per", t - 1)})' if t > 1 else "0") + f'+{x("iva_out", t)}-{x("iva_acq", t)}', "€")
    R("iva_x", "Saldo da liquidare (dopo il credito riportato)", lambda t: f'IF({x("iva_fine", t)}=1,{x("iva_per", t)}-{x("iva_rip", t - 1)},0)', "€")
    R("iva_rip", "Credito IVA riportato", lambda t: f'IF({x("iva_fine", t)}=1,MAX(0,-{x("iva_x", t)}),{x("iva_rip", t - 1)})', "€", tot="last")
    R("iva_due", "IVA dovuta (con interessi se trimestrale)", lambda t: f'IF({x("iva_x", t)}>0,{x("iva_x", t)}*(1+IF({x("iva_m", t)}=1,0,0.01)),0)', "€")
    R("iva_lag", "Mesi fino al versamento", lambda t: f'IF({x("iva_m", t)}=1,1,IF({x("mc", t)}=12,3,2))', "mesi", FMT_GEN, None)
    R("vers_iva", "Versamenti IVA", lambda t: "+".join(f'IF({x("iva_lag", t - k)}={k},{x("iva_due", t - k)},0)' if t - k >= 1 else "0" for k in (1, 2, 3)), "€")
    R("iva_int", "Interessi IVA trimestrale (pagati con il versamento)",
      lambda t: "+".join(f'IF(AND({x("iva_lag", t - k)}={k},{x("iva_m", t - k)}=0,{x("iva_x", t - k)}>0),{x("iva_x", t - k)}*0.01,0)' if t - k >= 1 else "0"
                         for k in (1, 2, 3)), "€")

    # ------------------------------------------------------------------ cassa e finanziamento
    M.sez("14. Cassa, fabbisogno e finanziamento", 0)
    R("usc", "Uscite operative (fornitori, personale, IVA, imposte)", lambda t: "+".join(x(f"pag_{k}", t) for k in CLS6) + f'+{x("vers_iva", t)}+{x("vers_imp", t)}', "€")
    R("usc_lorde", "Uscite lorde (con i rimborsi ai clienti)", lambda t: f'{x("usc", t)}+{x("rimborsi", t)}', "€")
    R("fl_op", "Flusso di cassa operativo", lambda t: f'{x("incassi", t)}-{x("rimborsi", t)}-{x("usc", t)}+{x("capx", t)}', "€", bold=True)
    R("fl_inv", "Flusso degli investimenti (sviluppo capitalizzato)", lambda t: f'-{x("capx", t)}', "€")
    R("cassa0", "Cassa senza nuovo capitale", lambda t: (x("cassa0", t - 1) if t > 1 else "FIN_CASSA_INIZIALE") + f'+{x("fl_op", t)}+{x("fl_inv", t)}', "€", tot="min", bold=True)
    S("k_MIN", "Minimo della cassa senza capitale", f"MIN({XR('cassa0')})", "€", FMT_EUR)
    S("k_TMIN", "Mese del minimo di cassa", f"MATCH(k_MIN,{XR('cassa0')},0)", "mese")
    S("k_USC_MEDIE", "Uscite lorde medie dei 12 mesi fino al minimo",
      f"AVERAGE(INDEX({XR('usc_lorde')},MAX(1,k_TMIN-11)):INDEX({XR('usc_lorde')},k_TMIN))", "€/mese", FMT_EUR)
    S("k_RISERVA", "Riserva di cassa", 'IF(FIN_RISERVA_CRITERIO="importo",FIN_RISERVA_EUR,FIN_RISERVA_MESI*k_USC_MEDIE)', "€", FMT_EUR)
    S("k_DEFICIT", "Deficit massimo (senza capitale)", "MAX(0,-k_MIN)", "€", FMT_EUR)
    S("k_K", "Capitale necessario (deficit + riserva)", "MAX(0,k_RISERVA-k_MIN)", "€", FMT_EUR)
    R("neg0", "Mesi con cassa senza capitale negativa", lambda t: f'IF({x("cassa0", t)}<-1E-9,{T(t)},999)', "mese", FMT_GEN, "min")
    S("k_PRIMO_DEF", "Primo mese di deficit senza capitale (999 = mai)", f"MIN({XR('neg0')})", "mese")
    R("capitale", "Capitale versato nel mese",
      lambda t: f'IF(FIN_MODO="fabbisogno",IF({T(t)}=k_SVI,k_K,0),({T(t)}=FIN_T1_MESE)*FIN_T1_EUR+({T(t)}=FIN_T2_MESE)*FIN_T2_EUR+({T(t)}=FIN_T3_MESE)*FIN_T3_EUR)', "€")
    R("cassa", "Cassa di fine mese", lambda t: f'{x("cassa0", t)}+{XC("capitale", t)}', "€", tot="min", bold=True)
    R("neg", "Mesi con cassa negativa", lambda t: f'IF({x("cassa", t)}<-1E-9,{T(t)},999)', "mese", FMT_GEN, "min")
    R("sottoR", "Mesi con cassa sotto la riserva", lambda t: f'IF({x("cassa", t)}<k_RISERVA-1E-9,{T(t)},999)', "mese", FMT_GEN, "min")
    S("k_PRIMO_NEG", "Primo mese con cassa negativa (999 = mai)", f"MIN({XR('neg')})", "mese")
    S("k_PRIMO_SOTTO_R", "Primo mese sotto la riserva (999 = mai)", f"MIN({XR('sottoR')})", "mese")
    S("k_AGGIUNTIVO", "Capitale aggiuntivo per restare sopra la riserva (stesse date)", f"MAX(0,k_RISERVA-MIN({XR('cassa')}))", "€", FMT_EUR)
    S("k_TARDIVA", "Tranche disponibili dopo un mese di cassa negativa",
      "(FIN_MODO<>\"fabbisogno\")*((FIN_T1_EUR>0)*(k_PRIMO_NEG<FIN_T1_MESE)+(FIN_T2_EUR>0)*(k_PRIMO_NEG<FIN_T2_MESE)+(FIN_T3_EUR>0)*(k_PRIMO_NEG<FIN_T3_MESE))", "n")
    S("k_CAPITALE", "Capitale versato nel piano", f"SUM({XR('capitale')})", "€", FMT_EUR)
    R("finanziato", "Mese coperto dal capitale (0 = proiezione non finanziata)", lambda t: f'IF({T(t)}<k_PRIMO_NEG,1,0)', "1/0", FMT_GEN, None)

    # ------------------------------------------------------------------ stato patrimoniale
    M.sez("15. Stato patrimoniale di controllo", 0)
    R("debiti_op", "Debiti verso fornitori, personale ed enti",
      lambda t: (f'{x("debiti_op", t - 1)}+SUMPRODUCT((({blk("F")}="f")+({blk("F")}="0"))*(1+{blk("G")}),{mese(t)})+{x("pers_comp", t)}-{x("tfr", t)}'
                 f'-(' + "+".join(x(f"pag_{k}", t) for k in CLS6) + f')+SUMPRODUCT(({blk("F")}="P")*(1+{blk("G")}),{mese(t)})'), "€", tot="last")
    R("tfr_c", "TFR", lambda t: f'{x("tfr_c", t - 1)}+{x("tfr", t)}', "€", tot="last")
    R("d_iva", "IVA: debito (+) o credito (−) maturato",
      lambda t: f'{x("d_iva", t - 1)}+{x("iva_out", t)}-{x("iva_acq", t)}-({x("vers_iva", t)}-{x("iva_int", t)})', "€", tot="last")
    R("d_imp", "Imposte: debito (+) o credito (−)", lambda t: f'{x("d_imp", t - 1)}+{x("imposte", t)}-{x("vers_imp", t)}', "€", tot="last")
    R("immob", "Immobilizzazioni (sviluppo capitalizzato netto)", lambda t: f'{x("immob", t - 1)}+{x("capx", t)}-{x("amm", t)}', "€", tot="last")
    R("cap_vers", "Capitale versato (con la cassa iniziale)", lambda t: f'FIN_CASSA_INIZIALE+{XC("capitale", t)}', "€", tot="last")
    R("ris_cum", "Risultati cumulati", lambda t: XC("netto", t), "€", tot="last")
    R("squadra", "Squadratura (attivo − passivo − patrimonio)",
      lambda t: (f'{x("cassa", t)}+{x("crediti", t)}+MAX(0,-{x("d_iva", t)})+{x("prepagati", t)}+{x("immob", t)}+MAX(0,-{x("d_imp", t)})'
                 f'-({x("debiti_op", t)}+{x("tfr_c", t)}+MAX(0,{x("d_iva", t)})+MAX(0,{x("d_imp", t)})+{x("risconti_p", t)})-{x("cap_vers", t)}-{x("ris_cum", t)}'),
      "€", FMT_EUR2, "max")


def motore5(M, KO):
    S, R, T = M.motore_parte2
    x = X
    M.sez("16. Pareggi", 0)

    def pareggio(key, serie, lab, n="BREAKEVEN_MESI", da=1):
        R(f"{key}_ok", f"{lab}: mese ≥ 0", lambda t: f'IF(AND({T(t)}>={da},{serie(t)}>=-1E-9),1,0)', "1/0", FMT_GEN, None)
        R(f"{key}_run", f"{lab}: mesi consecutivi ≥ 0", lambda t: f'IF({x(f"{key}_ok", t)}=1,{x(f"{key}_run", t - 1)}+1,0)', "mesi", FMT_GEN, None)
        R(f"{key}_p", f"{lab}: primo mese di una serie di {n}", lambda t: f'IF({x(f"{key}_run", t)}>={n},{T(t)}-{n}+1,999)', "mese", FMT_GEN, "min")
        R(f"{key}_coda", f"{lab}: ≥ 0 da qui alla fine del piano",
          lambda t: f'IF(AND({x(f"{key}_ok", t)}=1,' + (f'{x(f"{key}_coda", t + 1)}=1' if t < H else "TRUE") + '),1,0)', "1/0", FMT_GEN, None)
        R(f"{key}_s", f"{lab}: mesi stabili", lambda t: f'IF({x(f"{key}_coda", t)}=1,{T(t)},999)', "mese", FMT_GEN, "min")
    pareggio("pe", lambda t: x("ebitda", t), "EBITDA")
    pareggio("pn", lambda t: x("netto", t), "Risultato netto")
    R("roll12", "Flusso operativo degli ultimi 12 mesi", lambda t: f'SUM({XR("fl_op", t - 11, t)})' if t >= 12 else "-1", "€")
    pareggio("pc", lambda t: x("roll12", t), "Cassa (12 mesi)", n="1", da=12)
    S("k_BE_EBITDA", "Pareggio EBITDA (primo mese di BREAKEVEN_MESI consecutivi; 999 = non raggiunto)", f"MIN({XR('pe_p')})", "mese")
    S("k_BE_EBITDA_ST", "EBITDA ≥ 0 stabilmente dal mese", f"MIN({XR('pe_s')})", "mese")
    S("k_BE_NETTO", "Pareggio del risultato netto", f"MIN({XR('pn_p')})", "mese")
    S("k_BE_CASSA", "Pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente)", f"MIN({XR('pc_s')})", "mese")

    M.sez("17. Attribuzione dei costi di acquisizione e attivazione (CAC per coorte, come 05_modello.py)", 0)
    R("firme_tot", "Firme del mese (contratti e accordi pilota)", lambda t: f'{x("firme", t)}+{x("accordi_pil", t)}', "n", FMT_INT)
    R("cvar_f", "ACQ_CAC_VAR riferito alle firme del mese", lambda t: f'IF({T(t)}>=1+ACQ_LAG,{x("firme_dir", t)}*ACQ_CAC_VAR,0)', "€")
    R("uso_ven", "Personale e founder usati per demo e chiusure",
      lambda t: (f'{x("costo_SDR", t)}*{x("dR_VEN", t)}*{x("f_SDR", t)}/MAX({x("cap_SDR", t)},{x("tot_SDR", t)},1E-9)'
                 f'+{x("fon_costo", t)}*{x("dF_VEN", t)}*{x("f_F", t)}/MAX({x("cap_F", t)},1E-9)'), "€")
    R("resto_ven", "Altra spesa commerciale (attribuita alle firme ACQ_LAG mesi dopo)", lambda t: f'{x("comp_vendita", t)}-{x("ACQ_CAC_VAR", t)}-{x("uso_ven", t)}', "€")
    R("w_pil", "Ore di vendita attribuite ai piloti", lambda t: f'{x("accordi_pil", t)}*(c_DEMO_ORE+c_CHIUSURA_ORE)', "h", FMT_NUM)
    R("w_con", "Ore di vendita attribuite ai contratti", lambda t: f'MAX({x("L_VEN", t)}-MIN({x("w_pil", t)},{x("L_VEN", t)}),0)', "h", FMT_NUM)
    R("diretto", "Personale di vendita attribuito nel mese", lambda t: f'IF(AND({x("firme_tot", t)}>0,{x("uso_ven", t)}>1E-9),1,0)', "1/0", FMT_GEN, None)
    R("verso", "Costo da attribuire alla prossima firma",
      lambda t: f'IF({x("diretto", t)}=1,0,{x("uso_ven", t)})+{XI("resto_ven", f"{T(t)}-ACQ_LAG")}', "€")
    R("rip_v", "Riporto non ancora attribuito", lambda t: f'IF({x("firme_tot", t)}>0,0,{x("rip_v", t - 1)}+{x("verso", t)})', "€", tot="last")
    R("alloc_v", "Riporto attribuito alle firme del mese", lambda t: f'IF({x("firme_tot", t)}>0,{x("rip_v", t - 1)}+{x("verso", t)},0)', "€")
    R("acq_con", "Acquisizione attribuita ai contratti firmati nel mese",
      lambda t: (f'IF({x("firme_dir", t)}>0,{x("cvar_f", t)},0)+IF({x("diretto", t)}=1,{x("uso_ven", t)}*IF({x("w_pil", t)}+{x("w_con", t)}>1E-9,'
                 f'{x("w_con", t)}/({x("w_pil", t)}+{x("w_con", t)}),{x("firme", t)}/{x("firme_tot", t)}),0)'
                 f'+IF({x("firme_tot", t)}>0,{x("alloc_v", t)}*{x("firme", t)}/{x("firme_tot", t)},0)'), "€")
    R("acq_pil", "Acquisizione attribuita agli accordi pilota",
      lambda t: (f'IF({x("diretto", t)}=1,{x("uso_ven", t)}*IF({x("w_pil", t)}+{x("w_con", t)}>1E-9,{x("w_pil", t)}/({x("w_pil", t)}+{x("w_con", t)}),'
                 f'{x("accordi_pil", t)}/{x("firme_tot", t)}),0)+IF({x("firme_tot", t)}>0,{x("alloc_v", t)}*{x("accordi_pil", t)}/{x("firme_tot", t)},0)'), "€")
    R("grp_firma", "Gruppo di coorte dei contratti firmati (anno di attivazione; 6 = in coda)",
      lambda t: f'IF({T(t)}+k_GOLIVE>{H},6,INT(({T(t)}+k_GOLIVE-1)/12)+1)', "gruppo", FMT_GEN, None)
    R("att_tot", "Attivazioni del mese (commerciali e piloti)", lambda t: f'{x("attiv", t)}+{x("attiv_pil", t)}', "n", FMT_INT)
    R("rip_a", "Costo di attivazione non ancora attribuito", lambda t: f'IF({x("att_tot", t)}>0,0,{x("rip_a", t - 1)}+{x("comp_attivazione", t)})', "€", tot="last")
    R("alloc_a", "Attivazione attribuita alle attivazioni del mese", lambda t: f'IF({x("att_tot", t)}>0,{x("rip_a", t - 1)}+{x("comp_attivazione", t)},0)', "€")
    R("att_con", "… ai clienti commerciali", lambda t: f'IF({x("att_tot", t)}>0,{x("alloc_a", t)}*{x("attiv", t)}/{x("att_tot", t)},0)', "€")
    R("att_pil", "… ai piloti", lambda t: f'IF({x("att_tot", t)}>0,{x("alloc_a", t)}*{x("attiv_pil", t)}/{x("att_tot", t)},0)', "€")
    R("premi_usati", "Premi referral usati (sconti e rimborsi)", lambda t: f'{x("sconto_ref", t)}+{x("pr", t)}', "€")
    R("finestra", "Mesi di maturazione considerati per l'attribuzione dei premi", lambda t: 'IF(k_RIMB=1,1,k_G+(-INT(-k_UNITS)))', "mesi", FMT_GEN, None)
    for g in range(1, 7):
        lab = f"A{g}" if g <= 5 else "in coda"

        def pg(t, g=g):
            a = f'MAX(1,{T(t)}-{x("finestra", t)}+1)'
            gg = f'INDEX({XR("nmat_g")},{a}):INDEX({XR("nmat_g")},{T(t)})'
            nn = f'INDEX({XR("nmat")},{a}):INDEX({XR("nmat")},{T(t)})'
            return f'IF(SUM({nn})>0,{x("premi_usati", t)}*SUMPRODUCT(--({gg}={g}),{nn})/SUM({nn}),0)'
        R(f"premi_g{g}", f"Premi usati attribuiti ai presentati del gruppo {lab}", pg, "€")


def coorti_blocchi(KO):
    """Matrici per coorte (righe) e mese (colonne). Coorte diretta c = studi attivati nel mese c; più piloti in corso e
    piloti convertiti. Valori attesi: firme, referral, piloti e recessi sono interi come in Python; cessazioni, rinnovi,
    mix e assegnazione dei premi sono attesi."""
    p, T, c, idx, rr = KO.p, KO.T, KO.c, KO.idx, KO.rng_idx
    x = X
    DIR = lambda i: i < H
    surv = lambda i, t: (f'IF(k_ANN=1,(1-k_CES)^MAX(0,{T(t)}-{p("ancora", i)}-{p("soglia_ces", i)}+1)*k_REN^INT(({T(t)}-{p("ancora", i)})/CON_DURATA),'
                         f'(1-k_CHURN)^({T(t)}-{p("ancora", i)}))')

    def act(i, t):
        if i == I_PRE:
            return f'IF(AND({T(t)}>=k_PIL,{T(t)}<k_LANCIO),PIL_N,0)'
        tmp = f'+{p("n_rec", i)}*({T(t)}<{p("fine_prova", i)})' if DIR(i) else ""
        return f'IF({T(t)}<{p("ancora", i)},0,{p("n_rest", i)}*{surv(i, t)}{tmp})'
    KO.blocco("ACT", "Studi serviti", act)
    KO.blocco("NONREC", "Studi serviti esclusi i recessi in prova",
              lambda i, t: "0" if i == I_PRE else f'IF({T(t)}<{p("ancora", i)},0,{p("n_rest", i)}*{surv(i, t)})')

    def fee(i, t):
        if i == I_PRE:
            return f'IF(AND({T(t)}>=k_PIL,{T(t)}<k_LANCIO),k_FEE_PIL,0)'
        a = p("ancora", i)
        lan = f'IF(AND(SCO_LANCIO_PCT>0,{a}>=SCO_LANCIO_DA,{a}<=SCO_LANCIO_A,{T(t)}<={a}+SCO_LANCIO_MESI-1),SCO_LANCIO_PCT,0)'
        return f'IF({T(t)}<{a},0,k_FEE*(1+PRZ_RINNOVO)^INT(({T(t)}-{a})/CON_DURATA)*(1-{lan}))'
    KO.blocco("FEE", "Canone medio per studio prima dei premi (€/mese)", fee, last=HX, fmt=FMT_EUR2)

    def cl(i, t):
        if i == I_PRE:
            return "0"
        a, E = p("ancora", i), p("fine_esclusi", i)
        g = f'({a}+k_G*INT(({T(t)}-{a})/k_G))'
        return (f'IF(OR(k_REF=0,k_RIMB=1,{T(t)}<{a}),0,IF({g}>{E},INDEX({XR("K")},MIN({g},{H}))-IF({E}>=1,INDEX({XR("K")},MIN({E},{H})),0),0))')
    KO.blocco("CL", "Premi applicati per studio, cumulati (unità di premio)", cl, last=HX, fmt='0.0000')

    def dd(i, t):
        if i == I_PRE:
            return "0"
        cl0 = c("CL", i, t)
        return (f'IF(OR(k_REF=0,k_RIMB=1),0,IF(REF_SOVRAPPOSIZIONE="banca",'
                f'MIN(1,{cl0}-{idx("CL", i, f"{T(t)}-k_RN")}+k_RF*({idx("CL", i, f"{T(t)}-k_RN")}-{idx("CL", i, f"{T(t)}-k_RN-1")})),'
                f'MIN(1,REF_SCONTO_PCT*({cl0}-{idx("CL", i, f"{T(t)}-REF_SCONTO_MESI")}))))')
    KO.blocco("D", "Quota del canone scontata dai premi referral", dd, last=HX, fmt=FMT_PCT)
    per = lambda i, t: f'SUMPRODUCT({rr("FEE", i, T(t), f"{T(t)}+CON_FATT-1")},1-{rr("D", i, T(t), f"{T(t)}+CON_FATT-1")})'
    bill = lambda i, t: f'AND({T(t)}>={p("ancora", i)},MOD({T(t)}-{p("ancora", i)},CON_FATT)=0)'

    def invc(i, t):
        if i == I_PRE:
            return f'IF(PIL_PREZZO>0,{c("ACT", i, t)}*{c("FEE", i, t)},0)'
        return f'IF({bill(i, t)},{c("NONREC", i, t)}*{per(i, t)},0)'
    KO.blocco("INVC", "Fatture incassabili (imponibile)", invc, fmt=FMT_EUR)
    KO.blocco("INVR", "Fatture ai recessi in prova (stornate a fine prova)",
              lambda i, t: (f'IF(AND({bill(i, t)},{T(t)}<{p("fine_prova", i)}),{p("n_rec", i)}*SUM({rr("FEE", i, T(t), f"{T(t)}+CON_FATT-1")}),0)'
                            if DIR(i) else "0"), fmt=FMT_EUR)
    KO.blocco("REV", "Canone netto rilevato (MRR per coorte)",
              lambda i, t: f'{c("ACT", i, t)}*{c("FEE", i, t)}-{c("NONREC", i, t)}*{c("FEE", i, t)}*{c("D", i, t)}', fmt=FMT_EUR)

    def rett(i, t):
        if i == I_PRE:
            return "0"
        a = p("ancora", i)
        pend = f'{a}+CON_FATT*(INT(({T(t)}-{a})/CON_FATT)+1)-1'
        res = (f'IF(AND(k_ANN=1,{T(t)}-{a}>={p("soglia_ces", i)},MOD({T(t)}-{a},CON_FATT)<>0),'
               f'{c("NONREC", i, t - 1)}*k_CES*SUMPRODUCT({rr("FEE", i, T(t), pend)},1-{rr("D", i, T(t), pend)}),0)')
        sto = f'-IF({T(t)}={p("fine_prova", i)},{p("storno", i)},0)' if DIR(i) else ""
        return res + sto
    KO.blocco("RETT", "Rettifiche: residui alla cessazione e storni dei recessi", rett, fmt=FMT_EUR)
    KO.blocco("PR", "Premi pagati con rimborso (imponibile)",
              lambda i, t: "0" if i == I_PRE else
              f'IF(AND(k_REF=1,k_RIMB=1,{T(t)}-k_LSIGN>={p("idoneo_dal", i)}),{c("NONREC", i, t)}*{c("FEE", i, t)}*{x("kap", t)}*k_UNITS,0)', fmt=FMT_EUR)

    def ninv(i, t, coll=False):
        if i == I_PRE:
            return f'IF(PIL_PREZZO>0,{c("ACT", i, t)},0)'
        rec = f'+IF({T(t)}<{p("fine_prova", i)},{p("n_rec", i)},0)' if (DIR(i) and not coll) else ""
        return f'IF({bill(i, t)},{c("NONREC", i, t)}{rec},0)'
    KO.blocco("NINV", "Fatture emesse (numero)", ninv)
    KO.blocco("NCOLL", "Fatture incassabili (numero)", lambda i, t: ninv(i, t, True))
    KO.blocco("INC", "Incassi (IVA inclusa)", lambda i, t: f'(1-INC_INSOLUTI)*(1+k_IVA)*{idx("INVC", i, f"{T(t)}-k_RIT")}', fmt=FMT_EUR)
    comm = lambda i, t: (f'{c("INC", i, t)}*k_INC_PCT+{idx("NCOLL", i, f"{T(t)}-k_RIT")}*k_INC_FISSO*(INC_INSOLUTI<1)'
                         f'+({c("INVC", i, t)}+{c("INVR", i, t)})*k_BILL')
    hast = lambda i, t: f'IF({T(t)}-{p("base_eta", i)}+1<=12,c_AST_ANNO1,c_AST_ANNI2)'
    KO.blocco("COSTM", "Costi marginali e perdite: AI, documenti, SDI, commissioni, perdite",
              lambda i, t: (f'{c("ACT", i, t)}*({x("u_ai", t)}+{x("u_doc", t)})+{c("NINV", i, t)}*{x("pdoc", t)}+{comm(i, t)}'
                            f'+INC_INSOLUTI*(1+k_IVA)*{idx("INVC", i, f"{T(t)}-k_RIT-INC_PERDITA_MESI")}*IF(IVA_INSOLUTI_RECUPERO="si",1/(1+k_IVA),1)'), fmt=FMT_EUR)
    KO.blocco("COSTA", "Costi allocati: assistenza, GPU (B2), commissioni/SDI/perdite delle fatture accessori",
              lambda i, t: f'{c("ACT", i, t)}*({hast(i, t)}*({x("ast_rint", t)}+{x("ast_rext", t)})+{x("gpu_ps", t)}+{x("acc_ps", t)})', fmt=FMT_EUR)
    KO.blocco("FORN", "Costi del perimetro pagati a fornitori (dopo PAG_FORNITORI_MESI)",
              lambda i, t: (f'{c("ACT", i, t)}*({x("u_ai", t)}+{x("u_doc", t)}+{x("gpu_ps", t)}+{hast(i, t)}*{x("ast_rext", t)}+{x("acc_sdi_ps", t)})'
                            f'+{c("NINV", i, t)}*{x("pdoc", t)}'), fmt=FMT_EUR)
    KO.blocco("CASH", "Contributo di cassa (incassi − rimborsi, IVA esclusa, − pagamenti del perimetro)",
              lambda i, t: (f'({c("INC", i, t)}-(1+k_IVA)*{c("PR", i, t)})/(1+k_IVA)-({comm(i, t)})-{c("ACT", i, t)}*({hast(i, t)}*{x("ast_rint", t)}+{x("acc_now_ps", t)})'
                            f'-IF({T(t)}-PAG_FORNITORI_MESI>=1,{idx("FORN", i, f"{T(t)}-PAG_FORNITORI_MESI")},0)'), fmt=FMT_EUR)
    KO.blocco("DEF", "Fatturato − note di credito − ricavi rilevati (risconto della coorte)",
              lambda i, t: (f'{c("INVC", i, t)}+{c("INVR", i, t)}' + (f'-IF({T(t)}={p("fine_prova", i)},{p("fatt_rec_tot", i)},0)' if DIR(i) else "")
                            + f'-{c("REV", i, t)}-{c("RETT", i, t)}'), fmt=FMT_EUR)
    KO.blocco("SERV", "Costo del servizio da rendere (AI, documenti, assistenza, GPU)",
              lambda i, t: f'{c("ACT", i, t)}*({x("u_ai", t)}+{x("u_doc", t)}+{hast(i, t)}*({x("ast_rint", t)}+{x("ast_rext", t)})+{x("gpu_ps", t)})', fmt=FMT_EUR)
    KO.blocco("PREMI", "Premi referral goduti dai presentatori (sconti e rimborsi)",
              lambda i, t: f'{c("NONREC", i, t)}*{c("FEE", i, t)}*{c("D", i, t)}+{c("PR", i, t)}', fmt=FMT_EUR)


def coorti_parametri(KO):
    """Valori dei parametri di riga (scritti in coorti_scrivi)."""
    out = []
    for i in range(NR):
        if i < H:
            cc = i + 1
            A, Rr = X("attiv", cc), X("recessi", cc)
            out.append({"tipo": f"diretta m{cc}", "ancora": cc, "base_eta": cc, "idoneo_dal": cc + 1,
                        "n_rest": f"={A}-{Rr}", "n_rec": f"={Rr}", "fine_prova": f"={cc}+k_MP", "soglia_ces": "=k_THR",
                        "fine_esclusi": f"={cc + 1}+k_LSIGN-1", "gruppo": (cc - 1) // 12 + 1, "prima_att": f"=IF({A}>0,{cc},999)", "att_mese": f"=IF({A}>0,{cc},0)",
                        "fatt_rec_tot": f"=SUM({KO.riga('INVR', i)})",
                        "storno": f"=IF(k_MP>0,{KO.p('n_rec', i)}*SUM(INDEX({KO.riga('FEE', i)},{cc}):INDEX({KO.riga('FEE', i)},{cc}+MAX(k_MP,1)-1)),0)"})
        elif i == I_PRE:
            out.append({"tipo": "piloti in corso", "ancora": "=k_PIL", "base_eta": "=k_PIL", "idoneo_dal": 999, "n_rest": "=PIL_N", "n_rec": 0,
                        "fine_prova": 999, "soglia_ces": 999, "fine_esclusi": 999, "gruppo": 7, "prima_att": "=IF(PIL_N>0,k_PIL,999)", "att_mese": "=IF(PIL_N>0,k_PIL,0)",
                        "fatt_rec_tot": 0, "storno": 0})
        else:
            out.append({"tipo": "piloti convertiti", "ancora": "=k_LANCIO", "base_eta": "=k_PIL", "idoneo_dal": "=k_LANCIO", "n_rest": "=k_CONV_N",
                        "n_rec": 0, "fine_prova": 999, "soglia_ces": 1, "fine_esclusi": "=k_LANCIO+k_LSIGN-1", "gruppo": 7, "prima_att": 999, "att_mese": 0,
                        "fatt_rec_tot": 0, "storno": 0})
    return out


GRUPPI = [(g, f"A{g}", 12 * (g - 1), 12 * g - 1) for g in range(1, 6)] + [(7, "ex piloti", I_PRE, I_CONV)]
QTY = [("RICB", "Ricavi di canone (convenzione B: premi in nota di credito esclusi)"), ("COSTM", "Costi marginali e perdite"),
       ("COSTA", "Costi allocati"), ("PREMI", "Premi goduti dai presentatori del gruppo"), ("CASH", "Contributo di cassa"),
       ("DEF", "Fatturato − note − ricavi"), ("SERV", "Costo del servizio da rendere"), ("RICON", "Ricavi rilevati (canone + rettifiche)")]


def motore6(M, KO):
    """Tariffe per studio usate dalle coorti (assistenza, GPU, fatture accessori)."""
    S, R, T = M.motore_parte2
    x = X
    M.sez("18. Costi per studio servito usati nelle metriche di coorte", 0)
    R("ast_rint", "Assistenza interna (ruolo e founder): €/ora",
      lambda t: f'IF({x("L_AST", t)}>1E-9,({x("costo_AST", t)}+{x("fon_costo", t)}*{x("dF_AST", t)}*{x("f_F", t)}/MAX({x("cap_F", t)},1E-9))/{x("L_AST", t)},0)',
      "€/h", FMT_EUR2, None)
    R("ast_rext", "Assistenza esterna e strumenti: €/ora",
      lambda t: f'IF({x("L_AST", t)}>1E-9,({x("EST_AST", t)}+{x("AST_STRUMENTI", t)})/{x("L_AST", t)},0)', "€/h", FMT_EUR2, None)
    R("gpu_ps", "GPU e varie (B2) per studio servito", lambda t: f'IF({x("N", t)}>0,({x("TEC_AI_GPU_STT", t)}+{x("TEC_AI_VARIE", t)})/{x("N", t)},0)', "€/studio", FMT_EUR2, None)
    R("acc_comm", "Commissioni sulle fatture accessori",
      lambda t: (f'(1-INC_INSOLUTI)*(1+k_IVA)*{XI("ric_acc", f"{T(t)}-k_RIT")}*k_INC_PCT+{XI("acc_n", f"{T(t)}-k_RIT")}*k_INC_FISSO*(INC_INSOLUTI<1)'
                 f'+{x("ric_acc", t)}*k_BILL'), "€")
    R("acc_sdi", "SDI delle fatture accessori", lambda t: f'{x("acc_n", t)}*{x("pdoc", t)}', "€")
    R("acc_perd", "Perdite sulle fatture accessori",
      lambda t: f'INC_INSOLUTI*(1+k_IVA)*{XI("ric_acc", f"{T(t)}-k_RIT-INC_PERDITA_MESI")}*IF(IVA_INSOLUTI_RECUPERO="si",1/(1+k_IVA),1)', "€")
    R("acc_ps", "… per studio servito (commissioni, SDI, perdite)",
      lambda t: f'IF({x("N", t)}>0,({x("acc_comm", t)}+{x("acc_sdi", t)}+{x("acc_perd", t)})/{x("N", t)},0)', "€/studio", FMT_EUR2, None)
    R("acc_sdi_ps", "… SDI per studio (pagato dopo PAG_FORNITORI_MESI)", lambda t: f'IF({x("N", t)}>0,{x("acc_sdi", t)}/{x("N", t)},0)', "€/studio", FMT_EUR2, None)
    R("acc_now_ps", "… commissioni e incasso mancato per studio (nel mese)",
      lambda t: f'IF({x("N", t)}>0,({x("acc_comm", t)}+INC_INSOLUTI*{XI("ric_acc", f"{T(t)}-k_RIT")})/{x("N", t)},0)', "€/studio", FMT_EUR2, None)


def coorti_scrivi(KO, lib):
    ws = KO.ws
    Reg.cur = ws
    style(ws.cell(1, 1, "Coorti (supporto)"), F_TITLE)
    style(ws.cell(2, 1, "Una riga per coorte: studi attivati nel mese c (dirette), piloti in corso, piloti convertiti. Le colonne B–O "
                        "sono i parametri della coorte; da P i mesi 1–71 (oltre il 60 solo per i canoni fatturati in anticipo). "
                        "Valori attesi: vedi 06_excel.md §4."), F_NOTE)
    for t in range(1, HX + 1):
        cc = C0K + t - 1
        style(ws.cell(4, cc, t), F_WHITE, FILL_HEAD if t <= H else PatternFill("solid", fgColor="7F7F7F"), FMT_GEN, Alignment(horizontal="center"))
        ws.column_dimensions[CL(cc)].width = 9
    style(ws.cell(4, 1, "mese →"), F_NOTE)
    ws.column_dimensions["A"].width = 18
    for k, j in PCOL.items():
        ws.column_dimensions[CL(j)].width = 10
    # parametri
    r = KO.prow0 - 1
    style(ws.cell(r, 1, "Parametri"), F_SUB, FILL_SEC)
    for k, j in PCOL.items():
        style(ws.cell(r, j, k), F_BOLD, FILL_SEC, align=Alignment(horizontal="center", wrap_text=True))
    for i, d in enumerate(coorti_parametri(KO)):
        rr = KO.prow0 + i
        style(ws.cell(rr, 1, d["tipo"]), F_NOTE)
        for k, v in d.items():
            style(ws.cell(rr, PCOL[k], v), F_BASE, fmt=FMT_NUM2 if k in ("n_rest", "storno", "fatt_rec_tot") else FMT_GEN)
    # blocchi
    for nome, label, fn, last, fmt in KO.blocchi:
        r0, _ = KO.pos[nome]
        style(ws.cell(r0 - 1, 1, nome), F_WHITE, FILL_HEAD)
        style(ws.cell(r0 - 1, 2, label), F_SUB, FILL_SEC)
        for j in range(3, C0K + last):
            ws.cell(r0 - 1, j).fill = FILL_SEC
        for i in range(NR):
            style(ws.cell(r0 + i, 1, f"{nome} · {coorti_parametri_lbl(i)}"), F_NOTE)
            for t in range(1, last + 1):
                style(ws.cell(r0 + i, C0K + t - 1, "=" + fn(i, t)), F_BASE, fmt=fmt)
    # tabelle per gruppo ed età
    r = KO.fine + 1
    KO.gpos = {}
    style(ws.cell(r, 1, "Gruppi di coorte per età (mesi dall'attivazione; colonna P = età 1)"), F_SUB, FILL_SEC)
    for j in range(2, C0K + H):
        ws.cell(r, j).fill = FILL_SEC
    r += 1
    hdr = f"$P$4:${CL(C0K + H - 1)}$4"
    for g, gl, i0, i1 in GRUPPI:
        base = f"${CL(PCOL['base_eta'])}${KO.prow0 + i0}:${CL(PCOL['base_eta'])}${KO.prow0 + i1}"
        style(ws.cell(r, 1, f"Gruppo {gl}"), F_WHITE, FILL_HEAD)
        hrow = r
        KO.gpos[(g, "hdr")] = r
        r += 1

        def sub(nome):
            r0, _ = KO.pos[nome]
            return f"$P${r0 + i0}:${CL(C0K + H - 1)}${r0 + i1}"
        for q, ql in QTY:
            style(ws.cell(r, 1, f"{gl} · {q}"), F_NOTE)
            style(ws.cell(r, 2, ql), F_BASE)
            KO.gpos[(g, q)] = r
            for e in range(1, H + 1):
                cond = f"({hdr}-{base}+1={e})"
                if q == "RICB":
                    val = f"({sub('REV')}+{sub('RETT')}-{sub('PR')})"
                elif q == "RICON":
                    val = f"({sub('REV')}+{sub('RETT')})"
                else:
                    val = sub(q)
                style(ws.cell(r, C0K + e - 1, f"=SUMPRODUCT({cond}*{val})"), F_BASE, fmt=FMT_EUR)
            r += 1
        # cumulati e soglie di payback
        cum = lambda q, e: f"SUM($P${KO.gpos[(g, q)]}:{CL(C0K + e - 1)}${KO.gpos[(g, q)]})"
        n0, cac = f"$C${hrow}", f"$F${hrow}"
        der = [("cumM", "LTV marginale cumulato", lambda e: f"{cum('RICB', e)}-{cum('COSTM', e)}"),
               ("cumB", "Contributo B cumulato", lambda e: f"{cum('RICB', e)}-{cum('COSTM', e)}-{cum('COSTA', e)}"),
               ("cumA", "Contributo A cumulato (premi aggiunti)", lambda e: f"{cum('RICB', e)}-{cum('COSTM', e)}-{cum('COSTA', e)}+{cum('PREMI', e)}"),
               ("cumC", "Contributo di cassa cumulato", lambda e: cum("CASH", e)),
               ("obbl", "Accantonamento per servizio fatturato da rendere",
                lambda e: f"MAX(0,{cum('DEF', e)})*IF({cum('RICON', e)}>1E-9,{cum('SERV', e)}/{cum('RICON', e)},0)"),
               ("pbE", "Payback economico (contributo B ≥ CAC B)",
                lambda e: f"IF(AND({n0}>0,ISNUMBER({cac})),IF({CL(C0K + e - 1)}{KO.gpos[(g, 'cumB')]}/{n0}>={cac},{e},999),999)"),
               ("pbC", "Payback di cassa",
                lambda e: f"IF(AND({n0}>0,ISNUMBER({cac})),IF({CL(C0K + e - 1)}{KO.gpos[(g, 'cumC')]}/{n0}>={cac},{e},999),999)"),
               ("pbCA", "Payback di cassa con accantonamento",
                lambda e: f"IF(AND({n0}>0,ISNUMBER({cac})),IF(({CL(C0K + e - 1)}{KO.gpos[(g, 'cumC')]}-{CL(C0K + e - 1)}{KO.gpos[(g, 'obbl')]})/{n0}>={cac},{e},999),999)")]
        for q, ql, fn in der:
            style(ws.cell(r, 1, f"{gl} · {q}"), F_NOTE)
            style(ws.cell(r, 2, ql), F_BOLD if q.startswith("cum") else F_BASE)
            KO.gpos[(g, q)] = r
            for e in range(1, H + 1):
                style(ws.cell(r, C0K + e - 1, "=" + fn(e)), F_BASE, fmt=FMT_EUR if not q.startswith("pb") else FMT_GEN)
            r += 1
        # intestazione del gruppo: numeri della popolazione e CAC
        pr = lambda k: f"${CL(PCOL[k])}${KO.prow0 + i0}:${CL(PCOL[k])}${KO.prow0 + i1}"
        if g <= 5:
            n0f = f"=SUM({pr('n_rest')})+SUM({pr('n_rec')})"
            acq = f"=SUMPRODUCT(--({XR('grp_firma')}={g}),{XR('acq_con')})"
            att = f"=SUMPRODUCT(--({XR('anno')}={g}),{XR('att_con')})"
            premi = f"=SUM({XR(f'premi_g{g}')})"
        else:
            n0f, acq, att, premi = "=PIL_N", f"=SUM({XR('acq_pil')})", f"=SUM({XR('att_pil')})", "=0"
        cells = [("n0", 3, n0f), ("acq", 4, acq), ("att", 5, att),
                 ("cacB", 6, f"=IF(C{hrow}>0,(D{hrow}+E{hrow})/C{hrow},NA())"), ("premi", 7, premi),
                 ("cacA", 8, f"=IF(C{hrow}>0,(D{hrow}+E{hrow}+G{hrow})/C{hrow},NA())"),
                 ("prima", 9, f"=MIN({pr('prima_att')})"), ("ultima", 10, f"=MAX({pr('att_mese')})"),
                 ("completo", 11, f"=IF(AND(C{hrow}>0,J{hrow}+LTV_ORIZZ-1<={H}),1,0)"),
                 ("eta_ltv", 12, f"=IF(C{hrow}>0,IF(K{hrow}=1,LTV_ORIZZ,{H}-I{hrow}+1),NA())")]
        for k, j, f in cells:
            style(ws.cell(hrow, j, f), F_WHITE, FILL_HEAD, FMT_NUM2 if j in (3, 4, 5, 6, 7, 8) else FMT_GEN)
            KO.gpos[(g, k)] = f"'Coorti'!${CL(j)}${hrow}"
        r += 1
    ws.freeze_panes = ws.cell(5, C0K)
    Reg.cur = None


def coorti_parametri_lbl(i):
    return f"m{i + 1}" if i < H else ("piloti in corso" if i == I_PRE else "piloti convertiti")


# =========================================================================== foglio Piano mensile
C0P = 10                          # colonna del mese 1 nel Piano mensile (J); C = totale, D–H = anni


def piano_mensile(lib):
    ws = lib.foglio("Piano mensile", "2E75B6")
    Reg.cur = ws
    style(ws.cell(1, 1, "Piano mensile e annuale"), F_TITLE)
    style(ws.cell(2, 1, "Tutte le celle sono formule collegate al foglio Calcoli (verde = collegamento). Importi in euro, IVA "
                        "esclusa salvo i flussi di cassa. Colonne C–H: totale o valore di fine periodo e anni del piano A1–A5."), F_NOTE)
    style(ws.cell(3, 1, "Scenario:"), F_BOLD)
    style(ws.cell(3, 2, "=SCENARIO"), F_INPUT)
    heads = {1: "Grandezza", 2: "unità", 3: "60 mesi"}
    for y in range(1, 6):
        heads[3 + y] = f"A{y}"
    for j, h in heads.items():
        style(ws.cell(5, j, h), F_WHITE, FILL_HEAD, align=Alignment(horizontal="center"))
    style(ws.cell(6, 4, "=CAL_ANNO"), F_NOTE, fmt="0", align=Alignment(horizontal="center"))
    for y in range(2, 6):
        style(ws.cell(6, 3 + y, f"=CAL_ANNO+{y - 1}"), F_NOTE, fmt="0", align=Alignment(horizontal="center"))
    for t in range(1, H + 1):
        c = C0P + t - 1
        style(ws.cell(4, c, t), F_WHITE, FILL_HEAD, FMT_GEN, Alignment(horizontal="center"))
        style(ws.cell(5, c, f"A{(t - 1) // 12 + 1}"), F_BOLD, FILL_TOT, align=Alignment(horizontal="center"))
        mm = ("gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic")[(t - 1) % 12]
        style(ws.cell(6, c, mm), F_NOTE, align=Alignment(horizontal="center"))
        ws.column_dimensions[CL(c)].width = 10
    style(ws.cell(4, C0P - 1, "mese →"), F_NOTE)
    ws.column_dimensions["A"].width = 50
    ws.column_dimensions["B"].width = 8
    for j in range(3, 9):
        ws.column_dimensions[CL(j)].width = 12
    ws.column_dimensions["I"].width = 2
    ws.freeze_panes = ws.cell(7, C0P)

    E, PCT, N_ = FMT_EUR, FMT_PCT, FMT_NUM
    righe = [
        ("sez", "Clienti"),
        ("firme", "Contratti firmati", "n", FMT_INT, "sum"),
        ("nref", "… di cui da referral", "n", FMT_INT, "sum"),
        ("attiv", "Attivazioni commerciali", "n", FMT_INT, "sum"),
        ("recessi", "… di cui recessi nella prova", "n", FMT_INT, "sum"),
        ("attiv_pil", "Attivazioni dei piloti", "n", FMT_INT, "sum"),
        ("conv", "Piloti convertiti al lancio", "n", FMT_INT, "sum"),
        ("N", "Studi serviti (fine periodo)", "n", N_, "last", True),
        ("clienti", "… clienti commerciali", "n", N_, "last"),
        ("piloti", "… piloti in corso", "n", N_, "last"),
        ("paganti_eq", "Studi paganti (equivalenti, fine periodo)", "n", N_, "last"),
        ("sez", "Ricavi"),
        ("mrr", "MRR (fine periodo)", "€", E, "last", True),
        ("arr", "ARR = 12 × MRR (fine periodo)", "€", E, "last"),
        ("ric_canoni", "Ricavi di canone", "€", E, "sum"),
        ("ric_acc", "Ricavi accessori (WhatsApp, FEA, conservazione, migrazione)", "€", E, "sum"),
        ("sez", "Conto economico"),
        ("ce_ric", "Ricavi", "€", E, "sum", True),
        ("ce_cogs", "Costo del servizio (COGS)", "€", E, "sum"),
        ("ce_ml", "Margine lordo", "€", E, "sum", True),
        ("%", "Margine lordo %", "%", PCT, ("ce_ml", "ce_ric")),
        ("ce_att", "Attivazione (onboarding)", "€", E, "sum"),
        ("ce_ven", "Vendita e marketing", "€", E, "sum"),
        ("ce_rnd", "Sviluppo (R&D) a conto economico", "€", E, "sum"),
        ("ce_gea", "Generali e amministrative", "€", E, "sum"),
        ("ce_cmp", "Legale e compliance", "€", E, "sum"),
        ("ce_perd", "Perdite su crediti", "€", E, "sum"),
        ("ebitda", "EBITDA", "€", E, "sum", True),
        ("%", "EBITDA / ricavi", "%", PCT, ("ebitda", "ce_ric")),
        ("amm", "Ammortamenti", "€", E, "sum"),
        ("oneri", "Oneri finanziari", "€", E, "sum"),
        ("imposte", "Imposte sul reddito (IRES, IRAP)", "€", E, "sum"),
        ("netto", "Risultato netto", "€", E, "sum", True),
        ("sez", "Cassa (IVA inclusa)"),
        ("incassi", "Incassi dai clienti", "€", E, "sum"),
        ("rimborsi", "Rimborsi ai clienti", "€", E, "sum"),
        ("pag_cogs", "Pagamenti: servizio (COGS)", "€", E, "sum"),
        ("pag_attivazione", "Pagamenti: attivazione", "€", E, "sum"),
        ("pag_vendita", "Pagamenti: vendita e marketing", "€", E, "sum"),
        ("pag_rnd", "Pagamenti: sviluppo", "€", E, "sum"),
        ("pag_gea", "Pagamenti: generali e amministrative", "€", E, "sum"),
        ("pag_compliance", "Pagamenti: legale e compliance", "€", E, "sum"),
        ("vers_iva", "Versamenti IVA", "€", E, "sum"),
        ("vers_imp", "Versamenti di imposte", "€", E, "sum"),
        ("fl_op", "Flusso di cassa operativo", "€", E, "sum", True),
        ("fl_inv", "Flusso degli investimenti", "€", E, "sum"),
        ("capitale", "Capitale versato", "€", E, "sum"),
        ("cassa0", "Cassa senza nuovo capitale (fine periodo)", "€", E, "last"),
        ("cassa", "Cassa con il capitale (fine periodo)", "€", E, "last", True),
        ("RIS", "Riserva di cassa", "€", E, "last"),
        ("finanziato", "Mese finanziato (1) o proiezione non finanziata (0)", "1/0", FMT_GEN, None),
        ("sez", "Organico (FTE, fine periodo)"),
        ("fte_FS", "Full-stack", "FTE", FMT_NUM2, "last"),
        ("fte_DO", "DevOps / SRE", "FTE", FMT_NUM2, "last"),
        ("fte_DATA", "Data ops / onboarding", "FTE", FMT_NUM2, "last"),
        ("fte_AST", "Assistenza clienti", "FTE", FMT_NUM2, "last"),
        ("fte_SDR", "Commerciale SDR", "FTE", FMT_NUM2, "last"),
        ("sez", "Stato patrimoniale (fine periodo)"),
        ("crediti", "Crediti verso clienti", "€", E, "last"),
        ("risconti_p", "Risconti passivi (servizio fatturato da erogare)", "€", E, "last"),
        ("debiti_op", "Debiti verso fornitori, personale ed enti", "€", E, "last"),
        ("tfr_c", "TFR", "€", E, "last"),
        ("squadra", "Squadratura dello stato patrimoniale (deve essere 0)", "€", FMT_EUR2, "max"),
    ]
    r = 7
    pos = {}
    for it in righe:
        if it[0] == "sez":
            for j in range(1, C0P + H):
                ws.cell(r, j).fill = FILL_SEC
            style(ws.cell(r, 1, it[1]), F_SUB, FILL_SEC)
            r += 1
            continue
        key, lab, unit, fmt, tot = it[:5]
        bold = len(it) > 5 and it[5]
        fo = F_BOLD if bold else F_BASE
        style(ws.cell(r, 1, lab), fo)
        style(ws.cell(r, 2, unit), F_NOTE)
        pos[key if key != "%" else f"%{r}"] = r
        for t in range(1, H + 1):
            if key == "%":
                n_, d_ = tot
                f = f'=IF(ABS({CL(C0P + t - 1)}{pos[d_]})>=1000,{CL(C0P + t - 1)}{pos[n_]}/{CL(C0P + t - 1)}{pos[d_]},"")'
                font = F_BASE
            elif key == "RIS":
                f, font = "=k_RISERVA", F_LINK
            else:
                f, font = "=" + X(key, t), (Font(name=ARIAL, size=9, color="008000", bold=bold))
            style(ws.cell(r, C0P + t - 1, f), font, fmt=fmt)
        a, b = CL(C0P), CL(C0P + H - 1)
        for y in range(0, 6):
            j = 3 + y
            if y == 0:
                lo, hi = a, b
            else:
                lo, hi = CL(C0P + 12 * (y - 1)), CL(C0P + 12 * y - 1)
            if key == "%":
                n_, d_ = tot
                f = f"=IF({CL(j)}{pos[d_]}<>0,{CL(j)}{pos[n_]}/{CL(j)}{pos[d_]},0)"
            elif tot == "sum":
                f = f"=SUM({lo}{r}:{hi}{r})"
            elif tot == "last":
                f = f"={hi}{r}"
            elif tot == "max":
                f = f"=MAX({lo}{r}:{hi}{r})" if key != "squadra" else f"=MAX(MAX({lo}{r}:{hi}{r}),-MIN({lo}{r}:{hi}{r}))"
            else:
                f = None
            style(ws.cell(r, j, f), F_BOLD if bold else F_BASE, FILL_TOT if y == 0 else None, fmt)
        if bold:
            for j in range(1, C0P + H):
                ws.cell(r, j).border = Border(top=THIN)
        r += 1
    lib.piano_pos = pos
    Reg.cur = None
    return ws


# =========================================================================== foglio Metriche
def _hdr(ws, r, heads, widths=None, c0=1):
    for j, h in enumerate(heads):
        style(ws.cell(r, c0 + j, h), F_WHITE, FILL_HEAD, align=Alignment(horizontal="center", vertical="center", wrap_text=True))
    ws.row_dimensions[r].height = 40


def _tit(ws, r, txt, ncol=19):
    for j in range(1, ncol + 1):
        ws.cell(r, j).fill = FILL_SEC
    style(ws.cell(r, 1, txt), F_SUB, FILL_SEC)


def mese_txt(ref):
    """Mese o «non raggiunto» (999)."""
    return f'IF({ref}>={H + 1},"non raggiunto","m"&{ref})'


def metriche(lib, KO):
    ws = lib.foglio("Metriche", "70AD47")
    Reg.cur = ws
    style(ws.cell(1, 1, "Metriche: coorti, CAC, LTV, payback, indicatori annuali, uso dei fondi"), F_TITLE)
    style(ws.cell(2, 1, "=\"Scenario: \"&SCENARIO&\" · orizzonte LTV \"&LTV_ORIZZ&\" mesi · importi per studio iniziale della coorte, IVA esclusa\""), F_BOLD)
    note = ("Coorte = studi commerciali attivati nello stesso anno del piano (compresi i recessi nella prova) oppure piloti. "
            "CAC = acquisizione (marketing, costo variabile, ore di vendita di personale e founder) + attivazione (onboarding), "
            "attribuiti alle firme e alle attivazioni come in 05_modello.py, diviso gli studi iniziali. Convenzione B: il premio "
            "referral è un minor ricavo del presentatore (CAC B senza premi). Convenzione A: il premio è un costo di acquisizione "
            "del presentato (CAC A con i premi usati; i premi futuri non sono stimati). LTV = contributo cumulato per studio "
            "iniziale (ricavi di canone − costi marginali e allocati del perimetro dichiarato in 06_excel.md) all'età LTV_ORIZZ, "
            "oppure alla fine del piano se la coorte non è completa (LTV_PIANO). Payback: prima età (mesi dall'attivazione) a cui "
            "il contributo cumulato per studio raggiunge il CAC B; economico = contributo B, di cassa = incassi − pagamenti del "
            "perimetro, con accantonamento = di cassa meno il servizio già fatturato e non ancora reso.")
    style(ws.cell(3, 1, note), F_NOTE, align=Alignment(wrap_text=True, vertical="top"))
    ws.merge_cells("A3:S3")
    ws.row_dimensions[3].height = 78
    ws.column_dimensions["A"].width = 24
    for j in range(2, 20):
        ws.column_dimensions[CL(j)].width = 11.5
    ws.column_dimensions["B"].width = 30
    r = 5
    _tit(ws, r, "1. Metriche per coorte")
    r += 1
    _hdr(ws, r, ["Coorte", "Popolazione", "Studi iniziali", "Acquisizione (€)", "Attivazione (€)", "CAC B", "Premi usati (€)", "CAC A",
                 "LTV: tipo", "Età LTV (mesi)", "LTV marginale", "LTV B", "LTV A", "LTV/CAC B", "LTV/CAC A",
                 "Payback economico (mesi)", "Payback di cassa (mesi)", "Payback cassa con accantonamento", "Accantonamento a fine piano (€)"])
    r += 1
    lib.met_pos = {}
    cum_rng = lambda g, q: f"'Coorti'!$P${KO.gpos[(g, q)]}:${CL(C0K + H - 1)}${KO.gpos[(g, q)]}"
    for g, gl, i0, i1 in GRUPPI:
        G = lambda k: KO.gpos[(g, k)]
        pop = "studi commerciali attivati nell'anno" if g <= 5 else "piloti attivati (convertiti o no)"
        n0 = f"C{r}"
        ltv = lambda q: f'IF({n0}>0,INDEX({cum_rng(g, q)},J{r})/{n0},NA())'
        pb = lambda q: f'IF({n0}=0,"non definito",IF(MIN({cum_rng(g, q)})>={H + 1},"non raggiunto",MIN({cum_rng(g, q)})))'
        vals = [gl, pop, f"={G('n0')}", f"={G('acq')}", f"={G('att')}", f'=IF({n0}>0,(D{r}+E{r})/{n0},NA())', f"={G('premi')}",
                f'=IF({n0}>0,(D{r}+E{r}+G{r})/{n0},NA())',
                f'=IF({n0}=0,"non definito",IF({G("completo")}=1,"LTV_"&LTV_ORIZZ,"LTV_PIANO"))', f"=IF({n0}>0,{G('eta_ltv')},NA())",
                "=" + ltv("cumM"), "=" + ltv("cumB"), "=" + ltv("cumA"),
                f'=IF(AND({n0}>0,F{r}>0),L{r}/F{r},NA())', f'=IF(AND({n0}>0,H{r}>0),M{r}/H{r},NA())',
                "=" + pb("pbE"), "=" + pb("pbC"), "=" + pb("pbCA"),
                f'=IF({n0}>0,INDEX({cum_rng(g, "obbl")},{H}-{G("prima")}+1),0)']
        fm = [None, None, FMT_NUM, FMT_EUR, FMT_EUR, FMT_EUR, FMT_EUR, FMT_EUR, None, FMT_GEN, FMT_EUR, FMT_EUR, FMT_EUR, FMT_X, FMT_X,
              FMT_GEN, FMT_GEN, FMT_GEN, FMT_EUR]
        for j, (v, f) in enumerate(zip(vals, fm), 1):
            style(ws.cell(r, j, v), F_BOLD if j == 1 else F_BASE, fmt=f,
                  align=Alignment(horizontal="center") if j in (9, 10, 16, 17, 18) else None)
        lib.met_pos[gl] = r
        r += 1
    ws.conditional_formatting.add(f"C7:S{r - 1}", FormulaRule(formula=["ISNA(C7)"], font=Font(color="A6A6A6")))
    coda = [("Contratti firmati che si attivano dopo m60 (in coda: nessun LTV)", f"=SUMPRODUCT(--({XR('grp_firma')}=6),{XR('firme')})", FMT_INT),
            ("… acquisizione già sostenuta per questi contratti (€)", f"=SUMPRODUCT(--({XR('grp_firma')}=6),{XR('acq_con')})", FMT_EUR),
            ("Costi di vendita non attribuiti (dopo l'ultima firma del piano, €)", "=" + X("rip_v", H), FMT_EUR)]
    for lab, f, fm in coda:
        style(ws.cell(r, 1, lab), F_NOTE)
        style(ws.cell(r, 3, f), F_BASE, fmt=fm)
        r += 1
    lib.met_coda = r
    r += 2

    # ------------------------------------------------------------------ indicatori annuali
    _tit(ws, r, "2. Indicatori annuali (rapporti fra totali dell'anno: non sono metriche di coorte)")
    r += 1
    _hdr(ws, r, ["Indicatore", "Definizione", "A1", "A2", "A3", "A4", "A5"])
    r += 1
    yr = lambda key, y: f"SUM({XR(key, 12 * (y - 1) + 1, 12 * y)})"
    fine = lambda key, y: X(key, 12 * y)
    sfas = lambda y: (f"SUMPRODUCT(({XR('anno')}>0)*('Calcoli'!$I$4:${CL(C0C + H - 1)}$4>={12 * (y - 1) + 1}-ACQ_LAG)"
                      f"*('Calcoli'!$I$4:${CL(C0C + H - 1)}$4<={12 * y}-ACQ_LAG),{XR('ce_ven')})")
    nuovi = lambda y: f"({yr('attiv', y)}+{yr('conv', y)}-{yr('recessi', y)})"
    ind = [("Ricavi", "€", lambda y: yr("ce_ric", y), FMT_EUR),
           ("Margine lordo %", "margine lordo / ricavi", lambda y: f'IF({yr("ce_ric", y)}<>0,{yr("ce_ml", y)}/{yr("ce_ric", y)},NA())', FMT_PCT),
           ("Margine dopo attivazione %", "(margine lordo − attivazione) / ricavi",
            lambda y: f'IF({yr("ce_ric", y)}<>0,({yr("ce_ml", y)}-{yr("ce_att", y)})/{yr("ce_ric", y)},NA())', FMT_PCT),
           ("EBITDA", "€", lambda y: yr("ebitda", y), FMT_EUR),
           ("Contratti firmati", "n", lambda y: yr("firme", y), FMT_INT),
           ("Nuovi clienti commerciali", "attivazioni + conversioni − recessi in prova", nuovi, FMT_INT),
           ("Vendita (sfasata) per firma", "vendita e marketing dei mesi [inizio − ACQ_LAG, fine − ACQ_LAG] / firme",
            lambda y: f'IF({yr("firme", y)}>0,{sfas(y)}/{yr("firme", y)},NA())', FMT_EUR),
           ("Vendita + attivazione per nuovo cliente", "(vendita sfasata + attivazione) / nuovi clienti",
            lambda y: f'IF({nuovi(y)}>0,({sfas(y)}+{yr("ce_att", y)})/{nuovi(y)},NA())', FMT_EUR),
           ("Premi referral usati", "sconti e rimborsi dell'anno (informativo)", lambda y: yr("premi_usati", y), FMT_EUR),
           ("MRR a fine anno", "€", lambda y: fine("mrr", y), FMT_EUR),
           ("ARR a fine anno", "12 × MRR", lambda y: fine("arr", y), FMT_EUR),
           ("Clienti commerciali a fine anno", "studi", lambda y: fine("clienti", y), FMT_NUM),
           ("Canone medio per cliente commerciale", "(MRR − piloti) / clienti commerciali, fine anno",
            lambda y: f'IF({fine("clienti", y)}>0,({fine("mrr", y)}-{KO.c("REV", I_PRE, 12 * y)})/{fine("clienti", y)},NA())', FMT_EUR2),
           ("Consumo medio di cassa", "media mensile dei flussi operativi negativi",
            lambda y: f'-SUMPRODUCT(({XR("fl_op", 12 * (y - 1) + 1, 12 * y)}<0)*{XR("fl_op", 12 * (y - 1) + 1, 12 * y)})/12', FMT_EUR),
           ("Flusso operativo", "€", lambda y: yr("fl_op", y), FMT_EUR)]
    for lab, d, fn, fm in ind:
        style(ws.cell(r, 1, lab), F_BASE)
        style(ws.cell(r, 2, d), F_NOTE)
        for y in range(1, 6):
            style(ws.cell(r, 2 + y, "=" + fn(y)), F_BASE, fmt=fm)
        r += 1
    r += 1

    # ------------------------------------------------------------------ uso dei fondi
    _tit(ws, r, "3. Uso dei fondi: uscite di cassa per area (IVA inclusa) e contributo degli incassi")
    lib.uso_tit = r
    r += 1
    aree = [("pag_cogs", "Servizio (COGS)"), ("pag_attivazione", "Attivazione"), ("pag_vendita", "Vendita"), ("pag_rnd", "Sviluppo"),
            ("pag_gea", "G&A"), ("pag_compliance", "Compliance")]
    _hdr(ws, r, ["Periodo", "Mesi", *[a for _, a in aree], "IVA e imposte", "Rimborsi", "Uscite totali", "Incassi", "Assorbimento netto"])
    r += 1
    hdr = f"'Calcoli'!$I$4:${CL(C0C + H - 1)}$4"
    per = [("pre-lancio", "1", "k_LANCIO-1")] + [(f"A{y}", str(12 * (y - 1) + 1), str(12 * y)) for y in range(1, 6)] + \
          [("fino al minimo di cassa", "1", "k_TMIN")]
    lib.uso_pos = {}
    for nome, a, b in per:
        sp = lambda key: f"SUMPRODUCT(({hdr}>={a})*({hdr}<={b}),{XR(key)})"
        style(ws.cell(r, 1, nome), F_BOLD if nome.startswith("fino") else F_BASE)
        style(ws.cell(r, 2, f'="m"&{a}&"–m"&{b}'), F_NOTE, align=Alignment(horizontal="center"))
        for j, (k, _) in enumerate(aree):
            style(ws.cell(r, 3 + j, "=" + sp(k)), F_BASE, fmt=FMT_EUR)
        style(ws.cell(r, 9, f"={sp('vers_iva')}+{sp('vers_imp')}"), F_BASE, fmt=FMT_EUR)
        style(ws.cell(r, 10, "=" + sp("rimborsi")), F_BASE, fmt=FMT_EUR)
        style(ws.cell(r, 11, f"=SUM(C{r}:J{r})"), F_BOLD, fmt=FMT_EUR)
        style(ws.cell(r, 12, "=" + sp("incassi")), F_BASE, fmt=FMT_EUR)
        style(ws.cell(r, 13, f"=K{r}-L{r}"), F_BOLD, fmt=FMT_EUR)
        lib.uso_pos[nome] = r
        r += 1
    style(ws.cell(r, 1, "Assorbimento netto fino al minimo = deficit massimo senza capitale (con cassa iniziale nulla); il capitale "
                       "necessario aggiunge la riserva."), F_NOTE)
    r += 2

    # ------------------------------------------------------------------ traguardi
    _tit(ws, r, "4. Traguardi (mese e cassa assorbita fino a quel mese, senza capitale)")
    r += 1
    _hdr(ws, r, ["Traguardo", "", "Mese", "Cassa assorbita (€)"])
    r += 1
    cassa0 = XR("cassa0")
    first = lambda key, soglia: f'IFERROR(MATCH(TRUE,INDEX({XR(key)}>={soglia},0),0),999)'
    tr = [("fine M1 (prodotto pronto per i dati reali)", "k_M1_FINE"), ("inizio piloti", "k_PIL"), ("fine M2", "k_M2_FINE"),
          ("lancio commerciale", "k_LANCIO"),
          ("primo cliente commerciale pagante", f'IFERROR(MATCH(TRUE,INDEX(({XR("mrr")}-{KO.riga("REV", I_PRE, 1, H)})>0.005,0),0),999)')]
    tr += [(f"{n} studi serviti", first("N", n)) for n in (50, 100, 200, 400, 1000)]
    tr += [(f"MRR ≥ {v:,} €".replace(",", "."), first("mrr", v)) for v in (50000, 100000)]
    tr += [("pareggio EBITDA (BREAKEVEN_MESI mesi consecutivi)", "k_BE_EBITDA"), ("pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente)", "k_BE_CASSA"),
           ("minimo di cassa", "k_TMIN")]
    for lab, f in tr:
        style(ws.cell(r, 1, lab), F_BASE)
        style(ws.cell(r, 23, "=" + f), F_NOTE)          # valore numerico di appoggio (colonna W)
        style(ws.cell(r, 3, "=" + mese_txt(f"W{r}")), F_BOLD, align=Alignment(horizontal="center"))
        style(ws.cell(r, 4, f'=IF(W{r}<={H},-INDEX({cassa0},W{r}),"")'), F_BASE, fmt=FMT_EUR)
        r += 1
    ws.column_dimensions["W"].hidden = True
    ws.freeze_panes = "B5"
    Reg.cur = None
    return ws


# =========================================================================== foglio Controlli
def controlli(lib, KO, M):
    ws = lib.foglio("Controlli", "C00000")
    Reg.cur = ws
    style(ws.cell(1, 1, "Controlli del workbook"), F_TITLE)
    style(ws.cell(2, 1, "Esito: OK · ATTENZIONE (risultato valido con un'avvertenza) · ERRORE (configurazione non ammessa o non "
                        "implementata, oppure riconciliazione fallita: i risultati non sono utilizzabili) · INFO."), F_NOTE)
    _hdr(ws, 4, ["#", "Controllo", "Valore", "Atteso", "Esito", "Spiegazione"])
    for j, w in enumerate([5, 58, 16, 18, 13, 90], 1):
        ws.column_dimensions[CL(j)].width = w
    ws.freeze_panes = "A5"
    cal_err = f"'Calcoli'!$I$10:${CL(C0C + HX - 1)}${M.fine}"
    koc = f"'Coorti'!$B${KO.prow0}:${CL(C0K + HX - 1)}${KO.fine}"
    cop = ",".join(f"ABS(COP_{a}_{f}R+COP_{a}_{f}E+COP_{a}_{f}F+COP_{a}_{f}N-1)" for a, _, _ in COP_ATT for f in (1, 2))
    nomi_att = {a: n for a, n, _ in COP_ATT}
    stk = lambda n, m: (f'AND(OR(TEC_AI_STACK{n}="A1",TEC_AI_STACK{n}="B1",TEC_AI_STACK{n}="B2"),{m}<k_APPR,{m}>=k_PIL)')
    E = lambda cond_err, ok="OK", bad="ERRORE": f'=IF({cond_err},"{bad}","{ok}")'
    C = [
        ("A. Input", None),
        ("Mix 1/2/3 poltrone = 100%", "=CLI_MIX_1+CLI_MIX_2+CLI_MIX_3", "100%", E("ABS(C{r}-1)>1E-6"),
         "Le quote del mix devono sommare a 1: clienti, ricavi e costi a consumo dipendono dalle poltrone medie.", FMT_PCT),
        ("Quote di copertura: ogni attività e fase somma a 100% (scarto massimo)", f"=MAX({cop})", "0", E("C{r}>1E-6"),
         "Sezione P degli input avanzati: le quote ruolo + esterna + founder + non retribuita di ogni fase devono sommare a 1.", FMT_PCT2),
        ("Celle «da stimare» (DS) nella colonna In uso", f"=SUMPRODUCT(--ISNA('Input'!$G$9:$G${lib.input_fine}))", "informativo",
         '=IF(C{r}=0,"OK","INFO")',
         "Un DS non è mai trasformato in zero: se entra in un calcolo, le formule dipendenti mostrano #N/D (controllo successivo). "
         "Nella base restano DS i prezzi degli addon (non usati: servizi inclusi) e la riserva in euro (usata solo con criterio importo).", FMT_INT),
        ("Celle in errore nei fogli Calcoli e Coorti (non disponibile, divisione per zero, valore non valido)", f"=SUMPRODUCT(--ISERROR({cal_err}))+SUMPRODUCT(--ISERROR({koc}))", "0",
         E("C{r}>0"), "Se > 0, un dato da stimare usato o un input non valido impedisce il calcolo: completare l'input in colonna F (Personalizzato).", FMT_INT),
        ("Fatturazione compatibile con l'impegno (K-05)", "=CON_FATT&\" su \"&CON_DURATA&\" mesi\"", "periodo ≤ impegno e divisore",
         E("OR(CON_FATT>CON_DURATA,MOD(CON_DURATA,CON_FATT)<>0)"), "Come nel passo 4: il periodo di fatturazione non può superare l'impegno e deve esserne un divisore.", None),
        ("Cambio di provider verso un provider diverso", '=IF(TEC_CAMBIO_ATTIVO="si",TEC_CLOUD&" → "&TEC_CAMBIO_DEST,"nessun cambio")', "",
         E('AND(TEC_CAMBIO_ATTIVO="si",TEC_CAMBIO_DEST=TEC_CLOUD)'), "Un cambio verso lo stesso provider non ha senso economico (doppio esercizio ed egress senza effetto).", None),
        ("B. Realizzabilità (stesse regole di 05_modello.py)", None),
        ("Lancio inserito non prima del lancio realizzabile", '=IF(CAL_LANCIO_MODO="inserito","m"&CAL_LANCIO_MESE&" (realizzabile m"&k_LANCIO_CALC&")","calcolato: m"&k_LANCIO)',
         "", '=IF(CAL_LANCIO_MODO<>"inserito","OK",IF(CAL_LANCIO_MESE<k_LANCIO_CALC,"ERRORE","OK"))', "Un lancio prima della fine di M1, M2 e del pilota minimo non è realizzabile.", None),
        ("Stack A1/B1/B2 non prima dell'approvazione OpenAI UE", '="approvazione m"&k_APPR', "",
         E(f'OR({stk(1, "1")},{stk(2, "k_S2")},{stk(3, "k_S3")})'), "Gli stack con modelli OpenAI richiedono l'approvazione UE (TEC_AI_APPROV) se usati dai piloti in poi.", None),
        ("FEA wholesale solo dopo il WS TS diretto (E-31)", '=IF(k_FW<999,"wholesale da m"&k_FW,"non attivo")', "",
         '=IF(k_FW>=999,"OK",IF(OR(k_WS>=999,k_WS>k_FW),"ERRORE","ATTENZIONE"))',
         "Prerequisito tecnico E-31; anche quando ammesso, contratto e volumi minimi del fornitore restano da verificare (DS).", None),
        ("Supporto OVH HDS escluso solo fino a 50 studi", f'=SUMPRODUCT(({XR("prov")}="OVH_HDS")*({XR("N")}>50))', "0 mesi",
         E('AND(TEC_SUPPORTO_HDS="no",C{r}>0)'), "TEC_SUPPORTO_HDS = no è ammesso solo con al massimo 50 studi serviti su OVH HDS.", FMT_INT)]
    for a in ATT6:
        blocco = 'OR(RIS_ECCEDENZA="blocco",TRUE)' if a == "VEN" else 'RIS_ECCEDENZA="blocco"'
        C.append((f"Capacità coperta sufficiente: {nomi_att[a]}", f'=SUMPRODUCT(--({XR(f"ecc_{a}")}>0.5))', "0 mesi",
                  f'=IF(C{{r}}=0,"OK",IF({blocco},"ERRORE","ATTENZIONE"))',
                  "Mesi con ore oltre la capacità di ruoli, founder e lavoro non retribuito. Con RIS_ECCEDENZA = esterna le ore sono "
                  "acquistate all'esterno (attenzione); per la vendita, o con «blocco», il piano non è realizzabile.", FMT_INT))
    C += [
        ("Coda di onboarding (attivazioni limitate dalle ore esterne)",
         f'=SUMPRODUCT(({XR("L_ONB")}>ONB_EXT_MAX_ORE+1E-9)*({XR("dE_ONB")}>={XR("L_ONB")}-1E-9))', "0 mesi", E("C{r}>0"),
         "Con onboarding interamente esterno e domanda oltre ONB_EXT_MAX_ORE, 05_modello.py accoda le attivazioni: il workbook non "
         "implementa la coda (combinazione non supportata).", FMT_INT),
        ("C. Capitale", None),
        ("Deficit prima della raccolta (modalità fabbisogno)", '=IF(k_PRIMO_DEF<999,"m"&k_PRIMO_DEF,"nessuno")', "≥ mese di raccolta",
         E('AND(FIN_MODO="fabbisogno",k_PRIMO_DEF<FIN_RACC_MESE)'), "Spese prima della disponibilità della raccolta non finanziate.", None),
        ("Capitale disponibile sufficiente: cassa mai negativa", '=IF(k_PRIMO_NEG<999,"negativa da m"&k_PRIMO_NEG,"mai negativa")', "mai negativa",
         E("k_PRIMO_NEG<999"), "Se la cassa diventa negativa, i mesi successivi sono una proiezione non finanziata (riga «Mese finanziato» del Piano mensile).", None),
        ("Capitale disponibile: cassa sopra la riserva", '=IF(k_PRIMO_SOTTO_R<999,"sotto da m"&k_PRIMO_SOTTO_R,"sempre sopra")', "sempre sopra",
         E("k_PRIMO_SOTTO_R<999", bad="ATTENZIONE"), "In modalità fabbisogno il minimo coincide con la riserva per costruzione.", None),
        ("Tranche disponibili dopo un mese di cassa negativa", "=k_TARDIVA", "0", E("C{r}>0"), "Raccolta tardiva: la cassa è negativa prima della tranche.", FMT_INT),
        ("Fabbisogno limitato all'orizzonte", f'=SUM({XR("fl_op", H - 11, H)})', "≥ 0 nell'ultimo anno",
         f'=IF(OR(C{{r}}<0,k_TMIN>={H - 1}),"ATTENZIONE","OK")',
         "Se a fine piano la cassa operativa è ancora negativa, il capitale calcolato copre solo i 60 mesi.", FMT_EUR),
        ("D. Riconciliazioni", None),
        ("Stato patrimoniale: attivo = passivo + patrimonio (scarto massimo)", f'=MAX(MAX({XR("squadra")}),-MIN({XR("squadra")}))', "< 1 €",
         E("C{r}>=1"), "Cassa, crediti, IVA, risconti, immobilizzazioni contro debiti, TFR, risconti passivi, capitale e risultati.", FMT_EUR2),
        ("Cassa: saldo finale = capitale + incassi − rimborsi − uscite", f'={X("cassa", H)}-(FIN_CASSA_INIZIALE+SUM({XR("capitale")})+SUM({XR("incassi")})-SUM({XR("rimborsi")})-SUM({XR("usc")}))',
         "0", E("ABS(C{r})>=1"), "Somma dei flussi mensili contro il saldo della riga Cassa.", FMT_EUR2),
        ("Conto economico: EBITDA = ricavi − costi per classe − perdite + capitalizzato",
         f'=SUM({XR("ebitda")})-(SUM({XR("ce_ric")})-' + "-".join(f'SUM({XR(f"comp_{k}")})' for k in CLS6) + f'-SUM({XR("ce_perd")})+SUM({XR("capx")}))',
         "0", E("ABS(C{r})>=1"), "Le classi di costo del registro e del personale riconciliano l'EBITDA.", FMT_EUR2),
        ("Fatture − note di credito − ricavi = risconti passivi finali",
         f'=SUM({XR("fatt_netto")})-SUM({XR("nc_netto")})-SUM({XR("ric_tot")})-{X("risconti_p", H)}', "0", E("ABS(C{r})>=1"),
         "Riconciliazione fra fatturazione (anche anticipata) e ricavi per competenza.", FMT_EUR2),
        ("Coorti: ricavi di canone per età = ricavi di canone del conto economico",
         "=" + "+".join(f"SUM('Coorti'!$P${KO.gpos[(g, 'RICB')]}:${CL(C0K + H - 1)}${KO.gpos[(g, 'RICB')]})" for g, *_ in GRUPPI) + f'-SUM({XR("ric_canoni")})',
         "0", E("ABS(C{r})>=1"), "Le tabelle per età (base delle metriche di coorte) contengono tutti i ricavi di canone del piano.", FMT_EUR2),
        ("Clienti: studi serviti = coorti attive", f'={X("N", H)}-SUM({KO.col("ACT", H)})', "0", E("ABS(C{r})>1E-6"), "Somma delle coorti al mese 60.", FMT_NUM2),
        ("E. Esiti da leggere", None),
        ("Pareggio EBITDA raggiunto", f'={mese_txt("k_BE_EBITDA")}', "", '=IF(k_BE_EBITDA<999,"OK","INFO")',
         "Primo mese di BREAKEVEN_MESI mesi consecutivi con EBITDA ≥ 0; «non raggiunto» entro 60 mesi.", None),
        ("Pareggio di cassa raggiunto", f'={mese_txt("k_BE_CASSA")}', "", '=IF(k_BE_CASSA<999,"OK","INFO")',
         "Flusso operativo degli ultimi 12 mesi ≥ 0 stabilmente fino alla fine del piano.", None),
        ("Coorti con metriche non definite (nessuno studio iniziale)",
         "=" + "+".join(f"('Coorti'!$C${KO.gpos[(g, 'hdr')]}=0)" for g, *_ in GRUPPI), "informativo", '=IF(C{r}=0,"OK","INFO")',
         "CAC, LTV e payback non sono definiti per una coorte vuota (Metriche: #N/D in grigio).", FMT_INT),
        ("Premi referral maturati per presentatore in 12 mesi (massimo atteso)",
         f'=IF(k_REF=0,0,MAX(SUMPRODUCT(MAX({XR("K", 13, H)}-{XR("K", 1, H - 12)})),{X("K", 12)}))', '=IF(ISNUMBER(REF_TETTO),"≤ 20% del tetto ("&REF_TETTO&")","nessun tetto")',
         '=IF(NOT(ISNUMBER(REF_TETTO)),"OK",IF(C{r}<=0.2*REF_TETTO,"INFO","ATTENZIONE"))',
         "Il workbook non applica il tetto dei premi per presentatore in 12 mesi mobili (05_modello.py sì). Se il valore atteso è "
         "lontano dal tetto l'effetto è trascurabile; altrimenti i premi sono sovrastimati.", FMT_NUM2),
        ("Intensità dei premi referral: quota del canone di un presentatore coperta dai premi",
         "=C{p}*k_UNITS/12", "≤ 25%", '=IF(C{r}<=0.25,"OK","ATTENZIONE")',
         "I premi sono applicati come valore atteso, senza la coda dei crediti del singolo presentatore: oltre il 25% il workbook "
         "anticipa l'uso dei premi rispetto a 05_modello.py (caso di verifica con gratuità di 12 mesi e 30% di referral: premi "
         "+10–15%, deficit +2%). Per decisioni in quella zona usare 05_modello.py.", FMT_PCT),
        ("Imposte sul reddito", "=TAX_MODO", "calcolate", E('TAX_MODO<>"calcolate"', bad="ATTENZIONE"), "Con TAX_MODO diverso, IRES e IRAP sono azzerate in modo visibile.", None),
        ("Scenario attivo", "=SCENARIO", "", '=IF(SCENARIO="Personalizzato","INFO","OK")',
         "Con «Personalizzato» il modello usa la colonna F di Input: i risultati non sono quelli di uno scenario del passo 5.", None),
    ]
    r = 5
    n = 0
    for it in C:
        if it[1] is None and len(it) == 2:
            _tit(ws, r, it[0], 6)
            r += 1
            continue
        lab, val, att, esito, spieg, fm = it
        n += 1
        style(ws.cell(r, 1, n), F_NOTE, align=Alignment(horizontal="center"))
        style(ws.cell(r, 2, lab), F_BASE, align=Alignment(wrap_text=True, vertical="top"))
        style(ws.cell(r, 3, val.replace("{p}", str(r - 1)) if isinstance(val, str) else val), F_BOLD, fmt=fm or FMT_GEN,
              align=Alignment(horizontal="right"))
        style(ws.cell(r, 4, att), F_NOTE, align=Alignment(horizontal="center"))
        style(ws.cell(r, 5, esito.replace("{r}", str(r))), F_BOLD, align=Alignment(horizontal="center"), border=BOX)
        style(ws.cell(r, 6, spieg), F_NOTE, align=Alignment(wrap_text=True, vertical="top"))
        ws.row_dimensions[r].height = 24
        r += 1
    for txt, col in (("ERRORE", "FFC7CE"), ("ATTENZIONE", "FFEB9C"), ("OK", "C6EFCE"), ("INFO", "DDEBF7")):
        ws.conditional_formatting.add(f"E5:E{r}", FormulaRule(formula=[f'E5="{txt}"'], fill=PatternFill("solid", fgColor=col)))
    lib.nome("CTRL_ESITI", ws, f"$E$5:$E${r}")
    r += 1
    style(ws.cell(r, 2, "Versione minima: Excel 2010 (Windows o Mac). Solo funzioni classiche (SUMPRODUCT, INDEX, MATCH, IFERROR…): "
                       "nessuna funzione dinamica, macro o collegamento esterno. Calcolo automatico; il ricalcolo completo richiede "
                       "qualche secondo."), F_NOTE)
    Reg.cur = None
    return ws


# =========================================================================== Dashboard
def dashboard(lib, KO, ws):
    Reg.cur = ws
    pm = "'Piano mensile'!"
    style(ws.cell(1, 2, "Toof — Business plan a 60 mesi"), Font(name=ARIAL, size=18, bold=True, color="1F3864"))
    style(ws.cell(2, 2, '="Scenario: "&SCENARIO&" · inizio gennaio "&CAL_ANNO&" · importi in euro, IVA esclusa salvo cassa"'), F_SUB)
    style(ws.cell(3, 2, "Scenari costruiti su ipotesi dichiarate (fonti, proposte e valori illustrativi): non sono previsioni. Lo scenario e "
                        "ogni variabile si cambiano nel foglio Input."), F_NOTE)
    style(ws.cell(3, 8, '="Controlli: "&COUNTIF(CTRL_ESITI,"ERRORE")&" errori · "&COUNTIF(CTRL_ESITI,"ATTENZIONE")&" attenzioni"'), F_BOLD,
          align=Alignment(horizontal="right"))
    ws.merge_cells("H3:I3")
    ws.conditional_formatting.add("H3", FormulaRule(formula=['COUNTIF(CTRL_ESITI,"ERRORE")>0'], fill=PatternFill("solid", fgColor="FFC7CE")))
    ws.conditional_formatting.add("H3", FormulaRule(formula=['COUNTIF(CTRL_ESITI,"ATTENZIONE")>0'], fill=PatternFill("solid", fgColor="FFEB9C")))
    ws.conditional_formatting.add("H3", FormulaRule(formula=['COUNTIF(CTRL_ESITI,"ERRORE")+COUNTIF(CTRL_ESITI,"ATTENZIONE")=0'],
                                                    fill=PatternFill("solid", fgColor="C6EFCE")))
    for col, w in zip("ABCDEFGHIJ", [2, 40, 21, 2, 36, 18, 2, 40, 16, 2]):
        ws.column_dimensions[col].width = w
    a5 = lambda key: f"SUM({XR(key, 49, 60)})"
    boxes = [
        (2, "Capitale", [
            ("Modalità di finanziamento", '=IF(FIN_MODO="fabbisogno","fabbisogno calcolato","capitale disponibile")', None),
            ("Deficit massimo senza capitale", "=k_DEFICIT", FMT_EUR),
            ("… al mese del minimo di cassa", '="m"&k_TMIN', None),
            ("Riserva di cassa", "=k_RISERVA", FMT_EUR),
            ("Capitale necessario (deficit + riserva)", "=k_K", FMT_EUR),
            ("Capitale disponibile inserito", '=IF(FIN_MODO="fabbisogno","—",k_CAPITALE)', FMT_EUR),
            ("Capitale aggiuntivo per mantenere la riserva", '=IF(FIN_MODO="fabbisogno","—",k_AGGIUNTIVO)', FMT_EUR),
            ("Orizzonte finanziato", f'=IF(k_PRIMO_NEG<999,"fino a m"&(k_PRIMO_NEG-1)&" (poi non finanziato)","tutto il piano (60 mesi)")', None),
            ("Minimo della cassa con il capitale", f"=MIN({XR('cassa')})", FMT_EUR),
            ("Cassa a fine piano", "=" + X("cassa", H), FMT_EUR)]),
        (5, "Clienti e ricavi", [
            ("Lancio commerciale", '="m"&k_LANCIO', None),
            ("Studi serviti a fine piano", "=" + X("N", H), FMT_INT),
            ("… clienti commerciali", "=" + X("clienti", H), FMT_INT),
            ("Contratti firmati in 60 mesi", f"=SUM({XR('firme')})", FMT_INT),
            ("MRR a fine piano", "=" + X("mrr", H), FMT_EUR),
            ("ARR a fine piano (12 × MRR)", "=" + X("arr", H), FMT_EUR),
            ("Ricavi dell'anno 5", "=" + a5("ce_ric"), FMT_EUR),
            ("Ricavi in 60 mesi", f"=SUM({XR('ce_ric')})", FMT_EUR),
            ("Incassi in 60 mesi (IVA inclusa)", f"=SUM({XR('incassi')})", FMT_EUR),
            ("Uscite fino al minimo coperte dagli incassi", f"=IF('Metriche'!K{lib.uso_pos['fino al minimo di cassa']}>0,'Metriche'!L{lib.uso_pos['fino al minimo di cassa']}/'Metriche'!K{lib.uso_pos['fino al minimo di cassa']},0)", FMT_PCT)]),
        (8, "Redditività e pareggi", [
            ("Margine lordo % (anno 5)", f'=IF({a5("ce_ric")}<>0,{a5("ce_ml")}/{a5("ce_ric")},0)', FMT_PCT),
            ("EBITDA dell'anno 5", "=" + a5("ebitda"), FMT_EUR),
            ("Risultato netto dell'anno 5", "=" + a5("netto"), FMT_EUR),
            ("EBITDA cumulato 60 mesi", f"=SUM({XR('ebitda')})", FMT_EUR),
            ("Pareggio EBITDA (BREAKEVEN_MESI consecutivi)", "=" + mese_txt("k_BE_EBITDA"), None),
            ("Pareggio del risultato netto", "=" + mese_txt("k_BE_NETTO"), None),
            ("Pareggio di cassa (flusso 12 mesi ≥ 0 stabile)", "=" + mese_txt("k_BE_CASSA"), None),
            ("Minimo della cassa senza capitale", '="m"&k_TMIN', None),
            ("Persone a fine piano (FTE + founder)", "=" + X("persone", H), FMT_NUM),
            ("Imposte pagate in 60 mesi", f"=SUM({XR('vers_imp')})", FMT_EUR)])]
    for c0, tit, kpi in boxes:
        style(ws.cell(5, c0, tit), F_WHITE, FILL_HEAD)
        style(ws.cell(5, c0 + 1), F_WHITE, FILL_HEAD)
        for k, (lab, f, fm) in enumerate(kpi):
            r = 6 + k
            style(ws.cell(r, c0, lab), F_BASE, FILL_KPI)
            style(ws.cell(r, c0 + 1, f), Font(name=ARIAL, size=10, bold=True, color="1F3864"), FILL_KPI, fm or FMT_GEN,
                  Alignment(horizontal="right"))
    style(ws.cell(16, 2, "Il capitale necessario è il fabbisogno calcolato per lo scenario attivo (deficit massimo + riserva), disponibile "
                         "al mese di raccolta: non è una raccolta decisa. In modalità «capitale disponibile» si inseriscono importi e "
                         "date delle tranche (1,5 M€ è solo un valore illustrativo) e il piano segnala da quando non è finanziato."), F_NOTE,
          align=Alignment(wrap_text=True, vertical="top"))
    ws.merge_cells("B16:I16")
    ws.row_dimensions[16].height = 26
    # metriche di coorte
    r = 18
    style(ws.cell(r, 2, "Metriche per coorte (convenzione B: premi referral come minor ricavo del presentatore; dettaglio nel foglio Metriche)"), F_SUB)
    r += 1
    heads = ["Coorte (anno di attivazione)", "Studi iniziali", "", "CAC B (€ per studio)", "LTV B (€ per studio)", "", "LTV/CAC B · tipo di LTV",
             "Payback econ. · cassa"]
    for j, h in enumerate(heads, 2):
        if h:
            style(ws.cell(r, j, h), F_WHITE, FILL_HEAD, align=Alignment(horizontal="center", wrap_text=True))
    ws.row_dimensions[r].height = 28
    for g, gl, *_ in GRUPPI:
        r += 1
        m = lib.met_pos[gl]
        Mt = lambda c: f"'Metriche'!{c}{m}"
        vals = {2: gl, 3: f"={Mt('C')}", 5: f"={Mt('F')}", 6: f"={Mt('L')}",
                8: f'=IF(ISNUMBER({Mt("N")}),TEXT({Mt("N")},"0.0")&"x","n.d.")&" · "&{Mt("I")}',
                9: f'=IF(ISNUMBER({Mt("P")}),{Mt("P")}&"",{Mt("P")})&" · "&IF(ISNUMBER({Mt("Q")}),{Mt("Q")}&"",{Mt("Q")})'}
        for j, v in vals.items():
            style(ws.cell(r, j, v), F_BOLD if j == 2 else F_BASE, FILL_KPI, FMT_INT if j == 3 else FMT_EUR,
                  Alignment(horizontal="left" if j == 2 else "center"))
        ws.conditional_formatting.add(f"E{r}:F{r}", FormulaRule(formula=[f"ISNA(E{r})"], font=Font(color="A6A6A6")))
    style(ws.cell(r + 1, 2, "LTV_36 = 36 mesi osservati; LTV_PIANO = coorte non completa, contributo fino a m60. Payback: età a cui il contributo "
                            "cumulato per studio raggiunge il CAC B; «non raggiunto» entro l'orizzonte osservato."), F_NOTE)
    # dati dei grafici (colonne L–T)
    d0 = 12
    style(ws.cell(4, d0, "Dati dei grafici (collegati)"), F_NOTE)
    hd = ["mese", "Cassa con capitale", "Cassa senza capitale", "Riserva", "Zero", "Studi serviti", "MRR"]
    for j, h in enumerate(hd):
        style(ws.cell(5, d0 + j, h), F_NOTE)
    for t in range(1, H + 1):
        rr = 5 + t
        for j, f in enumerate([t, "=" + X("cassa", t), "=" + X("cassa0", t), "=k_RISERVA", 0, "=" + X("N", t), "=" + X("mrr", t)]):
            style(ws.cell(rr, d0 + j, f), F_NOTE, fmt=FMT_EUR if j else FMT_GEN)
    y0 = 5
    style(ws.cell(y0, d0 + 8, "anno"), F_NOTE)
    for j, h in enumerate(["Ricavi", "Costi operativi", "EBITDA", "Risultato netto"]):
        style(ws.cell(y0, d0 + 9 + j, h), F_NOTE)
    for y in range(1, 6):
        style(ws.cell(y0 + y, d0 + 8, f"A{y}"), F_NOTE)
        rr = lambda k: f"SUM({XR(k, 12 * (y - 1) + 1, 12 * y)})"
        for j, f in enumerate([rr("ce_ric"), f"{rr('ce_ric')}-{rr('ebitda')}", rr("ebitda"), rr("netto")]):
            style(ws.cell(y0 + y, d0 + 9 + j, "=" + f), F_NOTE, fmt=FMT_EUR)
    for j in range(d0, d0 + 14):
        ws.column_dimensions[CL(j)].width = 11
    lib.dash_dati = (d0, y0)
    Reg.cur = None


def grafici(lib, ws):
    d0, y0 = lib.dash_dati
    met = lib.wb["Metriche"]

    def testo(sz, b=False):
        return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=CharacterProperties(sz=sz, b=b)), endParaRPr=CharacterProperties(sz=sz, b=b))])

    def fin(ch, tit, ytit=None, w=15.5):
        ch.title = tit
        ch.title.tx.rich.p[0].pPr = ParagraphProperties(defRPr=CharacterProperties(sz=1000, b=True))
        for run in ch.title.tx.rich.p[0].r:
            run.rPr = CharacterProperties(sz=1000, b=True)
        ch.title.overlay = False
        ch.roundedCorners = False
        ch.legend.position = "b"
        ch.legend.overlay = False
        ch.legend.txPr = testo(800)
        ch.height, ch.width = 7.8, w
        if hasattr(ch, "x_axis"):
            ch.x_axis.delete = False
            ch.y_axis.delete = False
            ch.x_axis.txPr = testo(800)
            ch.y_axis.txPr = testo(800)
            ch.x_axis.tickLblPos = "low"
        return ch
    cats = Reference(ws, min_col=d0, min_row=6, max_row=5 + H)
    # 1. cassa
    c1 = LineChart()
    for j, colr, dash in ((1, "1F3864", None), (2, "A6A6A6", "dash"), (3, "C00000", "sysDash"), (4, "000000", None)):
        s = Series(Reference(ws, min_col=d0 + j, min_row=5, max_row=5 + H), title_from_data=True)
        s.graphicalProperties.line.solidFill = colr
        s.graphicalProperties.line.width = 22000 if j == 1 else 12000
        if dash:
            s.graphicalProperties.line.dashStyle = dash
        s.smooth = False
        c1.series.append(s)
    c1.set_categories(cats)
    c1.y_axis.numFmt = '#,##0'
    c1.x_axis.tickLblSkip = 6
    c1.x_axis.tickMarkSkip = 6
    fin(c1, "Cassa di fine mese con riserva e zero (€; mesi 1–60)", "y", 16.5)
    ws.add_chart(c1, "B29")
    # 2. clienti e MRR
    c2 = BarChart()
    s = Series(Reference(ws, min_col=d0 + 5, min_row=5, max_row=5 + H), title_from_data=True)
    s.graphicalProperties.solidFill = "9DC3E6"
    s.graphicalProperties.line.noFill = True
    c2.series.append(s)
    c2.gapWidth = 30
    c2.set_categories(cats)
    c2.y_axis.numFmt = '#,##0'
    c2.x_axis.tickLblSkip = 6
    c2.x_axis.tickMarkSkip = 6
    l2 = LineChart()
    s = Series(Reference(ws, min_col=d0 + 6, min_row=5, max_row=5 + H), title_from_data=True)
    s.graphicalProperties.line.solidFill = "1F3864"
    s.graphicalProperties.line.width = 22000
    s.smooth = False
    l2.series.append(s)
    l2.y_axis.axId = 200
    l2.y_axis.numFmt = '#,##0'
    l2.y_axis.crosses = "max"
    l2.y_axis.delete = False
    l2.y_axis.txPr = testo(800)
    l2.y_axis.majorGridlines = None
    fin(c2, "Studi serviti (barre, asse sinistro) e MRR in € (linea, asse destro)", "y", 14.5)
    c2 += l2
    ws.add_chart(c2, "F29")
    # 3. ricavi, costi, risultato per anno
    c3 = BarChart()
    c3.type = "col"
    data = Reference(ws, min_col=d0 + 9, max_col=d0 + 12, min_row=y0, max_row=y0 + 5)
    c3.add_data(data, titles_from_data=True)
    c3.set_categories(Reference(ws, min_col=d0 + 8, min_row=y0 + 1, max_row=y0 + 5))
    for s, colr in zip(c3.series, ("2E75B6", "A6A6A6", "70AD47", "1F3864")):
        s.graphicalProperties.solidFill = colr
        s.graphicalProperties.line.noFill = True
    c3.y_axis.numFmt = '#,##0'
    fin(c3, "Ricavi, costi operativi, EBITDA e risultato netto per anno (€)", "y", 16.5)
    ws.add_chart(c3, "B46")
    # 4. uso dei fondi
    c4 = BarChart()
    c4.type = "col"
    c4.grouping = "stacked"
    c4.overlap = 100
    r0 = lib.uso_pos["pre-lancio"]
    r1 = lib.uso_pos["A5"]
    c4.add_data(Reference(met, min_col=3, max_col=10, min_row=r0 - 1, max_row=r1), titles_from_data=True)
    c4.set_categories(Reference(met, min_col=1, min_row=r0, max_row=r1))
    for s, colr in zip(c4.series, ("2E75B6", "9DC3E6", "ED7D31", "1F3864", "A6A6A6", "7030A0", "FFC000", "C00000")):
        s.graphicalProperties.solidFill = colr
        s.graphicalProperties.line.noFill = True
    l4 = LineChart()
    s = Series(Reference(met, min_col=12, min_row=r0 - 1, max_row=r1), title_from_data=True)
    s.graphicalProperties.line.solidFill = "000000"
    s.graphicalProperties.line.width = 22000
    s.smooth = False
    l4.series.append(s)
    c4.y_axis.numFmt = '#,##0'
    fin(c4, "Uso dei fondi: uscite per area (barre) e incassi (linea), € IVA inclusa", "y", 14.5)
    c4 += l4
    ws.add_chart(c4, "F46")
    style(ws.cell(27, 2, "Grafici (dati collegati nelle colonne L–Y di questo foglio)"), F_SUB)


# =========================================================================== costruzione
def costruisci():
    Reg.righe, Reg.cur, Reg.dry = {}, None, False
    F = Fonti()
    lib = Libro()
    dash = lib.foglio("Dashboard", "1F3864")
    costruisci_input(lib, F)
    costruisci_parametri(lib, F)
    KO = Coorti(lib)
    coorti_blocchi(KO)

    def definisci(M=None):
        M = motore(lib, KO, M)
        tariffa = motore2(M, KO)
        voci = motore3(M, KO, tariffa)
        motore4(M, KO, voci)
        motore5(M, KO)
        motore6(M, KO)
        return M
    Reg.dry = True
    M = definisci()
    M.alloca()
    KO.alloca()
    Reg.dry = False
    n = len(M.items)
    definisci(M)
    assert len(M.items) == n
    M.scrivi()
    # aliquota IVA per voce del registro (colonna G)
    for k in M.voci:
        _, r, _, _ = Reg.righe[k]
        M.ws.cell(r, 7, f'=IF(INDEX(IVA_CAT_VAL,MATCH(E{r},IVA_CAT_KEY,0))="it22",k_IVA,0)')
        style(M.ws.cell(r, 7), F_NOTE, fmt=FMT_PCT)
    coorti_scrivi(KO, lib)
    piano_mensile(lib)
    metriche(lib, KO)
    controlli(lib, KO, M)
    dashboard(lib, KO, dash)
    grafici(lib, dash)
    ordine = ["Dashboard", "Input", "Piano mensile", "Metriche", "Costi e fonti", "Controlli", "Calcoli", "Coorti"]
    lib.wb._sheets = [lib.wb[n] for n in ordine]
    for n in ordine:                                  # stampa: orizzontale, adattata in larghezza
        w = lib.wb[n]
        w.page_setup.orientation = "landscape"
        w.page_setup.paperSize = w.PAPERSIZE_A4
        w.sheet_properties.pageSetUpPr.fitToPage = True
        w.page_setup.fitToWidth = 1
        w.page_setup.fitToHeight = 0
    lib.wb["Dashboard"].print_area = "A1:J63"
    lib.wb["Dashboard"].page_setup.fitToHeight = 1
    lib.wb.active = 0
    lib.wb.calculation.fullCalcOnLoad = True
    lib.wb.calculation.calcMode = "auto"
    return lib, M, KO


def main(out=F_XLSX):
    lib, M, KO = costruisci()
    lib.wb.save(out)
    print(f"scritto {out}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else F_XLSX)
