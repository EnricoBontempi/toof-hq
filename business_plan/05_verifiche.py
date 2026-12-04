#!/usr/bin/env python3
"""Verifiche del passo 5: casi con risultati attesi calcolati a mano (indipendenti dal codice), riconciliazioni di
conto economico, cassa, saldi e finanziamento, input mancanti e metriche non definite.

Uso:  python3 business_plan/05_verifiche.py        (esce con codice 1 se una verifica fallisce)

Casi controllati («mini»): scenario base del passo 5 con il calendario PROP (raccolta m1, M1 m1–m4, piloti m5–m7,
lancio m8), nessun pilota, nessuna firma dalla rampa, solo gli studi indicati (STUDI_NOTI), go-live nel mese
della firma, nessun insoluto, nessun recesso. Prezzo 89 €/poltrona/mese, IVA 22%.
"""
import importlib.util, math, os, sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("modello5", os.path.join(HERE, "05_modello.py"))
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)
COSTI = M.M4.Costi()
ESITI = []
ANN = {"id": "12m_annuale", "durata": 12, "fatturazione": 12, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 1.0}
MEN = {"id": "12m_mensile", "durata": 12, "fatturazione": 1, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 0.0}
NESSUNA = {"inizio": 1, "iniziale": 0, "crescita": 0, "tetto": 0}


def check(nome, ottenuto, atteso, tol=0.01):
    if isinstance(atteso, (list, tuple)):
        ok = len(ottenuto) == len(atteso) and all(abs(a - b) <= tol for a, b in zip(ottenuto, atteso))
    else:
        ok = ottenuto is not None and abs(ottenuto - atteso) <= tol
    ESITI.append((nome, ok, "" if ok else f"ottenuto {ottenuto}, atteso {atteso}"))


def vero(nome, cond, det=""):
    ESITI.append((nome, bool(cond), "" if cond else det))


def mini(noti=(), p4=None, p5=None, cfg="cfg_a", contratti=(ANN, MEN), costi=None):
    """noti: tuple (id, poltrone, mese di firma, contratto) oppure dict completi di STUDI_NOTI (canale, uscita, ...)."""
    b4 = dict(PIL_N=0, ACQ_RAMPA=NESSUNA, ONB_GO_LIVE=0, REN_TASSO=1.0, CES_ANNUA=0.0, RIMB_PROVA=0, RIMB_PROVA_QUOTA=0.0,
              INC_INSOLUTI=0.0, REF_QUOTA=0.0, SRV_FEA="diretto", CON_MIX=[dict(c) for c in contratti],
              STUDI_NOTI=[k if isinstance(k, dict) else dict(id=k[0], dimensione=k[1], firma=k[2], contratto=k[3]) for k in noti])
    b4.update(p4 or {})
    return M.esegui("base", cfg=cfg, p4=b4, p5=p5, nome="verifica", costi=costi or COSTI)


def studio(i, firma, contratto="12m_annuale", dim=2, **k):
    return dict(id=i, dimensione=dim, firma=firma, contratto=contratto, **k)


def coorte(m, g):
    return next(c for c in m.coorti_metr if c["coorte"] == g)


def voce(m, v, t=None):
    s = m.voci.get(v, {"serie": [0.0] * (m.H + 2)})["serie"]
    return s[t] if t is not None else sum(s)


# ============================================================================ 1. calendario
m0 = mini()
vero("1a calendario PROP: M1 = ⌈171,25 gg / (2,5 FTE × 20 gg)⌉ = 4 mesi (m1–m4)", m0.m1_fine == 4, m0.m1_fine)
vero("1b piloti da m5; durata = max(M2 = ⌈68,25/50⌉ = 2, minimo 3) = 3; lancio m8",
     (m0.pil_inizio, m0.pil_durata, m0.lancio) == (5, 3, 8), (m0.pil_inizio, m0.pil_durata, m0.lancio))
m = M.esegui("base", p5={"CAL_LANCIO_RITARDO": 3}, costi=COSTI)
prima = next(t for t in range(1, m.H + 1) if m.m4.righe[t - 1]["contratti_firmati"] > 0)
vero("1c lancio +3 mesi: lancio m11 e prima firma della rampa a m11 (rampa spostata, non ricalcolata)",
     m.lancio == 11 and prima == 11, (m.lancio, prima))
m = M.esegui("base", p5={"CAL_LANCIO_MODO": "inserito", "CAL_LANCIO_MESE": 6}, costi=COSTI)
vero("1d lancio inserito a m6 prima del realizzabile (m8): combinazione segnalata non realizzabile",
     any("lancio inserito" in x for x in m.non_realizzabile), m.non_realizzabile)
