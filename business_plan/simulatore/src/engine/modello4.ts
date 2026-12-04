/**
 * Exact TypeScript port of `business_plan/04_modello.py`.
 * Studio-level monthly simulation of clients, sales, contracts, referral lots,
 * revenues, invoicing, VAT, collections, bad debt, and cohort matrices.
 */
import { Costi, interp_totali } from "./costi";
import { PythonRandom } from "./pythonRandom";
import {
  type BusinessPlanData,
  type ContrattoSpec,
  type InputLeaf,
  type InputMap,
  type RampaSpec,
  InputErratoError,
  NonSupportatoError,
} from "./types";

export const EPS = 1e-9;
export const SIZES = [1, 2, 3] as const;
export const MOTIVI = [
  "recesso_prova",
  "cessazione",
  "mancato_rinnovo",
  "disdetta_mensile",
  "pilota_non_convertito",
] as const;

export type Motivo = (typeof MOTIVI)[number];

export function pyRound(x: number): number {
  const floor = Math.floor(x);
  const diff = x - floor;
  if (Math.abs(diff - 0.5) < 1e-12) {
    return floor % 2 === 0 ? floor : floor + 1;
  }
  return Math.round(x);
}

export function deepClone<T>(x: T): T {
  return structuredClone(x);
}

export function mergeInputs(dst: InputMap, src: InputMap): void {
  for (const [k, leaf] of Object.entries(src)) {
    dst[k] = deepClone(leaf);
  }
}

export function caricaInput4(
  data: BusinessPlanData,
  scenario: string | null = null,
  sovrascrivi?: Record<string, unknown>,
): InputMap {
  const p: InputMap = {};
  mergeInputs(p, data.input4.dizionario);
  if (scenario !== null) {
    mergeInputs(p, data.input4.illustrativo);
    if (!(scenario in data.input4.scenari)) {
      throw new InputErratoError(`scenario sconosciuto: ${scenario}`);
    }
    mergeInputs(p, data.input4.scenari[scenario]);
  }
  if (sovrascrivi) {
    for (const [k, v] of Object.entries(sovrascrivi)) {
      if (v !== null && typeof v === "object" && !Array.isArray(v) && "n" in (v as Record<string, unknown>)) {
        p[k] = deepClone(v as InputLeaf);
      } else {
        p[k] = { v: deepClone(v), n: "TEST" };
      }
    }
  }
  return p;
}

export const IMPATTO_DS: Record<string, Set<string>> = {
  ricavi: new Set([
    "PIL_PREZZO",
    "SRV_WA_PREZZO",
    "SRV_FEA_PREZZO",
    "SRV_CONSERV_PREZZO",
    "SRV_MIG_PREZZO",
    "CON_MIX.maggiorazione",
  ]),
  cassa: new Set(["INC_INSOLUTI", "INC_PERDITA_MESI", "CON_RESIDUO_INSOLUTI"]),
};

export class Parametri {
  public readonly raw: InputMap;
  public readonly mancanti = new Set<string>();
  public readonly usati = new Set<string>();

  constructor(raw: InputMap) {
    this.raw = raw;
  }

  get<T = unknown>(k: string, segnaposto: T = 0 as unknown as T): T {
    this.usati.add(k);
    const leaf = this.raw[k];
    if (leaf === undefined) {
      throw new InputErratoError(`input non definito: ${k}`);
    }
    if (leaf.n === "DS" || leaf.v === "DS" || !("v" in leaf) || leaf.v === undefined) {
      this.mancanti.add(k);
      return segnaposto;
    }
    return leaf.v as T;
  }

  natura(k: string): string {
    return this.raw[k]?.n ?? "?";
  }

  gruppi_bloccati(): Set<string> {
    const g = new Set<string>();
    for (const k of this.mancanti) {
      let matched = false;
      for (const [grp, keys] of Object.entries(IMPATTO_DS)) {
        if (keys.has(k)) {
          g.add(grp);
          matched = true;
        }
      }
      if (!matched) {
        g.add("tutti");
      }
    }
    if (g.has("tutti")) {
      return new Set(["tutti"]);
    }
    if (g.has("ricavi")) {
      g.add("cassa");
    }
    return g;
  }
}

export class Resto {
  public c = 0.0;
  public atteso = 0.0;
  public dato = 0;

  prendi(atteso: number): number {
    this.atteso += atteso;
    this.c += atteso;
    const n = Math.floor(this.c + EPS);
    this.c -= n;
    this.dato += n;
    return n;
  }
}

export class Ripartitore<K extends string | number> {
  private readonly keys: K[];
  private readonly q: Map<K, number>;
  private n = 0;
  private readonly a: Map<K, number>;

  constructor(entries: Array<[K, number]>) {
    this.keys = entries.map(([k]) => k);
    this.q = new Map(entries);
    this.a = new Map(entries.map(([k]) => [k, 0]));
  }

  assegna(): K {
    this.n += 1;
    let bestKey = this.keys[0];
    let bestScore = -Infinity;
    let bestQ = -Infinity;
    for (const k of this.keys) {
      const qk = this.q.get(k)!;
      const ak = this.a.get(k)!;
      const score = qk * this.n - ak;
      if (score > bestScore || (score === bestScore && qk > bestQ)) {
        bestScore = score;
        bestQ = qk;
        bestKey = k;
      }
    }
    this.a.set(bestKey, (this.a.get(bestKey) ?? 0) + 1);
    return bestKey;
  }
}

export function rampa(spec: RampaSpec | null | undefined, t: number): number {
  if (!spec || t < spec.inizio) {
    return 0.0;
  }
  return Math.min(spec.iniziale * Math.pow(1 + spec.crescita, t - spec.inizio), spec.tetto);
}

export function a_gradini_m4(spec: "illimitata" | Array<[number, number]>, t: number): number | null {
  if (spec === "illimitata") {
    return null;
  }
  let v = 0;
  for (const [m, x] of spec) {
    if (t >= m) {
      v = x;
    }
  }
  return v;
}

export interface StudioNotoSpec {
  id: string | number;
  dimensione: number;
  firma: number;
  canale?: string;
  pilota?: boolean;
  contratto?: string;
  reale?: boolean;
  presentatore?: string | number;
  uscita?: { mese: number; motivo: Motivo };
  recede?: boolean;
}

export interface ImbutoCanaleSpec {
  canale: string;
  contatti?: RampaSpec;
  contatti_per_studio_anno?: number;
  conv_demo: number;
  conv_cliente: number;
  ritardo_demo: number;
  ritardo_chiusura: number;
}

export class Lotto {
  public id: number;
  public presentato: number;
  public presentatore: number | null;
  public firma: number;
  public maturazione: number | null = null;
  public stato: string = "in_attesa";
  public unita = 0.0;
  public usate = 0.0;
  public usate_eur = 0.0;
  public decadute = 0.0;
  public decadute_eur = 0.0;
  public rimborsate = 0.0;
  public rimborsate_eur = 0.0;
  public residue = 0.0;

  constructor(lid: number, presentato: number, presentatore: number | null, firma: number) {
    this.id = lid;
    this.presentato = presentato;
    this.presentatore = presentatore;
    this.firma = firma;
  }
}

export class Fattura {
  public netto: number;
  public iva: number;
  public lordo: number;
  public aperto: number;
  public scaduto = 0.0;
  public incassato = 0.0;
  public rimborsato = 0.0;
  public perso = 0.0;
  public nc_lordo = 0.0;
  public mese_incasso: number;
  public mese_perdita: number | null = null;
  public q_ins: number;
  public tipo: string;
  public sid: number | null = null;
  public n = 1;

  constructor(netto: number, iva_al: number, mese_incasso: number, q_ins: number, tipo: string) {
    this.netto = netto;
    this.tipo = tipo;
    this.iva = netto * iva_al;
    this.lordo = netto + this.iva;
    this.aperto = this.lordo;
    this.mese_incasso = mese_incasso;
    this.q_ins = q_ins;
  }
}

export class Studio {
  public id: number;
  public dim: number;
  public canale: string;
  public firma: number;
  public pilota: boolean;
  public reale: boolean;
  public presentatore: number | null;
  public contratto: string | null;
  public era_pilota: boolean;
  public stato: "attesa" | "attivo" | "cessato" = "attesa";
  public attivabile_da = 0;
  public attivazione: number | null = null;
  public uscita: number | null = null;
  public motivo: Motivo | null = null;
  public pilota_fine: number | null = null;
  public prova_fine = 0;
  public recede = false;
  public recede_forzato?: boolean;
  public term_start: number | null = null;
  public term_end: number | null = null;
  public periodo: [number, number] | null = null;
  public prezzo_molt = 1.0;
  public lancio: [number, number, number] = [0.0, 0, 0];
  public premio_pres: [number, number, number] = [0.0, 0, 0];
  public L = 0.0;
  public fatt_fino = 0;
  public fatture: Fattura[] = [];
  public banca: Array<[Lotto, number]> = [];
  public sched = new Map<number, Array<[Lotto, number]>>();
  public premi_mesi: number[] = [];
  public primo_pagante: number | null = null;
  public uscita_forzata: [number, Motivo] | null = null;
  public lotto: Lotto | null = null;
  public noto = false;

  constructor(
    sid: number,
    dim: number,
    canale: string,
    firma: number,
    pilota = false,
    reale = false,
    presentatore: number | null = null,
    contratto: string | null = null,
  ) {
    this.id = sid;
    this.dim = dim;
    this.canale = canale;
    this.firma = firma;
    this.pilota = pilota;
    this.reale = reale;
    this.presentatore = presentatore;
    this.contratto = contratto;
    this.era_pilota = pilota;
  }
}

