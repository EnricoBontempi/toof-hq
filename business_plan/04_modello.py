#!/usr/bin/env python3
"""Passo 4 — Motore mensile di clienti, vendite, ricavi e incassi.

Input:  04_input.toml (ipotesi e decisioni, con natura) · 03_costi_dati.csv (solo prezzi unitari dei
        servizi rifatturati, volumi d'uso per dimensione e aliquota IVA: nessun costo è ricopiato qui).
Output: 04_output/<scenario>_mensile.csv, <scenario>_referral.csv, <scenario>_coorti.csv, riepilogo.md

Uso:    python3 business_plan/04_modello.py              # dizionario + tutti gli scenari
        python3 business_plan/04_modello.py base prudente

Il modello segue ogni studio (simulazione per studio), con conteggi interi ottenuti dai tassi con un
arrotondamento a resto cumulato: i totali seguono il valore atteso entro ±1 studio per motivo e
dimensione. La scelta di *quale* studio esce o presenta è riproducibile (SEME) e non cambia i conteggi.
Non calcola costi, cassa complessiva, CAC, LTV o fabbisogno: sono del passo 5.
"""
import copy, csv, math, os, random, sys, tomllib

HERE = os.path.dirname(os.path.abspath(__file__))
F_INPUT = os.path.join(HERE, "04_input.toml")
F_COSTI = os.path.join(HERE, "03_costi_dati.csv")
D_OUT = os.path.join(HERE, "04_output")
EPS = 1e-9
SIZES = (1, 2, 3)


class NonSupportato(Exception):
    """Combinazione di input esplicitamente non supportata: mai ignorata o sostituita."""


class InputErrato(Exception):
    """Input incoerente (controlli bloccanti di 02 §4)."""


# =========================================================================== input
def _merge(dst, src):
    for k, leaf in src.items():
        dst[k] = copy.deepcopy(leaf)


def carica_input(scenario=None, path=F_INPUT, sovrascrivi=None):
    """Restituisce {id: {v, n, nota}}. scenario=None → solo dizionario (02)."""
    with open(path, "rb") as f:
        raw = tomllib.load(f)
    p = {}
    _merge(p, raw["dizionario"])
    if scenario is not None:
        _merge(p, raw["illustrativo"])
        if scenario not in raw["scenari"]:
            raise InputErrato(f"scenario sconosciuto: {scenario}")
        _merge(p, raw["scenari"][scenario])
    for k, v in (sovrascrivi or {}).items():
        p[k] = v if isinstance(v, dict) and "n" in v else {"v": v, "n": "TEST"}
    return p


def scenari_disponibili(path=F_INPUT):
    with open(path, "rb") as f:
        return list(tomllib.load(f)["scenari"].keys())


# Gruppi di output bloccati da un input DS. "tutti" = nessuna serie esportata.
IMPATTO_DS = {
    "ricavi": {"PIL_PREZZO", "SRV_WA_PREZZO", "SRV_FEA_PREZZO", "SRV_CONSERV_PREZZO", "SRV_MIG_PREZZO", "CON_MIX.maggiorazione"},
    "cassa": {"INC_INSOLUTI", "INC_PERDITA_MESI", "CON_RESIDUO_INSOLUTI"},
}


class Parametri:
    """Accesso agli input. Un input DS letto dal calcolo viene registrato e reso con un segnaposto
    neutro (mai usato come risultato): i gruppi di output che ne dipendono non vengono esportati."""

    def __init__(self, raw):
        self.raw = raw
        self.mancanti = set()
        self.usati = set()

    def __call__(self, k, segnaposto=0):
        self.usati.add(k)
        leaf = self.raw.get(k)
        if leaf is None:
            raise InputErrato(f"input non definito: {k}")
        if leaf.get("n") == "DS" or leaf.get("v") == "DS" or "v" not in leaf:
            self.mancanti.add(k)
            return segnaposto
        return leaf["v"]

    def natura(self, k):
        return self.raw.get(k, {}).get("n", "?")

    def gruppi_bloccati(self):
        g = set()
        for k in self.mancanti:
            hit = [grp for grp, keys in IMPATTO_DS.items() if k in keys]
            g |= set(hit) if hit else {"tutti"}
        if "tutti" in g:
            return {"tutti"}
        if "ricavi" in g:
            g.add("cassa")
        return g


# =========================================================================== CSV costi (solo lettura)
class Costi:
    def __init__(self, path=F_COSTI):
        self.rows = list(csv.DictReader(open(path, encoding="utf-8"), delimiter=";"))

    def _r(self, i, **f):
        out = [r for r in self.rows if r["id"] == i and all(r[k] == v for k, v in f.items())]
        if not out:
            raise KeyError((i, f))
        return out

    def val(self, i, **f):
        return float(self._r(i, **f)[0]["base"])

    def curva(self, i):
        return sorted((int(r["punto"]), float(r["base"])) for r in self._r(i))

    def volumi(self, c):
        """Volumi d'uso mensili per studio da c poltrone (TEC_AI_VOL, natura P)."""
        out = {}
        for r in self._r("TEC_AI_VOL", opzione=f"{c} poltrone"):
            out[r["voce"].split(": ", 1)[1]] = float(r["base"])
        return {"visite": out["visite/mese"], "visite_registrate": out["visite registrate/mese"],
                "audio_min": out["audio/mese"], "turni_ai": out["turni agente/mese"]}

    def wa_msg_visita(self):
        b = self._r("SRV_WA_VOLUMI")[0]["base"]  # "1,2 / 0,15 / 0,8"
        return sum(float(x.strip().replace(",", ".")) for x in b.split("/"))


def interp_totali(pts, n):
    """Curva a scaglioni €/studio: interpola i totali (03 §3.1); sotto il primo punto vale il primo per studio."""
    if n <= pts[0][0]:
        return pts[0][1]
    tot = [(p, p * c) for p, c in pts]
    for (a, ya), (b, yb) in zip(tot, tot[1:]):
        if n <= b:
            return (ya + (yb - ya) * (n - a) / (b - a)) / n
    (a, ya), (b, yb) = tot[-2], tot[-1]
    return (yb + (yb - ya) * (n - b) / (b - a)) / n


# =========================================================================== utilità di conteggio
class Resto:
    """Arrotondamento a resto cumulato: Σ interi = ⌊Σ attesi⌋, scarto sempre in [0, 1)."""

    def __init__(self):
        self.c = 0.0
        self.atteso = 0.0
        self.dato = 0

    def prendi(self, atteso):
        self.atteso += atteso
        self.c += atteso
        n = int(math.floor(self.c + EPS))
        self.c -= n
        self.dato += n
        return n


class Ripartitore:
    """Assegna unità intere a categorie con quote: la quota cumulata resta entro una unità dal target."""

    def __init__(self, quote):
        self.q = dict(quote)
        self.n = 0
        self.a = {k: 0 for k in quote}

    def assegna(self):
        self.n += 1
        k = max(self.q, key=lambda k: (self.q[k] * self.n - self.a[k], self.q[k]))
        self.a[k] += 1
        return k


def rampa(spec, t):
    if spec is None or t < spec["inizio"]:
        return 0.0
    return min(spec["iniziale"] * (1 + spec["crescita"]) ** (t - spec["inizio"]), spec["tetto"])


def a_gradini(spec, t):
    """[[dal_mese, valore], ...] → valore in vigore al mese t; "illimitata" → None."""
    if spec == "illimitata":
        return None
    v = 0
    for m, x in spec:
        if t >= m:
            v = x
    return v


MOTIVI = ("recesso_prova", "cessazione", "mancato_rinnovo", "disdetta_mensile", "pilota_non_convertito")


# =========================================================================== oggetti
class Studio:
    def __init__(self, sid, dim, canale, firma, pilota=False, reale=False, presentatore=None, contratto=None):
        self.id, self.dim, self.canale, self.firma = sid, dim, canale, firma
        self.pilota, self.reale, self.presentatore, self.contratto = pilota, reale, presentatore, contratto
        self.era_pilota = pilota
        self.stato = "attesa"
        self.attivabile_da = None
        self.attivazione = self.uscita = self.motivo = None
        self.pilota_fine = None
        self.prova_fine = 0
        self.recede = False
        self.term_start = self.term_end = None
        self.periodo = None          # (inizio, fine) del periodo di fatturazione corrente
        self.prezzo_molt = 1.0
        self.lancio = (0.0, 0, 0)    # pct, da, a
        self.premio_pres = (0.0, 0, 0)
        self.L = 0.0                 # fatturato netto − note di credito − ricavi rilevati (canoni)
        self.fatt_fino = 0           # ultimo mese coperto da fatture di canone
        self.fatture = []
        self.banca = []              # [lotto, unità] premi referral non ancora programmati
        self.sched = {}              # mese → [[lotto, quota]] premi programmati
        self.premi_mesi = []         # mesi di maturazione dei premi concessi (tetto)
        self.primo_pagante = None
        self.uscita_forzata = None
        self.lotto = None
        self.noto = False


