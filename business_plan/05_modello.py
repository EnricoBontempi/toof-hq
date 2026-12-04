#!/usr/bin/env python3
"""Passo 5 — Integrazione di costi, conto economico, cassa, finanziamento e metriche.

Input:  05_input.toml (scelte, coperture, parametri nuovi e proposte PROP) · 03_costi_dati.csv (unica fonte dei
        costi unitari) · 04_input.toml e 04_modello.py (unica fonte di clienti, ricavi, fatture e incassi).
Output: 05_output/<scenario>_mensile.csv, <scenario>_annuale.csv, <scenario>_coorti_metriche.csv, <scenario>_coorti_perimetro.csv,
        voci.csv, confronti.csv, riepilogo.md

Uso:    python3 business_plan/05_modello.py                 # scenari, caso incompleto, configurazioni, sensibilità
        python3 business_plan/05_modello.py base            # un solo scenario (senza confronti)

Il calendario (fine di M1, piloti, lancio) è calcolato prima di eseguire il motore del passo 4, che riceve le date
come input: nessuna circolarità fra lancio, raccolta e costi. Il capitale non retroagisce sui flussi: il fabbisogno
si ricava dal percorso di cassa senza raccolta (§5 di 05_finanza.md).
"""
import copy, csv, importlib.util, math, os, sys, tomllib

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
F5 = os.path.join(HERE, "05_input.toml")
D_OUT = os.path.join(HERE, "05_output")
EPS = 1e-9

_spec = importlib.util.spec_from_file_location("modello4", os.path.join(HERE, "04_modello.py"))
M4 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M4)

CLASSI = ("cogs", "attivazione", "vendita", "rnd", "gea", "compliance")
NOMI_CLASSI = {"cogs": "Costo del servizio (COGS)", "attivazione": "Attivazione (onboarding)", "vendita": "Vendita e marketing",
               "rnd": "Sviluppo (R&D)", "gea": "Generali e amministrative", "compliance": "Legale e compliance"}

# Attività con carico in ore: classe di imputazione, input di copertura, tabella di 03, tariffa esterna (€/h)
ATTIVITA = ("sviluppo", "sre", "mlops", "onboarding", "assistenza", "vendita")
CLASSE_ATT = {"sviluppo": "rnd", "sre": "cogs", "mlops": "cogs", "onboarding": "attivazione", "assistenza": "cogs",
              "vendita": "vendita"}
COP_ATT = {"sviluppo": "COP_SVILUPPO", "sre": "COP_SRE", "mlops": "COP_MLOPS", "onboarding": "COP_ONBOARDING",
           "assistenza": "COP_ASSISTENZA", "vendita": "COP_VENDITA"}
T_ATT = {"sviluppo": "T7", "sre": "T2", "mlops": "T3", "onboarding": "T5", "assistenza": "T6", "vendita": "T9"}
# ruoli: prefisso dell'opzione RIS_RUOLI, classe «di casa» per la capacità non usata
RUOLI = {"full-stack senior": "rnd", "DevOps/SRE senior": "cogs", "data ops / onboarding": "attivazione",
         "assistenza clienti": "cogs", "commerciale SDR": "vendita"}
# attività del ruolo dedicato: la sua capacità non usata è un costo pieno di quella copertura (metriche di coorte)
RUOLO_ATT = {"full-stack senior": "sviluppo", "DevOps/SRE senior": "sre", "data ops / onboarding": "onboarding",
             "assistenza clienti": "assistenza", "commerciale SDR": "vendita"}


class NonRealizzabile(Exception):
    pass


# =========================================================================== utilità numeriche
def interp_lin(pts, n, estrapola=True):
    """Interpolazione lineare su [(punto, valore)]; sotto il primo punto vale il primo; oltre l'ultimo estrapola."""
    pts = sorted(pts)
    if n <= pts[0][0]:
        return pts[0][1]
    for (a, ya), (b, yb) in zip(pts, pts[1:]):
        if n <= b:
            return ya + (yb - ya) * (n - a) / (b - a)
    if not estrapola:
        return pts[-1][1]
    (a, ya), (b, yb) = pts[-2], pts[-1]
    return yb + (yb - ya) * (n - b) / (b - a)


def a_gradini(spec, t, default=0):
    if isinstance(spec, (int, float)):
        return spec
    v = default
    for m, x in spec or []:
        if t >= m:
            v = x
    return v


def anno(t):
    return (t - 1) // 12 + 1


def Z(H):
    return [0.0] * (H + 2)


def fmt_mese(t):
    return "non raggiunto" if t is None else f"m{t}"


# =========================================================================== componenti puri (verificabili da soli)
def gpu_pagate(fabbisogno, impegno, inizio=1):
    """GPU pagate per mese: ogni GPU aggiunta è impegnata `impegno` mesi; alla scadenza si rinnova solo se serve.
    Se i clienti calano, le GPU impegnate restano pagate fino alla scadenza (03 T3)."""
    lotti, out = [], [0] * len(fabbisogno)
    for t in range(inizio, len(fabbisogno)):
        lotti = [f for f in lotti if f >= t]
        need = fabbisogno[t]
        while len(lotti) < need:
            lotti.append(t + impegno - 1)
        out[t] = len(lotti)
    return out


def busta_paga(costo_mese, coeff, mensilita, ritenute, t, data_mese, quota_tfr=1 / 13.5, amministratore=False):
    """Un mese di retribuzione per una posizione: competenza, pagamenti (mese stesso e successivo) e debiti maturati.
    costo_mese = costo per la società di competenza del mese. Restituisce dict con competenza, netto pagato nel mese,
    versamenti del mese successivo (ritenute + contributi), quota TFR e rateo di mensilità aggiuntive."""
    lordo_comp = costo_mese / coeff                     # retribuzione lorda di competenza (RAL/12)
    if amministratore:                                  # compenso amministratore: nessuna mensilità aggiuntiva né TFR
        contrib = costo_mese - lordo_comp
        return {"competenza": costo_mese, "netto": lordo_comp * (1 - ritenute),
                "versamenti_succ": lordo_comp * ritenute + contrib, "tfr": 0.0}
    ral = lordo_comp * 12
    mese = data_mese
    extra = 0.0
    if mensilita >= 13 and mese == 12:
        extra += ral / mensilita
    if mensilita >= 14 and mese == 7:
        extra += ral / mensilita
    lordo_pag = ral / mensilita + extra
    tfr = ral * quota_tfr / 12
    contrib_q = (costo_mese - lordo_comp - tfr) / lordo_comp   # contributi a carico della società / lordo
    return {"competenza": costo_mese, "netto": lordo_pag * (1 - ritenute),
            "versamenti_succ": lordo_pag * (ritenute + contrib_q), "tfr": tfr}


def liquida_iva(debito, credito_acq, regime, H, interessi_trim=0.01, mese_cal=None):
    """Liquidazione IVA. debito[t], credito_acq[t]: IVA delle fatture emesse (al netto delle note) e IVA detraibile
    degli acquisti del mese. regime(anno) → 'mensile' | 'trimestrale'. Il credito si riporta (nessun rimborso).
    Restituisce versamenti[t], interessi[t], credito riportato a fine piano e saldo per mese (debito − credito)."""
    mese_cal = mese_cal or (lambda t: (t - 1) % 12 + 1)
    vers, inter = Z(H), Z(H)
    riporto = 0.0
    periodo = 0.0
    for t in range(1, H + 1):
        periodo += debito[t] - credito_acq[t]
        reg = regime(anno(t))
        fine_periodo = reg == "mensile" or mese_cal(t) % 3 == 0
        if not fine_periodo:
            continue
        x = periodo - riporto
        periodo = 0.0
        if x > 0:
            riporto = 0.0
            if reg == "mensile":
                m_pag = t + 1
                i = 0.0
            else:
                q = (mese_cal(t) - 1) // 3 + 1
                m_pag = t + {1: 2, 2: 2, 3: 2, 4: 3}[q]   # Q1→16/5, Q2→20/8, Q3→16/11, Q4→16/3 (dichiarazione annuale)
                i = x * interessi_trim
            if m_pag <= H:
                vers[m_pag] += x + i
                inter[m_pag] += i
        else:
            riporto = -x
    return vers, inter, riporto


def imposte(ebt_anno, base_irap_anno, ires=0.24, irap=0.039, periodi_illimitati=3, quota_limitata=0.8):
    """IRES con riporto delle perdite (primi tre periodi senza limite, poi 80% del reddito) e IRAP sulla base ≥ 0.
    Restituisce per anno: ires, irap, perdite residue (illimitate, limitate)."""
    pu = pl = 0.0
    out = []
    for i, (r, b) in enumerate(zip(ebt_anno, base_irap_anno), start=1):
        if r < 0:
            if i <= periodi_illimitati:
                pu += -r
            else:
                pl += -r
            imponibile = 0.0
        else:
            uu = min(pu, r)
            pu -= uu
            r1 = r - uu
            ul = min(pl, quota_limitata * r1)
            pl -= ul
            imponibile = r1 - ul
        out.append({"ires": imponibile * ires, "irap": max(0.0, b) * irap, "perdite_illimitate": pu,
                    "perdite_limitate": pl, "imponibile": imponibile})
    return out


def versamenti_imposte(imp_anno, H):
    """Metodo storico: saldo dell'anno a giugno dell'anno dopo; acconti 40% giugno e 60% novembre pari all'imposta
    dell'anno precedente; nessun acconto nel primo periodo. Le eccedenze si compensano con i versamenti successivi."""
    vers = Z(H)
    credito = 0.0
    dovuti = {}
    for y, T in enumerate(imp_anno, start=1):
        prec = imp_anno[y - 2] if y >= 2 else 0.0
        acc = prec  # acconti versati nell'anno y
        if y >= 2:
            dovuti[12 * (y - 1) + 6] = dovuti.get(12 * (y - 1) + 6, 0) + 0.4 * acc
            dovuti[12 * (y - 1) + 11] = dovuti.get(12 * (y - 1) + 11, 0) + 0.6 * acc
        dovuti[12 * y + 6] = dovuti.get(12 * y + 6, 0) + (T - acc)
    for m in sorted(dovuti):
        x = dovuti[m] - credito
        credito = 0.0
        if x < 0:
            credito = -x
            x = 0.0
        if m <= H:
            vers[m] += x
    return vers


def riserva(spec, uscite, cassa0, H):
    """Riserva di cassa: importo fisso o N mesi di uscite lorde medie dei 12 mesi che terminano al minimo di cassa."""
    tmin = min(range(1, H + 1), key=lambda t: (cassa0[t], t))
    if spec["criterio"] == "importo":
        return float(spec["eur"]), tmin, None
    a = max(1, tmin - 11)
    media = sum(uscite[a:tmin + 1]) / (tmin - a + 1)
    return spec["mesi"] * media, tmin, media


def fabbisogno(cassa0, R, H):
    """Modalità A: capitale (in un'unica tranche disponibile dal primo mese) che evita il deficit e mantiene la riserva."""
    tmin = min(range(1, H + 1), key=lambda t: (cassa0[t], t))
    minimo = cassa0[tmin]
    K = max(0.0, R - minimo)
    sotto0 = next((t for t in range(1, H + 1) if cassa0[t] < -EPS), None)
    sottoR = next((t for t in range(1, H + 1) if cassa0[t] < R - EPS), None)
    return {"K": K, "minimo": minimo, "mese_minimo": tmin, "deficit_max": max(0.0, -minimo),
            "primo_mese_deficit": sotto0, "primo_mese_sotto_riserva": sottoR, "riserva": R}


def capitale_disponibile(cassa0, tranche, R, H):
    """Modalità B: cassa con le tranche indicate; primo mese sotto la riserva e sotto zero; capitale aggiuntivo
    necessario per non scendere sotto la riserva, date le stesse date delle tranche."""
    cassa = Z(H)
    cum = 0.0
    for t in range(1, H + 1):
        cum += sum(x["eur"] for x in tranche if x["mese"] == t)
        cassa[t] = cassa0[t] + cum
    sottoR = next((t for t in range(1, H + 1) if cassa[t] < R - EPS), None)
    sotto0 = next((t for t in range(1, H + 1) if cassa[t] < -EPS), None)
    agg = max(0.0, max(R - cassa[t] for t in range(1, H + 1)))
    tardive = [x for x in tranche if any(cassa[t] < -EPS for t in range(1, min(x["mese"], H + 1)))]
    return {"cassa": cassa, "primo_mese_sotto_riserva": sottoR, "primo_mese_negativo": sotto0, "aggiuntivo": agg,
            "tranche_tardive": tardive}


def pareggio(serie, H, mesi=1, da=1):
    """Primo mese da cui la serie è ≥ 0 per `mesi` mesi consecutivi, e primo mese da cui resta ≥ 0 fino a H."""
    primo = None
    for t in range(da, H - mesi + 2):
        if all(serie[u] >= -EPS for u in range(t, t + mesi)):
            primo = t
            break
    stabile = None
    for t in range(H, da - 1, -1):
        if serie[t] >= -EPS:
            stabile = t
        else:
            break
    return primo, stabile


def tariffa_incasso(testo):
    """Tariffa di incasso dal CSV: «1,5% + 0,25» → (0,015, 0,25); «0.35» → (0, 0,35) (€/transazione)."""
    pct, fisso = 0.0, 0.0
    for parte in str(testo).replace(",", ".").split("+"):
        parte = parte.strip()
        if parte.endswith("%"):
            pct += float(parte[:-1]) / 100
        elif parte:
            fisso += float(parte)
    return pct, fisso


def dividi(a, b):
    return None if b is None or abs(b) < EPS else a / b


# =========================================================================== input
def _merge(dst, src):
    for k, leaf in src.items():
        dst[k] = copy.deepcopy(leaf)


def _foglia(v):
    return v if isinstance(v, dict) and "n" in v else {"v": v, "n": "TEST"}


def leggi_file(path=F5):
    with open(path, "rb") as f:
        return tomllib.load(f)


def carica5(scenario="base", cfg="cfg_a", p5=None, p4=None, livello="proposta", path=F5):
    """Restituisce (input passo 5, nome scenario del passo 4, sovrascritture del passo 4)."""
    raw = leggi_file(path)
    p = {}
    _merge(p, raw["dizionario"])
    if livello == "proposta":
        _merge(p, raw["proposta"])
    sc = raw["scenari"].get(scenario)
    if sc is None:
        raise M4.InputErrato(f"scenario del passo 5 sconosciuto: {scenario}")
    _merge(p, {k: v for k, v in sc.items() if k != "passo4"})
    passo4 = sc.get("passo4", scenario)
    c = raw["configurazioni"].get(cfg)
    if c is None:
        raise M4.InputErrato(f"configurazione sconosciuta: {cfg}")
    _merge(p, {k: v for k, v in c.items() if k not in ("nota", "passo4")})
    sov4 = dict(c.get("passo4", {}))
    for k, v in (p5 or {}).items():
        p[k] = _foglia(v)
    sov4.update(p4 or {})
    return p, passo4, sov4