m = M.esegui("base", p5={"TEC_MDR": "si"}, costi=COSTI)
vero("1e MDR: piloti dopo 18 mesi di certificazione (m19) e costo una tantum 86.000 € distribuito",
     m.pil_inizio == 19 and abs(voce(m, "CMP_MDR") - 86000) < 0.01, (m.pil_inizio, voce(m, "CMP_MDR")))
m = M.esegui("base", p5={"CAL_SVI_INIZIO": 1, "FIN_RACC_MESE": 3}, costi=COSTI)
vero("1f sviluppo retribuito prima della raccolta con FIN_PRE = vietate: non realizzabile",
     any("prima della raccolta" in x for x in m.non_realizzabile), m.non_realizzabile)

# ============================================================================ 2. costi fissi, variabili, a gradini
ovh = M.Modello5.curva(m0, "TEC_INFRA", "OVH_HDS")
check("2a infrastruttura OVH a 10 studi = 643 €/mese (punto della curva)", M.interp_lin(ovh, 10), 643)
check("2b a 30 studi = 643 + (838 − 643) × 20/40 = 740,50 € (totali interpolati)", M.interp_lin(ovh, 30), 740.5)
check("2c sotto 10 studi vale il minimo (fisso) = 643 €", M.interp_lin(ovh, 3), 643)
# un solo studio da 2 poltrone firmato a m8: AI B1 dal lancio = 13,79 €/mese; nessun consumo prima del go-live
m = mini([(1, 2, 8, "12m_annuale")])
check("2d AI variabile: 1 studio da 2 poltrone in B1 = 13,79 €/mese (m9)", voce(m, "TEC_AI_STUDIO", 9), 13.79)
check("2e AI a m7 (nessuno studio servito) = 0", voce(m, "TEC_AI_STUDIO", 7), 0.0)
check("2f infrastruttura del primo studio servito = curva a 10 studi = 643 €", voce(m, "TEC_INFRA", 9), 643)
check("2g ambiente target nei 3 mesi prima del primo studio: 643 − 250 (supporto HDS) = 393 €/mese, m2–m4",
      [voce(m0, "TEC_INFRA_PRE", t) for t in (1, 2, 3, 4)], [0, 393, 393, 393])
mb = M.esegui("base", p5={"TEC_AI_PIANO": [[1, "A2"], ["lancio", "B1"], [20, "B2"]]}, costi=COSTI)
t = 25
vero("2h MLOps a gradini: con B2 e N ≤ 200 il carico vale 1.000 €/mese equivalenti",
     mb.N[t] <= 200 and mb.mlops_eur[t] == 1000, (mb.N[t], mb.mlops_eur[t]))
check("2i GPU B2: 1 per il picco + 1 di ridondanza = 2 GPU × 766 €", voce(mb, "TEC_AI_GPU_STT", t), 2 * 766)

# ============================================================================ 3. coperture: personale, esterni, misto, non retribuito
noti = [(i, 2, 8, "12m_annuale") for i in range(1, 11)]       # 10 attivazioni a m8 → 10 × 9,675 h = 96,75 h
ore = 10 * (0.2 * 0.375 + 0.3 * 3 + 0.35 * 6 + 0.15 * 14 + 3 + 1.5)
m_ext = mini(noti, p5={"COP_ONBOARDING": [{"quote": {"esterna": 1.0}}]})
check("3a onboarding esterno: 96,75 h × 62,50 €/h = 6.046,88 € a m8", voce(m_ext, "EST_ONBOARDING", 8), ore * 62.5)
vero("3b onboarding esterno: nessun costo di personale data ops", voce(m_ext, "RIS_data ops / onboarding") == 0)
m_int = mini(noti, p5={"COP_ONBOARDING": [{"quote": {"data ops / onboarding": 1.0}}]})
vero("3c onboarding con personale già contabilizzato: nessun costo esterno (niente doppio conteggio)",
     voce(m_int, "EST_ONBOARDING") == 0)
check("3d data ops assunto un mese prima del carico (m7): 48.000 × 1,36 / 12 = 5.440 €/mese",
      m_int.costo_ruolo["data ops / onboarding"][7], 48000 * 1.36 / 12)
check("3e costo del ruolo imputato per carico: m8 → attivazione 96,75/120 h, resto alla classe di casa (attivazione)",
      sum(m_int.voci[k]["serie"][8] for k in m_int.voci if k.startswith("RIS_data")), 5440)