class Fattura:
    __slots__ = ("netto", "iva", "lordo", "aperto", "scaduto", "incassato", "rimborsato", "perso",
                 "nc_lordo", "mese_incasso", "mese_perdita", "q_ins", "tipo", "sid", "n")

    def __init__(self, netto, iva_al, mese_incasso, q_ins, tipo):
        self.netto, self.tipo = netto, tipo
        self.iva = netto * iva_al
        self.lordo = self.aperto = netto + self.iva
        self.scaduto = self.incassato = self.rimborsato = self.perso = self.nc_lordo = 0.0
        self.mese_incasso, self.mese_perdita, self.q_ins = mese_incasso, None, q_ins
        self.sid = None
        self.n = 1                   # documenti raggruppati (fattura aggregata degli accessori: uno per studio)


class Lotto:
    """Un premio referral (un presentato che diventa cliente)."""
    __slots__ = ("id", "presentato", "presentatore", "firma", "maturazione", "stato", "unita",
                 "usate", "usate_eur", "decadute", "decadute_eur", "rimborsate", "rimborsate_eur", "residue")

    def __init__(self, lid, presentato, presentatore, firma):
        self.id, self.presentato, self.presentatore, self.firma = lid, presentato, presentatore, firma
        self.maturazione, self.stato, self.unita = None, "in_attesa", 0.0
        self.usate = self.usate_eur = self.decadute = self.decadute_eur = self.rimborsate = self.rimborsate_eur = self.residue = 0.0


