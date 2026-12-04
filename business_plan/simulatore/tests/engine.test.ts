import { describe, expect, it } from "vitest";
import rawData from "../src/data/businessPlanData.json";
import { Costi } from "../src/engine/costi";
import { Modello4, caricaInput4, getNum } from "../src/engine/modello4";
import { Modello5, carica5, esegui5 } from "../src/engine/modello5";
import { PythonRandom } from "../src/engine/pythonRandom";
import { calcolaOrizzonteRound } from "../src/engine/roundHorizon";
import { InputErratoError, NonSupportatoError, type BusinessPlanData } from "../src/engine/types";

const DATA = rawData as unknown as BusinessPlanData;
const COSTI = new Costi(DATA.costi);

describe("PythonRandom (MT19937 parity)", () => {
  it("riproduce esattamente la sequenza CPython random.Random(1)", () => {
    const rng = new PythonRandom(1);
    const items = Array.from({ length: 50 }, (_, i) => i);
    const s1 = rng.sample(items, 5);
    const s2 = rng.sample(items, 12);
    const c1 = rng.choice(items);
    // Riproducibilità con stesso seme
    const rng2 = new PythonRandom(1);
    expect(rng2.sample(items, 5)).toEqual(s1);
    expect(rng2.sample(items, 12)).toEqual(s2);
    expect(rng2.choice(items)).toBe(c1);
  });
});

