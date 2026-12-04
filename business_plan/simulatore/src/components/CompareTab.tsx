import React from "react";
import { Copy } from "lucide-react";
import {
  type ScenarioConfig,
  type SimulationResult,
  type SimulationSuccess,
  createPresetScenario,
} from "../engine/simulatorApi";
import { fmtEur, fmtMeseLabel, fmtNum, fmtPct } from "../utils/format";
import { CashChart, ClientsMrrChart } from "./Charts";

interface CompareTabProps {
  configA: ScenarioConfig;
  resA: SimulationSuccess;
  configB: ScenarioConfig;
  resB: SimulationResult | null;
  savedScenarios: ScenarioConfig[];
  onSelectB: (cfg: ScenarioConfig) => void;
  onDuplicateAToB: () => void;
}

export const CompareTab: React.FC<CompareTabProps> = ({
  configA,
  resA,
  configB,
  resB,
  savedScenarios,
  onSelectB,
  onDuplicateAToB,
}) => {
  const quickOptions: Array<{ id: string; label: string; cfg: ScenarioConfig }> = [
    { id: "preset_prudente", label: "Prudente (preset)", cfg: createPresetScenario("prudente", configA.roundHorizon) },
    { id: "preset_base", label: "Base (preset)", cfg: createPresetScenario("base", configA.roundHorizon) },
    { id: "preset_espansivo", label: "Espansivo (preset)", cfg: createPresetScenario("espansivo", configA.roundHorizon) },
    {
      id: "quick_aws",
      label: "Base · AWS Milano + A3",
      cfg: { ...createPresetScenario("base", configA.roundHorizon), id: "quick_aws", nome: "Base (AWS + A3)", cfg: "cfg_b" },
    },
    {
      id: "quick_mensile",
      label: "Base · Fatturazione mensile",
      cfg: {
        ...createPresetScenario("base", configA.roundHorizon),
        id: "quick_mensile",
        nome: "Base (12m mensile)",
        p4: {
          CON_MIX: [{ id: "12m_mensile", durata: 12, fatturazione: 1, scadenza: "anticipata", maggiorazione: 0, quota: 1 }],
        },
      },
    },
    ...savedScenarios.map((s) => ({ id: s.id, label: `Salvato: ${s.nome}`, cfg: s })),
  ];

  const isOkB = resB !== null && resB.status === "ok";
  const okB = isOkB ? (resB as SimulationSuccess) : null;

  const deltaFmt = (a: number, b: number, isMoney = true) => {
    const d = a - b;
    const sign = d > 0 ? "+" : "";
    return isMoney ? `${sign}${fmtEur(d)}` : `${sign}${fmtNum(d)}`;
  };

  return (
    <div className="space-y-5">
      {/* Selector header */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#041a20]">Confronto affiancato di due scenari</h2>
          <p className="text-xs text-[#63757a]">
            Scenario A (attivo nel pannello Ipotesi): <strong>{configA.nome}</strong> · Confrontato con Scenario B:{" "}
            <strong>{configB.nome}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={quickOptions.some((o) => o.id === configB.id) ? configB.id : ""}
            onChange={(e) => {
              const hit = quickOptions.find((o) => o.id === e.target.value);
              if (hit) onSelectB({ ...hit.cfg, roundHorizon: configA.roundHorizon });
            }}
            aria-label="Seleziona scenario di confronto B"
            className="rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs"
          >
            {!quickOptions.some((o) => o.id === configB.id) && (
              <option value="">Copia personalizzata: {configB.nome}</option>
            )}
            {quickOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onDuplicateAToB}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#09544d] px-3 py-1.5 text-xs font-semibold text-[#09544d] hover:bg-[#09544d]/5"
          >
            <Copy className="w-3.5 h-3.5" /> Fissa copia di A come B
          </button>
        </div>
      </section>

      {!okB && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          {resB?.status === "error"
            ? `Errore nello scenario B (${resB.errorType}): ${resB.message}`
            : resB?.status === "incomplete_ds"
              ? resB.messaggio
              : "Calcolo dello scenario B in corso…"}
        </div>
      )}

      {okB && (
        <>
          {/* Tabella comparativa */}
          <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 overflow-x-auto">
            <table className="w-full text-xs tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-[#dedbd2] text-[#63757a]">
                  <th className="py-2 pr-3 text-left font-semibold">Indicatore</th>
                  <th className="py-2 px-3 text-right font-semibold text-[#09544d]">A · {configA.nome}</th>
                  <th className="py-2 px-3 text-right font-semibold text-amber-800">B · {configB.nome}</th>
                  <th className="py-2 pl-3 text-right font-semibold text-[#041a20]">Differenza (A − B)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9e2]">
                <tr>
                  <td className="py-2 pr-3 font-medium">Capitale necessario entro m{resA.round.orizzonte_mesi}</td>
                  <td className="py-2 px-3 text-right font-bold">{fmtEur(resA.round.capitale_necessario_orizzonte)}</td>
                  <td className="py-2 px-3 text-right font-bold">{fmtEur(okB.round.capitale_necessario_orizzonte)}</td>
                  <td className="py-2 pl-3 text-right font-semibold">
                    {deltaFmt(resA.round.capitale_necessario_orizzonte, okB.round.capitale_necessario_orizzonte)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-[#4a5f64]">— di cui Deficit / Riserva entro m{resA.round.orizzonte_mesi}</td>
                  <td className="py-2 px-3 text-right">
                    {fmtEur(resA.round.deficit_orizzonte, true)} + {fmtEur(resA.round.riserva_orizzonte, true)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtEur(okB.round.deficit_orizzonte, true)} + {fmtEur(okB.round.riserva_orizzonte, true)}
                  </td>
                  <td className="py-2 pl-3 text-right text-[#63757a]">
                    {deltaFmt(resA.round.deficit_orizzonte, okB.round.deficit_orizzonte)} def.
                  </td>
                </tr>
                <tr className="bg-[#f9f8f5]">
                  <td className="py-2 pr-3 font-semibold">Capitale intero piano (60 mesi)</td>
                  <td className="py-2 px-3 text-right font-bold text-[#09544d]">{fmtEur(resA.fin.K)}</td>
                  <td className="py-2 px-3 text-right font-bold text-amber-800">{fmtEur(okB.fin.K)}</td>
                  <td className="py-2 pl-3 text-right font-bold">{deltaFmt(resA.fin.K, okB.fin.K)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Mese minimo di cassa / Lancio commerciale</td>
                  <td className="py-2 px-3 text-right">
                    m{resA.fin.mese_minimo} · m{resA.lancio}
                  </td>
                  <td className="py-2 px-3 text-right">
                    m{okB.fin.mese_minimo} · m{okB.lancio}
                  </td>
                  <td className="py-2 pl-3 text-right text-[#63757a]">
                    {resA.fin.mese_minimo - okB.fin.mese_minimo >= 0 ? "+" : ""}
                    {resA.fin.mese_minimo - okB.fin.mese_minimo} m
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Pareggio EBITDA (3m) · Pareggio cassa (12m)</td>
                  <td className="py-2 px-3 text-right">
                    {fmtMeseLabel(resA.pareggio.ebitda_primo, resA.cal_inizio)} ·{" "}
                    {fmtMeseLabel(resA.pareggio.cassa_12m, resA.cal_inizio)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtMeseLabel(okB.pareggio.ebitda_primo, okB.cal_inizio)} ·{" "}
                    {fmtMeseLabel(okB.pareggio.cassa_12m, okB.cal_inizio)}
                  </td>
                  <td className="py-2 pl-3 text-right text-[#63757a]">—</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Studi serviti / MRR a m{resA.round.orizzonte_mesi}</td>
                  <td className="py-2 px-3 text-right">
                    {fmtNum(resA.round.studi_serviti)} · {fmtEur(resA.round.mrr, true)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtNum(okB.round.studi_serviti)} · {fmtEur(okB.round.mrr, true)}
                  </td>
                  <td className="py-2 pl-3 text-right">
                    {deltaFmt(resA.round.studi_serviti, okB.round.studi_serviti, false)} st. ·{" "}
                    {deltaFmt(resA.round.mrr, okB.round.mrr)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Studi serviti / MRR a fine Anno 5</td>
                  <td className="py-2 px-3 text-right">
                    {fmtNum(resA.annuale[resA.annuale.length - 1].studi_serviti_fine)} ·{" "}
                    {fmtEur(resA.annuale[resA.annuale.length - 1].mrr_fine, true)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtNum(okB.annuale[okB.annuale.length - 1].studi_serviti_fine)} ·{" "}
                    {fmtEur(okB.annuale[okB.annuale.length - 1].mrr_fine, true)}
                  </td>
                  <td className="py-2 pl-3 text-right">
                    {deltaFmt(
                      resA.annuale[resA.annuale.length - 1].studi_serviti_fine,
                      okB.annuale[okB.annuale.length - 1].studi_serviti_fine,
                      false,
                    )}{" "}
                    st.
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Ricavi Anno 5 / EBITDA Anno 5</td>
                  <td className="py-2 px-3 text-right">
                    {fmtEur(resA.annuale[resA.annuale.length - 1].ricavi, true)} ·{" "}
                    {fmtEur(resA.annuale[resA.annuale.length - 1].ebitda, true)}
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtEur(okB.annuale[okB.annuale.length - 1].ricavi, true)} ·{" "}
                    {fmtEur(okB.annuale[okB.annuale.length - 1].ebitda, true)}
                  </td>
                  <td className="py-2 pl-3 text-right">
                    {deltaFmt(
                      resA.annuale[resA.annuale.length - 1].ebitda,
                      okB.annuale[okB.annuale.length - 1].ebitda,
                    )}{" "}
                    EBITDA
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Margine lordo A5 (senza FEA pass-through)</td>
                  <td className="py-2 px-3 text-right">
                    {fmtPct(resA.annuale[resA.annuale.length - 1].margine_lordo_pct)} (
                    {fmtPct(resA.annuale[resA.annuale.length - 1].margine_lordo_senza_fea_pct)})
                  </td>
                  <td className="py-2 px-3 text-right">
                    {fmtPct(okB.annuale[okB.annuale.length - 1].margine_lordo_pct)} (
                    {fmtPct(okB.annuale[okB.annuale.length - 1].margine_lordo_senza_fea_pct)})
                  </td>
                  <td className="py-2 pl-3 text-right text-[#63757a]">—</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Grafici sovrapposti */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#041a20] mb-2">Confronto cassa (A vs B)</h3>
              <CashChart
                mensile={resA.mensile}
                riserva={resA.fin.riserva}
                roundHorizon={resA.round.orizzonte_mesi}
                meseEsaurimento={resA.fin.modo === "capitale_disponibile" ? resA.round.mese_esaurimento : null}
                showSenzaCapitale={false}
                primaryLabel={`A · ${configA.nome}`}
                compareMensile={okB.mensile}
                compareLabel={`B · ${configB.nome}`}
              />
            </section>

            <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
              <h3 className="text-sm font-bold text-[#041a20] mb-2">Confronto MRR e clienti (A vs B)</h3>
              <ClientsMrrChart
                mensile={resA.mensile}
                roundHorizon={resA.round.orizzonte_mesi}
                compareMensile={okB.mensile}
                compareLabel={`B · ${configB.nome} (MRR)`}
              />
            </section>
          </div>
        </>
      )}
    </div>
  );
};