# =========================================================================== motore
class Modello:
    def __init__(self, raw, costi=None, nome="?"):
        self.nome = nome
        self.P = Parametri(raw)
        self.C = costi or Costi()
        self.avvisi = []
        self._leggi()

    # ------------------------------------------------------------------ lettura e controlli
    def _leggi(self):
        P = self.P
        self.H = int(P("CAL_ORIZZONTE"))
        self.cal0 = P("CAL_INIZIO")
        self.prezzo = float(P("PRZ_POLTRONA"))
        self.rapporto_polt = float(P("PRZ_POLT_FATT"))
        self.prz_rinnovo = float(P("PRZ_RINNOVO"))
        if float(P("EXP_POLT")) != 0:
            raise NonSupportato("EXP_POLT ≠ 0: variazione di poltrone al rinnovo non implementata")
        mix = P("CLI_MIX", {"1": 1 / 3, "2": 1 / 3, "3": 1 / 3})
        if set(mix) != {"1", "2", "3"}:
            raise InputErrato(f"K-03: CLI_MIX deve avere esattamente le chiavi 1/2/3 (trovate {sorted(mix)}); il dato «3+» non è «3»")
        if abs(sum(mix.values()) - 1) > 1e-6:
            raise InputErrato(f"K-03: CLI_MIX somma a {sum(mix.values()):.4f}, non a 1")
        self.mix = {int(k): float(v) for k, v in mix.items()}
        # contratti
        cm = P("CON_MIX", [])
        if abs(sum(c["quota"] for c in cm) - 1) > 1e-6:
            raise InputErrato("CON_MIX: le quote non sommano a 1")
        self.contratti = {}
        for c in cm:
            d, f = int(c["durata"]), int(c["fatturazione"])
            if d not in (1, 12, 24, 36):
                raise NonSupportato(f"durata {d} mesi: ammesse 1 · 12 · 24 · 36")
            if f not in (1, 3, 12) or f > d or d % f:
                raise InputErrato(f"K-05: fatturazione {f} mesi incompatibile con impegno {d} (periodo ≤ impegno e suo divisore)")
            if c["scadenza"] not in ("anticipata", "posticipata"):
                raise InputErrato(f"scadenza sconosciuta: {c['scadenza']}")
            magg = c.get("maggiorazione", "DS")
            if magg == "DS":
                if c["quota"] > 0:
                    self.P.mancanti.add("CON_MIX.maggiorazione")
                magg = 0.0
            self.contratti[c["id"]] = dict(c, durata=d, fatturazione=f, maggiorazione=float(magg))
        self.rip_contr = Ripartitore({k: c["quota"] for k, c in self.contratti.items()})
        if P("CON_RINNOVO") not in ("tacito", "espresso"):
            raise NonSupportato(f"CON_RINNOVO = {P('CON_RINNOVO')}: implementati tacito ed espresso")
        self.con_residuo = P("CON_RESIDUO")
        if self.con_residuo not in ("non_fatturati", "fatturati"):
            raise NonSupportato(f"CON_RESIDUO = {self.con_residuo}")
        if P("INC_DECORRENZA") != "attivazione":
            raise NonSupportato("INC_DECORRENZA = firma: fatturazione prima dell'attivazione non implementata (04 §7)")
        self.rit_incasso = int(round(float(P("INC_GIORNI")) / 30))
        self.iva = self.C.val("IVA_ALIQUOTA") / 100
        self.iva_rec = P("IVA_INSOLUTI_RECUPERO") == "si"
        self.rimb_regola = P("RIMB_REGOLA")
        if self.rimb_regola not in ("nessuno", "pro_quota"):
            raise NonSupportato(f"RIMB_REGOLA = {self.rimb_regola}")
        lan = P("SCO_LANCIO")
        self.lancio = (float(lan["pct"]), int(lan["mesi"]), int(lan["da"]), int(lan["a"]))
        # mantenimento: letti solo se servono (un DS non usato non blocca)
        noti = P("STUDI_NOTI", [])
        usati = [c for k, c in self.contratti.items() if c["quota"] > 0 or any(n.get("contratto") == k for n in noti)]
        self.ha_annuali = any(c["durata"] >= 12 for c in usati)
        self.ha_mensili = any(c["durata"] == 1 for c in usati)
        self.ren = float(P("REN_TASSO")) if self.ha_annuali else 0.0
        ca = float(P("CES_ANNUA")) if self.ha_annuali else 0.0
        self.ces_m = 1 - (1 - ca) ** (1 / 12)
        self.churn = float(P("CHURN_MENS")) if self.ha_mensili else 0.0
        for nome, x in (("REN_TASSO", self.ren), ("CES_ANNUA", ca), ("CHURN_MENS", self.churn)):
            if not 0 <= x <= 1:
                raise InputErrato(f"{nome} fuori da [0, 1]")
        # prova
        rp = float(P("RIMB_PROVA"))
        self.mesi_prova = int(math.ceil(rp / 30 - EPS)) if rp > 0 else 0
        self.q_prova = float(P("RIMB_PROVA_QUOTA"))
        if self.q_prova > 0 and self.mesi_prova == 0:
            raise InputErrato("RIMB_PROVA_QUOTA > 0 senza periodo di prova (RIMB_PROVA = 0)")
        # incassi
        self.q_ins = float(P("INC_INSOLUTI"))
        self.mesi_perdita = int(P("INC_PERDITA_MESI", 6))
        self.q_ins_residuo = float(P("CON_RESIDUO_INSOLUTI")) if self.con_residuo == "fatturati" else 0.0
        # piloti
        self.noti = P("STUDI_NOTI", [])
        self.pil_n = int(P("PIL_N"))
        if self.pil_n > 0 or any(k.get("pilota") for k in self.noti):
            self.pil_inizio = int(P("PIL_INIZIO", 1))
            self.pil_durata = int(P("PIL_DURATA", 1))
            self.pil_prezzo = float(P("PIL_PREZZO"))
            self.pil_conv = float(P("PIL_CONV"))
            if not 0 <= self.pil_conv <= 1:
                raise InputErrato("K-16: PIL_CONV fuori da [0, 1]")
            if self.pil_durata < 1:
                raise InputErrato("PIL_DURATA < 1")
        # acquisizione
        self.modo = P("ACQ_MODO")
        if self.modo not in ("inserite", "imbuto"):
            raise InputErrato("K-06: ACQ_MODO deve essere inserite oppure imbuto")
        sett = float(P("ONB_GO_LIVE", 0))
        self.golive = int(math.ceil(sett * 7 / 30.4 - EPS)) if sett > 0 else 0
        self.cap_onb = P("ONB_CAPACITA", "illimitata")
        if self.cap_onb == "illimitata":
            self.avvisi.append("ONB_CAPACITA = illimitata (scelta esplicita): nessuna coda di attivazione")
        if self.modo == "inserite":
            self.significato = P("ACQ_SIGNIFICATO")
            if self.significato not in ("contratti_firmati", "attivazioni_desiderate"):
                raise InputErrato("ACQ_SIGNIFICATO: contratti_firmati · attivazioni_desiderate")
            self.rampa = P("ACQ_RAMPA", None)
            can = P("ACQ_CANALI")
            if abs(sum(can.values()) - 1) > 1e-6 or "referral" in can:
                raise InputErrato("K-06: ACQ_CANALI deve sommare a 1 e non contenere referral (è REF_QUOTA)")
            self.rip_canali = Ripartitore(can)
            if self.rampa and self.significato == "attivazioni_desiderate" and self.rampa["inizio"] - self.golive < 1:
                raise InputErrato("attivazioni desiderate prima del mese 1 + ritardo di go-live")
        else:
            self.imbuto = P("CAN_IMBUTO", [])
            self.cap_demo = P("CAN_CAPACITA_DEMO", "illimitata")
            if self.cap_demo == "illimitata":
                self.avvisi.append("CAN_CAPACITA_DEMO = illimitata (scelta esplicita)")
            if len({c["canale"] for c in self.imbuto}) != len(self.imbuto):
                raise InputErrato("K-06: canale ripetuto nell'imbuto")
        # referral
        self.ref_on = bool(P("REF_ATTIVO"))
        if self.ref_on:
            s = P("REF_SCONTO")
            self.ref_pct, self.ref_mesi = float(s["pct"]), int(s["mesi"])
            self.ref_unita = self.ref_pct * self.ref_mesi
            self.ref_app = P("REF_APPLICAZIONE")
            self.ref_sov = P("REF_SOVRAPPOSIZIONE")
            if self.ref_app not in ("credito_rinnovo", "fatture_successive", "rimborso", "proroga"):
                raise NonSupportato(f"REF_APPLICAZIONE = {self.ref_app}")
            if self.ref_sov not in ("banca", "finestre"):
                raise NonSupportato(f"REF_SOVRAPPOSIZIONE = {self.ref_sov}")
            if self.ref_app == "proroga" and self.ref_sov == "finestre":
                raise NonSupportato("proroga + finestre: la proroga aggiunge mesi interi, non finestre parziali")
            if self.ref_app == "proroga" and abs(self.ref_unita - round(self.ref_unita)) > 1e-6:
                raise NonSupportato("proroga con premio non intero in mesi")
            t = P("REF_TETTO")
            if t != "illimitato" and not isinstance(t, int):
                raise NonSupportato(f"REF_TETTO = {t}: ammessi un numero di premi per 12 mesi o illimitato (tetto in € non implementato)")
            self.ref_tetto = None if t == "illimitato" else t
            self.ref_dec = P("REF_DECORRENZA")
            if self.ref_dec not in ("firma", "attivazione", "fine_prova", "permanenza"):
                raise NonSupportato(f"REF_DECORRENZA = {self.ref_dec}")
            self.ref_perm = int(P("REF_PERMANENZA_MESI", 0)) if self.ref_dec == "permanenza" else 0
            self.ref_decad = P("REF_DECADENZA")
            if self.ref_decad not in ("perso", "rimborsato"):
                raise NonSupportato(f"REF_DECADENZA = {self.ref_decad}")
            pp = P("REF_PREMIO_PRESENTATO")
            self.ref_pp = (float(pp["pct"]), int(pp["mesi"]))
            if self.modo == "inserite":
                self.ref_quota = float(P("REF_QUOTA"))
        elif self.modo == "imbuto" and any(c["canale"] == "referral" for c in self.imbuto):
            raise InputErrato("canale referral nell'imbuto con REF_ATTIVO = no")
        # servizi accessori
        self.srv = {}
        for s in ("WA", "FEA", "CONSERV"):
            m = P(f"SRV_{s}")
            if m not in ("incluso", "addon", "consumo", "diretto", "non_attivo"):
                raise NonSupportato(f"SRV_{s} = {m}")
            self.srv[s] = m
            if m == "addon":
                self.srv[s + "_prezzo"] = float(P(f"SRV_{s}_PREZZO"))
        self.srv["MIG"] = P("SRV_MIG")
        if self.srv["MIG"] not in ("incluso", "pagamento"):
            raise NonSupportato(f"SRV_MIG = {self.srv['MIG']}")
        if self.srv["MIG"] == "pagamento":
            self.srv["MIG_prezzo"] = float(P("SRV_MIG_PREZZO"))
        self.markup = self.C.val("SRV_MARKUP") / 100
        self.vol_molt = float(P("TEC_AI_VOL_MOLT"))
        self.seme = int(P("SEME"))
        # dal CSV: volumi per dimensione e prezzi unitari dei servizi
        self.vol = {c: self.C.volumi(c) for c in SIZES}
        self.doc_visita = self.C.val("TEC_CONN_DOC_VISITA")
        self.wa_visita = self.C.wa_msg_visita()
        self.fea_visita = self.C.val("SRV_FEA_VOLUME")
        self.wa_costo = {c: self.C.val("SRV_WA_COSTO", opzione=f"{c} poltrone") for c in SIZES}
        # FEA: stessa tariffa per costo (passo 5) e rifatturazione. La tariffa wholesale vale solo dal mese
        # scelto in SRV_FEA_WHOLESALE_DAL (prerequisiti E-31 e contratto verificati al passo 5), mai per soglia di N.
        self.fea_prezzi = {"openapi": self.C.val("SRV_FEA_COSTO", opzione="Openapi"),
                           "wholesale": self.C.val("SRV_FEA_COSTO", opzione="wholesale (Namirial/Aruba)")}
        fw = P("SRV_FEA_WHOLESALE_DAL", "mai")
        if fw != "mai" and not isinstance(fw, int):
            raise InputErrato("SRV_FEA_WHOLESALE_DAL: mese del piano (intero) oppure \"mai\"")
        self.fea_wholesale_dal = None if fw == "mai" else fw
        if self.fea_wholesale_dal is not None:
            self.avvisi.append(f"FEA wholesale dal mese {fw}: prerequisiti tecnici e commerciali verificati al passo 5")
        self.conserv_curva = self.C.curva("SRV_CONSERV_COSTO")

    def fea_fornitore(self, t):
        return "wholesale" if self.fea_wholesale_dal is not None and t >= self.fea_wholesale_dal else "openapi"

    def fea_unit(self, t):
        """€/firma del fornitore FEA in uso nel mese t (unica fonte per costo e rifatturazione)."""
        return self.fea_prezzi[self.fea_fornitore(t)]

    # ------------------------------------------------------------------ calendario
    def data(self, t):
        y, m = map(int, self.cal0.split("-"))
        m0 = (y * 12 + m - 1) + t - 1
        return f"{m0 // 12}-{m0 % 12 + 1:02d}"

    # ------------------------------------------------------------------ canone del mese
    def canone(self, s, m):
        """Componenti del canone dello studio s nel mese m (€, IVA esclusa)."""
        c = self.contratti[s.contratto] if s.contratto else {"maggiorazione": 0.0}
        listino = self.prezzo * s.dim * self.rapporto_polt * (1 + c["maggiorazione"]) * s.prezzo_molt
        r = {"listino": listino, "pilota": 0.0, "lancio": 0.0, "presentato": 0.0, "referral": 0.0}
        x = listino
        if s.pilota:
            r["pilota"] = x * (1 - self.pil_prezzo)
            x -= r["pilota"]
        else:
            for k, (pct, da, a) in (("lancio", s.lancio), ("presentato", s.premio_pres)):
                if pct and da <= m <= a:
                    r[k] = x * pct
                    x -= r[k]
            q = sum(u for _, u in s.sched.get(m, ()))
            if q > 1 + 1e-9:
                raise AssertionError(f"K-08: sconto referral {q:.3f} > 100% (studio {s.id}, mese {m})")
            r["referral"] = x * min(q, 1.0)
            x -= r["referral"]
        r["netto"] = x
        r["prima_referral"] = x + r["referral"]
        return r

    # ------------------------------------------------------------------ fatture
    def fattura(self, netto, t, tipo, q_ins=None, studio=None, n=1):
        f = Fattura(netto, self.iva, t + self.rit_incasso, self.q_ins if q_ins is None else q_ins, tipo)
        f.n = n
        self.inc_da.setdefault(f.mese_incasso, []).append(f)
        self.tutte.append(f)
        self.o["fatture_n"] += n
        self.o["fatturato_netto"] += netto
        self.o["iva_fatture"] += f.iva
        if studio is not None:
            studio.fatture.append(f)
            f.sid = studio.id
            c = self._cella(studio, t)
            if c is not None:
                c["fatturato"] += netto
                c["fatture_n"] += 1
        return f

    CAMPI_COORTE = ("studi", "canone_netto", "premio_sconto", "premio_nc", "rettifiche", "fatturato", "incassi", "rimborsi",
                    "fatture_n", "incassi_n", "perdite", "note_credito")

    def _cella(self, s, t):
        """Cella di coorte (mese di attivazione × dimensione × canale × contratto × pilota) all'età t − attivazione + 1.
        Raccoglie i flussi dello studio s: base per sopravvivenza, LTV e payback del passo 5."""
        if self.coorti is None or s.attivazione is None:
            return None
        key = (s.attivazione, s.dim, s.canale, "pilota" if s.era_pilota else s.contratto, int(s.era_pilota), t - s.attivazione + 1)
        c = self.coorti.get(key)
        if c is None:
            c = self.coorti[key] = dict.fromkeys(self.CAMPI_COORTE, 0.0)
        return c

    def nota_credito(self, f, lordo, t):
        """Nota di credito sulla fattura f: riduce prima l'aperto, poi lo scaduto, poi rimborsa l'incassato."""
        netto = lordo / (1 + self.iva)
        self.o["note_credito_netto"] += netto
        self.o["iva_note_credito"] += lordo - netto
        f.nc_lordo += lordo
        if f.sid is not None:
            c = self._cella(self.studi[f.sid], t)
            if c is not None:
                c["note_credito"] += netto
        x = lordo
        for campo in ("aperto", "scaduto"):
            d = min(x, getattr(f, campo))
            setattr(f, campo, getattr(f, campo) - d)
            x -= d
        if x > EPS:
            d = min(x, f.incassato - f.rimborsato)
            f.rimborsato += d
            self.o["rimborsi"] += d
            if f.sid is not None:
                c = self._cella(self.studi[f.sid], t)
                if c is not None:
                    c["rimborsi"] += d
            x -= d
        if x > 1e-6:  # su crediti già persi: rettifica della perdita
            f.perso -= x
            self.o["perdite_crediti"] -= x
            if f.sid is not None:
                c = self._cella(self.studi[f.sid], t)
                if c is not None:
                    c["perdite"] -= x

    def nota_credito_libera(self, netto, t, studio=None):
        """Nota di credito non collegata a una fattura aperta (premio referral pagato in denaro):
        riduce i ricavi del mese e genera un rimborso immediato, IVA compresa."""
        lordo = netto * (1 + self.iva)
        self.o["note_credito_netto"] += netto
        self.o["iva_note_credito"] += lordo - netto
        self.o["rimborsi"] += lordo
        self.nc_lib += lordo
        c = self._cella(studio, t) if studio is not None else None
        if c is not None:
            c["premio_nc"] += netto
            c["rimborsi"] += lordo

    # ------------------------------------------------------------------ referral
    def _programma(self, s, inizio, fine):
        """Trasforma la banca del presentatore in sconti mensili (banca o finestre)."""
        if not s.banca:
            return
        if self.ref_sov == "banca":
            m = inizio
            while s.banca and m <= fine:
                spazio = 1 - sum(u for _, u in s.sched.get(m, ()))
                if spazio > EPS:
                    lotto, u = s.banca[0]
                    d = min(u, spazio)
                    s.sched.setdefault(m, []).append([lotto, d])
                    s.banca[0][1] -= d
                    if s.banca[0][1] <= EPS:
                        s.banca.pop(0)
                    continue
                m += 1
        else:
            for lotto, u in s.banca:
                riporto, m = 0.0, inizio
                for _ in range(self.ref_mesi):
                    voglio = self.ref_pct * u / self.ref_unita + riporto
                    spazio = 1 - sum(x for _, x in s.sched.get(m, ()))
                    d = min(voglio, max(spazio, 0))
                    if d > EPS:
                        s.sched.setdefault(m, []).append([lotto, d])
                    riporto = voglio - d
                    m += 1
                while riporto > EPS:
                    spazio = 1 - sum(x for _, x in s.sched.get(m, ()))
                    d = min(riporto, max(spazio, 0))
                    if d > EPS:
                        s.sched.setdefault(m, []).append([lotto, d])
                    riporto -= d
                    m += 1
            s.banca = []

    def _matura(self, t):
        for lotto in self.ref_scad.pop(t, []):
            r, p = self.studi[lotto.presentato], self.studi[lotto.presentatore]
            if r.uscita is not None and r.uscita <= t:
                lotto.stato = "annullato_uscita_presentato"
                self.o["ref_annullati_n"] += 1
                continue
            if p.stato != "attivo" or p.pilota:
                lotto.stato = "annullato_presentatore_non_idoneo"
                self.o["ref_annullati_n"] += 1
                continue
            if self.ref_tetto is not None and sum(1 for m in p.premi_mesi if m > t - 12) >= self.ref_tetto:
                lotto.stato = "escluso_tetto"
                self.o["ref_esclusi_tetto_n"] += 1
                continue
            lotto.stato, lotto.maturazione, lotto.unita = "maturato", t, self.ref_unita
            p.premi_mesi.append(t)
            self.o["ref_maturati_n"] += 1
            self.o["ref_maturati_mesi"] += lotto.unita
            if self.ref_app == "rimborso":
                eur = lotto.unita * self.canone(p, t)["prima_referral"]
                lotto.usate, lotto.usate_eur = lotto.unita, eur
                self.o["ref_utilizzati_mesi"] += lotto.unita
                self.o["ref_utilizzati_eur"] += eur
                self.o["nc_referral"] -= eur
                self.nota_credito_libera(eur, t, studio=p)
            elif self.ref_app == "proroga":
                k = int(round(lotto.unita))
                for m in range(p.term_end + 1, p.term_end + k + 1):
                    p.sched.setdefault(m, []).append([lotto, 1.0])
                p.term_end += k
            else:
                p.banca.append([lotto, lotto.unita])

    def _scegli_presentatore(self, t):
        idonei = [s for s in self.attivi if not s.pilota and s.attivazione < t]
        return self.rng.choice(idonei) if idonei else None

    # ------------------------------------------------------------------ uscite
    def _esci(self, s, t, motivo):
        assert s.uscita is None, f"studio {s.id} uscito due volte"
        assert motivo in MOTIVI
        s.uscita, s.motivo, s.stato = t, motivo, "cessato"
        self.attivi.remove(s)
        self.o[f"uscite_{motivo}"] += 1
        cella = self._cella(s, t)
        if motivo == "recesso_prova":
            cn = sum(f.netto for f in s.fatture)
            self.o["storni_prova"] += s.L - cn
            if cella is not None:
                cella["rettifiche"] += s.L - cn
            for f in s.fatture:
                self.nota_credito(f, f.lordo - f.nc_lordo, t)
            s.L = 0.0
        else:
            if s.L > EPS:
                if self.rimb_regola == "pro_quota" and not s.pilota:
                    x = s.L * (1 + self.iva)
                    for f in reversed(s.fatture):
                        d = min(x, f.lordo - f.nc_lordo)
                        if d > EPS:
                            self.nota_credito(f, d, t)
                            x -= d
                        if x <= EPS:
                            break
                else:
                    self.o["ricavi_residui_cessazione"] += s.L
                    if cella is not None:
                        cella["rettifiche"] += s.L
                s.L = 0.0
            elif s.L < -EPS:  # mesi serviti e non ancora fatturati (scadenza posticipata)
                self.fattura(-s.L, t, "canone", studio=s)
                s.L = 0.0
            if (motivo == "cessazione" and self.con_residuo == "fatturati" and s.term_end
                    and s.fatt_fino < s.term_end):
                mesi = range(max(s.fatt_fino + 1, t), s.term_end + 1)
                imp = sum(self.canone(s, m)["prima_referral"] for m in mesi)
                if imp > EPS:
                    self.fattura(imp, t, "residuo", q_ins=self.q_ins_residuo, studio=s)
                    self.o["canoni_residui"] += imp
                    if cella is not None:
                        cella["rettifiche"] += imp
        # premi referral non goduti
        if self.ref_on and (s.banca or any(m >= t for m in s.sched)):
            fee = self.canone(s, t)["prima_referral"] if s.contratto else 0.0
            for lotto, u in s.banca:
                self._decadi(lotto, u, fee, t)
            for m in [m for m in s.sched if m >= t]:
                for lotto, u in s.sched.pop(m):
                    self._decadi(lotto, u, fee, t)
            s.banca = []

    def _decadi(self, lotto, u, fee, t):
        eur = u * fee
        if self.ref_decad == "rimborsato":
            lotto.rimborsate += u
            lotto.rimborsate_eur += eur
            self.o["ref_rimborsati_eur"] += eur
            self.o["rimborso_decadenza_referral"] -= eur
            self.nota_credito_libera(eur, t, studio=self.studi[lotto.presentatore])
        else:
            lotto.decadute += u
            lotto.decadute_eur += eur
            self.o["ref_decaduti_mesi"] += u
            self.o["ref_decaduti_eur"] += eur

    # ------------------------------------------------------------------ eventi di inizio mese
    def _uscite(self, t):
        rng = self.rng
        for s in [s for s in self.attivi if s.uscita_forzata and s.uscita_forzata[0] == t]:
            self._esci(s, t, s.uscita_forzata[1])
        # fine pilota
        fine = [s for s in self.attivi if s.pilota and s.pilota_fine == t - 1]
        n = self.acc["pilota"].prendi(self.pil_conv * len(fine)) if fine else 0
        conv = set(rng.sample(fine, n))
        for s in fine:
            if s in conv:
                s.pilota = False
                s.contratto = s.contratto or self.rip_contr.assegna()
                self._nuovo_termine(s, t, primo=True)
                self.o["conversioni_pilota"] += 1
            else:
                self._esci(s, t, "pilota_non_convertito")
        # recesso nella prova
        for s in [s for s in self.attivi if s.recede and s.prova_fine == t - 1]:
            self._esci(s, t, "recesso_prova")
        # cessazioni durante l'impegno (≥ 12 mesi), per dimensione
        for c in SIZES:
            cand = [s for s in self.attivi if s.dim == c and not s.pilota and not s.recede
                    and self.contratti[s.contratto]["durata"] >= 12 and t > s.term_start and t > s.prova_fine]
            n = self.acc[("ces", c)].prendi(self.ces_m * len(cand))
            for s in rng.sample(cand, n):
                self._esci(s, t, "cessazione")
        # scadenze: rinnovo sui sopravvissuti (≥ 12 mesi) o disdetta mensile (1 mese)
        for c in SIZES:
            scad = [s for s in self.attivi if s.dim == c and not s.pilota and s.term_end == t - 1]
            ann = [s for s in scad if self.contratti[s.contratto]["durata"] >= 12]
            men = [s for s in scad if self.contratti[s.contratto]["durata"] == 1]
            self.o["scadenze"] += len(ann)
            fuori = set(rng.sample(ann, self.acc[("ren", c)].prendi((1 - self.ren) * len(ann))))
            fuori |= set(rng.sample(men, self.acc[("churn", c)].prendi(self.churn * len(men))))
            for s in scad:
                if s in fuori:
                    self._esci(s, t, "mancato_rinnovo" if s in ann else "disdetta_mensile")
                else:
                    if s in ann:
                        self.o["rinnovi"] += 1
                    s.prezzo_molt *= 1 + self.prz_rinnovo
                    self._nuovo_termine(s, t, primo=False)

    def _nuovo_termine(self, s, t, primo):
        d = self.contratti[s.contratto]["durata"]
        s.term_start, s.term_end = t, t + d - 1
        if primo:
            pct, mesi, da, a = self.lancio
            if pct and da <= t <= a:
                s.lancio = (pct, t, t + mesi - 1)
            if s.canale == "referral" and self.ref_on and self.ref_pp[0]:
                s.premio_pres = (self.ref_pp[0], t, t + self.ref_pp[1] - 1)

    # ------------------------------------------------------------------ firme e attivazioni
    def _nuovo_studio(self, t, canale, pilota=False, dim=None, contratto=None, reale=False, presentatore=None):
        sid = len(self.studi)
        s = Studio(sid, dim or self.rip_dim.assegna(), canale, t, pilota=pilota, reale=reale,
                   presentatore=presentatore, contratto=contratto)
        if not pilota and s.contratto is None:
            s.contratto = self.rip_contr.assegna()
        s.attivabile_da = t if pilota else t + self.golive
        self.studi.append(s)
        self.coda.append(s)
        if canale == "referral" and self.ref_on:
            lotto = Lotto(len(self.lotti), sid, presentatore, t)
            if presentatore is None:
                lotto.stato = "senza_presentatore_idoneo"
                self.o["ref_annullati_n"] += 1
            elif self.ref_dec == "firma":
                self.ref_scad.setdefault(t, []).append(lotto)
            self.lotti.append(lotto)
            s.lotto = lotto
            self.o["ref_firmati"] += 1
        if pilota:
            self.o["accordi_pilota"] += 1
        else:
            self.o["contratti_firmati"] += 1
            self.o[f"firmati_{canale}"] += 1
        return s

    def _firme(self, t):
        if self.pil_n and t == self.pil_inizio:
            for _ in range(self.pil_n):
                self._nuovo_studio(t, "pilota", pilota=True)
        for k in self.noti:
            if k["firma"] == t:
                pres = self.noti_id.get(k.get("presentatore"))
                s = self._nuovo_studio(t, k.get("canale", "diretto"), pilota=k.get("pilota", False),
                                       dim=k["dimensione"], contratto=k.get("contratto"), reale=k.get("reale", False),
                                       presentatore=pres)
                self.noti_id[k["id"]] = s.id
                s.noto = True
                if "uscita" in k:
                    s.uscita_forzata = (k["uscita"]["mese"], k["uscita"]["motivo"])
                if "recede" in k:
                    s.recede_forzato = k["recede"]
        if self.modo == "inserite":
            if self.significato == "contratti_firmati":
                atteso = rampa(self.rampa, t)
            else:
                atteso = rampa(self.rampa, t + self.golive) if t + self.golive <= self.H else 0.0
                self.o_des[t + self.golive] = atteso
            n = self.acc["firme"].prendi(atteso)
            n_ref = self.acc["ref"].prendi(self.ref_quota * n) if self.ref_on else 0
            n_ref = min(n_ref, n)
            if n_ref and not any(not s.pilota and s.attivazione < t for s in self.attivi):
                self.o["referral_non_assegnati"] += n_ref
                self.avvisi.append(f"mese {t}: {n_ref} referral senza presentatori idonei, registrati come canale diretto")
                n_ref = 0
            for _ in range(n_ref):
                self._nuovo_studio(t, "referral", presentatore=self._scegli_presentatore(t).id)
            for _ in range(n - n_ref):
                self._nuovo_studio(t, self.rip_canali.assegna())
        else:
            self._imbuto(t)

    def _imbuto(self, t):
        richieste = {}
        idonei = sum(1 for s in self.attivi if not s.pilota and s.attivazione < t)
        for c in self.imbuto:
            k = c["canale"]
            lead = idonei * c["contatti_per_studio_anno"] / 12 if k == "referral" else rampa(c["contatti"], t)
            self.lead[k][t] = lead
            self.o["contatti"] += lead
            src = t - c["ritardo_demo"]
            richieste[k] = self.lead[k].get(src, 0.0) * c["conv_demo"]
        for k, x in richieste.items():
            self.coda_demo[k] += x
            self.o["demo_richieste"] += x
        tot = sum(self.coda_demo.values())
        cap = a_gradini(self.cap_demo, t)
        fatte = tot if cap is None else min(tot, cap)
        for c in self.imbuto:
            k = c["canale"]
            quota = self.coda_demo[k] / tot if tot > EPS else 0
            d = fatte * quota
            self.coda_demo[k] -= d
            self.demo[k][t] = d
        self.o["demo_svolte"] += fatte
        self.o["coda_demo"] = sum(self.coda_demo.values())
        for c in self.imbuto:
            k = c["canale"]
            n = self.acc[("imb", k)].prendi(self.demo[k].get(t - c["ritardo_chiusura"], 0.0) * c["conv_cliente"])
            for _ in range(n):
                if k == "referral":
                    p = self._scegli_presentatore(t)
                    self._nuovo_studio(t, "referral", presentatore=p.id if p else None)
                else:
                    self._nuovo_studio(t, k)

    def _attivazioni(self, t):
        cap = a_gradini(self.cap_onb, t)
        pronti = sorted([s for s in self.coda if s.attivabile_da <= t], key=lambda s: (s.attivabile_da, s.firma, s.id))
        if cap is not None:
            pronti = pronti[:cap]
        nuovi = []
        for s in pronti:
            self.coda.remove(s)
            s.attivazione = t
            self.attivi.append(s)
            if s.pilota:
                s.stato = "attivo"
                s.pilota_fine = t + self.pil_durata - 1
                s.term_start, s.term_end = t, s.pilota_fine
                self.o["attivazioni_pilota"] += 1
            else:
                s.stato = "attivo"
                self._nuovo_termine(s, t, primo=True)
                self.o["attivazioni"] += 1
                nuovi.append(s)
                if self.srv["MIG"] == "pagamento":
                    self.o["ricavi_migrazione"] += self.srv["MIG_prezzo"]
                    self.acc_fatt += self.srv["MIG_prezzo"]
                    self.acc_fatt_n += 1
            if s.canale == "referral" and self.ref_on and s.lotto.stato == "in_attesa" and self.ref_dec != "firma":
                m = {"firma": s.firma, "attivazione": t, "fine_prova": t + self.mesi_prova,
                     "permanenza": t + self.ref_perm}[self.ref_dec]
                self.ref_scad.setdefault(max(m, t), []).append(s.lotto)
        # recesso nella prova: deciso all'attivazione, eseguito a fine prova
        if self.mesi_prova:
            forz = [s for s in nuovi if hasattr(s, "recede_forzato")]
            liberi = [s for s in nuovi if not hasattr(s, "recede_forzato")]
            n = self.acc["prova"].prendi(self.q_prova * len(liberi))
            for s in forz:
                s.recede = s.recede_forzato
            for s in self.rng.sample(liberi, n):
                s.recede = True
            for s in nuovi:
                s.prova_fine = t + self.mesi_prova - 1
        if self.modo == "inserite" and self.significato == "attivazioni_desiderate":
            self.o["attivazioni_desiderate"] = self.o_des.get(t, 0.0)

    # ------------------------------------------------------------------ fatturazione e ricavi
    def _fattura_canoni(self, t):
        for s in self.attivi:
            if s.pilota:
                if self.pil_prezzo > 0:
                    imp = self.canone(s, t)["netto"]
                    s.L += imp
                    self.fattura(imp, t, "pilota", studio=s)
                continue
            c = self.contratti[s.contratto]
            p = c["fatturazione"]
            if (t - s.term_start) % p == 0 and t <= s.term_end:
                fine = min(t + p - 1, s.term_end)
                s.periodo = (t, fine)
                if self.ref_on and self.ref_app in ("credito_rinnovo", "fatture_successive"):
                    if self.ref_app == "fatture_successive":
                        self._programma(s, t, fine)
                    elif t == s.term_start:
                        self._programma(s, t, s.term_end)
                if c["scadenza"] == "anticipata":
                    imp = sum(self.canone(s, m)["netto"] for m in range(t, fine + 1))
                    s.fatt_fino = fine
                    if imp > EPS:
                        s.L += imp
                        self.fattura(imp, t, "canone", studio=s)
                    else:
                        self.o["periodi_gratuiti"] += 1
            if c["scadenza"] == "posticipata" and s.periodo and t == s.periodo[1]:
                imp = sum(self.canone(s, m)["netto"] for m in range(s.periodo[0], t + 1))
                s.fatt_fino = t
                if imp > EPS:
                    s.L += imp
                    self.fattura(imp, t, "canone", studio=s)

    def _ricavi_e_volumi(self, t):
        o = self.o
        n_serviti = len(self.attivi)
        for s in self.attivi:
            r = self.canone(s, t)
            for k in ("listino", "pilota", "lancio", "presentato", "referral", "netto"):
                o[f"canone_{k}" if k in ("listino", "netto") else f"sconto_{k}"] += r[k]
            o["mrr_lordo_referral"] += r["prima_referral"]
            s.L -= r["netto"]
            if r["netto"] > EPS:
                o["studi_paganti"] += 1
                o["poltrone_paganti"] += s.dim
                if s.primo_pagante is None:
                    s.primo_pagante = t
                    o["nuovi_paganti"] += 1
            if self.ref_on:
                for lotto, u in s.sched.pop(t, []):
                    eur = u * r["prima_referral"]
                    lotto.usate += u
                    lotto.usate_eur += eur
                    o["ref_utilizzati_mesi"] += u
                    o["ref_utilizzati_eur"] += eur
            o[f"studi_{s.dim}p"] += 1
            o["poltrone"] += s.dim
            o[f"studi_canale_{s.canale}"] += 1
            o["piloti_attivi"] += s.pilota
            o["in_prova"] += (not s.pilota and t <= s.prova_fine)
            o["studi_reali" if s.reale else "studi_ipotetici"] += 1
            eta = t - s.attivazione + 1
            o["anz_0_12" if eta <= 12 else "anz_13_24" if eta <= 24 else "anz_25_36" if eta <= 36 else "anz_37_oltre"] += 1
            if not s.pilota:
                o["clienti_commerciali"] += 1
                o["mrr_commerciale"] += r["netto"]
                o["mrr_commerciale_lordo_referral"] += r["prima_referral"]
            cell = self._cella(s, t)
            if cell is not None:
                cell["studi"] += 1
                cell["canone_netto"] += r["netto"]
                cell["premio_sconto"] += r["referral"]
            # volumi d'uso (studi serviti: anche gratuiti, piloti e in prova)
            v = self.vol[s.dim]
            vis = v["visite"] * self.vol_molt
            o["visite"] += vis
            o["visite_registrate"] += v["visite_registrate"] * self.vol_molt
            o["audio_min"] += v["audio_min"] * self.vol_molt
            o["turni_ai"] += v["turni_ai"] * self.vol_molt
            o["documenti_fiscali"] += vis * self.doc_visita
            for srv, vol, unit in (("WA", vis * self.wa_visita, "msg_wa"), ("FEA", vis * self.fea_visita, "firme_fea")):
                m = self.srv[srv]
                if m == "non_attivo":
                    continue
                o[f"{unit}_{'studio' if m == 'diretto' else 'toof'}"] += vol
            if self.srv["CONSERV"] not in ("non_attivo",):
                o["studi_conserv_" + ("studio" if self.srv["CONSERV"] == "diretto" else "toof")] += 1
            # servizi accessori fatturati da Toof
            for srv in ("WA", "FEA", "CONSERV"):
                m = self.srv[srv]
                if m == "addon":
                    imp = self.srv[srv + "_prezzo"]
                elif m == "consumo":
                    if srv == "WA":
                        costo = self.wa_costo[s.dim]
                    elif srv == "FEA":
                        costo = vis * self.fea_visita * self.fea_unit(t)
                    else:
                        costo = interp_totali(self.conserv_curva, n_serviti)
                    imp = costo * (1 + self.markup)
                else:
                    continue
                o[f"ricavi_{srv.lower()}"] += imp
                self.acc_fatt += imp
                self.acc_fatt_n += 1
        o["studi_serviti"] = n_serviti
        o["studi_gratuiti"] = n_serviti - o["studi_paganti"]
        o["mrr"] = o["canone_netto"]
        o["mrr_listino"] = o["canone_listino"]
        o["arr"] = 12 * o["mrr"]
        # Popolazioni coerenti fra numeratore e denominatore (raccordo del passo 5):
        # - clienti commerciali = serviti non piloti, compresi studi in prova e con canone azzerato dal referral;
        # - paganti = canone netto > 0 (compresi i piloti paganti), solo per l'ARPA dei paganti.
        cc = o["clienti_commerciali"]
        o["arpa_commerciale"] = o["mrr_commerciale"] / cc if cc else 0.0
        o["arpa_lordo"] = o["mrr_commerciale_lordo_referral"] / cc if cc else 0.0
        o["arpa_paganti"] = o["mrr"] / o["studi_paganti"] if o["studi_paganti"] else 0.0
        o["arpp_paganti"] = o["mrr"] / o["poltrone_paganti"] if o["poltrone_paganti"] else 0.0
        # fattura aggregata del mese per servizi accessori e migrazioni (emessa a fine mese)
        if self.acc_fatt > EPS:
            self.fattura(self.acc_fatt, t, "accessori", n=self.acc_fatt_n)
        self.acc_fatt, self.acc_fatt_n = 0.0, 0

    def _incassi(self, t):
        o = self.o
        for f in self.inc_da.pop(t, []):
            if f.aperto <= EPS:
                continue
            k = f.aperto * (1 - f.q_ins)
            if k > EPS:
                o["incassi_n"] += f.n            # transazioni d'incasso (base delle commissioni del passo 5)
            if f.sid is not None:
                c = self._cella(self.studi[f.sid], t)
                if c is not None:
                    c["incassi"] += k
                    c["incassi_n"] += 1 if k > EPS else 0
            f.incassato += k
            f.scaduto += f.aperto - k
            o["incassi"] += k
            o["nuovi_scaduti"] += f.aperto - k
            f.aperto = 0.0
            if f.scaduto > EPS:
                f.mese_perdita = t + self.mesi_perdita
                self.perdite_da.setdefault(f.mese_perdita, []).append(f)
        for f in self.perdite_da.pop(t, []):
            if f.scaduto > EPS:
                o["perdite_crediti"] += f.scaduto
                if f.sid is not None:
                    c = self._cella(self.studi[f.sid], t)
                    if c is not None:
                        c["perdite"] += f.scaduto
                if self.iva_rec:
                    o["iva_recuperabile_perdite"] += f.scaduto * self.iva / (1 + self.iva)
                f.perso += f.scaduto
                f.scaduto = 0.0

    # ------------------------------------------------------------------ ciclo principale
    def esegui(self, coorti=True):
        self.rng = random.Random(self.seme)
        self.studi, self.attivi, self.coda, self.tutte, self.lotti = [], [], [], [], []
        self.inc_da, self.perdite_da, self.ref_scad, self.o_des, self.noti_id = {}, {}, {}, {}, {}
        self.acc = {k: Resto() for k in ["firme", "ref", "pilota", "prova"] +
                    [(x, c) for x in ("ces", "ren", "churn") for c in SIZES]}
        self.rip_dim = Ripartitore(self.mix)
        self.acc_fatt, self.acc_fatt_n, self.nc_lib = 0.0, 0, 0.0
        self.coorti = {} if coorti else None
        if self.modo == "imbuto":
            for c in self.imbuto:
                self.acc[("imb", c["canale"])] = Resto()
            self.lead = {c["canale"]: {} for c in self.imbuto}
            self.demo = {c["canale"]: {} for c in self.imbuto}
            self.coda_demo = {c["canale"]: 0.0 for c in self.imbuto}
        righe = []
        for t in range(1, self.H + 1):
            self.o = Riga()
            self._uscite(t)
            self._firme(t)
            self._attivazioni(t)
            if self.ref_on:
                self._matura(t)
            self._fattura_canoni(t)
            self._ricavi_e_volumi(t)
            self._incassi(t)
            self._chiudi_mese(t)
            righe.append(self.o)
        self.righe = righe
        self._fine_piano()
        self.controlli = riconcilia(self)
        return self

    def _chiudi_mese(self, t):
        o = self.o
        o["mese"], o["data"] = t, self.data(t)
        o["in_attesa"] = len(self.coda)
        o["in_coda_oltre_standard"] = sum(1 for s in self.coda if s.attivabile_da <= t)
        o["attivazioni_cumulate_tot"] = sum(1 for s in self.studi if s.attivazione is not None)
        o["uscite_totali"] = sum(o[f"uscite_{m}"] for m in MOTIVI)
        o["ricavi_canoni"] = (o["canone_netto"] + o["storni_prova"] + o["nc_referral"] + o["ricavi_residui_cessazione"]
                              + o["canoni_residui"] + o["rimborso_decadenza_referral"])
        o["ricavi_accessori"] = o["ricavi_wa"] + o["ricavi_fea"] + o["ricavi_conserv"] + o["ricavi_migrazione"]
        o["ricavi_totali"] = o["ricavi_canoni"] + o["ricavi_accessori"]
        o["fatturato_lordo"] = o["fatturato_netto"] + o["iva_fatture"]
        o["iva_vendite_netta"] = o["iva_fatture"] - o["iva_note_credito"]
        o["incassi_netti"] = o["incassi"] - o["rimborsi"]
        o["crediti_non_scaduti"] = sum(f.aperto for f in self.tutte)
        o["crediti_scaduti"] = sum(f.scaduto for f in self.tutte)
        tutti = self.attivi + [s for s in self.studi if s.stato == "cessato"]
        o["risconti_passivi"] = sum(s.L for s in tutti if s.L > 0)
        o["fatture_da_emettere"] = -sum(s.L for s in tutti if s.L < 0)
        res_u = res_e = 0.0
        for s in self.attivi:
            fee = self.canone(s, t)["prima_referral"] if not s.pilota else 0.0
            u = sum(x for _, x in s.banca) + sum(x for m, l in s.sched.items() if m > t for _, x in l)
            res_u += u
            res_e += u * fee
        o["ref_residui_mesi"], o["ref_residui_eur"] = res_u, res_e

    def _fine_piano(self):
        """Saldi alla fine del piano: nessun ricavo oltre H."""
        H, ult = self.H, self.righe[-1]
        for lotto in self.lotti:
            if lotto.stato == "maturato":
                lotto.residue = lotto.unita - lotto.usate - lotto.decadute - lotto.rimborsate
        self.saldi = {
            "studi_serviti": ult["studi_serviti"],
            "contratti_firmati_in_attesa": ult["in_attesa"],
            "crediti_non_scaduti": ult["crediti_non_scaduti"],
            "crediti_scaduti": ult["crediti_scaduti"],
            "risconti_passivi (anticipi per servizio futuro)": ult["risconti_passivi"],
            "fatture_da_emettere": ult["fatture_da_emettere"],
            "premi_referral_residui_mesi": ult["ref_residui_mesi"],
            "premi_referral_residui_eur": ult["ref_residui_eur"],
        }
        coda = sum(1 for r in self.righe if r["in_coda_oltre_standard"])
        if coda:
            self.avvisi.append(f"K-14: {coda} mesi con studi pronti ma in coda per capacità di onboarding")