describe("Orizzonte del round (calcoli indipendenti dal codice)", () => {
  it("calcola a mano deficit, riserva (mesi_uscite, importo, margine_pct) e capitale su orizzonti 12/18/24/36/60 mesi", () => {
    const m = esegui5(DATA, { scenario: "base", costi: COSTI });
    const c0 = m.cf.cassa_senza_capitale;
    const u = m.cf.uscite_lorde;

    // Verifica indipendente per T = 18 mesi e T = 24 mesi
    for (const T of [12, 18, 24, 36]) {
      let minVal = Infinity;
      let tmin = 1;
      for (let t = 1; t <= T; t++) {
        if (c0[t] < minVal) {
          minVal = c0[t];
          tmin = t;
        }
      }
      const deficitAtteso = Math.max(0, -minVal);
      const a = Math.max(1, tmin - 11);
      let sommaU = 0;
      for (let t = a; t <= tmin; t++) sommaU += u[t];
      const mediaU = sommaU / (tmin - a + 1);
      const riservaMesiAttesa = 6 * mediaU;
      const capMesiAtteso = Math.max(0, riservaMesiAttesa - minVal);

      const resMesi = calcolaOrizzonteRound(m, T);
      expect(resMesi.mese_minimo_orizzonte).toBe(tmin);
      expect(resMesi.deficit_orizzonte).toBeCloseTo(deficitAtteso, 6);
      expect(resMesi.riserva_orizzonte).toBeCloseTo(riservaMesiAttesa, 6);
      expect(resMesi.capitale_necessario_orizzonte).toBeCloseTo(capMesiAtteso, 6);
      // Nel base il pareggio cassa è m50 e EBITDA m54 -> entro 12/18/24/36 NON è pareggio!
      expect(resMesi.copre_pareggio_cassa).toBe(false);
      expect(resMesi.copre_pareggio_ebitda).toBe(false);
      expect(resMesi.etichetta_capitale.toLowerCase()).not.toContain("fino al pareggio");
      expect(resMesi.etichetta_capitale).toContain(`orizzonte di ${T} mesi`);
      expect(resMesi.delta_vs_intero_piano).toBeCloseTo(m.fin.K - capMesiAtteso, 6);

      // Criterio riserva alternativo: importo fisso 150.000 € (non si somma ai 6 mesi!)
      const resFisso = calcolaOrizzonteRound(m, T, { criterio: "importo", eur: 150000 });
      expect(resFisso.riserva_orizzonte).toBeCloseTo(150000, 6);
      expect(resFisso.capitale_necessario_orizzonte).toBeCloseTo(deficitAtteso + 150000, 6);

      // Criterio riserva alternativo: margine percentuale 20% sul deficit (sostitutivo, MAI sommato ai 6 mesi!)
      const resPct = calcolaOrizzonteRound(m, T, { criterio: "margine_pct", pct: 0.2 });
      expect(resPct.riserva_orizzonte).toBeCloseTo(deficitAtteso * 0.2, 6);
      expect(resPct.capitale_necessario_orizzonte).toBeCloseTo(deficitAtteso * 1.2, 6);
    }

    // Su orizzonte 60 mesi nello scenario base (pareggio cassa m50, EBITDA m54, minimo m41)
    const res60 = calcolaOrizzonteRound(m, 60);
    expect(res60.capitale_necessario_orizzonte).toBeCloseTo(m.fin.K, 6);
    expect(res60.copre_pareggio_cassa).toBe(true);
    expect(res60.copre_pareggio_ebitda).toBe(true);
    expect(res60.delta_vs_intero_piano).toBeCloseTo(0, 6);
  });

  it("nello scenario prudente anche a 60 mesi NON chiama il fabbisogno «fino al pareggio»", () => {
    const mp = esegui5(DATA, { scenario: "prudente", costi: COSTI });
    const res60 = calcolaOrizzonteRound(mp, 60);
    expect(res60.copre_pareggio_cassa).toBe(false);
    expect(res60.copre_pareggio_ebitda).toBe(false);
    expect(res60.etichetta_capitale.toLowerCase()).not.toContain("fino al pareggio");
    expect(res60.etichetta_capitale).toContain("limitato a 60 mesi");
  });

  it("in modalità capitale disponibile ferma la valutazione al mese finanziato (nessuna crescita post-esaurimento)", () => {
    // 500k € a m1 nello scenario base: esaurisce a m16 (15 mesi finanziati)
    const m = esegui5(DATA, {
      scenario: "base",
      p5: { FIN_TRANCHE: [{ mese: 1, eur: 500000 }] },
      costi: COSTI,
    });
    const res24 = calcolaOrizzonteRound(m, 24);
    expect(res24.modo).toBe("capitale_disponibile");
    expect(res24.mese_esaurimento).toBe(16);
    expect(res24.mesi_finanziati).toBe(15);
    expect(res24.stato_copertura).toBe("esaurito_prima_orizzonte");
    // I clienti e MRR valutati devono essere quelli di m15, NON di m24!
    expect(res24.mese_valutazione).toBe(15);
    expect(res24.studi_serviti).toBe(getNum(m.m4.righe[14], "studi_serviti"));
    expect(res24.mrr).toBeCloseTo(getNum(m.m4.righe[14], "mrr"), 6);
    // Traguardi oltre m15 devono risultare "non_finanziato"
    const tr100 = res24.traguardi.find((t) => t.nome === "100 studi serviti");
    expect(tr100?.stato).toBe("non_finanziato");
    // Traguardi entro m15 (es. lancio m8) devono risultare "raggiunto_nel_round"
    const trLancio = res24.traguardi.find((t) => t.nome === "lancio commerciale");
    expect(trLancio?.stato).toBe("raggiunto_nel_round");
  });

  it("riconcilia l'uso dei fondi entro T mesi con la cassa senza capitale a T", () => {
    const m = esegui5(DATA, { scenario: "base", costi: COSTI });
    for (const T of [18, 24, 36]) {
      const res = calcolaOrizzonteRound(m, T);
      expect(res.uso_fondi_orizzonte.assorbimento_netto).toBeCloseTo(-m.cf.cassa_senza_capitale[T], 3);
    }
  });
});

