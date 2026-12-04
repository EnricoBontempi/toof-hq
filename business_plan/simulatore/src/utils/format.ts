import type { EvidenzaStato, RiservaCriterio } from "../engine/types";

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
  return `${sign}${formatNumberIT(Math.abs(val), 2)} €`;
}

export function fmtPct(val: number | null | undefined, decimals = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `${formatNumberIT(val * 100, decimals)}%`;
}

export function fmtNum(val: number | null | undefined, decimals = 0): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  const sign = val < 0 ? "−" : "";
  return `${sign}${formatNumberIT(Math.abs(val), decimals)}`;
}

const MESI_IT = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

export function fmtMeseLabel(m: number | null | undefined, startYm = "2027-01"): string {
  if (m === null || m === undefined) return "non raggiunto";
  const [yStr, moStr] = startYm.split("-");
  const y0 = parseInt(yStr, 10) || 2027;
  const m0 = (parseInt(moStr, 10) || 1) - 1;
  const total = y0 * 12 + m0 + (m - 1);
  const yr = Math.floor(total / 12);
  const mo = total % 12;
  return `Mese ${m} (${MESI_IT[mo]} ${yr})`;
}

export function fmtMeseShort(m: number | null | undefined, startYm = "2027-01"): string {
  if (m === null || m === undefined) return "non raggiunto";
  const [yStr, moStr] = startYm.split("-");
  const y0 = parseInt(yStr, 10) || 2027;
  const m0 = (parseInt(moStr, 10) || 1) - 1;
  const total = y0 * 12 + m0 + (m - 1);
  const yr = Math.floor(total / 12);
  const mo = total % 12;
  return `m${m} · ${MESI_IT[mo]} ${String(yr).slice(2)}`;
}

export function fmtRiservaCriterio(spec: RiservaCriterio): string {
  if (spec.criterio === "importo") {
    return `Importo fisso (${fmtEur(spec.eur)})`;
  }
  if (spec.criterio === "margine_pct") {
    return `${fmtPct(spec.pct, 0)} del deficit massimo`;
  }
  return `${spec.mesi} mesi di uscite medie`;
}

export const EVIDENZA_BADGE: Record<EvidenzaStato, { label: string; desc: string; cls: string }> = {
  verificato: {
    label: "Dato verificato",
    desc: "Valore verificato su listino ufficiale o norma di legge.",
    cls: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
  stima: {
    label: "Stima",
    desc: "Stima tecnica o range di mercato delle ricerche interne, modificabile.",
    cls: "bg-teal-50 text-teal-900 border-teal-200",
  },
  scelta: {
    label: "Scelta utente",
    desc: "Ipotesi operativa o decisione dei founder: non è una previsione validata.",
    cls: "bg-slate-100 text-slate-800 border-slate-300",
  },
  da_verificare: {
    label: "Da verificare",
    desc: "Interpretazione normativa o misura prudenziale da confermare con un professionista.",
    cls: "bg-amber-50 text-amber-900 border-amber-300",
  },
};
