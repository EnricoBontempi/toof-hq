#!/usr/bin/env python3
"""Verifiche riproducibili del passo 3 (revisione del 3/12/2026).

Legge solo 03_costi_dati.csv: nessun valore economico è scritto qui.
Gli unici parametri fuori dal CSV sono input del dizionario (02_variabili.md):
CLI_MIX (quote 1/2/3 poltrone) e i casi di N da provare.
Non è un motore finanziario: ricalcola soltanto i casi citati in 03_costi.md
(§2.3 f, §2.4, §3.1, §4.2 casi 2a, 2b, 6).

Uso:  python3 business_plan/03_verifiche.py [--mix 26,59,15]
"""
import argparse, csv, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--csv", default=os.path.join(HERE, "03_costi_dati.csv"))
ap.add_argument("--mix", default="26,59,15", help="CLI_MIX da 02_variabili.md (quote %% di studi da 1/2/3 poltrone)")
args = ap.parse_args()

ROWS = list(csv.DictReader(open(args.csv, encoding="utf-8"), delimiter=";"))


def rows(i, **f):
    out = [r for r in ROWS if r["id"] == i and all(r[k] == v for k, v in f.items())]
    if not out:
        raise KeyError((i, f))
    return out


def val(i, field="base", **f):
    return float(rows(i, **f)[0][field])


def curve(i, **f):
    return sorted((int(r["punto"]), float(r["base"])) for r in rows(i, **f))


def interp(pts, n):
    """Interpolazione lineare fra i punti della curva; sotto il primo punto vale il primo (pavimento)."""
    if n <= pts[0][0]:
        return pts[0][1]
    for (a, ya), (b, yb) in zip(pts, pts[1:]):
        if n <= b:
            return ya + (yb - ya) * (n - a) / (b - a)
    (a, ya), (b, yb) = pts[-2], pts[-1]
    return yb + (yb - ya) * (n - b) / (b - a)  # estrapolazione, avviso K-17


E = lambda x: f"{x:,.0f}".replace(",", ".")
E2 = lambda x: f"{x:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

# ---------------------------------------------------------------- input dal CSV
SIZES = (1, 2, 3)
MIX0 = dict(zip(SIZES, [float(x) / 100 for x in args.mix.split(",")]))
assert abs(sum(MIX0.values()) - 1) < 1e-9, "CLI_MIX deve sommare a 100"


def ai_studio(stack, c):
    return val("TEC_AI_STUDIO", opzione=stack, punto=f"{c} poltrone")


def vol(c, suffix):
    return float([r for r in rows("TEC_AI_VOL", opzione=f"{c} poltrone") if r["voce"].endswith(suffix)][0]["base"])


PK = {r["opzione"]: float(r["base"]) for r in rows("TEC_AI_PICCO")}
GPU_EUR = val("TEC_AI_GPU_STT")
GPU_IMPEGNO = val("TEC_AI_GPU_IMPEGNO")
TRANS = val("TEC_AI_B2_TRANSIZIONE")
MLOPS = sorted(((float(r["punto"]) if r["punto"] != "oltre" else math.inf), float(r["base"])) for r in rows("TEC_AI_MLOPS"))
VARIE_F = val("TEC_AI_VARIE", opzione="fisso")
VARIE_N = val("TEC_AI_VARIE", opzione="per studio")
GG_EXT = val("RIS_COSTO_GG_EXT", opzione="full-stack senior")
GG_INT = val("RIS_COSTO_GG_INT", opzione="full-stack senior")
E20 = val("SVI_M3_E20", opzione="AI-assistito")
E31 = val("SVI_M3_E31", opzione="AI-assistito")


class Scen:
    """Scenario AI: mix, moltiplicatore di volume, fattore di burst."""

    def __init__(self, mix=MIX0, vol_molt=1.0, burst=None):
        self.mix, self.vm = mix, vol_molt
        self.burst = PK["fattore_burst"] if burst is None else burst
        self.b1 = vol_molt * sum(w * ai_studio("B1", c) for c, w in mix.items())
        self.a2 = vol_molt * sum(w * ai_studio("A2", c) for c, w in mix.items())
        self.b2v = vol_molt * sum(w * ai_studio("B2_VAR", c) for c, w in mix.items())
        audio = vol_molt * sum(w * vol(c, "audio/mese") for c, w in mix.items())
        self.peak = audio / PK["giorni_operativi"] * PK["quota_upload_ora_punta"] / 60 * self.burst

    def gpu(self, n):
        return max(1, math.ceil(n * self.peak / PK["capacita_L40S"])) + PK["gpu_ridondanza"]

    @staticmethod
    def mlops(n):
        return next(v for lim, v in MLOPS if n <= lim)

    def b2_fisso(self, n, mlops=True):
        return self.gpu(n) * GPU_EUR + (self.mlops(n) if mlops else 0) + VARIE_F + VARIE_N * n

    def B1(self, n):
        return self.b1 * n

    def B2(self, n, mlops=True):
        return self.b2v * n + self.b2_fisso(n, mlops)

    def intervalli(self, mlops=True, nmax=20000):
        """Intervalli di N in cui B2 < B1 (costo mensile)."""
        out, start = [], None
        for n in range(1, nmax + 1):
            ok = self.B2(n, mlops) < self.B1(n)
            if ok and start is None:
                start = n
            if not ok and start is not None:
                out.append((start, n - 1)); start = None
        if start is not None:
            out.append((start, nmax))
        return out