export interface CoorteCell {
  att: number;
  dim: number;
  canale: string;
  contratto: string;
  era_pilota: number;
  eta: number;
  studi: number;
  canone_netto: number;
  premio_sconto: number;
  premio_nc: number;
  rettifiche: number;
  fatturato: number;
  incassi: number;
  rimborsi: number;
  fatture_n: number;
  incassi_n: number;
  perdite: number;
  note_credito: number;
}

export interface RigaM4 {
  mese: number;
  data: string;
  [key: string]: number | string;
}

export function getNum(o: RigaM4, k: string): number {
  const v = o[k];
  return typeof v === "number" ? v : 0;
}

export function addNum(o: RigaM4, k: string, delta: number): void {
  o[k] = getNum(o, k) + delta;
}

export interface ControlloEsito {
  nome: string;
  ok: boolean;
  dettaglio: string;
}

export class Modello4 {
  public readonly nome: string;
  public readonly P: Parametri;
  public readonly C: Costi;
  public readonly avvisi: string[] = [];

  public H = 60;
  public cal0 = "2027-01";
  public prezzo = 89;
  public rapporto_polt = 1.0;
  public prz_rinnovo = 0.0;
  public mix: Record<number, number> = { 1: 0.26, 2: 0.59, 3: 0.15 };
  public contratti: Record<string, ContrattoSpec & { maggiorazione: number }> = {};
  public rip_contr!: Ripartitore<string>;
  public con_residuo = "non_fatturati";
  public rit_incasso = 1;
  public iva = 0.22;
  public iva_rec = false;
  public rimb_regola = "nessuno";
  public lancio: [number, number, number, number] = [0, 0, 1, 0];
  public ha_annuali = true;
  public ha_mensili = false;
  public ren = 0.85;
  public ces_m = 0;
  public churn = 0;
  public mesi_prova = 1;
  public q_prova = 0.05;
  public q_ins = 0.01;
  public mesi_perdita = 6;
  public q_ins_residuo = 0;
  public noti: StudioNotoSpec[] = [];
  public pil_n = 0;
  public pil_inizio = 1;
  public pil_durata = 1;
  public pil_prezzo = 0;
  public pil_conv = 0;
  public modo: "inserite" | "imbuto" = "inserite";
  public golive = 1;
  public cap_onb: "illimitata" | Array<[number, number]> = "illimitata";
  public significato: "contratti_firmati" | "attivazioni_desiderate" = "contratti_firmati";
  public rampa_spec: RampaSpec | null = null;
  public rip_canali!: Ripartitore<string>;
  public imbuto: ImbutoCanaleSpec[] = [];
  public cap_demo: "illimitata" | Array<[number, number]> = "illimitata";
  public ref_on = true;
  public ref_pct = 1 / 3;
  public ref_mesi = 12;
  public ref_unita = 4;
  public ref_app = "credito_rinnovo";
  public ref_sov = "banca";
  public ref_tetto: number | null = 3;
  public ref_dec = "fine_prova";
  public ref_perm = 0;
  public ref_decad = "perso";
  public ref_pp: [number, number] = [0, 0];
  public ref_quota = 0;
  public srv: Record<string, string | number> = {};
  public markup = 0;
  public vol_molt = 1.0;
  public seme = 1;
  public vol: Record<number, { visite: number; visite_registrate: number; audio_min: number; turni_ai: number }> = {};
  public doc_visita = 0;
  public wa_visita = 0;
  public fea_visita = 0;
  public wa_costo: Record<number, number> = {};
  public fea_prezzi: Record<string, number> = {};
  public fea_wholesale_dal: number | null = null;
  public conserv_curva: Array<[number, number]> = [];

  // Runtime state
  public rng!: PythonRandom;
  public studi: Studio[] = [];
  public attivi: Studio[] = [];
  public coda: Studio[] = [];
  public tutte: Fattura[] = [];
  public lotti: Lotto[] = [];
  private inc_da = new Map<number, Fattura[]>();
  private perdite_da = new Map<number, Fattura[]>();
  private ref_scad = new Map<number, Lotto[]>();
  private o_des = new Map<number, number>();
  private noti_id = new Map<string | number, number>();
  private acc = new Map<string, Resto>();
  private rip_dim!: Ripartitore<number>;
  private acc_fatt = 0.0;
  private acc_fatt_n = 0;
  public nc_lib = 0.0;
  public coorti: Map<string, CoorteCell> | null = null;
  private lead = new Map<string, Map<number, number>>();
  private demo_map = new Map<string, Map<number, number>>();
  private coda_demo = new Map<string, number>();
  private o!: RigaM4;
  public righe: RigaM4[] = [];
  public saldi: Record<string, number> = {};
  public controlli: ControlloEsito[] = [];

  constructor(raw: InputMap, costi: Costi, nome = "?") {
    this.nome = nome;
    this.P = new Parametri(raw);
    this.C = costi;
    this._leggi();
  }

