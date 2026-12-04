import React, { useMemo, useState } from "react";
import {
  type CategoriaSpesa,
  NOMI_CATEGORIE_SPESA,
  type SimMonthlyPoint,
  type SimSensitivityItem,
} from "../engine/types";
import { fmtEur, fmtNum, fmtPct } from "../utils/format";

// ============================================================================ 1. Grafico Saldo di Cassa
interface CashBalanceChartProps {
  mensile: SimMonthlyPoint[];
  riserva: number;
  meseLancio: number;
  meseEsaurimento: number | null;
  capitaleApplicato: number;
  compareMensile?: SimMonthlyPoint[] | null;
  compareLabel?: string;
  primaryLabel?: string;
}

export const CashBalanceChart: React.FC<CashBalanceChartProps> = ({
  mensile,
  riserva,
  meseLancio,
  meseEsaurimento,
  capitaleApplicato,
  compareMensile = null,
  compareLabel = "Scenario B",
  primaryLabel = "Saldo di cassa",
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 285;
  const pad = { top: 20, right: 24, bottom: 34, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { minY, maxY, ticks } = useMemo(() => {
    const vals: number[] = [0, riserva];
    for (const p of mensile) {
      vals.push(p.cassaConCapitale, p.cassaSenzaCapitale);
    }
    if (compareMensile) {
      for (const p of compareMensile) vals.push(p.cassaConCapitale);
    }
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = Math.max(rawMax - rawMin, 25_000);
    const lo = rawMin - span * 0.08;
    const hi = rawMax + span * 0.1;
    const nTicks = 5;
    const step = (hi - lo) / (nTicks - 1);
    return {
      minY: lo,
      maxY: hi,
      ticks: Array.from({ length: nTicks }, (_, i) => lo + step * i),
    };
  }, [mensile, riserva, compareMensile]);

  const xPos = (i: number) => pad.left + (i / Math.max(1, mensile.length - 1)) * plotW;
  const yPos = (v: number) => pad.top + ((maxY - v) / Math.max(1, maxY - minY)) * plotH;

  const pathOf = (arr: SimMonthlyPoint[], fn: (p: SimMonthlyPoint) => number) =>
    arr.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(fn(p)).toFixed(1)}`).join(" ");

  const yZero = yPos(0);
  const yRiserva = yPos(riserva);
  const xLancio = xPos(Math.max(0, Math.min(mensile.length - 1, meseLancio - 1)));
  const xEsaur =
    meseEsaurimento !== null ? xPos(Math.max(0, Math.min(mensile.length - 1, meseEsaurimento - 1))) : null;

  const hoverPt = hoverIdx !== null ? mensile[hoverIdx] : null;
  const hoverCmp = hoverIdx !== null && compareMensile ? compareMensile[hoverIdx] : null;

  const xStepLabel = mensile.length <= 18 ? 3 : mensile.length <= 36 ? 6 : 12;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#09544d] inline-block" /> {primaryLabel} (con {fmtEur(capitaleApplicato, true)})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t border-dashed border-[#63757a] inline-block" /> Cassa senza raccolta
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#14c9a8] inline-block" /> Riserva ({fmtEur(riserva, true)})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#d97706] inline-block" /> Lancio (m{meseLancio})
        </span>
        {compareMensile && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-indigo-600 inline-block" /> {compareLabel}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafico del saldo di cassa mensile sull'orizzonte selezionato"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W;
          const idx = Math.round(((relX - pad.left) / plotW) * (mensile.length - 1));
          setHoverIdx(Math.max(0, Math.min(mensile.length - 1, idx)));
        }}
      >
        {ticks.map((tk, i) => (
          <g key={i}>
            <line x1={pad.left} x2={W - pad.right} y1={yPos(tk)} y2={yPos(tk)} stroke="#e7e4dc" strokeWidth={1} />
            <text x={pad.left - 8} y={yPos(tk) + 4} textAnchor="end" className="fill-[#63757a] text-[10px] tabular-nums">
              {fmtEur(tk, true)}
            </text>
          </g>
        ))}

        {xEsaur !== null && (
          <g>
            <rect
              x={xEsaur}
              y={pad.top}
              width={Math.max(0, W - pad.right - xEsaur)}
              height={plotH}
              fill="#be123c"
              fillOpacity={0.08}
            />
            <text
              x={Math.min(xEsaur + 6, W - pad.right - 110)}
              y={pad.top + 14}
              className="fill-rose-800 text-[10px] font-semibold"
            >
              Esaurito dal mese {meseEsaurimento}
            </text>
          </g>
        )}

        {/* Linea zero */}
        <line x1={pad.left} x2={W - pad.right} y1={yZero} y2={yZero} stroke="#be123c" strokeWidth={1.25} strokeDasharray="4 3" />
        <text x={W - pad.right - 2} y={yZero - 4} textAnchor="end" className="fill-rose-700 text-[10px] font-semibold">
          0 €
        </text>

        {/* Linea riserva */}
        {riserva > 0 && (
          <line
            x1={pad.left}
            x2={W - pad.right}
            y1={yRiserva}
            y2={yRiserva}
            stroke="#14c9a8"
            strokeWidth={1.4}
            strokeDasharray="6 3"
          />
        )}

        {/* Marcatore lancio */}
        <line
          x1={xLancio}
          x2={xLancio}
          y1={pad.top}
          y2={H - pad.bottom}
          stroke="#d97706"
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
        <text x={xLancio + 4} y={H - pad.bottom - 6} className="fill-amber-700 text-[10px] font-semibold">
          Lancio m{meseLancio}
        </text>

        {/* Curve */}
        <path
          d={pathOf(mensile, (p) => p.cassaSenzaCapitale)}
          fill="none"
          stroke="#63757a"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        <path d={pathOf(mensile, (p) => p.cassaConCapitale)} fill="none" stroke="#09544d" strokeWidth={2.6} />
        {compareMensile && (
          <path d={pathOf(compareMensile, (p) => p.cassaConCapitale)} fill="none" stroke="#4f46e5" strokeWidth={2.2} />
        )}

        {/* Asse X */}
        {mensile.map((p, i) =>
          p.mese === 1 || p.mese === mensile.length || p.mese % xStepLabel === 0 ? (
            <text
              key={p.mese}
              x={xPos(i)}
              y={H - 10}
              textAnchor="middle"
              className="fill-[#63757a] text-[10px] tabular-nums"
            >
              m{p.mese}
            </text>
          ) : null,
        )}

        {/* Hover */}
        {hoverIdx !== null && hoverPt && (
          <g>
            <line
              x1={xPos(hoverIdx)}
              x2={xPos(hoverIdx)}
              y1={pad.top}
              y2={H - pad.bottom}
              stroke="#041a20"
              strokeWidth={1}
              strokeOpacity={0.35}
            />
            <circle cx={xPos(hoverIdx)} cy={yPos(hoverPt.cassaConCapitale)} r={4.5} fill="#09544d" stroke="#fff" strokeWidth={1.5} />
            <circle cx={xPos(hoverIdx)} cy={yPos(hoverPt.cassaSenzaCapitale)} r={3.5} fill="#63757a" stroke="#fff" strokeWidth={1.2} />
            {hoverCmp && (
              <circle cx={xPos(hoverIdx)} cy={yPos(hoverCmp.cassaConCapitale)} r={4} fill="#4f46e5" stroke="#fff" strokeWidth={1.2} />
            )}
          </g>
        )}
      </svg>

      {hoverIdx !== null && hoverPt && (
        <div
          className="pointer-events-none absolute top-8 z-20 rounded-lg border border-[#dedbd2] bg-white/95 px-3 py-2 text-xs shadow-md tabular-nums"
          style={{
            left: hoverIdx > mensile.length * 0.62 ? "auto" : `${Math.min(68, (hoverIdx / Math.max(1, mensile.length)) * 100 + 8)}%`,
            right: hoverIdx > mensile.length * 0.62 ? "16px" : "auto",
          }}
        >
          <div className="font-bold text-[#041a20] mb-1">
            Mese {hoverPt.mese} ({hoverPt.data}){" "}
            {!hoverPt.finanziato && <span className="text-rose-700">· Non finanziato</span>}
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">{primaryLabel}:</span>
            <span className="font-bold text-[#09544d]">{fmtEur(hoverPt.cassaConCapitale)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">Senza raccolta:</span>
            <span>{fmtEur(hoverPt.cassaSenzaCapitale)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#eceae3] mt-1 pt-1">
            <span className="text-[#4a5f64]">Incassi / Uscite mese:</span>
            <span>
              {fmtEur(hoverPt.incassiNetti, true)} / {fmtEur(hoverPt.usciteLordeTotali, true)}
            </span>
          </div>
          {hoverCmp && (
            <div className="flex justify-between gap-4 border-t border-[#eceae3] mt-1 pt-1">
              <span className="text-indigo-700">{compareLabel}:</span>
              <span className="font-semibold text-indigo-700">{fmtEur(hoverCmp.cassaConCapitale)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================ 2. Grafico Incassi vs Uscite mensili
export const InflowsOutflowsChart: React.FC<{ mensile: SimMonthlyPoint[] }> = ({ mensile }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 240;
  const pad = { top: 18, right: 20, bottom: 32, left: 70 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxY = useMemo(() => {
    let m = 5000;
    for (const p of mensile) {
      m = Math.max(m, p.incassiNetti, p.usciteLordeTotali);
    }
    return m * 1.12;
  }, [mensile]);

  const slotW = plotW / Math.max(1, mensile.length);
  const barW = Math.max(2, Math.min(12, slotW * 0.36));
  const yPos = (v: number) => pad.top + ((maxY - v) / Math.max(1, maxY)) * plotH;
  const baseY = pad.top + plotH;
  const ticks = [0, maxY * 0.33, maxY * 0.66, maxY];
  const xStepLabel = mensile.length <= 18 ? 3 : mensile.length <= 36 ? 6 : 12;
  const hoverPt = hoverIdx !== null ? mensile[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 rounded-xs bg-[#14c9a8] inline-block" /> Incassi netti (IVA incl.)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 rounded-xs bg-[#0b3038] inline-block" /> Uscite lorde totali
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Confronto mensile tra incassi e spese"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W;
          const idx = Math.floor((relX - pad.left) / slotW);
          setHoverIdx(Math.max(0, Math.min(mensile.length - 1, idx)));
        }}
      >
        {ticks.map((tk, i) => (
          <g key={i}>
            <line x1={pad.left} x2={W - pad.right} y1={yPos(tk)} y2={yPos(tk)} stroke="#e7e4dc" strokeWidth={1} />
            <text x={pad.left - 8} y={yPos(tk) + 4} textAnchor="end" className="fill-[#63757a] text-[10px] tabular-nums">
              {fmtEur(tk, true)}
            </text>
          </g>
        ))}

        {mensile.map((p, i) => {
          const cx = pad.left + (i + 0.5) * slotW;
          const hInc = Math.max(0, baseY - yPos(p.incassiNetti));
          const hUsc = Math.max(0, baseY - yPos(p.usciteLordeTotali));
          return (
            <g key={p.mese} opacity={hoverIdx === null || hoverIdx === i ? 1 : 0.45}>
              <rect x={cx - barW - 0.5} y={baseY - hInc} width={barW} height={hInc} fill="#14c9a8" rx={1.5} />
              <rect x={cx + 0.5} y={baseY - hUsc} width={barW} height={hUsc} fill="#0b3038" rx={1.5} />
              {(p.mese === 1 || p.mese === mensile.length || p.mese % xStepLabel === 0) && (
                <text x={cx} y={H - 10} textAnchor="middle" className="fill-[#63757a] text-[10px] tabular-nums">
                  m{p.mese}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoverPt && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f4f3ef] px-3 py-1.5 text-xs tabular-nums">
          <span className="font-bold text-[#041a20]">
            Mese {hoverPt.mese} ({hoverPt.data})
          </span>
          <span className="text-emerald-800">Incassi: {fmtEur(hoverPt.incassiNetti)}</span>
          <span className="text-[#041a20]">Uscite: {fmtEur(hoverPt.usciteLordeTotali)}</span>
          <span className={hoverPt.flussoOperativo >= 0 ? "font-bold text-emerald-700" : "font-bold text-rose-700"}>
            Flusso operativo: {hoverPt.flussoOperativo >= 0 ? "+" : ""}
            {fmtEur(hoverPt.flussoOperativo)}
          </span>
        </div>
      )}
    </div>
  );
};

// ============================================================================ 3. Ricavi Maturati vs Incassi + Clienti
export const RevenueClientsChart: React.FC<{ mensile: SimMonthlyPoint[] }> = ({ mensile }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 250;
  const pad = { top: 20, right: 64, bottom: 32, left: 70 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxEur = useMemo(() => {
    let m = 5000;
    for (const p of mensile) m = Math.max(m, p.ricaviTotali, p.incassiNetti, p.mrr);
    return m * 1.12;
  }, [mensile]);

  const maxStudi = useMemo(() => {
    let m = 10;
    for (const p of mensile) m = Math.max(m, p.studiServiti);
    return m * 1.15;
  }, [mensile]);

  const xPos = (i: number) => pad.left + (i / Math.max(1, mensile.length - 1)) * plotW;
  const yEur = (v: number) => pad.top + ((maxEur - v) / Math.max(1, maxEur)) * plotH;
  const ySt = (v: number) => pad.top + ((maxStudi - v) / Math.max(1, maxStudi)) * plotH;
  const pathEur = (fn: (p: SimMonthlyPoint) => number) =>
    mensile.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yEur(fn(p)).toFixed(1)}`).join(" ");
  const pathSt = (fn: (p: SimMonthlyPoint) => number) =>
    mensile.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${ySt(fn(p)).toFixed(1)}`).join(" ");

  const xStepLabel = mensile.length <= 18 ? 3 : mensile.length <= 36 ? 6 : 12;
  const hoverPt = hoverIdx !== null ? mensile[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#09544d] inline-block" /> Ricavi maturati/mese
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#14c9a8] inline-block" /> Incassi netti/mese
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#d97706] inline-block" /> Clienti commerciali (asse dx)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Andamento ricavi maturati, incassi e clienti commerciali"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W;
          const idx = Math.round(((relX - pad.left) / plotW) * (mensile.length - 1));
          setHoverIdx(Math.max(0, Math.min(mensile.length - 1, idx)));
        }}
      >
        {[0, 0.33, 0.66, 1].map((f, i) => {
          const vE = maxEur * f;
          const vS = maxStudi * f;
          const y = yEur(vE);
          return (
            <g key={i}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#e7e4dc" strokeWidth={1} />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-[#63757a] text-[10px] tabular-nums">
                {fmtEur(vE, true)}
              </text>
              <text x={W - pad.right + 8} y={y + 4} textAnchor="start" className="fill-amber-700 text-[10px] tabular-nums">
                {fmtNum(vS, 0)}
              </text>
            </g>
          );
        })}

        <path d={pathEur((p) => p.incassiNetti)} fill="none" stroke="#14c9a8" strokeWidth={1.8} strokeDasharray="4 2" />
        <path d={pathEur((p) => p.ricaviTotali)} fill="none" stroke="#09544d" strokeWidth={2.4} />
        <path d={pathSt((p) => p.clientiCommerciali)} fill="none" stroke="#d97706" strokeWidth={2.2} />

        {mensile.map((p, i) =>
          p.mese === 1 || p.mese === mensile.length || p.mese % xStepLabel === 0 ? (
            <text key={p.mese} x={xPos(i)} y={H - 10} textAnchor="middle" className="fill-[#63757a] text-[10px] tabular-nums">
              m{p.mese}
            </text>
          ) : null,
        )}

        {hoverIdx !== null && hoverPt && (
          <g>
            <line x1={xPos(hoverIdx)} x2={xPos(hoverIdx)} y1={pad.top} y2={H - pad.bottom} stroke="#041a20" strokeOpacity={0.3} />
            <circle cx={xPos(hoverIdx)} cy={yEur(hoverPt.ricaviTotali)} r={4} fill="#09544d" stroke="#fff" />
            <circle cx={xPos(hoverIdx)} cy={ySt(hoverPt.clientiCommerciali)} r={4} fill="#d97706" stroke="#fff" />
          </g>
        )}
      </svg>

      {hoverPt && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f4f3ef] px-3 py-1.5 text-xs tabular-nums">
          <span className="font-bold">
            Mese {hoverPt.mese} ({hoverPt.data})
          </span>
          <span>Ricavi maturati: {fmtEur(hoverPt.ricaviTotali)}</span>
          <span>Incassi: {fmtEur(hoverPt.incassiNetti)}</span>
          <span>MRR: {fmtEur(hoverPt.mrr)}</span>
          <span className="font-semibold text-amber-800">Clienti: {fmtNum(hoverPt.clientiCommerciali, 1)}</span>
        </div>
      )}
    </div>
  );
};

// ============================================================================ 4. Uso dei Fondi per Categoria
const CAT_COLORS: Record<CategoriaSpesa, string> = {
  founder: "#09544d",
  collaboratori: "#0f8f7b",
  fornitori_marketing: "#d97706",
  tecnologia_ai: "#14c9a8",
  gestione_legale: "#4a5f64",
  imposte_iva: "#94a3b8",
};

export const UseOfFundsChart: React.FC<{ usoFondi: Record<CategoriaSpesa, number>; totale: number }> = ({
  usoFondi,
  totale,
}) => {
  const entries = (Object.entries(usoFondi) as Array<[CategoriaSpesa, number]>).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-2.5">
      {/* Stacked bar */}
      <div className="h-3.5 w-full rounded-full bg-[#eceae3] overflow-hidden flex">
        {entries.map(([k, val]) => {
          const pct = totale > 0 ? (val / totale) * 100 : 0;
          if (pct <= 0.1) return null;
          return (
            <div
              key={k}
              style={{ width: `${pct}%`, backgroundColor: CAT_COLORS[k] }}
              title={`${NOMI_CATEGORIE_SPESA[k]}: ${fmtEur(val)} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Breakdown rows */}
      <div className="space-y-1.5">
        {entries.map(([k, val]) => {
          const share = totale > 0 ? val / totale : 0;
          return (
            <div key={k} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-2.5 w-2.5 shrink-0 rounded-xs" style={{ backgroundColor: CAT_COLORS[k] }} />
                <span className="text-[#041a20] truncate">{NOMI_CATEGORIE_SPESA[k]}</span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                <span className="text-[#63757a] text-[11px] w-11 text-right">{fmtPct(share, 1)}</span>
                <span className="font-semibold text-[#041a20] w-20 text-right">{fmtEur(val)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="border-t border-[#eceae3] pt-1.5 flex items-center justify-between text-xs font-bold text-[#041a20] tabular-nums">
        <span>Totale uscite lorde nell'orizzonte</span>
        <span>{fmtEur(totale)}</span>
      </div>
    </div>
  );
};

// ============================================================================ 5. Grafico Tornado Sensibilità
export const SensitivityTornado: React.FC<{ items: SimSensitivityItem[] }> = ({ items }) => {
  const valid = items.filter((x) => !x.errore);
  const maxAbs = Math.max(1000, ...valid.map((x) => Math.abs(x.deltaCapitale)));

  return (
    <div className="space-y-2">
      {valid.map((it) => {
        const pct = Math.min(100, (Math.abs(it.deltaCapitale) / maxAbs) * 100);
        const aumenta = it.deltaCapitale > 0;
        return (
          <div key={it.id} className="grid grid-cols-[1fr_140px_90px] sm:grid-cols-[240px_1fr_100px] items-center gap-2 text-xs">
            <div className="truncate font-medium text-[#041a20]" title={it.nome}>
              <span className="text-[10px] text-[#63757a] mr-1.5">[{it.gruppo}]</span>
              {it.nome}
            </div>
            <div className="grid grid-cols-2 items-center h-4 bg-[#f4f3ef] rounded overflow-hidden">
              <div className="flex justify-end h-full">
                {!aumenta && it.deltaCapitale < 0 && (
                  <div className="h-full bg-[#14c9a8] rounded-l" style={{ width: `${pct}%` }} />
                )}
              </div>
              <div className="flex justify-start h-full border-l border-[#041a20]/25">
                {aumenta && <div className="h-full bg-rose-500 rounded-r" style={{ width: `${pct}%` }} />}
              </div>
            </div>
            <div
              className={`text-right font-semibold tabular-nums ${
                aumenta ? "text-rose-700" : it.deltaCapitale < 0 ? "text-emerald-700" : "text-[#63757a]"
              }`}
            >
              {it.deltaCapitale > 0 ? "+" : ""}
              {fmtEur(it.deltaCapitale, true)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