def fmt_int(iv, nmax=20000):
    return ", ".join((f"{a}" if a == b else f"{a}–{b}") if b < nmax else f"≥{a}" for a, b in iv) or "nessuno"


# ================================================================ 1. B1 → B2
S = Scen()
print("=" * 72)
print("1. B1 → B2 sul mix", args.mix)
print(f"   costo/studio/mese: B1 {E2(S.b1)} · A2 {E2(S.a2)} · B2 variabile {E2(S.b2v)}; picco audio {S.peak:.4f} s/s")
print(f"   salti GPU ogni {PK['capacita_L40S'] / S.peak:.1f} studi; scaglioni MLOps a {', '.join(str(int(l)) for l, _ in MLOPS if l != math.inf)}")
print("\n1a. Valori a ridosso dei salti (€/mese)")
print(f"{'N':>6} {'B1':>8} {'B2':>8} {'B2 senza MLOps':>15} {'GPU':>4} {'MLOps':>6} {'B2−B1':>8}")
step = PK["capacita_L40S"] / S.peak
punti = sorted({200, 201, 957, 958, 960, 1000, 1001, 1070, 1071, 2000}
               | {math.floor(k * step) + d for k in range(1, 6) for d in (0, 1)})
for n in punti:
    print(f"{n:>6} {E(S.B1(n)):>8} {E(S.B2(n)):>8} {E(S.B2(n, False)):>15} {S.gpu(n):>4.0f} {E(S.mlops(n)):>6} {E(S.B2(n) - S.B1(n)):>8}")

print("\n1b. Intervalli con B2 < B1 (N = 1…20.000)")
casi = [
    ("base (MLOps a carico di B2)", Scen(), True),
    ("MLOps già coperto da personale esistente", Scen(), False),
    ("mix 40/50/10", Scen(mix={1: .40, 2: .50, 3: .10}), True),
    ("mix 10/60/30", Scen(mix={1: .10, 2: .60, 3: .30}), True),
    ("volumi × 0,8", Scen(vol_molt=0.8), True),
    ("volumi × 1,2", Scen(vol_molt=1.2), True),
    ("burst 1,0", Scen(burst=1.0), True),
    ("burst 2,0", Scen(burst=2.0), True),
]
for nome, sc, ml in casi:
    iv = sc.intervalli(ml)
    print(f"   {nome:<42} primo {iv[0][0] if iv else '—':>5} · stabile da {iv[-1][0] if iv else '—':>5} · {fmt_int(iv)}")
for ml in (True, False):
    iv, start = [], None
    for n in range(1, 20001):
        ok = S.B2(n, ml) < S.a2 * n
        if ok and start is None: start = n
        if not ok and start is not None: iv.append((start, n - 1)); start = None
    if start is not None: iv.append((start, 20000))
    print(f"   confronto con A2, MLOps {'a carico' if ml else 'coperto':<9}               primo {iv[0][0]:>5} · {fmt_int(iv)}")

print("\n1c. Decisione di migrazione a N costante (oltre al confronto mensile)")
print("    una tantum = E-20 × tariffa + transizione × costi fissi B2; impegno = GPU × €/GPU × mesi impegno")
print(f"{'N':>6} {'MLOps':<10} {'E-20':<8} {'risp./mese':>10} {'una tantum':>10} {'recupero':>9} {'impegno GPU':>11} {'netto 12m':>10} {'netto 24m':>10}")
for n in (1000, 1001, 1500, 2000, 3000):
    for ml in (True, False):
        for cop, tar in (("esterno", GG_EXT), ("interno", 0.0)):
            risp = S.B1(n) - S.B2(n, ml)
            una = E20 * tar + TRANS * S.b2_fisso(n, ml)
            rec = una / risp if risp > 0 else math.inf
            imp = S.gpu(n) * GPU_EUR * GPU_IMPEGNO
            print(f"{n:>6} {'a carico' if ml else 'coperto':<10} {cop:<8} {E(risp):>10} {E(una):>10} "
                  f"{(f'{rec:.1f} m' if rec < 1e9 else 'mai'):>9} {E(imp):>11} {E(12 * risp - una):>10} {E(24 * risp - una):>10}")
print(f"    (E-20 interno: 0 € di esborso; allocazione {E(E20 * GG_INT)} € a {E(GG_INT)} €/gg)")