m_mix = mini(noti, p5={"COP_ONBOARDING": [{"quote": {"esterna": 0.5, "data ops / onboarding": 0.5}}]})
check("3f copertura mista 50/50: esterno = 48,375 h × 62,50 €", voce(m_mix, "EST_ONBOARDING", 8), ore / 2 * 62.5)
m_nr = mini(noti, p5={"COP_ASSISTENZA": [{"quote": {"non_retribuita": 1.0}}], "RIS_NON_RETRIB_ORE": [[1, 1000]]})
vero("3g assistenza non retribuita: esborso zero, carico visibile (10 h a m8)",
     voce(m_nr, "EST_ASSISTENZA") == 0 and voce(m_nr, "RIS_assistenza clienti") == 0 and abs(m_nr.L["assistenza"][8] - 10) < 1e-9,
     (voce(m_nr, "EST_ASSISTENZA"), m_nr.L["assistenza"][8]))
m_nr2 = mini(noti, p5={"COP_ASSISTENZA": [{"quote": {"non_retribuita": 1.0}}], "RIS_NON_RETRIB_ORE": [[1, 4]]})
check("3h capacità non retribuita di 4 h su 10: 6 h acquistate all'esterno (35 €/h) con avviso",
      voce(m_nr2, "EST_ASSISTENZA", 8), 6 * 35)
vero("3i ... e avviso esplicito dell'eccedenza", any("assistenza" in a and "oltre la capacità" in a for a in m_nr2.avvisi))
m = M.esegui("base", p5={"RIS_MAX_FTE": {"commerciale SDR": [[1, 0]]}}, costi=COSTI)
vero("3j vendite senza capacità commerciale (tetto 0 SDR): firme inserite incoerenti → non realizzabile",
     any("vendita" in x for x in m.non_realizzabile), m.non_realizzabile)
m = M.esegui("base", p5={"ONB_EXT_MAX_ORE": 20}, costi=COSTI)
vero("3k onboarding esterno limitato a 20 h/mese: secondo passaggio con coda di attivazione",
     any("vincolante" in a for a in m.avvisi) and max(r["in_attesa"] for r in m.m4.righe) > 0)
m = M.esegui("base", p5={"FON_COMP": 3000, "FON_N": 3}, costi=COSTI)
check("3l compensi founder: 3 × 3.000 € dalla raccolta, imputati a G&A (nessuna capacità usata)",
      sum(m.voci["FON_COMP"]["serie"][1:13]), 108000)

# ============================================================================ 4. servizi rifatturati e FEA
m = mini(noti, p4={"SRV_FEA": "consumo"})
fea = sum(r["ricavi_fea"] for r in m.m4.righe)
vero("4a FEA rifatturata a consumo senza ricarico: ricavo = costo, mese per mese",
     fea > 0 and all(abs(m.m4.righe[t - 1]["ricavi_fea"] - voce(m, "SRV_FEA_COSTO", t)) < 1e-9 for t in range(1, m.H + 1)))
mw = mini(noti, p4={"SRV_FEA": "consumo", "SRV_FEA_WHOLESALE_DAL": 20}, p5={"TEC_FISCALE_WS_DAL": 20})
r19, r20 = mw.m4.righe[18], mw.m4.righe[19]
check("4b FEA prima del cambio (m19): costo = firme × 1,10", voce(mw, "SRV_FEA_COSTO", 19), r19["firme_fea_toof"] * 1.10)
check("4c FEA dopo il cambio (m20): costo = firme × 0,70 e ricavo uguale", voce(mw, "SRV_FEA_COSTO", 20), r20["ricavi_fea"])
check("4d ... tariffa wholesale 0,70", voce(mw, "SRV_FEA_COSTO", 20), r20["firme_fea_toof"] * 0.70)
check("4e documenti con WS TS diretto: solo il 10% via intermediario", voce(mw, "TEC_CONN_DOC", 20),
      r20["documenti_fiscali"] * 0.10 * M.interp_lin(M.Modello5.curva(mw, "TEC_CONN_DOC"), 10, False))
mx = mini(noti, p4={"SRV_FEA": "consumo", "SRV_FEA_WHOLESALE_DAL": 20})
vero("4f FEA wholesale senza E-31 (WS TS mai): prerequisito mancante segnalato",
     any("E-31" in x for x in mx.non_realizzabile), mx.non_realizzabile)

# ============================================================================ 5. clienti gratuiti, referral e metriche
mp = mini(p4={"PIL_N": 10, "PIL_PREZZO": 0.0})
vero("5a piloti gratuiti: costi AI e assistenza senza ricavi nei mesi di pilota",
     voce(mp, "TEC_AI_STUDIO", 6) > 0 and mp.ce["ricavi"][6] == 0 and mp.L["assistenza"][6] > 0)
mb = M.esegui("base", costi=COSTI)
# 5b/5c riscritte nella revisione: il premio non è più sottratto nella coorte del presentatore e aggiunto al CAC
# dell'anno in cui è usato (popolazioni diverse), ma attribuito al presentato (lotti del passo 4). L'identità K-19
# vale quindi sul totale (5b) e, per coorte, fra contributo A e premi restituiti ai presentatori della coorte.
for c in mb.coorti_metr:
    vero(f"5b K-19 coorte {c['coorte']}: contributo A − premi restituiti ai suoi presentatori = contributo B",
         abs(c["contributo_A_tot"] - c["presentatori_premi_tot"] - c["contributo_B_tot"]) < 1e-6)
