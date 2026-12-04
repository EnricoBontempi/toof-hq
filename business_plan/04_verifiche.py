#!/usr/bin/env python3
"""Verifiche del passo 4: casi con risultati attesi calcolati a mano (indipendenti dal codice),
combinazioni non supportate, input mancanti e sensibilità.

Uso:  python3 business_plan/04_verifiche.py        (esce con codice 1 se una verifica fallisce)

Convenzioni dei casi (salvo diversa indicazione): prezzo 89 €/poltrona/mese, IVA 22%, incasso a 30 giorni
(= mese successivo), nessuna perdita, go-live nello stesso mese della firma, capacità illimitata.
Studio da 2 poltrone: 178 €/mese; anno = 2.136 € + IVA 469,92 = 2.605,92 €.
"""
import importlib.util, os, sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("modello", os.path.join(HERE, "04_modello.py"))
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)

ANN = {"id": "12m_annuale", "durata": 12, "fatturazione": 12, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 1.0}
MEN = {"id": "12m_mensile", "durata": 12, "fatturazione": 1, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 0.0}
TRI_POST = {"id": "12m_trim_post", "durata": 12, "fatturazione": 3, "scadenza": "posticipata", "maggiorazione": 0.0, "quota": 0.0}
UNO = {"id": "1m_mensile", "durata": 1, "fatturazione": 1, "scadenza": "anticipata", "maggiorazione": 0.0, "quota": 0.0}
NESSUNA = {"inizio": 1, "iniziale": 0, "crescita": 0, "tetto": 0}
COSTI = M.Costi()
ESITI = []


def caso(nome, noti=(), contratti=(ANN, MEN, TRI_POST, UNO), **kw):
    base = dict(CAL_ORIZZONTE=24, PIL_N=0, ACQ_RAMPA=NESSUNA, ONB_GO_LIVE=0, ONB_CAPACITA="illimitata",
                REN_TASSO=1.0, CES_ANNUA=0.0, CHURN_MENS=0.0, RIMB_PROVA=0, RIMB_PROVA_QUOTA=0.0, INC_INSOLUTI=0.0,
                REF_QUOTA=0.0, SRV_FEA="diretto", CON_MIX=[dict(c) for c in contratti])
    base.update(kw)
    base["STUDI_NOTI"] = [dict(n) for n in noti]
    return M.Modello(M.carica_input(None, sovrascrivi=base), COSTI, nome).esegui(coorti=False)


def studio(i, dim=2, firma=1, contratto="12m_annuale", **kw):
    return dict(id=i, dimensione=dim, firma=firma, contratto=contratto, **kw)


S = lambda m, k: [r[k] for r in m.righe]
T = lambda m, k: sum(S(m, k))


def check(nome, ottenuto, atteso, tol=0.01):
    if isinstance(atteso, (list, tuple)):
        ok = len(ottenuto) == len(atteso) and all(abs(a - b) <= tol for a, b in zip(ottenuto, atteso))
    else:
        ok = abs(ottenuto - atteso) <= tol
    ESITI.append((nome, ok, "" if ok else f"ottenuto {ottenuto}, atteso {atteso}"))


def vero(nome, cond, det=""):
    ESITI.append((nome, bool(cond), "" if cond else det))


def solleva(nome, exc, **kw):
    try:
        caso(nome, **kw)
        ESITI.append((nome, False, f"nessuna eccezione {exc.__name__}"))
    except exc as e:
        ESITI.append((nome, True, ""))
        return str(e)


# ---------------------------------------------------------------- 1. annuale anticipato: ciclo completo e rinnovo
m = caso("annuale", [studio("A")])
check("1a fatture: 2.136 € in m1 e m13", [S(m, "fatturato_netto")[i] for i in (0, 12)], [2136, 2136])
check("1b fatture: nessuna altra fattura", T(m, "fatturato_netto"), 4272)
check("1c IVA vendite 469,92 € a fattura", S(m, "iva_vendite_netta")[0], 469.92)
check("1d incassi lordi in m2 e m14", [S(m, "incassi")[i] for i in (1, 13)], [2605.92, 2605.92])
check("1e ricavi 178 €/mese per 24 mesi", S(m, "ricavi_totali"), [178] * 24)
check("1f risconti fine m1, m12, m13, m24", [S(m, "risconti_passivi")[i] for i in (0, 11, 12, 23)], [1958, 0, 1958, 0])
check("1g crediti non scaduti fine m1 / m2", [S(m, "crediti_non_scaduti")[i] for i in (0, 1)], [2605.92, 0])
check("1h scadenza e rinnovo in m13", [S(m, "scadenze")[12], S(m, "rinnovi")[12]], [1, 1])
check("1i MRR 178, ARR 2.136, ARPA 178", [S(m, "mrr")[5], S(m, "arr")[5], S(m, "arpa_paganti")[5], S(m, "arpa_commerciale")[5]], [178, 2136, 178, 178])
m = caso("annuale_18", [studio("A")], CAL_ORIZZONTE=18)
check("1j orizzonte 18: ricavi 18 × 178, nessun ricavo oltre il piano", T(m, "ricavi_totali"), 3204)
check("1k orizzonte 18: risconti finali 6 × 178", m.saldi["risconti_passivi (anticipi per servizio futuro)"], 1068)
m = caso("annuale_no_rinnovo", [studio("A")], REN_TASSO=0.0)
check("1l mancato rinnovo in m13, nessuna fattura di rinnovo", [S(m, "uscite_mancato_rinnovo")[12], T(m, "fatturato_netto")], [1, 2136])

