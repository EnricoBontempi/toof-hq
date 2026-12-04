import rawData from "../data/businessPlanData.json";
import { Costi } from "./costi";
import { getNum, deepClone } from "./modello4";
import { DESCR_VOCI, Modello5, carica5, esegui5 } from "./modello5";
import { calcolaOrizzonteRound } from "./roundHorizon";
import type {
  BusinessPlanData,
  CoorteMetricheRow,
  RiservaSpec,
  RoundHorizonResult,
} from "./types";

export const BP_DATA = rawData as unknown as BusinessPlanData;
const SHARED_COSTI = new Costi(BP_DATA.costi);

export interface ScenarioConfig {
  id: string;
  nome: string;
  baseScenario: "prudente" | "base" | "espansivo";
  cfg: string;
  roundHorizon: number;
  p4: Record<string, unknown>;
  p5: Record<string, unknown>;
}

export interface MonthlyPoint {
  mese: number;
  data: string;
  finanziato: boolean;
  studi_serviti: number;
  clienti_commerciali: number;
  studi_paganti: number;
  studi_gratuiti: number;
  piloti_attivi: number;
  in_prova: number;
  in_attesa: number;
  contratti_firmati: number;
  attivazioni: number;
  attivazioni_pilota: number;
  mrr: number;
  mrr_commerciale: number;
  arr: number;
  arpa_commerciale: number;
  arpa_lordo: number;
  arpa_paganti: number;
  ricavi_canoni: number;
  ricavi_accessori: number;
  ricavi_fea: number;
  ricavi_totali: number;
  fatturato_netto: number;
  iva_vendite: number;
  iva_acquisti: number;
  incassi: number;
  rimborsi: number;
  incassi_netti: number;
  risconti_passivi: number;
  ref_utilizzati_eur: number;
  ref_esclusi_tetto_n: number;
  // CE
  ce_cogs: number;
  ce_margine_lordo: number;
  ce_attivazione: number;
  ce_vendita: number;
  ce_rnd: number;
  ce_gea: number;
  ce_compliance: number;
  ce_perdite_crediti: number;
  ce_ebitda: number;
  ce_ammortamenti: number;
  ce_ebit: number;
  ce_oneri_finanziari: number;
  ce_imposte: number;
  ce_risultato_netto: number;
  // CF
  cf_uscite_fornitori_personale: number;
  cf_versamenti_iva: number;
  cf_versamenti_imposte: number;
  cf_uscite_lorde: number;
  cf_flusso_operativo: number;
  cf_flusso_investimenti: number;
  cf_flusso_finanziamenti: number;
  cf_flusso_netto: number;
  cf_cassa_senza_capitale: number;
  cf_cassa: number;
  // SP & ops
  sp_squadratura: number;
  fte_totale: number;
  gpu_pagate: number;
  stack_ai: string;
  provider: string;
}

export interface AnnualRow {
  anno: number;
  etichetta: string;
  ricavi_canoni: number;
  ricavi_accessori: number;
  ricavi_fea: number;
  ricavi: number;
  fatturato_netto: number;
  incassi_netti: number;
  iva_vendite: number;
  iva_acquisti: number;
  versamenti_iva: number;
  cogs: number;
  margine_lordo: number;
  margine_lordo_pct: number | null;
  margine_lordo_senza_fea_pct: number | null;
  attivazione: number;
  margine_dopo_attivazione: number;
  vendita: number;
  rnd: number;
  gea: number;
  compliance: number;
  perdite_crediti: number;
  ebitda: number;
  ammortamenti: number;
  ebit: number;
  oneri_finanziari: number;
  imposte: number;
  risultato_netto: number;
  flusso_operativo: number;
  studi_serviti_fine: number;
  clienti_commerciali_fine: number;
  studi_paganti_fine: number;
  mrr_fine: number;
  arr_fine: number;
  cassa_fine: number;
  cassa_senza_capitale_fine: number;
  risconti_passivi_fine: number;
  cac_commerciale: number | null;
  costo_acq_att_per_nuovo: number | null;
  premi_referral_usati: number;
  burn_medio: number;
  arpa_commerciale_fine: number;
  arpa_lordo_fine: number;
  arpa_paganti_fine: number;
  regime_iva: "mensile" | "trimestrale";
}

