/**
 * Exact TypeScript port of `business_plan/05_modello.py`.
 * Calendar, workloads, coverages, headcount, T1-T12 costs, P&L, cash flow,
 * VAT, IRES/IRAP taxes, balance sheet, financing, cohort metrics (K-19),
 * use of funds, milestones, and all 39 internal reconciliations.
 */
import { Costi, interp_lin, interp_totali } from "./costi";
import {
  EPS,
  Modello4,
  Parametri,
  caricaInput4,
  deepClone,
  getNum,
  mergeInputs,
} from "./modello4";
import {
  ATTIVITA,
  type Attivita,
  type BusinessPlanData,
  CLASSI,
  CLASSE_ATT,
  COP_ATT,
  type ClasseCosto,
  type CoorteMetricheRow,
  type CoperturaFase,
  type InputLeaf,
  type InputMap,
  InputErratoError,
  NOMI_CLASSI,
  RUOLI,
  RUOLO_ATT,
  type RiservaSpec,
  T_ATT,
  type TrancheSpec,
} from "./types";

// =========================================================================== utilità numeriche
export function a_gradini(spec: unknown, t: number, defaultVal = 0): number {
  if (typeof spec === "number") {
    return spec;
  }
  let v = defaultVal;
  if (Array.isArray(spec)) {
    for (const item of spec as Array<[number, number]>) {
      if (t >= item[0]) {
        v = item[1];
      }
    }
  }
  return v;
}

export function anno(t: number): number {
  return Math.floor((t - 1) / 12) + 1;
}

export function Z(H: number): number[] {
  return new Array<number>(H + 2).fill(0.0);
}

export function fmt_mese(t: number | null): string {
  return t === null ? "non raggiunto" : `m${t}`;
}

export function dividi(a: number | null, b: number | null): number | null {
  if (a === null || b === null || Math.abs(b) < EPS) {
    return null;
  }
  return a / b;
}

function sumSlice(arr: number[], start: number, endInclusive: number): number {
  let s = 0;
  for (let i = start; i <= endInclusive; i++) {
    s += arr[i] ?? 0;
  }
  return s;
}

function sumAll(arr: number[]): number {
  let s = 0;
  for (let i = 0; i < arr.length; i++) s += arr[i];
  return s;
}

function fmtIntIT(x: number): string {
  return Math.round(x)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// =========================================================================== componenti puri
export function gpu_pagate(fabbisogno: number[], impegno: number, inizio = 1): number[] {
  let lotti: number[] = [];
  const out = new Array<number>(fabbisogno.length).fill(0);
  for (let t = inizio; t < fabbisogno.length; t++) {
    lotti = lotti.filter((f) => f >= t);
    const need = fabbisogno[t];
    while (lotti.length < need) {
      lotti.push(t + impegno - 1);
    }
    out[t] = lotti.length;
  }
  return out;
}

export interface BustaPagaRes {
  competenza: number;
  netto: number;
  versamenti_succ: number;
  tfr: number;
}

export function busta_paga(
  costo_mese: number,
  coeff: number,
  mensilita: number,
  ritenute: number,
  _t: number,
  data_mese: number,
  quota_tfr = 1 / 13.5,
  amministratore = false,
): BustaPagaRes {
  const lordo_comp = costo_mese / coeff;
  if (amministratore) {
    const contrib = costo_mese - lordo_comp;
    return {
      competenza: costo_mese,
      netto: lordo_comp * (1 - ritenute),
      versamenti_succ: lordo_comp * ritenute + contrib,
      tfr: 0.0,
    };
  }
  const ral = lordo_comp * 12;
  const mese = data_mese;
  let extra = 0.0;
  if (mensilita >= 13 && mese === 12) {
    extra += ral / mensilita;
  }
  if (mensilita >= 14 && mese === 7) {
    extra += ral / mensilita;
  }
  const lordo_pag = ral / mensilita + extra;
  const tfr = (ral * quota_tfr) / 12;
  const contrib_q = (costo_mese - lordo_comp - tfr) / lordo_comp;
  return {
    competenza: costo_mese,
    netto: lordo_pag * (1 - ritenute),
    versamenti_succ: lordo_pag * (ritenute + contrib_q),
    tfr,
  };
}

export function liquida_iva(
  debito: number[],
  credito_acq: number[],
  regime: (y: number) => "mensile" | "trimestrale",
  H: number,
  interessi_trim = 0.01,
  mese_cal: (t: number) => number = (t) => ((t - 1) % 12) + 1,
): { vers: number[]; inter: number[]; riporto: number } {
  const vers = Z(H);
  const inter = Z(H);
  let riporto = 0.0;
  let periodo = 0.0;
  const qOffset: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 3 };
  for (let t = 1; t <= H; t++) {
    periodo += debito[t] - credito_acq[t];
    const reg = regime(anno(t));
    const fine_periodo = reg === "mensile" || mese_cal(t) % 3 === 0;
    if (!fine_periodo) continue;
    const x = periodo - riporto;
    periodo = 0.0;
    if (x > 0) {
      riporto = 0.0;
      let m_pag: number;
      let i: number;
      if (reg === "mensile") {
        m_pag = t + 1;
        i = 0.0;
      } else {
        const q = Math.floor((mese_cal(t) - 1) / 3) + 1;
        m_pag = t + qOffset[q];
        i = x * interessi_trim;
      }
      if (m_pag <= H) {
        vers[m_pag] += x + i;
        inter[m_pag] += i;
      }
    } else {
      riporto = -x;
    }
  }
  return { vers, inter, riporto };
}

export interface ImpostaAnnoRes {
  ires: number;
  irap: number;
  perdite_illimitate: number;
  perdite_limitate: number;
  imponibile: number;
}

export function imposte(
  ebt_anno: number[],
  base_irap_anno: number[],
  ires = 0.24,
  irap = 0.039,
  periodi_illimitati = 3,
  quota_limitata = 0.8,
): ImpostaAnnoRes[] {
  let pu = 0.0;
  let pl = 0.0;
  const out: ImpostaAnnoRes[] = [];
  for (let idx = 0; idx < ebt_anno.length; idx++) {
    const i = idx + 1;
    const r = ebt_anno[idx];
    const b = base_irap_anno[idx];
    let imponibile: number;
    if (r < 0) {
      if (i <= periodi_illimitati) {
        pu += -r;
      } else {
        pl += -r;
      }
      imponibile = 0.0;
    } else {
      const uu = Math.min(pu, r);
      pu -= uu;
      const r1 = r - uu;
      const ul = Math.min(pl, quota_limitata * r1);
      pl -= ul;
      imponibile = r1 - ul;
    }
    out.push({
      ires: imponibile * ires,
      irap: Math.max(0.0, b) * irap,
      perdite_illimitate: pu,
      perdite_limitate: pl,
      imponibile,
    });
  }
  return out;
}

export function versamenti_imposte(imp_anno: number[], H: number): number[] {
  const vers = Z(H);
  let credito = 0.0;
  const dovuti = new Map<number, number>();
  for (let idx = 0; idx < imp_anno.length; idx++) {
    const y = idx + 1;
    const T = imp_anno[idx];
    const prec = y >= 2 ? imp_anno[y - 2] : 0.0;
    const acc = prec;
    if (y >= 2) {
      const m6 = 12 * (y - 1) + 6;
      const m11 = 12 * (y - 1) + 11;
      dovuti.set(m6, (dovuti.get(m6) ?? 0) + 0.4 * acc);
      dovuti.set(m11, (dovuti.get(m11) ?? 0) + 0.6 * acc);
    }
    const ms = 12 * y + 6;
    dovuti.set(ms, (dovuti.get(ms) ?? 0) + (T - acc));
  }
  const mesi = Array.from(dovuti.keys()).sort((a, b) => a - b);
  for (const m of mesi) {
    let x = dovuti.get(m)! - credito;
    credito = 0.0;
    if (x < 0) {
      credito = -x;
      x = 0.0;
    }
    if (m <= H) {
      vers[m] += x;
    }
  }
  return vers;
}

export function riserva(
  spec: RiservaSpec,
  uscite: number[],
  cassa0: number[],
  H: number,
): { R: number; tmin: number; media: number | null } {
  let tmin = 1;
  let minVal = cassa0[1];
  for (let t = 2; t <= H; t++) {
    if (cassa0[t] < minVal) {
      minVal = cassa0[t];
      tmin = t;
    }
  }
  if (spec.criterio === "importo") {
    return { R: Number(spec.eur), tmin, media: null };
  }
  if (spec.criterio === "margine_pct") {
    const deficit = Math.max(0.0, -cassa0[tmin]);
    return { R: deficit * Number(spec.pct), tmin, media: null };
  }
  const a = Math.max(1, tmin - 11);
  const media = sumSlice(uscite, a, tmin) / (tmin - a + 1);
  return { R: spec.mesi * media, tmin, media };
}

export interface FabbisognoRes {
  K: number;
  minimo: number;
  mese_minimo: number;
  deficit_max: number;
  primo_mese_deficit: number | null;
  primo_mese_sotto_riserva: number | null;
  riserva: number;
}

export function fabbisogno(cassa0: number[], R: number, H: number): FabbisognoRes {
  let tmin = 1;
  let minimo = cassa0[1];
  for (let t = 2; t <= H; t++) {
    if (cassa0[t] < minimo) {
      minimo = cassa0[t];
      tmin = t;
    }
  }
  const K = Math.max(0.0, R - minimo);
  let sotto0: number | null = null;
  let sottoR: number | null = null;
  for (let t = 1; t <= H; t++) {
    if (sotto0 === null && cassa0[t] < -EPS) sotto0 = t;
    if (sottoR === null && cassa0[t] < R - EPS) sottoR = t;
  }
  return {
    K,
    minimo,
    mese_minimo: tmin,
    deficit_max: Math.max(0.0, -minimo),
    primo_mese_deficit: sotto0,
    primo_mese_sotto_riserva: sottoR,
    riserva: R,
  };
}

export interface CapitaleDisponibileRes {
  cassa: number[];
  primo_mese_sotto_riserva: number | null;
  primo_mese_negativo: number | null;
  aggiuntivo: number;
  tranche_tardive: TrancheSpec[];
}

export function capitale_disponibile(
  cassa0: number[],
  tranche: TrancheSpec[],
  R: number,
  H: number,
): CapitaleDisponibileRes {
  const cassa = Z(H);
  let cum = 0.0;
  for (let t = 1; t <= H; t++) {
    for (const x of tranche) {
      if (x.mese === t) cum += x.eur;
    }
    cassa[t] = cassa0[t] + cum;
  }
  let sottoR: number | null = null;
  let sotto0: number | null = null;
  let maxGap = 0.0;
  for (let t = 1; t <= H; t++) {
    if (sottoR === null && cassa[t] < R - EPS) sottoR = t;
    if (sotto0 === null && cassa[t] < -EPS) sotto0 = t;
    if (R - cassa[t] > maxGap) maxGap = R - cassa[t];
  }
  const tardive = tranche.filter((x) => {
    const limit = Math.min(x.mese, H + 1);
    for (let t = 1; t < limit; t++) {
      if (cassa[t] < -EPS) return true;
    }
    return false;
  });
  return {
    cassa,
    primo_mese_sotto_riserva: sottoR,
    primo_mese_negativo: sotto0,
    aggiuntivo: Math.max(0.0, maxGap),
    tranche_tardive: tardive,
  };
}

export function pareggio(serie: number[], H: number, mesi = 1, da = 1): [number | null, number | null] {
  let primo: number | null = null;
  for (let t = da; t <= H - mesi + 1; t++) {
    let ok = true;
    for (let u = t; u < t + mesi; u++) {
      if (serie[u] < -EPS) {
        ok = false;
        break;
      }
    }
    if (ok) {
      primo = t;
      break;
    }
  }
  let stabile: number | null = null;
  for (let t = H; t >= da; t--) {
    if (serie[t] >= -EPS) {
      stabile = t;
    } else {
      break;
    }
  }
  return [primo, stabile];
}

export function tariffa_incasso(testo: string): [number, number] {
  let pct = 0.0;
  let fisso = 0.0;
  for (const rawParte of String(testo).replace(/,/g, ".").split("+")) {
    const parte = rawParte.trim();
    if (parte.endsWith("%")) {
      pct += parseFloat(parte.slice(0, -1)) / 100;
    } else if (parte) {
      fisso += parseFloat(parte);
    }
  }
  return [pct, fisso];
}

// =========================================================================== caricamento input passo 5
function _foglia(v: unknown): InputLeaf {
  if (v !== null && typeof v === "object" && !Array.isArray(v) && "n" in (v as Record<string, unknown>)) {
    return deepClone(v as InputLeaf);
  }
  return { v: deepClone(v), n: "TEST" };
}

export function carica5(
  data: BusinessPlanData,
  scenario = "base",
  cfg = "cfg_a",
  p5?: Record<string, unknown>,
  p4?: Record<string, unknown>,
  livello: "proposta" | "dizionario" = "proposta",
): { raw5: InputMap; passo4: string; sov4: Record<string, unknown> } {
  const raw = data.input5;
  const p: InputMap = {};
  mergeInputs(p, raw.dizionario);
  if (livello === "proposta") {
    mergeInputs(p, raw.proposta);
  }
  const sc = raw.scenari[scenario];
  if (!sc) {
    throw new InputErratoError(`scenario del passo 5 sconosciuto: ${scenario}`);
  }
  const scInputs: InputMap = {};
  for (const [k, v] of Object.entries(sc)) {
    if (k !== "passo4") scInputs[k] = v as InputLeaf;
  }
  mergeInputs(p, scInputs);
  const passo4 = (sc.passo4 as string | undefined) ?? scenario;
  const c = raw.configurazioni[cfg];
  if (!c) {
    throw new InputErratoError(`configurazione sconosciuta: ${cfg}`);
  }
  const cInputs: InputMap = {};
  for (const [k, v] of Object.entries(c)) {
    if (k !== "nota" && k !== "passo4") cInputs[k] = v as InputLeaf;
  }
  mergeInputs(p, cInputs);
  const sov4: Record<string, unknown> = deepClone((c.passo4 as Record<string, unknown> | undefined) ?? {});
  if (p5) {
    for (const [k, v] of Object.entries(p5)) {
      p[k] = _foglia(v);
    }
  }
  if (p4) {
    for (const [k, v] of Object.entries(p4)) {
      sov4[k] = deepClone(v);
    }
  }
  return { raw5: p, passo4, sov4 };
}