# ---------------------------------------------------------------- 2. impegno annuale fatturato mensilmente
m = caso("mensile", [studio("A", contratto="12m_mensile")])
check("2a 24 fatture da 178 €", [T(m, "fatture_n"), S(m, "fatturato_netto")[7]], [24, 178])
check("2b ricavi identici all'annuale", S(m, "ricavi_totali"), [178] * 24)
check("2c nessun risconto a fine mese", max(S(m, "risconti_passivi")), 0)
check("2d incasso di 217,16 € dal secondo mese", S(m, "incassi")[1:4], [217.16] * 3)
check("2e MRR uguale all'annuale", S(m, "mrr")[9], 178)
m = caso("mensile_cess", [studio("A", contratto="12m_mensile", uscita={"mese": 7, "motivo": "cessazione"})])
check("2f cessazione in m7, residui non fatturati: 6 fatture, ricavi 1.068", [T(m, "fatture_n"), T(m, "ricavi_totali")], [6, 1068])
m = caso("mensile_cess_res", [studio("A", contratto="12m_mensile", uscita={"mese": 7, "motivo": "cessazione"})],
         CON_RESIDUO="fatturati", CON_RESIDUO_INSOLUTI=0.0)
check("2g residui fatturati: canoni residui 6 × 178 in m7", [S(m, "canoni_residui")[6], T(m, "ricavi_totali")], [1068, 2136])
m = caso("annuale_cess", [studio("A", uscita={"mese": 7, "motivo": "cessazione"})])
check("2h annuale, cessazione m7, nessun rimborso: canone non goduto trattenuto", [S(m, "ricavi_residui_cessazione")[6], T(m, "ricavi_totali"), T(m, "rimborsi")], [1068, 2136, 0])
m = caso("annuale_cess_pq", [studio("A", uscita={"mese": 7, "motivo": "cessazione"})], RIMB_REGOLA="pro_quota")
check("2i annuale, cessazione m7, rimborso pro quota: nota 1.068 + IVA", [T(m, "note_credito_netto"), S(m, "rimborsi")[6], T(m, "ricavi_totali")], [1068, 1302.96, 1068])
m = caso("trim_post", [studio("A", contratto="12m_trim_post")], CAL_ORIZZONTE=12)
check("2j trimestrale posticipata: fatture in m3/6/9/12 da 534 €", [S(m, "fatturato_netto")[i] for i in (0, 2, 5, 11)], [0, 534, 534, 534])
check("2k fatture da emettere fine m1, m2, m3", S(m, "fatture_da_emettere")[:3], [178, 356, 0])
# la frequenza di pagamento non decide le uscite
rampa = {"inizio": 1, "iniziale": 20, "crescita": 0, "tetto": 20}
ma = caso("freq_A", ACQ_RAMPA=rampa, CES_ANNUA=0.1, REN_TASSO=0.8, CAL_ORIZZONTE=36)
mm = caso("freq_M", ACQ_RAMPA=rampa, CES_ANNUA=0.1, REN_TASSO=0.8, CAL_ORIZZONTE=36,
          contratti=(dict(ANN, quota=0.0), dict(MEN, quota=1.0)))
vero("2l stessi studi attivi con fatturazione annuale e mensile", S(ma, "studi_serviti") == S(mm, "studi_serviti"))
check("2m stessi ricavi maturati di canone (diversa la cassa)", T(ma, "canone_netto") - T(mm, "canone_netto"), 0)
vero("2n incassi diversi", abs(T(ma, "incassi") - T(mm, "incassi")) > 1000)

