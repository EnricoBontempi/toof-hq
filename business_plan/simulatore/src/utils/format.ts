function formatNumberIT(abs: number, decimals = 0): string {
  const fixed = abs.toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decPart !== undefined ? `${grouped},${decPart}` : grouped;
}

export function fmtEur(val: number | null | undefined, compact = false): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  const sign = val < 0 ? "−" : "";
  const abs = Math.abs(val);
  if (compact) {
    if (abs >= 1_000_000) {
      return `${sign}${formatNumberIT(abs / 1_000_000, 2)} M€`;
    }
    if (abs >= 10_000) {
      return `${sign}${formatNumberIT(abs / 1_000, 0)} k€`;
    }
    if (abs >= 1_000) {
      return `${sign}${formatNumberIT(abs / 1_000, 1)} k€`;
    }
  }
  return `${sign}${formatNumberIT(Math.round(abs), 0)} €`;
}

export function fmtEurExact(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  const sign = val < 0 ? "−" : "";
  const abs = Math.abs(val);
  return `${sign}${formatNumberIT(abs, 2)} €`;
}

export function fmtPct(val: number | null | undefined, decimals = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "non definito";
  return `${formatNumberIT(val * 100, decimals)}%`;
}

export function fmtNum(val: number | null | undefined, decimals = 0): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  const sign = val < 0 ? "−" : "";
  return `${sign}${formatNumberIT(Math.abs(val), decimals)}`;
}

export function fmtMeseLabel(m: number | null | undefined, calInizio = "2027-01"): string {
  if (m === null || m === undefined) return "non raggiunto";
  const [yStr, moStr] = calInizio.split("-");
  const y0 = parseInt(yStr, 10) || 2027;
  const m0 = (parseInt(moStr, 10) || 1) - 1;
  const total = y0 * 12 + m0 + (m - 1);
  const yr = Math.floor(total / 12);
  const mo = total % 12;
  const mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  return `m${m} (${mesi[mo]} ${yr})`;
}

export function fmtRiservaCriterio(spec: { criterio: string; mesi?: number; eur?: number; pct?: number }): string {
  if (spec.criterio === "importo") {
    return `Importo fisso (${fmtEur(spec.eur ?? 0)})`;
  }
  if (spec.criterio === "margine_pct") {
    return `Margine % sul deficit (${fmtPct(spec.pct ?? 0, 0)} del deficit)`;
  }
  return `${spec.mesi ?? 6} mesi di uscite lorde medie (12 mesi fino al minimo)`;
}

export const NATURA_INFO: Record<string, { label: string; desc: string; tone: string }> = {
  V: {
    label: "V",
    desc: "Dato verificato su fonte primaria (norma, listino ufficiale)",
    tone: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
  S: {
    label: "S",
    desc: "Stima delle ricerche interne (formula o range di mercato)",
    tone: "bg-teal-50 text-teal-900 border-teal-200",
  },
  R: {
    label: "R",
    desc: "Base fissata nella roadmap del business plan",
    tone: "bg-cyan-50 text-cyan-900 border-cyan-200",
  },
  P: {
    label: "P",
    desc: "Ipotesi proposta nel dizionario delle variabili (non validata)",
    tone: "bg-slate-100 text-slate-800 border-slate-300",
  },
  PROP: {
    label: "PROP",
    desc: "Proposta del modello finanziario per voce senza dato (modificabile)",
    tone: "bg-amber-50 text-amber-900 border-amber-300",
  },
  ILL: {
    label: "ILL",
    desc: "Valore illustrativo per simulazione — non è una previsione di vendita",
    tone: "bg-orange-50 text-orange-900 border-orange-300",
  },
  D: {
    label: "D",
    desc: "Decisione aperta: alternativa selezionabile",
    tone: "bg-indigo-50 text-indigo-900 border-indigo-200",
  },
  DV: {
    label: "DV",
    desc: "Interpretazione o applicabilità da validare con professionista",
    tone: "bg-purple-50 text-purple-900 border-purple-200",
  },
  "0S": {
    label: "0S",
    desc: "Zero esplicitamente scelto (distinto da dato mancante)",
    tone: "bg-stone-100 text-stone-800 border-stone-300",
  },
  DS: {
    label: "DS",
    desc: "Dato mancante (da stimare): mai trasformato silenziosamente in zero",
    tone: "bg-rose-50 text-rose-900 border-rose-300",
  },
};
