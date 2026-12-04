import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Costi } from "../src/engine/costi";
import { Modello4, caricaInput4, getNum } from "../src/engine/modello4";
import { Modello5, carica5, esegui5 } from "../src/engine/modello5";
import { calcolaOrizzonteRound } from "../src/engine/roundHorizon";
import type { BusinessPlanData } from "../src/engine/types";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, "..", "src", "data", "businessPlanData.json");
const DATA: BusinessPlanData = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

interface CaseSpec {
  id: string;
  scenario?: string;
  cfg?: string;
  p4?: Record<string, unknown>;
  p5?: Record<string, unknown>;
  livello?: "proposta" | "dizionario";
  orizzonti?: number[];
  solo_m4?: boolean;
}

const rawInput = fs.readFileSync(0, "utf-8");
const cases: CaseSpec[] = JSON.parse(rawInput);

const costi = new Costi(DATA.costi);
const results: Record<string, unknown> = {};

for (const c of cases) {
  try {
    if (c.solo_m4) {
      const raw4 = caricaInput4(DATA, c.scenario ?? "base", c.p4);
      const m4 = new Modello4(raw4, costi, c.id).esegui();
      results[c.id] = {
        ok: true,
        mancanti: Array.from(m4.P.mancanti).sort(),
        gruppi_bloccati: Array.from(m4.P.gruppi_bloccati()).sort(),
        controlli_n: m4.controlli.length,
        mensile: m4.righe.map((r) => ({
          mese: r.mese,
          studi_serviti: getNum(r, "studi_serviti"),
          studi_paganti: getNum(r, "studi_paganti"),
          clienti_commerciali: getNum(r, "clienti_commerciali"),
          mrr: getNum(r, "mrr"),
          ricavi_totali: getNum(r, "ricavi_totali"),
          fatturato_netto: getNum(r, "fatturato_netto"),
          incassi: getNum(r, "incassi"),
          rimborsi: getNum(r, "rimborsi"),
          ref_maturati_n: getNum(r, "ref_maturati_n"),
          ref_esclusi_tetto_n: getNum(r, "ref_esclusi_tetto_n"),
          ref_utilizzati_eur: getNum(r, "ref_utilizzati_eur"),
          periodi_gratuiti: getNum(r, "periodi_gratuiti"),
        })),
      };
      continue;
    }

    if (c.livello === "dizionario") {
      const { raw5, passo4, sov4 } = carica5(DATA, c.scenario ?? "base", c.cfg ?? "cfg_a", c.p5, c.p4, "dizionario");
      const m5 = new Modello5(DATA, raw5, passo4, sov4, c.id, costi);
      let errMsg: string | null = null;
      try {
        m5.esegui();
      } catch (e) {
        errMsg = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
      }
      results[c.id] = {
        ok: true,
        mancanti: Array.from(m5.P.mancanti).sort(),
        err: errMsg,
      };
      continue;
    }

    const m = esegui5(DATA, {
      scenario: c.scenario ?? "base",
      cfg: c.cfg ?? "cfg_a",
      p4: c.p4,
      p5: c.p5,
      nome: c.id,
      costi,
    });

    const H = m.H;
    const mensile = [];
    for (let t = 1; t <= H; t++) {
      const r = m.m4.righe[t - 1];
      mensile.push({
        mese: t,
        studi_serviti: getNum(r, "studi_serviti"),
        clienti_commerciali: getNum(r, "clienti_commerciali"),
        studi_paganti: getNum(r, "studi_paganti"),
        mrr: getNum(r, "mrr"),
        ricavi: m.ce.ricavi[t],
        cogs: m.ce.cogs[t],
        ebitda: m.ce.ebitda[t],
        risultato_netto: m.ce.risultato_netto[t],
        incassi: m.cf.incassi[t],
        uscite_lorde: m.cf.uscite_lorde[t],
        flusso_operativo: m.cf.flusso_operativo[t],
        cassa_senza_capitale: m.cf.cassa_senza_capitale[t],
        cassa: m.cf.cassa[t],
        iva_vendite: m.iva_out[t],
        iva_acquisti: m.iva_acq[t],
        versamenti_iva: m.vers_iva[t],
        versamenti_imposte: m.vers_imposte[t],
        risconti_passivi: m.sp.risconti_passivi[t],
        squadratura: m.sp.squadratura[t],
        ref_utilizzati_eur: getNum(r, "ref_utilizzati_eur"),
        ref_esclusi_tetto_n: getNum(r, "ref_esclusi_tetto_n"),
        gpu_pagate: m.gpu[t],
      });
    }

    const orizzonti: Record<number, unknown> = {};
    for (const T of c.orizzonti ?? []) {
      const rh = calcolaOrizzonteRound(m, T);
      orizzonti[T] = {
        capitale_necessario_orizzonte: rh.capitale_necessario_orizzonte,
        deficit_orizzonte: rh.deficit_orizzonte,
        riserva_orizzonte: rh.riserva_orizzonte,
        mese_minimo_orizzonte: rh.mese_minimo_orizzonte,
        studi_serviti: rh.studi_serviti,
        mrr: rh.mrr,
        mesi_finanziati: rh.mesi_finanziati,
        mese_esaurimento: rh.mese_esaurimento,
      };
    }

    results[c.id] = {
      ok: true,
      controlli_m4: m.m4.controlli.length,
      controlli_m5: m.controlli.length,
      mancanti: Array.from(m.P.mancanti).sort(),
      non_realizzabile: m.non_realizzabile,
      avvisi_n: m.avvisi.length,
      lancio: m.lancio,
      pil_inizio: m.pil_inizio,
      m1_fine: m.m1_fine,
      fin: {
        K: m.fin.K,
        riserva: m.fin.riserva,
        deficit_max: m.fin.deficit_max,
        mese_minimo: m.fin.mese_minimo,
        primo_mese_deficit: m.fin.primo_mese_deficit,
        cassa_fine: m.fin.cassa_fine,
        brucia_a_fine_piano: m.fin.brucia_a_fine_piano,
        B_primo_negativo: m.fin.B?.primo_mese_negativo ?? null,
        B_primo_sotto_riserva: m.fin.B?.primo_mese_sotto_riserva ?? null,
        B_aggiuntivo: m.fin.B?.aggiuntivo ?? null,
      },
      pareggio: m.metr.pareggio,
      coorti: m.coorti_metr.map((x) => ({
        coorte: x.coorte,
        studi_iniziali: x.studi_iniziali,
        cac_totale_B: x.cac_totale_B,
        cac_totale_A: x.cac_totale_A,
        ltv_marginale: x.ltv_marginale,
        ltv_B: x.ltv_B,
        ltv_A: x.ltv_A,
        payback_economico_mesi: x.payback_economico_mesi,
        payback_cassa_mesi: x.payback_cassa_mesi,
        payback_cassa_accantonamento_mesi: x.payback_cassa_accantonamento_mesi,
        premi_futuri_tot: x.premi_futuri_tot,
      })),
      orizzonti,
      mensile,
    };
  } catch (e) {
    results[c.id] = {
      ok: false,
      error_name: e instanceof Error ? e.name : "Error",
      error_message: e instanceof Error ? e.message : String(e),
    };
  }
}

process.stdout.write(JSON.stringify(results));