  private _leggi(): void {
    const P = this.P;
    this.H = Math.trunc(Number(P.get("CAL_ORIZZONTE")));
    this.cal0 = String(P.get("CAL_INIZIO"));
    this.prezzo = Number(P.get("PRZ_POLTRONA"));
    this.rapporto_polt = Number(P.get("PRZ_POLT_FATT"));
    this.prz_rinnovo = Number(P.get("PRZ_RINNOVO"));
    if (Number(P.get("EXP_POLT")) !== 0) {
      throw new NonSupportatoError("EXP_POLT ≠ 0: variazione di poltrone al rinnovo non implementata");
    }

    const mix = P.get<Record<string, number>>("CLI_MIX", { "1": 1 / 3, "2": 1 / 3, "3": 1 / 3 });
    const mixKeys = Object.keys(mix).sort();
    if (mixKeys.length !== 3 || mixKeys[0] !== "1" || mixKeys[1] !== "2" || mixKeys[2] !== "3") {
      throw new InputErratoError(
        `K-03: CLI_MIX deve avere esattamente le chiavi 1/2/3 (trovate ${JSON.stringify(mixKeys)}); il dato «3+» non è «3»`,
      );
    }
    const mixSum = Object.values(mix).reduce((a, b) => a + Number(b), 0);
    if (Math.abs(mixSum - 1) > 1e-6) {
      throw new InputErratoError(`K-03: CLI_MIX somma a ${mixSum.toFixed(4)}, non a 1`);
    }
    this.mix = { 1: Number(mix["1"]), 2: Number(mix["2"]), 3: Number(mix["3"]) };

    // Contratti
    const cm = P.get<ContrattoSpec[]>("CON_MIX", []);
    const cmSum = cm.reduce((a, c) => a + Number(c.quota), 0);
    if (Math.abs(cmSum - 1) > 1e-6) {
      throw new InputErratoError("CON_MIX: le quote non sommano a 1");
    }
    this.contratti = {};
    const contrEntries: Array<[string, number]> = [];
    for (const c of cm) {
      const d = Math.trunc(Number(c.durata));
      const f = Math.trunc(Number(c.fatturazione));
      if (![1, 12, 24, 36].includes(d)) {
        throw new NonSupportatoError(`durata ${d} mesi: ammesse 1 · 12 · 24 · 36`);
      }
      if (![1, 3, 12].includes(f) || f > d || d % f !== 0) {
        throw new InputErratoError(
          `K-05: fatturazione ${f} mesi incompatibile con impegno ${d} (periodo ≤ impegno e suo divisore)`,
        );
      }
      if (c.scadenza !== "anticipata" && c.scadenza !== "posticipata") {
        throw new InputErratoError(`scadenza sconosciuta: ${String(c.scadenza)}`);
      }
      let magg: number | "DS" = c.maggiorazione === undefined ? "DS" : c.maggiorazione;
      if (magg === "DS") {
        if (c.quota > 0) {
          this.P.mancanti.add("CON_MIX.maggiorazione");
        }
        magg = 0.0;
      }
      this.contratti[c.id] = { ...c, durata: d, fatturazione: f, maggiorazione: Number(magg) };
      contrEntries.push([c.id, Number(c.quota)]);
    }
    this.rip_contr = new Ripartitore(contrEntries);

    const conRinn = String(P.get("CON_RINNOVO"));
    if (conRinn !== "tacito" && conRinn !== "espresso") {
      throw new NonSupportatoError(`CON_RINNOVO = ${conRinn}: implementati tacito ed espresso`);
    }
    this.con_residuo = String(P.get("CON_RESIDUO"));
    if (this.con_residuo !== "non_fatturati" && this.con_residuo !== "fatturati") {
      throw new NonSupportatoError(`CON_RESIDUO = ${this.con_residuo}`);
    }
    if (String(P.get("INC_DECORRENZA")) !== "attivazione") {
      throw new NonSupportatoError("INC_DECORRENZA = firma: fatturazione prima dell'attivazione non implementata (04 §7)");
    }
    this.rit_incasso = pyRound(Number(P.get("INC_GIORNI")) / 30);
    this.iva = this.C.val("IVA_ALIQUOTA") / 100;
    this.iva_rec = String(P.get("IVA_INSOLUTI_RECUPERO")) === "si";
    this.rimb_regola = String(P.get("RIMB_REGOLA"));
    if (this.rimb_regola !== "nessuno" && this.rimb_regola !== "pro_quota") {
      throw new NonSupportatoError(`RIMB_REGOLA = ${this.rimb_regola}`);
    }
    const lan = P.get<{ pct: number; mesi: number; da: number; a: number }>("SCO_LANCIO");
    this.lancio = [Number(lan.pct), Math.trunc(Number(lan.mesi)), Math.trunc(Number(lan.da)), Math.trunc(Number(lan.a))];

    // Mantenimento: letti solo se servono
    const noti = P.get<StudioNotoSpec[]>("STUDI_NOTI", []);
    const usati = Object.entries(this.contratti)
      .filter(([k, c]) => c.quota > 0 || noti.some((n) => n.contratto === k))
      .map(([, c]) => c);
    this.ha_annuali = usati.some((c) => c.durata >= 12);
    this.ha_mensili = usati.some((c) => c.durata === 1);
    this.ren = this.ha_annuali ? Number(P.get("REN_TASSO")) : 0.0;
    const ca = this.ha_annuali ? Number(P.get("CES_ANNUA")) : 0.0;
    this.ces_m = 1 - Math.pow(1 - ca, 1 / 12);
    this.churn = this.ha_mensili ? Number(P.get("CHURN_MENS")) : 0.0;
    for (const [nome, x] of [
      ["REN_TASSO", this.ren],
      ["CES_ANNUA", ca],
      ["CHURN_MENS", this.churn],
    ] as const) {
      if (!(x >= 0 && x <= 1)) {
        throw new InputErratoError(`${nome} fuori da [0, 1]`);
      }
    }

    // Prova
    const rp = Number(P.get("RIMB_PROVA"));
    this.mesi_prova = rp > 0 ? Math.ceil(rp / 30 - EPS) : 0;
    this.q_prova = Number(P.get("RIMB_PROVA_QUOTA"));
    if (this.q_prova > 0 && this.mesi_prova === 0) {
      throw new InputErratoError("RIMB_PROVA_QUOTA > 0 senza periodo di prova (RIMB_PROVA = 0)");
    }

    // Incassi
    this.q_ins = Number(P.get("INC_INSOLUTI"));
    this.mesi_perdita = Math.trunc(Number(P.get("INC_PERDITA_MESI", 6)));
    this.q_ins_residuo = this.con_residuo === "fatturati" ? Number(P.get("CON_RESIDUO_INSOLUTI")) : 0.0;

    // Piloti
    this.noti = P.get<StudioNotoSpec[]>("STUDI_NOTI", []);
    this.pil_n = Math.trunc(Number(P.get("PIL_N")));
    if (this.pil_n > 0 || this.noti.some((k) => Boolean(k.pilota))) {
      this.pil_inizio = Math.trunc(Number(P.get("PIL_INIZIO", 1)));
      this.pil_durata = Math.trunc(Number(P.get("PIL_DURATA", 1)));
      this.pil_prezzo = Number(P.get("PIL_PREZZO"));
      this.pil_conv = Number(P.get("PIL_CONV"));
      if (!(this.pil_conv >= 0 && this.pil_conv <= 1)) {
        throw new InputErratoError("K-16: PIL_CONV fuori da [0, 1]");
      }
      if (this.pil_durata < 1) {
        throw new InputErratoError("PIL_DURATA < 1");
      }
    }

    // Acquisizione
    const modo = String(P.get("ACQ_MODO"));
    if (modo !== "inserite" && modo !== "imbuto") {
      throw new InputErratoError("K-06: ACQ_MODO deve essere inserite oppure imbuto");
    }
    this.modo = modo;
    const sett = Number(P.get("ONB_GO_LIVE", 0));
    this.golive = sett > 0 ? Math.ceil((sett * 7) / 30.4 - EPS) : 0;
    this.cap_onb = P.get<"illimitata" | Array<[number, number]>>("ONB_CAPACITA", "illimitata");
    if (this.cap_onb === "illimitata") {
      this.avvisi.push("ONB_CAPACITA = illimitata (scelta esplicita): nessuna coda di attivazione");
    }

    if (this.modo === "inserite") {
      const sig = String(P.get("ACQ_SIGNIFICATO"));
      if (sig !== "contratti_firmati" && sig !== "attivazioni_desiderate") {
        throw new InputErratoError("ACQ_SIGNIFICATO: contratti_firmati · attivazioni_desiderate");
      }
      this.significato = sig;
      this.rampa_spec = P.get<RampaSpec | null>("ACQ_RAMPA", null);
      const can = P.get<Record<string, number>>("ACQ_CANALI");
      const canSum = Object.values(can).reduce((a, b) => a + Number(b), 0);
      if (Math.abs(canSum - 1) > 1e-6 || "referral" in can) {
        throw new InputErratoError("K-06: ACQ_CANALI deve sommare a 1 e non contenere referral (è REF_QUOTA)");
      }
      this.rip_canali = new Ripartitore(Object.entries(can).map(([k, v]) => [k, Number(v)]));
      if (this.rampa_spec && this.significato === "attivazioni_desiderate" && this.rampa_spec.inizio - this.golive < 1) {
        throw new InputErratoError("attivazioni desiderate prima del mese 1 + ritardo di go-live");
      }
    } else {
      this.imbuto = P.get<ImbutoCanaleSpec[]>("CAN_IMBUTO", []);
      this.cap_demo = P.get<"illimitata" | Array<[number, number]>>("CAN_CAPACITA_DEMO", "illimitata");
      if (this.cap_demo === "illimitata") {
        this.avvisi.push("CAN_CAPACITA_DEMO = illimitata (scelta esplicita)");
      }
      if (new Set(this.imbuto.map((c) => c.canale)).size !== this.imbuto.length) {
        throw new InputErratoError("K-06: canale ripetuto nell'imbuto");
      }
    }

    // Referral
    this.ref_on = Boolean(P.get("REF_ATTIVO"));
    if (this.ref_on) {
      const s = P.get<{ pct: number; mesi: number }>("REF_SCONTO");
      this.ref_pct = Number(s.pct);
      this.ref_mesi = Math.trunc(Number(s.mesi));
      this.ref_unita = this.ref_pct * this.ref_mesi;
      this.ref_app = String(P.get("REF_APPLICAZIONE"));
      this.ref_sov = String(P.get("REF_SOVRAPPOSIZIONE"));
      if (!["credito_rinnovo", "fatture_successive", "rimborso", "proroga"].includes(this.ref_app)) {
        throw new NonSupportatoError(`REF_APPLICAZIONE = ${this.ref_app}`);
      }
      if (this.ref_sov !== "banca" && this.ref_sov !== "finestre") {
        throw new NonSupportatoError(`REF_SOVRAPPOSIZIONE = ${this.ref_sov}`);
      }
      if (this.ref_app === "proroga" && this.ref_sov === "finestre") {
        throw new NonSupportatoError("proroga + finestre: la proroga aggiunge mesi interi, non finestre parziali");
      }
      if (this.ref_app === "proroga" && Math.abs(this.ref_unita - pyRound(this.ref_unita)) > 1e-6) {
        throw new NonSupportatoError("proroga con premio non intero in mesi");
      }
      const t = P.get<unknown>("REF_TETTO");
      if (t !== "illimitato" && !(typeof t === "number" && Number.isInteger(t))) {
        throw new NonSupportatoError(
          `REF_TETTO = ${String(t)}: ammessi un numero di premi per 12 mesi o illimitato (tetto in € non implementato)`,
        );
      }
      this.ref_tetto = t === "illimitato" ? null : (t as number);
      this.ref_dec = String(P.get("REF_DECORRENZA"));
      if (!["firma", "attivazione", "fine_prova", "permanenza"].includes(this.ref_dec)) {
        throw new NonSupportatoError(`REF_DECORRENZA = ${this.ref_dec}`);
      }
      this.ref_perm = this.ref_dec === "permanenza" ? Math.trunc(Number(P.get("REF_PERMANENZA_MESI", 0))) : 0;
      this.ref_decad = String(P.get("REF_DECADENZA"));
      if (this.ref_decad !== "perso" && this.ref_decad !== "rimborsato") {
        throw new NonSupportatoError(`REF_DECADENZA = ${this.ref_decad}`);
      }
      const pp = P.get<{ pct: number; mesi: number }>("REF_PREMIO_PRESENTATO");
      this.ref_pp = [Number(pp.pct), Math.trunc(Number(pp.mesi))];
      if (this.modo === "inserite") {
        this.ref_quota = Number(P.get("REF_QUOTA"));
      }
    } else if (this.modo === "imbuto" && this.imbuto.some((c) => c.canale === "referral")) {
      throw new InputErratoError("canale referral nell'imbuto con REF_ATTIVO = no");
    }

    // Servizi accessori
    this.srv = {};
    for (const s of ["WA", "FEA", "CONSERV"] as const) {
      const m = String(P.get(`SRV_${s}`));
      if (!["incluso", "addon", "consumo", "diretto", "non_attivo"].includes(m)) {
        throw new NonSupportatoError(`SRV_${s} = ${m}`);
      }
      this.srv[s] = m;
      if (m === "addon") {
        this.srv[`${s}_prezzo`] = Number(P.get(`SRV_${s}_PREZZO`));
      }
    }
    const mig = String(P.get("SRV_MIG"));
    if (mig !== "incluso" && mig !== "pagamento") {
      throw new NonSupportatoError(`SRV_MIG = ${mig}`);
    }
    this.srv["MIG"] = mig;
    if (mig === "pagamento") {
      this.srv["MIG_prezzo"] = Number(P.get("SRV_MIG_PREZZO"));
    }
    this.markup = this.C.val("SRV_MARKUP") / 100;
    this.vol_molt = Number(P.get("TEC_AI_VOL_MOLT"));
    this.seme = Math.trunc(Number(P.get("SEME")));

    // Dal CSV
    for (const c of SIZES) {
      this.vol[c] = this.C.volumi(c);
      this.wa_costo[c] = this.C.val("SRV_WA_COSTO", { opzione: `${c} poltrone` });
    }
    this.doc_visita = this.C.val("TEC_CONN_DOC_VISITA");
    this.wa_visita = this.C.wa_msg_visita();
    this.fea_visita = this.C.val("SRV_FEA_VOLUME");
    this.fea_prezzi = {
      openapi: this.C.val("SRV_FEA_COSTO", { opzione: "Openapi" }),
      wholesale: this.C.val("SRV_FEA_COSTO", { opzione: "wholesale (Namirial/Aruba)" }),
    };
    const fw = P.get<unknown>("SRV_FEA_WHOLESALE_DAL", "mai");
    if (fw !== "mai" && !(typeof fw === "number" && Number.isInteger(fw))) {
      throw new InputErratoError('SRV_FEA_WHOLESALE_DAL: mese del piano (intero) oppure "mai"');
    }
    this.fea_wholesale_dal = fw === "mai" ? null : (fw as number);
    if (this.fea_wholesale_dal !== null) {
      this.avvisi.push(`FEA wholesale dal mese ${fw}: prerequisiti tecnici e commerciali verificati al passo 5`);
    }
    this.conserv_curva = this.C.curva("SRV_CONSERV_COSTO");
  }