# ---------------------------------------------------------------- 3. piloti
mix2 = {"1": 0.0, "2": 1.0, "3": 0.0}
m = caso("pil_gratis", PIL_N=2, PIL_INIZIO=1, PIL_DURATA=3, PIL_PREZZO=0.0, PIL_CONV=0.5, CLI_MIX=mix2, CAL_ORIZZONTE=12)
check("3a pilota gratuito: 2 serviti, 0 paganti, ricavi 0 in m1–m3",
      [S(m, "studi_serviti")[2], S(m, "studi_paganti")[2], sum(S(m, "ricavi_totali")[:3])], [2, 0, 0])
check("3b visite dei piloti gratuiti (2 × 224)", S(m, "visite")[0], 448)
check("3c m4: 1 conversione, 1 uscita per mancata conversione",
      [S(m, "conversioni_pilota")[3], S(m, "uscite_pilota_non_convertito")[3]], [1, 1])
check("3d convertito: fattura annuale in m4, ricavi 178 da m4", [S(m, "fatturato_netto")[3], S(m, "ricavi_totali")[3]], [2136, 178])
check("3e acquisiti una volta: 2 attivazioni pilota, 0 commerciali, 1 nuovo pagante",
      [T(m, "attivazioni_pilota"), T(m, "attivazioni"), T(m, "nuovi_paganti")], [2, 0, 1])
m = caso("pil_50", PIL_N=2, PIL_INIZIO=1, PIL_DURATA=3, PIL_PREZZO=0.5, PIL_CONV=1.0, CLI_MIX=mix2, CAL_ORIZZONTE=12)
check("3f pilota al 50%: ricavi 178/mese (2 × 89), sconto pilota 178/mese", [S(m, "ricavi_totali")[1], S(m, "sconto_pilota")[1]], [178, 178])
check("3g pilota al 50% che converte: nuovo pagante all'avvio del pilota, non alla conversione",
      [S(m, "nuovi_paganti")[0], S(m, "nuovi_paganti")[3]], [2, 0])

# ---------------------------------------------------------------- 4. coda di onboarding
m = caso("coda", [studio(f"Q{i}", firma=1) for i in range(5)], ONB_GO_LIVE=3, ONB_CAPACITA=[[1, 2]], CAL_ORIZZONTE=12)
check("4a go-live 3 settimane = 1 mese; capacità 2/mese: attivazioni m2–m4", S(m, "attivazioni")[:5], [0, 2, 2, 1, 0])
check("4b in attesa a fine mese", S(m, "in_attesa")[:5], [5, 3, 1, 0, 0])
check("4c pronti ma in coda per capacità", S(m, "in_coda_oltre_standard")[:4], [0, 3, 1, 0])
check("4d nessun ricavo prima dell'attivazione", S(m, "ricavi_totali")[:4], [0, 356, 712, 890])
vero("4e nessuno perso né duplicato", len(m.studi) == 5 and S(m, "studi_serviti")[-1] == 5)

# ---------------------------------------------------------------- 5. cessazione e mancato rinnovo senza doppia uscita
noti = [studio(f"C{i}", dim=1, uscita={"mese": 6, "motivo": "cessazione"} if i < 2 else None) for i in range(10)]
for n in noti:
    if n["uscita"] is None:
        del n["uscita"]
m = caso("cess_rinn", noti, REN_TASSO=0.5)
check("5a 2 cessazioni in m6, 8 a scadenza, 4 rinnovi, 4 mancati rinnovi",
      [S(m, "uscite_cessazione")[5], S(m, "scadenze")[12], S(m, "rinnovi")[12], S(m, "uscite_mancato_rinnovo")[12]], [2, 8, 4, 4])
check("5b 6 uscite in totale, 4 studi serviti", [T(m, "uscite_totali"), S(m, "studi_serviti")[12]], [6, 4])
m = caso("tassi", [studio(f"T{i}", dim=1 + i % 3) for i in range(99)], CES_ANNUA=0.1, REN_TASSO=0.8, CAL_ORIZZONTE=13)
c, r = sum(S(m, "uscite_cessazione")), S(m, "uscite_mancato_rinnovo")[12]
check("5d cessazioni nell'anno ≈ 99 × 10% (±1 per dimensione)", c, 9.9, tol=3)
check("5e mancati rinnovi ≈ 20% dei sopravvissuti (±1 per dimensione)", r, 0.2 * (99 - c), tol=3)
check("5f sopravvissuti = 99 × 0,9 × 0,8 (±3)", S(m, "studi_serviti")[12], 99 * 0.9 * 0.8, tol=3)
vero("5g nessuno esce due volte", len({s.id for s in m.studi if s.uscita}) == T(m, "uscite_totali"))
m = caso("mensile_churn", [studio(f"U{i}", dim=1, contratto="1m_mensile") for i in range(100)], CHURN_MENS=0.1, CAL_ORIZZONTE=3)
check("5h impegno di 1 mese: 10 disdette in m2, nessuna cessazione o rinnovo annuale",
      [S(m, "uscite_disdetta_mensile")[1], T(m, "uscite_cessazione"), T(m, "scadenze")], [10, 0, 0])