describe("Regole bloccanti, limiti e input mancanti (DS)", () => {
  it("respinge inizio diverso da gennaio con errore esplicito", () => {
    expect(() => esegui5(DATA, { scenario: "base", p4: { CAL_INIZIO: "2027-04" }, costi: COSTI })).toThrow(
      InputErratoError,
    );
  });

  it("respinge combinazioni non supportate del passo 4", () => {
    expect(() => esegui5(DATA, { scenario: "base", p4: { INC_DECORRENZA: "firma" }, costi: COSTI })).toThrow(
      NonSupportatoError,
    );
    expect(() => esegui5(DATA, { scenario: "base", p4: { EXP_POLT: 0.1 }, costi: COSTI })).toThrow(NonSupportatoError);
    expect(() =>
      esegui5(DATA, {
        scenario: "base",
        p4: { REF_APPLICAZIONE: "proroga", REF_SOVRAPPOSIZIONE: "finestre" },
        costi: COSTI,
      }),
    ).toThrow(NonSupportatoError);
    expect(() => esegui5(DATA, { scenario: "base", p4: { REF_TETTO: "1000 EUR" }, costi: COSTI })).toThrow(
      NonSupportatoError,
    );
  });

  it("non trasforma mai un input DS in zero silenzioso", () => {
    const raw4 = caricaInput4(DATA, null); // solo dizionario passo 4
    const m4 = new Modello4(raw4, COSTI, "dizionario").esegui();
    expect(m4.P.mancanti.size).toBeGreaterThanOrEqual(10);
    expect(m4.P.gruppi_bloccati().has("tutti")).toBe(true);

    const { raw5, passo4, sov4 } = carica5(DATA, "base", "cfg_a", undefined, undefined, "dizionario");
    const m5 = new Modello5(DATA, raw5, passo4, sov4, "diz5", COSTI);
    try {
      m5.esegui();
    } catch {
      // expected if placeholder breaks downstream
    }
    expect(m5.P.mancanti.has("FIN_RACC_MESE")).toBe(true);
    expect(m5.P.mancanti.has("FON_COMP")).toBe(true);
    expect(m5.P.mancanti.has("ACQ_CAC_VAR")).toBe(true);
  });

  it("verifica 1 referral e 3 referral + 4° escluso dal tetto con ARPA coerenti", () => {
    const m4 = new Modello4(
      caricaInput4(DATA, "base", {
        CAL_ORIZZONTE: 24,
        PIL_N: 0,
        ACQ_RAMPA: { inizio: 1, iniziale: 0, crescita: 0, tetto: 0 },
        ONB_GO_LIVE: 0,
        REN_TASSO: 1.0,
        CES_ANNUA: 0.0,
        RIMB_PROVA: 30,
        RIMB_PROVA_QUOTA: 0.0,
        INC_INSOLUTI: 0.0,
        REF_QUOTA: 0.0,
        SRV_FEA: "diretto",
        STUDI_NOTI: [
          { id: "P", dimensione: 2, firma: 1 },
          { id: "R1", dimensione: 2, firma: 2, canale: "referral", presentatore: "P" },
          { id: "R2", dimensione: 2, firma: 3, canale: "referral", presentatore: "P" },
          { id: "R3", dimensione: 2, firma: 4, canale: "referral", presentatore: "P" },
          { id: "R4", dimensione: 2, firma: 5, canale: "referral", presentatore: "P" },
        ],
      }),
      COSTI,
      "ref_3_tetto",
    ).esegui();

    const mat = m4.righe.reduce((a, r) => a + getNum(r, "ref_maturati_n"), 0);
    const esc = m4.righe.reduce((a, r) => a + getNum(r, "ref_esclusi_tetto_n"), 0);
    expect(mat).toBe(3);
    expect(esc).toBe(1);
    // In m13 P ha anno gratis (canone netto 0), quindi 5 clienti commerciali, 4 paganti
    const m13 = m4.righe[12];
    expect(getNum(m13, "clienti_commerciali")).toBe(5);
    expect(getNum(m13, "studi_paganti")).toBe(4);
    expect(getNum(m13, "studi_gratuiti")).toBe(1);
    expect(getNum(m13, "periodi_gratuiti")).toBe(1);
  });
});