export interface SensitivityItem {
  gruppo: string;
  nome: string;
  capitale_piano: number;
  delta_piano: number;
  capitale_round: number;
  delta_round: number;
  pareggio_ebitda: number | null;
  pareggio_cassa: number | null;
  non_realizzabile: string[];
  errore?: string;
}

export interface SimulationSuccess {
  status: "ok";
  elapsedMs: number;
  H: number;
  cal_inizio: string;
  racc: number;
  m1_fine: number;
  pil_inizio: number;
  m2_fine: number;
  lancio: number;
  lancio_calcolato: number;
  avvisi: string[];
  non_realizzabile: string[];
  controlli_m4: Array<{ nome: string; ok: boolean; dettaglio: string }>;
  controlli_m5: string[];
  round: RoundHorizonResult;
  fin: {
    modo: "fabbisogno" | "capitale_disponibile";
    K: number;
    riserva: number;
    deficit_max: number;
    mese_minimo: number;
    primo_mese_deficit: number | null;
    cassa_fine: number;
    brucia_a_fine_piano: boolean;
    criterio_riserva: RiservaSpec;
    uscite_medie: number | null;
    B_primo_negativo: number | null;
    B_primo_sotto_riserva: number | null;
    B_aggiuntivo: number | null;
  };
  pareggio: {
    ebitda_primo: number | null;
    ebitda_stabile: number | null;
    netto_primo: number | null;
    netto_stabile: number | null;
    cassa_12m: number | null;
    cassa_operativa_mensile_primo: number | null;
    cassa_operativa_mensile_stabile: number | null;
  };
  mensile: MonthlyPoint[];
  annuale: AnnualRow[];
  coorti: CoorteMetricheRow[];
  uso: Record<string, Record<string, number>>;
  saldi_fine: Record<string, number>;
  voci_top: Array<{
    voce: string;
    tabella: string;
    classe: string;
    descrizione: string;
    totale: number;
  }>;
  resolvedP4: Record<string, { v?: unknown; n: string; nota?: string }>;
  resolvedP5: Record<string, { v?: unknown; n: string; nota?: string }>;
}

export interface SimulationIncompleteDS {
  status: "incomplete_ds";
  elapsedMs: number;
  mancanti: string[];
  messaggio: string;
}

export interface SimulationError {
  status: "error";
  elapsedMs: number;
  errorType: string;
  message: string;
}

export type SimulationResult = SimulationSuccess | SimulationIncompleteDS | SimulationError;

export function createPresetScenario(baseScenario: "prudente" | "base" | "espansivo", roundHorizon = 24): ScenarioConfig {
  const nomi = { prudente: "Prudente", base: "Base", espansivo: "Espansivo" };
  return {
    id: `preset_${baseScenario}`,
    nome: nomi[baseScenario],
    baseScenario,
    cfg: "cfg_a",
    roundHorizon,
    p4: {},
    p5: {},
  };
}

export function getResolvedInputs(config: ScenarioConfig): {
  p4: Record<string, { v?: unknown; n: string; nota?: string }>;
  p5: Record<string, { v?: unknown; n: string; nota?: string }>;
} {
  const { raw5, passo4, sov4 } = carica5(BP_DATA, config.baseScenario, config.cfg, config.p5, config.p4, "proposta");
  const raw4: Record<string, { v?: unknown; n: string; nota?: string }> = {};
  for (const [k, v] of Object.entries(BP_DATA.input4.dizionario)) raw4[k] = deepClone(v);
  for (const [k, v] of Object.entries(BP_DATA.input4.illustrativo)) raw4[k] = deepClone(v);
  for (const [k, v] of Object.entries(BP_DATA.input4.scenari[passo4] ?? {})) raw4[k] = deepClone(v);
  for (const [k, v] of Object.entries(sov4)) {
    if (v !== null && typeof v === "object" && !Array.isArray(v) && "n" in (v as Record<string, unknown>)) {
      raw4[k] = deepClone(v as { v?: unknown; n: string; nota?: string });
    } else {
      raw4[k] = { v: deepClone(v), n: "D", nota: "Modificato nello scenario personalizzato" };
    }
  }
  return { p4: raw4, p5: raw5 };
}