# ---------------------------------------------------------------- 6. referral
P = studio("P")
R = lambda i, f: studio(i, dim=1, firma=f, canale="referral", presentatore="P")
ref = dict(RIMB_PROVA=30)  # decorrenza a fine prova: maturazione = attivazione + 1
m = caso("ref1", [P, R("R1", 3)], **ref)
pres = lambda m: [r["canone_netto"] - 89 * (r["studi_serviti"] - 1) for r in m.righe]  # P: i presentati sono da 1 poltrona, senza sconti
check("6a 1 referral: matura in m4", [S(m, "ref_maturati_n")[3], S(m, "ref_maturati_mesi")[3]], [1, 4])
check("6b canone già pagato: credito al rinnovo, fattura m13 = 8 × 178", S(m, "fatturato_netto")[12], 1424)
check("6c banca: m13–m16 gratuiti, poi 178", pres(m)[12:18], [0, 0, 0, 0, 178, 178])
check("6d premio utilizzato 712 € = 4 mensilità", [T(m, "ref_utilizzati_eur"), T(m, "sconto_referral")], [712, 712])
m = caso("ref_fin", [P, R("R1", 3)], REF_SOVRAPPOSIZIONE="finestre", **ref)
check("6e finestre: un terzo per 12 mesi (59,33 €), stesso totale", [pres(m)[12], pres(m)[23], T(m, "sconto_referral")], [118.67, 118.67, 712])
check("6f finestre: fattura di rinnovo 1.424", S(m, "fatturato_netto")[12], 1424)
m3 = caso("ref3", [P, R("R1", 3), R("R2", 4), R("R3", 5), R("R4", 6)], **ref)
check("6g tre referral: anno gratuito, nessuna fattura di rinnovo per P", [S(m3, "periodi_gratuiti")[12], sum(pres(m3)[12:24])], [1, 0])
check("6h quarto referral nei 12 mesi escluso dal tetto", [T(m3, "ref_maturati_n"), T(m3, "ref_esclusi_tetto_n")], [3, 1])
vero("6i P gratuito resta servito e genera utilizzo", all(r["studi_gratuiti"] == 1 for r in m3.righe[12:24])
     and S(m3, "visite")[12] == S(m3, "visite")[11])
m = caso("ref_rimb", [P, R("R1", 3)], REF_APPLICAZIONE="rimborso", **ref)
check("6j rimborso: nota di credito 712 + IVA e uscita in m4", [S(m, "nc_referral")[3], S(m, "rimborsi")[3]], [-712, 868.64])
check("6k rimborso: rinnovo pieno 2.136", S(m, "fatturato_netto")[12], 2136)
m = caso("ref_pror", [P, R("R1", 3)], REF_APPLICAZIONE="proroga", **ref)
check("6l proroga: nessuna fattura in m13, rinnovo in m17", [S(m, "fatturato_netto")[12], S(m, "fatturato_netto")[16], S(m, "scadenze")[16]], [0, 2136, 1])
check("6m proroga: m13–m16 gratuiti", pres(m)[12:17], [0, 0, 0, 0, 178])
m = caso("ref_succ", [studio("P", contratto="12m_mensile"), R("R1", 3)], REF_APPLICAZIONE="fatture_successive", **ref)
check("6n fatture successive (P mensile): premio maturato in m4 usato già sulla fattura di m4: m4–m7 gratuiti", pres(m)[2:9], [178, 0, 0, 0, 0, 178, 178])
m = caso("ref_cr_mens", [studio("P", contratto="12m_mensile"), R("R1", 3)], **ref)
check("6o credito al rinnovo (P mensile): gratuiti m13–m16", pres(m)[11:17], [178, 0, 0, 0, 0, 178])
m = caso("ref_prova", [P, dict(R("R1", 3), recede=True)], **ref)
check("6p presentato che recede in prova: nessun premio", [T(m, "ref_maturati_n"), T(m, "ref_annullati_n")], [0, 1])
m = caso("ref_catena", ACQ_RAMPA={"inizio": 1, "iniziale": 5, "crescita": 0, "tetto": 5}, REF_QUOTA=1.0, CAL_ORIZZONTE=3)
check("6q nessuna catena nello stesso mese: in m1 nessun presentatore idoneo", [S(m, "firmati_referral")[0], S(m, "referral_non_assegnati")[0], S(m, "firmati_referral")[1]], [0, 5, 5])