class Riga(dict):
    def __missing__(self, k):
        return 0


# =========================================================================== riconciliazioni (K-15, K-19, conteggi)
def riconcilia(m):
    R, esiti = m.righe, []

    def ok(nome, cond, dettaglio=""):
        esiti.append((nome, bool(cond), dettaglio))

    tot = lambda k: sum(r[k] for r in R)
    ult = R[-1]
    # clienti: ogni studio una sola volta
    entrati = len(m.studi)
    usciti = sum(1 for s in m.studi if s.stato == "cessato")
    ok("clienti: firmati = serviti + in attesa + usciti", entrati == ult["studi_serviti"] + ult["in_attesa"] + usciti,
       f"{entrati} = {ult['studi_serviti']} + {ult['in_attesa']} + {usciti}")
    ok("clienti: uscite per motivo = studi cessati", tot("uscite_totali") == usciti)
    ok("clienti: nessuna attivazione prima della firma o oltre la capacità",
       all(s.attivazione is None or s.attivazione >= s.firma for s in m.studi))
    ok("clienti: ogni studio acquisito una volta (piloti convertiti non riattivati)",
       tot("attivazioni") + tot("attivazioni_pilota") == ult["attivazioni_cumulate_tot"]
       and tot("conversioni_pilota") <= tot("attivazioni_pilota"))
    # mix (studi non noti)
    gen = [s for s in m.studi if not s.noto]
    for c in SIZES:
        q = sum(1 for s in gen if s.dim == c)
        ok(f"mix: studi da {c} poltrone entro 1 studio dal target", abs(q - m.mix[c] * len(gen)) <= 1 + 1e-9,
           f"{q} vs {m.mix[c] * len(gen):.2f}")
    # fatture e crediti
    lordo = sum(f.lordo for f in m.tutte)
    nc = sum(f.nc_lordo for f in m.tutte) + m.nc_lib
    rimb = sum(f.rimborsato for f in m.tutte) + m.nc_lib
    ok("crediti: fatture − note di credito − incassi + rimborsi − perdite = crediti aperti",
       abs(lordo - nc - tot("incassi") + rimb - tot("perdite_crediti") - ult["crediti_non_scaduti"] - ult["crediti_scaduti"]) < 1e-4,
       f"{lordo:.2f} − {nc:.2f} − {tot('incassi'):.2f} + {rimb:.2f} − {tot('perdite_crediti'):.2f}")
    ok("cassa: rimborsi registrati = rimborsi sulle fatture", abs(tot("rimborsi") - rimb) < 1e-6)
    # ricavi
    ok("ricavi: Σ ricavi = Σ fatturato − Σ note di credito − risconti finali + fatture da emettere",
       abs(tot("ricavi_totali") - (tot("fatturato_netto") - tot("note_credito_netto") - ult["risconti_passivi"]
                                   + ult["fatture_da_emettere"])) < 1e-4)
    ok("IVA: IVA netta = aliquota × (fatturato − note di credito)",
       abs(tot("iva_vendite_netta") - m.iva * (tot("fatturato_netto") - tot("note_credito_netto"))) < 1e-4)
    ok("MRR = canone netto del mese; nessun ricavo prima dell'attivazione",
       all(abs(r["mrr"] - r["canone_netto"]) < 1e-9 for r in R))
    # referral
    if m.ref_on:
        mat = [l for l in m.lotti if l.stato == "maturato"]
        u = sum(l.unita for l in mat)
        ok("referral: maturati = utilizzati + decaduti + rimborsati + residui (mesi-canone)",
           abs(u - tot("ref_utilizzati_mesi") - tot("ref_decaduti_mesi") - sum(l.rimborsate for l in m.lotti)
               - ult["ref_residui_mesi"]) < 1e-6)
        ok("referral: ogni premio ha un presentatore attivo e attivato prima della firma del presentato",
           all(m.studi[l.presentatore].attivazione < l.firma for l in mat))
        ok("referral: premi ≤ presentati diventati clienti", len(mat) <= tot("ref_firmati"))
        ok("referral: presentati contati una sola volta e in un solo canale",
           len({l.presentato for l in m.lotti}) == len(m.lotti) == sum(1 for s in m.studi if s.canale == "referral"))
        if m.ref_tetto is not None:
            per = {}
            for l in mat:
                per.setdefault(l.presentatore, []).append(l.maturazione)
            ok("referral: tetto rispettato su ogni finestra di 12 mesi",
               all(sum(1 for y in v if x - 12 < y <= x) <= m.ref_tetto for v in per.values() for x in v))
    if m.coorti is not None:
        rc = sum(c["canone_netto"] + c["rettifiche"] - c["premio_nc"] for c in m.coorti.values())
        ok("coorti: Σ ricavi di canone delle coorti = Σ ricavi di canone (convenzione B)", abs(rc - tot("ricavi_canoni")) < 1e-4,
           f"{rc:.2f} vs {tot('ricavi_canoni'):.2f}")
        ok("coorti: Σ sconti referral delle coorti = Σ sconto_referral", abs(sum(c["premio_sconto"] for c in m.coorti.values())
                                                                          - tot("sconto_referral")) < 1e-4)
        inc_st = sum(f.incassato for f in m.tutte if f.sid is not None)
        ok("coorti: Σ incassi delle coorti = incassi delle fatture di canone", abs(sum(c["incassi"] for c in m.coorti.values()) - inc_st) < 1e-4)
        per_st = sum(f.perso for f in m.tutte if f.sid is not None)
        ok("coorti: Σ perdite delle coorti = perdite sulle fatture di canone", abs(sum(c["perdite"] for c in m.coorti.values()) - per_st) < 1e-4)
        rl = sum(c["fatturato"] - c["note_credito"] - c["canone_netto"] - c["rettifiche"] for c in m.coorti.values())
        ok("coorti: Σ (fatturato − note − ricavi) delle coorti = Σ saldi L degli studi (risconti per studio)",
           abs(rl - sum(s.L for s in m.studi)) < 1e-4, f"{rl:.2f} vs {sum(s.L for s in m.studi):.2f}")
        ok("coorti: studi attivi delle coorti = studi serviti", all(
            sum(c["studi"] for k, c in m.coorti.items() if k[0] + k[5] - 1 == r["mese"]) == r["studi_serviti"] for r in R))
    for nome, esito, det in esiti:
        if not esito:
            raise AssertionError(f"riconciliazione fallita [{m.nome}]: {nome} {det}")
    return esiti