export function runSimulation(config: ScenarioConfig): SimulationResult {
  const t0 = performance.now();
  try {
    const { raw5, passo4, sov4 } = carica5(BP_DATA, config.baseScenario, config.cfg, config.p5, config.p4, "proposta");
    const m = new Modello5(BP_DATA, raw5, passo4, sov4, config.nome, SHARED_COSTI);
    m.esegui();

    const mancanti = Array.from(new Set([...m.P.mancanti, ...m.m4.P.mancanti])).sort();
    if (mancanti.length > 0) {
      return {
        status: "incomplete_ds",
        elapsedMs: performance.now() - t0,
        mancanti,
        messaggio: `Sono presenti ${mancanti.length} input mancanti (DS) usati dal calcolo. Il modello non trasforma i DS in zero: imposta un valore esplicito (anche 0 scelto) per ottenere le serie complete.`,
      };
    }

    const round = calcolaOrizzonteRound(m, config.roundHorizon);
    const H = m.H;
    const R = m.m4.righe;

    const esaur = m.fin.modo === "capitale_disponibile" ? (m.fin.B?.primo_mese_negativo ?? null) : null;
    const mensile: MonthlyPoint[] = [];
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      const fteTot = Object.values(m.fte).reduce((acc, arr) => acc + arr[t], 0);
      mensile.push({
        mese: t,
        data: String(r.data),
        finanziato: esaur === null ? true : t < esaur,
        studi_serviti: getNum(r, "studi_serviti"),
        clienti_commerciali: getNum(r, "clienti_commerciali"),
        studi_paganti: getNum(r, "studi_paganti"),
        studi_gratuiti: getNum(r, "studi_gratuiti"),
        piloti_attivi: getNum(r, "piloti_attivi"),
        in_prova: getNum(r, "in_prova"),
        in_attesa: getNum(r, "in_attesa"),
        contratti_firmati: getNum(r, "contratti_firmati"),
        attivazioni: getNum(r, "attivazioni"),
        attivazioni_pilota: getNum(r, "attivazioni_pilota"),
        mrr: getNum(r, "mrr"),
        mrr_commerciale: getNum(r, "mrr_commerciale"),
        arr: getNum(r, "arr"),
        arpa_commerciale: getNum(r, "arpa_commerciale"),
        arpa_lordo: getNum(r, "arpa_lordo"),
        arpa_paganti: getNum(r, "arpa_paganti"),
        ricavi_canoni: getNum(r, "ricavi_canoni"),
        ricavi_accessori: getNum(r, "ricavi_accessori"),
        ricavi_fea: getNum(r, "ricavi_fea"),
        ricavi_totali: getNum(r, "ricavi_totali"),
        fatturato_netto: getNum(r, "fatturato_netto"),
        iva_vendite: m.iva_out[t],
        iva_acquisti: m.iva_acq[t],
        incassi: m.cf.incassi[t],
        rimborsi: m.cf.rimborsi[t],
        incassi_netti: m.cf.incassi[t] - m.cf.rimborsi[t],
        risconti_passivi: m.sp.risconti_passivi[t],
        ref_utilizzati_eur: getNum(r, "ref_utilizzati_eur"),
        ref_esclusi_tetto_n: getNum(r, "ref_esclusi_tetto_n"),
        ce_cogs: m.ce.cogs[t],
        ce_margine_lordo: m.ce.margine_lordo[t],
        ce_attivazione: m.ce.attivazione[t],
        ce_vendita: m.ce.vendita[t],
        ce_rnd: m.ce.rnd[t],
        ce_gea: m.ce.gea[t],
        ce_compliance: m.ce.compliance[t],
        ce_perdite_crediti: m.ce.perdite_crediti[t],
        ce_ebitda: m.ce.ebitda[t],
        ce_ammortamenti: m.ce.ammortamenti[t],
        ce_ebit: m.ce.ebit[t],
        ce_oneri_finanziari: m.ce.oneri_finanziari[t],
        ce_imposte: m.ce.imposte[t],
        ce_risultato_netto: m.ce.risultato_netto[t],
        cf_uscite_fornitori_personale: m.cf.uscite_fornitori_personale[t],
        cf_versamenti_iva: m.cf.versamenti_iva[t],
        cf_versamenti_imposte: m.cf.versamenti_imposte[t],
        cf_uscite_lorde: m.cf.uscite_lorde[t],
        cf_flusso_operativo: m.cf.flusso_operativo[t],
        cf_flusso_investimenti: m.cf.flusso_investimenti[t],
        cf_flusso_finanziamenti: m.cf.flusso_finanziamenti[t],
        cf_flusso_netto: m.cf.flusso_netto[t],
        cf_cassa_senza_capitale: m.cf.cassa_senza_capitale[t],
        cf_cassa: m.cf.cassa[t],
        sp_squadratura: m.sp.squadratura[t],
        fte_totale: fteTot,
        gpu_pagate: m.gpu[t],
        stack_ai: m.stack(t),
        provider: m.provider(t),
      });
    }

    const anniN = H / 12;
    const annuale: AnnualRow[] = [];
    for (let y = 1; y <= anniN; y++) {
      const slice = mensile.slice((y - 1) * 12, y * 12);
      const sum = (fn: (p: MonthlyPoint) => number) => slice.reduce((a, p) => a + fn(p), 0);
      const last = slice[slice.length - 1];
      const ric = sum((p) => p.ricavi_totali);
      const ricFea = sum((p) => p.ricavi_fea);
      const cogs = sum((p) => p.ce_cogs);
      const ml = ric - cogs;
      const ricNoFea = ric - ricFea;
      const mlNoFea = ricNoFea > 1e-6 ? (ric - cogs) / ricNoFea : null;
      const mAn = m.metr.anni[y];
      const calStartYear = parseInt(m.cal_inizio.split("-")[0], 10);
      annuale.push({
        anno: y,
        etichetta: `A${y} (${calStartYear + y - 1})`,
        ricavi_canoni: sum((p) => p.ricavi_canoni),
        ricavi_accessori: sum((p) => p.ricavi_accessori),
        ricavi_fea: ricFea,
        ricavi: ric,
        fatturato_netto: sum((p) => p.fatturato_netto),
        incassi_netti: sum((p) => p.incassi_netti),
        iva_vendite: sum((p) => p.iva_vendite),
        iva_acquisti: sum((p) => p.iva_acquisti),
        versamenti_iva: sum((p) => p.cf_versamenti_iva),
        cogs,
        margine_lordo: ml,
        margine_lordo_pct: mAn.margine_lordo_pct,
        margine_lordo_senza_fea_pct: mlNoFea,
        attivazione: sum((p) => p.ce_attivazione),
        margine_dopo_attivazione: ml - sum((p) => p.ce_attivazione),
        vendita: sum((p) => p.ce_vendita),
        rnd: sum((p) => p.ce_rnd),
        gea: sum((p) => p.ce_gea),
        compliance: sum((p) => p.ce_compliance),
        perdite_crediti: sum((p) => p.ce_perdite_crediti),
        ebitda: sum((p) => p.ce_ebitda),
        ammortamenti: sum((p) => p.ce_ammortamenti),
        ebit: sum((p) => p.ce_ebit),
        oneri_finanziari: sum((p) => p.ce_oneri_finanziari),
        imposte: sum((p) => p.ce_imposte),
        risultato_netto: sum((p) => p.ce_risultato_netto),
        flusso_operativo: sum((p) => p.cf_flusso_operativo),
        studi_serviti_fine: last.studi_serviti,
        clienti_commerciali_fine: last.clienti_commerciali,
        studi_paganti_fine: last.studi_paganti,
        mrr_fine: last.mrr,
        arr_fine: last.arr,
        cassa_fine: last.cf_cassa,
        cassa_senza_capitale_fine: last.cf_cassa_senza_capitale,
        risconti_passivi_fine: last.risconti_passivi,
        cac_commerciale: mAn.cac_commerciale,
        costo_acq_att_per_nuovo: mAn.costo_acq_att_per_nuovo,
        premi_referral_usati: mAn.premi_referral_usati_anno,
        burn_medio: mAn.burn_medio,
        arpa_commerciale_fine: mAn.arpa_commerciale_fine,
        arpa_lordo_fine: mAn.arpa_lordo_fine,
        arpa_paganti_fine: mAn.arpa_paganti_fine,
        regime_iva: m.regime_iva[y],
      });
    }

    const voci_top = Object.entries(m.voci)
      .map(([voce, info]) => {
        const tot = info.serie.reduce((a, b) => a + b, 0);
        const descr = DESCR_VOCI[voce]?.[1] ?? "";
        return { voce, tabella: info.T, classe: info.cls, descrizione: descr, totale: tot };
      })
      .sort((a, b) => b.totale - a.totale);

    const resolved = getResolvedInputs(config);

    return {
      status: "ok",
      elapsedMs: performance.now() - t0,
      H,
      cal_inizio: m.cal_inizio,
      racc: m.racc,
      m1_fine: m.m1_fine,
      pil_inizio: m.pil_inizio,
      m2_fine: m.m2_fine,
      lancio: m.lancio,
      lancio_calcolato: m.lancio_calcolato,
      avvisi: [...m.avvisi, ...m.m4.avvisi],
      non_realizzabile: [...m.non_realizzabile],
      controlli_m4: m.m4.controlli,
      controlli_m5: m.controlli,
      round,
      fin: {
        modo: m.fin.modo,
        K: m.fin.K,
        riserva: m.fin.riserva,
        deficit_max: m.fin.deficit_max,
        mese_minimo: m.fin.mese_minimo,
        primo_mese_deficit: m.fin.primo_mese_deficit,
        cassa_fine: m.fin.cassa_fine,
        brucia_a_fine_piano: m.fin.brucia_a_fine_piano,
        criterio_riserva: m.fin.criterio_riserva,
        uscite_medie: m.fin.uscite_medie,
        B_primo_negativo: m.fin.B?.primo_mese_negativo ?? null,
        B_primo_sotto_riserva: m.fin.B?.primo_mese_sotto_riserva ?? null,
        B_aggiuntivo: m.fin.B?.aggiuntivo ?? null,
      },
      pareggio: m.metr.pareggio,
      mensile,
      annuale,
      coorti: m.coorti_metr,
      uso: m.uso,
      saldi_fine: m.saldi_fine,
      voci_top,
      resolvedP4: resolved.p4,
      resolvedP5: resolved.p5,
    };
  } catch (e) {
    return {
      status: "error",
      elapsedMs: performance.now() - t0,
      errorType: e instanceof Error ? e.name : "Errore",
      message: e instanceof Error ? e.message : String(e),
    };
  }
}