# ARPA con un cliente reso gratuito dal referral: la popolazione del numeratore e del denominatore coincide.
# m3: P (2 poltrone) ha 3 premi → gratuito in m13–m24; R1–R4 da 1 poltrona pagano 89. In m14: commerciali 5, paganti 4.
r14 = m3.righe[13]
check("6r ARPA: clienti commerciali 5 (P gratuito incluso), paganti 4", [r14["clienti_commerciali"], r14["studi_paganti"]], [5, 4])
check("6s ARPA commerciale = 356 / 5; ARPA lordo = (356 + 178) / 5; ARPA paganti = 356 / 4",
      [r14["arpa_commerciale"], r14["arpa_lordo"], r14["arpa_paganti"]], [71.2, 106.8, 89])
check("6t MRR lordo referral − MRR = sconto referral del mese", r14["mrr_lordo_referral"] - r14["mrr"], r14["sconto_referral"])
mp = caso("arpa_pilota", PIL_N=2, PIL_INIZIO=1, PIL_DURATA=3, PIL_PREZZO=0.0, PIL_CONV=1.0, CLI_MIX=mix2, CAL_ORIZZONTE=6)
check("6u piloti gratuiti esclusi dai clienti commerciali e dall'ARPA lordo", [mp.righe[1]["clienti_commerciali"], mp.righe[1]["arpa_lordo"],
      mp.righe[4]["clienti_commerciali"], mp.righe[4]["arpa_lordo"]], [0, 0, 2, 178])

# ---------------------------------------------------------------- 7. decadenza e cliente gratuito
m = caso("dec_perso", [studio("P", uscita={"mese": 10, "motivo": "cessazione"}), R("R1", 3)], **ref)
check("7a presentatore cessa con 4 mesi in banca: credito perso 712 €", [T(m, "ref_decaduti_mesi"), T(m, "ref_decaduti_eur"), T(m, "ref_utilizzati_eur")], [4, 712, 0])
m = caso("dec_rimb", [studio("P", uscita={"mese": 10, "motivo": "cessazione"}), R("R1", 3)], REF_DECADENZA="rimborsato", **ref)
check("7b decadenza rimborsata: nota 712 + IVA in m10", [S(m, "rimborso_decadenza_referral")[9], S(m, "rimborsi")[9]], [-712, 868.64])
m = caso("dec_resid", [P, R("R1", 3)], CAL_ORIZZONTE=12, **ref)
check("7c fine piano prima del rinnovo: 4 mesi residui = 712 €", [m.saldi["premi_referral_residui_mesi"], m.saldi["premi_referral_residui_eur"]], [4, 712])

# ---------------------------------------------------------------- 8. servizi inclusi, rifatturati e diretti (prezzi dal CSV)
uno = [studio("S")]
m = caso("fea_consumo", uno, SRV_FEA="consumo", CAL_ORIZZONTE=3)
check("8a FEA rifatturata: 224 × 0,19 × 1,10 = 46,816 €/mese", [S(m, "ricavi_fea")[0], S(m, "firme_fea_toof")[0]], [46.816, 42.56], tol=0.001)
check("8b FEA: fattura accessori con IVA, incassata il mese dopo", [S(m, "incassi")[1] - 2605.92], [46.816 * 1.22], tol=0.001)
m = caso("fea_incluso", uno, SRV_FEA="incluso", CAL_ORIZZONTE=3)
check("8c FEA inclusa: nessun ricavo, volume a carico di Toof", [T(m, "ricavi_fea"), S(m, "firme_fea_toof")[0]], [0, 42.56])
m = caso("fea_diretto", uno, SRV_FEA="diretto", SRV_WA="diretto", CAL_ORIZZONTE=3)
check("8d FEA e WhatsApp diretti: nessun ricavo, volumi a carico dello studio",
      [T(m, "ricavi_accessori"), S(m, "firme_fea_toof")[0], S(m, "firme_fea_studio")[0], S(m, "msg_wa_studio")[0]], [0, 0, 42.56, 481.6])
m = caso("wa_consumo", uno, SRV_WA="consumo", SRV_FEA="diretto", SRV_CONSERV="consumo", CAL_ORIZZONTE=3)
check("8e WhatsApp rifatturato 8,88 €; conservazione 1,00 € (scaglione a 10)", [S(m, "ricavi_wa")[0], S(m, "ricavi_conserv")[0]], [8.88, 1.0])
m = caso("addon_mig", uno, SRV_WA="addon", SRV_WA_PREZZO=15.0, SRV_MIG="pagamento", SRV_MIG_PREZZO=300.0, CAL_ORIZZONTE=3)
check("8f add-on 15 €/mese e migrazione 300 € una tantum", [S(m, "ricavi_wa")[1], T(m, "ricavi_migrazione")], [15, 300])