# =========================================================================== modello del passo 5
class Modello5:
    def __init__(self, raw5, passo4="base", sov4=None, nome="?", costi=None, raw4_path=M4.F_INPUT):
        self.nome = nome
        self.P = M4.Parametri(raw5)
        self.C = costi or M4.Costi()
        self.passo4, self.sov4 = passo4, dict(sov4 or {})
        self.raw4_path = raw4_path
        self.avvisi, self.non_realizzabile = [], []

    # ------------------------------------------------------------------ lettura CSV
    def cv(self, i, col="base", **f):
        r = self.C._r(i, **f)[0]
        x = r[col] if col != "range" else r[{"min": "min", "base": "base", "max": "max"}[self.svi_range]]
        return float(x)

    def curva(self, i, opzione=None, col="base"):
        rows = [r for r in self.C.rows if r["id"] == i and (opzione is None or r["opzione"] == opzione)]
        return sorted((float(r["punto"]), float(r[col])) for r in rows)

    def ruolo_ral(self, ruolo):
        r = next(r for r in self.C.rows if r["id"] == "RIS_RUOLI" and r["opzione"].startswith(ruolo))
        return float(r["base"])

    # ------------------------------------------------------------------ esecuzione
    def esegui(self):
        P = self.P
        self._leggi()
        self._calendario()
        self.m4 = self._passo4(onb_capacita="illimitata")
        self.H = self.m4.H
        if self.H % 12:
            raise M4.InputErrato(f"orizzonte di {self.H} mesi: il passo 5 richiede anni interi (multiplo di 12)")
        self._carichi()
        cap = self._capacita_onboarding()
        if cap is not None:
            self.avvisi.append("capacità di onboarding vincolante: secondo passaggio del motore del passo 4 con la coda")
            self.m4 = self._passo4(onb_capacita=cap)
            self._carichi()
        self._coperture()
        self._costi()
        self._conto_economico()
        self._cassa()
        self._finanziamento()
        self._metriche()
        self._uso_fondi()
        self.controlli = riconcilia5(self)
        return self

    # ------------------------------------------------------------------ input del passo 5
    def _leggi(self):
        P = self.P
        self.racc = int(P("FIN_RACC_MESE", 1))
        sv = P("CAL_SVI_INIZIO")
        self.svi_inizio = self.racc if sv == "raccolta" else int(sv)
        self.fin_pre = P("FIN_PRE")
        if self.fin_pre not in ("vietate", "differite", "fonte_dichiarata"):
            raise M4.InputErrato("FIN_PRE: vietate · differite · fonte_dichiarata")
        self.svi_range = P("SVI_RANGE")
        if self.svi_range not in ("min", "base", "max"):
            raise M4.InputErrato("SVI_RANGE: min · base · max")
        self.molt = float(P("SVI_EFFORT_MOLT"))
        self.eff_base = P("SVI_EFFORT_BASE")
        self.gg = float(P("RIS_GG_MESE"))
        self.ore_gg = float(P("RIS_ORE_GG"))
        self.ore_fte = self.gg * self.ore_gg
        self.cloud = P("TEC_CLOUD")
        if self.cloud not in {r["opzione"] for r in self.C.rows if r["id"] == "TEC_INFRA"}:
            raise M4.InputErrato(f"TEC_CLOUD sconosciuto: {self.cloud}")
        self.cambio = P("TEC_CAMBIO")
        if self.cambio != "nessuno":
            if not isinstance(self.cambio, dict) or not {"mese", "destinazione"} <= set(self.cambio):
                raise M4.InputErrato("TEC_CAMBIO: \"nessuno\" oppure { mese, destinazione }")
        self.ai_piano = P("TEC_AI_PIANO")
        for _, s in self.ai_piano:
            if s not in ("A1", "A2", "A3", "B1", "B2"):
                raise M4.InputErrato(f"stack AI sconosciuto: {s}")
        self.ws_dal = P("TEC_FISCALE_WS_DAL")
        if self.ws_dal != "mai" and not isinstance(self.ws_dal, int):
            raise M4.InputErrato("TEC_FISCALE_WS_DAL: mese oppure \"mai\"")
        self.mdr = P("TEC_MDR") == "si"
        self.iva = self.C.val("IVA_ALIQUOTA") / 100
        self.iva_forn = P("IVA_FORNITORI")
        self.lag_pag = int(P("PAG_FORNITORI_MESI"))
        self.metodo_inc = P("INC_METODO", "SDD")
        voce_inc = {"SDD": "INC_COMM_SDD", "carta": "INC_COMM_CARTA", "bonifico": "INC_COMM_BONIFICO"}.get(self.metodo_inc)
        if voce_inc is None:
            raise M4.InputErrato("INC_METODO: bonifico · SDD · carta")
        self.tar_inc = tariffa_incasso(self.C._r(voce_inc)[0]["base"])
        self.billing = P("INC_BILLING") == "si"
        self.tar_billing = self.cv("INC_COMM_BILLING") / 100 if self.billing else 0.0

    # ------------------------------------------------------------------ regole unitarie condivise (CE e metriche)
    def commissioni(self, n, importo, fatturato):
        """Commissioni di incasso (unica regola, tariffe da 03_costi_dati.csv): n transazioni d'incasso,
        importo incassato (IVA inclusa), fatturato netto (base di Stripe Billing). Lineare: la somma per coorte
        più gli accessori coincide con il conto economico. Rimborsi: nessuna commissione restituita né aggiunta."""
        pct, fisso = self.tar_inc
        return importo * pct + n * fisso + fatturato * self.tar_billing

    def prezzo_doc(self, t):
        """€/documento all'intermediario (SDI/TS) nel mese t: curva di 03 sui totali, minimo 10 studi."""
        return interp_lin(self._doc_curve, max(self.N[t], 10), estrapola=False)

    def q_intermediario(self, t):
        """Quota dei documenti fiscali via intermediario (con il WS TS diretto passa solo la quota STS)."""
        return 1 - self.cv("TEC_CONN_QUOTE", opzione="STS") if (self.ws_dal != "mai" and t >= self.ws_dal) else 1.0

    def ai_unit(self, d, t):
        """Costo AI a consumo per studio da d poltrone nel mese t (stack in vigore, transizione B2, volumi, prezzi, cambio)."""
        s = self.stack(t)
        if s == "B2" and self.b2_dal is not None and self.b2_dal <= t < self.b2_dal + self._b2_trans:
            s = next((x for i, x in reversed(self.ai_piano) if self._mese(i) < self.b2_dal), "B1")
        base = self.cv("TEC_AI_STUDIO", opzione=("B2_VAR" if s == "B2" else s), punto=f"{d} poltrone")
        return base * self.m4.vol_molt * self._prz_ai

    def doc_unit(self, d, t):
        """Documenti fiscali via intermediario per studio da d poltrone nel mese t (€)."""
        vis = self.m4.vol[d]["visite"] * self.m4.vol_molt
        return vis * self.m4.doc_visita * self.q_intermediario(t) * self.prezzo_doc(t)

    def ore_ast(self, eta):
        """Ore di assistenza per studio attivo all'età eta (AST_CARICO del CSV: primo anno, poi anni 2+)."""
        return self.ast_carico[0] if eta <= 12 else self.ast_carico[1]

    def eff(self, i, opzione=None):
        o = opzione or self.eff_base
        return self.cv(i, "range", opzione=o) * self.molt

    def _calendario(self):
        P = self.P
        raw4 = M4.carica_input(self.passo4, path=self.raw4_path, sovrascrivi=self.sov4)
        self.raw4_orig = raw4
        # Calendario: il passo 5 lega anni fiscali, IVA trimestrale, tredicesima/quattordicesima, CCIAA e diritto
        # annuale al numero del mese (m1 = gennaio). Un inizio diverso darebbe scadenze sbagliate senza errori:
        # è respinto in modo esplicito (opzione B della revisione; vedi 05_finanza.md §1).
        ci = raw4.get("CAL_INIZIO", {})
        ci = ci.get("v") if isinstance(ci, dict) else ci
        try:
            anno_ci, mese_ci = (int(x) for x in str(ci).split("-"))
        except ValueError:
            raise M4.InputErrato(f"CAL_INIZIO non valido: {ci!r} (atteso «AAAA-01»)")
        if mese_ci != 1:
            raise M4.InputErrato(f"CAL_INIZIO = {ci}: il passo 5 ammette solo un inizio a gennaio (m1 = gennaio, "
                                 "anni del piano = anni solari); con un altro mese IVA, imposte, mensilità aggiuntive "
                                 "e scadenze annuali cadrebbero nei mesi sbagliati")
        self.cal_inizio = ci
        fte = float(P("SVI_FTE"))
        if fte <= 0:
            raise M4.InputErrato("SVI_FTE deve essere > 0")
        cap_mese = fte * self.gg
        m1 = self.eff("SVI_M1")
        if self.cloud.startswith("AWS"):
            m1 += self.cv("TEC_EFFORT_DELTA")
        stack_usati = {s for _, s in self.ai_piano}
        m2 = self.eff("SVI_M2")
        comp_m2 = {"E19": self.eff("SVI_M2_E19"), "E14": self.eff("SVI_M2_E14")}
        if not stack_usati & {"B1", "B2"}:
            m2 -= comp_m2["E19"]           # router A2→B1 non necessario
        if P("SVI_E14") != "si":
            m2 -= comp_m2["E14"]
        self.eff_m1, self.eff_m2 = m1, m2
        d1 = max(int(P("CAL_M1_MIN_MESI")), math.ceil(m1 / cap_mese - EPS))
        d2 = max(int(P("CAL_M2_MIN_MESI")), math.ceil(m2 / cap_mese - EPS))
        self.m1_fine = self.svi_inizio + d1 - 1
        pil = self.m1_fine + 1
        if self.mdr:
            pil = max(pil, self.svi_inizio + int(P("MDR_DURATA")))
            self.avvisi.append(f"scenario MDR: piloti e lancio dopo la certificazione (m{pil})")
        self.pil_inizio = pil
        dur = max(d2, int(P("CAL_PIL_DURATA_MIN", 1)), 1)
        self.m2_fine = pil + d2 - 1
        lancio = pil + dur + int(P("CAL_LANCIO_RITARDO"))
        self.lancio_calcolato = lancio
        if P("CAL_LANCIO_MODO") == "inserito":
            ins = int(P("CAL_LANCIO_MESE", lancio))
            if ins < lancio:
                self.non_realizzabile.append(
                    f"lancio inserito m{ins} prima del lancio realizzabile m{lancio} (fine M1 m{self.m1_fine}, M2 {d2} mesi, pilota minimo)")
            lancio = max(ins, pil + 1)
        self.lancio = lancio
        self.pil_durata = lancio - pil
        self.d1, self.d2 = d1, d2
        if self.svi_inizio < self.racc and self.fin_pre == "vietate":
            self.non_realizzabile.append(f"sviluppo da m{self.svi_inizio} prima della raccolta (m{self.racc}) con FIN_PRE = vietate")
        # approvazione OpenAI per A1/B1/B2
        appr = P("TEC_AI_APPROV")
        appr = self.lancio if appr == "lancio" else int(appr)
        for inizio, s in self.ai_piano:
            m = self._mese(inizio)
            if s in ("A1", "B1", "B2") and m < appr and m >= self.pil_inizio:
                self.non_realizzabile.append(f"stack {s} da m{m} prima dell'approvazione OpenAI UE (m{appr})")
        # FEA wholesale: prerequisito tecnico E-31 (stesso lavoro del WS TS diretto) e contratto
        fw = self.sov4.get("SRV_FEA_WHOLESALE_DAL", raw4.get("SRV_FEA_WHOLESALE_DAL", {}).get("v", "mai"))
        if isinstance(fw, dict):
            fw = fw.get("v", "mai")
        if fw != "mai":
            if self.ws_dal == "mai" or self.ws_dal > fw:
                self.non_realizzabile.append(f"FEA wholesale da m{fw} senza E-31 completato prima (TEC_FISCALE_WS_DAL = {self.ws_dal})")
            self.avvisi.append(f"FEA wholesale da m{fw}: contratto e volumi minimi del fornitore da verificare (DS)")
        self.fea_wholesale = fw

    def _mese(self, x):
        return {"lancio": getattr(self, "lancio", None), "svi_inizio": self.svi_inizio}.get(x, x) if isinstance(x, str) else int(x)

    def _passo4(self, onb_capacita):
        raw4 = copy.deepcopy(self.raw4_orig)
        p_ill = raw4.get("PIL_INIZIO", {}).get("v")
        d_ill = raw4.get("PIL_DURATA", {}).get("v")
        delta = self.lancio - (p_ill + d_ill) if p_ill is not None and d_ill is not None else 0
        cal = {"n": "CAL5", "nota": "dal calendario del passo 5"}
        raw4["PIL_INIZIO"] = dict(cal, v=self.pil_inizio)
        raw4["PIL_DURATA"] = dict(cal, v=self.pil_durata)
        if "v" in raw4.get("ACQ_RAMPA", {}) and raw4["ACQ_RAMPA"]["v"]:
            r = dict(raw4["ACQ_RAMPA"]["v"])
            r["inizio"] += delta
            raw4["ACQ_RAMPA"] = dict(cal, v=r)
        if "v" in raw4.get("CAN_IMBUTO", {}):
            imb = copy.deepcopy(raw4["CAN_IMBUTO"]["v"])
            for c in imb:
                if "contatti" in c:
                    c["contatti"]["inizio"] += delta
            raw4["CAN_IMBUTO"] = dict(cal, v=imb)
        raw4["ONB_CAPACITA"] = dict(cal, v=onb_capacita)
        self.delta_lancio4 = delta
        m = M4.Modello(raw4, self.C, self.passo4).esegui()
        bl = m.P.gruppi_bloccati()
        if bl:
            raise M4.InputErrato(f"passo 4 incompleto ({', '.join(sorted(m.P.mancanti))})")
        return m

    # ------------------------------------------------------------------ carichi delle attività (ore/mese)
    def stack(self, t):
        s = None
        for inizio, x in self.ai_piano:
            if self._mese(inizio) <= t:
                s = x
        return s or self.ai_piano[0][1]

    def provider(self, t):
        if self.cambio != "nessuno" and t >= self.cambio["mese"]:
            return self.cambio["destinazione"]
        return self.cloud

    def _carichi(self):
        P, R, H = self.P, self.m4.righe, self.m4.H
        self.N = [0] + [r["studi_serviti"] for r in R] + [0]
        L = {a: Z(H) for a in ATTIVITA}
        self.dev_piano = Z(H)
        self.dev_eventi = {k: Z(H) for k in ("M1", "M2", "manutenzione", "E-04", "E-20", "E-31", "E-34", "cambio provider", "WS manutenzione")}
        fte_pre, fte_post = float(P("SVI_FTE")), float(P("SVI_FTE_POST", 0))
        for t in range(1, H + 1):
            if t >= self.svi_inizio:
                self.dev_piano[t] = (fte_pre if t < self.lancio else fte_post) * self.ore_fte
        # carico di sviluppo: M1 e M2, manutenzione, eventi tecnici
        g = self.ore_gg
        for t in range(self.svi_inizio, self.m1_fine + 1):
            self.dev_eventi["M1"][t] = self.eff_m1 / self.d1 * g
        for t in range(self.pil_inizio, self.m2_fine + 1):
            if t <= H:
                self.dev_eventi["M2"][t] = self.eff_m2 / self.d2 * g
        manut = float(self.cv("SVI_MANUT")) / 100 * (self.eff_m1 + self.eff_m2) / 12 * g
        for t in range(max(self.lancio, self.m2_fine + 1), H + 1):
            self.dev_eventi["manutenzione"][t] = manut

        def evento(nome, gg, mese_fine, mesi=2):
            for u in range(mese_fine - mesi + 1, mese_fine + 1):
                if 1 <= u <= H:
                    self.dev_eventi[nome][u] += gg * g / mesi
        soglia = int(P("SVI_E04_SOGLIA"))
        t04 = next((t for t in range(1, H + 1) if self.N[t] >= soglia), None)
        if t04:
            evento("E-04", self.eff("SVI_M3_E04"), t04 - 1)
        b2 = [self._mese(i) for i, s in self.ai_piano if s == "B2"]
        self.b2_dal = min(b2) if b2 else None
        if self.b2_dal:
            evento("E-20", self.eff("SVI_M3_E20"), self.b2_dal - 1, 3)
        if self.ws_dal != "mai":
            evento("E-31", self.eff("SVI_M3_E31"), self.ws_dal - 1, 3)
            for t in range(self.ws_dal, H + 1):
                self.dev_eventi["WS manutenzione"][t] = self.cv("TEC_CONN_WS_MANUT") / 12 * g
        k34 = int(P("SVI_E34_MESI"))
        for t in range(self.lancio, min(H, self.lancio + k34 - 1) + 1):
            self.dev_eventi["E-34"][t] = self.eff("SVI_M3_E34") / k34 * g
        if self.cambio != "nessuno":
            evento("cambio provider", self.cv("TEC_CAMBIO") * self.molt, self.cambio["mese"] - 1, 2)
        self.dev_carico = Z(H)
        for t in range(1, H + 1):
            self.dev_carico[t] = sum(v[t] for v in self.dev_eventi.values())
        modo_ev = P("SVI_EVENTI")
        if modo_ev not in ("capacita", "esterna"):
            raise M4.InputErrato("SVI_EVENTI: capacita · esterna")
        self.ev_esterni = Z(H)
        if modo_ev == "esterna":
            for k in ("E-04", "E-20", "E-31", "E-34", "cambio provider", "WS manutenzione"):
                for t in range(1, H + 1):
                    self.ev_esterni[t] += self.dev_eventi[k][t]
        # domanda coperta dalla capacità di sviluppo = piano finanziato; oltre il piano: eccedenza
        for t in range(1, H + 1):
            carico_int = self.dev_carico[t] - self.ev_esterni[t]
            L["sviluppo"][t] = max(self.dev_piano[t], carico_int)
        # SRE: FTE da curva del provider, dal primo studio servito
        for t in range(1, H + 1):
            if t >= self.pil_inizio and self.N[t] > 0:
                L["sre"][t] = interp_lin(self.curva("TEC_SRE", self.provider(t)), self.N[t]) * self.ore_fte
        # MLOps (solo B2): €/mese equivalenti a scaglioni → ore a 6.500 €/FTE
        mlops = sorted(((float(r["punto"]) if r["punto"] != "oltre" else 1e18), float(r["base"]))
                       for r in self.C.rows if r["id"] == "TEC_AI_MLOPS")
        self.mlops_eur = Z(H)
        for t in range(1, H + 1):
            if self.stack(t) == "B2" and self.N[t] > 0:
                e = next(v for p, v in mlops if self.N[t] <= p)
                self.mlops_eur[t] = e
                L["mlops"][t] = e / 6500 * self.ore_fte
        # onboarding: ore per nuova attivazione (primi 50 con il mix iniziale, poi il mix a regime)
        mig = {r["opzione"]: float(r["base"]) for r in self.C.rows if r["id"] == "ONB_MIG_ORE"}
        mix = [[float(x) / 100 for x in r["base"].split("/")] for r in self.C.rows if r["id"] == "ONB_MIG_MIX"]
        fisse = self.cv("ONB_FORMAZIONE") + self.cv("ONB_SETUP")
        livelli = ("L1", "L2A", "L2B", "L2C")
        self.h_att = [sum(q * mig[l] for q, l in zip(mx, livelli)) + fisse for mx in mix]
        cum = 0
        self.attiv = Z(H)
        for t in range(1, H + 1):
            n = R[t - 1]["attivazioni"] + R[t - 1]["attivazioni_pilota"]
            self.attiv[t] = n
            for _ in range(int(n)):
                L["onboarding"][t] += self.h_att[0] if cum < 50 else self.h_att[1]
                cum += 1
        # assistenza: ore per studio da AST_CARICO (primo anno, poi anni 2+), stessa regola delle metriche (ore_ast)
        self.ast_carico = [float(r["base"]) for r in self.C.rows if r["id"] == "AST_CARICO"]
        for t in range(1, H + 1):
            r = R[t - 1]
            L["assistenza"][t] = r["anz_0_12"] * self.ore_ast(1) + (r["studi_serviti"] - r["anz_0_12"]) * self.ore_ast(13)
        # vendita: demo e chiusure (modo inserite: demo = firme × CAN_DEMO_PER_FIRMA; i referral consumano
        # demo e chiusura come gli altri, REF_COSTI_RESIDUI)
        dpf = float(P("CAN_DEMO_PER_FIRMA", 0)) if self.m4.modo == "inserite" else None
        do, co = self.cv("CAN_DEMO_ORE"), self.cv("CAN_CHIUSURA_ORE")
        self.demo = Z(H)
        for t in range(1, H + 1):
            r = R[t - 1]
            firme = r["contratti_firmati"] + r["accordi_pilota"]
            demo = (r["contratti_firmati"] * dpf + r["accordi_pilota"]) if dpf is not None else r["demo_svolte"]
            self.demo[t] = demo
            L["vendita"][t] = demo * do + firme * co
        self.L = L

    def _capacita_onboarding(self):
        """Attivazioni possibili al mese date le coperture; None se la domanda è sempre coperta."""
        P, H = self.P, self.H
        ext_max = float(P("ONB_EXT_MAX_ORE", 1e9))
        maxfte = P("RIS_MAX_FTE")
        vincolo = False
        caps = []
        for t in range(1, H + 1):
            q = self._fase("onboarding", t)
            dom = self.L["onboarding"][t]
            cap = 0.0
            for src, x in q.items():
                if x <= 0:
                    continue
                if src == "esterna":
                    cap += ext_max
                elif src in RUOLI and src in maxfte:
                    cap += a_gradini(maxfte[src], t) * self.ore_fte * self.util(src) / max(x, EPS) * x
                else:
                    cap = 1e12
            h = self.h_att[1]
            caps.append([t, int(cap // h) if cap < 1e11 else 10 ** 6])
            if dom > cap + EPS:
                vincolo = True
        return caps if vincolo else None

    def util(self, ruolo):
        return float(self.P("RIS_UTILIZZO", {}).get(ruolo, 1.0))

    def _fase(self, att, t):
        """Quote di copertura in vigore (fasi non reversibili: si passa alla fase successiva e non si torna)."""
        cop = self.P(COP_ATT[att], [{"quote": {"esterna": 1.0}}])
        if not hasattr(self, "_fase_max"):
            self._fase_max = {}
        k = (att,)
        idx = 0
        for i, f in enumerate(cop):
            if t >= f.get("dal_mese", 1) and self.N[min(t, len(self.N) - 1)] >= f.get("dal_studi", 0):
                idx = i
        prec = self._fase_max.get((att, t - 1), 0)
        idx = max(idx, prec)
        self._fase_max[(att, t)] = idx
        q = cop[idx]["quote"]
        if abs(sum(q.values()) - 1) > 1e-6:
            raise M4.InputErrato(f"K-12: quote di {COP_ATT[att]} non sommano a 1")
        for s in q:
            if s not in RUOLI and s not in ("esterna", "non_retribuita", "founder"):
                raise M4.InputErrato(f"{COP_ATT[att]}: fonte di copertura sconosciuta {s}")
        return q

    # ------------------------------------------------------------------ coperture e personale
    def _coperture(self):
        P, H = self.P, self.H
        self._fase_max = {}
        lag = int(P("RIS_LAG_ASSUNZIONE"))
        toll = float(P("RIS_TOLLERANZA", 0))
        maxfte = P("RIS_MAX_FTE")
        ecc_regola = P("RIS_ECCEDENZA")
        q = {a: [None] + [self._fase(a, t) for t in range(1, H + 1)] for a in ATTIVITA}
        self.quote = q
        # domanda per fonte
        dom = {}  # (fonte, attività) → serie ore
        for a in ATTIVITA:
            for t in range(1, H + 1):
                for src, x in q[a][t].items():
                    dom.setdefault((src, a), Z(H))[t] += x * self.L[a][t]
        self.dom = dom
        # FTE dei ruoli: sviluppo a piano; altri sul carico (anticipato di RIS_LAG_ASSUNZIONE, mai decrescente)
        self.fte = {r: Z(H) for r in RUOLI}
        for r in RUOLI:
            prec = 0
            for t in range(1, H + 1):
                piano = q["sviluppo"][t].get(r, 0) * self.dev_piano[t] / self.ore_fte
                u = min(H, t + lag)
                car = sum(dom.get((r, a), Z(H))[u] for a in ATTIVITA if a != "sviluppo") / (self.ore_fte * self.util(r))
                need = 0 if car <= EPS else max(1, math.ceil(car - toll - EPS))
                need = max(need, prec)
                if r in maxfte:
                    need = min(need, a_gradini(maxfte[r], t))
                prec = need
                self.fte[r][t] = need + piano
        # capacità e coperture effettive
        cap_fon = Z(H)
        nfon = float(P("FON_N", 0))
        for t in range(1, H + 1):
            if t >= self.racc:
                cap_fon[t] = nfon * float(P("FON_CAPACITA_FTE")) * self.ore_fte * self.util("founder")
        nr = P("RIS_NON_RETRIB_ORE")
        cap_nr = [0.0] + [float(a_gradini(nr, t)) for t in range(1, H + 1)] + [0.0]
        self.coperte = {}       # (fonte, attività) → ore coperte
        self.eccedenza = {a: Z(H) for a in ATTIVITA}
        self.esterne = {a: Z(H) for a in ATTIVITA}
        self.cap = {}
        for src in list(RUOLI) + ["founder", "non_retribuita"]:
            for t in range(1, H + 1):
                if src in RUOLI:
                    piano_h = q["sviluppo"][t].get(src, 0) * self.dev_piano[t]
                    cap = (self.fte[src][t] - piano_h / self.ore_fte) * self.ore_fte * self.util(src)
                    cap = cap + (toll * self.ore_fte if self.fte[src][t] > 0 else 0) + piano_h
                elif src == "founder":
                    cap = cap_fon[t]
                else:
                    cap = cap_nr[t]
                self.cap[(src, t)] = cap
                tot = sum(dom.get((src, a), Z(H))[t] for a in ATTIVITA)
                f = 1.0 if tot <= cap + EPS else cap / tot
                for a in ATTIVITA:
                    d = dom.get((src, a), Z(H))[t]
                    if d <= 0:
                        continue
                    self.coperte.setdefault((src, a), Z(H))[t] = d * f
                    self.eccedenza[a][t] += d * (1 - f)
        ext_max = float(P("ONB_EXT_MAX_ORE", 1e9))
        for a in ATTIVITA:
            for t in range(1, H + 1):
                e = dom.get(("esterna", a), Z(H))[t]
                if a == "onboarding" and e > ext_max + EPS:
                    self.eccedenza[a][t] += e - ext_max
                    e = ext_max
                self.esterne[a][t] = e + (self.ev_esterni[t] if a == "sviluppo" else 0)
        # eccedenze: esterna con avviso, oppure blocco
        for a in ATTIVITA:
            mesi = [t for t in range(1, H + 1) if self.eccedenza[a][t] > 0.5]
            if not mesi:
                continue
            ore = sum(self.eccedenza[a][t] for t in mesi)
            if ecc_regola == "blocco" or a == "vendita":
                self.non_realizzabile.append(
                    f"capacità insufficiente per {a}: {ore:,.0f} h scoperte in {len(mesi)} mesi (da m{mesi[0]})".replace(",", "."))
            else:
                self.avvisi.append(f"{a}: {ore:,.0f} h oltre la capacità coperta in {len(mesi)} mesi (da m{mesi[0]}), "
                                   f"acquistate all'esterno (RIS_ECCEDENZA = esterna)".replace(",", "."))
                for t in mesi:
                    self.esterne[a][t] += self.eccedenza[a][t]
        self.cap_fon = cap_fon

    # ------------------------------------------------------------------ registro dei costi
    def _registra(self, voce, T, cls, t, eur, iva="it22", pag="f"):
        """Costo di competenza del mese t. pag: f = fornitore (pagato dopo PAG_FORNITORI_MESI, IVA detraibile alla
        fattura) · 0 = pagato nel mese (imposte, commissioni) · n = nessun pagamento nel piano (competenza pura)."""
        if abs(eur) < 1e-12 or t < 1 or t > self.H:
            return
        H = self.H
        self.comp[cls][t] += eur
        self.voci.setdefault(voce, {"T": T, "cls": cls, "iva": iva, "serie": Z(H)})["serie"][t] += eur
        if iva == "it22":
            v = eur * self.iva
            self.iva_acq[t] += v
        else:
            v = 0.0
            if iva == "rc":
                self.iva_rc[t] += eur * self.iva
        if pag == "f":
            self._paga(cls, t + self.lag_pag, eur + v, voce)
        elif pag == "0":
            self._paga(cls, t, eur + v, voce)
        self.debiti_op[t] += eur + v

    def _paga(self, cls, m, eur, voce=None):
        if self.fin_pre == "differite" and m < self.racc:
            m = self.racc
        if m <= self.H:
            self.pag[cls][m] += eur
            self.debiti_op[m] -= eur
            if voce:
                self.pag_voce.setdefault(voce, Z(self.H))[m] += eur

    def _annuale(self, voce, T, cls, inizio, premio_fn, iva="it22", fine=None):
        """Contratto annuale pagato in anticipo: premio (IVA se it22) pagato all'inizio di ogni anno contrattuale,
        competenza 1/12 al mese. Il pagato non ancora di competenza è un risconto attivo."""
        H = self.H
        fine = fine or H
        t = inizio
        while t <= fine:
            p = premio_fn(t)
            v = p * self.iva if iva == "it22" else 0.0
            self.iva_acq[t] += v
            self.debiti_op[t] += p + v          # fattura del premio annuale, pagata nello stesso mese
            self.prepagati[t] += p              # risconto attivo, consumato in 12 mesi
            self._paga(cls, t, p + v, voce)
            for u in range(t, min(t + 12, H + 1)):
                self.comp[cls][u] += p / 12
                self.voci.setdefault(voce, {"T": T, "cls": cls, "iva": iva, "serie": Z(H)})["serie"][u] += p / 12
                self.prepagati[u] -= p / 12
                if iva == "rc":
                    self.iva_rc[u] += p / 12 * self.iva
            t += 12

    def _costi(self):
        P, H, R, C = self.P, self.H, self.m4.righe, self.C
        self.comp = {c: Z(H) for c in CLASSI}
        self.pag = {c: Z(H) for c in CLASSI}
        self.pag_voce = {}
        self.voci = {}
        self.iva_acq, self.iva_rc, self.debiti_op, self.prepagati = Z(H), Z(H), Z(H), Z(H)
        self.tfr, self.personale_debiti = Z(H), Z(H)
        IV = self.iva_forn
        fx = 1.11 / float(P("FX_USD_EUR"))
        prz_ai = float(P("TEC_AI_PREZZO_MOLT")) * fx
        self._prz_ai = prz_ai
        N = self.N
        self._doc_curve = self.curva("TEC_CONN_DOC")
        prezzo_doc = self.prezzo_doc
        ai = lambda s, d: self.cv("TEC_AI_STUDIO", opzione=("B2_VAR" if s == "B2" else s), punto=f"{d} poltrone")
        # costo per attività (metriche di coorte): esterno, interno usato, interno non usato del ruolo dedicato
        self.ca = {k: {a: Z(H) for a in ATTIVITA} for k in ("est", "uso", "idle")}
        # ---------------- T1 infrastruttura
        pre_m = int(self.cv("TEC_INFRA_PRE_MESI"))
        for t in range(1, H + 1):
            pv = self.provider(t)
            if t >= self.pil_inizio:
                x = interp_lin(self.curva("TEC_INFRA", pv), max(N[t], 10))
                if pv == "OVH_HDS" and P("TEC_SUPPORTO_HDS") == "no":
                    if N[t] > 50:
                        self.non_realizzabile.append("TEC_SUPPORTO_HDS = no ammesso solo con N ≤ 50")
                    x -= self.cv("TEC_SUPPORTO_HDS")
                self._registra("TEC_INFRA", "T1", "cogs", t, x, IV["infra"])
                if self.cambio != "nessuno" and self.cambio["mese"] <= t < self.cambio["mese"] + int(self.cv("TEC_CAMBIO_SOVRAPP")):
                    self._registra("TEC_CAMBIO_SOVRAPP", "T1", "cogs", t,
                                   interp_lin(self.curva("TEC_INFRA", self.cloud), max(N[t], 10)), IV["infra"])
            elif self.pil_inizio - pre_m <= t < self.pil_inizio and t >= self.svi_inizio:
                x = interp_lin(self.curva("TEC_INFRA", pv), 10)
                if pv == "OVH_HDS":
                    x -= self.cv("TEC_SUPPORTO_HDS")
                self._registra("TEC_INFRA_PRE", "T1", "rnd", t, x, IV["infra"])
        if self.cambio != "nessuno":
            t = self.cambio["mese"]
            r = R[t - 1]
            anni_medi = (sum(rr["studi_serviti"] for rr in R[:t]) / max(1, N[t])) / 12
            gb = N[t] * self.cv("TEC_DATI_STUDIO") * max(anni_medi, 1 / 12)
            self._registra("TEC_EGRESS", "T1", "cogs", t, gb * self.cv("TEC_EGRESS", opzione=self.cloud), IV["infra"])
        # ---------------- T3 AI (consumo, GPU, varie) e test
        picco = [r["base"] for r in C.rows if r["id"] == "TEC_AI_PICCO"]
        q_up, _, burst, rtfx, ggop, rid = (float(x) for x in picco)
        fabb = [0] * (H + 2)
        trans = self.cv("TEC_AI_B2_TRANSIZIONE")
        self._b2_trans = trans
        for t in range(1, H + 1):
            if self.stack(t) == "B2" and N[t] > 0:
                p = R[t - 1]["audio_min"] / ggop * q_up / 60 * burst
                fabb[t] = max(1, math.ceil(p / rtfx - EPS)) + int(rid)
        gpu = gpu_pagate(fabb, int(self.cv("TEC_AI_GPU_IMPEGNO")))
        self.gpu = gpu
        gpu_prezzo = self.cv("TEC_AI_GPU_STT")
        if any(gpu) and self.cloud.startswith(("AWS", "HETZNER")):
            self.P.mancanti.add("TEC_AI_GPU_STT@" + self.cloud)
        self.gpu_impegno_residuo = 0.0
        for t in range(1, H + 1):
            s = self.stack(t)
            cons = sum(R[t - 1][f"studi_{d}p"] * self.ai_unit(d, t) for d in (1, 2, 3) if R[t - 1][f"studi_{d}p"])
            self._registra("TEC_AI_STUDIO", "T3", "cogs", t, cons, IV["ai"])
            if gpu[t]:
                self._registra("TEC_AI_GPU_STT", "T3", "cogs", t, gpu[t] * gpu_prezzo, IV["gpu"])
                self._registra("TEC_AI_VARIE", "T3", "cogs", t, self.cv("TEC_AI_VARIE", opzione="fisso")
                               + N[t] * self.cv("TEC_AI_VARIE", opzione="per studio"), IV["gpu"])
            # consumi di sviluppo e collaudo (R&D): studi-equivalenti da 2 poltrone
            tt = self._mese(P("TEC_TEST_INIZIO"))
            if t >= tt:
                fase = "sviluppo" if t < self.pil_inizio else "esercizio"
                eq = self.cv("TEC_AI_TEST", opzione=fase)
                self._registra("TEC_AI_TEST", "T3", "rnd", t, eq * ai(s if s != "B2" else "B1", 2) * prz_ai, IV["ai"])
                ct = {r["opzione"]: float(r["base"]) for r in C.rows if r["id"] == "TEC_CONN_TEST"}
                self._registra("TEC_CONN_TEST", "T4", "rnd", t, ct["doc_produzione"] * prezzo_doc(t)
                               + ct["fea_produzione"] * self.m4.fea_unit(t), IV["connettori"])
                self._registra("TEC_CONN_TEST_WA", "T4", "rnd", t, ct["whatsapp"] * self.cv("SRV_WA_TARIFFA", opzione="utility"), IV["wa"])
        # impegni GPU residui oltre l'orizzonte
        if gpu[H]:
            self.gpu_impegno_residuo = gpu[H] * gpu_prezzo * 6  # stima prudente: in media metà impegno residuo
        # ---------------- T4 connettori e servizi
        for t in range(1, H + 1):
            r = R[t - 1]
            self._registra("TEC_CONN_DOC", "T4", "cogs", t, r["documenti_fiscali"] * self.q_intermediario(t) * prezzo_doc(t), IV["connettori"])
            self._registra("SRV_FEA_COSTO", "T4", "cogs", t, r["firme_fea_toof"] * self.m4.fea_unit(t), IV["fea"])
            if self.m4.srv["WA"] not in ("diretto", "non_attivo"):
                self._registra("SRV_WA_COSTO", "T4", "cogs", t, sum(r[f"studi_{d}p"] * self.m4.wa_costo[d] for d in (1, 2, 3)), IV["wa"])
            if r["studi_conserv_toof"]:
                self._registra("SRV_CONSERV_COSTO", "T4", "cogs", t, r["studi_conserv_toof"]
                               * M4.interp_totali(self.m4.conserv_curva, N[t]), IV["conserv"])
            self._registra("INC_SDI_TOOF", "T12", "cogs", t, r["fatture_n"] * prezzo_doc(t), IV["connettori"])
        if P("TEC_GMAIL_READONLY") == "si":
            self._annuale("TEC_CONN_CASA", "T4", "cogs", self.lancio, lambda t: self.cv("TEC_CONN_CASA"), IV["casa"])
        # ---------------- T12 commissioni di incasso: transazioni e importi effettivamente incassati nel mese
        for t in range(1, H + 1):
            r = R[t - 1]
            self._registra("INC_COMMISSIONI", "T12", "cogs", t, self.commissioni(r["incassi_n"], r["incassi"], r["fatturato_netto"]),
                           IV["commissioni"], pag="0")
        # ---------------- T9 vendita (non personale)
        lag_acq = int(P("ACQ_LAG"))
        self.cac_var_firma = Z(H)       # ACQ_CAC_VAR per mese di firma dei contratti a cui si riferisce
        for t in range(1, H + 1):
            if t >= max(self.racc, self.lancio - lag_acq):
                self._registra("ACQ_FISSO", "T9", "vendita", t, float(P("ACQ_FISSO")), IV["marketing"])
            u = t + lag_acq
            if u <= H:
                r = R[u - 1]
                nr = r["contratti_firmati"] - r["firmati_referral"]
                self._registra("ACQ_CAC_VAR", "T9", "vendita", max(t, self.racc), nr * float(P("ACQ_CAC_VAR")), IV["marketing"])
                self.cac_var_firma[u] += nr * float(P("ACQ_CAC_VAR"))
        if self.m4.modo == "imbuto":
            quota = float(P("CAN_PARTNER_QUOTA"))
            self.P.mancanti.add("CAN_LEAD_COSTO")
            for t in range(1, H + 1):
                self._registra("CAN_PARTNER_QUOTA", "T9", "cogs", t,
                               R[t - 1]["studi_canale_partner"] / max(1, N[t]) * R[t - 1]["ricavi_canoni"] * quota, IV["marketing"])
        # ---------------- T2/T3/T5/T6/T7/T9 lavoro esterno
        tariffa = {"sviluppo": self.cv("RIS_COSTO_GG_EXT", opzione="full-stack senior") / self.ore_gg,
                   "sre": self.cv("RIS_COSTO_GG_EXT", opzione="DevOps/SRE senior") / self.ore_gg,
                   "mlops": 6500 / self.ore_fte,
                   "onboarding": self.cv("ONB_ORA_EXT"),
                   "assistenza": float(P("AST_ORA_EXT", 0)),
                   "vendita": 0.0}
        self.tariffa_ext = tariffa
        for a in ATTIVITA:
            for t in range(1, H + 1):
                h = self.esterne[a][t]
                if h > 0:
                    self._registra(f"EST_{a.upper()}", T_ATT[a], CLASSE_ATT[a], t, h * tariffa[a], IV["esterni"])
                    self.ca["est"][a][t] += h * tariffa[a]
        # ---------------- T8 personale (ruoli) con imputazione per carico
        coeff = self.cv("RIS_COSTO_AZIENDA")
        mens = int(P("RIS_MENSILITA", 13))
        rit_q = float(P("RIS_RITENUTE", 0))
        sdr_var = float(P("RIS_SDR_VARIABILE", 0))
        self.costo_ruolo = {r: Z(H) for r in RUOLI}
        self.ore_ruolo_cost = {}
        for ruolo, casa in RUOLI.items():
            ral = self.ruolo_ral(ruolo) + (sdr_var if ruolo == "commerciale SDR" else 0)
            for t in range(1, H + 1):
                f = self.fte[ruolo][t]
                if f <= 0:
                    continue
                c = f * ral * coeff / 12
                self.costo_ruolo[ruolo][t] = c
                cap = self.cap[(ruolo, t)]
                usi = {a: self.coperte.get((ruolo, a), Z(H))[t] for a in ATTIVITA}
                tot = sum(usi.values())
                den = max(cap, tot, EPS)
                quote = {CLASSE_ATT[a]: 0.0 for a in ATTIVITA}
                for a, h in usi.items():
                    quote[CLASSE_ATT[a]] += h / den
                    self.ca["uso"][a][t] += c * h / den
                self.ca["idle"][RUOLO_ATT[ruolo]][t] += c * max(0.0, 1 - sum(quote.values()))
                quote[casa] = quote.get(casa, 0) + max(0.0, 1 - sum(quote.values()))
                b = busta_paga(c, coeff, mens, rit_q, t, (t - 1) % 12 + 1)
                for cls, qq in quote.items():
                    if qq <= 0:
                        continue
                    self._personale(f"RIS_{ruolo}", "T8", cls, t, b, qq)
        # founder retribuiti (dalla raccolta): costo per la società, capacità usata dalle coperture, resto per imputazione
        nfon = float(P("FON_N", 0))
        comp = float(P("FON_COMP", 0))
        imput = P("FON_IMPUTAZIONE", {"gea": 1.0})
        if abs(sum(imput.values()) - 1) > 1e-6:
            raise M4.InputErrato("FON_IMPUTAZIONE deve sommare a 1")
        dec = self.racc if P("FON_DEC") == "raccolta" else int(P("FON_DEC"))
        amm = P("FON_REGIME") == "amministratore"
        cgs = self.cv("RIS_COEFF_GS") if amm else coeff
        self.costo_founder = Z(H)
        for t in range(dec, H + 1):
            c = nfon * comp
            if c <= 0:
                continue
            self.costo_founder[t] = c
            cap = self.cap_fon[t]
            usi = {a: self.coperte.get(("founder", a), Z(H))[t] for a in ATTIVITA}
            quote = {}
            for a, h in usi.items():
                if h > 0:
                    quote[CLASSE_ATT[a]] = quote.get(CLASSE_ATT[a], 0) + h / max(cap, EPS)
                    self.ca["uso"][a][t] += c * h / max(cap, EPS)
            resto = max(0.0, 1 - sum(quote.values()))
            for k, v in imput.items():
                quote[k] = quote.get(k, 0) + resto * v
            b = busta_paga(c, cgs, 12, rit_q, t, (t - 1) % 12 + 1, amministratore=amm)
            for cls, qq in quote.items():
                if qq > 0:
                    self._personale("FON_COMP", "T8", cls, t, b, qq)
        # strumenti per posto
        for t in range(1, H + 1):
            dev_int = self.coperte.get(("full-stack senior", "sviluppo"), Z(H))[t] + self.coperte.get(("founder", "sviluppo"), Z(H))[t] \
                + self.coperte.get(("non_retribuita", "sviluppo"), Z(H))[t]
            posti = dev_int / self.ore_fte
            self._registra("RIS_STRUMENTI", "T7", "rnd", t, posti * self.cv("RIS_STRUMENTI"), IV["strumenti"])
            self._registra("AST_STRUMENTI", "T6", "cogs", t, self.fte["assistenza clienti"][t] * float(P("AST_STRUMENTI", 0)), IV["strumenti"])
            self.ca["est"]["assistenza"][t] += self.fte["assistenza clienti"][t] * float(P("AST_STRUMENTI", 0))
        # ---------------- T10 generali e amministrative (dalla raccolta: FIN_PRE = vietate)
        g0 = self.racc
        cost = self.cv("GEA_COSTITUZIONE")
        imposte_fisse = 200 + 156 + 110 + 309.87
        self._registra("GEA_COSTITUZIONE", "T10", "gea", g0, cost - imposte_fisse, IV["costituzione_onorario"])
        self._registra("GEA_COSTITUZIONE_IMPOSTE", "T10", "gea", g0, imposte_fisse, IV["imposte"], pag="0")
        varie_q = float(P("GEA_VARIE", 0))
        for t in range(g0, H + 1):
            mc = (t - 1) % 12 + 1
            persone = math.ceil(sum(self.fte[r][t] for r in RUOLI) - EPS) + (nfon if t >= dec and comp > 0 else 0)
            gea = []
            if mc == 3 and t > 12:
                gea.append(("GEA_TASSA_LIBRI", self.cv("GEA_TASSA_LIBRI"), IV["imposte"], "0"))
            if mc == 6:
                gea.append(("GEA_CCIAA", self.cv("GEA_CCIAA"), IV["imposte"], "0"))
            gea.append(("GEA_COMMERCIALISTA", float(P("GEA_COMMERCIALISTA", 0)) / 12, IV["gea_servizi"], "f"))
            gea.append(("GEA_PAGHE", float(P("GEA_PAGHE", 0)) * persone, IV["gea_servizi"], "f"))
            gea.append(("GEA_BANCA", float(P("GEA_BANCA", 0)), IV["banca"], "0"))
            gea.append(("GEA_SOFTWARE", self.cv("GEA_SOFTWARE") * persone, IV["software"], "f"))
            gea.append(("GEA_SEDE", self.cv("GEA_SEDE"), IV["gea_servizi"], "f"))
            base = sum(x for _, x, _, _ in gea)
            for v, x, iv, pg in gea:
                self._registra(v, "T10", "gea", t, x, iv, pag=pg)
            self._registra("GEA_VARIE", "T10", "gea", t, base * varie_q, IV["gea_servizi"])
        self._annuale("GEA_ASSICURAZIONI", "T10", "gea", g0, lambda t: float(P("GEA_ASSICURAZIONI", 0)), IV["rc_polizza"])
        # legale della raccolta: a ogni tranche esterna
        mesi_racc = sorted({x["mese"] for x in P("FIN_TRANCHE")} or {self.racc})
        for m in mesi_racc:
            self._registra("GEA_LEGALE_RACCOLTA", "T10", "gea", m, float(P("GEA_LEGALE_RACCOLTA", 0)), IV["legale"])
        # ---------------- T11 legale e compliance
        fattore_leg = {"esterna": 1.0, "mista": 0.5, "interna": 0.0}[P("COP_LEGALE")]
        leg = sum(self.cv(f"CMP_LEG_{k}") * (1.0 if k.endswith("A") else fattore_leg) for k in ("01A", "01B", "02A", "02B", "03A", "03B"))
        if P("COP_LEGALE") == "interna":
            leg = 0.0
        for t in range(self.svi_inizio, self.m1_fine + 1):
            self._registra("CMP_LEG", "T11", "compliance", t, leg / self.d1, IV["legale"])
        if P("COP_TEST_SICUREZZA") == "esterna":
            self._registra("CMP_TEST_INIZ", "T11", "compliance", self.lancio - 1, self.cv("CMP_TEST_INIZ"), IV["compliance"])
        sic, dpo = self.curva("CMP_TEST_SICUREZZA"), self.curva("CMP_DPO")
        prv, fis = self.curva("CMP_PRIVACY_MANUT"), self.curva("CMP_MANUT_FISC")
        soglia_dpo = float(P("CMP_DPO_SOGLIA", 0))
        oltre = False
        for t in range(self.lancio, H + 1):
            n = max(N[t], 10)
            oltre |= n > 1000
            if (t - self.lancio) % 12 == 0 and t > self.lancio and P("COP_TEST_SICUREZZA") == "esterna":
                self._registra("CMP_TEST_SICUREZZA", "T11", "compliance", t, interp_lin(sic, n), IV["compliance"])
            if N[t] >= soglia_dpo and P("COP_DPO") == "esterna":
                self._registra("CMP_DPO", "T11", "compliance", t, interp_lin(dpo, n) / 12, IV["compliance"])
            self._registra("CMP_PRIVACY_MANUT", "T11", "compliance", t, interp_lin(prv, n) / 12, IV["compliance"])
            self._registra("CMP_MANUT_FISC", "T11", "compliance", t, interp_lin(fis, n) / 12, IV["compliance"])
        if oltre:
            self.avvisi.append("K-17: compliance oltre 1.000 studi estrapolata dalle ultime due fasce")
        rc_dal = self._mese(P("CMP_RC_DAL"))
        rc_oltre = float(P("CMP_RC_OLTRE_200", 0)) if max(N) > 200 else 0.0
        self._annuale("CMP_RC", "T11", "compliance", rc_dal,
                      lambda t: rc_oltre if N[t] > 200 else self.cv("CMP_RC"), IV["rc_polizza"])
        if self.mdr:
            una, ann = (float(x.replace(".", "")) for x in self.C._r("CMP_MDR")[0]["base"].split(" + "))
            dur = int(P("MDR_DURATA"))
            for t in range(self.svi_inizio, self.svi_inizio + dur):
                self._registra("CMP_MDR", "T11", "compliance", t, una / dur, IV["mdr"])
            for t in range(self.svi_inizio + dur, H + 1):
                self._registra("CMP_MDR_ANNUO", "T11", "compliance", t, ann / 12, IV["mdr"])
        if P("CMP_ISO") == "si":
            una, ann = (float(x.replace(".", "")) for x in self.C._r("CMP_ISO")[0]["base"].split(" + "))
            self._registra("CMP_ISO", "T11", "compliance", self.lancio, una, IV["compliance"])
            for t in range(self.lancio, H + 1):
                self._registra("CMP_ISO_ANNUO", "T11", "compliance", t, ann / 12, IV["compliance"])
        # spese prima della raccolta
        pre = sum(self.comp[c][t] for c in CLASSI for t in range(1, self.racc))
        if pre > EPS:
            if self.fin_pre == "vietate":
                self.non_realizzabile.append(f"spese prima della raccolta ({pre:,.0f} €) con FIN_PRE = vietate".replace(",", "."))
            elif self.fin_pre == "fonte_dichiarata":
                f = P("FIN_PRE_FONTE")
                if f["importo"] + EPS < pre:
                    self.non_realizzabile.append("spese prima della raccolta oltre la fonte dichiarata")

    def _personale(self, voce, T, cls, t, b, q):
        H = self.H
        c = b["competenza"] * q
        self.comp[cls][t] += c
        self.voci.setdefault(voce, {"T": T, "cls": cls, "iva": "fuori", "serie": Z(H)})["serie"][t] += c
        self.debiti_op[t] += c
        self._paga(cls, t, b["netto"] * q, voce)
        self._paga(cls, t + 1, b["versamenti_succ"] * q, voce)
        self.tfr[t] += b["tfr"] * q

    # ------------------------------------------------------------------ conto economico
    def _conto_economico(self):
        P, H, R = self.P, self.H, self.m4.righe
        ce = {k: Z(H) for k in ("ricavi", "cogs", "margine_lordo", "attivazione", "margine_dopo_attivazione", "vendita",
                                "rnd", "gea", "compliance", "perdite_crediti", "ebitda", "ammortamenti", "ebit",
                                "oneri_finanziari", "ebt", "ires", "irap", "imposte", "risultato_netto", "capitalizzato")}
        cap = P("SVI_CAPITALIZZA") == "si"
        vita = int(P("SVI_VITA_UTILE", 5)) * 12
        tot_cap = 0.0
        for t in range(1, H + 1):
            r = R[t - 1]
            ce["ricavi"][t] = r["ricavi_totali"]
            for c in CLASSI:
                ce[c][t] = self.comp[c][t]
            if cap and self.svi_inizio <= t < self.lancio:
                x = sum(v["serie"][t] for k, v in self.voci.items() if v["cls"] == "rnd")
                ce["capitalizzato"][t] = x
                ce["rnd"][t] -= x
                tot_cap += x
            ce["perdite_crediti"][t] = r["perdite_crediti"] - r["iva_recuperabile_perdite"]
        if cap and tot_cap:
            for t in range(self.lancio, min(H, self.lancio + vita - 1) + 1):
                ce["ammortamenti"][t] = tot_cap / vita
        self.ce = ce

    def _chiudi_ce(self, inter_iva):
        P, H, ce = self.P, self.H, self.ce
        for t in range(1, H + 1):
            ce["margine_lordo"][t] = ce["ricavi"][t] - ce["cogs"][t]
            ce["margine_dopo_attivazione"][t] = ce["margine_lordo"][t] - ce["attivazione"][t]
            ce["ebitda"][t] = (ce["margine_dopo_attivazione"][t] - ce["vendita"][t] - ce["rnd"][t] - ce["gea"][t]
                               - ce["compliance"][t] - ce["perdite_crediti"][t])
            ce["ebit"][t] = ce["ebitda"][t] - ce["ammortamenti"][t]
            ce["oneri_finanziari"][t] = inter_iva[t]
            ce["ebt"][t] = ce["ebit"][t] - ce["oneri_finanziari"][t]
        anni = H // 12
        ebt = [sum(ce["ebt"][12 * (y - 1) + 1:12 * y + 1]) for y in range(1, anni + 1)]
        amm = P("FON_REGIME") == "amministratore"
        base_irap = [sum(ce["ebit"][12 * (y - 1) + 1:12 * y + 1]) + (sum(self.costo_founder[12 * (y - 1) + 1:12 * y + 1]) if amm else 0)
                     for y in range(1, anni + 1)]
        modo = P("TAX_MODO")
        if modo == "DS":
            self.P.mancanti.add("TAX_MODO")
        imp = imposte(ebt, base_irap, ires=self.C.val("TAX_IRES") / 100, irap=self.C.val("TAX_IRAP") / 100)
        if modo != "calcolate":
            imp = [dict(x, ires=0.0, irap=0.0) for x in imp]
            self.avvisi.append(f"TAX_MODO = {modo}: imposte sul reddito azzerate in modo visibile")
        self.imposte_anno = imp
        for y, x in enumerate(imp, start=1):
            ce["ires"][12 * y] = x["ires"]
            ce["irap"][12 * y] = x["irap"]
        for t in range(1, H + 1):
            ce["imposte"][t] = ce["ires"][t] + ce["irap"][t]
            ce["risultato_netto"][t] = ce["ebt"][t] - ce["imposte"][t]
        self.vers_imposte = versamenti_imposte([x["ires"] + x["irap"] for x in imp], H)

    # ------------------------------------------------------------------ cassa e stato patrimoniale
    def _cassa(self):
        P, H, R = self.P, self.H, self.m4.righe
        iva_out = Z(H)
        for t in range(1, H + 1):
            iva_out[t] = R[t - 1]["iva_vendite_netta"] - R[t - 1]["iva_recuperabile_perdite"]
        liq = P("IVA_LIQ")
        soglia = 500000.0
        vol = [0.0] + [sum(R[t - 1]["fatturato_netto"] for t in range(12 * (y - 1) + 1, 12 * y + 1)) for y in range(1, H // 12 + 1)]

        def regime(y):
            if liq == "mensile":
                return "mensile"
            return "trimestrale" if y == 1 or vol[y - 1] <= soglia else "mensile"
        self.regime_iva = {y: regime(y) for y in range(1, H // 12 + 1)}
        vers_iva, inter_iva, cred_iva = liquida_iva(iva_out, self.iva_acq, regime, H)
        self.iva_out, self.vers_iva, self.inter_iva, self.credito_iva_fine = iva_out, vers_iva, inter_iva, cred_iva
        self._chiudi_ce(inter_iva)
        ce = self.ce
        # flussi
        cf = {k: Z(H) for k in ("incassi", "rimborsi", "uscite_fornitori_personale", "versamenti_iva", "versamenti_imposte",
                                "flusso_operativo", "flusso_investimenti", "flusso_finanziamenti", "flusso_netto",
                                "cassa_senza_capitale", "uscite_lorde")}
        altre = P("FIN_ALTRE")   # mai nel capitale base: solo riportate
        pre_fonte = P("FIN_PRE_FONTE") if self.fin_pre == "fonte_dichiarata" else None
        cum = float(P("FIN_CASSA_INIZIALE"))
        for t in range(1, H + 1):
            r = R[t - 1]
            cf["incassi"][t] = r["incassi"]
            cf["rimborsi"][t] = r["rimborsi"]
            cf["uscite_fornitori_personale"][t] = sum(self.pag[c][t] for c in CLASSI)
            cf["versamenti_iva"][t] = vers_iva[t]
            cf["versamenti_imposte"][t] = self.vers_imposte[t]
            capx = ce["capitalizzato"][t]
            uscite = cf["uscite_fornitori_personale"][t] + vers_iva[t] + self.vers_imposte[t]
            cf["uscite_lorde"][t] = uscite + r["rimborsi"]
            cf["flusso_operativo"][t] = r["incassi"] - r["rimborsi"] - uscite + capx
            cf["flusso_investimenti"][t] = -capx
            if pre_fonte and t == 1:
                cf["flusso_finanziamenti"][t] += pre_fonte["importo"]
            cf["flusso_netto"][t] = cf["flusso_operativo"][t] + cf["flusso_investimenti"][t] + cf["flusso_finanziamenti"][t]
            cum += cf["flusso_netto"][t]
            cf["cassa_senza_capitale"][t] = cum
        self.cf = cf

    # ------------------------------------------------------------------ finanziamento
    def _finanziamento(self):
        P, H, cf = self.P, self.H, self.cf
        spec = P("FIN_RISERVA")
        R_, tmin, media = riserva(spec, cf["uscite_lorde"], cf["cassa_senza_capitale"], H)
        f = fabbisogno(cf["cassa_senza_capitale"], R_, H)
        f["criterio_riserva"] = spec
        f["uscite_medie"] = media
        op12 = sum(cf["flusso_operativo"][H - 11:H + 1])
        f["brucia_a_fine_piano"] = op12 < 0 or f["mese_minimo"] >= H - 1
        if f["brucia_a_fine_piano"]:
            self.avvisi.append("a fine orizzonte la cassa operativa è ancora negativa: il fabbisogno è limitato all'orizzonte")
        tranche = P("FIN_TRANCHE")
        if tranche:
            f["modo"] = "capitale_disponibile"
            f["B"] = capitale_disponibile(cf["cassa_senza_capitale"], tranche, R_, H)
            capitale = Z(H)
            for x in tranche:
                if x["mese"] <= H:
                    capitale[x["mese"]] += x["eur"]
            if f["B"]["tranche_tardive"]:
                self.non_realizzabile.append("raccolta tardiva: la cassa è negativa prima della tranche "
                                             + ", ".join(f"m{x['mese']}" for x in f["B"]["tranche_tardive"]))
        else:
            f["modo"] = "fabbisogno"
            capitale = Z(H)
            capitale[self.racc] = f["K"]
            if f["primo_mese_deficit"] is not None and f["primo_mese_deficit"] < self.racc:
                self.non_realizzabile.append(f"deficit di cassa a m{f['primo_mese_deficit']}, prima della raccolta (m{self.racc})")
        self.capitale = capitale
        cassa = Z(H)
        cum = 0.0
        for t in range(1, H + 1):
            cum += capitale[t]
            cf["flusso_finanziamenti"][t] += capitale[t]
            cf["flusso_netto"][t] += capitale[t]
            cassa[t] = cf["cassa_senza_capitale"][t] + cum
        cf["cassa"] = cassa
        f["cassa_fine"] = cassa[H]
        f["altre_fonti_non_incluse"] = P("FIN_ALTRE")
        self.fin = f
        self._stato_patrimoniale()
        sp, R = self.sp, self.m4.righe
        self.saldi_fine = {
            "cassa": sp["cassa"][H],
            "crediti verso clienti (IVA inclusa)": sp["crediti_clienti"][H],
            "credito IVA riportato (non è cassa)": sp["credito_iva"][H],
            "risconti attivi (polizze e canoni pagati in anticipo)": sp["risconti_attivi"][H],
            "debiti verso fornitori, personale ed enti": sp["debiti_fornitori_personale"][H],
            "TFR maturato": sp["tfr"][H],
            "debito IVA": sp["debito_iva"][H],
            "debito per imposte": sp["debito_imposte"][H],
            "risconti passivi (servizio già fatturato da erogare)": sp["risconti_passivi"][H],
            "impegno GPU residuo stimato": self.gpu_impegno_residuo,
            "personale in organico (FTE) da retribuire oltre l'orizzonte": sum(self.fte[r][H] for r in RUOLI),
        }

    def _stato_patrimoniale(self):
        H, R, ce, cf = self.H, self.m4.righe, self.ce, self.cf
        sp = {k: Z(H) for k in ("cassa", "crediti_clienti", "fatture_da_emettere", "credito_iva", "risconti_attivi",
                                "immobilizzazioni", "credito_imposte", "debiti_fornitori_personale", "tfr", "debito_iva",
                                "debito_imposte", "risconti_passivi", "capitale_versato", "risultati_cumulati",
                                "squadratura")}
        d_op = d_tfr = d_iva = d_imp = immob = ris = prep = 0.0
        cap = float(self.P("FIN_CASSA_INIZIALE"))
        for t in range(1, H + 1):
            r = R[t - 1]
            d_op += self.debiti_op[t]
            prep += self.prepagati[t]
            d_tfr += self.tfr[t]
            d_op -= self.tfr[t]          # il TFR è nella competenza ma resta un debito distinto
            d_iva += self.iva_out[t] - self.iva_acq[t] - (self.vers_iva[t] - self.inter_iva[t])
            d_imp += ce["imposte"][t] - self.vers_imposte[t]
            immob += ce["capitalizzato"][t] - ce["ammortamenti"][t]
            cap += self.capitale[t] + (cf["flusso_finanziamenti"][t] - self.capitale[t])
            ris += ce["risultato_netto"][t]
            sp["cassa"][t] = cf["cassa"][t]
            sp["crediti_clienti"][t] = r["crediti_non_scaduti"] + r["crediti_scaduti"]
            sp["fatture_da_emettere"][t] = r["fatture_da_emettere"]
            sp["risconti_passivi"][t] = r["risconti_passivi"]
            sp["credito_iva"][t] = max(0.0, -d_iva)
            sp["debito_iva"][t] = max(0.0, d_iva)
            sp["debiti_fornitori_personale"][t] = d_op
            sp["risconti_attivi"][t] = prep
            sp["tfr"][t] = d_tfr
            sp["credito_imposte"][t] = max(0.0, -d_imp)
            sp["debito_imposte"][t] = max(0.0, d_imp)
            sp["immobilizzazioni"][t] = immob
            sp["capitale_versato"][t] = cap
            sp["risultati_cumulati"][t] = ris
            att = (sp["cassa"][t] + sp["crediti_clienti"][t] + sp["fatture_da_emettere"][t] + sp["credito_iva"][t]
                   + sp["risconti_attivi"][t] + sp["immobilizzazioni"][t] + sp["credito_imposte"][t])
            pas = (sp["debiti_fornitori_personale"][t] + sp["tfr"][t] + sp["debito_iva"][t] + sp["debito_imposte"][t]
                   + sp["risconti_passivi"][t])
            sp["squadratura"][t] = att - pas - cap - ris
        self.sp = sp

    # ------------------------------------------------------------------ metriche
    def _metriche(self):
        P, H, R, ce, cf = self.P, self.H, self.m4.righe, self.ce, self.cf
        lag = int(P("ACQ_LAG"))
        anni = H // 12
        m = {"anni": {}}
        n_be = int(P("BREAKEVEN_MESI"))
        pe, pe_st = pareggio(ce["ebitda"], H, n_be)
        pn, pn_st = pareggio(ce["risultato_netto"], H, n_be)
        roll = Z(H)
        for t in range(12, H + 1):
            roll[t] = sum(cf["flusso_operativo"][t - 11:t + 1])
        for t in range(1, 12):
            roll[t] = -1.0
        pc, pc_st = pareggio(roll, H, 1, da=12)
        pcm, pcm_st = pareggio(cf["flusso_operativo"], H, n_be)
        m["pareggio"] = {"ebitda_primo": pe, "ebitda_stabile": pe_st, "netto_primo": pn, "netto_stabile": pn_st,
                         "cassa_12m": pc_st, "cassa_operativa_mensile_primo": pcm, "cassa_operativa_mensile_stabile": pcm_st}
        # Indicatori annuali (anno di calendario, aggregati): rapporti fra totali dell'anno, NON metriche di coorte.
        # Il CAC per coorte, coerente con LTV e payback, è in _coorti (attribuzione per studio).
        def somma(serie, y, sfas=0):
            a, b = 12 * (y - 1) + 1 - sfas, 12 * y - sfas
            return sum(serie[max(1, a):max(0, min(H, b)) + 1]) if b >= 1 else 0.0
        for y in range(1, anni + 1):
            rs = R[12 * (y - 1):12 * y]
            firm = sum(r["contratti_firmati"] for r in rs)
            nuovi = sum(r["attivazioni"] + r["conversioni_pilota"] - r["uscite_recesso_prova"] for r in rs)
            vend_sfas = sum(ce["vendita"][t] for t in range(max(1, 12 * (y - 1) + 1 - lag), min(H, 12 * y - lag) + 1))
            att = somma(ce["attivazione"], y)
            premi = sum(r["ref_utilizzati_eur"] + r["ref_rimborsati_eur"] for r in rs)   # informativo: non entra in un CAC
            ric = somma(ce["ricavi"], y)
            cogs = somma(ce["cogs"], y)
            ml = ric - cogs
            m["anni"][y] = {
                "ricavi": ric, "margine_lordo_pct": dividi(ml, ric), "margine_dopo_attivazione_pct": dividi(ml - att, ric),
                "contratti_firmati": firm, "nuovi_clienti_commerciali": nuovi,
                "cac_commerciale": dividi(vend_sfas, firm), "costo_attivazione_per_nuovo": dividi(att, nuovi),
                "costo_acq_att_per_nuovo": dividi(vend_sfas + att, nuovi),
                "premi_referral_usati_anno": premi, "vendita_sfasata": vend_sfas, "attivazione": att,
                "mrr_fine": rs[-1]["mrr"], "arr_fine": rs[-1]["arr"], "clienti_commerciali_fine": rs[-1]["clienti_commerciali"],
                "arpa_commerciale_fine": rs[-1]["arpa_commerciale"], "arpa_lordo_fine": rs[-1]["arpa_lordo"],
                "arpa_paganti_fine": rs[-1]["arpa_paganti"],
                "burn_medio": -sum(min(0.0, cf["flusso_operativo"][t]) for t in range(12 * (y - 1) + 1, 12 * y + 1)) / 12,
                "uscite_lorde_medie": somma(cf["uscite_lorde"], y) / 12,
                "ebitda": somma(ce["ebitda"], y), "risultato_netto": somma(ce["risultato_netto"], y),
                "flusso_operativo": somma(cf["flusso_operativo"], y)}
        self.metr = m
        self._coorti()

    # ------------------------------------------------------------------ attribuzione per studio (CAC e premi)
    def _attribuzione(self):
        """Costi di acquisizione e di attivazione attribuiti ai singoli studi firmati (stessa popolazione delle coorti).

        Vendita (classe «vendita» del conto economico):
          1. ACQ_CAC_VAR → ai contratti non referral firmati nel mese a cui si riferisce (registrato ACQ_LAG mesi prima);
          2. personale usato per demo e chiusure nel mese t → firme del mese t (contratti e accordi pilota), in
             proporzione alle ore (accordo pilota: una demo + una chiusura; contratti: il resto delle ore del mese);
          3. tutto il resto (ACQ_FISSO, capacità commerciale non usata, imputazioni dei founder) → firme del mese
             t + ACQ_LAG, in parti uguali; se in quel mese non ci sono firme si riporta alla prima firma successiva.
          I tentativi senza vendita (demo non chiuse) sono quindi a carico delle firme dello stesso mese.
        Attivazione (classe «attivazione»): costo del mese → attivazioni del mese (piloti compresi), in parti uguali;
          riportato alla prima attivazione successiva se nel mese non ce ne sono.
        Ciò che resta dopo l'ultima firma o attivazione del piano è «non attribuito» (riconciliato).
        Premi referral (convenzione A): il premio usato o rimborsato al presentatore è un costo di acquisizione del
          presentato, qualunque sia l'anno in cui è usato; i premi ancora da usare a fine piano sono «futuri»."""
        H, P, m4 = self.H, self.P, self.m4
        studi = m4.studi
        firme, attiv = {}, {}
        for s in studi:
            if s.firma <= H:
                firme.setdefault(s.firma, []).append(s)
            if s.attivazione is not None:
                attiv.setdefault(s.attivazione, []).append(s)
        acq, att = {s.id: 0.0 for s in studi}, {s.id: 0.0 for s in studi}
        do, co = self.cv("CAN_DEMO_ORE"), self.cv("CAN_CHIUSURA_ORE")
        lag = int(P("ACQ_LAG"))
        cvar_reg = self.voci.get("ACQ_CAC_VAR", {"serie": Z(H)})["serie"]
        non_attr = {"vendita": 0.0, "attivazione": 0.0}
        for u in range(1, H + 1):
            x = self.cac_var_firma[u]
            nr = [s for s in firme.get(u, []) if not s.era_pilota and s.canale != "referral"]
            if x > EPS and nr:
                for s in nr:
                    acq[s.id] += x / len(nr)
            else:
                non_attr["vendita"] += x
        # ACQ_CAC_VAR registrato nel piano per firme oltre l'orizzonte (nessuna: u ≤ H per costruzione)
        non_attr["vendita"] += sum(cvar_reg) - sum(self.cac_var_firma)
        verso = Z(H + lag + 1)
        for t in range(1, H + 1):
            uso = self.ca["uso"]["vendita"][t] + self.ca["est"]["vendita"][t]
            resto = self.comp["vendita"][t] - cvar_reg[t] - uso
            f = firme.get(t, [])
            if f and uso > EPS:
                pil = [s for s in f if s.era_pilota]
                con = [s for s in f if not s.era_pilota]
                h_pil = min(len(pil) * (do + co), self.L["vendita"][t])
                h_con = max(self.L["vendita"][t] - h_pil, 0.0)
                pesi = {s.id: (do + co) for s in pil}
                for s in con:
                    pesi[s.id] = h_con / len(con)
                tot = sum(pesi.values())
                for s in f:
                    acq[s.id] += uso * (pesi[s.id] / tot if tot > EPS else 1 / len(f))
            else:
                verso[t] += uso
            verso[t + lag] += resto
        riporto = 0.0
        for u in range(1, H + 1):
            riporto += verso[u]
            f = firme.get(u, [])
            if f and riporto:
                for s in f:
                    acq[s.id] += riporto / len(f)
                riporto = 0.0
        non_attr["vendita"] += riporto + sum(verso[H + 1:])
        riporto = 0.0
        for t in range(1, H + 1):
            riporto += self.comp["attivazione"][t]
            a = attiv.get(t, [])
            if a and riporto:
                for s in a:
                    att[s.id] += riporto / len(a)
                riporto = 0.0
        non_attr["attivazione"] += riporto
        # premi referral: usati (nel piano) e futuri (a fine piano)
        usati, futuri = {s.id: 0.0 for s in studi}, {s.id: 0.0 for s in studi}
        unita = getattr(m4, "ref_unita", 0.0)
        for l in m4.lotti:
            usati[l.presentato] += l.usate_eur + l.rimborsate_eur
            p = studi[l.presentatore] if l.presentatore is not None else None
            if p is None or p.stato != "attivo" or p.pilota:
                continue
            fee = m4.canone(p, H)["prima_referral"]
            if l.stato == "maturato" and l.residue > EPS:
                futuri[l.presentato] += l.residue * fee
            elif l.stato == "in_attesa":
                futuri[l.presentato] += unita * fee      # massimo: se il premio maturerà
        self.attr = {"acq": acq, "att": att, "premi_usati": usati, "premi_futuri": futuri, "non_attribuito": non_attr}

    @staticmethod
    def gruppo(s):
        """Popolazione di coorte di uno studio firmato (stessa regola delle celle del passo 4)."""
        if s.attivazione is None:
            return "in coda a fine piano"
        return "ex piloti" if s.era_pilota else f"A{anno(s.attivazione)}"

    def _coorti(self):
        """Metriche di coorte. Perimetro del contributo per studio (dichiarato e riconciliato con il conto economico):
          ricavi di canone (convenzione B: canone netto + rettifiche − premi in nota di credito); servizi accessori
          (WA, FEA, conservazione, migrazione) esclusi da ricavi e costi;
          costi marginali: AI a consumo, documenti all'intermediario, SDI per fattura, commissioni d'incasso, quota
          partner (canale partner);
          costi allocati: assistenza al costo pieno della copertura del mese (personale usato e non usato del ruolo,
          esterni, strumenti) per ora, × ore dello studio (AST_CARICO); GPU STT e varie (B2) per studio servito;
          commissioni, SDI e perdite delle fatture degli accessori, per studio servito nel mese;
          perdite su crediti effettive delle fatture dello studio (al netto dell'IVA recuperabile), nel mese di perdita;
          esclusi: infrastruttura, SRE, MLOps, consumi di collaudo, compliance, G&A (costi di piattaforma).
        Vista di cassa: incassi − rimborsi (IVA scorporata) − pagamenti dei costi del perimetro ai loro tempi
          (fornitori + PAG_FORNITORI_MESI, commissioni nel mese, personale nel mese); nessuna perdita attesa sottratta:
          gli incassi mancanti sono già assenti. Pagamenti oltre la fine del piano non osservati."""
        H, P, m4, R = self.H, self.P, self.m4, self.m4.righe
        self._attribuzione()
        orizz = int(P("LTV_ORIZZ"))
        lag = self.lag_pag
        iva = self.iva
        q_perdita = 1 / (1 + iva) if m4.iva_rec else 1.0
        L_ast = self.L["assistenza"]
        gpu_v = [a + b for a, b in zip(self.voci.get("TEC_AI_GPU_STT", {"serie": Z(H)})["serie"],
                                        self.voci.get("TEC_AI_VARIE", {"serie": Z(H)})["serie"])]
        partner = self.voci.get("CAN_PARTNER_QUOTA", {"serie": Z(H)})["serie"]
        r_int = [((self.ca["uso"]["assistenza"][t] + self.ca["idle"]["assistenza"][t]) / L_ast[t] if 1 <= t <= H and L_ast[t] > EPS else 0.0)
                 for t in range(H + 1)]
        r_ext = [(self.ca["est"]["assistenza"][t] / L_ast[t] if 1 <= t <= H and L_ast[t] > EPS else 0.0) for t in range(H + 1)]
        COMP = ("ai", "doc", "sdi", "comm", "partner", "ast", "gpu", "acc")
        MARG = ("ai", "doc", "sdi", "comm", "partner")
        SERVIZIO = ("ai", "doc", "ast", "gpu", "partner")       # servizio da rendere: base dell'accantonamento
        tot = dict.fromkeys(COMP + ("perdite", "inc_n", "inc", "fatt", "fatture_n", "acc_non_attribuito"), 0.0)
        gruppi = {}
        unit = {}
        diretti = {k: Z(H) for k in ("comm", "sdi", "perdite")}     # per mese: quota delle fatture di canone
        for (att, d, can, con, ep, eta), c in m4.coorti.items():
            t = att + eta - 1
            if t > H:
                continue
            g = "ex piloti" if ep else f"A{anno(att)}"
            G = gruppi.setdefault(g, {"iniziali": 0, "att": set(), "eta": {}, "pag": {}})
            G["att"].add(att)
            if eta == 1:
                G["iniziali"] += c["studi"]
            if (d, t) not in unit:
                unit[(d, t)] = (self.ai_unit(d, t), self.doc_unit(d, t))
            u_ai, u_doc = unit[(d, t)]
            n = c["studi"]
            x = {"ai": n * u_ai, "doc": n * u_doc, "sdi": c["fatture_n"] * self.prezzo_doc(t),
                 "comm": self.commissioni(c["incassi_n"], c["incassi"], c["fatturato"]),
                 "partner": (n * partner[t] / R[t - 1]["studi_canale_partner"]) if can == "partner" and R[t - 1]["studi_canale_partner"] else 0.0,
                 "gpu": n * gpu_v[t] / self.N[t] if self.N[t] else 0.0}
            h = n * self.ore_ast(eta)
            x["ast"] = h * (r_int[t] + r_ext[t])
            perd = c["perdite"] * q_perdita
            x["acc"] = 0.0
            for k in COMP:
                tot[k] += x[k]
            tot["perdite"] += perd
            for k in ("comm", "sdi"):
                diretti[k][t] += x[k]
            diretti["perdite"][t] += perd
            tot["inc_n"] += c["incassi_n"]
            tot["inc"] += c["incassi"]
            tot["fatt"] += c["fatturato"]
            tot["fatture_n"] += c["fatture_n"]
            e = G["eta"].setdefault(eta, dict.fromkeys(COMP + ("ric_B", "ric_ricon", "premi", "perdite", "fatt", "nc",
                                                               "cassa_in", "studi"), 0.0))
            for k in COMP:
                e[k] += x[k]
            e["ric_B"] += c["canone_netto"] + c["rettifiche"] - c["premio_nc"]
            e["ric_ricon"] += c["canone_netto"] + c["rettifiche"]
            e["premi"] += c["premio_sconto"] + c["premio_nc"]
            e["perdite"] += perd
            e["fatt"] += c["fatturato"]
            e["nc"] += c["note_credito"]
            e["cassa_in"] += (c["incassi"] - c["rimborsi"]) / (1 + iva)
            e["studi"] += n
            # pagamenti (età di pagamento): fornitori dopo PAG_FORNITORI_MESI, commissioni e personale nel mese
            pg = G["pag"]
            fornitori = x["ai"] + x["doc"] + x["sdi"] + x["partner"] + x["gpu"] + h * r_ext[t]
            if t + lag <= H:
                pg[eta + lag] = pg.get(eta + lag, 0.0) + fornitori
            pg[eta] = pg.get(eta, 0.0) + x["comm"] + h * r_int[t]
        # Fatture aggregate degli accessori (FEA, WA, conservazione, migrazione): ricavi e costi del fornitore restano
        # fuori perimetro (rifatturazione), ma commissioni, SDI e perdite su quelle fatture sono costi dei clienti:
        # la parte del mese non spiegata dalle fatture di canone è allocata agli studi serviti nel mese (per studio).
        # In cassa: commissione nel mese, SDI a +PAG_FORNITORI_MESI, incasso mancato (IVA scorporata) nel mese d'incasso.
        sv = lambda v: self.voci.get(v, {"serie": Z(H)})["serie"]
        manca = Z(H)
        for f in m4.tutte:
            if f.sid is None and f.mese_incasso <= H:
                manca[f.mese_incasso] += max(0.0, f.lordo - f.nc_lordo - f.incassato) / (1 + iva)
        acc = {t: (sv("INC_COMMISSIONI")[t] - diretti["comm"][t], sv("INC_SDI_TOOF")[t] - diretti["sdi"][t],
                   self.ce["perdite_crediti"][t] - diretti["perdite"][t], manca[t]) for t in range(1, H + 1)}
        self.acc_mese = acc
        for t in range(1, H + 1):
            if self.N[t] <= 0:
                tot["acc_non_attribuito"] += acc[t][0] + acc[t][1] + acc[t][2]
        for (att, d, can, con, ep, eta), c in m4.coorti.items():
            t = att + eta - 1
            if t > H or not c["studi"] or self.N[t] <= 0:
                continue
            q = c["studi"] / self.N[t]
            a_comm, a_sdi, a_perd, a_manca = (v * q for v in acc[t])
            G = gruppi["ex piloti" if ep else f"A{anno(att)}"]
            G["eta"][eta]["acc"] += a_comm + a_sdi + a_perd
            tot["acc"] += a_comm + a_sdi + a_perd
            G["pag"][eta] = G["pag"].get(eta, 0.0) + a_comm + a_manca
            if t + lag <= H:
                G["pag"][eta + lag] = G["pag"].get(eta + lag, 0.0) + a_sdi
        self.coorti_tot = tot
        self.coorti_eta = gruppi          # dettaglio per età (contributi, incassi, pagamenti): verifiche e analisi
        # popolazione: studi firmati per gruppo, CAC e premi
        pop = {}
        for s in m4.studi:
            g = self.gruppo(s)
            q = pop.setdefault(g, dict.fromkeys(("studi", "recesso_prova", "referral", "convertiti", "acq", "att",
                                                 "premi_usati", "premi_futuri"), 0.0))
            q["studi"] += 1
            q["recesso_prova"] += s.motivo == "recesso_prova"
            q["referral"] += s.canale == "referral"
            q["convertiti"] += bool(s.era_pilota and not s.pilota)
            q["acq"] += self.attr["acq"][s.id]
            q["att"] += self.attr["att"][s.id]
            q["premi_usati"] += self.attr["premi_usati"][s.id]
            q["premi_futuri"] += self.attr["premi_futuri"][s.id]
        out = []
        for g in sorted(set(gruppi) | set(pop), key=lambda g: (g == "in coda a fine piano", g == "ex piloti", g)):
            G = gruppi.get(g, {"iniziali": 0, "att": set(), "eta": {}, "pag": {}})
            q = pop.get(g, dict.fromkeys(("studi", "recesso_prova", "referral", "convertiti", "acq", "att", "premi_usati", "premi_futuri"), 0.0))
            n0 = G["iniziali"]
            nden = n0 if n0 else None
            cacB = dividi(q["acq"] + q["att"], nden)
            cacA = dividi(q["acq"] + q["att"] + q["premi_usati"], nden)
            completo = bool(G["att"]) and max(G["att"]) + orizz - 1 <= H
            cum = dict.fromkeys(("M", "B", "A", "C", "CA", "fatt", "nc", "ricon", "serv"), 0.0)
            pb = {"e": None, "c": None, "ca": None}
            ltv = None
            obbl = 0.0
            ultimo = max(list(G["eta"]) + list(G["pag"]) + [0])
            fine_ltv = orizz if completo else ultimo
            for eta in range(1, ultimo + 1):
                e = G["eta"].get(eta)
                if e is not None:
                    costi = sum(e[k] for k in COMP)
                    cum["M"] += e["ric_B"] - sum(e[k] for k in MARG) - e["perdite"]
                    cum["B"] += e["ric_B"] - costi - e["perdite"]
                    cum["A"] += e["ric_B"] + e["premi"] - costi - e["perdite"]
                    cum["C"] += e["cassa_in"]
                    cum["fatt"] += e["fatt"]
                    cum["nc"] += e["nc"]
                    cum["ricon"] += e["ric_ricon"]
                    cum["serv"] += sum(e[k] for k in SERVIZIO)
                cum["C"] -= G["pag"].get(eta, 0.0)
                risc = max(0.0, cum["fatt"] - cum["nc"] - cum["ricon"])
                obbl = risc * (cum["serv"] / cum["ricon"] if cum["ricon"] > EPS else 0.0)
                if eta == fine_ltv:
                    ltv = {"M": cum["M"], "B": cum["B"], "A": cum["A"]}
                if nden and cacB is not None:
                    if pb["e"] is None and cum["B"] / nden >= cacB:
                        pb["e"] = eta
                    if pb["c"] is None and cum["C"] / nden >= cacB:
                        pb["c"] = eta
                    if pb["ca"] is None and (cum["C"] - obbl) / nden >= cacB:
                        pb["ca"] = eta
            per = (lambda x: x / nden if nden and x is not None else None)
            ltv = ltv or {"M": None, "B": None, "A": None}
            fut = dividi(q["premi_futuri"], nden)
            out.append({
                "coorte": g, "popolazione": ("studi commerciali attivati nell'anno (compresi i recessi in prova)" if g.startswith("A")
                                             else "piloti attivati, convertiti o no" if g == "ex piloti"
                                             else "firmati e non ancora attivati a fine piano: solo costi"),
                "studi_firmati": q["studi"], "studi_iniziali": n0, "di_cui_recesso_prova": q["recesso_prova"],
                "di_cui_referral": q["referral"], "di_cui_piloti_convertiti": q["convertiti"],
                "mesi_osservati": H - min(G["att"]) + 1 if G["att"] else 0,
                "acquisizione_tot": q["acq"], "attivazione_tot": q["att"],
                "cac_acquisizione": dividi(q["acq"], nden), "cac_attivazione": dividi(q["att"], nden),
                "cac_totale_B": cacB, "premi_usati_tot": q["premi_usati"], "cac_totale_A": cacA,
                "premi_futuri_tot": q["premi_futuri"], "premi_futuri_per_studio": fut,
                "avviso_premi_futuri": ("CAC A senza premi futuri attesi" if q["premi_futuri"] > EPS else ""),
                "ltv_tipo": (f"LTV_{orizz}" if completo else "LTV_PIANO (coorte non completa: fino alla fine del piano)") if n0 else "non definito",
                "ltv_marginale": per(ltv["M"]), "ltv_B": per(ltv["B"]), "ltv_A": per(ltv["A"]),
                "ltv_cac_B": dividi(per(ltv["B"]), cacB) if cacB and per(ltv["B"]) is not None else None,
                "ltv_cac_A": dividi(per(ltv["A"]), cacA) if cacA and per(ltv["A"]) is not None else None,
                "payback_economico_mesi": pb["e"], "payback_cassa_mesi": pb["c"], "payback_cassa_accantonamento_mesi": pb["ca"],
                "accantonamento_fine": obbl, "presentatori_premi_tot": sum(e["premi"] for e in G["eta"].values()),
                "contributo_B_tot": cum["B"], "contributo_A_tot": cum["A"], "contributo_cassa_tot": cum["C"]})
        self.coorti_metr = out

    # ------------------------------------------------------------------ uso dei fondi e traguardi
    def _uso_fondi(self):
        H, R, cf = self.H, self.m4.righe, self.cf
        tmin = self.fin["mese_minimo"]
        periodi = [("pre-lancio", 1, self.lancio - 1)] + [(f"A{y}", 12 * (y - 1) + 1, 12 * y) for y in range(1, H // 12 + 1)]
        aree = list(CLASSI) + ["iva_imposte", "rimborsi_clienti"]
        uso = {}
        for nome, a, b in periodi + [("fino al minimo di cassa", 1, tmin)]:
            a, b = max(1, a), min(H, b)
            u = {c: sum(self.pag[c][a:b + 1]) for c in CLASSI}
            u["iva_imposte"] = sum(cf["versamenti_iva"][a:b + 1]) + sum(cf["versamenti_imposte"][a:b + 1])
            u["rimborsi_clienti"] = sum(cf["rimborsi"][a:b + 1])
            u["uscite_totali"] = sum(u[k] for k in aree)
            u["incassi"] = sum(cf["incassi"][a:b + 1])
            u["assorbimento_netto"] = u["uscite_totali"] - u["incassi"] - sum(cf["flusso_finanziamenti"][a:b + 1]) + sum(self.capitale[a:b + 1])
            uso[nome] = u
        self.uso = uso
        # traguardi
        N = self.N
        tr = [("fine M1 (prodotto pronto per i dati reali)", self.m1_fine), ("inizio piloti", self.pil_inizio),
              ("fine M2", self.m2_fine), ("lancio commerciale", self.lancio)]
        primo_pag = next((t for t in range(1, H + 1) if R[t - 1]["mrr_commerciale"] > 0), None)
        tr.append(("primo cliente commerciale pagante", primo_pag))
        for n in (50, 100, 200, 400, 1000):
            tr.append((f"{n} studi serviti", next((t for t in range(1, H + 1) if N[t] >= n), None)))
        for x in (50000, 100000):
            tr.append((f"MRR ≥ {x:,.0f} €".replace(",", "."), next((t for t in range(1, H + 1) if R[t - 1]["mrr"] >= x), None)))
        p = self.metr["pareggio"]
        tr.append((f"pareggio EBITDA ({int(self.P('BREAKEVEN_MESI'))} mesi consecutivi)", p["ebitda_primo"]))
        tr.append(("pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente)", p["cassa_12m"]))
        tr.append(("minimo di cassa", self.fin["mese_minimo"]))
        c0 = self.cf["cassa_senza_capitale"]
        self.traguardi = [(nome, t, (-c0[t] if t else None)) for nome, t in tr]


# =========================================================================== riconciliazioni
def riconcilia5(m):
    H, R, ce, cf, sp = m.H, m.m4.righe, m.ce, m.cf, m.sp
    out = []

    def ok(nome, cond, det=""):
        if not cond:
            raise AssertionError(f"riconciliazione fallita: {nome} {det}")
        out.append(nome)
    # 1. competenza delle voci = costi per classe
    for c in CLASSI:
        tot_voci = sum(sum(v["serie"]) for v in m.voci.values() if v["cls"] == c)
        ok(f"voci = classe {c}", abs(tot_voci - sum(m.comp[c])) < 1e-4, f"{tot_voci} vs {sum(m.comp[c])}")
    # 2. conto economico: EBITDA = ricavi − costi; ricavi = passo 4
    ok("ricavi = passo 4", abs(sum(ce["ricavi"]) - sum(r["ricavi_totali"] for r in R)) < 1e-4)
    tot_costi = sum(sum(m.comp[c]) for c in CLASSI) - sum(ce["capitalizzato"])
    ok("EBITDA = ricavi − costi − perdite", abs(sum(ce["ebitda"]) - (sum(ce["ricavi"]) - tot_costi - sum(ce["perdite_crediti"]))) < 1e-3)
    # 3. cassa: Σ flussi = cassa finale; flusso operativo = incassi − uscite
    ok("cassa = Σ flussi", abs(cf["cassa"][H] - float(m.P("FIN_CASSA_INIZIALE")) - sum(cf["flusso_netto"])) < 1e-3)
    ok("pagamenti per voce = pagamenti per classe",
       abs(sum(sum(v) for v in m.pag_voce.values()) - sum(sum(m.pag[c]) for c in CLASSI)) < 1e-3)
    # 4. stato patrimoniale in equilibrio ogni mese
    sq = max(abs(sp["squadratura"][t]) for t in range(1, H + 1))
    ok("stato patrimoniale: attivo = passivo + patrimonio (ogni mese)", sq < 1e-3, f"squadratura max {sq}")
    # 5. IVA: versato + credito finale − interessi = debito − detraibile (al netto del saldo a fine piano)
    ok("IVA: debito − credito − versamenti = saldo", abs((sum(m.iva_out) - sum(m.iva_acq) - (sum(m.vers_iva) - sum(m.inter_iva)))
                                                        - (sp["debito_iva"][H] - sp["credito_iva"][H])) < 1e-3)
    # 6. imposte: competenza − versamenti = saldo
    ok("imposte: competenza − versamenti = saldo", abs(sum(ce["imposte"]) - sum(m.vers_imposte)
                                                       - (sp["debito_imposte"][H] - sp["credito_imposte"][H])) < 1e-3)
    # 7. finanziamento: con il capitale la cassa non scende sotto la riserva (modalità A)
    if m.fin["modo"] == "fabbisogno":
        mn = min(cf["cassa"][t] for t in range(m.racc, H + 1))
        ok("capitale: cassa minima dalla raccolta ≥ riserva", mn >= m.fin["riserva"] - 1e-3)
        ok("capitale: K = riserva − minimo senza raccolta", abs(m.fin["K"] - max(0, m.fin["riserva"] - m.fin["minimo"])) < 1e-6)
    # 8. uso dei fondi: assorbimento fino al minimo = − cassa senza capitale al minimo
    u = m.uso["fino al minimo di cassa"]
    ok("uso dei fondi = assorbimento di cassa al minimo",
       abs(u["assorbimento_netto"] - (float(m.P("FIN_CASSA_INIZIALE")) - cf["cassa_senza_capitale"][m.fin["mese_minimo"]])) < 1e-3)
    # 9. metriche di coorte: perimetro riconciliato con il conto economico, popolazioni, CAC e referral (K-19)
    tc, tutte = m.coorti_tot, m.m4.tutte
    serie = lambda v: sum(m.voci.get(v, {"serie": [0.0]})["serie"])
    acc = [f for f in tutte if f.sid is None]                   # fatture aggregate degli accessori (fuori perimetro)
    acc_comm = m.commissioni(sum(f.n for f in acc if f.incassato > EPS), sum(f.incassato for f in acc), sum(f.netto for f in acc))
    ok("coorti: AI a consumo = conto economico", abs(tc["ai"] - serie("TEC_AI_STUDIO")) < 1e-3, f"{tc['ai']} vs {serie('TEC_AI_STUDIO')}")
    ok("coorti: documenti all'intermediario = conto economico", abs(tc["doc"] - serie("TEC_CONN_DOC")) < 1e-3)
    ok("coorti: commissioni delle coorti + accessori = conto economico", abs(tc["comm"] + acc_comm - serie("INC_COMMISSIONI")) < 1e-3,
       f"{tc['comm']} + {acc_comm} vs {serie('INC_COMMISSIONI')}")
    ok("coorti: transazioni d'incasso delle coorti + accessori = passo 4",
       abs(tc["inc_n"] + sum(f.n for f in acc if f.incassato > EPS) - sum(r["incassi_n"] for r in R)) < 1e-6)
    ok("coorti: fatture delle coorti + accessori = passo 4", abs(tc["fatture_n"] + sum(f.n for f in acc) - sum(r["fatture_n"] for r in R)) < 1e-6)
    ok("coorti: SDI delle coorti ≤ conto economico (resto: fatture degli accessori)", tc["sdi"] <= serie("INC_SDI_TOOF") + 1e-3)
    acc_ce = serie("INC_COMMISSIONI") + serie("INC_SDI_TOOF") + sum(ce["perdite_crediti"]) - tc["comm"] - tc["sdi"] - tc["perdite"]
    ok("coorti: costi d'incasso e perdite degli accessori allocati + mesi senza studi = resto del conto economico",
       abs(tc["acc"] + tc["acc_non_attribuito"] - acc_ce) < 1e-3, f"{tc['acc']} + {tc['acc_non_attribuito']} vs {acc_ce}")
    ok("coorti: GPU e varie B2 = conto economico", abs(tc["gpu"] - serie("TEC_AI_GPU_STT") - serie("TEC_AI_VARIE")) < 1e-3)
    ok("coorti: quota partner = conto economico", abs(tc["partner"] - serie("CAN_PARTNER_QUOTA")) < 1e-3)
    ast_tot = sum(m.ca[k]["assistenza"][t] for k in ("uso", "idle", "est") for t in range(1, H + 1))
    ast_scop = sum(m.ca[k]["assistenza"][t] for k in ("uso", "idle", "est") for t in range(1, H + 1) if m.L["assistenza"][t] <= EPS)
    ok("coorti: assistenza delle coorti + mesi senza studi = costo della copertura", abs(tc["ast"] + ast_scop - ast_tot) < 1e-3,
       f"{tc['ast']} + {ast_scop} vs {ast_tot}")
    per_ce = sum(ce["perdite_crediti"])
    per_acc = sum(f.perso for f in acc) * (1 / (1 + m.iva) if m.m4.iva_rec else 1.0)
    ok("coorti: perdite delle coorti + accessori = perdite del conto economico", abs(tc["perdite"] + per_acc - per_ce) < 1e-3)
    gruppi = {c["coorte"]: c for c in m.coorti_metr}
    attivati = sum(1 for s in m.m4.studi if s.attivazione is not None)
    ok("popolazioni: studi iniziali delle coorti = studi attivati = studi con CAC attribuito",
       sum(c["studi_iniziali"] for c in m.coorti_metr) == attivati
       and all(c["studi_iniziali"] == c["studi_firmati"] for g, c in gruppi.items() if g != "in coda a fine piano"))
    va = sum(c["acquisizione_tot"] for c in m.coorti_metr) + m.attr["non_attribuito"]["vendita"]
    ok("CAC: acquisizione attribuita + non attribuita = costi di vendita", abs(va - sum(m.comp["vendita"])) < 1e-3, f"{va} vs {sum(m.comp['vendita'])}")
    at = sum(c["attivazione_tot"] for c in m.coorti_metr) + m.attr["non_attribuito"]["attivazione"]
    ok("CAC: attivazione attribuita + non attribuita = costi di attivazione", abs(at - sum(m.comp["attivazione"])) < 1e-3)
    # K-19: lo stesso premio una sola volta in ciascuna lettura, anche fra anni e coorti diverse
    pr_lotti = sum(l.usate_eur + l.rimborsate_eur for l in m.m4.lotti)
    pr_celle = sum(c["premio_sconto"] + c["premio_nc"] for c in m.m4.coorti.values())
    ok("K-19: premi dei lotti (usati + rimborsati) = premi nelle celle dei presentatori", abs(pr_lotti - pr_celle) < 1e-3, f"{pr_lotti} vs {pr_celle}")
    ok("K-19: premi nel CAC A dei presentati = premi restituiti ai presentatori",
       abs(sum(c["premi_usati_tot"] for c in m.coorti_metr) - sum(c["presentatori_premi_tot"] for c in m.coorti_metr)) < 1e-3)
    tA = sum(c["contributo_A_tot"] for c in m.coorti_metr) - sum(c["premi_usati_tot"] for c in m.coorti_metr)
    tB = sum(c["contributo_B_tot"] for c in m.coorti_metr)
    ok("K-19: Σ contributo A − Σ premi nel CAC A = Σ contributo B", abs(tA - tB) < 1e-3)
    # 10. carichi: ore coperte + esterne + eccedenza = domanda
    for a in ATTIVITA:
        dom = sum(sum(m.dom.get((s, a), Z(H))) for s in set(s for s, aa in m.dom if aa == a))
        cop = sum(sum(m.coperte.get((s, a), Z(H))) for s in set(s for s, aa in m.coperte if aa == a))
        ext = sum(m.esterne[a]) - (sum(m.ev_esterni) if a == "sviluppo" else 0)
        ecc_non_esterna = sum(m.eccedenza[a]) if m.P("RIS_ECCEDENZA") != "esterna" or a == "vendita" else 0
        ok(f"ore {a}: coperte + esterne (+ scoperte) = domanda", abs(cop + ext + ecc_non_esterna - dom) < 1e-3, f"{cop}+{ext} vs {dom}")
    return out


# =========================================================================== esportazione
def serie_mensili(m):
    H, R = m.H, m.m4.righe
    cols = {}
    cols["mese"] = list(range(1, H + 1))
    cols["data"] = [m.m4.data(t) for t in range(1, H + 1)]
    for k in ("studi_serviti", "clienti_commerciali", "piloti_attivi", "contratti_firmati", "attivazioni", "attivazioni_pilota",
              "in_attesa", "mrr", "mrr_commerciale", "arr", "arpa_commerciale", "arpa_lordo", "arpa_paganti"):
        cols[k] = [R[t - 1][k] for t in range(1, H + 1)]
    for k in ("ricavi", "cogs", "margine_lordo", "attivazione", "margine_dopo_attivazione", "vendita", "rnd", "gea",
              "compliance", "perdite_crediti", "ebitda", "ammortamenti", "ebit", "oneri_finanziari", "ebt", "ires", "irap",
              "risultato_netto"):
        cols["ce_" + k] = m.ce[k][1:H + 1]
    for k in ("incassi", "rimborsi", "uscite_fornitori_personale", "versamenti_iva", "versamenti_imposte",
              "flusso_operativo", "flusso_investimenti", "flusso_finanziamenti", "flusso_netto", "cassa_senza_capitale", "cassa"):
        cols["cf_" + k] = m.cf[k][1:H + 1]
    for k in m.sp:
        cols["sp_" + k] = m.sp[k][1:H + 1]
    cols["iva_vendite"] = m.iva_out[1:H + 1]
    cols["iva_acquisti_detraibile"] = m.iva_acq[1:H + 1]
    cols["iva_reverse_charge"] = m.iva_rc[1:H + 1]
    for a in ATTIVITA:
        cols[f"ore_{a}"] = m.L[a][1:H + 1]
        cols[f"ore_{a}_esterne"] = m.esterne[a][1:H + 1]
    cols["ore_sviluppo_piano"] = m.dev_piano[1:H + 1]
    cols["ore_sviluppo_carico_eventi"] = m.dev_carico[1:H + 1]
    for r in RUOLI:
        cols["fte_" + r.split()[0].replace("/", "_").lower()] = m.fte[r][1:H + 1]
    cols["gpu_pagate"] = m.gpu[1:H + 1]
    cols["stack_ai"] = [m.stack(t) for t in range(1, H + 1)]
    cols["provider"] = [m.provider(t) for t in range(1, H + 1)]
    return cols


def scrivi_csv(path, header, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(header)
        for r in rows:
            w.writerow([f"{x:.2f}" if isinstance(x, float) else ("" if x is None else x) for x in r])


def esporta(m, d=D_OUT):
    os.makedirs(d, exist_ok=True)
    cols = serie_mensili(m)
    ks = list(cols)
    scrivi_csv(os.path.join(d, f"{m.nome}_mensile.csv"), ks, zip(*[cols[k] for k in ks]))
    # annuale
    H = m.H
    righe = []
    flussi = [k for k in ks if k.startswith(("ce_", "cf_")) and k not in ("cf_cassa", "cf_cassa_senza_capitale")]
    stock = ["studi_serviti", "clienti_commerciali", "mrr", "arr", "cf_cassa", "cf_cassa_senza_capitale"] + [k for k in ks if k.startswith(("sp_", "fte_"))]
    for k in flussi + ["contratti_firmati", "attivazioni"]:
        righe.append([k] + [sum(cols[k][12 * (y - 1):12 * y]) for y in range(1, H // 12 + 1)] + [sum(cols[k])])
    for k in stock:
        righe.append([k + " (fine anno)"] + [cols[k][12 * y - 1] for y in range(1, H // 12 + 1)] + [cols[k][-1]])
    for k in ("margine_lordo_pct", "margine_dopo_attivazione_pct", "cac_commerciale", "costo_attivazione_per_nuovo",
              "costo_acq_att_per_nuovo", "premi_referral_usati_anno", "burn_medio", "arpa_commerciale_fine", "arpa_lordo_fine",
              "arpa_paganti_fine"):
        righe.append([f"indicatore annuale (anno di calendario): {k}"] + [m.metr["anni"][y][k] for y in range(1, H // 12 + 1)] + [None])
    scrivi_csv(os.path.join(d, f"{m.nome}_annuale.csv"), ["grandezza"] + [f"A{y}" for y in range(1, H // 12 + 1)] + ["totale/fine"],
               [[r[0]] + ["non definito" if x is None and i < H // 12 else x for i, x in enumerate(r[1:])] for r in righe])
    # coorti
    ck = list(m.coorti_metr[0]) if m.coorti_metr else []
    scrivi_csv(os.path.join(d, f"{m.nome}_coorti_metriche.csv"), ck,
               [[("non raggiunto" if c[k] is None and k.startswith("payback") and c["cac_totale_B"] is not None
                  else "non definito" if c[k] is None else c[k]) for k in ck]
                for c in m.coorti_metr])
    # perimetro delle metriche di coorte riconciliato con il conto economico
    tc = m.coorti_tot
    serie = lambda v: sum(m.voci.get(v, {"serie": [0.0]})["serie"])
    righe = [("AI a consumo (marginale)", tc["ai"], serie("TEC_AI_STUDIO")),
             ("documenti all'intermediario (marginale)", tc["doc"], serie("TEC_CONN_DOC")),
             ("SDI per fattura di canone (marginale; resto: accessori)", tc["sdi"], serie("INC_SDI_TOOF")),
             ("commissioni d'incasso sulle fatture di canone (marginale; resto: accessori)", tc["comm"], serie("INC_COMMISSIONI")),
             ("quota partner (marginale)", tc["partner"], serie("CAN_PARTNER_QUOTA")),
             ("assistenza al costo pieno (allocato)", tc["ast"], sum(m.ca[k]["assistenza"][t] for k in ("uso", "idle", "est") for t in range(1, H + 1))),
             ("GPU STT e varie B2 (allocato)", tc["gpu"], serie("TEC_AI_GPU_STT") + serie("TEC_AI_VARIE")),
             ("perdite su crediti delle fatture di canone (resto: accessori)", tc["perdite"], sum(m.ce["perdite_crediti"])),
             ("commissioni, SDI e perdite degli accessori (allocato)", tc["acc"], tc["acc"] + tc["acc_non_attribuito"]),
             ("acquisizione (CAC)", sum(c["acquisizione_tot"] for c in m.coorti_metr), sum(m.comp["vendita"])),
             ("attivazione (CAC)", sum(c["attivazione_tot"] for c in m.coorti_metr), sum(m.comp["attivazione"]))]
    scrivi_csv(os.path.join(d, f"{m.nome}_coorti_perimetro.csv"), ["componente", "nelle_coorti", "conto_economico", "fuori_coorti"],
               [[n, a, b, b - a] for n, a, b in righe])


DESCR_VOCI = {
    "TEC_INFRA": ("T1", "infrastruttura del provider (curva del CSV, totali interpolati, minimo 10 studi)", "variabile a scaglioni di N", "fornitore +1 mese"),
    "TEC_INFRA_PRE": ("T1", "ambiente target nei mesi prima del primo studio", "fisso", "fornitore +1 mese"),
    "TEC_CAMBIO_SOVRAPP": ("T1", "doppia infrastruttura durante il cambio di provider", "evento", "fornitore +1 mese"),
    "TEC_EGRESS": ("T1", "uscita dati al cambio di provider", "evento", "fornitore +1 mese"),
    "TEC_AI_STUDIO": ("T3", "AI a consumo per studio servito (piloti compresi)", "variabile per studio e dimensione", "fornitore +1 mese"),
    "TEC_AI_GPU_STT": ("T3", "GPU riservate (B2), impegno 12 mesi", "a gradini, impegnato", "fornitore +1 mese"),
    "TEC_AI_VARIE": ("T3", "varie B2 (monitoraggio, storage)", "fisso + per studio", "fornitore +1 mese"),
    "TEC_AI_TEST": ("T3", "consumi AI di sviluppo e collaudo", "fisso per fase", "fornitore +1 mese"),
    "TEC_CONN_TEST": ("T4", "connettori e FEA in produzione per collaudo", "fisso", "fornitore +1 mese"),
    "TEC_CONN_TEST_WA": ("T4", "messaggi WhatsApp di collaudo", "fisso", "fornitore +1 mese"),
    "TEC_CONN_DOC": ("T4", "documenti fiscali via intermediario (10% con WS TS diretto)", "variabile per documento, prezzo per N", "fornitore +1 mese"),
    "SRV_FEA_COSTO": ("T4", "firme FEA (stessa tariffa della rifatturazione)", "variabile per firma", "fornitore +1 mese"),
    "SRV_WA_COSTO": ("T4", "WhatsApp a carico di Toof (solo se non diretto)", "variabile", "fornitore +1 mese"),
    "SRV_CONSERV_COSTO": ("T4", "conservazione a carico di Toof", "variabile", "fornitore +1 mese"),
    "TEC_CONN_CASA": ("T4", "Google CASA annuale", "fisso annuale anticipato", "anticipato annuale (risconto)"),
    "INC_SDI_TOOF": ("T12", "fatture elettroniche emesse ai clienti", "per fattura", "fornitore +1 mese"),
    "INC_COMMISSIONI": ("T12", "commissioni di incasso del metodo scelto (INC_METODO: % sull'incassato + fisso per transazione, tariffe del CSV) + Stripe Billing sul fatturato se attivo", "per incasso effettivo", "nel mese (trattenuta)"),
    "ACQ_FISSO": ("T9", "marketing fisso da ACQ_LAG mesi prima del lancio", "fisso", "fornitore +1 mese"),
    "ACQ_CAC_VAR": ("T9", "costo esterno per contratto non da referral, ACQ_LAG mesi prima della firma", "per firma", "fornitore +1 mese"),
    "CAN_PARTNER_QUOTA": ("T9", "quota ricorrente ai partner (solo imbuto)", "% ricavi", "fornitore +1 mese"),
    "EST_SVILUPPO": ("T7", "sviluppo acquistato all'esterno (quota esterna, eventi esterni, eccedenze)", "ore × tariffa", "fornitore +1 mese"),
    "EST_SRE": ("T2", "operations/SRE esterno", "ore × tariffa", "fornitore +1 mese"),
    "EST_MLOPS": ("T3", "MLOps esterno (B2)", "€ equivalenti per scaglione", "fornitore +1 mese"),
    "EST_ONBOARDING": ("T5", "onboarding esterno (ONB_ORA_EXT)", "ore × tariffa", "fornitore +1 mese"),
    "EST_ASSISTENZA": ("T6", "assistenza esterna (AST_ORA_EXT)", "ore × tariffa", "fornitore +1 mese"),
    "EST_VENDITA": ("T9", "vendita esterna (non prevista)", "—", "—"),
    "RIS_full-stack senior": ("T8", "full-stack (sviluppo a piano)", "FTE × RAL × coeff.", "netto nel mese, ritenute e contributi +1, TFR maturato"),
    "RIS_DevOps/SRE senior": ("T8", "DevOps/SRE sul carico", "FTE × RAL × coeff.", "come sopra"),
    "RIS_data ops / onboarding": ("T8", "data ops sul carico di onboarding", "FTE × RAL × coeff.", "come sopra"),
    "RIS_assistenza clienti": ("T8", "assistenza sul carico", "FTE × RAL × coeff.", "come sopra"),
    "RIS_commerciale SDR": ("T8", "SDR sul carico di demo e chiusure (fisso + variabile)", "FTE × RAL × coeff.", "come sopra"),
    "FON_COMP": ("T8", "compensi dei founder retribuiti (amministratori)", "fisso dalla raccolta", "netto nel mese, ritenute e GS +1"),
    "RIS_STRUMENTI": ("T7", "strumenti AI di sviluppo per posto interno", "per FTE di sviluppo", "fornitore +1 mese"),
    "AST_STRUMENTI": ("T6", "helpdesk per posto di assistenza interno", "per FTE", "fornitore +1 mese"),
    "GEA_COSTITUZIONE": ("T10", "costituzione (onorario notarile)", "una tantum alla raccolta", "fornitore +1 mese"),
    "GEA_COSTITUZIONE_IMPOSTE": ("T10", "imposte e diritti della costituzione", "una tantum", "nel mese"),
    "GEA_TASSA_LIBRI": ("T10", "tassa vidimazione libri (dal 2° anno)", "annuale, marzo", "nel mese"),
    "GEA_CCIAA": ("T10", "diritto camerale", "annuale, giugno", "nel mese"),
    "GEA_COMMERCIALISTA": ("T10", "commercialista", "fisso", "fornitore +1 mese"),
    "GEA_PAGHE": ("T10", "elaborazione paghe per persona retribuita", "per persona", "fornitore +1 mese"),
    "GEA_BANCA": ("T10", "conto e servizi bancari", "fisso", "nel mese"),
    "GEA_SOFTWARE": ("T10", "suite di produttività per persona", "per persona", "fornitore +1 mese"),
    "GEA_SEDE": ("T10", "sede (0: lavoro remoto)", "fisso", "fornitore +1 mese"),
    "GEA_VARIE": ("T10", "varie in % delle G&A mensili", "% G&A", "fornitore +1 mese"),
    "GEA_ASSICURAZIONI": ("T10", "assicurazioni generali", "annuale anticipato", "anticipato annuale (risconto)"),
    "GEA_LEGALE_RACCOLTA": ("T10", "legale della raccolta, a ogni tranche", "evento", "fornitore +1 mese"),
    "CMP_LEG": ("T11", "pareri e documenti legali di M1 (CMP_LEG_01A…03B)", "una tantum distribuito su M1", "fornitore +1 mese"),
    "CMP_TEST_INIZ": ("T11", "penetration test iniziale prima del lancio", "una tantum", "fornitore +1 mese"),
    "CMP_TEST_SICUREZZA": ("T11", "pentest annuale dal 2° anno", "annuale per scaglioni di N", "fornitore +1 mese"),
    "CMP_DPO": ("T11", "DPO esterno da CMP_DPO_SOGLIA studi", "annuale per N, mensilizzato", "fornitore +1 mese"),
    "CMP_PRIVACY_MANUT": ("T11", "manutenzione privacy", "annuale per N, mensilizzato", "fornitore +1 mese"),
    "CMP_MANUT_FISC": ("T11", "manutenzione fiscale", "annuale per N, mensilizzato", "fornitore +1 mese"),
    "CMP_RC": ("T11", "polizza RC prodotto / E&O", "annuale anticipato", "anticipato annuale (risconto)"),
    "CMP_MDR": ("T11", "percorso MDR classe IIa", "una tantum distribuito", "fornitore +1 mese"),
    "CMP_MDR_ANNUO": ("T11", "mantenimento MDR", "annuale mensilizzato", "fornitore +1 mese"),
    "CMP_ISO": ("T11", "certificazione ISO", "una tantum", "fornitore +1 mese"),
    "CMP_ISO_ANNUO": ("T11", "mantenimento ISO", "annuale mensilizzato", "fornitore +1 mese"),
}


def esporta_voci(m, d=D_OUT):
    H = m.H
    righe = []
    for v, x in sorted(m.voci.items(), key=lambda kv: (kv[1]["T"], kv[0])):
        T, descr, driver, pag = DESCR_VOCI.get(v, (x["T"], "", "", ""))
        righe.append([v, T, NOMI_CLASSI[x["cls"]], descr, driver, pag, x["iva"]]
                     + [sum(x["serie"][12 * (y - 1) + 1:12 * y + 1]) for y in range(1, H // 12 + 1)] + [sum(x["serie"])])
    scrivi_csv(os.path.join(d, f"{m.nome}_voci.csv"),
               ["voce", "tabella", "classe", "descrizione", "driver", "pagamento", "iva"] + [f"A{y}" for y in range(1, H // 12 + 1)] + ["totale"],
               righe)


# =========================================================================== esecuzione di scenari e confronti
def esegui(scenario="base", cfg="cfg_a", p5=None, p4=None, livello="proposta", nome=None, costi=None):
    raw5, passo4, sov4 = carica5(scenario, cfg, p5, p4, livello)
    m = Modello5(raw5, passo4, sov4, nome or scenario, costi)
    return m.esegui()


def sintesi(m):
    f, p = m.fin, m.metr["pareggio"]
    H, R = m.H, m.m4.righe
    return {"capitale_K": f["K"], "riserva": f["riserva"], "deficit_max": f["deficit_max"], "mese_minimo": f["mese_minimo"],
            "primo_mese_deficit": f["primo_mese_deficit"], "lancio": m.lancio,
            "pareggio_ebitda": p["ebitda_primo"], "pareggio_cassa": p["cassa_12m"],
            "studi_fine": R[-1]["studi_serviti"], "mrr_fine": R[-1]["mrr"],
            "ricavi_A5": sum(m.ce["ricavi"][H - 11:H + 1]), "ebitda_A5": sum(m.ce["ebitda"][H - 11:H + 1]),
            "cassa_fine": f["cassa_fine"], "costi_cogs_A5": sum(m.ce["cogs"][H - 11:H + 1]),
            "brucia_a_fine_piano": f["brucia_a_fine_piano"], "non_realizzabile": "; ".join(m.non_realizzabile)}


def main(argv):
    raw = leggi_file()
    costi = M4.Costi()
    os.makedirs(D_OUT, exist_ok=True)
    nomi = argv or list(raw["scenari"])
    modelli = {}
    for n in nomi:
        m = esegui(n, costi=costi)
        esporta(m)
        esporta_voci(m)
        modelli[n] = m
        s = sintesi(m)
        print(f"{n}: {len(m.controlli)} riconciliazioni superate · capitale {s['capitale_K']:,.0f} € · "
              f"minimo m{s['mese_minimo']} · pareggio EBITDA {fmt_mese(s['pareggio_ebitda'])}".replace(",", "."))
    if argv:
        return
    # caso con dati incompleti: passo 4 base + dizionario del passo 5 (nessun valore PROP)
    inc = Modello5(carica5("base", livello="dizionario")[0], "base", {}, "base_incompleto", costi)
    try:
        inc.esegui()
        inc_err = None
    except Exception as e:  # i segnaposto possono rendere il calcolo impossibile: si riporta solo l'elenco
        inc_err = f"{type(e).__name__}: {e}"
    print(f"base_incompleto: {len(inc.P.mancanti)} input DS mancanti")
    # configurazioni sul caso base
    conf = {}
    for c in raw["configurazioni"]:
        conf[c] = esegui("base", cfg=c, nome=f"base_{c}", costi=costi)
    # capitale disponibile (modalità B) sul caso base, per ogni scenario
    grid = raw["capitale_disponibile"]["importi"]
    capB = {}
    for n, m in modelli.items():
        for a in grid:
            capB[(n, a)] = capitale_disponibile(m.cf["cassa_senza_capitale"], [{"mese": m.racc, "eur": a}], m.fin["riserva"], m.H)
    # sensibilità
    sens = []
    for s in raw.get("sensibilita", []):
        ms = esegui("base", cfg=s.get("cfg", "cfg_a"), p5=s.get("p5"), p4=s.get("p4"), nome=s["nome"], costi=costi)
        sens.append((s, ms))
    scrivi_confronti(modelli, conf, sens, capB)
    with open(os.path.join(D_OUT, "riepilogo.md"), "w", encoding="utf-8") as f:
        f.write(riepilogo(modelli, inc, inc_err, conf, sens, capB, raw))
    print(f"configurazioni: {len(conf)} · sensibilità: {len(sens)} · output in {os.path.relpath(D_OUT, os.getcwd())}")


def scrivi_confronti(modelli, conf, sens, capB):
    rows = []
    for tipo, items in (("scenario", modelli.items()), ("configurazione (base)", conf.items()),
                        ("sensibilità (base)", [(s["nome"], m) for s, m in sens])):
        for n, m in items:
            s = sintesi(m)
            rows.append([tipo, n] + [s[k] for k in SINTESI_COLS])
    scrivi_csv(os.path.join(D_OUT, "confronti.csv"), ["tipo", "nome"] + SINTESI_COLS, rows)


SINTESI_COLS = ["capitale_K", "riserva", "deficit_max", "mese_minimo", "primo_mese_deficit", "lancio", "pareggio_ebitda",
                "pareggio_cassa", "studi_fine", "mrr_fine", "ricavi_A5", "ebitda_A5", "costi_cogs_A5", "cassa_fine",
                "brucia_a_fine_piano", "non_realizzabile"]


AREE_DS = (("FIN_", "finanziamento e calendario"), ("CAL_", "finanziamento e calendario"), ("SVI_", "sviluppo"),
           ("TEC_", "tecnologia"), ("COP_", "coperture e personale"), ("RIS_", "coperture e personale"),
           ("FON_", "coperture e personale"), ("ONB_", "coperture e personale"), ("AST_", "coperture e personale"),
           ("ACQ_", "vendita"), ("CAN_", "vendita"), ("GEA_", "generali e amministrative"), ("CMP_", "compliance"),
           ("INC_", "incassi"), ("TAX_", "imposte"))


def aree_ds(k):
    return next((a for p, a in AREE_DS if k.startswith(p)), "altro")


def pb(c, k):
    if c["cac_totale_B"] is None:
        return "non definito"
    return "non raggiunto" if c[k] is None else f"{c[k]} mesi"


def E(x):
    if x is None:
        return "—"
    return f"{x:,.0f}".replace(",", ".")


def riepilogo(modelli, inc, inc_err, conf, sens, capB, raw):
    L = ["# Passo 5 — Riepilogo dei risultati (generato da 05_modello.py)", "",
         "Scenari costruiti su ipotesi dichiarate (P, S, ILL del passo 4 e PROP del passo 5): **non sono previsioni**. "
         "Importi in euro, IVA esclusa salvo flussi di cassa.", ""]
    L += ["## 1. Capitale necessario (modalità fabbisogno)", "",
          "| Scenario | Lancio | Deficit massimo | Mese del minimo | Riserva | Capitale K | Primo mese in deficit senza capitale | Cassa a fine piano | Pareggio EBITDA | Pareggio di cassa | Avvisi bloccanti |",
          "|---|---|---:|---|---:|---:|---|---:|---|---|---|"]
    for n, m in modelli.items():
        f, p = m.fin, m.metr["pareggio"]
        L.append(f"| {n} | m{m.lancio} | {E(f['deficit_max'])} | m{f['mese_minimo']} | {E(f['riserva'])} | **{E(f['K'])}** | "
                 f"{fmt_mese(f['primo_mese_deficit'])} | {E(f['cassa_fine'])} | {fmt_mese(p['ebitda_primo'])} | {fmt_mese(p['cassa_12m'])} | "
                 f"{'; '.join(m.non_realizzabile) or 'nessuno'}{' · fabbisogno limitato all orizzonte' if f['brucia_a_fine_piano'] else ''} |")
    L += ["", "Riserva = 6 mesi di uscite lorde medie dei 12 mesi che terminano al minimo di cassa (FIN_RISERVA). "
          "K = riserva − minimo della cassa senza raccolta, disponibile al mese di raccolta.", ""]
    for n, m in modelli.items():
        H = m.H
        L += [f"## 2. {n}: conto economico, cassa e metriche per anno", "",
              "| Grandezza | " + " | ".join(f"A{y}" for y in range(1, H // 12 + 1)) + " |", "|---|" + "---:|" * (H // 12)]
        an = lambda s: [sum(s[12 * (y - 1) + 1:12 * y + 1]) for y in range(1, H // 12 + 1)]
        for et, s in (("Ricavi", m.ce["ricavi"]), ("COGS", m.ce["cogs"]), ("Margine lordo", m.ce["margine_lordo"]),
                      ("Attivazione", m.ce["attivazione"]), ("Vendita e marketing", m.ce["vendita"]), ("Sviluppo", m.ce["rnd"]),
                      ("G&A", m.ce["gea"]), ("Legale e compliance", m.ce["compliance"]), ("Perdite su crediti", m.ce["perdite_crediti"]),
                      ("**EBITDA**", m.ce["ebitda"]), ("Imposte", m.ce["imposte"]), ("Risultato netto", m.ce["risultato_netto"]),
                      ("Flusso operativo di cassa", m.cf["flusso_operativo"])):
            L.append(f"| {et} | " + " | ".join(E(x) for x in an(s)) + " |")
        ma = m.metr["anni"]
        pct = lambda x: "non definito" if x is None else f"{100 * x:.0f}%"
        L.append("| Studi serviti a fine anno | " + " | ".join(E(m.N[12 * y]) for y in range(1, H // 12 + 1)) + " |")
        L.append("| MRR a fine anno | " + " | ".join(E(ma[y]["mrr_fine"]) for y in ma) + " |")
        L.append("| Margine lordo % | " + " | ".join(pct(ma[y]["margine_lordo_pct"]) for y in ma) + " |")
        L.append("| Margine dopo attivazione % | " + " | ".join(pct(ma[y]["margine_dopo_attivazione_pct"]) for y in ma) + " |")
        L.append("| Indicatore annuale: vendita (sfasata) per firma | " + " | ".join(E(ma[y]["cac_commerciale"]) if ma[y]["cac_commerciale"] is not None else "non definito" for y in ma) + " |")
        L.append("| Indicatore annuale: vendita + attivazione per nuovo cliente | " + " | ".join(E(ma[y]["costo_acq_att_per_nuovo"]) if ma[y]["costo_acq_att_per_nuovo"] is not None else "non definito" for y in ma) + " |")
        L.append("| Cassa a fine anno (con capitale K) | " + " | ".join(E(m.cf["cassa"][12 * y]) for y in range(1, H // 12 + 1)) + " |")
        L += ["", "Indicatori annuali: rapporti fra totali dell'anno di calendario, non metriche di coorte. "
              "Metriche di coorte (per studio attivato; CAC attribuito per studio; convenzione B = premio referral come minor "
              "ricavo del presentatore, A = come costo di acquisizione del presentato):", "",
              "| Coorte | Studi iniziali | CAC B | CAC A | Premi futuri/studio | LTV | LTV marginale | LTV B | LTV A | LTV/CAC B | LTV/CAC A | Payback economico | Payback di cassa | Payback di cassa con accantonamento |",
              "|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---|---|---|"]
        for c in m.coorti_metr:
            if c["coorte"] == "in coda a fine piano":
                continue
            r = lambda x: "non definito" if x is None else f"{x:.1f}"
            e_ = lambda x: "non definito" if x is None else E(x)
            L.append(f"| {c['coorte']} | {E(c['studi_iniziali'])} | {e_(c['cac_totale_B'])} | {e_(c['cac_totale_A'])} | {e_(c['premi_futuri_per_studio'])} | "
                     f"{c['ltv_tipo'].split(' ')[0]} | {e_(c['ltv_marginale'])} | {e_(c['ltv_B'])} | {e_(c['ltv_A'])} | {r(c['ltv_cac_B'])} | {r(c['ltv_cac_A'])} | "
                     f"{pb(c, 'payback_economico_mesi')} | {pb(c, 'payback_cassa_mesi')} | {pb(c, 'payback_cassa_accantonamento_mesi')} |")
        na = m.attr["non_attribuito"]
        coda = next((c for c in m.coorti_metr if c["coorte"] == "in coda a fine piano"), None)
        L += ["", f"Costi di vendita non attribuiti (dopo l'ultima firma del piano): {E(na['vendita'])} €; attivazione non attribuita: "
              f"{E(na['attivazione'])} €. Studi firmati in coda a fine piano: {E(coda['studi_firmati']) if coda else 0}, con "
              f"{E(coda['acquisizione_tot']) if coda else 0} € di acquisizione già sostenuta (nessun LTV)."]
        L += ["", "Saldi e impegni a fine piano (m%d):" % H, ""]
        L += [f"- {k}: {E(v)}" for k, v in m.saldi_fine.items()]
        L += ["", "Uso dei fondi (uscite di cassa per area, IVA inclusa):", "",
              "| Periodo | COGS | Attivazione | Vendita | Sviluppo | G&A | Compliance | IVA e imposte | Rimborsi | Uscite | Incassi | Assorbimento netto |",
              "|---|" + "---:|" * 11]
        for p_, u in m.uso.items():
            L.append(f"| {p_} | " + " | ".join(E(u[k]) for k in list(CLASSI) + ["iva_imposte", "rimborsi_clienti", "uscite_totali", "incassi", "assorbimento_netto"]) + " |")
        L += ["", "Traguardi (mese e capitale assorbito fino a quel mese, senza raccolta):", ""]
        L += [f"- {nome}: {fmt_mese(t)}" + (f" · capitale assorbito {E(c)}" if c is not None else "") for nome, t, c in m.traguardi]
        av = sorted(set(m.avvisi))
        L += ["", "Avvisi: " + ("; ".join(av) if av else "nessuno"), ""]
    L += ["## 3. Capitale disponibile (modalità B): fin dove si arriva", "",
          "| Scenario | Capitale alla raccolta | Primo mese sotto riserva | Primo mese sotto zero | Studi serviti allora | MRR allora | Capitale aggiuntivo per mantenere la riserva | Ultimo traguardo prima di zero |",
          "|---|---:|---|---|---:|---:|---:|---|"]
    for (n, a), b in capB.items():
        m = modelli[n]
        t0 = b["primo_mese_negativo"]
        st = m.N[t0] if t0 else m.N[m.H]
        mrr = m.m4.righe[(t0 or m.H) - 1]["mrr"]
        lim = t0 or m.H + 1
        ult = [nome for nome, t, _ in sorted((x for x in m.traguardi if x[1]), key=lambda x: x[1]) if t < lim and "minimo" not in nome]
        L.append(f"| {n} | {E(a)} | {fmt_mese(b['primo_mese_sotto_riserva'])} | {fmt_mese(b['primo_mese_negativo'])} | {E(st)} | {E(mrr)} | {E(b['aggiuntivo'])} | {ult[-1] if ult else '—'} |")
    L += ["", "Dopo il primo mese sotto zero le proiezioni sono **non finanziate**: mostrano cosa servirebbe, non cosa accade.", ""]
    L += ["## 4. Configurazioni tecniche sul percorso base", "",
          "| Configurazione | Capitale K | COGS A5 | EBITDA A5 | Cassa fine | Non realizzabile |", "|---|---:|---:|---:|---:|---|"]
    for n, m in conf.items():
        s = sintesi(m)
        L.append(f"| {n}: {raw['configurazioni'][n].get('nota', '')} | {E(s['capitale_K'])} | {E(s['costi_cogs_A5'])} | {E(s['ebitda_A5'])} | {E(s['cassa_fine'])} | {s['non_realizzabile'] or '—'} |")
    base = sintesi(modelli["base"]) if "base" in modelli else None
    L += ["", "## 5. Sensibilità (una variabile alla volta sul caso base), ordinate per effetto sul capitale", "",
          "| Gruppo | Variazione | Capitale K | Δ K vs base | Pareggio EBITDA | Pareggio cassa | EBITDA A5 | Non realizzabile |",
          "|---|---|---:|---:|---|---|---:|---|"]
    for s, m in sorted(sens, key=lambda x: -abs(sintesi(x[1])["capitale_K"] - (base["capitale_K"] if base else 0))):
        x = sintesi(m)
        L.append(f"| {s['gruppo']} | {s['nome']} | {E(x['capitale_K'])} | {E(x['capitale_K'] - base['capitale_K']) if base else '—'} | "
                 f"{fmt_mese(x['pareggio_ebitda'])} | {fmt_mese(x['pareggio_cassa'])} | {E(x['ebitda_A5'])} | {x['non_realizzabile'] or '—'} |")
    L += ["", "## 6. Caso con dati incompleti (dizionario del passo 5, nessun valore PROP)", "",
          "Input DS mancanti, per area che resta incompleta:", ""] + [
          f"- {area}: " + ", ".join(sorted(k for k in inc.P.mancanti if aree_ds(k) == area)) for area in sorted({aree_ds(k) for k in inc.P.mancanti})] + ["",
          "Nessun risultato numerico è esportato per questo caso: ogni DS sostituito con zero sottostimerebbe il fabbisogno."
          + (f" (Calcolo interrotto: {inc_err}.)" if inc_err else ""), ""]
    L += ["## 7. Input proposti (PROP) usati dagli scenari", ""]
    L += [f"- `{k}` = {v['v']} — {v.get('nota', '')}" for k, v in raw["proposta"].items()]
    L += ["", f"Riconciliazioni superate: {sum(len(m.controlli) for m in list(modelli.values()) + list(conf.values()) + [x for _, x in sens])} "
          f"su {len(modelli) + len(conf) + len(sens)} esecuzioni.", ""]
    return "\n".join(L)


if __name__ == "__main__":
    main(sys.argv[1:])
