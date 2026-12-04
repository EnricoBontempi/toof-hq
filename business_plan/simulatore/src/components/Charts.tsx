import React, { useMemo, useState } from "react";
import type { AnnualRow, MonthlyPoint, SensitivityItem } from "../engine/simulatorApi";
import { fmtEur, fmtNum } from "../utils/format";

// ============================================================================ 1. Grafico Cassa, Zero e Riserva
interface CashChartProps {
  mensile: MonthlyPoint[];
  riserva: number;
  roundHorizon: number;
  meseEsaurimento: number | null;
  showSenzaCapitale?: boolean;
  compareMensile?: MonthlyPoint[] | null;
  compareLabel?: string;
  primaryLabel?: string;
}

export const CashChart: React.FC<CashChartProps> = ({
  mensile,
  riserva,
  roundHorizon,
  meseEsaurimento,
  showSenzaCapitale = true,
  compareMensile = null,
  compareLabel = "Scenario B",
  primaryLabel = "Cassa con capitale",
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 290;
  const pad = { top: 20, right: 20, bottom: 34, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { minY, maxY, ticks } = useMemo(() => {
    const vals: number[] = [0, riserva];
    for (const p of mensile) {
      vals.push(p.cf_cassa);
      if (showSenzaCapitale) vals.push(p.cf_cassa_senza_capitale);
    }
    if (compareMensile) {
      for (const p of compareMensile) vals.push(p.cf_cassa);
    }
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = Math.max(rawMax - rawMin, 100_000);
    const lo = rawMin - span * 0.08;
    const hi = rawMax + span * 0.08;
    const nTicks = 5;
    const step = (hi - lo) / (nTicks - 1);
    const tk: number[] = [];
    for (let i = 0; i < nTicks; i++) tk.push(lo + step * i);
    return { minY: lo, maxY: hi, ticks: tk };
  }, [mensile, riserva, showSenzaCapitale, compareMensile]);

  const xPos = (i: number) => pad.left + (i / Math.max(1, mensile.length - 1)) * plotW;
  const yPos = (v: number) => pad.top + ((maxY - v) / Math.max(1, maxY - minY)) * plotH;

  const pathOf = (arr: MonthlyPoint[], fn: (p: MonthlyPoint) => number) =>
    arr.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(fn(p)).toFixed(1)}`).join(" ");

  const yZero = yPos(0);
  const yRiserva = yPos(riserva);
  const xHorizon = xPos(Math.min(roundHorizon - 1, mensile.length - 1));
  const xEsaur = meseEsaurimento !== null ? xPos(Math.min(meseEsaurimento - 1, mensile.length - 1)) : null;

  const hoverPt = hoverIdx !== null ? mensile[hoverIdx] : null;
  const hoverCmp = hoverIdx !== null && compareMensile ? compareMensile[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#09544d] inline-block" /> {primaryLabel}
        </span>
        {showSenzaCapitale && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#63757a] border-t border-dashed border-[#63757a] inline-block" /> Cassa senza
            raccolta
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#14c9a8] inline-block" /> Riserva ({fmtEur(riserva, true)})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#041a20] inline-block" /> Orizzonte round (m{roundHorizon})
        </span>
        {compareMensile && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#d97706] inline-block" /> {compareLabel}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Andamento mensile della cassa, linea zero e riserva"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W;
          const idx = Math.round(((relX - pad.left) / plotW) * (mensile.length - 1));
          setHoverIdx(Math.max(0, Math.min(mensile.length - 1, idx)));
        }}
      >
        {/* Gridlines */}
        {ticks.map((tk, i) => (
          <g key={i}>
            <line x1={pad.left} x2={W - pad.right} y1={yPos(tk)} y2={yPos(tk)} stroke="#e7e4dc" strokeWidth={1} />
            <text
              x={pad.left - 8}
              y={yPos(tk) + 4}
              textAnchor="end"
              className="fill-[#63757a] text-[10px] tabular-nums"
            >
              {fmtEur(tk, true)}
            </text>
          </g>
        ))}

        {/* Unfunded zone shading if exhausted */}
        {xEsaur !== null && (
          <g>
            <rect
              x={xEsaur}
              y={pad.top}
              width={Math.max(0, W - pad.right - xEsaur)}
              height={plotH}
              fill="#be123c"
              fillOpacity={0.07}
            />
            <text
              x={Math.min(xEsaur + 6, W - pad.right - 90)}
              y={pad.top + 14}
              className="fill-rose-800 text-[10px] font-medium"
            >
              Non finanziato (da m{meseEsaurimento})
            </text>
          </g>
        )}

        {/* Zero line */}
        <line x1={pad.left} x2={W - pad.right} y1={yZero} y2={yZero} stroke="#be123c" strokeWidth={1.25} strokeDasharray="4 3" />
        <text x={W - pad.right - 2} y={yZero - 4} textAnchor="end" className="fill-rose-700 text-[10px] font-medium">
          0 €
        </text>

        {/* Riserva line */}
        <line
          x1={pad.left}
          x2={W - pad.right}
          y1={yRiserva}
          y2={yRiserva}
          stroke="#14c9a8"
          strokeWidth={1.4}
          strokeDasharray="6 3"
        />

        {/* Round horizon vertical marker */}
        <line
          x1={xHorizon}
          x2={xHorizon}
          y1={pad.top}
          y2={H - pad.bottom}
          stroke="#041a20"
          strokeWidth={1.2}
          strokeDasharray="3 3"
        />
        <text x={xHorizon + 4} y={H - pad.bottom - 6} className="fill-[#041a20] text-[10px] font-semibold">
          m{roundHorizon}
        </text>

        {/* Curves */}
        {showSenzaCapitale && (
          <path
            d={pathOf(mensile, (p) => p.cf_cassa_senza_capitale)}
            fill="none"
            stroke="#63757a"
            strokeWidth={1.6}
            strokeDasharray="4 3"
          />
        )}
        <path d={pathOf(mensile, (p) => p.cf_cassa)} fill="none" stroke="#09544d" strokeWidth={2.5} />
        {compareMensile && (
          <path d={pathOf(compareMensile, (p) => p.cf_cassa)} fill="none" stroke="#d97706" strokeWidth={2.2} />
        )}

        {/* X axis labels (every 12 months) */}
        {mensile.map((p, i) =>
          p.mese === 1 || p.mese % 12 === 0 ? (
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

        {/* Hover crosshair */}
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
            <circle cx={xPos(hoverIdx)} cy={yPos(hoverPt.cf_cassa)} r={4.5} fill="#09544d" stroke="#fff" strokeWidth={1.5} />
            {showSenzaCapitale && (
              <circle
                cx={xPos(hoverIdx)}
                cy={yPos(hoverPt.cf_cassa_senza_capitale)}
                r={3.5}
                fill="#63757a"
                stroke="#fff"
                strokeWidth={1.2}
              />
            )}
            {hoverCmp && (
              <circle cx={xPos(hoverIdx)} cy={yPos(hoverCmp.cf_cassa)} r={4} fill="#d97706" stroke="#fff" strokeWidth={1.2} />
            )}
          </g>
        )}
      </svg>

      {hoverIdx !== null && hoverPt && (
        <div
          className="pointer-events-none absolute top-7 z-20 rounded-lg border border-[#dedbd2] bg-white/95 px-3 py-2 text-xs shadow-md tabular-nums"
          style={{
            left: hoverIdx > mensile.length * 0.65 ? "auto" : `${Math.min(72, (hoverIdx / mensile.length) * 100 + 8)}%`,
            right: hoverIdx > mensile.length * 0.65 ? "16px" : "auto",
          }}
        >
          <div className="font-semibold text-[#041a20] mb-1">
            Mese {hoverPt.mese} ({hoverPt.data}) {!hoverPt.finanziato && <span className="text-rose-700">· Non finanziato</span>}
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">{primaryLabel}:</span>
            <span className="font-semibold text-[#09544d]">{fmtEur(hoverPt.cf_cassa)}</span>
          </div>
          {showSenzaCapitale && (
            <div className="flex justify-between gap-4">
              <span className="text-[#4a5f64]">Senza raccolta:</span>
              <span>{fmtEur(hoverPt.cf_cassa_senza_capitale)}</span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">Flusso operativo:</span>
            <span>{fmtEur(hoverPt.cf_flusso_operativo)}</span>
          </div>
          {hoverCmp && (
            <div className="flex justify-between gap-4 border-t border-[#ece9e2] mt-1 pt-1">
              <span className="text-amber-700">{compareLabel}:</span>
              <span className="font-semibold text-amber-800">{fmtEur(hoverCmp.cf_cassa)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================ 2. Grafico Clienti e MRR
interface ClientsMrrChartProps {
  mensile: MonthlyPoint[];
  roundHorizon: number;
  compareMensile?: MonthlyPoint[] | null;
  compareLabel?: string;
}

export const ClientsMrrChart: React.FC<ClientsMrrChartProps> = ({
  mensile,
  roundHorizon,
  compareMensile = null,
  compareLabel = "Scenario B (MRR)",
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 270;
  const pad = { top: 20, right: 68, bottom: 34, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxClients = Math.max(
    10,
    ...mensile.map((p) => p.studi_serviti),
    ...(compareMensile ? compareMensile.map((p) => p.studi_serviti) : [0]),
  );
  const maxMrr = Math.max(
    1000,
    ...mensile.map((p) => p.mrr),
    ...(compareMensile ? compareMensile.map((p) => p.mrr) : [0]),
  );

  const xPos = (i: number) => pad.left + (i / Math.max(1, mensile.length - 1)) * plotW;
  const yCli = (v: number) => pad.top + ((maxClients - v) / maxClients) * plotH;
  const yMrr = (v: number) => pad.top + ((maxMrr - v) / maxMrr) * plotH;
  const xHorizon = xPos(Math.min(roundHorizon - 1, mensile.length - 1));

  const areaServiti =
    `M${xPos(0)},${yCli(0)} ` +
    mensile.map((p, i) => `L${xPos(i).toFixed(1)},${yCli(p.studi_serviti).toFixed(1)}`).join(" ") +
    ` L${xPos(mensile.length - 1)},${yCli(0)} Z`;

  const pathPaganti = mensile
    .map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yCli(p.studi_paganti).toFixed(1)}`)
    .join(" ");

  const pathMrr = mensile
    .map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yMrr(p.mrr).toFixed(1)}`)
    .join(" ");

  const pathMrrCmp = compareMensile
    ? compareMensile.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yMrr(p.mrr).toFixed(1)}`).join(" ")
    : null;

  const hoverPt = hoverIdx !== null ? mensile[hoverIdx] : null;
  const hoverCmp = hoverIdx !== null && compareMensile ? compareMensile[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 bg-[#14c9a8]/25 border border-[#14c9a8] inline-block rounded-xs" /> Studi serviti
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#0f8f7b] border-t border-dashed border-[#0f8f7b] inline-block" /> Studi paganti
          (canone &gt; 0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#041a20] inline-block" /> MRR (asse destro)
        </span>
        {compareMensile && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#d97706] inline-block" /> {compareLabel}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Crescita mensile degli studi serviti, paganti ed MRR"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * W;
          const idx = Math.round(((relX - pad.left) / plotW) * (mensile.length - 1));
          setHoverIdx(Math.max(0, Math.min(mensile.length - 1, idx)));
        }}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
          const y = pad.top + (1 - frac) * plotH;
          return (
            <g key={i}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#e7e4dc" strokeWidth={1} />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-[#0f8f7b] text-[10px] tabular-nums">
                {fmtNum(Math.round(maxClients * frac))}
              </text>
              <text x={W - pad.right + 8} y={y + 4} textAnchor="start" className="fill-[#041a20] text-[10px] tabular-nums">
                {fmtEur(maxMrr * frac, true)}
              </text>
            </g>
          );
        })}

        <line x1={xHorizon} x2={xHorizon} y1={pad.top} y2={H - pad.bottom} stroke="#041a20" strokeDasharray="3 3" strokeOpacity={0.45} />
        <path d={areaServiti} fill="#14c9a8" fillOpacity={0.18} stroke="#14c9a8" strokeWidth={1.5} />
        <path d={pathPaganti} fill="none" stroke="#0f8f7b" strokeWidth={1.5} strokeDasharray="4 2" />
        <path d={pathMrr} fill="none" stroke="#041a20" strokeWidth={2.4} />
        {pathMrrCmp && <path d={pathMrrCmp} fill="none" stroke="#d97706" strokeWidth={2} />}

        {mensile.map((p, i) =>
          p.mese === 1 || p.mese % 12 === 0 ? (
            <text key={p.mese} x={xPos(i)} y={H - 10} textAnchor="middle" className="fill-[#63757a] text-[10px] tabular-nums">
              m{p.mese}
            </text>
          ) : null,
        )}

        {hoverIdx !== null && hoverPt && (
          <g>
            <line x1={xPos(hoverIdx)} x2={xPos(hoverIdx)} y1={pad.top} y2={H - pad.bottom} stroke="#041a20" strokeOpacity={0.3} />
            <circle cx={xPos(hoverIdx)} cy={yCli(hoverPt.studi_serviti)} r={3.5} fill="#14c9a8" stroke="#fff" strokeWidth={1.2} />
            <circle cx={xPos(hoverIdx)} cy={yMrr(hoverPt.mrr)} r={4.2} fill="#041a20" stroke="#fff" strokeWidth={1.4} />
          </g>
        )}
      </svg>

      {hoverIdx !== null && hoverPt && (
        <div
          className="pointer-events-none absolute top-7 z-20 rounded-lg border border-[#dedbd2] bg-white/95 px-3 py-2 text-xs shadow-md tabular-nums"
          style={{
            left: hoverIdx > mensile.length * 0.65 ? "auto" : `${Math.min(70, (hoverIdx / mensile.length) * 100 + 8)}%`,
            right: hoverIdx > mensile.length * 0.65 ? "16px" : "auto",
          }}
        >
          <div className="font-semibold text-[#041a20] mb-1">
            Mese {hoverPt.mese} ({hoverPt.data})
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">Studi serviti:</span>
            <span className="font-semibold">{fmtNum(hoverPt.studi_serviti)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">Clienti commerciali:</span>
            <span>{fmtNum(hoverPt.clienti_commerciali)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#4a5f64]">Con canone positivo:</span>
            <span>{fmtNum(hoverPt.studi_paganti)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#ece9e2] mt-1 pt-1">
            <span className="text-[#4a5f64]">MRR:</span>
            <span className="font-semibold text-[#041a20]">{fmtEur(hoverPt.mrr)}</span>
          </div>
          {hoverCmp && (
            <div className="flex justify-between gap-4 text-amber-800">
              <span>{compareLabel}:</span>
              <span className="font-semibold">{fmtEur(hoverCmp.mrr)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================ 3. Grafico Ricavi, Costi e Risultato (Annuale)
interface PnlChartProps {
  annuale: AnnualRow[];
}

export const PnlChart: React.FC<PnlChartProps> = ({ annuale }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const W = 760;
  const H = 270;
  const pad = { top: 20, right: 20, bottom: 34, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { minY, maxY, ticks } = useMemo(() => {
    const vals: number[] = [0];
    for (const a of annuale) {
      const costiTot = a.cogs + a.attivazione + a.vendita + a.rnd + a.gea + a.compliance + a.perdite_crediti;
      vals.push(a.ricavi, costiTot, a.ebitda, a.risultato_netto);
    }
    const lo = Math.min(...vals) * 1.1;
    const hi = Math.max(...vals) * 1.1 || 100_000;
    const tk = [0, 0.25, 0.5, 0.75, 1].map((f) => lo + (hi - lo) * f);
    return { minY: lo, maxY: hi, ticks: tk };
  }, [annuale]);

  const yPos = (v: number) => pad.top + ((maxY - v) / Math.max(1, maxY - minY)) * plotH;
  const yZero = yPos(0);
  const groupW = plotW / Math.max(1, annuale.length);
  const barW = Math.min(26, groupW * 0.22);

  const hoverRow = hoverIdx !== null ? annuale[hoverIdx] : null;

  return (
    <div className="relative select-none">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#4a5f64] mb-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 bg-[#09544d] inline-block rounded-xs" /> Ricavi maturati
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 bg-[#a8bcbf] inline-block rounded-xs" /> Costi operativi totali
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2.5 bg-[#14c9a8] inline-block rounded-xs" /> EBITDA
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-[#041a20] inline-block" /> Risultato netto
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Ricavi, costi, EBITDA e risultato netto per anno"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {ticks.map((tk, i) => (
          <g key={i}>
            <line x1={pad.left} x2={W - pad.right} y1={yPos(tk)} y2={yPos(tk)} stroke="#e7e4dc" strokeWidth={1} />
            <text x={pad.left - 8} y={yPos(tk) + 4} textAnchor="end" className="fill-[#63757a] text-[10px] tabular-nums">
              {fmtEur(tk, true)}
            </text>
          </g>
        ))}

        <line x1={pad.left} x2={W - pad.right} y1={yZero} y2={yZero} stroke="#041a20" strokeWidth={1} strokeOpacity={0.4} />

        {annuale.map((a, i) => {
          const cx = pad.left + groupW * (i + 0.5);
          const costiTot = a.cogs + a.attivazione + a.vendita + a.rnd + a.gea + a.compliance + a.perdite_crediti;
          const barRect = (x: number, val: number, fill: string) => {
            const top = Math.min(yZero, yPos(val));
            const h = Math.max(1, Math.abs(yPos(val) - yZero));
            return <rect x={x} y={top} width={barW} height={h} fill={fill} rx={2} />;
          };
          return (
            <g key={a.anno} onMouseEnter={() => setHoverIdx(i)} className="cursor-pointer">
              <rect
                x={pad.left + groupW * i}
                y={pad.top}
                width={groupW}
                height={plotH}
                fill={hoverIdx === i ? "#041a20" : "transparent"}
                fillOpacity={0.03}
              />
              {barRect(cx - barW * 1.6, a.ricavi, "#09544d")}
              {barRect(cx - barW * 0.5, costiTot, "#a8bcbf")}
              {barRect(cx + barW * 0.6, a.ebitda, a.ebitda >= 0 ? "#14c9a8" : "#e11d48")}
              <text x={cx} y={H - 10} textAnchor="middle" className="fill-[#4a5f64] text-[11px] font-medium">
                {a.etichetta}
              </text>
            </g>
          );
        })}

        {/* Net income line */}
        <path
          d={annuale
            .map((a, i) => `${i === 0 ? "M" : "L"}${(pad.left + groupW * (i + 0.5)).toFixed(1)},${yPos(a.risultato_netto).toFixed(1)}`)
            .join(" ")}
          fill="none"
          stroke="#041a20"
          strokeWidth={2}
        />
        {annuale.map((a, i) => (
          <circle
            key={`dot-${a.anno}`}
            cx={pad.left + groupW * (i + 0.5)}
            cy={yPos(a.risultato_netto)}
            r={3.5}
            fill="#041a20"
            stroke="#fff"
            strokeWidth={1.3}
          />
        ))}
      </svg>

      {hoverRow && hoverIdx !== null && (
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 rounded-lg border border-[#dedbd2] bg-[#f9f8f5] px-3 py-2 text-xs tabular-nums">
          <span className="font-semibold text-[#041a20]">{hoverRow.etichetta}</span>
          <span>Ricavi: <strong>{fmtEur(hoverRow.ricavi)}</strong></span>
          <span>COGS: <strong>{fmtEur(hoverRow.cogs)}</strong></span>
          <span>EBITDA: <strong className={hoverRow.ebitda >= 0 ? "text-emerald-800" : "text-rose-700"}>{fmtEur(hoverRow.ebitda)}</strong></span>
          <span>Netto: <strong className={hoverRow.risultato_netto >= 0 ? "text-emerald-800" : "text-rose-700"}>{fmtEur(hoverRow.risultato_netto)}</strong></span>
        </div>
      )}
    </div>
  );
};

// ============================================================================ 4. Grafico Uso dei Fondi
interface UseOfFundsChartProps {
  uso: Record<string, number>;
}

const USE_AREAS: Array<{ key: string; label: string; color: string }> = [
  { key: "cogs", label: "COGS (infra, AI, FEA, assistenza)", color: "#09544d" },
  { key: "rnd", label: "Sviluppo (R&D)", color: "#0f8f7b" },
  { key: "gea", label: "G&A (inclusi compensi founder)", color: "#041a20" },
  { key: "vendita", label: "Vendita e marketing", color: "#14c9a8" },
  { key: "attivazione", label: "Attivazione (onboarding)", color: "#4a5f64" },
  { key: "compliance", label: "Legale e compliance", color: "#63757a" },
  { key: "iva_imposte", label: "Versamenti IVA e imposte", color: "#94a3b8" },
  { key: "rimborsi_clienti", label: "Rimborsi clienti", color: "#d97706" },
];

export const UseOfFundsChart: React.FC<UseOfFundsChartProps> = ({ uso }) => {
  const usciteTot = Math.max(1, uso.uscite_totali ?? 0);
  const incassi = uso.incassi ?? 0;
  const assorbimento = uso.assorbimento_netto ?? 0;

  return (
    <div className="space-y-3">
      {/* Stacked horizontal summary bar */}
      <div className="h-5 w-full overflow-hidden rounded-md bg-[#ebe8e0] flex">
        {USE_AREAS.map((a) => {
          const v = uso[a.key] ?? 0;
          const pct = (v / usciteTot) * 100;
          if (pct <= 0.2) return null;
          return (
            <div
              key={a.key}
              style={{ width: `${pct}%`, backgroundColor: a.color }}
              title={`${a.label}: ${fmtEur(v)} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Detailed rows */}
      <div className="space-y-1.5 text-xs tabular-nums">
        {USE_AREAS.map((a) => {
          const v = uso[a.key] ?? 0;
          const pct = (v / usciteTot) * 100;
          return (
            <div key={a.key} className="grid grid-cols-[1fr_auto_52px] items-center gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: a.color }} />
                <span className="truncate text-[#041a20]">{a.label}</span>
              </div>
              <span className="font-medium text-right">{fmtEur(v)}</span>
              <span className="text-[#63757a] text-right">{pct.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[#dedbd2] pt-2.5 space-y-1 text-xs tabular-nums">
        <div className="flex justify-between">
          <span className="text-[#4a5f64] font-medium">Uscite lorde di cassa</span>
          <span className="font-semibold text-[#041a20]">{fmtEur(uso.uscite_totali ?? 0)}</span>
        </div>
        <div className="flex justify-between text-emerald-800">
          <span>− Incassi da clienti (IVA inclusa)</span>
          <span className="font-semibold">−{fmtEur(incassi)}</span>
        </div>
        <div className="flex justify-between border-t border-[#ece9e2] pt-1 text-sm">
          <span className="font-semibold text-[#041a20]">= Assorbimento netto di cassa</span>
          <span className={`font-bold ${assorbimento > 0 ? "text-[#041a20]" : "text-emerald-800"}`}>
            {fmtEur(assorbimento)}
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================ 5. Grafico Sensibilità (Tornado)
interface SensitivityChartProps {
  items: SensitivityItem[];
  metric?: "piano" | "round";
  limit?: number;
}

export const SensitivityChart: React.FC<SensitivityChartProps> = ({
  items,
  metric = "piano",
  limit = 12,
}) => {
  const visible = useMemo(() => {
    const sorted = [...items].sort((a, b) => {
      const da = Math.abs(metric === "piano" ? a.delta_piano : a.delta_round);
      const db = Math.abs(metric === "piano" ? b.delta_piano : b.delta_round);
      return db - da;
    });
    return sorted.slice(0, limit);
  }, [items, metric, limit]);

  const maxAbs = Math.max(
    50_000,
    ...visible.map((x) => Math.abs(metric === "piano" ? x.delta_piano : x.delta_round)),
  );

  return (
    <div className="space-y-2 text-xs tabular-nums">
      {visible.map((it) => {
        const delta = metric === "piano" ? it.delta_piano : it.delta_round;
        const pct = Math.min(100, (Math.abs(delta) / maxAbs) * 100);
        const isIncrease = delta > 0;
        return (
          <div key={it.nome} className="grid grid-cols-1 sm:grid-cols-[230px_1fr_92px] items-center gap-2">
            <div className="truncate text-[#041a20]" title={it.nome}>
              {it.nome}
            </div>
            <div className="grid grid-cols-2 items-center h-5 bg-[#f4f3ef] rounded-xs relative">
              <div className="flex justify-end pr-0.5">
                {!isIncrease && (
                  <div
                    className="h-3.5 rounded-l-xs bg-[#14c9a8]"
                    style={{ width: `${pct}%` }}
                  />
                )}
              </div>
              <div className="flex justify-start pl-0.5 border-l border-[#4a5f64]/40">
                {isIncrease && (
                  <div
                    className="h-3.5 rounded-r-xs bg-rose-600/85"
                    style={{ width: `${pct}%` }}
                  />
                )}
              </div>
            </div>
            <div className={`text-right font-semibold ${isIncrease ? "text-rose-700" : "text-emerald-800"}`}>
              {delta >= 0 ? "+" : ""}
              {fmtEur(delta, true)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