m = caso("fea_wholesale", uno, SRV_FEA="consumo", SRV_FEA_WHOLESALE_DAL=3, CAL_ORIZZONTE=4)
check("8g FEA: Openapi 1,10 €/firma in m1–m2, wholesale 0,70 dal mese scelto (non per soglia di studi)",
      S(m, "ricavi_fea"), [46.816, 46.816, 224 * 0.19 * 0.70, 224 * 0.19 * 0.70], tol=0.001)
check("8h FEA: tariffa unica per costo e rifatturazione", [m.fea_unit(2), m.fea_unit(3)], [1.10, 0.70])
m = caso("fea_200", [studio(f"F{i}") for i in range(250)], SRV_FEA="consumo", CAL_ORIZZONTE=2)
check("8i FEA con 250 studi e nessuna scelta wholesale: resta 1,10 €/firma", S(m, "ricavi_fea")[0] / 250, 46.816, tol=0.001)
solleva("8j SRV_FEA_WHOLESALE_DAL non valido → errore", M.InputErrato, SRV_FEA_WHOLESALE_DAL="200 studi")

# ---------------------------------------------------------------- 9. insoluto, rimborso e saldi di fine piano
m = caso("insoluto", uno, INC_INSOLUTI=0.1, CAL_ORIZZONTE=12)
check("9a insoluto 10%: incasso 2.345,33 e scaduto 260,59 in m2", [S(m, "incassi")[1], S(m, "crediti_scaduti")[1]], [2345.33, 260.59])
check("9b perdita definitiva in m8, ricavi invariati", [S(m, "perdite_crediti")[7], S(m, "crediti_scaduti")[7], T(m, "ricavi_totali")], [260.59, 0, 2136])
m = caso("insoluto_iva", uno, INC_INSOLUTI=0.1, IVA_INSOLUTI_RECUPERO="si", CAL_ORIZZONTE=12)
check("9c IVA recuperabile sulla perdita (opzione DV)", T(m, "iva_recuperabile_perdite"), 260.592 * 22 / 122)
m = caso("prova_rimb", [dict(studio("S"), recede=True)], RIMB_PROVA=30, INC_GIORNI=0, CAL_ORIZZONTE=4)
check("9d recesso in prova, già incassato: rimborso 2.605,92 in m2, ricavi netti 0",
      [S(m, "incassi")[0], S(m, "rimborsi")[1], S(m, "storni_prova")[1], T(m, "ricavi_totali"), S(m, "uscite_recesso_prova")[1]], [2605.92, 2605.92, -178, 0, 1])
m = caso("prova_nonincassato", [dict(studio("S"), recede=True)], RIMB_PROVA=30, CAL_ORIZZONTE=4)
check("9e recesso prima dell'incasso: nessun incasso né rimborso", [T(m, "incassi"), T(m, "rimborsi"), T(m, "ricavi_totali")], [0, 0, 0])
m = caso("fine_piano", [studio("S", firma=6)], CAL_ORIZZONTE=6)
check("9f fine piano: risconti 11 × 178 e credito non scaduto 2.605,92",
      [m.saldi["risconti_passivi (anticipi per servizio futuro)"], m.saldi["crediti_non_scaduti"], T(m, "ricavi_totali")], [1958, 2605.92, 178])

# ---------------------------------------------------------------- 10. riconciliazioni su combinazioni complete
combos = {
    "contratti_misti": dict(contratti=(dict(ANN, quota=0.5), dict(MEN, quota=0.2), dict(TRI_POST, quota=0.2), dict(UNO, quota=0.1))),
    "finestre_rinnovo": dict(REF_SOVRAPPOSIZIONE="finestre"),
    "proroga": dict(REF_APPLICAZIONE="proroga"),
    "rimborso_ref": dict(REF_APPLICAZIONE="rimborso"),
    "decadenza_rimb_pq": dict(REF_DECADENZA="rimborsato", RIMB_REGOLA="pro_quota"),
    "residui_fatturati": dict(CON_RESIDUO="fatturati", CON_RESIDUO_INSOLUTI=0.5),
    "illimitato": dict(REF_TETTO="illimitato", REF_QUOTA=0.4),
    "attivazioni_desiderate": dict(ACQ_SIGNIFICATO="attivazioni_desiderate"),
    "lancio_premio": dict(SCO_LANCIO={"pct": 0.3, "mesi": 6, "da": 1, "a": 24},
                          REF_PREMIO_PRESENTATO={"pct": 0.5, "mesi": 3}, REF_DECORRENZA="permanenza", REF_PERMANENZA_MESI=3),
}
gen = dict(ACQ_RAMPA={"inizio": 2, "iniziale": 10, "crescita": 0.05, "tetto": 40}, CES_ANNUA=0.05, REN_TASSO=0.8,
           CHURN_MENS=0.03, RIMB_PROVA=30, RIMB_PROVA_QUOTA=0.1, INC_INSOLUTI=0.02, REF_QUOTA=0.2, ONB_GO_LIVE=3,
           ONB_CAPACITA=[[1, 12]], PIL_N=10, PIL_INIZIO=1, PIL_DURATA=2, PIL_PREZZO=0.5, PIL_CONV=0.7, CAL_ORIZZONTE=48)