# =========================================================================== esportazione
GRUPPI = {
    "ricavi": ("canone_", "sconto_", "storni_", "nc_", "ricavi_", "canoni_residui", "rimborso_decadenza", "fatture_n",
               "fatturato_", "iva_", "note_credito", "mrr", "arr", "arp", "ref_utilizzati_eur", "ref_decaduti_eur",
               "ref_residui_eur", "ref_rimborsati_eur", "risconti", "fatture_da_emettere", "periodi_gratuiti"),
    "cassa": ("incassi", "rimborsi", "nuovi_scaduti", "perdite_crediti", "crediti_", "iva_recuperabile"),
}

COLONNE = """mese data contatti demo_richieste demo_svolte coda_demo contratti_firmati firmati_* referral_non_assegnati
accordi_pilota attivazioni_desiderate attivazioni attivazioni_pilota attivazioni_cumulate_tot in_attesa in_coda_oltre_standard
conversioni_pilota nuovi_paganti studi_serviti studi_paganti studi_gratuiti piloti_attivi in_prova studi_reali studi_ipotetici
studi_1p studi_2p studi_3p poltrone poltrone_paganti studi_canale_* anz_0_12 anz_13_24 anz_25_36 anz_37_oltre
uscite_recesso_prova uscite_cessazione uscite_mancato_rinnovo uscite_disdetta_mensile uscite_pilota_non_convertito uscite_totali
scadenze rinnovi visite visite_registrate audio_min turni_ai documenti_fiscali msg_wa_toof msg_wa_studio firme_fea_toof
firme_fea_studio studi_conserv_toof studi_conserv_studio
ref_firmati ref_maturati_n ref_maturati_mesi ref_esclusi_tetto_n ref_annullati_n ref_utilizzati_mesi ref_utilizzati_eur
ref_rimborsati_eur ref_decaduti_mesi ref_decaduti_eur ref_residui_mesi ref_residui_eur
canone_listino sconto_pilota sconto_lancio sconto_presentato sconto_referral canone_netto storni_prova nc_referral
ricavi_residui_cessazione canoni_residui rimborso_decadenza_referral ricavi_canoni ricavi_wa ricavi_fea ricavi_conserv
ricavi_migrazione ricavi_accessori ricavi_totali periodi_gratuiti fatture_n fatturato_netto iva_fatture fatturato_lordo
note_credito_netto iva_note_credito iva_vendite_netta incassi incassi_n rimborsi incassi_netti nuovi_scaduti perdite_crediti
iva_recuperabile_perdite crediti_non_scaduti crediti_scaduti risconti_passivi fatture_da_emettere
clienti_commerciali mrr mrr_lordo_referral mrr_commerciale mrr_commerciale_lordo_referral mrr_listino arr
arpa_commerciale arpa_lordo arpa_paganti arpp_paganti""".split()