  fea_fornitore(t: number): "wholesale" | "openapi" {
    return this.fea_wholesale_dal !== null && t >= this.fea_wholesale_dal ? "wholesale" : "openapi";
  }

  fea_unit(t: number): number {
    return this.fea_prezzi[this.fea_fornitore(t)];
  }

  data(t: number): string {
    const [y, m] = this.cal0.split("-").map((x) => parseInt(x, 10));
    const m0 = y * 12 + m - 1 + t - 1;
    const yr = Math.floor(m0 / 12);
    const mo = (m0 % 12) + 1;
    return `${yr}-${String(mo).padStart(2, "0")}`;
  }

  canone(
    s: Studio,
    m: number,
  ): {
    listino: number;
    pilota: number;
    lancio: number;
    presentato: number;
    referral: number;
    netto: number;
    prima_referral: number;
  } {
    const c = s.contratto ? this.contratti[s.contratto] : { maggiorazione: 0.0 };
    const listino = this.prezzo * s.dim * this.rapporto_polt * (1 + c.maggiorazione) * s.prezzo_molt;
    const r = { listino, pilota: 0.0, lancio: 0.0, presentato: 0.0, referral: 0.0, netto: 0.0, prima_referral: 0.0 };
    let x = listino;
    if (s.pilota) {
      r.pilota = x * (1 - this.pil_prezzo);
      x -= r.pilota;
    } else {
      for (const [k, [pct, da, a]] of [
        ["lancio", s.lancio],
        ["presentato", s.premio_pres],
      ] as const) {
        if (pct && da <= m && m <= a) {
          r[k] = x * pct;
          x -= r[k];
        }
      }
      const schedM = s.sched.get(m);
      const q = schedM ? schedM.reduce((acc, [, u]) => acc + u, 0) : 0;
      if (q > 1 + 1e-9) {
        throw new Error(`K-08: sconto referral ${q.toFixed(3)} > 100% (studio ${s.id}, mese ${m})`);
      }
      r.referral = x * Math.min(q, 1.0);
      x -= r.referral;
    }
    r.netto = x;
    r.prima_referral = x + r.referral;
    return r;
  }

  private _cella(s: Studio, t: number): CoorteCell | null {
    if (this.coorti === null || s.attivazione === null) {
      return null;
    }
    const contrattoKey = s.era_pilota ? "pilota" : (s.contratto ?? "");
    const ep = s.era_pilota ? 1 : 0;
    const eta = t - s.attivazione + 1;
    const key = `${s.attivazione}|${s.dim}|${s.canale}|${contrattoKey}|${ep}|${eta}`;
    let c = this.coorti.get(key);
    if (!c) {
      c = {
        att: s.attivazione,
        dim: s.dim,
        canale: s.canale,
        contratto: contrattoKey,
        era_pilota: ep,
        eta,
        studi: 0,
        canone_netto: 0,
        premio_sconto: 0,
        premio_nc: 0,
        rettifiche: 0,
        fatturato: 0,
        incassi: 0,
        rimborsi: 0,
        fatture_n: 0,
        incassi_n: 0,
        perdite: 0,
        note_credito: 0,
      };
      this.coorti.set(key, c);
    }
    return c;
  }

  private fattura(
    netto: number,
    t: number,
    tipo: string,
    q_ins: number | null = null,
    studio: Studio | null = null,
    n = 1,
  ): Fattura {
    const f = new Fattura(netto, this.iva, t + this.rit_incasso, q_ins === null ? this.q_ins : q_ins, tipo);
    f.n = n;
    let bucket = this.inc_da.get(f.mese_incasso);
    if (!bucket) {
      bucket = [];
      this.inc_da.set(f.mese_incasso, bucket);
    }
    bucket.push(f);
    this.tutte.push(f);
    addNum(this.o, "fatture_n", n);
    addNum(this.o, "fatturato_netto", netto);
    addNum(this.o, "iva_fatture", f.iva);
    if (studio !== null) {
      studio.fatture.push(f);
      f.sid = studio.id;
      const c = this._cella(studio, t);
      if (c !== null) {
        c.fatturato += netto;
        c.fatture_n += 1;
      }
    }
    return f;
  }

  private nota_credito(f: Fattura, lordo: number, t: number): void {
    const netto = lordo / (1 + this.iva);
    addNum(this.o, "note_credito_netto", netto);
    addNum(this.o, "iva_note_credito", lordo - netto);
    f.nc_lordo += lordo;
    if (f.sid !== null) {
      const c = this._cella(this.studi[f.sid], t);
      if (c !== null) {
        c.note_credito += netto;
      }
    }
    let x = lordo;
    for (const campo of ["aperto", "scaduto"] as const) {
      const d = Math.min(x, f[campo]);
      f[campo] -= d;
      x -= d;
    }
    if (x > EPS) {
      const d = Math.min(x, f.incassato - f.rimborsato);
      f.rimborsato += d;
      addNum(this.o, "rimborsi", d);
      if (f.sid !== null) {
        const c = this._cella(this.studi[f.sid], t);
        if (c !== null) {
          c.rimborsi += d;
        }
      }
      x -= d;
    }
    if (x > 1e-6) {
      f.perso -= x;
      addNum(this.o, "perdite_crediti", -x);
      if (f.sid !== null) {
        const c = this._cella(this.studi[f.sid], t);
        if (c !== null) {
          c.perdite -= x;
        }
      }
    }
  }

  private nota_credito_libera(netto: number, t: number, studio: Studio | null = null): void {
    const lordo = netto * (1 + this.iva);
    addNum(this.o, "note_credito_netto", netto);
    addNum(this.o, "iva_note_credito", lordo - netto);
    addNum(this.o, "rimborsi", lordo);
    this.nc_lib += lordo;
    const c = studio !== null ? this._cella(studio, t) : null;
    if (c !== null) {
      c.premio_nc += netto;
      c.rimborsi += lordo;
    }
  }

  private _addSched(s: Studio, m: number, lotto: Lotto, u: number): void {
    let arr = s.sched.get(m);
    if (!arr) {
      arr = [];
      s.sched.set(m, arr);
    }
    arr.push([lotto, u]);
  }

  private _sumSched(s: Studio, m: number): number {
    const arr = s.sched.get(m);
    if (!arr) return 0;
    let sum = 0;
    for (const [, u] of arr) sum += u;
    return sum;
  }

  private _programma(s: Studio, inizio: number, fine: number): void {
    if (s.banca.length === 0) return;
    if (this.ref_sov === "banca") {
      let m = inizio;
      while (s.banca.length > 0 && m <= fine) {
        const spazio = 1 - this._sumSched(s, m);
        if (spazio > EPS) {
          const [lotto, u] = s.banca[0];
          const d = Math.min(u, spazio);
          this._addSched(s, m, lotto, d);
          s.banca[0][1] -= d;
          if (s.banca[0][1] <= EPS) {
            s.banca.shift();
          }
          continue;
        }
        m += 1;
      }
    } else {
      for (const [lotto, u] of s.banca) {
        let riporto = 0.0;
        let m = inizio;
        for (let step = 0; step < this.ref_mesi; step++) {
          const voglio = (this.ref_pct * u) / this.ref_unita + riporto;
          const spazio = 1 - this._sumSched(s, m);
          const d = Math.min(voglio, Math.max(spazio, 0));
          if (d > EPS) {
            this._addSched(s, m, lotto, d);
          }
          riporto = voglio - d;
          m += 1;
        }
        while (riporto > EPS) {
          const spazio = 1 - this._sumSched(s, m);
          const d = Math.min(riporto, Math.max(spazio, 0));
          if (d > EPS) {
            this._addSched(s, m, lotto, d);
          }
          riporto -= d;
          m += 1;
        }
      }
      s.banca = [];
    }
  }