# ================================================================ 2. sviluppo e collaudo
print("\n" + "=" * 72)
print("2. Consumi di sviluppo/collaudo prima e dopo il primo studio (€/mese)")
eq_dev = val("TEC_AI_TEST", opzione="sviluppo"); eq_es = val("TEC_AI_TEST", opzione="esercizio")
for stack in ("A1", "A2", "A3", "B1"):
    c2 = ai_studio(stack, 2)
    lo, hi = val("TEC_AI_TEST", "min", opzione="sviluppo") * c2, val("TEC_AI_TEST", "max", opzione="sviluppo") * c2
    print(f"   AI {stack}: sviluppo {E2(eq_dev * c2)} (range {E2(lo)}–{E2(hi)}) · esercizio {E2(eq_es * c2)}")
doc_p = curve("TEC_CONN_DOC", opzione="")
wa = val("TEC_CONN_TEST", opzione="whatsapp") * val("SRV_WA_TARIFFA", opzione="utility")
docs_t = val("TEC_CONN_TEST", opzione="doc_produzione") * interp(doc_p, 10)
fea = val("TEC_CONN_TEST", opzione="fea_produzione") * float(rows("SRV_FEA_COSTO")[0]["base"])
sand = sum(val("TEC_CONN_TEST", opzione=o) for o in ("sandbox_acube", "sandbox_fea", "graph_google_pec"))
print(f"   connettori: sandbox {E2(sand)} · WhatsApp test {E2(wa)} · doc di collaudo {E2(docs_t)} · FEA di collaudo {E2(fea)}")
mesi_pre = val("TEC_INFRA_PRE_MESI")
infra_pre = interp(curve("TEC_INFRA", opzione="OVH_HDS"), 10) - val("TEC_SUPPORTO_HDS")
b1dev = eq_dev * ai_studio("B1", 2)
print(f"   caso 6 (OVH, B1, M1 di 4 mesi): AI di sviluppo 4 × {E2(b1dev)} = {E(4 * b1dev)}; "
      f"ultimi {mesi_pre:.0f} mesi: infra {E(mesi_pre * infra_pre)} + collaudo connettori {E(mesi_pre * (docs_t + fea))} "
      f"(WhatsApp da M2) → totale prima del primo studio {E(4 * b1dev + mesi_pre * (infra_pre + docs_t + fea))}")

# ================================================================ 3. WS TS diretto
print("\n" + "=" * 72)
print("3. Web Service TS diretto contro solo intermediario")
visite = sum(w * vol(c, "visite/mese") for c, w in MIX0.items())
docs = val("TEC_CONN_DOC_VISITA") * visite
sts = val("TEC_CONN_QUOTE", opzione="STS")
man_gg = val("TEC_CONN_WS_MANUT")


def ws_risparmio(n, tariffa=GG_EXT):
    """Risparmio operativo mensile dopo la manutenzione (lavoro valorizzato alla tariffa della copertura)."""
    return sts * docs * n * interp(doc_p, n) - man_gg * tariffa / 12


inv_ext, inv_int = E31 * GG_EXT, E31 * GG_INT
print(f"   documenti/studio/mese {E2(docs)}; investimento E-31 {E31} gg: esterno {E(inv_ext)} € · interno 0 € di esborso (allocazione {E(inv_int)} €)")
print(f"   manutenzione {man_gg:g} gg/anno = {E(man_gg * GG_EXT / 12)} €/mese se esterna")
print(f"{'N':>6} {'intermed.':>9} {'WS: SDI':>8} {'risp. op.':>9} {'recupero':>9}")
for n in (50, 100, 150, 250, 500, 1000):
    tot = docs * n * interp(doc_p, n); r = ws_risparmio(n)
    print(f"{n:>6} {E(tot):>9} {E(tot * (1 - sts)):>8} {E(r):>9} {(f'{inv_ext / r:.1f} m' if r > 0 else 'mai'):>9}")
pareggio = next(n for n in range(1, 20001) if ws_risparmio(n) > 0)
print(f"   risparmio operativo > 0 da {pareggio} studi (manutenzione esterna)")
for H in (12, 24, 36):
    nH = next(n for n in range(1, 20001) if H * ws_risparmio(n) >= inv_ext)
    print(f"   a N costante, recupero entro {H} mesi da {nH} studi")
oriz = val("TEC_WS_ORIZZONTE")
print(f"   orizzonte base {oriz:.0f} mesi, con crescita lineare (attivazione al mese 1):")
for a, b in ((100, 300), (250, 250), (250, 1000), (500, 500)):
    path = [a + (b - a) * t / (oriz - 1) for t in range(int(oriz))]
    cum = sum(ws_risparmio(n) for n in path)
    print(f"     {a:>4} → {b:<5} studi: risparmio cumulato {E(cum)} − investimento {E(inv_ext)} = {E(cum - inv_ext)}")