// =========================================================================== descrizione voci
export const DESCR_VOCI: Record<string, [string, string, string, string]> = {
  TEC_INFRA: ["T1", "infrastruttura del provider (curva del CSV, totali interpolati, minimo 10 studi)", "variabile a scaglioni di N", "fornitore +1 mese"],
  TEC_INFRA_PRE: ["T1", "ambiente target nei mesi prima del primo studio", "fisso", "fornitore +1 mese"],
  TEC_CAMBIO_SOVRAPP: ["T1", "doppia infrastruttura durante il cambio di provider", "evento", "fornitore +1 mese"],
  TEC_EGRESS: ["T1", "uscita dati al cambio di provider", "evento", "fornitore +1 mese"],
  TEC_AI_STUDIO: ["T3", "AI a consumo per studio servito (piloti compresi)", "variabile per studio e dimensione", "fornitore +1 mese"],
  TEC_AI_GPU_STT: ["T3", "GPU riservate (B2), impegno 12 mesi", "a gradini, impegnato", "fornitore +1 mese"],
  TEC_AI_VARIE: ["T3", "varie B2 (monitoraggio, storage)", "fisso + per studio", "fornitore +1 mese"],
  TEC_AI_TEST: ["T3", "consumi AI di sviluppo e collaudo", "fisso per fase", "fornitore +1 mese"],
  TEC_CONN_TEST: ["T4", "connettori e FEA in produzione per collaudo", "fisso", "fornitore +1 mese"],
  TEC_CONN_TEST_WA: ["T4", "messaggi WhatsApp di collaudo", "fisso", "fornitore +1 mese"],
  TEC_CONN_DOC: ["T4", "documenti fiscali via intermediario (10% con WS TS diretto)", "variabile per documento, prezzo per N", "fornitore +1 mese"],
  SRV_FEA_COSTO: ["T4", "firme FEA (stessa tariffa della rifatturazione)", "variabile per firma", "fornitore +1 mese"],
  SRV_WA_COSTO: ["T4", "WhatsApp a carico di Toof (solo se non diretto)", "variabile", "fornitore +1 mese"],
  SRV_CONSERV_COSTO: ["T4", "conservazione a carico di Toof", "variabile", "fornitore +1 mese"],
  TEC_CONN_CASA: ["T4", "Google CASA annuale", "fisso annuale anticipato", "anticipato annuale (risconto)"],
  INC_SDI_TOOF: ["T12", "fatture elettroniche emesse ai clienti", "per fattura", "fornitore +1 mese"],
  INC_COMMISSIONI: ["T12", "commissioni di incasso del metodo scelto + Stripe Billing se attivo", "per incasso effettivo", "nel mese (trattenuta)"],
  ACQ_FISSO: ["T9", "marketing fisso da ACQ_LAG mesi prima del lancio", "fisso", "fornitore +1 mese"],
  ACQ_CAC_VAR: ["T9", "costo esterno per contratto non da referral, ACQ_LAG mesi prima della firma", "per firma", "fornitore +1 mese"],
  CAN_PARTNER_QUOTA: ["T9", "quota ricorrente ai partner (solo imbuto)", "% ricavi", "fornitore +1 mese"],
  EST_SVILUPPO: ["T7", "sviluppo acquistato all'esterno (quota esterna, eventi esterni, eccedenze)", "ore × tariffa", "fornitore +1 mese"],
  EST_SRE: ["T2", "operations/SRE esterno", "ore × tariffa", "fornitore +1 mese"],
  EST_MLOPS: ["T3", "MLOps esterno (B2)", "€ equivalenti per scaglione", "fornitore +1 mese"],
  EST_ONBOARDING: ["T5", "onboarding esterno (ONB_ORA_EXT)", "ore × tariffa", "fornitore +1 mese"],
  EST_ASSISTENZA: ["T6", "assistenza esterna (AST_ORA_EXT)", "ore × tariffa", "fornitore +1 mese"],
  EST_VENDITA: ["T9", "vendita esterna (non prevista)", "—", "—"],
  "RIS_full-stack senior": ["T8", "full-stack (sviluppo a piano)", "FTE × RAL × coeff.", "netto nel mese, ritenute e contributi +1, TFR maturato"],
  "RIS_DevOps/SRE senior": ["T8", "DevOps/SRE sul carico", "FTE × RAL × coeff.", "come sopra"],
  "RIS_data ops / onboarding": ["T8", "data ops sul carico di onboarding", "FTE × RAL × coeff.", "come sopra"],
  "RIS_assistenza clienti": ["T8", "assistenza sul carico", "FTE × RAL × coeff.", "come sopra"],
  "RIS_commerciale SDR": ["T8", "SDR sul carico di demo e chiusure (fisso + variabile)", "FTE × RAL × coeff.", "come sopra"],
  FON_COMP: ["T8", "compensi dei founder retribuiti", "fisso dalla raccolta", "netto nel mese, ritenute e GS +1"],
  RIS_STRUMENTI: ["T7", "strumenti AI di sviluppo per posto interno", "per FTE di sviluppo", "fornitore +1 mese"],
  AST_STRUMENTI: ["T6", "helpdesk per posto di assistenza interno", "per FTE", "fornitore +1 mese"],
  GEA_COSTITUZIONE: ["T10", "costituzione (onorario notarile)", "una tantum alla raccolta", "fornitore +1 mese"],
  GEA_COSTITUZIONE_IMPOSTE: ["T10", "imposte e diritti della costituzione", "una tantum", "nel mese"],
  GEA_TASSA_LIBRI: ["T10", "tassa vidimazione libri (dal 2° anno)", "annuale, marzo", "nel mese"],
  GEA_CCIAA: ["T10", "diritto camerale", "annuale, giugno", "nel mese"],
  GEA_COMMERCIALISTA: ["T10", "commercialista", "fisso", "fornitore +1 mese"],
  GEA_PAGHE: ["T10", "elaborazione paghe per persona retribuita", "per persona", "fornitore +1 mese"],
  GEA_BANCA: ["T10", "conto e servizi bancari", "fisso", "nel mese"],
  GEA_SOFTWARE: ["T10", "suite di produttività per persona", "per persona", "fornitore +1 mese"],
  GEA_SEDE: ["T10", "sede (0: lavoro remoto)", "fisso", "fornitore +1 mese"],
  GEA_VARIE: ["T10", "varie in % delle G&A mensili", "% G&A", "fornitore +1 mese"],
  GEA_ASSICURAZIONI: ["T10", "assicurazioni generali", "annuale anticipato", "anticipato annuale (risconto)"],
  GEA_LEGALE_RACCOLTA: ["T10", "legale della raccolta, a ogni tranche", "evento", "fornitore +1 mese"],
  CMP_LEG: ["T11", "pareri e documenti legali di M1 (CMP_LEG_01A…03B)", "una tantum distribuito su M1", "fornitore +1 mese"],
  CMP_TEST_INIZ: ["T11", "penetration test iniziale prima del lancio", "una tantum", "fornitore +1 mese"],
  CMP_TEST_SICUREZZA: ["T11", "pentest annuale dal 2° anno", "annuale per scaglioni di N", "fornitore +1 mese"],
  CMP_DPO: ["T11", "DPO esterno da CMP_DPO_SOGLIA studi", "annuale per N, mensilizzato", "fornitore +1 mese"],
  CMP_PRIVACY_MANUT: ["T11", "manutenzione privacy", "annuale per N, mensilizzato", "fornitore +1 mese"],
  CMP_MANUT_FISC: ["T11", "manutenzione fiscale", "annuale per N, mensilizzato", "fornitore +1 mese"],
  CMP_RC: ["T11", "polizza RC prodotto / E&O", "annuale anticipato", "anticipato annuale (risconto)"],
  CMP_MDR: ["T11", "percorso MDR classe IIa", "una tantum distribuito", "fornitore +1 mese"],
  CMP_MDR_ANNUO: ["T11", "mantenimento MDR", "annuale mensilizzato", "fornitore +1 mese"],
  CMP_ISO: ["T11", "certificazione ISO", "una tantum", "fornitore +1 mese"],
  CMP_ISO_ANNUO: ["T11", "mantenimento ISO", "annuale mensilizzato", "fornitore +1 mese"],
};

export interface VoceRegistro {
  T: string;
  cls: ClasseCosto;
  iva: string;
  serie: number[];
}

export interface Modello5Fin extends FabbisognoRes {
  criterio_riserva: RiservaSpec;
  uscite_medie: number | null;
  brucia_a_fine_piano: boolean;
  modo: "fabbisogno" | "capitale_disponibile";
  B?: CapitaleDisponibileRes;
  cassa_fine: number;
  altre_fonti_non_incluse: unknown[];
}

export interface Modello5Metr {
  pareggio: {
    ebitda_primo: number | null;
    ebitda_stabile: number | null;
    netto_primo: number | null;
    netto_stabile: number | null;
    cassa_12m: number | null;
    cassa_operativa_mensile_primo: number | null;
    cassa_operativa_mensile_stabile: number | null;
  };
  anni: Record<
    number,
    {
      ricavi: number;
      margine_lordo_pct: number | null;
      margine_dopo_attivazione_pct: number | null;
      contratti_firmati: number;
      nuovi_clienti_commerciali: number;
      cac_commerciale: number | null;
      costo_attivazione_per_nuovo: number | null;
      costo_acq_att_per_nuovo: number | null;
      premi_referral_usati_anno: number;
      vendita_sfasata: number;
      attivazione: number;
      mrr_fine: number;
      arr_fine: number;
      clienti_commerciali_fine: number;
      arpa_commerciale_fine: number;
      arpa_lordo_fine: number;
      arpa_paganti_fine: number;
      burn_medio: number;
      uscite_lorde_medie: number;
      ebitda: number;
      risultato_netto: number;
      flusso_operativo: number;
    }
  >;
}

// =========================================================================== modello del passo 5
export class Modello5 {
  public readonly nome: string;
  public readonly P: Parametri;
  public readonly C: Costi;
  public readonly data: BusinessPlanData;
  public readonly passo4: string;
  public readonly sov4: Record<string, unknown>;
  public readonly avvisi: string[] = [];
  public readonly non_realizzabile: string[] = [];

  public H = 60;
  public cal_inizio = "2027-01";
  public raw4_orig!: InputMap;
  public m4!: Modello4;
  public racc = 1;
  public svi_inizio = 1;
  public fin_pre = "vietate";
  public svi_range: "min" | "base" | "max" = "base";
  public molt = 1.0;
  public eff_base = "AI-assistito";
  public gg = 20;
  public ore_gg = 8;
  public ore_fte = 160;
  public cloud = "OVH_HDS";
  public cambio: "nessuno" | { mese: number; destinazione: string } = "nessuno";
  public ai_piano: Array<[number | string, string]> = [];
  public ws_dal: "mai" | number = "mai";
  public mdr = false;
  public iva = 0.22;
  public iva_forn: Record<string, string> = {};
  public lag_pag = 1;
  public metodo_inc = "SDD";
  public tar_inc: [number, number] = [0, 0.35];
  public billing = false;
  public tar_billing = 0;

  public eff_m1 = 0;
  public eff_m2 = 0;
  public d1 = 0;
  public d2 = 0;
  public m1_fine = 0;
  public pil_inizio = 0;
  public m2_fine = 0;
  public lancio_calcolato = 0;
  public lancio = 0;
  public pil_durata = 0;
  public fea_wholesale: "mai" | number = "mai";
  public delta_lancio4 = 0;

  public N: number[] = [];
  public L!: Record<Attivita, number[]>;
  public dev_piano: number[] = [];
  public dev_eventi: Record<string, number[]> = {};
  public dev_carico: number[] = [];
  public ev_esterni: number[] = [];
  public b2_dal: number | null = null;
  public mlops_eur: number[] = [];
  public h_att: number[] = [];
  public attiv: number[] = [];
  public ast_carico: number[] = [];
  public demo: number[] = [];

  private _fase_max = new Map<string, number>();
  public quote!: Record<Attivita, Array<Record<string, number> | null>>;
  public dom = new Map<string, number[]>();
  public fte: Record<string, number[]> = {};
  public coperte = new Map<string, number[]>();
  public eccedenza!: Record<Attivita, number[]>;
  public esterne!: Record<Attivita, number[]>;
  public cap = new Map<string, number>();
  public cap_fon: number[] = [];

  public comp!: Record<ClasseCosto, number[]>;
  public pag!: Record<ClasseCosto, number[]>;
  public pag_voce: Record<string, number[]> = {};
  public voci: Record<string, VoceRegistro> = {};
  public iva_acq: number[] = [];
  public iva_rc: number[] = [];
  public debiti_op: number[] = [];
  public prepagati: number[] = [];
  public tfr: number[] = [];
  public personale_debiti: number[] = [];
  private _prz_ai = 1.0;
  private _doc_curve: Array<[number, number]> = [];
  private _b2_trans = 1;
  public ca!: Record<"est" | "uso" | "idle", Record<Attivita, number[]>>;
  public gpu: number[] = [];
  public gpu_impegno_residuo = 0;
  public cac_var_firma: number[] = [];
  public tariffa_ext!: Record<Attivita, number>;
  public costo_ruolo: Record<string, number[]> = {};
  public costo_founder: number[] = [];

  public ce!: Record<string, number[]>;
  public imposte_anno: ImpostaAnnoRes[] = [];
  public vers_imposte: number[] = [];
  public regime_iva: Record<number, "mensile" | "trimestrale"> = {};
  public iva_out: number[] = [];
  public vers_iva: number[] = [];
  public inter_iva: number[] = [];
  public credito_iva_fine = 0;
  public cf!: Record<string, number[]>;
  public capitale: number[] = [];
  public fin!: Modello5Fin;
  public sp!: Record<string, number[]>;
  public saldi_fine: Record<string, number> = {};
  public metr!: Modello5Metr;
  public attr!: {
    acq: Map<number, number>;
    att: Map<number, number>;
    premi_usati: Map<number, number>;
    premi_futuri: Map<number, number>;
    non_attribuito: { vendita: number; attivazione: number };
  };
  public coorti_tot!: Record<string, number>;
  public coorti_eta!: Map<
    string,
    {
      iniziali: number;
      att: Set<number>;
      eta: Map<number, Record<string, number>>;
      pag: Map<number, number>;
    }
  >;
  public acc_mese!: Map<number, [number, number, number, number]>;
  public coorti_metr: CoorteMetricheRow[] = [];
  public uso: Record<string, Record<string, number>> = {};
  public traguardi: Array<[string, number | null, number | null]> = [];
  public controlli: string[] = [];

  constructor(
    data: BusinessPlanData,
    raw5: InputMap,
    passo4 = "base",
    sov4?: Record<string, unknown>,
    nome = "?",
    costi?: Costi,
  ) {
    this.data = data;
    this.nome = nome;
    this.P = new Parametri(raw5);
    this.C = costi ?? new Costi(data.costi);
    this.passo4 = passo4;
    this.sov4 = deepClone(sov4 ?? {});
  }

  cv(id: string, col: "base" | "min" | "max" | "range" = "base", filters: Partial<Record<string, string>> = {}): number {
    const r = this.C._r(id, filters as Record<string, string>)[0];
    const targetCol = col === "range" ? this.svi_range : col;
    return parseFloat(r[targetCol]);
  }

  curva(id: string, opzione: string | null = null, col: "base" | "min" | "max" = "base"): Array<[number, number]> {
    return this.C.rows
      .filter((r) => r.id === id && (opzione === null || r.opzione === opzione))
      .map((r): [number, number] => [parseFloat(r.punto), parseFloat(r[col])])
      .sort((a, b) => a[0] - b[0]);
  }

  ruolo_ral(ruolo: string): number {
    const row = this.C.rows.find((r) => r.id === "RIS_RUOLI" && r.opzione.startsWith(ruolo));
    if (!row) throw new Error(`RIS_RUOLI non trovato per ${ruolo}`);
    return parseFloat(row.base);
  }

  esegui(): this {
    this._leggi();
    this._calendario();
    this.m4 = this._passo4("illimitata");
    this.H = this.m4.H;
    if (this.H % 12 !== 0) {
      throw new InputErratoError(`orizzonte di ${this.H} mesi: il passo 5 richiede anni interi (multiplo di 12)`);
    }
    this._carichi();
    const cap = this._capacita_onboarding();
    if (cap !== null) {
      this.avvisi.push("capacità di onboarding vincolante: secondo passaggio del motore del passo 4 con la coda");
      this.m4 = this._passo4(cap);
      this._carichi();
    }
    this._coperture();
    this._costi();
    this._conto_economico();
    this._cassa();
    this._finanziamento();
    this._metriche();
    this._uso_fondi();
    this.controlli = riconcilia5(this);
    return this;
  }

  private _leggi(): void {
    const P = this.P;
    this.racc = Math.trunc(Number(P.get("FIN_RACC_MESE", 1)));
    const sv = P.get<string | number>("CAL_SVI_INIZIO");
    this.svi_inizio = sv === "raccolta" ? this.racc : Math.trunc(Number(sv));
    this.fin_pre = String(P.get("FIN_PRE"));
    if (!["vietate", "differite", "fonte_dichiarata"].includes(this.fin_pre)) {
      throw new InputErratoError("FIN_PRE: vietate · differite · fonte_dichiarata");
    }
    const sr = String(P.get("SVI_RANGE"));
    if (sr !== "min" && sr !== "base" && sr !== "max") {
      throw new InputErratoError("SVI_RANGE: min · base · max");
    }
    this.svi_range = sr;
    this.molt = Number(P.get("SVI_EFFORT_MOLT"));
    this.eff_base = String(P.get("SVI_EFFORT_BASE"));
    this.gg = Number(P.get("RIS_GG_MESE"));
    this.ore_gg = Number(P.get("RIS_ORE_GG"));
    this.ore_fte = this.gg * this.ore_gg;
    this.cloud = String(P.get("TEC_CLOUD"));
    const validClouds = new Set(this.C.rows.filter((r) => r.id === "TEC_INFRA").map((r) => r.opzione));
    if (!validClouds.has(this.cloud)) {
      throw new InputErratoError(`TEC_CLOUD sconosciuto: ${this.cloud}`);
    }
    const cam = P.get<unknown>("TEC_CAMBIO");
    if (cam !== "nessuno") {
      if (
        typeof cam !== "object" ||
        cam === null ||
        !("mese" in cam) ||
        !("destinazione" in cam)
      ) {
        throw new InputErratoError('TEC_CAMBIO: "nessuno" oppure { mese, destinazione }');
      }
      const cObj = cam as { mese: number; destinazione: string };
      if (!validClouds.has(cObj.destinazione)) {
        throw new InputErratoError(`TEC_CAMBIO destinazione sconosciuta: ${cObj.destinazione}`);
      }
      this.cambio = { mese: Math.trunc(Number(cObj.mese)), destinazione: String(cObj.destinazione) };
    } else {
      this.cambio = "nessuno";
    }

    this.ai_piano = P.get<Array<[number | string, string]>>("TEC_AI_PIANO");
    for (const [, s] of this.ai_piano) {
      if (!["A1", "A2", "A3", "B1", "B2"].includes(s)) {
        throw new InputErratoError(`stack AI sconosciuto: ${s}`);
      }
    }
    const ws = P.get<unknown>("TEC_FISCALE_WS_DAL");
    if (ws !== "mai" && !(typeof ws === "number" && Number.isInteger(ws))) {
      throw new InputErratoError('TEC_FISCALE_WS_DAL: mese oppure "mai"');
    }
    this.ws_dal = ws as "mai" | number;
    this.mdr = String(P.get("TEC_MDR")) === "si";
    this.iva = this.C.val("IVA_ALIQUOTA") / 100;
    this.iva_forn = P.get<Record<string, string>>("IVA_FORNITORI");
    this.lag_pag = Math.trunc(Number(P.get("PAG_FORNITORI_MESI")));
    this.metodo_inc = String(P.get("INC_METODO", "SDD"));
    const voceMap: Record<string, string> = {
      SDD: "INC_COMM_SDD",
      carta: "INC_COMM_CARTA",
      bonifico: "INC_COMM_BONIFICO",
    };
    const voce_inc = voceMap[this.metodo_inc];
    if (!voce_inc) {
      throw new InputErratoError("INC_METODO: bonifico · SDD · carta");
    }
    this.tar_inc = tariffa_incasso(this.C._r(voce_inc)[0].base);
    this.billing = String(P.get("INC_BILLING")) === "si";
    this.tar_billing = this.billing ? this.cv("INC_COMM_BILLING") / 100 : 0.0;
  }

  commissioni(n: number, importo: number, fatturato: number): number {
    const [pct, fisso] = this.tar_inc;
    return importo * pct + n * fisso + fatturato * this.tar_billing;
  }