for nome, kw in combos.items():
    try:
        m = caso(nome, **{**gen, **kw})
        vero(f"10 riconciliazioni: {nome} ({len(m.controlli)} controlli)", True)
    except AssertionError as e:
        vero(f"10 riconciliazioni: {nome}", False, str(e))
m = caso("desiderate", ACQ_SIGNIFICATO="attivazioni_desiderate", ACQ_RAMPA={"inizio": 3, "iniziale": 5, "crescita": 0, "tetto": 5},
         ONB_GO_LIVE=3, ONB_CAPACITA=[[1, 3]], CAL_ORIZZONTE=6)
check("10a attivazioni desiderate 5/mese da m3: firme da m2; capacità 3 → coda che cresce di 2 al mese",
      [S(m, "contratti_firmati")[1], S(m, "attivazioni_desiderate")[2], S(m, "attivazioni")[2], S(m, "in_attesa")[2], S(m, "in_attesa")[3]], [5, 5, 3, 7, 9])
imb = [{"canale": "diretto", "contatti": {"inizio": 1, "iniziale": 100, "crescita": 0, "tetto": 100}, "conv_demo": 0.5,
        "conv_cliente": 0.2, "ritardo_demo": 0, "ritardo_chiusura": 1}]
m = caso("imbuto", ACQ_MODO="imbuto", CAN_IMBUTO=imb, CAN_CAPACITA_DEMO=[[1, 30]], CAL_ORIZZONTE=4)
check("10b imbuto: 50 demo richieste, 30 svolte, coda +20/mese, 6 contratti dal mese 2",
      [S(m, "demo_richieste")[0], S(m, "demo_svolte")[0], S(m, "coda_demo")[1], S(m, "contratti_firmati")[0], S(m, "contratti_firmati")[1]], [50, 30, 40, 0, 6])

# coorti: flussi per coorte riconciliati con i totali (controllo interno con coorti attive)
for nome in ("contratti_misti", "rimborso_ref", "decadenza_rimb_pq"):
    try:
        m = M.Modello(M.carica_input(None, sovrascrivi={**dict(CAL_ORIZZONTE=24, PIL_N=0, ONB_GO_LIVE=0, ONB_CAPACITA="illimitata",
            CHURN_MENS=0.0, SRV_FEA="diretto", STUDI_NOTI=[], CON_MIX=[dict(c) for c in (ANN, MEN, TRI_POST, UNO)]),
            **gen, **combos[nome].get("kw", {}), **{k: v for k, v in combos[nome].items() if k != "contratti"},
            **({"CON_MIX": [dict(c) for c in combos[nome]["contratti"]]} if "contratti" in combos[nome] else {})}), COSTI, nome).esegui(coorti=True)
        vero(f"10c coorti riconciliate: {nome} ({len(m.controlli)} controlli)", any("coorti" in c[0] for c in m.controlli))
    except AssertionError as e:
        vero(f"10c coorti riconciliate: {nome}", False, str(e))

# ---------------------------------------------------------------- 11. sensibilità sullo scenario base
def scen(nome="base", **kw):
    return M.Modello(M.carica_input(nome, sovrascrivi=kw), COSTI, nome).esegui(coorti=False)

b = scen()
p = scen(PRZ_POLTRONA=89 * 1.1)
check("11a prezzo +10%: ricavi di canone +10%", T(p, "ricavi_canoni") / T(b, "ricavi_canoni"), 1.1, tol=1e-9)
vero("11b prezzo: clienti invariati", S(p, "studi_serviti") == S(b, "studi_serviti"))
check("11c prezzo: ricavi FEA invariati", T(p, "ricavi_fea") - T(b, "ricavi_fea"), 0)
x = scen(CLI_MIX={"1": 0.1, "2": 0.5, "3": 0.4})
vero("11d mix verso 3 poltrone: più poltrone e MRR, studi quasi invariati",
     S(x, "poltrone")[-1] > S(b, "poltrone")[-1] and S(x, "mrr")[-1] > S(b, "mrr")[-1]
     and abs(S(x, "studi_serviti")[-1] - S(b, "studi_serviti")[-1]) <= 6)