  private _matura(t: number): void {
    const scaduti = this.ref_scad.get(t);
    if (!scaduti) return;
    this.ref_scad.delete(t);
    for (const lotto of scaduti) {
      const r = this.studi[lotto.presentato];
      const p = this.studi[lotto.presentatore!];
      if (r.uscita !== null && r.uscita <= t) {
        lotto.stato = "annullato_uscita_presentato";
        addNum(this.o, "ref_annullati_n", 1);
        continue;
      }
      if (p.stato !== "attivo" || p.pilota) {
        lotto.stato = "annullato_presentatore_non_idoneo";
        addNum(this.o, "ref_annullati_n", 1);
        continue;
      }
      if (this.ref_tetto !== null) {
        let count = 0;
        for (const m of p.premi_mesi) {
          if (m > t - 12) count++;
        }
        if (count >= this.ref_tetto) {
          lotto.stato = "escluso_tetto";
          addNum(this.o, "ref_esclusi_tetto_n", 1);
          continue;
        }
      }
      lotto.stato = "maturato";
      lotto.maturazione = t;
      lotto.unita = this.ref_unita;
      p.premi_mesi.push(t);
      addNum(this.o, "ref_maturati_n", 1);
      addNum(this.o, "ref_maturati_mesi", lotto.unita);
      if (this.ref_app === "rimborso") {
        const eur = lotto.unita * this.canone(p, t).prima_referral;
        lotto.usate = lotto.unita;
        lotto.usate_eur = eur;
        addNum(this.o, "ref_utilizzati_mesi", lotto.unita);
        addNum(this.o, "ref_utilizzati_eur", eur);
        addNum(this.o, "nc_referral", -eur);
        this.nota_credito_libera(eur, t, p);
      } else if (this.ref_app === "proroga") {
        const k = pyRound(lotto.unita);
        const start = p.term_end! + 1;
        for (let m = start; m <= p.term_end! + k; m++) {
          this._addSched(p, m, lotto, 1.0);
        }
        p.term_end = p.term_end! + k;
      } else {
        p.banca.push([lotto, lotto.unita]);
      }
    }
  }

  private _scegli_presentatore(t: number): Studio | null {
    const idonei = this.attivi.filter((s) => !s.pilota && s.attivazione !== null && s.attivazione < t);
    return idonei.length > 0 ? this.rng.choice(idonei) : null;
  }

  private _decadi(lotto: Lotto, u: number, fee: number, t: number): void {
    const eur = u * fee;
    if (this.ref_decad === "rimborsato") {
      lotto.rimborsate += u;
      lotto.rimborsate_eur += eur;
      addNum(this.o, "ref_rimborsati_eur", eur);
      addNum(this.o, "rimborso_decadenza_referral", -eur);
      this.nota_credito_libera(eur, t, this.studi[lotto.presentatore!]);
    } else {
      lotto.decadute += u;
      lotto.decadute_eur += eur;
      addNum(this.o, "ref_decaduti_mesi", u);
      addNum(this.o, "ref_decaduti_eur", eur);
    }
  }

  private _esci(s: Studio, t: number, motivo: Motivo): void {
    if (s.uscita !== null) {
      throw new Error(`studio ${s.id} uscito due volte`);
    }
    s.uscita = t;
    s.motivo = motivo;
    s.stato = "cessato";
    const idx = this.attivi.indexOf(s);
    if (idx >= 0) this.attivi.splice(idx, 1);
    addNum(this.o, `uscite_${motivo}`, 1);
    const cella = this._cella(s, t);
    if (motivo === "recesso_prova") {
      const cn = s.fatture.reduce((a, f) => a + f.netto, 0);
      addNum(this.o, "storni_prova", s.L - cn);
      if (cella !== null) {
        cella.rettifiche += s.L - cn;
      }
      for (const f of s.fatture) {
        this.nota_credito(f, f.lordo - f.nc_lordo, t);
      }
      s.L = 0.0;
    } else {
      if (s.L > EPS) {
        if (this.rimb_regola === "pro_quota" && !s.pilota) {
          let x = s.L * (1 + this.iva);
          for (let i = s.fatture.length - 1; i >= 0; i--) {
            const f = s.fatture[i];
            const d = Math.min(x, f.lordo - f.nc_lordo);
            if (d > EPS) {
              this.nota_credito(f, d, t);
              x -= d;
            }
            if (x <= EPS) break;
          }
        } else {
          addNum(this.o, "ricavi_residui_cessazione", s.L);
          if (cella !== null) {
            cella.rettifiche += s.L;
          }
        }
        s.L = 0.0;
      } else if (s.L < -EPS) {
        this.fattura(-s.L, t, "canone", null, s);
        s.L = 0.0;
      }
      if (motivo === "cessazione" && this.con_residuo === "fatturati" && s.term_end !== null && s.fatt_fino < s.term_end) {
        let imp = 0;
        const start = Math.max(s.fatt_fino + 1, t);
        for (let m = start; m <= s.term_end; m++) {
          imp += this.canone(s, m).prima_referral;
        }
        if (imp > EPS) {
          this.fattura(imp, t, "residuo", this.q_ins_residuo, s);
          addNum(this.o, "canoni_residui", imp);
          if (cella !== null) {
            cella.rettifiche += imp;
          }
        }
      }
    }

    // Premi referral non goduti
    const hasFutureSched = Array.from(s.sched.keys()).some((m) => m >= t);
    if (this.ref_on && (s.banca.length > 0 || hasFutureSched)) {
      const fee = s.contratto ? this.canone(s, t).prima_referral : 0.0;
      for (const [lotto, u] of s.banca) {
        this._decadi(lotto, u, fee, t);
      }
      const futureMonths = Array.from(s.sched.keys()).filter((m) => m >= t);
      for (const m of futureMonths) {
        const items = s.sched.get(m)!;
        s.sched.delete(m);
        for (const [lotto, u] of items) {
          this._decadi(lotto, u, fee, t);
        }
      }
      s.banca = [];
    }
  }

  private _nuovo_termine(s: Studio, t: number, primo: boolean): void {
    const d = this.contratti[s.contratto!].durata;
    s.term_start = t;
    s.term_end = t + d - 1;
    if (primo) {
      const [pct, mesi, da, a] = this.lancio;
      if (pct && da <= t && t <= a) {
        s.lancio = [pct, t, t + mesi - 1];
      }
      if (s.canale === "referral" && this.ref_on && this.ref_pp[0]) {
        s.premio_pres = [this.ref_pp[0], t, t + this.ref_pp[1] - 1];
      }
    }
  }

  private _uscite(t: number): void {
    const rng = this.rng;
    for (const s of this.attivi.filter((x) => x.uscita_forzata !== null && x.uscita_forzata[0] === t)) {
      this._esci(s, t, s.uscita_forzata![1]);
    }
    // Fine pilota
    const fine = this.attivi.filter((s) => s.pilota && s.pilota_fine === t - 1);
    const nPil = fine.length > 0 ? this.acc.get("pilota")!.prendi(this.pil_conv * fine.length) : 0;
    const conv = new Set(rng.sample(fine, nPil));
    for (const s of fine) {
      if (conv.has(s)) {
        s.pilota = false;
        s.contratto = s.contratto || this.rip_contr.assegna();
        this._nuovo_termine(s, t, true);
        addNum(this.o, "conversioni_pilota", 1);
      } else {
        this._esci(s, t, "pilota_non_convertito");
      }
    }
    // Recesso nella prova
    for (const s of this.attivi.filter((x) => x.recede && x.prova_fine === t - 1)) {
      this._esci(s, t, "recesso_prova");
    }
    // Cessazioni durante l'impegno (>= 12 mesi), per dimensione
    for (const c of SIZES) {
      const cand = this.attivi.filter(
        (s) =>
          s.dim === c &&
          !s.pilota &&
          !s.recede &&
          this.contratti[s.contratto!].durata >= 12 &&
          t > s.term_start! &&
          t > s.prova_fine,
      );
      const n = this.acc.get(`ces|${c}`)!.prendi(this.ces_m * cand.length);
      for (const s of rng.sample(cand, n)) {
        this._esci(s, t, "cessazione");
      }
    }
    // Scadenze: rinnovo sui sopravvissuti (>= 12 mesi) o disdetta mensile (1 mese)
    for (const c of SIZES) {
      const scad = this.attivi.filter((s) => s.dim === c && !s.pilota && s.term_end === t - 1);
      const ann = scad.filter((s) => this.contratti[s.contratto!].durata >= 12);
      const men = scad.filter((s) => this.contratti[s.contratto!].durata === 1);
      addNum(this.o, "scadenze", ann.length);
      const fuoriAnn = rng.sample(ann, this.acc.get(`ren|${c}`)!.prendi((1 - this.ren) * ann.length));
      const fuoriMen = rng.sample(men, this.acc.get(`churn|${c}`)!.prendi(this.churn * men.length));
      const fuori = new Set<Studio>([...fuoriAnn, ...fuoriMen]);
      const annSet = new Set<Studio>(ann);
      for (const s of scad) {
        if (fuori.has(s)) {
          this._esci(s, t, annSet.has(s) ? "mancato_rinnovo" : "disdetta_mensile");
        } else {
          if (annSet.has(s)) {
            addNum(this.o, "rinnovi", 1);
          }
          s.prezzo_molt *= 1 + this.prz_rinnovo;
          this._nuovo_termine(s, t, false);
        }
      }
    }
  }

  private _nuovo_studio(
    t: number,
    canale: string,
    pilota = false,
    dim: number | null = null,
    contratto: string | null = null,
    reale = false,
    presentatore: number | null = null,
  ): Studio {
    const sid = this.studi.length;
    const s = new Studio(sid, dim ?? this.rip_dim.assegna(), canale, t, pilota, reale, presentatore, contratto);
    if (!pilota && s.contratto === null) {
      s.contratto = this.rip_contr.assegna();
    }
    s.attivabile_da = pilota ? t : t + this.golive;
    this.studi.push(s);
    this.coda.push(s);
    if (canale === "referral" && this.ref_on) {
      const lotto = new Lotto(this.lotti.length, sid, presentatore, t);
      if (presentatore === null) {
        lotto.stato = "senza_presentatore_idoneo";
        addNum(this.o, "ref_annullati_n", 1);
      } else if (this.ref_dec === "firma") {
        let bucket = this.ref_scad.get(t);
        if (!bucket) {
          bucket = [];
          this.ref_scad.set(t, bucket);
        }
        bucket.push(lotto);
      }
      this.lotti.push(lotto);
      s.lotto = lotto;
      addNum(this.o, "ref_firmati", 1);
    }
    if (pilota) {
      addNum(this.o, "accordi_pilota", 1);
    } else {
      addNum(this.o, "contratti_firmati", 1);
      addNum(this.o, `firmati_${canale}`, 1);
    }
    return s;
  }