  prezzo_doc(t: number): number {
    return interp_lin(this._doc_curve, Math.max(this.N[t], 10), false);
  }

  q_intermediario(t: number): number {
    return this.ws_dal !== "mai" && t >= this.ws_dal
      ? 1 - this.cv("TEC_CONN_QUOTE", "base", { opzione: "STS" })
      : 1.0;
  }

  ai_unit(d: number, t: number): number {
    let s = this.stack(t);
    if (s === "B2" && this.b2_dal !== null && this.b2_dal <= t && t < this.b2_dal + this._b2_trans) {
      let prev = "B1";
      for (let i = this.ai_piano.length - 1; i >= 0; i--) {
        if (this._mese(this.ai_piano[i][0]) < this.b2_dal) {
          prev = this.ai_piano[i][1];
          break;
        }
      }
      s = prev;
    }
    const base = this.cv("TEC_AI_STUDIO", "base", {
      opzione: s === "B2" ? "B2_VAR" : s,
      punto: `${d} poltrone`,
    });
    return base * this.m4.vol_molt * this._prz_ai;
  }

  doc_unit(d: number, t: number): number {
    const vis = this.m4.vol[d].visite * this.m4.vol_molt;
    return vis * this.m4.doc_visita * this.q_intermediario(t) * this.prezzo_doc(t);
  }

  ore_ast(eta: number): number {
    return eta <= 12 ? this.ast_carico[0] : this.ast_carico[1];
  }

  eff(id: string, opzione: string | null = null): number {
    const o = opzione ?? this.eff_base;
    return this.cv(id, "range", { opzione: o }) * this.molt;
  }

  private _mese(x: number | string): number {
    if (typeof x === "string") {
      if (x === "lancio") return this.lancio;
      if (x === "svi_inizio") return this.svi_inizio;
      return parseInt(x, 10);
    }
    return Math.trunc(x);
  }

  private _calendario(): void {
    const P = this.P;
    const raw4 = caricaInput4(this.data, this.passo4, this.sov4);
    this.raw4_orig = raw4;
    const ciLeaf = raw4["CAL_INIZIO"];
    const ci = ciLeaf && typeof ciLeaf === "object" && "v" in ciLeaf ? ciLeaf.v : ciLeaf;
    const parts = String(ci).split("-");
    if (parts.length !== 2) {
      throw new InputErratoError(`CAL_INIZIO non valido: ${String(ci)} (atteso «AAAA-01»)`);
    }
    const anno_ci = Number(parts[0]);
    const mese_ci = Number(parts[1]);
    if (!Number.isInteger(anno_ci) || !Number.isInteger(mese_ci)) {
      throw new InputErratoError(`CAL_INIZIO non valido: ${String(ci)} (atteso «AAAA-01»)`);
    }
    if (mese_ci !== 1) {
      throw new InputErratoError(
        `CAL_INIZIO = ${String(ci)}: il passo 5 ammette solo un inizio a gennaio (m1 = gennaio, anni del piano = anni solari); con un altro mese IVA, imposte, mensilità aggiuntive e scadenze annuali cadrebbero nei mesi sbagliati`,
      );
    }
    this.cal_inizio = String(ci);

    const fte = Number(P.get("SVI_FTE"));
    if (fte <= 0) {
      throw new InputErratoError("SVI_FTE deve essere > 0");
    }
    const cap_mese = fte * this.gg;
    let m1 = this.eff("SVI_M1");
    if (this.cloud.startsWith("AWS")) {
      m1 += this.cv("TEC_EFFORT_DELTA");
    }
    const stack_usati = new Set(this.ai_piano.map(([, s]) => s));
    let m2 = this.eff("SVI_M2");
    const e19 = this.eff("SVI_M2_E19");
    const e14 = this.eff("SVI_M2_E14");
    if (!stack_usati.has("B1") && !stack_usati.has("B2")) {
      m2 -= e19;
    }
    if (String(P.get("SVI_E14")) !== "si") {
      m2 -= e14;
    }
    this.eff_m1 = m1;
    this.eff_m2 = m2;

    const d1 = Math.max(Math.trunc(Number(P.get("CAL_M1_MIN_MESI"))), Math.ceil(m1 / cap_mese - EPS));
    const d2 = Math.max(Math.trunc(Number(P.get("CAL_M2_MIN_MESI"))), Math.ceil(m2 / cap_mese - EPS));
    this.m1_fine = this.svi_inizio + d1 - 1;
    let pil = this.m1_fine + 1;
    if (this.mdr) {
      pil = Math.max(pil, this.svi_inizio + Math.trunc(Number(P.get("MDR_DURATA"))));
      this.avvisi.push(`scenario MDR: piloti e lancio dopo la certificazione (m${pil})`);
    }
    this.pil_inizio = pil;
    const dur = Math.max(d2, Math.trunc(Number(P.get("CAL_PIL_DURATA_MIN", 1))), 1);
    this.m2_fine = pil + d2 - 1;
    let lancio = pil + dur + Math.trunc(Number(P.get("CAL_LANCIO_RITARDO")));
    this.lancio_calcolato = lancio;
    if (String(P.get("CAL_LANCIO_MODO")) === "inserito") {
      const ins = Math.trunc(Number(P.get("CAL_LANCIO_MESE", lancio)));
      if (ins < lancio) {
        this.non_realizzabile.push(
          `lancio inserito m${ins} prima del lancio realizzabile m${lancio} (fine M1 m${this.m1_fine}, M2 ${d2} mesi, pilota minimo)`,
        );
      }
      lancio = Math.max(ins, pil + 1);
    }
    this.lancio = lancio;
    this.pil_durata = lancio - pil;
    this.d1 = d1;
    this.d2 = d2;

    if (this.svi_inizio < this.racc && this.fin_pre === "vietate") {
      this.non_realizzabile.push(
        `sviluppo da m${this.svi_inizio} prima della raccolta (m${this.racc}) con FIN_PRE = vietate`,
      );
    }

    const apprRaw = P.get<string | number>("TEC_AI_APPROV", 0);
    const appr = apprRaw === "lancio" ? this.lancio : Math.trunc(Number(apprRaw));
    for (const [inizio, s] of this.ai_piano) {
      const m = this._mese(inizio);
      if (["A1", "B1", "B2"].includes(s) && m < appr && m >= this.pil_inizio) {
        this.non_realizzabile.push(`stack ${s} da m${m} prima dell'approvazione OpenAI UE (m${appr})`);
      }
    }

    let fw: unknown =
      this.sov4["SRV_FEA_WHOLESALE_DAL"] !== undefined
        ? this.sov4["SRV_FEA_WHOLESALE_DAL"]
        : raw4["SRV_FEA_WHOLESALE_DAL"]?.v ?? "mai";
    if (fw !== null && typeof fw === "object" && "v" in (fw as Record<string, unknown>)) {
      fw = (fw as Record<string, unknown>).v ?? "mai";
    }
    if (fw !== "mai") {
      const fwNum = Math.trunc(Number(fw));
      if (this.ws_dal === "mai" || this.ws_dal > fwNum) {
        this.non_realizzabile.push(
          `FEA wholesale da m${fwNum} senza E-31 completato prima (TEC_FISCALE_WS_DAL = ${String(this.ws_dal)})`,
        );
      }
      this.avvisi.push(`FEA wholesale da m${fwNum}: contratto e volumi minimi del fornitore da verificare (DS)`);
      this.fea_wholesale = fwNum;
    } else {
      this.fea_wholesale = "mai";
    }
  }

  private _passo4(onb_capacita: "illimitata" | Array<[number, number]>): Modello4 {
    const raw4 = deepClone(this.raw4_orig);
    const p_ill = raw4["PIL_INIZIO"]?.v as number | undefined;
    const d_ill = raw4["PIL_DURATA"]?.v as number | undefined;
    const delta = p_ill !== undefined && d_ill !== undefined ? this.lancio - (p_ill + d_ill) : 0;
    const cal: Omit<InputLeaf, "v"> = { n: "CAL5", nota: "dal calendario del passo 5" };
    raw4["PIL_INIZIO"] = { ...cal, v: this.pil_inizio };
    raw4["PIL_DURATA"] = { ...cal, v: this.pil_durata };
    if (raw4["ACQ_RAMPA"] && raw4["ACQ_RAMPA"].v && typeof raw4["ACQ_RAMPA"].v === "object") {
      const r = { ...(raw4["ACQ_RAMPA"].v as Record<string, number>) };
      r.inizio += delta;
      raw4["ACQ_RAMPA"] = { ...cal, v: r };
    }
    if (raw4["CAN_IMBUTO"] && Array.isArray(raw4["CAN_IMBUTO"].v)) {
      const imb = deepClone(raw4["CAN_IMBUTO"].v) as Array<{ contatti?: { inizio: number } }>;
      for (const c of imb) {
        if (c.contatti) {
          c.contatti.inizio += delta;
        }
      }
      raw4["CAN_IMBUTO"] = { ...cal, v: imb };
    }
    raw4["ONB_CAPACITA"] = { ...cal, v: onb_capacita };
    this.delta_lancio4 = delta;
    const m = new Modello4(raw4, this.C, this.passo4).esegui();
    const bl = m.P.gruppi_bloccati();
    if (bl.size > 0) {
      throw new InputErratoError(`passo 4 incompleto (${Array.from(m.P.mancanti).sort().join(", ")})`);
    }
    return m;
  }

  stack(t: number): string {
    let s: string | null = null;
    for (const [inizio, x] of this.ai_piano) {
      if (this._mese(inizio) <= t) {
        s = x;
      }
    }
    return s ?? this.ai_piano[0][1];
  }

  provider(t: number): string {
    if (this.cambio !== "nessuno" && t >= this.cambio.mese) {
      return this.cambio.destinazione;
    }
    return this.cloud;
  }

  private _carichi(): void {
    const P = this.P;
    const R = this.m4.righe;
    const H = this.m4.H;
    this.N = [0, ...R.map((r) => getNum(r, "studi_serviti")), 0];
    const L: Record<Attivita, number[]> = {
      sviluppo: Z(H),
      sre: Z(H),
      mlops: Z(H),
      onboarding: Z(H),
      assistenza: Z(H),
      vendita: Z(H),
    };
    this.dev_piano = Z(H);
    const evNames = [
      "M1",
      "M2",
      "manutenzione",
      "E-04",
      "E-20",
      "E-31",
      "E-34",
      "cambio provider",
      "WS manutenzione",
    ] as const;
    this.dev_eventi = {};
    for (const k of evNames) {
      this.dev_eventi[k] = Z(H);
    }

    const fte_pre = Number(P.get("SVI_FTE"));
    const fte_post = Number(P.get("SVI_FTE_POST", 0));
    for (let t = 1; t <= H; t++) {
      if (t >= this.svi_inizio) {
        this.dev_piano[t] = (t < this.lancio ? fte_pre : fte_post) * this.ore_fte;
      }
    }
    const g = this.ore_gg;
    for (let t = this.svi_inizio; t <= this.m1_fine; t++) {
      if (t >= 1 && t <= H) {
        this.dev_eventi["M1"][t] = (this.eff_m1 / this.d1) * g;
      }
    }
    for (let t = this.pil_inizio; t <= this.m2_fine; t++) {
      if (t >= 1 && t <= H) {
        this.dev_eventi["M2"][t] = (this.eff_m2 / this.d2) * g;
      }
    }
    const manut = ((this.cv("SVI_MANUT") / 100) * (this.eff_m1 + this.eff_m2)) / 12 * g;
    for (let t = Math.max(this.lancio, this.m2_fine + 1); t <= H; t++) {
      this.dev_eventi["manutenzione"][t] = manut;
    }

    const evento = (nome: string, ggVal: number, mese_fine: number, mesi = 2) => {
      for (let u = mese_fine - mesi + 1; u <= mese_fine; u++) {
        if (u >= 1 && u <= H) {
          this.dev_eventi[nome][u] += (ggVal * g) / mesi;
        }
      }
    };

    const soglia = Math.trunc(Number(P.get("SVI_E04_SOGLIA")));
    let t04: number | null = null;
    for (let t = 1; t <= H; t++) {
      if (this.N[t] >= soglia) {
        t04 = t;
        break;
      }
    }
    if (t04 !== null) {
      evento("E-04", this.eff("SVI_M3_E04"), t04 - 1);
    }
    const b2Mesi = this.ai_piano.filter(([, s]) => s === "B2").map(([i]) => this._mese(i));
    this.b2_dal = b2Mesi.length > 0 ? Math.min(...b2Mesi) : null;
    if (this.b2_dal !== null) {
      evento("E-20", this.eff("SVI_M3_E20"), this.b2_dal - 1, 3);
    }
    if (this.ws_dal !== "mai") {
      evento("E-31", this.eff("SVI_M3_E31"), this.ws_dal - 1, 3);
      for (let t = this.ws_dal; t <= H; t++) {
        this.dev_eventi["WS manutenzione"][t] = (this.cv("TEC_CONN_WS_MANUT") / 12) * g;
      }
    }
    const k34 = Math.trunc(Number(P.get("SVI_E34_MESI")));
    for (let t = this.lancio; t <= Math.min(H, this.lancio + k34 - 1); t++) {
      this.dev_eventi["E-34"][t] = (this.eff("SVI_M3_E34") / k34) * g;
    }
    if (this.cambio !== "nessuno") {
      evento("cambio provider", this.cv("TEC_CAMBIO") * this.molt, this.cambio.mese - 1, 2);
    }

    this.dev_carico = Z(H);
    for (let t = 1; t <= H; t++) {
      let s = 0;
      for (const arr of Object.values(this.dev_eventi)) s += arr[t];
      this.dev_carico[t] = s;
    }
    const modo_ev = String(P.get("SVI_EVENTI"));
    if (modo_ev !== "capacita" && modo_ev !== "esterna") {
      throw new InputErratoError("SVI_EVENTI: capacita · esterna");
    }
    this.ev_esterni = Z(H);
    if (modo_ev === "esterna") {
      for (const k of ["E-04", "E-20", "E-31", "E-34", "cambio provider", "WS manutenzione"]) {
        for (let t = 1; t <= H; t++) {
          this.ev_esterni[t] += this.dev_eventi[k][t];
        }
      }
    }
    for (let t = 1; t <= H; t++) {
      const carico_int = this.dev_carico[t] - this.ev_esterni[t];
      L.sviluppo[t] = Math.max(this.dev_piano[t], carico_int);
    }

    // SRE
    for (let t = 1; t <= H; t++) {
      if (t >= this.pil_inizio && this.N[t] > 0) {
        L.sre[t] = interp_lin(this.curva("TEC_SRE", this.provider(t)), this.N[t]) * this.ore_fte;
      }
    }

    // MLOps (solo B2)
    const mlops = this.C.rows
      .filter((r) => r.id === "TEC_AI_MLOPS")
      .map((r): [number, number] => [r.punto !== "oltre" ? parseFloat(r.punto) : 1e18, parseFloat(r.base)])
      .sort((a, b) => a[0] - b[0]);
    this.mlops_eur = Z(H);
    for (let t = 1; t <= H; t++) {
      if (this.stack(t) === "B2" && this.N[t] > 0) {
        const hit = mlops.find(([p]) => this.N[t] <= p)!;
        this.mlops_eur[t] = hit[1];
        L.mlops[t] = (hit[1] / 6500) * this.ore_fte;
      }
    }

    // Onboarding
    const mig: Record<string, number> = {};
    for (const r of this.C.rows) {
      if (r.id === "ONB_MIG_ORE") mig[r.opzione] = parseFloat(r.base);
    }
    const mixRows = this.C.rows
      .filter((r) => r.id === "ONB_MIG_MIX")
      .map((r) => r.base.split("/").map((x) => parseFloat(x) / 100));
    const fisse = this.cv("ONB_FORMAZIONE") + this.cv("ONB_SETUP");
    const livelli = ["L1", "L2A", "L2B", "L2C"];
    this.h_att = mixRows.map((mx) => mx.reduce((a, q, i) => a + q * mig[livelli[i]], 0) + fisse);
    let cum = 0;
    this.attiv = Z(H);
    for (let t = 1; t <= H; t++) {
      const n = getNum(R[t - 1], "attivazioni") + getNum(R[t - 1], "attivazioni_pilota");
      this.attiv[t] = n;
      for (let i = 0; i < Math.trunc(n); i++) {
        L.onboarding[t] += cum < 50 ? this.h_att[0] : this.h_att[1];
        cum += 1;
      }
    }

    // Assistenza
    this.ast_carico = this.C.rows.filter((r) => r.id === "AST_CARICO").map((r) => parseFloat(r.base));
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      const anz0 = getNum(r, "anz_0_12");
      const serv = getNum(r, "studi_serviti");
      L.assistenza[t] = anz0 * this.ore_ast(1) + (serv - anz0) * this.ore_ast(13);
    }