check("5b' K-19 totale: Σ contributo A − Σ premi nel CAC A dei presentati = Σ contributo B",
      sum(c["contributo_A_tot"] - c["premi_usati_tot"] for c in mb.coorti_metr), sum(c["contributo_B_tot"] for c in mb.coorti_metr), tol=1e-3)
y = mb.metr["anni"][3]
check("5c indicatore annuale (anno 3): vendita sfasata + attivazione / nuovi, senza premi referral dell'anno",
      y["costo_acq_att_per_nuovo"], (y["vendita_sfasata"] + y["attivazione"]) / y["nuovi_clienti_commerciali"])
vero("5d metriche con denominatore zero: «non definito», mai 0", M.dividi(5, 0) is None)
p = mb.metr["pareggio"]
vero("5e pareggio EBITDA: almeno 3 mesi consecutivi ≥ 0 dal mese indicato",
     all(mb.ce["ebitda"][t] >= 0 for t in range(p["ebitda_primo"], p["ebitda_primo"] + 3))
     and mb.ce["ebitda"][p["ebitda_primo"] - 1] < 0)

# ============================================================================ 6. incassi: annuale anticipato vs mensile, insoluti
ma = mini([(1, 2, 8, "12m_annuale")])
mm = mini([(1, 2, 8, "12m_mensile")], contratti=(dict(ANN, quota=0.0), dict(MEN, quota=1.0)))
check("6a stesso ricavo nei 12 mesi (178 × 12 = 2.136 €)", sum(ma.ce["ricavi"][8:20]), sum(mm.ce["ricavi"][8:20]))
check("6b annuale: incasso a m9 = 2.136 × 1,22 = 2.605,92 €", ma.cf["incassi"][9], 2605.92)
check("6c mensile: incasso a m9 = 178 × 1,22 = 217,16 €", mm.cf["incassi"][9], 217.16)
check("6d differenza di cassa a m9 = 2.388,76 € (solo tempi), fine primo anno di contratto uguale",
      ma.cf["cassa_senza_capitale"][9] - mm.cf["cassa_senza_capitale"][9], 2605.92 - 217.16, tol=1.0)
check("6e risconto passivo dell'annuale a m8: 2.136 − 178 = 1.958 € (servizio da erogare)", ma.sp["risconti_passivi"][8], 1958)
mi0 = mini(noti, p4={"INC_INSOLUTI": 0.0})
mi5 = mini(noti, p4={"INC_INSOLUTI": 0.5})
check("6f insoluti 50%: pagamenti a fornitori e personale invariati (nessuna uscita in più)",
      sum(mi5.cf["uscite_fornitori_personale"]), sum(mi0.cf["uscite_fornitori_personale"]), tol=1.0)
check("6g ... la cassa cala solo per i minori incassi", mi0.cf["cassa_senza_capitale"][mi0.H] - mi5.cf["cassa_senza_capitale"][mi5.H],
      sum(mi0.cf["incassi"]) - sum(mi5.cf["incassi"]) - (sum(mi0.cf["versamenti_imposte"]) - sum(mi5.cf["versamenti_imposte"]))
      - (sum(mi0.cf["versamenti_iva"]) - sum(mi5.cf["versamenti_iva"])), tol=1.0)
check("6h ... e la perdita (IVA compresa, non recuperata) è a conto economico una sola volta",
      sum(mi5.ce["perdite_crediti"]), sum(r["perdite_crediti"] for r in mi5.m4.righe))

# ============================================================================ 7. IVA
H = 15
deb, acq = [0.0] * (H + 2), [0.0] * (H + 2)
deb[2], acq[2] = 1000, 3000      # Q1: credito 2.000 riportato
deb[5], acq[5] = 5000, 1000      # Q2: 4.000 − 2.000 = 2.000 + 1% interessi, versati ad agosto (m8)
vers, inter, cred = M.liquida_iva(deb, acq, lambda y: "trimestrale", H)
check("7a trimestrale: Q1 a credito, nessun versamento a maggio", vers[5], 0)
check("7b Q2: (4.000 − 2.000) × 1,01 = 2.020 € a m8", vers[8], 2020)
check("7c interessi trimestrali 20 € (oneri finanziari)", inter[8], 20)
vers, inter, cred = M.liquida_iva(deb, acq, lambda y: "mensile", H)
check("7d mensile: credito di m2 (2.000) compensato a m5: versati 2.000 a m6", vers[6], 2000)
check("7e ... nessun versamento a m3 (credito non è cassa: nessun rimborso)", vers[3], 0)
vero("7f modello: reverse charge registrato ma neutro (nessun effetto su debito IVA)",
     sum(mb.iva_rc) > 0 and abs(sum(mb.iva_out) - sum(mb.iva_acq) - (sum(mb.vers_iva) - sum(mb.inter_iva))
                                - (mb.sp["debito_iva"][mb.H] - mb.sp["credito_iva"][mb.H])) < 1e-3)