def colonne(m):
    tutte = set().union(*[r.keys() for r in m.righe])
    out = []
    for c in COLONNE:
        if c.endswith("*"):
            out += sorted(k for k in tutte if k.startswith(c[:-1]))
        else:
            out.append(c)
    return out


def bloccata(col, gruppi):
    return any(col.startswith(p) for g in gruppi for p in GRUPPI.get(g, ()))


def esporta(m, d=D_OUT):
    os.makedirs(d, exist_ok=True)
    gb = m.P.gruppi_bloccati()
    cols = colonne(m)
    fmt = lambda x: f"{x:.2f}" if isinstance(x, float) else str(x)
    with open(os.path.join(d, f"{m.nome}_mensile.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(cols)
        for r in m.righe:
            w.writerow(["DS" if bloccata(c, gb) else fmt(r[c]) for c in cols])
    with open(os.path.join(d, f"{m.nome}_referral.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["premio", "presentato", "presentatore", "firma_presentato", "mese_maturazione", "stato",
                    "mesi_canone", "utilizzati_mesi", "utilizzati_eur", "decaduti_mesi", "decaduti_eur",
                    "rimborsati_mesi", "rimborsati_eur", "residui_mesi"])
        for l in m.lotti:
            w.writerow([l.id, l.presentato, l.presentatore if l.presentatore is not None else "", l.firma,
                        l.maturazione or "", l.stato] + [fmt(x) for x in (
                            l.unita, l.usate, l.usate_eur, l.decadute, l.decadute_eur, l.rimborsate, l.rimborsate_eur,
                            getattr(l, "residue", 0.0))])
    if m.coorti is not None:
        with open(os.path.join(d, f"{m.nome}_coorti.csv"), "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(["mese_attivazione", "dimensione", "canale", "contratto", "era_pilota", "eta_mesi",
                        "studi_attivi", "canone_netto", "premio_sconto_referral", "premio_nc_referral", "rettifiche_ricavi",
                        "fatturato_netto", "incassi_lordi", "rimborsi_lordi", "fatture_n", "incassi_n", "perdite_lorde",
                        "note_credito_netto"])
            for k in sorted(m.coorti):
                c = m.coorti[k]
                w.writerow(list(k) + [int(c["studi"])] + [f"{c[x]:.2f}" for x in Modello.CAMPI_COORTE[1:]])


def riepilogo(modelli, stati):
    E = lambda x: f"{x:,.0f}".replace(",", ".")
    L = ["# Passo 4 — Riepilogo dei risultati (generato da 04_modello.py)", "",
         "**Esempi illustrativi**: dimostrano il funzionamento del modello con ipotesi dichiarate (ILL/P in "
         "`04_input.toml`). Non sono previsioni validate.", ""]
    for nome, st in stati.items():
        if st:
            L += [f"## {nome}: risultato incompleto", "", st, ""]
    ok = [m for m in modelli if not m.P.gruppi_bloccati()]
    if not ok:
        return "\n".join(L)
    anni = range(1, max(m.H for m in ok) // 12 + 1)
    L += ["## Valori per anno di piano", "", "| Scenario | Grandezza | " + " | ".join(f"A{a}" for a in anni) + " |",
          "|---|---|" + "---:|" * len(anni)]
    for m in ok:
        R = m.righe
        def an(k, stock=False):
            return [R[12 * a - 1][k] if stock else sum(r[k] for r in R[12 * (a - 1):12 * a]) for a in anni]
        for et, k, st in (("Contratti firmati", "contratti_firmati", 0), ("Attivazioni (esclusi piloti)", "attivazioni", 0),
                          ("Studi serviti a fine anno", "studi_serviti", 1), ("di cui paganti", "studi_paganti", 1),
                          ("In attesa di attivazione", "in_attesa", 1), ("Poltrone a fine anno", "poltrone", 1),
                          ("Uscite totali", "uscite_totali", 0), ("MRR a fine anno (€)", "mrr", 1),
                          ("Ricavi maturati (€)", "ricavi_totali", 0), ("Fatturato netto (€)", "fatturato_netto", 0),
                          ("Incassi netti IVA inclusa (€)", "incassi_netti", 0),
                          ("Premi referral utilizzati (€)", "ref_utilizzati_eur", 0),
                          ("Risconti passivi a fine anno (€)", "risconti_passivi", 1)):
            L.append(f"| {m.nome} | {et} | " + " | ".join(E(x) for x in an(k, st)) + " |")
    L += ["", "## Saldi a fine piano", "", "| Scenario | " + " | ".join(ok[0].saldi) + " |",
          "|---|" + "---:|" * len(ok[0].saldi)]
    for m in ok:
        L.append(f"| {m.nome} | " + " | ".join(E(v) for v in m.saldi.values()) + " |")
    L += ["", "## Avvisi", ""]
    for m in ok:
        av = sorted(set(m.avvisi))
        L += [f"- **{m.nome}**: " + ("; ".join(av[:6]) + (f" (+{len(av) - 6} altri)" if len(av) > 6 else "") if av else "nessuno")]
    L += ["", f"Riconciliazioni superate: {sum(len(m.controlli) for m in ok)} su {sum(len(m.controlli) for m in ok)}."]
    return "\n".join(L) + "\n"


def stato_incompleto(m):
    if not m.P.mancanti:
        return ""
    gb = m.P.gruppi_bloccati()
    righe = [f"Input mancanti (DS) usati dal calcolo: {', '.join(sorted(m.P.mancanti))}.",
             "Gruppi di risultati non calcolabili: " + ("tutti (nessuna serie esportata)" if "tutti" in gb else ", ".join(sorted(gb))
                                                        + " (colonne marcate DS nel CSV)") + "."]
    return "\n".join(righe)


def main(argv):
    nomi = argv or ["dizionario"] + scenari_disponibili()
    costi = Costi()
    modelli, stati = [], {}
    for nome in nomi:
        raw = carica_input(None if nome == "dizionario" else nome)
        m = Modello(raw, costi, nome).esegui()
        st = stato_incompleto(m)
        stati[nome] = st
        if "tutti" in m.P.gruppi_bloccati():
            print(f"{nome}: INCOMPLETO — {st}")
            continue
        esporta(m)
        modelli.append(m)
        print(f"{nome}: {len(m.controlli)} riconciliazioni superate" + (f"; {st}" if st else ""))
    os.makedirs(D_OUT, exist_ok=True)
    with open(os.path.join(D_OUT, "riepilogo.md"), "w", encoding="utf-8") as f:
        f.write(riepilogo(modelli, stati))


if __name__ == "__main__":
    main(sys.argv[1:])
