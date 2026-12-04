export type Natura = "V" | "S" | "P" | "D" | "R" | "DV" | "0S" | "DS" | "ILL" | "PROP" | "CAL5" | "TEST" | "?";

export interface InputLeaf<T = unknown> {
  v?: T;
  n: Natura | string;
  nota?: string;
}

export type InputMap = Record<string, InputLeaf>;

export interface CostoRow {
  id: string;
  tabella: string;
  voce: string;
  opzione: string;
  punto: string;
  unita: string;
  min: string;
  base: string;
  max: string;
  natura: string;
  fonte: string;
  url: string;
  data_fonte: string;
  valuta: string;
  iva: string;
  ricorrenza: string;
  decorrenza: string;
  driver: string;
  collegati: string;
  regola_note: string;
}

export interface ContrattoSpec {
  id: string;
  durata: number;
  fatturazione: number;
  scadenza: "anticipata" | "posticipata";
  maggiorazione: number | "DS";
  quota: number;
}

export interface RampaSpec {
  inizio: number;
  iniziale: number;
  crescita: number;
  tetto: number;
}

export interface TrancheSpec {
  mese: number;
  eur: number;
}

export interface CoperturaFase {
  dal_mese?: number;
  dal_studi?: number;
  quote: Record<string, number>;
}

export type RiservaSpec =
  | { criterio: "mesi_uscite"; mesi: number }
  | { criterio: "importo"; eur: number }
  | { criterio: "margine_pct"; pct: number };

export interface BusinessPlanData {
  meta: {
    fonti: string[];
    generato_da: string;
  };
  costi: CostoRow[];
  input4: {
    dizionario: InputMap;
    illustrativo: InputMap;
    scenari: Record<string, InputMap>;
  };
  input5: {
    dizionario: InputMap;
    proposta: InputMap;
    scenari: Record<string, Record<string, unknown>>;
    configurazioni: Record<string, Record<string, unknown>>;
    capitale_disponibile: { importi: number[] };
    sensibilita: Array<{
      gruppo: string;
      nome: string;
      cfg?: string;
      p4?: Record<string, unknown>;
      p5?: Record<string, unknown>;
    }>;
  };
}

export type ClasseCosto = "cogs" | "attivazione" | "vendita" | "rnd" | "gea" | "compliance";
export type Attivita = "sviluppo" | "sre" | "mlops" | "onboarding" | "assistenza" | "vendita";

export const CLASSI: readonly ClasseCosto[] = ["cogs", "attivazione", "vendita", "rnd", "gea", "compliance"];

export const NOMI_CLASSI: Record<ClasseCosto, string> = {
  cogs: "Costo del servizio (COGS)",
  attivazione: "Attivazione (onboarding)",
  vendita: "Vendita e marketing",
  rnd: "Sviluppo (R&D)",
  gea: "Generali e amministrative",
  compliance: "Legale e compliance",
};

export const ATTIVITA: readonly Attivita[] = ["sviluppo", "sre", "mlops", "onboarding", "assistenza", "vendita"];

export const CLASSE_ATT: Record<Attivita, ClasseCosto> = {
  sviluppo: "rnd",
  sre: "cogs",
  mlops: "cogs",
  onboarding: "attivazione",
  assistenza: "cogs",
  vendita: "vendita",
};

export const COP_ATT: Record<Attivita, string> = {
  sviluppo: "COP_SVILUPPO",
  sre: "COP_SRE",
  mlops: "COP_MLOPS",
  onboarding: "COP_ONBOARDING",
  assistenza: "COP_ASSISTENZA",
  vendita: "COP_VENDITA",
};

export const T_ATT: Record<Attivita, string> = {
  sviluppo: "T7",
  sre: "T2",
  mlops: "T3",
  onboarding: "T5",
  assistenza: "T6",
  vendita: "T9",
};