    // Vendita
    const dpf = this.m4.modo === "inserite" ? Number(P.get("CAN_DEMO_PER_FIRMA", 0)) : null;
    const doOre = this.cv("CAN_DEMO_ORE");
    const coOre = this.cv("CAN_CHIUSURA_ORE");
    this.demo = Z(H);
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      const cfirm = getNum(r, "contratti_firmati");
      const apil = getNum(r, "accordi_pilota");
      const firme = cfirm + apil;
      const demoVal = dpf !== null ? cfirm * dpf + apil : getNum(r, "demo_svolte");
      this.demo[t] = demoVal;
      L.vendita[t] = demoVal * doOre + firme * coOre;
    }
    this.L = L;
  }

  util(ruolo: string): number {
    const map = this.P.get<Record<string, number>>("RIS_UTILIZZO", {});
    return Number(map[ruolo] ?? 1.0);
  }

  private _fase(att: Attivita, t: number): Record<string, number> {
    const cop = this.P.get<CoperturaFase[]>(COP_ATT[att], [{ quote: { esterna: 1.0 } }]);
    let idx = 0;
    for (let i = 0; i < cop.length; i++) {
      const f = cop[i];
      if (t >= (f.dal_mese ?? 1) && this.N[Math.min(t, this.N.length - 1)] >= (f.dal_studi ?? 0)) {
        idx = i;
      }
    }
    const prec = this._fase_max.get(`${att}|${t - 1}`) ?? 0;
    idx = Math.max(idx, prec);
    this._fase_max.set(`${att}|${t}`, idx);
    const q = cop[idx].quote;
    const sumQ = Object.values(q).reduce((a, b) => a + Number(b), 0);
    if (Math.abs(sumQ - 1) > 1e-6) {
      throw new InputErratoError(`K-12: quote di ${COP_ATT[att]} non sommano a 1`);
    }
    for (const s of Object.keys(q)) {
      if (!(s in RUOLI) && !["esterna", "non_retribuita", "founder"].includes(s)) {
        throw new InputErratoError(`${COP_ATT[att]}: fonte di copertura sconosciuta ${s}`);
      }
    }
    return q;
  }

  private _capacita_onboarding(): Array<[number, number]> | null {
    const P = this.P;
    const H = this.H;
    this._fase_max = new Map();
    const ext_max = Number(P.get("ONB_EXT_MAX_ORE", 1e9));
    const maxfte = P.get<Record<string, unknown>>("RIS_MAX_FTE", {});
    let vincolo = false;
    const caps: Array<[number, number]> = [];
    for (let t = 1; t <= H; t++) {
      const q = this._fase("onboarding", t);
      const dom = this.L.onboarding[t];
      let cap = 0.0;
      for (const [src, x] of Object.entries(q)) {
        if (x <= 0) continue;
        if (src === "esterna") {
          cap += ext_max;
        } else if (src in RUOLI && src in maxfte) {
          cap += ((a_gradini(maxfte[src], t) * this.ore_fte * this.util(src)) / Math.max(x, EPS)) * x;
        } else {
          cap = 1e12;
        }
      }
      const h = this.h_att[1];
      caps.push([t, cap < 1e11 ? Math.floor(cap / h) : 1_000_000]);
      if (dom > cap + EPS) {
        vincolo = true;
      }
    }
    return vincolo ? caps : null;
  }

  private _coperture(): void {
    const P = this.P;
    const H = this.H;
    this._fase_max = new Map();
    const lag = Math.trunc(Number(P.get("RIS_LAG_ASSUNZIONE")));
    const toll = Number(P.get("RIS_TOLLERANZA", 0));
    const maxfte = P.get<Record<string, unknown>>("RIS_MAX_FTE", {});
    const ecc_regola = String(P.get("RIS_ECCEDENZA"));

    const q = {} as Record<Attivita, Array<Record<string, number> | null>>;
    for (const a of ATTIVITA) {
      const arr: Array<Record<string, number> | null> = [null];
      for (let t = 1; t <= H; t++) {
        arr.push(this._fase(a, t));
      }
      q[a] = arr;
    }
    this.quote = q;

    const dom = new Map<string, number[]>();
    const getDom = (src: string, a: Attivita): number[] => {
      const k = `${src}|${a}`;
      let arr = dom.get(k);
      if (!arr) {
        arr = Z(H);
        dom.set(k, arr);
      }
      return arr;
    };
    for (const a of ATTIVITA) {
      for (let t = 1; t <= H; t++) {
        for (const [src, x] of Object.entries(q[a][t]!)) {
          getDom(src, a)[t] += x * this.L[a][t];
        }
      }
    }
    this.dom = dom;

    this.fte = {};
    for (const r of Object.keys(RUOLI)) {
      this.fte[r] = Z(H);
      let prec = 0;
      for (let t = 1; t <= H; t++) {
        const piano = ((q.sviluppo[t]![r] ?? 0) * this.dev_piano[t]) / this.ore_fte;
        const u = Math.min(H, t + lag);
        let carSum = 0;
        for (const a of ATTIVITA) {
          if (a !== "sviluppo") {
            carSum += dom.get(`${r}|${a}`)?.[u] ?? 0;
          }
        }
        const car = carSum / (this.ore_fte * this.util(r));
        let need = car <= EPS ? 0 : Math.max(1, Math.ceil(car - toll - EPS));
        need = Math.max(need, prec);
        if (r in maxfte) {
          need = Math.min(need, a_gradini(maxfte[r], t));
        }
        prec = need;
        this.fte[r][t] = need + piano;
      }
    }

    const cap_fon = Z(H);
    const nfon = Number(P.get("FON_N", 0));
    const fonCapFte = Number(P.get("FON_CAPACITA_FTE"));
    const utilFon = this.util("founder");
    for (let t = 1; t <= H; t++) {
      if (t >= this.racc) {
        cap_fon[t] = nfon * fonCapFte * this.ore_fte * utilFon;
      }
    }
    const nr = P.get<unknown>("RIS_NON_RETRIB_ORE");
    const cap_nr = Z(H);
    for (let t = 1; t <= H; t++) {
      cap_nr[t] = a_gradini(nr, t);
    }

    this.coperte = new Map();
    this.eccedenza = {
      sviluppo: Z(H),
      sre: Z(H),
      mlops: Z(H),
      onboarding: Z(H),
      assistenza: Z(H),
      vendita: Z(H),
    };
    this.esterne = {
      sviluppo: Z(H),
      sre: Z(H),
      mlops: Z(H),
      onboarding: Z(H),
      assistenza: Z(H),
      vendita: Z(H),
    };
    this.cap = new Map();

    for (const src of [...Object.keys(RUOLI), "founder", "non_retribuita"]) {
      for (let t = 1; t <= H; t++) {
        let capVal: number;
        if (src in RUOLI) {
          const piano_h = (q.sviluppo[t]![src] ?? 0) * this.dev_piano[t];
          capVal = (this.fte[src][t] - piano_h / this.ore_fte) * this.ore_fte * this.util(src);
          capVal = capVal + (this.fte[src][t] > 0 ? toll * this.ore_fte : 0) + piano_h;
        } else if (src === "founder") {
          capVal = cap_fon[t];
        } else {
          capVal = cap_nr[t];
        }
        this.cap.set(`${src}|${t}`, capVal);
        let tot = 0;
        for (const a of ATTIVITA) {
          tot += dom.get(`${src}|${a}`)?.[t] ?? 0;
        }
        const f = tot <= capVal + EPS ? 1.0 : capVal / tot;
        for (const a of ATTIVITA) {
          const d = dom.get(`${src}|${a}`)?.[t] ?? 0;
          if (d <= 0) continue;
          const k = `${src}|${a}`;
          let arr = this.coperte.get(k);
          if (!arr) {
            arr = Z(H);
            this.coperte.set(k, arr);
          }
          arr[t] = d * f;
          this.eccedenza[a][t] += d * (1 - f);
        }
      }
    }

    const ext_max = Number(P.get("ONB_EXT_MAX_ORE", 1e9));
    for (const a of ATTIVITA) {
      for (let t = 1; t <= H; t++) {
        let e = dom.get(`esterna|${a}`)?.[t] ?? 0;
        if (a === "onboarding" && e > ext_max + EPS) {
          this.eccedenza[a][t] += e - ext_max;
          e = ext_max;
        }
        this.esterne[a][t] = e + (a === "sviluppo" ? this.ev_esterni[t] : 0);
      }
    }

    for (const a of ATTIVITA) {
      const mesi: number[] = [];
      for (let t = 1; t <= H; t++) {
        if (this.eccedenza[a][t] > 0.5) mesi.push(t);
      }
      if (mesi.length === 0) continue;
      const ore = mesi.reduce((acc, t) => acc + this.eccedenza[a][t], 0);
      if (ecc_regola === "blocco" || a === "vendita") {
        this.non_realizzabile.push(
          `capacità insufficiente per ${a}: ${fmtIntIT(ore)} h scoperte in ${mesi.length} mesi (da m${mesi[0]})`,
        );
      } else {
        this.avvisi.push(
          `${a}: ${fmtIntIT(ore)} h oltre la capacità coperta in ${mesi.length} mesi (da m${mesi[0]}), acquistate all'esterno (RIS_ECCEDENZA = esterna)`,
        );
        for (const t of mesi) {
          this.esterne[a][t] += this.eccedenza[a][t];
        }
      }
    }
    this.cap_fon = cap_fon;
  }

  private _paga(cls: ClasseCosto, mIn: number, eur: number, voce?: string): void {
    let m = mIn;
    if (this.fin_pre === "differite" && m < this.racc) {
      m = this.racc;
    }
    if (m <= this.H) {
      this.pag[cls][m] += eur;
      this.debiti_op[m] -= eur;
      if (voce) {
        if (!this.pag_voce[voce]) {
          this.pag_voce[voce] = Z(this.H);
        }
        this.pag_voce[voce][m] += eur;
      }
    }
  }

  private _registra(
    voce: string,
    T: string,
    cls: ClasseCosto,
    t: number,
    eur: number,
    iva = "it22",
    pag: "f" | "0" | "n" = "f",
  ): void {
    if (Math.abs(eur) < 1e-12 || t < 1 || t > this.H) return;
    const H = this.H;
    this.comp[cls][t] += eur;
    if (!this.voci[voce]) {
      this.voci[voce] = { T, cls, iva, serie: Z(H) };
    }
    this.voci[voce].serie[t] += eur;
    let v = 0.0;
    if (iva === "it22") {
      v = eur * this.iva;
      this.iva_acq[t] += v;
    } else if (iva === "rc") {
      this.iva_rc[t] += eur * this.iva;
    }
    if (pag === "f") {
      this._paga(cls, t + this.lag_pag, eur + v, voce);
    } else if (pag === "0") {
      this._paga(cls, t, eur + v, voce);
    }
    this.debiti_op[t] += eur + v;
  }

  private _annuale(
    voce: string,
    T: string,
    cls: ClasseCosto,
    inizio: number,
    premio_fn: (t: number) => number,
    iva = "it22",
    fine?: number,
  ): void {
    const H = this.H;
    const end = fine ?? H;
    let t = inizio;
    while (t <= end) {
      const p = premio_fn(t);
      const v = iva === "it22" ? p * this.iva : 0.0;
      this.iva_acq[t] += v;
      this.debiti_op[t] += p + v;
      this.prepagati[t] += p;
      this._paga(cls, t, p + v, voce);
      for (let u = t; u <= Math.min(t + 11, H); u++) {
        this.comp[cls][u] += p / 12;
        if (!this.voci[voce]) {
          this.voci[voce] = { T, cls, iva, serie: Z(H) };
        }
        this.voci[voce].serie[u] += p / 12;
        this.prepagati[u] -= p / 12;
        if (iva === "rc") {
          this.iva_rc[u] += (p / 12) * this.iva;
        }
      }
      t += 12;
    }
  }

  private _personale(voce: string, T: string, cls: ClasseCosto, t: number, b: BustaPagaRes, q: number): void {
    const H = this.H;
    const c = b.competenza * q;
    this.comp[cls][t] += c;
    if (!this.voci[voce]) {
      this.voci[voce] = { T, cls, iva: "fuori", serie: Z(H) };
    }
    this.voci[voce].serie[t] += c;
    this.debiti_op[t] += c;
    this._paga(cls, t, b.netto * q, voce);
    this._paga(cls, t + 1, b.versamenti_succ * q, voce);
    this.tfr[t] += b.tfr * q;
  }

  private _costi(): void {
    const P = this.P;
    const H = this.H;
    const R = this.m4.righe;
    const C = this.C;

    this.comp = { cogs: Z(H), attivazione: Z(H), vendita: Z(H), rnd: Z(H), gea: Z(H), compliance: Z(H) };
    this.pag = { cogs: Z(H), attivazione: Z(H), vendita: Z(H), rnd: Z(H), gea: Z(H), compliance: Z(H) };
    this.pag_voce = {};
    this.voci = {};
    this.iva_acq = Z(H);
    this.iva_rc = Z(H);
    this.debiti_op = Z(H);
    this.prepagati = Z(H);
    this.tfr = Z(H);
    this.personale_debiti = Z(H);

    const IV = this.iva_forn;
    const fx = 1.11 / Number(P.get("FX_USD_EUR"));
    const prz_ai = Number(P.get("TEC_AI_PREZZO_MOLT")) * fx;
    this._prz_ai = prz_ai;
    const N = this.N;
    this._doc_curve = this.curva("TEC_CONN_DOC");
    const aiBase = (s: string, d: number) =>
      this.cv("TEC_AI_STUDIO", "base", { opzione: s === "B2" ? "B2_VAR" : s, punto: `${d} poltrone` });

    this.ca = {
      est: { sviluppo: Z(H), sre: Z(H), mlops: Z(H), onboarding: Z(H), assistenza: Z(H), vendita: Z(H) },
      uso: { sviluppo: Z(H), sre: Z(H), mlops: Z(H), onboarding: Z(H), assistenza: Z(H), vendita: Z(H) },
      idle: { sviluppo: Z(H), sre: Z(H), mlops: Z(H), onboarding: Z(H), assistenza: Z(H), vendita: Z(H) },
    };

    // T1 infrastruttura
    const pre_m = Math.trunc(this.cv("TEC_INFRA_PRE_MESI"));
    for (let t = 1; t <= H; t++) {
      const pv = this.provider(t);
      if (t >= this.pil_inizio) {
        let x = interp_lin(this.curva("TEC_INFRA", pv), Math.max(N[t], 10));
        if (pv === "OVH_HDS" && String(P.get("TEC_SUPPORTO_HDS")) === "no") {
          if (N[t] > 50) {
            this.non_realizzabile.push("TEC_SUPPORTO_HDS = no ammesso solo con N ≤ 50");
          }
          x -= this.cv("TEC_SUPPORTO_HDS");
        }
        this._registra("TEC_INFRA", "T1", "cogs", t, x, IV["infra"]);
        if (
          this.cambio !== "nessuno" &&
          this.cambio.mese <= t &&
          t < this.cambio.mese + Math.trunc(this.cv("TEC_CAMBIO_SOVRAPP"))
        ) {
          this._registra(
            "TEC_CAMBIO_SOVRAPP",
            "T1",
            "cogs",
            t,
            interp_lin(this.curva("TEC_INFRA", this.cloud), Math.max(N[t], 10)),
            IV["infra"],
          );
        }
      } else if (this.pil_inizio - pre_m <= t && t < this.pil_inizio && t >= this.svi_inizio) {
        let x = interp_lin(this.curva("TEC_INFRA", pv), 10);
        if (pv === "OVH_HDS") {
          x -= this.cv("TEC_SUPPORTO_HDS");
        }
        this._registra("TEC_INFRA_PRE", "T1", "rnd", t, x, IV["infra"]);
      }
    }
    if (this.cambio !== "nessuno") {
      const t = this.cambio.mese;
      let sumServ = 0;
      for (let i = 0; i < t; i++) sumServ += getNum(R[i], "studi_serviti");
      const anni_medi = sumServ / Math.max(1, N[t]) / 12;
      const gb = N[t] * this.cv("TEC_DATI_STUDIO") * Math.max(anni_medi, 1 / 12);
      this._registra("TEC_EGRESS", "T1", "cogs", t, gb * this.cv("TEC_EGRESS", "base", { opzione: this.cloud }), IV["infra"]);
    }

    // T3 AI (consumo, GPU, varie) e test
    const picco = C.rows.filter((r) => r.id === "TEC_AI_PICCO").map((r) => parseFloat(r.base));
    const [q_up, , burst, rtfx, ggop, rid] = picco;
    const fabb = new Array<number>(H + 2).fill(0);
    const trans = this.cv("TEC_AI_B2_TRANSIZIONE");
    this._b2_trans = trans;
    for (let t = 1; t <= H; t++) {
      if (this.stack(t) === "B2" && N[t] > 0) {
        const p = ((getNum(R[t - 1], "audio_min") / ggop) * q_up) / 60 * burst;
        fabb[t] = Math.max(1, Math.ceil(p / rtfx - EPS)) + Math.trunc(rid);
      }
    }
    const gpu = gpu_pagate(fabb, Math.trunc(this.cv("TEC_AI_GPU_IMPEGNO")));
    this.gpu = gpu;
    const gpu_prezzo = this.cv("TEC_AI_GPU_STT");
    if (gpu.some((x) => x > 0) && (this.cloud.startsWith("AWS") || this.cloud.startsWith("HETZNER"))) {
      this.P.mancanti.add("TEC_AI_GPU_STT@" + this.cloud);
    }
    this.gpu_impegno_residuo = 0.0;
    const ct: Record<string, number> = {};
    for (const r of C.rows) {
      if (r.id === "TEC_CONN_TEST") ct[r.opzione] = parseFloat(r.base);
    }
    const tt = this._mese(P.get<string | number>("TEC_TEST_INIZIO"));
    for (let t = 1; t <= H; t++) {
      const s = this.stack(t);
      let cons = 0;
      for (const d of [1, 2, 3]) {
        const sd = getNum(R[t - 1], `studi_${d}p`);
        if (sd) cons += sd * this.ai_unit(d, t);
      }
      this._registra("TEC_AI_STUDIO", "T3", "cogs", t, cons, IV["ai"]);
      if (gpu[t]) {
        this._registra("TEC_AI_GPU_STT", "T3", "cogs", t, gpu[t] * gpu_prezzo, IV["gpu"]);
        this._registra(
          "TEC_AI_VARIE",
          "T3",
          "cogs",
          t,
          this.cv("TEC_AI_VARIE", "base", { opzione: "fisso" }) +
            N[t] * this.cv("TEC_AI_VARIE", "base", { opzione: "per studio" }),
          IV["gpu"],
        );
      }
      if (t >= tt) {
        const fase = t < this.pil_inizio ? "sviluppo" : "esercizio";
        const eq = this.cv("TEC_AI_TEST", "base", { opzione: fase });
        this._registra("TEC_AI_TEST", "T3", "rnd", t, eq * aiBase(s !== "B2" ? s : "B1", 2) * prz_ai, IV["ai"]);
        this._registra(
          "TEC_CONN_TEST",
          "T4",
          "rnd",
          t,
          ct["doc_produzione"] * this.prezzo_doc(t) + ct["fea_produzione"] * this.m4.fea_unit(t),
          IV["connettori"],
        );
        this._registra(
          "TEC_CONN_TEST_WA",
          "T4",
          "rnd",
          t,
          ct["whatsapp"] * this.cv("SRV_WA_TARIFFA", "base", { opzione: "utility" }),
          IV["wa"],
        );
      }
    }
    if (gpu[H]) {
      this.gpu_impegno_residuo = gpu[H] * gpu_prezzo * 6;
    }

    // T4 connettori e servizi
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      this._registra(
        "TEC_CONN_DOC",
        "T4",
        "cogs",
        t,
        getNum(r, "documenti_fiscali") * this.q_intermediario(t) * this.prezzo_doc(t),
        IV["connettori"],
      );
      this._registra("SRV_FEA_COSTO", "T4", "cogs", t, getNum(r, "firme_fea_toof") * this.m4.fea_unit(t), IV["fea"]);
      if (this.m4.srv["WA"] !== "diretto" && this.m4.srv["WA"] !== "non_attivo") {
        let waSum = 0;
        for (const d of [1, 2, 3]) waSum += getNum(r, `studi_${d}p`) * this.m4.wa_costo[d];
        this._registra("SRV_WA_COSTO", "T4", "cogs", t, waSum, IV["wa"]);
      }
      const scToof = getNum(r, "studi_conserv_toof");
      if (scToof) {
        this._registra(
          "SRV_CONSERV_COSTO",
          "T4",
          "cogs",
          t,
          scToof * interp_totali(this.m4.conserv_curva, N[t]),
          IV["conserv"],
        );
      }
      this._registra("INC_SDI_TOOF", "T12", "cogs", t, getNum(r, "fatture_n") * this.prezzo_doc(t), IV["connettori"]);
    }
    if (String(P.get("TEC_GMAIL_READONLY")) === "si") {
      this._annuale("TEC_CONN_CASA", "T4", "cogs", this.lancio, () => this.cv("TEC_CONN_CASA"), IV["casa"]);
    }

    // T12 commissioni di incasso
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      this._registra(
        "INC_COMMISSIONI",
        "T12",
        "cogs",
        t,
        this.commissioni(getNum(r, "incassi_n"), getNum(r, "incassi"), getNum(r, "fatturato_netto")),
        IV["commissioni"],
        "0",
      );
    }

    // T9 vendita (non personale)
    const lag_acq = Math.trunc(Number(P.get("ACQ_LAG")));
    this.cac_var_firma = Z(H);
    const acqFisso = Number(P.get("ACQ_FISSO"));
    const acqCacVar = Number(P.get("ACQ_CAC_VAR"));
    for (let t = 1; t <= H; t++) {
      if (t >= Math.max(this.racc, this.lancio - lag_acq)) {
        this._registra("ACQ_FISSO", "T9", "vendita", t, acqFisso, IV["marketing"]);
      }
      const u = t + lag_acq;
      if (u <= H) {
        const r = R[u - 1];
        const nr = getNum(r, "contratti_firmati") - getNum(r, "firmati_referral");
        this._registra("ACQ_CAC_VAR", "T9", "vendita", Math.max(t, this.racc), nr * acqCacVar, IV["marketing"]);
        this.cac_var_firma[u] += nr * acqCacVar;
      }
    }
    if (this.m4.modo === "imbuto") {
      const quota = Number(P.get("CAN_PARTNER_QUOTA"));
      this.P.mancanti.add("CAN_LEAD_COSTO");
      for (let t = 1; t <= H; t++) {
        this._registra(
          "CAN_PARTNER_QUOTA",
          "T9",
          "cogs",
          t,
          (getNum(R[t - 1], "studi_canale_partner") / Math.max(1, N[t])) * getNum(R[t - 1], "ricavi_canoni") * quota,
          IV["marketing"],
        );
      }
    }

    // Lavoro esterno
    const tariffa: Record<Attivita, number> = {
      sviluppo: this.cv("RIS_COSTO_GG_EXT", "base", { opzione: "full-stack senior" }) / this.ore_gg,
      sre: this.cv("RIS_COSTO_GG_EXT", "base", { opzione: "DevOps/SRE senior" }) / this.ore_gg,
      mlops: 6500 / this.ore_fte,
      onboarding: this.cv("ONB_ORA_EXT"),
      assistenza: Number(P.get("AST_ORA_EXT", 0)),
      vendita: 0.0,
    };
    this.tariffa_ext = tariffa;
    for (const a of ATTIVITA) {
      for (let t = 1; t <= H; t++) {
        const h = this.esterne[a][t];
        if (h > 0) {
          this._registra(`EST_${a.toUpperCase()}`, T_ATT[a], CLASSE_ATT[a], t, h * tariffa[a], IV["esterni"]);
          this.ca.est[a][t] += h * tariffa[a];
        }
      }
    }

    // T8 personale (ruoli)
    const coeff = this.cv("RIS_COSTO_AZIENDA");
    const mens = Math.trunc(Number(P.get("RIS_MENSILITA", 13)));
    const rit_q = Number(P.get("RIS_RITENUTE", 0));
    const sdr_var = Number(P.get("RIS_SDR_VARIABILE", 0));
    this.costo_ruolo = {};
    for (const [ruolo, casa] of Object.entries(RUOLI)) {
      this.costo_ruolo[ruolo] = Z(H);
      const ral = this.ruolo_ral(ruolo) + (ruolo === "commerciale SDR" ? sdr_var : 0);
      for (let t = 1; t <= H; t++) {
        const f = this.fte[ruolo][t];
        if (f <= 0) continue;
        const c = (f * ral * coeff) / 12;
        this.costo_ruolo[ruolo][t] = c;
        const capVal = this.cap.get(`${ruolo}|${t}`) ?? 0;
        const usi: Record<Attivita, number> = {
          sviluppo: this.coperte.get(`${ruolo}|sviluppo`)?.[t] ?? 0,
          sre: this.coperte.get(`${ruolo}|sre`)?.[t] ?? 0,
          mlops: this.coperte.get(`${ruolo}|mlops`)?.[t] ?? 0,
          onboarding: this.coperte.get(`${ruolo}|onboarding`)?.[t] ?? 0,
          assistenza: this.coperte.get(`${ruolo}|assistenza`)?.[t] ?? 0,
          vendita: this.coperte.get(`${ruolo}|vendita`)?.[t] ?? 0,
        };
        const tot = ATTIVITA.reduce((acc, a) => acc + usi[a], 0);
        const den = Math.max(capVal, tot, EPS);
        const quoteCls: Partial<Record<ClasseCosto, number>> = {};
        for (const a of ATTIVITA) {
          quoteCls[CLASSE_ATT[a]] = (quoteCls[CLASSE_ATT[a]] ?? 0) + usi[a] / den;
          this.ca.uso[a][t] += (c * usi[a]) / den;
        }
        const sumQuote = Object.values(quoteCls).reduce((acc, x) => acc + (x ?? 0), 0);
        const idleQ = Math.max(0.0, 1 - sumQuote);
        this.ca.idle[RUOLO_ATT[ruolo]][t] += c * idleQ;
        quoteCls[casa] = (quoteCls[casa] ?? 0) + idleQ;
        const b = busta_paga(c, coeff, mens, rit_q, t, ((t - 1) % 12) + 1);
        for (const [cls, qq] of Object.entries(quoteCls) as Array<[ClasseCosto, number]>) {
          if (qq <= 0) continue;
          this._personale(`RIS_${ruolo}`, "T8", cls, t, b, qq);
        }
      }
    }

    // Founder retribuiti
    const nfon = Number(P.get("FON_N", 0));
    const comp = Number(P.get("FON_COMP", 0));
    const imput = P.get<Record<string, number>>("FON_IMPUTAZIONE", { gea: 1.0 });
    const imputSum = Object.values(imput).reduce((a, b) => a + Number(b), 0);
    if (Math.abs(imputSum - 1) > 1e-6) {
      throw new InputErratoError("FON_IMPUTAZIONE deve sommare a 1");
    }
    const fonDec = P.get<string | number>("FON_DEC");
    const dec = fonDec === "raccolta" ? this.racc : Math.trunc(Number(fonDec));
    const amm = String(P.get("FON_REGIME")) === "amministratore";
    const cgs = amm ? this.cv("RIS_COEFF_GS") : coeff;
    this.costo_founder = Z(H);
    for (let t = dec; t <= H; t++) {
      const c = nfon * comp;
      if (c <= 0) continue;
      this.costo_founder[t] = c;
      const capVal = this.cap_fon[t];
      const quoteCls: Partial<Record<ClasseCosto, number>> = {};
      for (const a of ATTIVITA) {
        const h = this.coperte.get(`founder|${a}`)?.[t] ?? 0;
        if (h > 0) {
          quoteCls[CLASSE_ATT[a]] = (quoteCls[CLASSE_ATT[a]] ?? 0) + h / Math.max(capVal, EPS);
          this.ca.uso[a][t] += (c * h) / Math.max(capVal, EPS);
        }
      }
      const sumQ = Object.values(quoteCls).reduce((acc, x) => acc + (x ?? 0), 0);
      const resto = Math.max(0.0, 1 - sumQ);
      for (const [k, v] of Object.entries(imput)) {
        quoteCls[k as ClasseCosto] = (quoteCls[k as ClasseCosto] ?? 0) + resto * v;
      }
      const b = busta_paga(c, cgs, 12, rit_q, t, ((t - 1) % 12) + 1, 1 / 13.5, amm);
      for (const [cls, qq] of Object.entries(quoteCls) as Array<[ClasseCosto, number]>) {
        if (qq > 0) {
          this._personale("FON_COMP", "T8", cls, t, b, qq);
        }
      }
    }

    // Strumenti per posto
    const risStrum = this.cv("RIS_STRUMENTI");
    const astStrum = Number(P.get("AST_STRUMENTI", 0));
    for (let t = 1; t <= H; t++) {
      const dev_int =
        (this.coperte.get("full-stack senior|sviluppo")?.[t] ?? 0) +
        (this.coperte.get("founder|sviluppo")?.[t] ?? 0) +
        (this.coperte.get("non_retribuita|sviluppo")?.[t] ?? 0);
      const posti = dev_int / this.ore_fte;
      this._registra("RIS_STRUMENTI", "T7", "rnd", t, posti * risStrum, IV["strumenti"]);
      const astCost = this.fte["assistenza clienti"][t] * astStrum;
      this._registra("AST_STRUMENTI", "T6", "cogs", t, astCost, IV["strumenti"]);
      this.ca.est.assistenza[t] += astCost;
    }

    // T10 G&A
    const g0 = this.racc;
    const cost = this.cv("GEA_COSTITUZIONE");
    const imposte_fisse = 200 + 156 + 110 + 309.87;
    this._registra("GEA_COSTITUZIONE", "T10", "gea", g0, cost - imposte_fisse, IV["costituzione_onorario"]);
    this._registra("GEA_COSTITUZIONE_IMPOSTE", "T10", "gea", g0, imposte_fisse, IV["imposte"], "0");
    const varie_q = Number(P.get("GEA_VARIE", 0));
    const geaComm = Number(P.get("GEA_COMMERCIALISTA", 0));
    const geaPaghe = Number(P.get("GEA_PAGHE", 0));
    const geaBanca = Number(P.get("GEA_BANCA", 0));
    const geaSw = this.cv("GEA_SOFTWARE");
    const geaSede = this.cv("GEA_SEDE");
    const geaLibri = this.cv("GEA_TASSA_LIBRI");
    const geaCciaa = this.cv("GEA_CCIAA");
    for (let t = g0; t <= H; t++) {
      const mc = ((t - 1) % 12) + 1;
      const fteSum = Object.keys(RUOLI).reduce((acc, r) => acc + this.fte[r][t], 0);
      const persone = Math.ceil(fteSum - EPS) + (t >= dec && comp > 0 ? nfon : 0);
      const gea: Array<[string, number, string, "f" | "0"]> = [];
      if (mc === 3 && t > 12) gea.push(["GEA_TASSA_LIBRI", geaLibri, IV["imposte"], "0"]);
      if (mc === 6) gea.push(["GEA_CCIAA", geaCciaa, IV["imposte"], "0"]);
      gea.push(["GEA_COMMERCIALISTA", geaComm / 12, IV["gea_servizi"], "f"]);
      gea.push(["GEA_PAGHE", geaPaghe * persone, IV["gea_servizi"], "f"]);
      gea.push(["GEA_BANCA", geaBanca, IV["banca"], "0"]);
      gea.push(["GEA_SOFTWARE", geaSw * persone, IV["software"], "f"]);
      gea.push(["GEA_SEDE", geaSede, IV["gea_servizi"], "f"]);
      const base = gea.reduce((acc, [, x]) => acc + x, 0);
      for (const [v, x, iv, pg] of gea) {
        this._registra(v, "T10", "gea", t, x, iv, pg);
      }
      this._registra("GEA_VARIE", "T10", "gea", t, base * varie_q, IV["gea_servizi"]);
    }
    const geaAss = Number(P.get("GEA_ASSICURAZIONI", 0));
    this._annuale("GEA_ASSICURAZIONI", "T10", "gea", g0, () => geaAss, IV["rc_polizza"]);

    const finTranche = P.get<TrancheSpec[]>("FIN_TRANCHE", []);
    const mesi_racc =
      finTranche.length > 0
        ? Array.from(new Set(finTranche.map((x) => x.mese))).sort((a, b) => a - b)
        : [this.racc];
    const geaLegRacc = Number(P.get("GEA_LEGALE_RACCOLTA", 0));
    for (const m of mesi_racc) {
      this._registra("GEA_LEGALE_RACCOLTA", "T10", "gea", m, geaLegRacc, IV["legale"]);
    }

    // T11 legale e compliance
    const copLeg = String(P.get("COP_LEGALE"));
    const fattore_leg = ({ esterna: 1.0, mista: 0.5, interna: 0.0 } as Record<string, number>)[copLeg];
    if (fattore_leg === undefined) {
      throw new InputErratoError(`COP_LEGALE sconosciuta: ${copLeg}`);
    }
    let leg = 0;
    for (const k of ["01A", "01B", "02A", "02B", "03A", "03B"]) {
      leg += this.cv(`CMP_LEG_${k}`) * (k.endsWith("A") ? 1.0 : fattore_leg);
    }
    if (copLeg === "interna") leg = 0.0;
    for (let t = this.svi_inizio; t <= this.m1_fine; t++) {
      this._registra("CMP_LEG", "T11", "compliance", t, leg / this.d1, IV["legale"]);
    }
    const copTestSic = String(P.get("COP_TEST_SICUREZZA"));
    if (copTestSic === "esterna") {
      this._registra("CMP_TEST_INIZ", "T11", "compliance", this.lancio - 1, this.cv("CMP_TEST_INIZ"), IV["compliance"]);
    }
    const sic = this.curva("CMP_TEST_SICUREZZA");
    const dpo = this.curva("CMP_DPO");
    const prv = this.curva("CMP_PRIVACY_MANUT");
    const fis = this.curva("CMP_MANUT_FISC");
    const soglia_dpo = Number(P.get("CMP_DPO_SOGLIA", 0));
    const copDpo = String(P.get("COP_DPO"));
    let oltre = false;
    for (let t = this.lancio; t <= H; t++) {
      const n = Math.max(N[t], 10);
      if (n > 1000) oltre = true;
      if ((t - this.lancio) % 12 === 0 && t > this.lancio && copTestSic === "esterna") {
        this._registra("CMP_TEST_SICUREZZA", "T11", "compliance", t, interp_lin(sic, n), IV["compliance"]);
      }
      if (N[t] >= soglia_dpo && copDpo === "esterna") {
        this._registra("CMP_DPO", "T11", "compliance", t, interp_lin(dpo, n) / 12, IV["compliance"]);
      }
      this._registra("CMP_PRIVACY_MANUT", "T11", "compliance", t, interp_lin(prv, n) / 12, IV["compliance"]);
      this._registra("CMP_MANUT_FISC", "T11", "compliance", t, interp_lin(fis, n) / 12, IV["compliance"]);
    }
    if (oltre) {
      this.avvisi.push("K-17: compliance oltre 1.000 studi estrapolata dalle ultime due fasce");
    }
    const rc_dal = this._mese(P.get<string | number>("CMP_RC_DAL"));
    const maxN = Math.max(...N);
    const rc_oltre = maxN > 200 ? Number(P.get("CMP_RC_OLTRE_200", 0)) : 0.0;
    const rcBase = this.cv("CMP_RC");
    this._annuale("CMP_RC", "T11", "compliance", rc_dal, (t) => (N[t] > 200 ? rc_oltre : rcBase), IV["rc_polizza"]);

    if (this.mdr) {
      const [una, ann] = C._r("CMP_MDR")[0].base.split(" + ").map((x) => parseFloat(x.replace(/\./g, "")));
      const dur = Math.trunc(Number(P.get("MDR_DURATA")));
      for (let t = this.svi_inizio; t < this.svi_inizio + dur; t++) {
        this._registra("CMP_MDR", "T11", "compliance", t, una / dur, IV["mdr"]);
      }
      for (let t = this.svi_inizio + dur; t <= H; t++) {
        this._registra("CMP_MDR_ANNUO", "T11", "compliance", t, ann / 12, IV["mdr"]);
      }
    }
    if (String(P.get("CMP_ISO")) === "si") {
      const [una, ann] = C._r("CMP_ISO")[0].base.split(" + ").map((x) => parseFloat(x.replace(/\./g, "")));
      this._registra("CMP_ISO", "T11", "compliance", this.lancio, una, IV["compliance"]);
      for (let t = this.lancio; t <= H; t++) {
        this._registra("CMP_ISO_ANNUO", "T11", "compliance", t, ann / 12, IV["compliance"]);
      }
    }

    // Spese prima della raccolta
    let pre = 0;
    for (const c of CLASSI) {
      for (let t = 1; t < this.racc; t++) {
        pre += this.comp[c][t];
      }
    }
    if (pre > EPS) {
      if (this.fin_pre === "vietate") {
        this.non_realizzabile.push(`spese prima della raccolta (${fmtIntIT(pre)} €) con FIN_PRE = vietate`);
      } else if (this.fin_pre === "fonte_dichiarata") {
        const f = P.get<{ importo: number; fonte: string }>("FIN_PRE_FONTE");
        if (f && f.importo + EPS < pre) {
          this.non_realizzabile.push("spese prima della raccolta oltre la fonte dichiarata");
        }
      }
    }
  }

  private _conto_economico(): void {
    const P = this.P;
    const H = this.H;
    const R = this.m4.righe;
    const keys = [
      "ricavi",
      "cogs",
      "margine_lordo",
      "attivazione",
      "margine_dopo_attivazione",
      "vendita",
      "rnd",
      "gea",
      "compliance",
      "perdite_crediti",
      "ebitda",
      "ammortamenti",
      "ebit",
      "oneri_finanziari",
      "ebt",
      "ires",
      "irap",
      "imposte",
      "risultato_netto",
      "capitalizzato",
    ];
    const ce: Record<string, number[]> = {};
    for (const k of keys) ce[k] = Z(H);

    const cap = String(P.get("SVI_CAPITALIZZA")) === "si";
    const vita = Math.trunc(Number(P.get("SVI_VITA_UTILE", 5))) * 12;
    let tot_cap = 0.0;
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      ce.ricavi[t] = getNum(r, "ricavi_totali");
      for (const c of CLASSI) {
        ce[c][t] = this.comp[c][t];
      }
      if (cap && this.svi_inizio <= t && t < this.lancio) {
        let x = 0;
        for (const v of Object.values(this.voci)) {
          if (v.cls === "rnd") x += v.serie[t];
        }
        ce.capitalizzato[t] = x;
        ce.rnd[t] -= x;
        tot_cap += x;
      }
      ce.perdite_crediti[t] = getNum(r, "perdite_crediti") - getNum(r, "iva_recuperabile_perdite");
    }
    if (cap && tot_cap) {
      for (let t = this.lancio; t <= Math.min(H, this.lancio + vita - 1); t++) {
        ce.ammortamenti[t] = tot_cap / vita;
      }
    }
    this.ce = ce;
  }

  private _chiudi_ce(inter_iva: number[]): void {
    const P = this.P;
    const H = this.H;
    const ce = this.ce;
    for (let t = 1; t <= H; t++) {
      ce.margine_lordo[t] = ce.ricavi[t] - ce.cogs[t];
      ce.margine_dopo_attivazione[t] = ce.margine_lordo[t] - ce.attivazione[t];
      ce.ebitda[t] =
        ce.margine_dopo_attivazione[t] -
        ce.vendita[t] -
        ce.rnd[t] -
        ce.gea[t] -
        ce.compliance[t] -
        ce.perdite_crediti[t];
      ce.ebit[t] = ce.ebitda[t] - ce.ammortamenti[t];
      ce.oneri_finanziari[t] = inter_iva[t];
      ce.ebt[t] = ce.ebit[t] - ce.oneri_finanziari[t];
    }
    const anni = H / 12;
    const ebt: number[] = [];
    const base_irap: number[] = [];
    const amm = String(P.get("FON_REGIME")) === "amministratore";
    for (let y = 1; y <= anni; y++) {
      const a = 12 * (y - 1) + 1;
      const b = 12 * y;
      ebt.push(sumSlice(ce.ebt, a, b));
      base_irap.push(sumSlice(ce.ebit, a, b) + (amm ? sumSlice(this.costo_founder, a, b) : 0));
    }
    const modo = String(P.get("TAX_MODO"));
    if (modo === "DS") {
      this.P.mancanti.add("TAX_MODO");
    }
    let imp = imposte(ebt, base_irap, this.C.val("TAX_IRES") / 100, this.C.val("TAX_IRAP") / 100);
    if (modo !== "calcolate") {
      imp = imp.map((x) => ({ ...x, ires: 0.0, irap: 0.0 }));
      this.avvisi.push(`TAX_MODO = ${modo}: imposte sul reddito azzerate in modo visibile`);
    }
    this.imposte_anno = imp;
    for (let idx = 0; idx < imp.length; idx++) {
      const y = idx + 1;
      ce.ires[12 * y] = imp[idx].ires;
      ce.irap[12 * y] = imp[idx].irap;
    }
    for (let t = 1; t <= H; t++) {
      ce.imposte[t] = ce.ires[t] + ce.irap[t];
      ce.risultato_netto[t] = ce.ebt[t] - ce.imposte[t];
    }
    this.vers_imposte = versamenti_imposte(
      imp.map((x) => x.ires + x.irap),
      H,
    );
  }

  private _cassa(): void {
    const P = this.P;
    const H = this.H;
    const R = this.m4.righe;
    const iva_out = Z(H);
    for (let t = 1; t <= H; t++) {
      iva_out[t] = getNum(R[t - 1], "iva_vendite_netta") - getNum(R[t - 1], "iva_recuperabile_perdite");
    }
    const liq = String(P.get("IVA_LIQ"));
    const soglia = 500000.0;
    const vol: number[] = [0.0];
    for (let y = 1; y <= H / 12; y++) {
      let s = 0;
      for (let t = 12 * (y - 1) + 1; t <= 12 * y; t++) s += getNum(R[t - 1], "fatturato_netto");
      vol.push(s);
    }
    const regime = (y: number): "mensile" | "trimestrale" => {
      if (liq === "mensile") return "mensile";
      return y === 1 || vol[y - 1] <= soglia ? "trimestrale" : "mensile";
    };
    this.regime_iva = {};
    for (let y = 1; y <= H / 12; y++) this.regime_iva[y] = regime(y);

    const { vers: vers_iva, inter: inter_iva, riporto: cred_iva } = liquida_iva(iva_out, this.iva_acq, regime, H);
    this.iva_out = iva_out;
    this.vers_iva = vers_iva;
    this.inter_iva = inter_iva;
    this.credito_iva_fine = cred_iva;
    this._chiudi_ce(inter_iva);

    const ce = this.ce;
    const cf: Record<string, number[]> = {};
    for (const k of [
      "incassi",
      "rimborsi",
      "uscite_fornitori_personale",
      "versamenti_iva",
      "versamenti_imposte",
      "flusso_operativo",
      "flusso_investimenti",
      "flusso_finanziamenti",
      "flusso_netto",
      "cassa_senza_capitale",
      "uscite_lorde",
    ]) {
      cf[k] = Z(H);
    }
    P.get("FIN_ALTRE"); // registrata come letta, mai nel capitale base
    const pre_fonte =
      this.fin_pre === "fonte_dichiarata" ? P.get<{ importo: number; fonte: string }>("FIN_PRE_FONTE") : null;
    let cum = Number(P.get("FIN_CASSA_INIZIALE"));
    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      cf.incassi[t] = getNum(r, "incassi");
      cf.rimborsi[t] = getNum(r, "rimborsi");
      cf.uscite_fornitori_personale[t] = CLASSI.reduce((acc, c) => acc + this.pag[c][t], 0);
      cf.versamenti_iva[t] = vers_iva[t];
      cf.versamenti_imposte[t] = this.vers_imposte[t];
      const capx = ce.capitalizzato[t];
      const uscite = cf.uscite_fornitori_personale[t] + vers_iva[t] + this.vers_imposte[t];
      cf.uscite_lorde[t] = uscite + cf.rimborsi[t];
      cf.flusso_operativo[t] = cf.incassi[t] - cf.rimborsi[t] - uscite + capx;
      cf.flusso_investimenti[t] = -capx;
      if (pre_fonte && t === 1) {
        cf.flusso_finanziamenti[t] += pre_fonte.importo;
      }
      cf.flusso_netto[t] = cf.flusso_operativo[t] + cf.flusso_investimenti[t] + cf.flusso_finanziamenti[t];
      cum += cf.flusso_netto[t];
      cf.cassa_senza_capitale[t] = cum;
    }
    this.cf = cf;
  }

  private _finanziamento(): void {
    const P = this.P;
    const H = this.H;
    const cf = this.cf;
    const spec = P.get<RiservaSpec>("FIN_RISERVA");
    const { R: R_, media } = riserva(spec, cf.uscite_lorde, cf.cassa_senza_capitale, H);
    const fBase = fabbisogno(cf.cassa_senza_capitale, R_, H);
    const op12 = sumSlice(cf.flusso_operativo, H - 11, H);
    const brucia = op12 < 0 || fBase.mese_minimo >= H - 1;
    if (brucia) {
      this.avvisi.push("a fine orizzonte la cassa operativa è ancora negativa: il fabbisogno è limitato all'orizzonte");
    }

    const tranche = P.get<TrancheSpec[]>("FIN_TRANCHE", []);
    const capitale = Z(H);
    let modo: "fabbisogno" | "capitale_disponibile";
    let B: CapitaleDisponibileRes | undefined;
    if (tranche.length > 0) {
      modo = "capitale_disponibile";
      B = capitale_disponibile(cf.cassa_senza_capitale, tranche, R_, H);
      for (const x of tranche) {
        if (x.mese <= H) capitale[x.mese] += x.eur;
      }
      if (B.tranche_tardive.length > 0) {
        this.non_realizzabile.push(
          "raccolta tardiva: la cassa è negativa prima della tranche " +
            B.tranche_tardive.map((x) => `m${x.mese}`).join(", "),
        );
      }
    } else {
      modo = "fabbisogno";
      capitale[this.racc] = fBase.K;
      if (fBase.primo_mese_deficit !== null && fBase.primo_mese_deficit < this.racc) {
        this.non_realizzabile.push(
          `deficit di cassa a m${fBase.primo_mese_deficit}, prima della raccolta (m${this.racc})`,
        );
      }
    }
    this.capitale = capitale;
    const cassa = Z(H);
    let cum = 0.0;
    for (let t = 1; t <= H; t++) {
      cum += capitale[t];
      cf.flusso_finanziamenti[t] += capitale[t];
      cf.flusso_netto[t] += capitale[t];
      cassa[t] = cf.cassa_senza_capitale[t] + cum;
    }
    cf.cassa = cassa;

    this.fin = {
      ...fBase,
      criterio_riserva: spec,
      uscite_medie: media,
      brucia_a_fine_piano: brucia,
      modo,
      B,
      cassa_fine: cassa[H],
      altre_fonti_non_incluse: P.get<unknown[]>("FIN_ALTRE", []),
    };

    this._stato_patrimoniale();
    const sp = this.sp;
    this.saldi_fine = {
      cassa: sp.cassa[H],
      "crediti verso clienti (IVA inclusa)": sp.crediti_clienti[H],
      "credito IVA riportato (non è cassa)": sp.credito_iva[H],
      "risconti attivi (polizze e canoni pagati in anticipo)": sp.risconti_attivi[H],
      "debiti verso fornitori, personale ed enti": sp.debiti_fornitori_personale[H],
      "TFR maturato": sp.tfr[H],
      "debito IVA": sp.debito_iva[H],
      "debito per imposte": sp.debito_imposte[H],
      "risconti passivi (servizio già fatturato da erogare)": sp.risconti_passivi[H],
      "impegno GPU residuo stimato": this.gpu_impegno_residuo,
      "personale in organico (FTE) da retribuire oltre l'orizzonte": Object.keys(RUOLI).reduce(
        (acc, r) => acc + this.fte[r][H],
        0,
      ),
    };
  }

  private _stato_patrimoniale(): void {
    const H = this.H;
    const R = this.m4.righe;
    const ce = this.ce;
    const cf = this.cf;
    const spKeys = [
      "cassa",
      "crediti_clienti",
      "fatture_da_emettere",
      "credito_iva",
      "risconti_attivi",
      "immobilizzazioni",
      "credito_imposte",
      "debiti_fornitori_personale",
      "tfr",
      "debito_iva",
      "debito_imposte",
      "risconti_passivi",
      "capitale_versato",
      "risultati_cumulati",
      "squadratura",
    ];
    const sp: Record<string, number[]> = {};
    for (const k of spKeys) sp[k] = Z(H);

    let d_op = 0.0;
    let d_tfr = 0.0;
    let d_iva = 0.0;
    let d_imp = 0.0;
    let immob = 0.0;
    let ris = 0.0;
    let prep = 0.0;
    let cap = Number(this.P.get("FIN_CASSA_INIZIALE"));

    for (let t = 1; t <= H; t++) {
      const r = R[t - 1];
      d_op += this.debiti_op[t];
      prep += this.prepagati[t];
      d_tfr += this.tfr[t];
      d_op -= this.tfr[t];
      d_iva += this.iva_out[t] - this.iva_acq[t] - (this.vers_iva[t] - this.inter_iva[t]);
      d_imp += ce.imposte[t] - this.vers_imposte[t];
      immob += ce.capitalizzato[t] - ce.ammortamenti[t];
      cap += this.capitale[t] + (cf.flusso_finanziamenti[t] - this.capitale[t]);
      ris += ce.risultato_netto[t];

      sp.cassa[t] = cf.cassa[t];
      sp.crediti_clienti[t] = getNum(r, "crediti_non_scaduti") + getNum(r, "crediti_scaduti");
      sp.fatture_da_emettere[t] = getNum(r, "fatture_da_emettere");
      sp.risconti_passivi[t] = getNum(r, "risconti_passivi");
      sp.credito_iva[t] = Math.max(0.0, -d_iva);
      sp.debito_iva[t] = Math.max(0.0, d_iva);
      sp.debiti_fornitori_personale[t] = d_op;
      sp.risconti_attivi[t] = prep;
      sp.tfr[t] = d_tfr;
      sp.credito_imposte[t] = Math.max(0.0, -d_imp);
      sp.debito_imposte[t] = Math.max(0.0, d_imp);
      sp.immobilizzazioni[t] = immob;
      sp.capitale_versato[t] = cap;
      sp.risultati_cumulati[t] = ris;

      const att =
        sp.cassa[t] +
        sp.crediti_clienti[t] +
        sp.fatture_da_emettere[t] +
        sp.credito_iva[t] +
        sp.risconti_attivi[t] +
        sp.immobilizzazioni[t] +
        sp.credito_imposte[t];
      const pas =
        sp.debiti_fornitori_personale[t] +
        sp.tfr[t] +
        sp.debito_iva[t] +
        sp.debito_imposte[t] +
        sp.risconti_passivi[t];
      sp.squadratura[t] = att - pas - cap - ris;
    }
    this.sp = sp;
  }

  private _metriche(): void {
    const P = this.P;
    const H = this.H;
    const R = this.m4.righe;
    const ce = this.ce;
    const cf = this.cf;
    const lag = Math.trunc(Number(P.get("ACQ_LAG")));
    const anni = H / 12;
    const n_be = Math.trunc(Number(P.get("BREAKEVEN_MESI")));
    const [pe, pe_st] = pareggio(ce.ebitda, H, n_be);
    const [pn, pn_st] = pareggio(ce.risultato_netto, H, n_be);
    const roll = Z(H);
    for (let t = 12; t <= H; t++) {
      roll[t] = sumSlice(cf.flusso_operativo, t - 11, t);
    }
    for (let t = 1; t < 12; t++) {
      roll[t] = -1.0;
    }
    const [, pc_st] = pareggio(roll, H, 1, 12);
    const [pcm, pcm_st] = pareggio(cf.flusso_operativo, H, n_be);

    const somma = (serie: number[], y: number, sfas = 0) => {
      const a = 12 * (y - 1) + 1 - sfas;
      const b = 12 * y - sfas;
      return b >= 1 ? sumSlice(serie, Math.max(1, a), Math.max(0, Math.min(H, b))) : 0.0;
    };

    const anniObj: Modello5Metr["anni"] = {};
    for (let y = 1; y <= anni; y++) {
      const rs = R.slice(12 * (y - 1), 12 * y);
      const firm = rs.reduce((acc, r) => acc + getNum(r, "contratti_firmati"), 0);
      const nuovi = rs.reduce(
        (acc, r) => acc + getNum(r, "attivazioni") + getNum(r, "conversioni_pilota") - getNum(r, "uscite_recesso_prova"),
        0,
      );
      const vend_sfas = sumSlice(ce.vendita, Math.max(1, 12 * (y - 1) + 1 - lag), Math.min(H, 12 * y - lag));
      const att = somma(ce.attivazione, y);
      const premi = rs.reduce((acc, r) => acc + getNum(r, "ref_utilizzati_eur") + getNum(r, "ref_rimborsati_eur"), 0);
      const ric = somma(ce.ricavi, y);
      const cogs = somma(ce.cogs, y);
      const ml = ric - cogs;
      let burnSum = 0;
      for (let t = 12 * (y - 1) + 1; t <= 12 * y; t++) {
        burnSum += Math.min(0.0, cf.flusso_operativo[t]);
      }
      const lastR = rs[rs.length - 1];
      anniObj[y] = {
        ricavi: ric,
        margine_lordo_pct: dividi(ml, ric),
        margine_dopo_attivazione_pct: dividi(ml - att, ric),
        contratti_firmati: firm,
        nuovi_clienti_commerciali: nuovi,
        cac_commerciale: dividi(vend_sfas, firm),
        costo_attivazione_per_nuovo: dividi(att, nuovi),
        costo_acq_att_per_nuovo: dividi(vend_sfas + att, nuovi),
        premi_referral_usati_anno: premi,
        vendita_sfasata: vend_sfas,
        attivazione: att,
        mrr_fine: getNum(lastR, "mrr"),
        arr_fine: getNum(lastR, "arr"),
        clienti_commerciali_fine: getNum(lastR, "clienti_commerciali"),
        arpa_commerciale_fine: getNum(lastR, "arpa_commerciale"),
        arpa_lordo_fine: getNum(lastR, "arpa_lordo"),
        arpa_paganti_fine: getNum(lastR, "arpa_paganti"),
        burn_medio: -burnSum / 12,
        uscite_lorde_medie: somma(cf.uscite_lorde, y) / 12,
        ebitda: somma(ce.ebitda, y),
        risultato_netto: somma(ce.risultato_netto, y),
        flusso_operativo: somma(cf.flusso_operativo, y),
      };
    }

    this.metr = {
      pareggio: {
        ebitda_primo: pe,
        ebitda_stabile: pe_st,
        netto_primo: pn,
        netto_stabile: pn_st,
        cassa_12m: pc_st,
        cassa_operativa_mensile_primo: pcm,
        cassa_operativa_mensile_stabile: pcm_st,
      },
      anni: anniObj,
    };
    this._coorti();
  }

  private _attribuzione(): void {
    const H = this.H;
    const P = this.P;
    const m4 = this.m4;
    const studi = m4.studi;
    const firme = new Map<number, typeof studi>();
    const attiv = new Map<number, typeof studi>();
    for (const s of studi) {
      if (s.firma <= H) {
        const arr = firme.get(s.firma) ?? [];
        arr.push(s);
        firme.set(s.firma, arr);
      }
      if (s.attivazione !== null) {
        const arr = attiv.get(s.attivazione) ?? [];
        arr.push(s);
        attiv.set(s.attivazione, arr);
      }
    }
    const acq = new Map<number, number>();
    const att = new Map<number, number>();
    for (const s of studi) {
      acq.set(s.id, 0.0);
      att.set(s.id, 0.0);
    }
    const doOre = this.cv("CAN_DEMO_ORE");
    const coOre = this.cv("CAN_CHIUSURA_ORE");
    const lag = Math.trunc(Number(P.get("ACQ_LAG")));
    const cvar_reg = this.voci["ACQ_CAC_VAR"]?.serie ?? Z(H);
    const non_attr = { vendita: 0.0, attivazione: 0.0 };

    for (let u = 1; u <= H; u++) {
      const x = this.cac_var_firma[u];
      const nr = (firme.get(u) ?? []).filter((s) => !s.era_pilota && s.canale !== "referral");
      if (x > EPS && nr.length > 0) {
        for (const s of nr) {
          acq.set(s.id, acq.get(s.id)! + x / nr.length);
        }
      } else {
        non_attr.vendita += x;
      }
    }
    non_attr.vendita += sumAll(cvar_reg) - sumAll(this.cac_var_firma);

    const verso = Z(H + lag + 1);
    for (let t = 1; t <= H; t++) {
      const uso = this.ca.uso.vendita[t] + this.ca.est.vendita[t];
      const resto = this.comp.vendita[t] - cvar_reg[t] - uso;
      const f = firme.get(t) ?? [];
      if (f.length > 0 && uso > EPS) {
        const pil = f.filter((s) => s.era_pilota);
        const con = f.filter((s) => !s.era_pilota);
        const h_pil = Math.min(pil.length * (doOre + coOre), this.L.vendita[t]);
        const h_con = Math.max(this.L.vendita[t] - h_pil, 0.0);
        const pesi = new Map<number, number>();
        for (const s of pil) pesi.set(s.id, doOre + coOre);
        for (const s of con) pesi.set(s.id, h_con / con.length);
        let tot = 0;
        for (const v of pesi.values()) tot += v;
        for (const s of f) {
          const share = tot > EPS ? pesi.get(s.id)! / tot : 1 / f.length;
          acq.set(s.id, acq.get(s.id)! + uso * share);
        }
      } else {
        verso[t] += uso;
      }
      verso[t + lag] += resto;
    }

    let riporto = 0.0;
    for (let u = 1; u <= H; u++) {
      riporto += verso[u];
      const f = firme.get(u) ?? [];
      if (f.length > 0 && riporto) {
        for (const s of f) {
          acq.set(s.id, acq.get(s.id)! + riporto / f.length);
        }
        riporto = 0.0;
      }
    }
    non_attr.vendita += riporto + sumSlice(verso, H + 1, verso.length - 1);

    riporto = 0.0;
    for (let t = 1; t <= H; t++) {
      riporto += this.comp.attivazione[t];
      const a = attiv.get(t) ?? [];
      if (a.length > 0 && riporto) {
        for (const s of a) {
          att.set(s.id, att.get(s.id)! + riporto / a.length);
        }
        riporto = 0.0;
      }
    }
    non_attr.attivazione += riporto;

    const usati = new Map<number, number>();
    const futuri = new Map<number, number>();
    for (const s of studi) {
      usati.set(s.id, 0.0);
      futuri.set(s.id, 0.0);
    }
    const unita = m4.ref_on ? m4.ref_unita : 0.0;
    for (const l of m4.lotti) {
      usati.set(l.presentato, usati.get(l.presentato)! + l.usate_eur + l.rimborsate_eur);
      const p = l.presentatore !== null ? studi[l.presentatore] : null;
      if (!p || p.stato !== "attivo" || p.pilota) continue;
      const fee = m4.canone(p, H).prima_referral;
      if (l.stato === "maturato" && l.residue > EPS) {
        futuri.set(l.presentato, futuri.get(l.presentato)! + l.residue * fee);
      } else if (l.stato === "in_attesa") {
        futuri.set(l.presentato, futuri.get(l.presentato)! + unita * fee);
      }
    }
    this.attr = { acq, att, premi_usati: usati, premi_futuri: futuri, non_attribuito: non_attr };
  }

  static gruppo(s: { attivazione: number | null; era_pilota: boolean }): string {
    if (s.attivazione === null) return "in coda a fine piano";
    return s.era_pilota ? "ex piloti" : `A${anno(s.attivazione)}`;
  }

  private _coorti(): void {
    const H = this.H;
    const P = this.P;
    const m4 = this.m4;
    const R = m4.righe;
    this._attribuzione();
    const orizz = Math.trunc(Number(P.get("LTV_ORIZZ")));
    const lag = this.lag_pag;
    const iva = this.iva;
    const q_perdita = m4.iva_rec ? 1 / (1 + iva) : 1.0;
    const L_ast = this.L.assistenza;
    const gpuS = this.voci["TEC_AI_GPU_STT"]?.serie ?? Z(H);
    const gpuVar = this.voci["TEC_AI_VARIE"]?.serie ?? Z(H);
    const gpu_v = gpuS.map((a, i) => a + gpuVar[i]);
    const partner = this.voci["CAN_PARTNER_QUOTA"]?.serie ?? Z(H);
    const r_int = new Array<number>(H + 1).fill(0.0);
    const r_ext = new Array<number>(H + 1).fill(0.0);
    for (let t = 1; t <= H; t++) {
      if (L_ast[t] > EPS) {
        r_int[t] = (this.ca.uso.assistenza[t] + this.ca.idle.assistenza[t]) / L_ast[t];
        r_ext[t] = this.ca.est.assistenza[t] / L_ast[t];
      }
    }

    const COMP = ["ai", "doc", "sdi", "comm", "partner", "ast", "gpu", "acc"] as const;
    const MARG = ["ai", "doc", "sdi", "comm", "partner"] as const;
    const SERVIZIO = ["ai", "doc", "ast", "gpu", "partner"] as const;

    const tot: Record<string, number> = {
      ai: 0,
      doc: 0,
      sdi: 0,
      comm: 0,
      partner: 0,
      ast: 0,
      gpu: 0,
      acc: 0,
      perdite: 0,
      inc_n: 0,
      inc: 0,
      fatt: 0,
      fatture_n: 0,
      acc_non_attribuito: 0,
    };

    const gruppi = new Map<
      string,
      {
        iniziali: number;
        att: Set<number>;
        eta: Map<number, Record<string, number>>;
        pag: Map<number, number>;
      }
    >();
    const unit = new Map<string, [number, number]>();
    const diretti = { comm: Z(H), sdi: Z(H), perdite: Z(H) };

    const getGruppo = (g: string) => {
      let G = gruppi.get(g);
      if (!G) {
        G = { iniziali: 0, att: new Set<number>(), eta: new Map(), pag: new Map() };
        gruppi.set(g, G);
      }
      return G;
    };

    const cells = m4.coorti ? Array.from(m4.coorti.values()) : [];
    for (const c of cells) {
      const t = c.att + c.eta - 1;
      if (t > H) continue;
      const g = c.era_pilota ? "ex piloti" : `A${anno(c.att)}`;
      const G = getGruppo(g);
      G.att.add(c.att);
      if (c.eta === 1) G.iniziali += c.studi;
      const uk = `${c.dim}|${t}`;
      let u = unit.get(uk);
      if (!u) {
        u = [this.ai_unit(c.dim, t), this.doc_unit(c.dim, t)];
        unit.set(uk, u);
      }
      const [u_ai, u_doc] = u;
      const n = c.studi;
      const scp = getNum(R[t - 1], "studi_canale_partner");
      const h = n * this.ore_ast(c.eta);
      const x: Record<(typeof COMP)[number], number> = {
        ai: n * u_ai,
        doc: n * u_doc,
        sdi: c.fatture_n * this.prezzo_doc(t),
        comm: this.commissioni(c.incassi_n, c.incassi, c.fatturato),
        partner: c.canale === "partner" && scp ? (n * partner[t]) / scp : 0.0,
        gpu: this.N[t] ? (n * gpu_v[t]) / this.N[t] : 0.0,
        ast: h * (r_int[t] + r_ext[t]),
        acc: 0.0,
      };
      const perd = c.perdite * q_perdita;
      for (const k of COMP) tot[k] += x[k];
      tot.perdite += perd;
      diretti.comm[t] += x.comm;
      diretti.sdi[t] += x.sdi;
      diretti.perdite[t] += perd;
      tot.inc_n += c.incassi_n;
      tot.inc += c.incassi;
      tot.fatt += c.fatturato;
      tot.fatture_n += c.fatture_n;

      let e = G.eta.get(c.eta);
      if (!e) {
        e = {
          ai: 0,
          doc: 0,
          sdi: 0,
          comm: 0,
          partner: 0,
          ast: 0,
          gpu: 0,
          acc: 0,
          ric_B: 0,
          ric_ricon: 0,
          premi: 0,
          perdite: 0,
          fatt: 0,
          nc: 0,
          cassa_in: 0,
          studi: 0,
        };
        G.eta.set(c.eta, e);
      }
      for (const k of COMP) e[k] += x[k];
      e.ric_B += c.canone_netto + c.rettifiche - c.premio_nc;
      e.ric_ricon += c.canone_netto + c.rettifiche;
      e.premi += c.premio_sconto + c.premio_nc;
      e.perdite += perd;
      e.fatt += c.fatturato;
      e.nc += c.note_credito;
      e.cassa_in += (c.incassi - c.rimborsi) / (1 + iva);
      e.studi += n;

      const fornitori = x.ai + x.doc + x.sdi + x.partner + x.gpu + h * r_ext[t];
      if (t + lag <= H) {
        G.pag.set(c.eta + lag, (G.pag.get(c.eta + lag) ?? 0.0) + fornitori);
      }
      G.pag.set(c.eta, (G.pag.get(c.eta) ?? 0.0) + x.comm + h * r_int[t]);
    }

    const sv = (v: string) => this.voci[v]?.serie ?? Z(H);
    const manca = Z(H);
    for (const f of m4.tutte) {
      if (f.sid === null && f.mese_incasso <= H) {
        manca[f.mese_incasso] += Math.max(0.0, f.lordo - f.nc_lordo - f.incassato) / (1 + iva);
      }
    }
    const acc = new Map<number, [number, number, number, number]>();
    for (let t = 1; t <= H; t++) {
      const tuple: [number, number, number, number] = [
        sv("INC_COMMISSIONI")[t] - diretti.comm[t],
        sv("INC_SDI_TOOF")[t] - diretti.sdi[t],
        this.ce.perdite_crediti[t] - diretti.perdite[t],
        manca[t],
      ];
      acc.set(t, tuple);
      if (this.N[t] <= 0) {
        tot.acc_non_attribuito += tuple[0] + tuple[1] + tuple[2];
      }
    }
    this.acc_mese = acc;

    for (const c of cells) {
      const t = c.att + c.eta - 1;
      if (t > H || !c.studi || this.N[t] <= 0) continue;
      const q = c.studi / this.N[t];
      const [c0, c1, c2, c3] = acc.get(t)!;
      const a_comm = c0 * q;
      const a_sdi = c1 * q;
      const a_perd = c2 * q;
      const a_manca = c3 * q;
      const G = gruppi.get(c.era_pilota ? "ex piloti" : `A${anno(c.att)}`)!;
      G.eta.get(c.eta)!.acc += a_comm + a_sdi + a_perd;
      tot.acc += a_comm + a_sdi + a_perd;
      G.pag.set(c.eta, (G.pag.get(c.eta) ?? 0.0) + a_comm + a_manca);
      if (t + lag <= H) {
        G.pag.set(c.eta + lag, (G.pag.get(c.eta + lag) ?? 0.0) + a_sdi);
      }
    }
    this.coorti_tot = tot;
    this.coorti_eta = gruppi;

    const pop = new Map<string, Record<string, number>>();
    for (const s of m4.studi) {
      const g = Modello5.gruppo(s);
      let q = pop.get(g);
      if (!q) {
        q = {
          studi: 0,
          recesso_prova: 0,
          referral: 0,
          convertiti: 0,
          acq: 0,
          att: 0,
          premi_usati: 0,
          premi_futuri: 0,
        };
        pop.set(g, q);
      }
      q.studi += 1;
      q.recesso_prova += s.motivo === "recesso_prova" ? 1 : 0;
      q.referral += s.canale === "referral" ? 1 : 0;
      q.convertiti += s.era_pilota && !s.pilota ? 1 : 0;
      q.acq += this.attr.acq.get(s.id) ?? 0;
      q.att += this.attr.att.get(s.id) ?? 0;
      q.premi_usati += this.attr.premi_usati.get(s.id) ?? 0;
      q.premi_futuri += this.attr.premi_futuri.get(s.id) ?? 0;
    }

    const allGroups = Array.from(new Set([...gruppi.keys(), ...pop.keys()])).sort((a, b) => {
      const rank = (g: string) => (g === "in coda a fine piano" ? 2 : g === "ex piloti" ? 1 : 0);
      return rank(a) - rank(b) || a.localeCompare(b);
    });

    const out: CoorteMetricheRow[] = [];
    for (const g of allGroups) {
      const G = gruppi.get(g) ?? { iniziali: 0, att: new Set<number>(), eta: new Map(), pag: new Map() };
      const q = pop.get(g) ?? {
        studi: 0,
        recesso_prova: 0,
        referral: 0,
        convertiti: 0,
        acq: 0,
        att: 0,
        premi_usati: 0,
        premi_futuri: 0,
      };
      const n0 = G.iniziali;
      const nden = n0 ? n0 : null;
      const cacB = dividi(q.acq + q.att, nden);
      const cacA = dividi(q.acq + q.att + q.premi_usati, nden);
      const attArr = Array.from(G.att);
      const completo = attArr.length > 0 && Math.max(...attArr) + orizz - 1 <= H;
      const cum = { M: 0, B: 0, A: 0, C: 0, CA: 0, fatt: 0, nc: 0, ricon: 0, serv: 0 };
      const pb: { e: number | null; c: number | null; ca: number | null } = { e: null, c: null, ca: null };
      let ltv: { M: number | null; B: number | null; A: number | null } | null = null;
      let obbl = 0.0;
      const allEtas = [...G.eta.keys(), ...G.pag.keys(), 0];
      const ultimo = Math.max(...allEtas);
      const fine_ltv = completo ? orizz : ultimo;
      for (let eta = 1; eta <= ultimo; eta++) {
        const e = G.eta.get(eta);
        if (e) {
          const costiTot = COMP.reduce((acc, k) => acc + e[k], 0);
          const costiMarg = MARG.reduce((acc, k) => acc + e[k], 0);
          cum.M += e.ric_B - costiMarg - e.perdite;
          cum.B += e.ric_B - costiTot - e.perdite;
          cum.A += e.ric_B + e.premi - costiTot - e.perdite;
          cum.C += e.cassa_in;
          cum.fatt += e.fatt;
          cum.nc += e.nc;
          cum.ricon += e.ric_ricon;
          cum.serv += SERVIZIO.reduce((acc, k) => acc + e[k], 0);
        }
        cum.C -= G.pag.get(eta) ?? 0.0;
        const risc = Math.max(0.0, cum.fatt - cum.nc - cum.ricon);
        obbl = risc * (cum.ricon > EPS ? cum.serv / cum.ricon : 0.0);
        if (eta === fine_ltv) {
          ltv = { M: cum.M, B: cum.B, A: cum.A };
        }
        if (nden !== null && cacB !== null) {
          if (pb.e === null && cum.B / nden >= cacB) pb.e = eta;
          if (pb.c === null && cum.C / nden >= cacB) pb.c = eta;
          if (pb.ca === null && (cum.C - obbl) / nden >= cacB) pb.ca = eta;
        }
      }
      const per = (x: number | null) => (nden !== null && x !== null ? x / nden : null);
      const ltvFinal = ltv ?? { M: null, B: null, A: null };
      const fut = dividi(q.premi_futuri, nden);
      let presPremi = 0;
      for (const e of G.eta.values()) presPremi += e.premi;

      out.push({
        coorte: g,
        popolazione: g.startsWith("A")
          ? "studi commerciali attivati nell'anno (compresi i recessi in prova)"
          : g === "ex piloti"
            ? "piloti attivati, convertiti o no"
            : "firmati e non ancora attivati a fine piano: solo costi",
        studi_firmati: q.studi,
        studi_iniziali: n0,
        di_cui_recesso_prova: q.recesso_prova,
        di_cui_referral: q.referral,
        di_cui_piloti_convertiti: q.convertiti,
        mesi_osservati: attArr.length > 0 ? H - Math.min(...attArr) + 1 : 0,
        acquisizione_tot: q.acq,
        attivazione_tot: q.att,
        cac_acquisizione: dividi(q.acq, nden),
        cac_attivazione: dividi(q.att, nden),
        cac_totale_B: cacB,
        premi_usati_tot: q.premi_usati,
        cac_totale_A: cacA,
        premi_futuri_tot: q.premi_futuri,
        premi_futuri_per_studio: fut,
        avviso_premi_futuri: q.premi_futuri > EPS ? "CAC A senza premi futuri attesi" : "",
        ltv_tipo: n0
          ? completo
            ? `LTV_${orizz}`
            : "LTV_PIANO (coorte non completa: fino alla fine del piano)"
          : "non definito",
        ltv_marginale: per(ltvFinal.M),
        ltv_B: per(ltvFinal.B),
        ltv_A: per(ltvFinal.A),
        ltv_cac_B: cacB && per(ltvFinal.B) !== null ? dividi(per(ltvFinal.B), cacB) : null,
        ltv_cac_A: cacA && per(ltvFinal.A) !== null ? dividi(per(ltvFinal.A), cacA) : null,
        payback_economico_mesi: pb.e,
        payback_cassa_mesi: pb.c,
        payback_cassa_accantonamento_mesi: pb.ca,
        accantonamento_fine: obbl,
        presentatori_premi_tot: presPremi,
        contributo_B_tot: cum.B,
        contributo_A_tot: cum.A,
        contributo_cassa_tot: cum.C,
      });
    }
    this.coorti_metr = out;
  }

  calcolaUsoFondiPeriodo(aIn: number, bIn: number): Record<string, number> {
    const H = this.H;
    const cf = this.cf;
    const a = Math.max(1, aIn);
    const b = Math.min(H, bIn);
    const u: Record<string, number> = {};
    if (b < a) {
      for (const c of CLASSI) u[c] = 0;
      u.iva_imposte = 0;
      u.rimborsi_clienti = 0;
      u.uscite_totali = 0;
      u.incassi = 0;
      u.assorbimento_netto = 0;
      return u;
    }
    for (const c of CLASSI) {
      u[c] = sumSlice(this.pag[c], a, b);
    }
    u.iva_imposte = sumSlice(cf.versamenti_iva, a, b) + sumSlice(cf.versamenti_imposte, a, b);
    u.rimborsi_clienti = sumSlice(cf.rimborsi, a, b);
    u.uscite_totali =
      CLASSI.reduce((acc, c) => acc + u[c], 0) + u.iva_imposte + u.rimborsi_clienti;
    u.incassi = sumSlice(cf.incassi, a, b);
    u.assorbimento_netto =
      u.uscite_totali -
      u.incassi -
      sumSlice(cf.flusso_finanziamenti, a, b) +
      sumSlice(this.capitale, a, b);
    return u;
  }

  private _uso_fondi(): void {
    const H = this.H;
    const R = this.m4.righe;
    const tmin = this.fin.mese_minimo;
    const periodi: Array<[string, number, number]> = [["pre-lancio", 1, this.lancio - 1]];
    for (let y = 1; y <= H / 12; y++) {
      periodi.push([`A${y}`, 12 * (y - 1) + 1, 12 * y]);
    }
    periodi.push(["fino al minimo di cassa", 1, tmin]);

    const uso: Record<string, Record<string, number>> = {};
    for (const [nome, a, b] of periodi) {
      uso[nome] = this.calcolaUsoFondiPeriodo(a, b);
    }
    this.uso = uso;

    const N = this.N;
    const tr: Array<[string, number | null]> = [
      ["fine M1 (prodotto pronto per i dati reali)", this.m1_fine],
      ["inizio piloti", this.pil_inizio],
      ["fine M2", this.m2_fine],
      ["lancio commerciale", this.lancio],
    ];
    let primo_pag: number | null = null;
    for (let t = 1; t <= H; t++) {
      if (getNum(R[t - 1], "mrr_commerciale") > 0) {
        primo_pag = t;
        break;
      }
    }
    tr.push(["primo cliente commerciale pagante", primo_pag]);
    for (const n of [50, 100, 200, 400, 1000]) {
      let hit: number | null = null;
      for (let t = 1; t <= H; t++) {
        if (N[t] >= n) {
          hit = t;
          break;
        }
      }
      tr.push([`${n} studi serviti`, hit]);
    }
    for (const x of [50000, 100000]) {
      let hit: number | null = null;
      for (let t = 1; t <= H; t++) {
        if (getNum(R[t - 1], "mrr") >= x) {
          hit = t;
          break;
        }
      }
      tr.push([`MRR ≥ ${fmtIntIT(x)} €`, hit]);
    }
    const p = this.metr.pareggio;
    tr.push([`pareggio EBITDA (${Math.trunc(Number(this.P.get("BREAKEVEN_MESI")))} mesi consecutivi)`, p.ebitda_primo]);
    tr.push(["pareggio di cassa (flusso operativo 12 mesi ≥ 0 stabilmente)", p.cassa_12m]);
    tr.push(["minimo di cassa", this.fin.mese_minimo]);
    const c0 = this.cf.cassa_senza_capitale;
    this.traguardi = tr.map(([nome, t]) => [nome, t, t !== null ? -c0[t] : null]);
  }
}