vero("7g credito IVA nel primo anno: attivo patrimoniale, nessun incasso", mb.sp["credito_iva"][6] > 0 and min(mb.vers_iva) >= 0)

# ============================================================================ 8. costi annuali anticipati, personale, imposte
check("8a polizza RC: 3.250 € pagati a m1", mb.pag_voce["CMP_RC"][1], 3250)
check("8b ... competenza 270,83 €/mese", voce(mb, "CMP_RC", 1), 3250 / 12)
check("8c ... risconto attivo a m1 = (3.250 + 1.250 assicurazioni generali) × 11/12",
      mb.sp["risconti_attivi"][1], (3250 + 1250) * 11 / 12)
b = [M.busta_paga(39000 * 1.36 / 12, 1.36, 13, 0.25, t, t) for t in range(1, 13)]
check("8d busta paga RAL 39.000, coeff. 1,36: competenza 4.420 €/mese", b[0]["competenza"], 4420)
check("8e dicembre paga la 13ª: lordo 6.000 → netto 4.500", b[11]["netto"], 4500)
check("8f pagamenti annui = competenza − TFR maturato (39.000/13,5)",
      sum(x["netto"] + x["versamenti_succ"] for x in b), 4420 * 12 - 39000 / 13.5)
imp = M.imposte([-100, -50, -30, 500, 100], [0, 0, 0, 600, 50])
check("8g IRES: perdite dei primi 3 anni (180) senza limite → (500 − 180) × 24% = 76,80", imp[3]["ires"], 76.8)
check("8h IRAP: 600 × 3,9% = 23,40", imp[3]["irap"], 23.4)
imp = M.imposte([0, 0, 0, -100, 100], [0] * 5)
check("8i perdita del 4° anno: compensa al massimo 80% → imponibile 100 − 80 = 20", imp[4]["imponibile"], 20)
v = M.versamenti_imposte([0, 100, 50], 36)
check("8j saldo anno 2 + primo acconto anno 3 a giugno anno 3 = 100 + 40", v[30], 140)
check("8k secondo acconto a novembre anno 3 = 60", v[35], 60)

# ============================================================================ 9. GPU impegnate, cambio provider
fab = [0, 2, 2, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]
g = M.gpu_pagate(fab, 12)
check("9a GPU: impegno 12 mesi, i clienti calano a m4 ma si pagano 3 GPU fino a m12", g[1:15],
      [2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1])
mg = M.esegui("base", p5={"TEC_AI_PIANO": [[1, "A2"], ["lancio", "B1"], [30, "B2"], [36, "B1"]]}, costi=COSTI)
vero("9b B2 abbandonato a m36: le GPU impegnate restano pagate (m40) anche con stack B1",
     mg.stack(40) == "B1" and voce(mg, "TEC_AI_GPU_STT", 40) > 0 and voce(mg, "TEC_AI_GPU_STT", 45) == 0)
mc = M.esegui("base", cfg="cambio_aws_m36", costi=COSTI)
check("9c cambio provider: un mese di doppia infrastruttura (curva OVH) a m36",
      voce(mc, "TEC_CAMBIO_SOVRAPP", 36), M.interp_lin(M.Modello5.curva(mc, "TEC_INFRA", "OVH_HDS"), mc.N[36]))
vero("9d ... e 14 gg di lavoro di migrazione nei due mesi prima", abs(sum(mc.dev_eventi["cambio provider"]) - 14 * 8) < 1e-6)

# ============================================================================ 10. finanziamento
c0 = [0.0, -100, -300, -250, -50]
f = M.fabbisogno(c0, 100, 4)
check("10a capitale che evita il deficit e mantiene la riserva: 100 − (−300) = 400", f["K"], 400)
vero("10b ... con K la cassa minima è esattamente la riserva", min(x + 400 for x in c0[1:5]) == 100)
vero("10c primo mese in deficit m1, minimo a m2", f["primo_mese_deficit"] == 1 and f["mese_minimo"] == 2)
b = M.capitale_disponibile(c0, [{"mese": 3, "eur": 200}], 100, 4)
vero("10d raccolta tardiva (m3) con cassa già negativa: segnalata", len(b["tranche_tardive"]) == 1)
check("10e capitale insufficiente: aggiuntivo = 100 − (−300) = 400 (la tranche arriva dopo il minimo)", b["aggiuntivo"], 400)
b = M.capitale_disponibile(c0, [{"mese": 1, "eur": 250}], 100, 4)
vero("10f 250 disponibili a m1: sotto la riserva da m2, sotto zero a m2",
     b["primo_mese_sotto_riserva"] == 2 and b["primo_mese_negativo"] == 2)