  private _firme(t: number): void {
    if (this.pil_n && t === this.pil_inizio) {
      for (let i = 0; i < this.pil_n; i++) {
        this._nuovo_studio(t, "pilota", true);
      }
    }
    for (const k of this.noti) {
      if (k.firma === t) {
        const pres = k.presentatore !== undefined ? (this.noti_id.get(k.presentatore) ?? null) : null;
        const s = this._nuovo_studio(
          t,
          k.canale ?? "diretto",
          Boolean(k.pilota),
          k.dimensione,
          k.contratto ?? null,
          Boolean(k.reale),
          pres,
        );
        this.noti_id.set(k.id, s.id);
        s.noto = true;
        if (k.uscita) {
          s.uscita_forzata = [k.uscita.mese, k.uscita.motivo];
        }
        if (k.recede !== undefined) {
          s.recede_forzato = k.recede;
        }
      }
    }
    if (this.modo === "inserite") {
      let atteso: number;
      if (this.significato === "contratti_firmati") {
        atteso = rampa(this.rampa_spec, t);
      } else {
        atteso = t + this.golive <= this.H ? rampa(this.rampa_spec, t + this.golive) : 0.0;
        this.o_des.set(t + this.golive, atteso);
      }
      const n = this.acc.get("firme")!.prendi(atteso);
      let n_ref = this.ref_on ? this.acc.get("ref")!.prendi(this.ref_quota * n) : 0;
      n_ref = Math.min(n_ref, n);
      if (n_ref && !this.attivi.some((s) => !s.pilota && s.attivazione !== null && s.attivazione < t)) {
        addNum(this.o, "referral_non_assegnati", n_ref);
        this.avvisi.push(`mese ${t}: ${n_ref} referral senza presentatori idonei, registrati come canale diretto`);
        n_ref = 0;
      }
      for (let i = 0; i < n_ref; i++) {
        this._nuovo_studio(t, "referral", false, null, null, false, this._scegli_presentatore(t)!.id);
      }
      for (let i = 0; i < n - n_ref; i++) {
        this._nuovo_studio(t, this.rip_canali.assegna());
      }
    } else {
      this._imbuto(t);
    }
  }

  private _imbuto(t: number): void {
    const richieste = new Map<string, number>();
    const idonei = this.attivi.filter((s) => !s.pilota && s.attivazione !== null && s.attivazione < t).length;
    for (const c of this.imbuto) {
      const k = c.canale;
      const leadVal =
        k === "referral" ? (idonei * (c.contatti_per_studio_anno ?? 0)) / 12 : rampa(c.contatti, t);
      this.lead.get(k)!.set(t, leadVal);
      addNum(this.o, "contatti", leadVal);
      const src = t - c.ritardo_demo;
      richieste.set(k, (this.lead.get(k)!.get(src) ?? 0.0) * c.conv_demo);
    }
    for (const [k, x] of richieste.entries()) {
      this.coda_demo.set(k, (this.coda_demo.get(k) ?? 0) + x);
      addNum(this.o, "demo_richieste", x);
    }
    let tot = 0;
    for (const v of this.coda_demo.values()) tot += v;
    const cap = a_gradini_m4(this.cap_demo, t);
    const fatte = cap === null ? tot : Math.min(tot, cap);
    for (const c of this.imbuto) {
      const k = c.canale;
      const quota = tot > EPS ? (this.coda_demo.get(k) ?? 0) / tot : 0;
      const d = fatte * quota;
      this.coda_demo.set(k, (this.coda_demo.get(k) ?? 0) - d);
      this.demo_map.get(k)!.set(t, d);
    }
    addNum(this.o, "demo_svolte", fatte);
    let codaSum = 0;
    for (const v of this.coda_demo.values()) codaSum += v;
    this.o["coda_demo"] = codaSum;
    for (const c of this.imbuto) {
      const k = c.canale;
      const demoPrev = this.demo_map.get(k)!.get(t - c.ritardo_chiusura) ?? 0.0;
      const n = this.acc.get(`imb|${k}`)!.prendi(demoPrev * c.conv_cliente);
      for (let i = 0; i < n; i++) {
        if (k === "referral") {
          const p = this._scegli_presentatore(t);
          this._nuovo_studio(t, "referral", false, null, null, false, p ? p.id : null);
        } else {
          this._nuovo_studio(t, k);
        }
      }
    }
  }

  private _attivazioni(t: number): void {
    const cap = a_gradini_m4(this.cap_onb, t);
    let pronti = this.coda
      .filter((s) => s.attivabile_da <= t)
      .sort((a, b) => a.attivabile_da - b.attivabile_da || a.firma - b.firma || a.id - b.id);
    if (cap !== null) {
      pronti = pronti.slice(0, cap);
    }
    const nuovi: Studio[] = [];
    for (const s of pronti) {
      const idx = this.coda.indexOf(s);
      if (idx >= 0) this.coda.splice(idx, 1);
      s.attivazione = t;
      this.attivi.push(s);
      if (s.pilota) {
        s.stato = "attivo";
        s.pilota_fine = t + this.pil_durata - 1;
        s.term_start = t;
        s.term_end = s.pilota_fine;
        addNum(this.o, "attivazioni_pilota", 1);
      } else {
        s.stato = "attivo";
        this._nuovo_termine(s, t, true);
        addNum(this.o, "attivazioni", 1);
        nuovi.push(s);
        if (this.srv["MIG"] === "pagamento") {
          const mp = Number(this.srv["MIG_prezzo"]);
          addNum(this.o, "ricavi_migrazione", mp);
          this.acc_fatt += mp;
          this.acc_fatt_n += 1;
        }
      }
      if (s.canale === "referral" && this.ref_on && s.lotto && s.lotto.stato === "in_attesa" && this.ref_dec !== "firma") {
        const mapM: Record<string, number> = {
          firma: s.firma,
          attivazione: t,
          fine_prova: t + this.mesi_prova,
          permanenza: t + this.ref_perm,
        };
        const m = Math.max(mapM[this.ref_dec], t);
        let bucket = this.ref_scad.get(m);
        if (!bucket) {
          bucket = [];
          this.ref_scad.set(m, bucket);
        }
        bucket.push(s.lotto);
      }
    }
    if (this.mesi_prova) {
      const forz = nuovi.filter((s) => s.recede_forzato !== undefined);
      const liberi = nuovi.filter((s) => s.recede_forzato === undefined);
      const n = this.acc.get("prova")!.prendi(this.q_prova * liberi.length);
      for (const s of forz) {
        s.recede = Boolean(s.recede_forzato);
      }
      for (const s of this.rng.sample(liberi, n)) {
        s.recede = true;
      }
      for (const s of nuovi) {
        s.prova_fine = t + this.mesi_prova - 1;
      }
    }
    if (this.modo === "inserite" && this.significato === "attivazioni_desiderate") {
      this.o["attivazioni_desiderate"] = this.o_des.get(t) ?? 0.0;
    }
  }

  private _fattura_canoni(t: number): void {
    for (const s of this.attivi) {
      if (s.pilota) {
        if (this.pil_prezzo > 0) {
          const imp = this.canone(s, t).netto;
          s.L += imp;
          this.fattura(imp, t, "pilota", null, s);
        }
        continue;
      }
      const c = this.contratti[s.contratto!];
      const p = c.fatturazione;
      if ((t - s.term_start!) % p === 0 && t <= s.term_end!) {
        const fine = Math.min(t + p - 1, s.term_end!);
        s.periodo = [t, fine];
        if (this.ref_on && (this.ref_app === "credito_rinnovo" || this.ref_app === "fatture_successive")) {
          if (this.ref_app === "fatture_successive") {
            this._programma(s, t, fine);
          } else if (t === s.term_start) {
            this._programma(s, t, s.term_end!);
          }
        }
        if (c.scadenza === "anticipata") {
          let imp = 0;
          for (let m = t; m <= fine; m++) {
            imp += this.canone(s, m).netto;
          }
          s.fatt_fino = fine;
          if (imp > EPS) {
            s.L += imp;
            this.fattura(imp, t, "canone", null, s);
          } else {
            addNum(this.o, "periodi_gratuiti", 1);
          }
        }
      }
      if (c.scadenza === "posticipata" && s.periodo !== null && t === s.periodo[1]) {
        let imp = 0;
        for (let m = s.periodo[0]; m <= t; m++) {
          imp += this.canone(s, m).netto;
        }
        s.fatt_fino = t;
        if (imp > EPS) {
          s.L += imp;
          this.fattura(imp, t, "canone", null, s);
        }
      }
    }
  }