export const RUOLI: Record<string, ClasseCosto> = {
  "full-stack senior": "rnd",
  "DevOps/SRE senior": "cogs",
  "data ops / onboarding": "attivazione",
  "assistenza clienti": "cogs",
  "commerciale SDR": "vendita",
};

export const RUOLO_ATT: Record<string, Attivita> = {
  "full-stack senior": "sviluppo",
  "DevOps/SRE senior": "sre",
  "data ops / onboarding": "onboarding",
  "assistenza clienti": "assistenza",
  "commerciale SDR": "vendita",
};

export class NonSupportatoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NonSupportato";
  }
}

export class InputErratoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputErrato";
  }
}

export class NonRealizzabileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NonRealizzabile";
  }
}

export interface CoorteMetricheRow {
  coorte: string;
  popolazione: string;
  studi_firmati: number;
  studi_iniziali: number;
  di_cui_recesso_prova: number;
  di_cui_referral: number;
  di_cui_piloti_convertiti: number;
  mesi_osservati: number;
  acquisizione_tot: number;
  attivazione_tot: number;
  cac_acquisizione: number | null;
  cac_attivazione: number | null;
  cac_totale_B: number | null;
  premi_usati_tot: number;
  cac_totale_A: number | null;
  premi_futuri_tot: number;
  premi_futuri_per_studio: number | null;
  avviso_premi_futuri: string;
  ltv_tipo: string;
  ltv_marginale: number | null;
  ltv_B: number | null;
  ltv_A: number | null;
  ltv_cac_B: number | null;
  ltv_cac_A: number | null;
  payback_economico_mesi: number | null;
  payback_cassa_mesi: number | null;
  payback_cassa_accantonamento_mesi: number | null;
  accantonamento_fine: number;
  presentatori_premi_tot: number;
  contributo_B_tot: number;
  contributo_A_tot: number;
  contributo_cassa_tot: number;
}

export interface RoundHorizonResult {
  orizzonte_mesi: number;
  data_fine_orizzonte: string;
  modo: "fabbisogno" | "capitale_disponibile";
  mese_minimo_orizzonte: number;
  minimo_cassa_orizzonte: number;
  deficit_orizzonte: number;
  riserva_orizzonte: number;
  criterio_riserva: RiservaSpec;
  uscite_medie_orizzonte: number | null;
  capitale_necessario_orizzonte: number;
  copre_pareggio_cassa: boolean;
  copre_pareggio_ebitda: boolean;
  copre_minimo_intero_piano: boolean;
  etichetta_capitale: string;
  // Confronto con l'intero piano
  capitale_intero_piano: number;
  deficit_intero_piano: number;
  riserva_intero_piano: number;
  mese_minimo_intero_piano: number;
  delta_vs_intero_piano: number;
  // Capitale disponibile / runway
  capitale_disponibile_totale: number;
  tranche_entro_orizzonte: number;
  mesi_finanziati: number;
  mese_esaurimento: number | null;
  primo_mese_sotto_riserva: number | null;
  capitale_aggiuntivo_per_orizzonte: number;
  stato_copertura: "coperto_con_riserva" | "coperto_sotto_riserva" | "esaurito_prima_orizzonte" | "modalita_fabbisogno";
  // Risultati al mese valutato (min(orizzonte, mesi_finanziati) se capitale disponibile)
  mese_valutazione: number;
  studi_serviti: number;
  clienti_commerciali: number;
  studi_paganti: number;
  mrr: number;
  arr: number;
  cassa_a_scadenza: number;
  // Uso dei fondi entro l'orizzonte del round
  uso_fondi_orizzonte: Record<string, number>;
  // Traguardi classificati
  traguardi: Array<{
    nome: string;
    mese: number | null;
    data: string | null;
    capitale_assorbito: number | null;
    stato: "raggiunto_nel_round" | "oltre_orizzonte" | "non_finanziato" | "non_raggiunto";
  }>;
}