export function runSensitivitySuite(config: ScenarioConfig, baseResult: SimulationSuccess): SensitivityItem[] {
  const items: SensitivityItem[] = [];
  for (const s of BP_DATA.input5.sensibilita) {
    const merged: ScenarioConfig = {
      ...config,
      cfg: s.cfg ?? config.cfg,
      p4: { ...config.p4, ...(s.p4 ?? {}) },
      p5: { ...config.p5, ...(s.p5 ?? {}) },
    };
    try {
      const m = esegui5(BP_DATA, {
        scenario: merged.baseScenario,
        cfg: merged.cfg,
        p4: merged.p4,
        p5: merged.p5,
        nome: s.nome,
        costi: SHARED_COSTI,
      });
      const rh = calcolaOrizzonteRound(m, config.roundHorizon);
      items.push({
        gruppo: s.gruppo,
        nome: s.nome,
        capitale_piano: m.fin.K,
        delta_piano: m.fin.K - baseResult.fin.K,
        capitale_round: rh.capitale_necessario_orizzonte,
        delta_round: rh.capitale_necessario_orizzonte - baseResult.round.capitale_necessario_orizzonte,
        pareggio_ebitda: m.metr.pareggio.ebitda_primo,
        pareggio_cassa: m.metr.pareggio.cassa_12m,
        non_realizzabile: m.non_realizzabile,
      });
    } catch (e) {
      items.push({
        gruppo: s.gruppo,
        nome: s.nome,
        capitale_piano: baseResult.fin.K,
        delta_piano: 0,
        capitale_round: baseResult.round.capitale_necessario_orizzonte,
        delta_round: 0,
        pareggio_ebitda: null,
        pareggio_cassa: null,
        non_realizzabile: [],
        errore: e instanceof Error ? e.message : String(e),
      });
    }
  }
  return items.sort((a, b) => Math.abs(b.delta_piano) - Math.abs(a.delta_piano));
}