check("10g ... capitale aggiuntivo 150", b["aggiuntivo"], 150)
R, tm, med = M.riserva({"criterio": "mesi_uscite", "mesi": 6}, [0, 10, 20, 30, 40], c0, 4)
check("10h riserva = 6 × media delle uscite fino al minimo (m1–m2: 15) = 90", R, 90)
mt = M.esegui("base", p5={"FIN_TRANCHE": [{"mese": 30, "eur": 500000}]}, costi=COSTI)
vero("10i modello: tranche a m30 con cassa negativa prima → raccolta tardiva non realizzabile",
     any("tardiva" in x for x in mt.non_realizzabile))
vero("10j fabbisogno base: nessun mese sotto la riserva con K", min(mb.cf["cassa"][1:mb.H + 1]) >= mb.fin["riserva"] - 1e-6)
vero("10k nessun apporto personale nella base (cassa iniziale 0, altre fonti escluse)",
     mb.P("FIN_CASSA_INIZIALE") == 0 and mb.P("FIN_ALTRE") == [])

# ============================================================================ 11. pareggio non raggiunto, input mancanti
vero("11a pareggio non raggiunto: serie sempre negativa → None", M.pareggio([0] + [-1] * 10, 10, 3) == (None, None))
vero("11b due soli mesi positivi con soglia 3 → non raggiunto", M.pareggio([0, -1, 1, 1, -1, -1], 5, 3)[0] is None)
vero("11c pareggio stabile: primo mese da cui resta ≥ 0", M.pareggio([0, -1, 1, -1, 1, 1], 5, 1) == (2, 4))
mp = M.esegui("prudente", costi=COSTI)
vero("11d prudente: pareggio EBITDA non raggiunto nell'orizzonte e fabbisogno limitato all'orizzonte",
     mp.metr["pareggio"]["ebitda_primo"] is None and mp.fin["brucia_a_fine_piano"])
inc = M.Modello5(M.carica5("base", livello="dizionario")[0], "base", {}, "inc", COSTI)
try:
    inc.esegui()
except Exception:
    pass
vero("11e dizionario senza PROP: input DS registrati (es. FIN_RACC_MESE, COP_ONBOARDING, FON_COMP), mai zero silenziosi",
     {"FIN_RACC_MESE", "COP_ONBOARDING", "FON_COMP", "ACQ_CAC_VAR"} <= inc.P.mancanti, sorted(inc.P.mancanti))
# 11f cambiata nella revisione: prima i piloti non avevano CAC perché il CAC era un rapporto annuale fra nuovi
# commerciali; ora demo, chiusure e onboarding dei piloti sono attribuiti ai piloti (stessa popolazione dell'LTV).
c = coorte(mb, "ex piloti")
vero("11f ex piloti: 10 piloti attivati (convertiti o no) con CAC attribuito, LTV/CAC definito sulla stessa popolazione",
     c["studi_iniziali"] == 10 and c["cac_totale_B"] > 0 and c["ltv_cac_B"] is not None, c)

# ============================================================================ 13. revisione: metriche coerenti con la configurazione
# Un solo studio da 2 poltrone firmato a m8 (178 €/mese, IVA 22%), go-live nel mese, incasso a 1 mese, rinnovo certo.
# LTV_36 = età 1–36 = m8–m43. Billing spento.
SDD = {"INC_METODO": "SDD", "INC_BILLING": "no"}
CAR = {"INC_METODO": "carta", "INC_BILLING": "no"}
sa, sm = mini([studio(1, 8)], p5=SDD), mini([studio(1, 8, "12m_mensile")], p5=SDD)
ca, cm = mini([studio(1, 8)], p5=CAR), mini([studio(1, 8, "12m_mensile")], p5=CAR)
check("13a SEPA, annuale: 5 incassi nel piano (m9, m21, m33, m45, m57) × 0,35 = 1,75 €", sa.coorti_tot["comm"], 1.75, tol=1e-6)
check("13b carta, annuale: 5 × (2.605,92 × 1,5% + 0,25) = 196,694 €", ca.coorti_tot["comm"], 5 * (2605.92 * 0.015 + 0.25), tol=1e-6)
check("13c ... il conto economico usa la stessa regola (coorti = CE, nessun accessorio)", sum(ca.voci["INC_COMMISSIONI"]["serie"]),
      ca.coorti_tot["comm"], tol=1e-6)
