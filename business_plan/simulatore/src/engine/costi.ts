import type { CostoRow } from "./types";

export class Costi {
  public readonly rows: CostoRow[];

  constructor(rows: CostoRow[]) {
    // Deep copy so callers can override individual rows in tests without mutating shared data
    this.rows = rows.map((r) => ({ ...r }));
  }

  _r(id: string, filters: Partial<Record<keyof CostoRow, string>> = {}): CostoRow[] {
    const entries = Object.entries(filters) as Array<[keyof CostoRow, string]>;
    const out = this.rows.filter(
      (r) => r.id === id && entries.every(([k, v]) => r[k] === v),
    );
    if (out.length === 0) {
      throw new Error(`Costi: riga non trovata (${id}, ${JSON.stringify(filters)})`);
    }
    return out;
  }

  val(id: string, filters: Partial<Record<keyof CostoRow, string>> = {}): number {
    return parseFloat(this._r(id, filters)[0].base);
  }

  curva(id: string): Array<[number, number]> {
    return this._r(id)
      .map((r): [number, number] => [parseInt(r.punto, 10), parseFloat(r.base)])
      .sort((a, b) => a[0] - b[0]);
  }

  volumi(c: number): {
    visite: number;
    visite_registrate: number;
    audio_min: number;
    turni_ai: number;
  } {
    const out: Record<string, number> = {};
    for (const r of this._r("TEC_AI_VOL", { opzione: `${c} poltrone` })) {
      const idx = r.voce.indexOf(": ");
      const key = idx >= 0 ? r.voce.slice(idx + 2) : r.voce;
      out[key] = parseFloat(r.base);
    }
    return {
      visite: out["visite/mese"],
      visite_registrate: out["visite registrate/mese"],
      audio_min: out["audio/mese"],
      turni_ai: out["turni agente/mese"],
    };
  }

  wa_msg_visita(): number {
    const b = this._r("SRV_WA_VOLUMI")[0].base; // "1,2 / 0,15 / 0,8"
    return b
      .split("/")
      .reduce((acc, x) => acc + parseFloat(x.trim().replace(",", ".")), 0);
  }
}

export function interp_totali(pts: Array<[number, number]>, n: number): number {
  if (n <= pts[0][0]) {
    return pts[0][1];
  }
  const tot: Array<[number, number]> = pts.map(([p, c]) => [p, p * c]);
  for (let i = 0; i < tot.length - 1; i++) {
    const [a, ya] = tot[i];
    const [b, yb] = tot[i + 1];
    if (n <= b) {
      return (ya + ((yb - ya) * (n - a)) / (b - a)) / n;
    }
  }
  const [a, ya] = tot[tot.length - 2];
  const [b, yb] = tot[tot.length - 1];
  return (yb + ((yb - ya) * (n - b)) / (b - a)) / n;
}

export function interp_lin(pts: Array<[number, number]>, n: number, estrapola = true): number {
  const sorted = [...pts].sort((a, b) => a[0] - b[0]);
  if (n <= sorted[0][0]) {
    return sorted[0][1];
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const [a, ya] = sorted[i];
    const [b, yb] = sorted[i + 1];
    if (n <= b) {
      return ya + ((yb - ya) * (n - a)) / (b - a);
    }
  }
  if (!estrapola) {
    return sorted[sorted.length - 1][1];
  }
  const [a, ya] = sorted[sorted.length - 2];
  const [b, yb] = sorted[sorted.length - 1];
  return yb + ((yb - ya) * (n - b)) / (b - a);
}