// =========================================================================== Shareable URL & JSON/CSV export
export function encodeScenarioToHash(config: ScenarioConfig): string {
  const payload = {
    v: 1,
    n: config.nome,
    b: config.baseScenario,
    c: config.cfg,
    h: config.roundHorizon,
    p4: config.p4,
    p5: config.p5,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeScenarioFromHash(hashStr: string): ScenarioConfig | null {
  try {
    const cleaned = hashStr.replace(/^#?s=/, "").trim();
    if (!cleaned) return null;
    const b64 = cleaned.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const obj = JSON.parse(json) as {
      v?: number;
      n?: string;
      b?: "prudente" | "base" | "espansivo";
      c?: string;
      h?: number;
      p4?: Record<string, unknown>;
      p5?: Record<string, unknown>;
    };
    if (!obj || !["prudente", "base", "espansivo"].includes(String(obj.b))) {
      return null;
    }
    return {
      id: `shared_${Date.now()}`,
      nome: typeof obj.n === "string" && obj.n.trim() ? obj.n.trim() : "Scenario condiviso",
      baseScenario: obj.b!,
      cfg: typeof obj.c === "string" ? obj.c : "cfg_a",
      roundHorizon: typeof obj.h === "number" && obj.h >= 1 && obj.h <= 84 ? Math.trunc(obj.h) : 24,
      p4: obj.p4 && typeof obj.p4 === "object" ? obj.p4 : {},
      p5: obj.p5 && typeof obj.p5 === "object" ? obj.p5 : {},
    };
  } catch {
    return null;
  }
}

export function buildMonthlyCsv(res: SimulationSuccess, scenarioName: string): string {
  const headers = [
    "scenario",
    "mese",
    "data",
    "mese_finanziato",
    "studi_serviti",
    "clienti_commerciali",
    "studi_paganti",
    "studi_gratuiti",
    "piloti_attivi",
    "mrr",
    "arr",
    "ricavi_canoni",
    "ricavi_accessori",
    "ricavi_totali",
    "fatturato_netto",
    "iva_vendite",
    "iva_acquisti",
    "incassi_netti",
    "risconti_passivi",
    "cogs",
    "margine_lordo",
    "attivazione",
    "vendita",
    "rnd",
    "gea",
    "compliance",
    "ebitda",
    "risultato_netto",
    "flusso_operativo",
    "cassa_senza_capitale",
    "cassa",
    "fte_totale",
    "stack_ai",
    "provider",
  ];
  const lines = [headers.join(";")];
  const f = (x: number) => x.toFixed(2);
  for (const p of res.mensile) {
    lines.push(
      [
        scenarioName.replace(/;/g, ","),
        p.mese,
        p.data,
        p.finanziato ? "si" : "no",
        p.studi_serviti,
        p.clienti_commerciali,
        p.studi_paganti,
        p.studi_gratuiti,
        p.piloti_attivi,
        f(p.mrr),
        f(p.arr),
        f(p.ricavi_canoni),
        f(p.ricavi_accessori),
        f(p.ricavi_totali),
        f(p.fatturato_netto),
        f(p.iva_vendite),
        f(p.iva_acquisti),
        f(p.incassi_netti),
        f(p.risconti_passivi),
        f(p.ce_cogs),
        f(p.ce_margine_lordo),
        f(p.ce_attivazione),
        f(p.ce_vendita),
        f(p.ce_rnd),
        f(p.ce_gea),
        f(p.ce_compliance),
        f(p.ce_ebitda),
        f(p.ce_risultato_netto),
        f(p.cf_flusso_operativo),
        f(p.cf_cassa_senza_capitale),
        f(p.cf_cassa),
        f(p.fte_totale),
        p.stack_ai,
        p.provider,
      ].join(";"),
    );
  }
  return lines.join("\n") + "\n";
}