// =========================================================================== riconciliazioni (39)
export function riconcilia5(m: Modello5): string[] {
  const H = m.H;
  const R = m.m4.righe;
  const ce = m.ce;
  const cf = m.cf;
  const sp = m.sp;
  const out: string[] = [];

  const ok = (nome: string, cond: boolean, det = "") => {
    if (!cond) {
      throw new Error(`riconciliazione fallita: ${nome} ${det}`);
    }
    out.push(nome);
  };

  for (const c of CLASSI) {
    const tot_voci = Object.values(m.voci)
      .filter((v) => v.cls === c)
      .reduce((acc, v) => acc + sumAll(v.serie), 0);
    const compSum = sumAll(m.comp[c]);
    ok(`voci = classe ${c}`, Math.abs(tot_voci - compSum) < 1e-4, `${tot_voci} vs ${compSum}`);
  }
  ok(
    "ricavi = passo 4",
    Math.abs(sumAll(ce.ricavi) - R.reduce((a, r) => a + getNum(r, "ricavi_totali"), 0)) < 1e-4,
  );
  const tot_costi = CLASSI.reduce((a, c) => a + sumAll(m.comp[c]), 0) - sumAll(ce.capitalizzato);
  ok(
    "EBITDA = ricavi − costi − perdite",
    Math.abs(sumAll(ce.ebitda) - (sumAll(ce.ricavi) - tot_costi - sumAll(ce.perdite_crediti))) < 1e-3,
  );
  ok(
    "cassa = Σ flussi",
    Math.abs(cf.cassa[H] - Number(m.P.get("FIN_CASSA_INIZIALE")) - sumAll(cf.flusso_netto)) < 1e-3,
  );
  const pagVociSum = Object.values(m.pag_voce).reduce((a, v) => a + sumAll(v), 0);
  const pagClsSum = CLASSI.reduce((a, c) => a + sumAll(m.pag[c]), 0);
  ok("pagamenti per voce = pagamenti per classe", Math.abs(pagVociSum - pagClsSum) < 1e-3);

  let sq = 0;
  for (let t = 1; t <= H; t++) sq = Math.max(sq, Math.abs(sp.squadratura[t]));
  ok("stato patrimoniale: attivo = passivo + patrimonio (ogni mese)", sq < 1e-3, `squadratura max ${sq}`);

  ok(
    "IVA: debito − credito − versamenti = saldo",
    Math.abs(
      sumAll(m.iva_out) -
        sumAll(m.iva_acq) -
        (sumAll(m.vers_iva) - sumAll(m.inter_iva)) -
        (sp.debito_iva[H] - sp.credito_iva[H]),
    ) < 1e-3,
  );
  ok(
    "imposte: competenza − versamenti = saldo",
    Math.abs(sumAll(ce.imposte) - sumAll(m.vers_imposte) - (sp.debito_imposte[H] - sp.credito_imposte[H])) < 1e-3,
  );

  if (m.fin.modo === "fabbisogno") {
    let mn = Infinity;
    for (let t = m.racc; t <= H; t++) mn = Math.min(mn, cf.cassa[t]);
    ok("capitale: cassa minima dalla raccolta ≥ riserva", mn >= m.fin.riserva - 1e-3);
    ok(
      "capitale: K = riserva − minimo senza raccolta",
      Math.abs(m.fin.K - Math.max(0, m.fin.riserva - m.fin.minimo)) < 1e-6,
    );
  }
  const u = m.uso["fino al minimo di cassa"];
  ok(
    "uso dei fondi = assorbimento di cassa al minimo",
    Math.abs(u.assorbimento_netto - (Number(m.P.get("FIN_CASSA_INIZIALE")) - cf.cassa_senza_capitale[m.fin.mese_minimo])) <
      1e-3,
  );

  const tc = m.coorti_tot;
  const tutte = m.m4.tutte;
  const serie = (v: string) => (m.voci[v] ? sumAll(m.voci[v].serie) : 0.0);
  const acc = tutte.filter((f) => f.sid === null);
  const acc_comm = m.commissioni(
    acc.filter((f) => f.incassato > EPS).reduce((a, f) => a + f.n, 0),
    acc.reduce((a, f) => a + f.incassato, 0),
    acc.reduce((a, f) => a + f.netto, 0),
  );
  ok("coorti: AI a consumo = conto economico", Math.abs(tc.ai - serie("TEC_AI_STUDIO")) < 1e-3);
  ok("coorti: documenti all'intermediario = conto economico", Math.abs(tc.doc - serie("TEC_CONN_DOC")) < 1e-3);
  ok(
    "coorti: commissioni delle coorti + accessori = conto economico",
    Math.abs(tc.comm + acc_comm - serie("INC_COMMISSIONI")) < 1e-3,
  );
  ok(
    "coorti: transazioni d'incasso delle coorti + accessori = passo 4",
    Math.abs(
      tc.inc_n +
        acc.filter((f) => f.incassato > EPS).reduce((a, f) => a + f.n, 0) -
        R.reduce((a, r) => a + getNum(r, "incassi_n"), 0),
    ) < 1e-6,
  );
  ok(
    "coorti: fatture delle coorti + accessori = passo 4",
    Math.abs(
      tc.fatture_n + acc.reduce((a, f) => a + f.n, 0) - R.reduce((a, r) => a + getNum(r, "fatture_n"), 0),
    ) < 1e-6,
  );
  ok("coorti: SDI delle coorti ≤ conto economico (resto: fatture degli accessori)", tc.sdi <= serie("INC_SDI_TOOF") + 1e-3);
  const acc_ce =
    serie("INC_COMMISSIONI") + serie("INC_SDI_TOOF") + sumAll(ce.perdite_crediti) - tc.comm - tc.sdi - tc.perdite;
  ok(
    "coorti: costi d'incasso e perdite degli accessori allocati + mesi senza studi = resto del conto economico",
    Math.abs(tc.acc + tc.acc_non_attribuito - acc_ce) < 1e-3,
  );
  ok(
    "coorti: GPU e varie B2 = conto economico",
    Math.abs(tc.gpu - serie("TEC_AI_GPU_STT") - serie("TEC_AI_VARIE")) < 1e-3,
  );
  ok("coorti: quota partner = conto economico", Math.abs(tc.partner - serie("CAN_PARTNER_QUOTA")) < 1e-3);

  let ast_tot = 0;
  let ast_scop = 0;
  for (const k of ["uso", "idle", "est"] as const) {
    for (let t = 1; t <= H; t++) {
      ast_tot += m.ca[k].assistenza[t];
      if (m.L.assistenza[t] <= EPS) ast_scop += m.ca[k].assistenza[t];
    }
  }
  ok(
    "coorti: assistenza delle coorti + mesi senza studi = costo della copertura",
    Math.abs(tc.ast + ast_scop - ast_tot) < 1e-3,
  );

  const per_ce = sumAll(ce.perdite_crediti);
  const per_acc = acc.reduce((a, f) => a + f.perso, 0) * (m.m4.iva_rec ? 1 / (1 + m.iva) : 1.0);
  ok("coorti: perdite delle coorti + accessori = perdite del conto economico", Math.abs(tc.perdite + per_acc - per_ce) < 1e-3);

  const attivati = m.m4.studi.filter((s) => s.attivazione !== null).length;
  ok(
    "popolazioni: studi iniziali delle coorti = studi attivati = studi con CAC attribuito",
    m.coorti_metr.reduce((a, c) => a + c.studi_iniziali, 0) === attivati &&
      m.coorti_metr
        .filter((c) => c.coorte !== "in coda a fine piano")
        .every((c) => c.studi_iniziali === c.studi_firmati),
  );

  const va = m.coorti_metr.reduce((a, c) => a + c.acquisizione_tot, 0) + m.attr.non_attribuito.vendita;
  ok("CAC: acquisizione attribuita + non attribuita = costi di vendita", Math.abs(va - sumAll(m.comp.vendita)) < 1e-3);
  const at = m.coorti_metr.reduce((a, c) => a + c.attivazione_tot, 0) + m.attr.non_attribuito.attivazione;
  ok(
    "CAC: attivazione attribuita + non attribuita = costi di attivazione",
    Math.abs(at - sumAll(m.comp.attivazione)) < 1e-3,
  );

  const pr_lotti = m.m4.lotti.reduce((a, l) => a + l.usate_eur + l.rimborsate_eur, 0);
  const pr_celle = m.m4.coorti
    ? Array.from(m.m4.coorti.values()).reduce((a, c) => a + c.premio_sconto + c.premio_nc, 0)
    : 0;
  ok("K-19: premi dei lotti (usati + rimborsati) = premi nelle celle dei presentatori", Math.abs(pr_lotti - pr_celle) < 1e-3);
  ok(
    "K-19: premi nel CAC A dei presentati = premi restituiti ai presentatori",
    Math.abs(
      m.coorti_metr.reduce((a, c) => a + c.premi_usati_tot, 0) -
        m.coorti_metr.reduce((a, c) => a + c.presentatori_premi_tot, 0),
    ) < 1e-3,
  );
  const tA = m.coorti_metr.reduce((a, c) => a + c.contributo_A_tot - c.premi_usati_tot, 0);
  const tB = m.coorti_metr.reduce((a, c) => a + c.contributo_B_tot, 0);
  ok("K-19: Σ contributo A − Σ premi nel CAC A = Σ contributo B", Math.abs(tA - tB) < 1e-3);

  const eccRegola = String(m.P.get("RIS_ECCEDENZA"));
  for (const a of ATTIVITA) {
    let domSum = 0;
    for (const [k, arr] of m.dom.entries()) {
      if (k.endsWith(`|${a}`)) domSum += sumAll(arr);
    }
    let copSum = 0;
    for (const [k, arr] of m.coperte.entries()) {
      if (k.endsWith(`|${a}`)) copSum += sumAll(arr);
    }
    const extSum = sumAll(m.esterne[a]) - (a === "sviluppo" ? sumAll(m.ev_esterni) : 0);
    const ecc_non_esterna = eccRegola !== "esterna" || a === "vendita" ? sumAll(m.eccedenza[a]) : 0;
    ok(
      `ore ${a}: coperte + esterne (+ scoperte) = domanda`,
      Math.abs(copSum + extSum + ecc_non_esterna - domSum) < 1e-3,
    );
  }
  return out;
}

export function esegui5(
  data: BusinessPlanData,
  opts: {
    scenario?: string;
    cfg?: string;
    p5?: Record<string, unknown>;
    p4?: Record<string, unknown>;
    livello?: "proposta" | "dizionario";
    nome?: string;
    costi?: Costi;
  } = {},
): Modello5 {
  const { scenario = "base", cfg = "cfg_a", p5, p4, livello = "proposta", nome, costi } = opts;
  const { raw5, passo4, sov4 } = carica5(data, scenario, cfg, p5, p4, livello);
  const m = new Modello5(data, raw5, passo4, sov4, nome ?? scenario, costi);
  return m.esegui();
}

export { NOMI_CLASSI };
