import React from "react";
import { Copy } from "lucide-react";
import { createPreset } from "../engine/presets";
import type { SimConfig, SimResult, SimSuccessResult } from "../engine/types";
import { fmtEur, fmtNum, fmtPct } from "../utils/format";
import { CashBalanceChart } from "./Charts";

interface ComparePanelProps {
  configA: SimConfig;
  resA: SimSuccessResult;
  configB: SimConfig;
  resB: SimResult | null;
  savedScenarios: SimConfig[];
  onSelectB: (cfg: SimConfig) => void;
  onDuplicateAToB: () => void;
}

export const ComparePanel: React.FC<ComparePanelProps> = ({
  configA,
  resA,
  configB,
  resB,
  savedScenarios,
  onSelectB,
  onDuplicateAToB,
}) => {
  const okB = resB && resB.status === "ok" ? resB : null;

  const rows: Array<{
    label: string;
    a: string;
    b: string;
    delta: string;
    goodIfNegative?: boolean;
    rawDelta: number | null;
  }> = okB
    ? [
        {
          label: `Capitale necessario (${resA.orizzonteMesi}m)`,
          a: fmtEur(resA.capitaleNecessario),
          b: fmtEur(okB.capitaleNecessario),
          delta: `${resA.capitaleNecessario - okB.capitaleNecessario >= 0 ? "+" : ""}${fmtEur(resA.capitaleNecessario - okB.capitaleNecessario)}`,
          goodIfNegative: true,
          rawDelta: resA.capitaleNecessario - okB.capitaleNecessario,
        },
        {
          label: "Deficit massimo di cassa",
          a: fmtEur(resA.deficitMassimo),
          b: fmtEur(okB.deficitMassimo),
          delta: `${resA.deficitMassimo - okB.deficitMassimo >= 0 ? "+" : ""}${fmtEur(resA.deficitMassimo - okB.deficitMassimo)}`,
          goodIfNegative: true,
          rawDelta: resA.deficitMassimo - okB.deficitMassimo,
        },
        {
          label: "Riserva di sicurezza",
          a: fmtEur(resA.riservaSicurezza),
          b: fmtEur(okB.riservaSicurezza),
          delta: `${resA.riservaSicurezza - okB.riservaSicurezza >= 0 ? "+" : ""}${fmtEur(resA.riservaSicurezza - okB.riservaSicurezza)}`,
          goodIfNegative: true,
          rawDelta: resA.riservaSicurezza - okB.riservaSicurezza,
        },
        {
          label: "Clienti commerciali a fine periodo",
          a: fmtNum(resA.clientiCommercialiFine, 1),
          b: fmtNum(okB.clientiCommercialiFine, 1),
          delta: `${resA.clientiCommercialiFine - okB.clientiCommercialiFine >= 0 ? "+" : ""}${fmtNum(resA.clientiCommercialiFine - okB.clientiCommercialiFine, 1)}`,
          rawDelta: resA.clientiCommercialiFine - okB.clientiCommercialiFine,
        },
        {
          label: "MRR a fine periodo",
          a: fmtEur(resA.mrrFine),
          b: fmtEur(okB.mrrFine),
          delta: `${resA.mrrFine - okB.mrrFine >= 0 ? "+" : ""}${fmtEur(resA.mrrFine - okB.mrrFine)}`,
          rawDelta: resA.mrrFine - okB.mrrFine,
        },
        {
          label: "Ricavi maturati cumulati",
          a: fmtEur(resA.totaleRicavi),
          b: fmtEur(okB.totaleRicavi),
          delta: `${resA.totaleRicavi - okB.totaleRicavi >= 0 ? "+" : ""}${fmtEur(resA.totaleRicavi - okB.totaleRicavi)}`,
          rawDelta: resA.totaleRicavi - okB.totaleRicavi,
        },
        {
          label: "Incassi netti cumulati",
          a: fmtEur(resA.totaleIncassiNetti),
          b: fmtEur(okB.totaleIncassiNetti),
          delta: `${resA.totaleIncassiNetti - okB.totaleIncassiNetti >= 0 ? "+" : ""}${fmtEur(resA.totaleIncassiNetti - okB.totaleIncassiNetti)}`,
          rawDelta: resA.totaleIncassiNetti - okB.totaleIncassiNetti,
        },
        {
          label: "Uscite lorde totali",
          a: fmtEur(resA.totaleUsciteLorde),
          b: fmtEur(okB.totaleUsciteLorde),
          delta: `${resA.totaleUsciteLorde - okB.totaleUsciteLorde >= 0 ? "+" : ""}${fmtEur(resA.totaleUsciteLorde - okB.totaleUsciteLorde)}`,
          goodIfNegative: true,
          rawDelta: resA.totaleUsciteLorde - okB.totaleUsciteLorde,
        },
        {
          label: "Margine lordo %",
          a: fmtPct(resA.margineLordoPct, 1),
          b: fmtPct(okB.margineLordoPct, 1),
          delta: "—",
          rawDelta: null,
        },
        {
          label: "EBITDA cumulato",
          a: fmtEur(resA.totaleEbitda),
          b: fmtEur(okB.totaleEbitda),
          delta: `${resA.totaleEbitda - okB.totaleEbitda >= 0 ? "+" : ""}${fmtEur(resA.totaleEbitda - okB.totaleEbitda)}`,
          rawDelta: resA.totaleEbitda - okB.totaleEbitda,
        },
        {
          label: "Saldo di cassa finale",
          a: fmtEur(resA.cassaFinale),
          b: fmtEur(okB.cassaFinale),
          delta: `${resA.cassaFinale - okB.cassaFinale >= 0 ? "+" : ""}${fmtEur(resA.cassaFinale - okB.cassaFinale)}`,
          rawDelta: resA.cassaFinale - okB.cassaFinale,
        },
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Confronto affiancato (orizzonte {resA.orizzonteMesi} mesi)</h3>
            <p className="text-[11px] text-[#63757a]">
              Confronta lo scenario attivo (A) con un altro preset o con una copia bloccata prima delle tue modifiche.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onDuplicateAToB}
              className="inline-flex items-center gap-1 rounded-lg bg-[#09544d] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3038]"
            >
              <Copy className="w-3.5 h-3.5" /> Fotografa A come B
            </button>
            {(["prudente", "base", "ambizioso"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onSelectB(createPreset(k, configA.orizzonteMesi))}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold capitalize ${
                  configB.presetOrigine === k
                    ? "bg-[#041a20] text-white border-[#041a20]"
                    : "bg-[#f4f3ef] text-[#4a5f64] border-[#dedbd2]"
                }`}
              >
                {k === "ambizioso" ? "Crescita rapida" : k}
              </button>
            ))}
            {savedScenarios.length > 0 && (
              <select
                value={savedScenarios.some((s) => s.id === configB.id) ? configB.id : ""}
                onChange={(e) => {
                  const found = savedScenarios.find((s) => s.id === e.target.value);
                  if (found) onSelectB({ ...found, orizzonteMesi: configA.orizzonteMesi });
                }}
                className="rounded-lg border border-[#dedbd2] bg-white px-2 py-1.5 text-xs"
              >
                <option value="">Carica salvato come B…</option>
                {savedScenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {okB ? (
          <>
            <div className="overflow-x-auto border border-[#eceae3] rounded-xl">
              <table className="w-full text-xs text-right tabular-nums">
                <thead className="bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Metrica</th>
                    <th className="px-3 py-2 font-bold text-[#09544d]">A: {configA.nome}</th>
                    <th className="px-3 py-2 font-bold text-indigo-700">B: {configB.nome}</th>
                    <th className="px-3 py-2 font-semibold">Differenza (A − B)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceae3]">
                  {rows.map((r) => {
                    const cls =
                      r.rawDelta === null || Math.abs(r.rawDelta) < 1e-4
                        ? "text-[#63757a]"
                        : (r.goodIfNegative ? r.rawDelta < 0 : r.rawDelta > 0)
                          ? "text-emerald-700 font-semibold"
                          : "text-rose-700 font-semibold";
                    return (
                      <tr key={r.label} className="hover:bg-[#f9f8f5]">
                        <td className="text-left px-3 py-1.5 font-medium text-[#041a20]">{r.label}</td>
                        <td className="px-3 py-1.5 font-semibold">{r.a}</td>
                        <td className="px-3 py-1.5">{r.b}</td>
                        <td className={`px-3 py-1.5 ${cls}`}>{r.delta}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-bold text-[#041a20] mb-2">Confronto saldo di cassa (A vs B)</h4>
              <CashBalanceChart
                mensile={resA.mensile}
                riserva={resA.riservaSicurezza}
                meseLancio={resA.meseLancio}
                meseEsaurimento={resA.meseEsaurimento}
                capitaleApplicato={resA.capitaleApplicatoNelGrafico}
                compareMensile={okB.mensile}
                primaryLabel={`A: ${configA.nome}`}
                compareLabel={`B: ${configB.nome}`}
              />
            </div>
          </>
        ) : (
          <div className="rounded-xl bg-[#f4f3ef] p-4 text-xs text-[#63757a]">
            Seleziona uno scenario B valido per visualizzare il confronto.
          </div>
        )}
      </div>
    </div>
  );
};