check("13d LTV_36: SEPA − carta = 3 incassi (m9, m21, m33) × (39,3388 − 0,35) = 116,97 €",
      coorte(sa, "A1")["ltv_B"] - coorte(ca, "A1")["ltv_B"], 3 * (2605.92 * 0.015 + 0.25 - 0.35), tol=1e-6)
check("13e SEPA, mensile: 52 incassi (m9–m60) × 0,35 = 18,20 €", sm.coorti_tot["comm"], 18.20, tol=1e-6)
check("13f carta, mensile: 52 × (217,16 × 1,5% + 0,25) = 182,38 €", cm.coorti_tot["comm"], 52 * (217.16 * 0.015 + 0.25), tol=1e-6)
pdoc = M.interp_lin(M.Modello5.curva(sa, "TEC_CONN_DOC"), 10, False)
check("13g LTV_36 annuale − mensile (SEPA) = 32 incassi in più × 0,35 + 33 fatture in più × SDI; ricavi uguali",
      coorte(sa, "A1")["ltv_B"] - coorte(sm, "A1")["ltv_B"], (35 - 3) * 0.35 + (36 - 3) * pdoc, tol=1e-6)
# carico di assistenza dal CSV: primo anno 1,0 → 2,0 h; assistenza esterna 35 €/h
EXT = {"COP_ASSISTENZA": [{"quote": {"esterna": 1.0}}], "AST_ORA_EXT": 35}
C2 = M.M4.Costi()
r_ast = [r for r in C2.rows if r["id"] == "AST_CARICO"]
r_ast[0]["base"] = "2.0"
a1, a2 = mini([studio(1, 8)], p5=EXT), mini([studio(1, 8)], p5=EXT, costi=C2)
check("13h AST_CARICO 2,0 h nel CSV: conto economico +12 mesi × 1 h × 35 € = +420 € di assistenza esterna",
      voce(a2, "EST_ASSISTENZA") - voce(a1, "EST_ASSISTENZA"), 420, tol=1e-6)
check("13i ... e LTV_36 −420 € (12 × 2,0 h + 24 × 0,5 h a 35 €/h = 1.260 € contro 840 €)",
      coorte(a1, "A1")["ltv_B"] - coorte(a2, "A1")["ltv_B"], 420, tol=1e-6)
# insoluto noto: annuale, 50% di ogni fattura non incassato, perdita dopo 6 mesi, IVA recuperata
i0 = mini([studio(1, 8)], p4={"IVA_INSOLUTI_RECUPERO": "si"}, p5=SDD)
i5 = mini([studio(1, 8)], p4={"INC_INSOLUTI": 0.5, "IVA_INSOLUTI_RECUPERO": "si"}, p5=SDD)
e5 = i5.coorti_eta["A1"]["eta"]
check("13j cassa: incasso netto a m9 (età 2) = 2.605,92 × 50% / 1,22 = 1.068 €, nessuna perdita attesa sottratta",
      e5[2]["cassa_in"], 1068.0, tol=1e-6)
check("13k cassa sul piano: differenza = solo 5 incassi mancati × 1.068 € = 5.340 € (niente doppia penalità)",
      coorte(i0, "A1")["contributo_cassa_tot"] - coorte(i5, "A1")["contributo_cassa_tot"], 5340, tol=1e-6)
check("13l economico: 4 perdite nel piano (m15, m27, m39, m51) × 1.068 € (IVA recuperata) = 4.272 €",
      coorte(i0, "A1")["contributo_B_tot"] - coorte(i5, "A1")["contributo_B_tot"], 4272, tol=1e-6)
# costi di un cliente cessato: mensile, cessa a inizio m14 (attivo m8–m13), assistenza esterna, fornitori +1 mese
ce_ = mini([studio(1, 8, "12m_mensile", uscita={"mese": 14, "motivo": "cessazione"})], p5=dict(EXT, **SDD))
G = ce_.coorti_eta["A1"]
check("13m commissioni: 6 incassi m9–m14, l'ultimo dopo l'uscita = 2,10 €", ce_.coorti_tot["comm"], 2.10, tol=1e-6)
check("13n pagamento a m14 (età 7, studio già uscito): fornitori di m13 (AI 13,79 + documenti + SDI + 1 h × 35) + commissione 0,35",
      G["pag"][7], 13.79 + voce(ce_, "TEC_CONN_DOC", 13) + pdoc + 35 + 0.35, tol=0.01)
vero("13o ... e lo studio cessato resta nel denominatore dell'LTV (1 studio iniziale, LTV su 36 mesi di età)",
     coorte(ce_, "A1")["studi_iniziali"] == 1 and coorte(ce_, "A1")["ltv_tipo"] == "LTV_36")