  private _ricavi_e_volumi(t: number): void {
    const o = this.o;
    const n_serviti = this.attivi.length;
    for (const s of this.attivi) {
      const r = this.canone(s, t);
      addNum(o, "canone_listino", r.listino);
      addNum(o, "sconto_pilota", r.pilota);
      addNum(o, "sconto_lancio", r.lancio);
      addNum(o, "sconto_presentato", r.presentato);
      addNum(o, "sconto_referral", r.referral);
      addNum(o, "canone_netto", r.netto);
      addNum(o, "mrr_lordo_referral", r.prima_referral);
      s.L -= r.netto;
      if (r.netto > EPS) {
        addNum(o, "studi_paganti", 1);
        addNum(o, "poltrone_paganti", s.dim);
        if (s.primo_pagante === null) {
          s.primo_pagante = t;
          addNum(o, "nuovi_paganti", 1);
        }
      }
      if (this.ref_on) {
        const items = s.sched.get(t);
        if (items) {
          s.sched.delete(t);
          for (const [lotto, u] of items) {
            const eur = u * r.prima_referral;
            lotto.usate += u;
            lotto.usate_eur += eur;
            addNum(o, "ref_utilizzati_mesi", u);
            addNum(o, "ref_utilizzati_eur", eur);
          }
        }
      }
      addNum(o, `studi_${s.dim}p`, 1);
      addNum(o, "poltrone", s.dim);
      addNum(o, `studi_canale_${s.canale}`, 1);
      addNum(o, "piloti_attivi", s.pilota ? 1 : 0);
      addNum(o, "in_prova", !s.pilota && t <= s.prova_fine ? 1 : 0);
      addNum(o, s.reale ? "studi_reali" : "studi_ipotetici", 1);
      const eta = t - s.attivazione! + 1;
      addNum(o, eta <= 12 ? "anz_0_12" : eta <= 24 ? "anz_13_24" : eta <= 36 ? "anz_25_36" : "anz_37_oltre", 1);
      if (!s.pilota) {
        addNum(o, "clienti_commerciali", 1);
        addNum(o, "mrr_commerciale", r.netto);
        addNum(o, "mrr_commerciale_lordo_referral", r.prima_referral);
      }
      const cell = this._cella(s, t);
      if (cell !== null) {
        cell.studi += 1;
        cell.canone_netto += r.netto;
        cell.premio_sconto += r.referral;
      }
      // Volumi d'uso
      const v = this.vol[s.dim];
      const vis = v.visite * this.vol_molt;
      addNum(o, "visite", vis);
      addNum(o, "visite_registrate", v.visite_registrate * this.vol_molt);
      addNum(o, "audio_min", v.audio_min * this.vol_molt);
      addNum(o, "turni_ai", v.turni_ai * this.vol_molt);
      addNum(o, "documenti_fiscali", vis * this.doc_visita);

      for (const [srv, volVal, unit] of [
        ["WA", vis * this.wa_visita, "msg_wa"],
        ["FEA", vis * this.fea_visita, "firme_fea"],
      ] as const) {
        const m = this.srv[srv];
        if (m === "non_attivo") continue;
        addNum(o, `${unit}_${m === "diretto" ? "studio" : "toof"}`, volVal);
      }
      if (this.srv["CONSERV"] !== "non_attivo") {
        addNum(o, `studi_conserv_${this.srv["CONSERV"] === "diretto" ? "studio" : "toof"}`, 1);
      }
      // Servizi accessori fatturati da Toof
      for (const srv of ["WA", "FEA", "CONSERV"] as const) {
        const m = this.srv[srv];
        let imp = 0;
        if (m === "addon") {
          imp = Number(this.srv[`${srv}_prezzo`]);
        } else if (m === "consumo") {
          let costo: number;
          if (srv === "WA") {
            costo = this.wa_costo[s.dim];
          } else if (srv === "FEA") {
            costo = vis * this.fea_visita * this.fea_unit(t);
          } else {
            costo = interp_totali(this.conserv_curva, n_serviti);
          }
          imp = costo * (1 + this.markup);
        } else {
          continue;
        }
        addNum(o, `ricavi_${srv.toLowerCase()}`, imp);
        this.acc_fatt += imp;
        this.acc_fatt_n += 1;
      }
    }

    o["studi_serviti"] = n_serviti;
    o["studi_gratuiti"] = n_serviti - getNum(o, "studi_paganti");
    o["mrr"] = getNum(o, "canone_netto");
    o["mrr_listino"] = getNum(o, "canone_listino");
    o["arr"] = 12 * getNum(o, "mrr");
    const cc = getNum(o, "clienti_commerciali");
    o["arpa_commerciale"] = cc ? getNum(o, "mrr_commerciale") / cc : 0.0;
    o["arpa_lordo"] = cc ? getNum(o, "mrr_commerciale_lordo_referral") / cc : 0.0;
    const sp = getNum(o, "studi_paganti");
    const pp = getNum(o, "poltrone_paganti");
    o["arpa_paganti"] = sp ? getNum(o, "mrr") / sp : 0.0;
    o["arpp_paganti"] = pp ? getNum(o, "mrr") / pp : 0.0;

    if (this.acc_fatt > EPS) {
      this.fattura(this.acc_fatt, t, "accessori", null, null, this.acc_fatt_n);
    }
    this.acc_fatt = 0.0;
    this.acc_fatt_n = 0;
  }

  private _incassi(t: number): void {
    const o = this.o;
    const incList = this.inc_da.get(t);
    if (incList) {
      this.inc_da.delete(t);
      for (const f of incList) {
        if (f.aperto <= EPS) continue;
        const k = f.aperto * (1 - f.q_ins);
        if (k > EPS) {
          addNum(o, "incassi_n", f.n);
        }
        if (f.sid !== null) {
          const c = this._cella(this.studi[f.sid], t);
          if (c !== null) {
            c.incassi += k;
            c.incassi_n += k > EPS ? 1 : 0;
          }
        }
        f.incassato += k;
        f.scaduto += f.aperto - k;
        addNum(o, "incassi", k);
        addNum(o, "nuovi_scaduti", f.aperto - k);
        f.aperto = 0.0;
        if (f.scaduto > EPS) {
          f.mese_perdita = t + this.mesi_perdita;
          let bucket = this.perdite_da.get(f.mese_perdita);
          if (!bucket) {
            bucket = [];
            this.perdite_da.set(f.mese_perdita, bucket);
          }
          bucket.push(f);
        }
      }
    }
    const perList = this.perdite_da.get(t);
    if (perList) {
      this.perdite_da.delete(t);
      for (const f of perList) {
        if (f.scaduto > EPS) {
          addNum(o, "perdite_crediti", f.scaduto);
          if (f.sid !== null) {
            const c = this._cella(this.studi[f.sid], t);
            if (c !== null) {
              c.perdite += f.scaduto;
            }
          }
          if (this.iva_rec) {
            addNum(o, "iva_recuperabile_perdite", (f.scaduto * this.iva) / (1 + this.iva));
          }
          f.perso += f.scaduto;
          f.scaduto = 0.0;
        }
      }
    }
  }

  private _chiudi_mese(t: number): void {
    const o = this.o;
    o["mese"] = t;
    o["data"] = this.data(t);
    o["in_attesa"] = this.coda.length;
    o["in_coda_oltre_standard"] = this.coda.filter((s) => s.attivabile_da <= t).length;
    o["attivazioni_cumulate_tot"] = this.studi.filter((s) => s.attivazione !== null).length;
    o["uscite_totali"] = MOTIVI.reduce((a, m) => a + getNum(o, `uscite_${m}`), 0);
    o["ricavi_canoni"] =
      getNum(o, "canone_netto") +
      getNum(o, "storni_prova") +
      getNum(o, "nc_referral") +
      getNum(o, "ricavi_residui_cessazione") +
      getNum(o, "canoni_residui") +
      getNum(o, "rimborso_decadenza_referral");
    o["ricavi_accessori"] =
      getNum(o, "ricavi_wa") +
      getNum(o, "ricavi_fea") +
      getNum(o, "ricavi_conserv") +
      getNum(o, "ricavi_migrazione");
    o["ricavi_totali"] = getNum(o, "ricavi_canoni") + getNum(o, "ricavi_accessori");
    o["fatturato_lordo"] = getNum(o, "fatturato_netto") + getNum(o, "iva_fatture");
    o["iva_vendite_netta"] = getNum(o, "iva_fatture") - getNum(o, "iva_note_credito");
    o["incassi_netti"] = getNum(o, "incassi") - getNum(o, "rimborsi");
    o["crediti_non_scaduti"] = this.tutte.reduce((a, f) => a + f.aperto, 0);
    o["crediti_scaduti"] = this.tutte.reduce((a, f) => a + f.scaduto, 0);
    let risc = 0;
    let fde = 0;
    for (const s of this.studi) {
      if (s.stato === "attivo" || s.stato === "cessato") {
        if (s.L > 0) risc += s.L;
        else if (s.L < 0) fde -= s.L;
      }
    }
    o["risconti_passivi"] = risc;
    o["fatture_da_emettere"] = fde;

    let res_u = 0.0;
    let res_e = 0.0;
    for (const s of this.attivi) {
      const fee = !s.pilota ? this.canone(s, t).prima_referral : 0.0;
      let u = s.banca.reduce((a, [, x]) => a + x, 0);
      for (const [m, arr] of s.sched.entries()) {
        if (m > t) {
          for (const [, x] of arr) u += x;
        }
      }
      res_u += u;
      res_e += u * fee;
    }
    o["ref_residui_mesi"] = res_u;
    o["ref_residui_eur"] = res_e;
  }

  private _fine_piano(): void {
    const ult = this.righe[this.righe.length - 1];
    for (const lotto of this.lotti) {
      if (lotto.stato === "maturato") {
        lotto.residue = lotto.unita - lotto.usate - lotto.decadute - lotto.rimborsate;
      }
    }
    this.saldi = {
      studi_serviti: getNum(ult, "studi_serviti"),
      contratti_firmati_in_attesa: getNum(ult, "in_attesa"),
      crediti_non_scaduti: getNum(ult, "crediti_non_scaduti"),
      crediti_scaduti: getNum(ult, "crediti_scaduti"),
      "risconti_passivi (anticipi per servizio futuro)": getNum(ult, "risconti_passivi"),
      fatture_da_emettere: getNum(ult, "fatture_da_emettere"),
      premi_referral_residui_mesi: getNum(ult, "ref_residui_mesi"),
      premi_referral_residui_eur: getNum(ult, "ref_residui_eur"),
    };
    const codaMesi = this.righe.filter((r) => getNum(r, "in_coda_oltre_standard") > 0).length;
    if (codaMesi > 0) {
      this.avvisi.push(`K-14: ${codaMesi} mesi con studi pronti ma in coda per capacità di onboarding`);
    }
  }