a = scen(ACQ_RAMPA={"inizio": 9, "iniziale": 8, "crescita": 0.06, "tetto": 100}, ONB_CAPACITA="illimitata")
a1 = scen(ONB_CAPACITA="illimitata")
check("11e acquisizioni ×2 (capacità illimitata): contratti ×2 (±1 per mese)", T(a, "contratti_firmati") - 2 * T(a1, "contratti_firmati"), 0, tol=60)
vero("11f acquisizioni: ricavi maggiori", T(a, "ricavi_totali") > 1.8 * T(a1, "ricavi_totali"))
r = scen(REN_TASSO=0.95)
primo = next(i for i, x in enumerate(S(b, "scadenze")) if x)
vero("11g rinnovo 95%: identico fino alla prima scadenza, poi più studi",
     S(r, "studi_serviti")[:primo] == S(b, "studi_serviti")[:primo] and S(r, "studi_serviti")[-1] > S(b, "studi_serviti")[-1])
q = scen(REF_QUOTA=0.2)
vero("11h quota referral doppia: stessi contratti totali, più referral, più premi, meno ricavi di canone",
     S(q, "contratti_firmati") == S(b, "contratti_firmati") and T(q, "firmati_referral") > T(b, "firmati_referral")
     and T(q, "ref_utilizzati_eur") > T(b, "ref_utilizzati_eur") and T(q, "canone_netto") < T(b, "canone_netto"))
nr = scen(REF_ATTIVO=False)
check("11i referral spento: nessun premio", T(nr, "ref_utilizzati_eur") + T(nr, "sconto_referral"), 0)

# ---------------------------------------------------------------- 12. combinazioni non supportate e input errati
solleva("12a proroga + finestre → non supportata", M.NonSupportato, REF_APPLICAZIONE="proroga", REF_SOVRAPPOSIZIONE="finestre")
solleva("12b tetto referral in € → non supportato", M.NonSupportato, REF_TETTO="1000 €")
solleva("12c fatturazione alla firma → non supportata", M.NonSupportato, INC_DECORRENZA="firma")
solleva("12d rinnovo con passaggio al mensile → non supportato", M.NonSupportato, CON_RINNOVO="passaggio_mensile")
solleva("12e variazione di poltrone al rinnovo → non supportata", M.NonSupportato, EXP_POLT=0.05)
solleva("12f mix che non somma a 100% → errore", M.InputErrato, CLI_MIX={"1": 0.3, "2": 0.6, "3": 0.2})
solleva("12g quota «3+» → errore", M.InputErrato, CLI_MIX={"1": 0.23, "2": 0.51, "3+": 0.26})
solleva("12h fatturazione annuale con impegno di 1 mese → errore", M.InputErrato,
        contratti=({"id": "x", "durata": 1, "fatturazione": 12, "scadenza": "anticipata", "maggiorazione": 0, "quota": 1},))
solleva("12i due modi di acquisizione → errore", M.InputErrato, ACQ_MODO="entrambe")
solleva("12j recessi in prova senza periodo di prova → errore", M.InputErrato, RIMB_PROVA_QUOTA=0.1)

# ---------------------------------------------------------------- 13. input mancanti (DS)
d = M.Modello(M.carica_input(None), COSTI, "dizionario").esegui(coorti=False)
vero("13a dizionario di 02: risultato bloccato, input mancanti elencati",
     d.P.gruppi_bloccati() == {"tutti"} and {"ACQ_RAMPA", "REN_TASSO", "PIL_CONV"} <= d.P.mancanti)
i = M.Modello(M.carica_input("base", sovrascrivi={"INC_INSOLUTI": {"n": "DS"}}), COSTI, "x").esegui(coorti=False)
vero("13b solo INC_INSOLUTI mancante: bloccata la cassa, non clienti e ricavi", i.P.gruppi_bloccati() == {"cassa"}
     and M.bloccata("incassi", {"cassa"}) and not M.bloccata("ricavi_totali", {"cassa"}) and not M.bloccata("studi_serviti", {"cassa"}))
u = M.Modello(M.carica_input("base", sovrascrivi={"CHURN_MENS": {"n": "DS"}}), COSTI, "x").esegui(coorti=False)
vero("13c un DS non usato (CHURN_MENS senza contratti mensili) non blocca", not u.P.mancanti)

# ---------------------------------------------------------------- esito
ko = [e for e in ESITI if not e[1]]
for nome, ok, det in ESITI:
    print(("OK  " if ok else "KO  ") + nome + (f" — {det}" if det else ""))
print(f"\n{len(ESITI) - len(ko)} verifiche superate su {len(ESITI)}")
sys.exit(1 if ko else 0)