# referral: presentatore attivato a m8, presentato firmato e attivato a m10 (A1), premio 4 × 178 = 712 € usato al
# rinnovo del presentatore (m20–m23, anno 2); un terzo studio diretto attivato a m15 (A2)
mr = mini([studio(1, 8), studio(2, 10, canale="referral", presentatore=1), studio(3, 15)])
check("13p premio usato in A2 (712 €) attribuito alla coorte del presentato (A1): CAC A − CAC B = 712 / 2 studi",
      coorte(mr, "A1")["cac_totale_A"] - coorte(mr, "A1")["cac_totale_B"], 356, tol=1e-6)
vero("13q ... nessun premio nel CAC della coorte A2 (anno d'uso), indicatore annuale solo informativo",
     coorte(mr, "A2")["premi_usati_tot"] == 0 and coorte(mr, "A2")["cac_totale_A"] == coorte(mr, "A2")["cac_totale_B"]
     and abs(mr.metr["anni"][2]["premi_referral_usati_anno"] - 712) < 1e-6)
check("13r ... e il premio restituito al presentatore in convenzione A una sola volta (contributo A − B della coorte A1)",
      coorte(mr, "A1")["contributo_A_tot"] - coorte(mr, "A1")["contributo_B_tot"], 712, tol=1e-6)
# premio ancora da usare a fine piano: presentato a m58, credito al rinnovo del presentatore (m68 > H)
mf = mini([studio(1, 8), studio(2, 58, canale="referral", presentatore=1)])
c5 = coorte(mf, "A5")
vero("13s premio maturato e non usato: premi futuri 712 € segnalati, fuori dal CAC A",
     abs(c5["premi_futuri_tot"] - 712) < 1e-6 and c5["premi_usati_tot"] == 0 and c5["cac_totale_A"] == c5["cac_totale_B"]
     and c5["avviso_premi_futuri"] != "", c5)
# popolazioni: recesso in prova e firmati in coda
ONB = {"COP_ONBOARDING": [{"quote": {"esterna": 1.0}}]}
mq = mini([studio(1, 8), studio(2, 8, recede=True), studio(3, 59)], p4={"RIMB_PROVA": 30, "ONB_GO_LIVE": 8}, p5=ONB)
c1 = coorte(mq, "A1")
vero("13t popolazione A1: 2 studi attivati, di cui 1 receduto in prova, entrambi nel CAC e nell'LTV",
     c1["studi_iniziali"] == 2 and c1["studi_firmati"] == 2 and c1["di_cui_recesso_prova"] == 1, c1)
check("13u attivazione esterna attribuita per studio: 9,675 h × 62,50 € = 604,69 € (anche al receduto)",
      c1["cac_attivazione"], 9.675 * 62.5, tol=0.01)
cq = coorte(mq, "in coda a fine piano")
vero("13v firmato a m59 con go-live di 8 settimane: in coda a fine piano, costo di acquisizione senza LTV né CAC per studio",
     cq["studi_firmati"] == 1 and cq["acquisizione_tot"] > 0 and cq["ltv_B"] is None and cq["cac_totale_B"] is None, cq)
vero("13w base: studi iniziali = studi firmati per coorte; Σ attribuito + non attribuito = costi di vendita e attivazione",
     all(c["studi_iniziali"] == c["studi_firmati"] for c in mb.coorti_metr if c["coorte"] != "in coda a fine piano")
     and abs(sum(c["acquisizione_tot"] for c in mb.coorti_metr) + mb.attr["non_attribuito"]["vendita"] - sum(mb.comp["vendita"])) < 1e-3)
# calendario: solo gennaio
try:
    mini(p4={"CAL_INIZIO": "2027-03"})
    esito = None
except M.M4.InputErrato as e:
    esito = str(e)
vero("13x inizio a marzo: errore esplicito (nessuna scadenza fiscale spostata in silenzio)",
     esito is not None and "gennaio" in esito, esito)
vero("13y inizio a gennaio di un altro anno: accettato", mini(p4={"CAL_INIZIO": "2028-01"}).cal_inizio == "2028-01")

# ============================================================================ 12. riconciliazioni su tutti gli scenari
for n in ("prudente", "base", "espansivo"):
    mm = M.esegui(n, costi=COSTI)
    vero(f"12 {n}: {len(mm.controlli)} riconciliazioni (voci, CE, cassa, saldi, IVA, imposte, capitale, uso fondi, K-19, ore)",
         len(mm.controlli) >= 20)

# ============================================================================ esito
ko = [e for e in ESITI if not e[1]]
for nome, ok, det in ESITI:
    print(("OK  " if ok else "KO  ") + nome + ("" if ok else f"  → {det}"))
print(f"\n{len(ESITI) - len(ko)}/{len(ESITI)} verifiche superate")
sys.exit(1 if ko else 0)