  esegui(coorti = true): this {
    this.rng = new PythonRandom(this.seme);
    this.studi = [];
    this.attivi = [];
    this.coda = [];
    this.tutte = [];
    this.lotti = [];
    this.inc_da = new Map();
    this.perdite_da = new Map();
    this.ref_scad = new Map();
    this.o_des = new Map();
    this.noti_id = new Map();
    this.acc = new Map();
    for (const k of ["firme", "ref", "pilota", "prova"]) {
      this.acc.set(k, new Resto());
    }
    for (const x of ["ces", "ren", "churn"]) {
      for (const c of SIZES) {
        this.acc.set(`${x}|${c}`, new Resto());
      }
    }
    this.rip_dim = new Ripartitore<number>([
      [1, this.mix[1]],
      [2, this.mix[2]],
      [3, this.mix[3]],
    ]);
    this.acc_fatt = 0.0;
    this.acc_fatt_n = 0;
    this.nc_lib = 0.0;
    this.coorti = coorti ? new Map() : null;
    if (this.modo === "imbuto") {
      this.lead = new Map();
      this.demo_map = new Map();
      this.coda_demo = new Map();
      for (const c of this.imbuto) {
        this.acc.set(`imb|${c.canale}`, new Resto());
        this.lead.set(c.canale, new Map());
        this.demo_map.set(c.canale, new Map());
        this.coda_demo.set(c.canale, 0.0);
      }
    }

    const righe: RigaM4[] = [];
    for (let t = 1; t <= this.H; t++) {
      this.o = { mese: t, data: "" };
      this._uscite(t);
      this._firme(t);
      this._attivazioni(t);
      if (this.ref_on) {
        this._matura(t);
      }
      this._fattura_canoni(t);
      this._ricavi_e_volumi(t);
      this._incassi(t);
      this._chiudi_mese(t);
      righe.push(this.o);
    }
    this.righe = righe;
    this._fine_piano();
    this.controlli = riconcilia4(this);
    return this;
  }
}

export function riconcilia4(m: Modello4): ControlloEsito[] {
  const R = m.righe;
  const esiti: ControlloEsito[] = [];
  const ok = (nome: string, cond: boolean, dettaglio = "") => {
    esiti.push({ nome, ok: Boolean(cond), dettaglio });
  };
  const tot = (k: string) => R.reduce((a, r) => a + getNum(r, k), 0);
  const ult = R[R.length - 1];

  const entrati = m.studi.length;
  const usciti = m.studi.filter((s) => s.stato === "cessato").length;
  ok(
    "clienti: firmati = serviti + in attesa + usciti",
    entrati === getNum(ult, "studi_serviti") + getNum(ult, "in_attesa") + usciti,
    `${entrati} = ${getNum(ult, "studi_serviti")} + ${getNum(ult, "in_attesa")} + ${usciti}`,
  );
  ok("clienti: uscite per motivo = studi cessati", tot("uscite_totali") === usciti);
  ok(
    "clienti: nessuna attivazione prima della firma o oltre la capacità",
    m.studi.every((s) => s.attivazione === null || s.attivazione >= s.firma),
  );
  ok(
    "clienti: ogni studio acquisito una volta (piloti convertiti non riattivati)",
    tot("attivazioni") + tot("attivazioni_pilota") === getNum(ult, "attivazioni_cumulate_tot") &&
      tot("conversioni_pilota") <= tot("attivazioni_pilota"),
  );

  const gen = m.studi.filter((s) => !s.noto);
  for (const c of SIZES) {
    const q = gen.filter((s) => s.dim === c).length;
    ok(
      `mix: studi da ${c} poltrone entro 1 studio dal target`,
      Math.abs(q - m.mix[c] * gen.length) <= 1 + 1e-9,
      `${q} vs ${(m.mix[c] * gen.length).toFixed(2)}`,
    );
  }

  const lordo = m.tutte.reduce((a, f) => a + f.lordo, 0);
  const nc = m.tutte.reduce((a, f) => a + f.nc_lordo, 0) + m.nc_lib;
  const rimb = m.tutte.reduce((a, f) => a + f.rimborsato, 0) + m.nc_lib;
  ok(
    "crediti: fatture − note di credito − incassi + rimborsi − perdite = crediti aperti",
    Math.abs(
      lordo -
        nc -
        tot("incassi") +
        rimb -
        tot("perdite_crediti") -
        getNum(ult, "crediti_non_scaduti") -
        getNum(ult, "crediti_scaduti"),
    ) < 1e-4,
  );
  ok("cassa: rimborsi registrati = rimborsi sulle fatture", Math.abs(tot("rimborsi") - rimb) < 1e-6);
  ok(
    "ricavi: Σ ricavi = Σ fatturato − Σ note di credito − risconti finali + fatture da emettere",
    Math.abs(
      tot("ricavi_totali") -
        (tot("fatturato_netto") -
          tot("note_credito_netto") -
          getNum(ult, "risconti_passivi") +
          getNum(ult, "fatture_da_emettere")),
    ) < 1e-4,
  );
  ok(
    "IVA: IVA netta = aliquota × (fatturato − note di credito)",
    Math.abs(tot("iva_vendite_netta") - m.iva * (tot("fatturato_netto") - tot("note_credito_netto"))) < 1e-4,
  );
  ok(
    "MRR = canone netto del mese; nessun ricavo prima dell'attivazione",
    R.every((r) => Math.abs(getNum(r, "mrr") - getNum(r, "canone_netto")) < 1e-9),
  );

  if (m.ref_on) {
    const mat = m.lotti.filter((l) => l.stato === "maturato");
    const u = mat.reduce((a, l) => a + l.unita, 0);
    const rimbU = m.lotti.reduce((a, l) => a + l.rimborsate, 0);
    ok(
      "referral: maturati = utilizzati + decaduti + rimborsati + residui (mesi-canone)",
      Math.abs(u - tot("ref_utilizzati_mesi") - tot("ref_decaduti_mesi") - rimbU - getNum(ult, "ref_residui_mesi")) <
        1e-6,
    );
    ok(
      "referral: ogni premio ha un presentatore attivo e attivato prima della firma del presentato",
      mat.every((l) => m.studi[l.presentatore!].attivazione! < l.firma),
    );
    ok("referral: premi ≤ presentati diventati clienti", mat.length <= tot("ref_firmati"));
    ok(
      "referral: presentati contati una sola volta e in un solo canale",
      new Set(m.lotti.map((l) => l.presentato)).size === m.lotti.length &&
        m.lotti.length === m.studi.filter((s) => s.canale === "referral").length,
    );
    if (m.ref_tetto !== null) {
      const per = new Map<number, number[]>();
      for (const l of mat) {
        const arr = per.get(l.presentatore!) ?? [];
        arr.push(l.maturazione!);
        per.set(l.presentatore!, arr);
      }
      let okTetto = true;
      for (const v of per.values()) {
        for (const x of v) {
          const cnt = v.filter((y) => x - 12 < y && y <= x).length;
          if (cnt > m.ref_tetto) okTetto = false;
        }
      }
      ok("referral: tetto rispettato su ogni finestra di 12 mesi", okTetto);
    }
  }

  if (m.coorti !== null) {
    const cells = Array.from(m.coorti.values());
    const rc = cells.reduce((a, c) => a + c.canone_netto + c.rettifiche - c.premio_nc, 0);
    ok("coorti: Σ ricavi di canone delle coorti = Σ ricavi di canone (convenzione B)", Math.abs(rc - tot("ricavi_canoni")) < 1e-4);
    const sc = cells.reduce((a, c) => a + c.premio_sconto, 0);
    ok("coorti: Σ sconti referral delle coorti = Σ sconto_referral", Math.abs(sc - tot("sconto_referral")) < 1e-4);
    const inc_st = m.tutte.filter((f) => f.sid !== null).reduce((a, f) => a + f.incassato, 0);
    const inc_c = cells.reduce((a, c) => a + c.incassi, 0);
    ok("coorti: Σ incassi delle coorti = incassi delle fatture di canone", Math.abs(inc_c - inc_st) < 1e-4);
    const per_st = m.tutte.filter((f) => f.sid !== null).reduce((a, f) => a + f.perso, 0);
    const per_c = cells.reduce((a, c) => a + c.perdite, 0);
    ok("coorti: Σ perdite delle coorti = perdite sulle fatture di canone", Math.abs(per_c - per_st) < 1e-4);
    const rl = cells.reduce((a, c) => a + c.fatturato - c.note_credito - c.canone_netto - c.rettifiche, 0);
    const sumL = m.studi.reduce((a, s) => a + s.L, 0);
    ok(
      "coorti: Σ (fatturato − note − ricavi) delle coorti = Σ saldi L degli studi (risconti per studio)",
      Math.abs(rl - sumL) < 1e-4,
    );
    const studiPerMese = new Map<number, number>();
    for (const c of cells) {
      const mIdx = c.att + c.eta - 1;
      studiPerMese.set(mIdx, (studiPerMese.get(mIdx) ?? 0) + c.studi);
    }
    ok(
      "coorti: studi attivi delle coorti = studi serviti",
      R.every((r) => (studiPerMese.get(r.mese) ?? 0) === getNum(r, "studi_serviti")),
    );
  }

  for (const e of esiti) {
    if (!e.ok) {
      throw new Error(`riconciliazione fallita [${m.nome}]: ${e.nome} ${e.dettaglio}`);
    }
  }
  return esiti;
}
