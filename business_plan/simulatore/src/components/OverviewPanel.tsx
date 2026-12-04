import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Info } from "lucide-react";
import type { SimConfig, SimSuccessResult } from "../engine/types";
import { fmtEur, fmtMeseLabel, fmtNum, fmtPct, fmtRiservaCriterio } from "../utils/format";
import { CashBalanceChart, InflowsOutflowsChart, UseOfFundsChart } from "./Charts";

interface OverviewPanelProps {
  config: SimConfig;
  res: SimSuccessResult;
  onExportCsv: () => void;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({ config, res, onExportCsv }) => {
  const [tableMode, setTableMode] = useState<"sintesi" | "completa">("sintesi");

  const isCapDisp = res.modalitaCapitale === "capitale_disponibile";

  return (
    <div className="space-y-4">
      {/* Avvisi operativi/normativi se presenti */}
      {res.avvisi.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-amber-900">
            <Info className="w-4 h-4 shrink-0" /> Note sullo scenario corrente
          </div>
          {res.avvisi.map((a, i) => (
            <div key={i}>• {a}</div>
          ))}
        </div>
      )}

      {/* ============================================================ KPI PRINCIPALI SUBITO VISIBILI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {/* KPI 1: Capitale necessario (deficit + riserva separati) */}
        <div
          data-testid="kpi-capitale-necessario"
          className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              Capitale necessario ({res.orizzonteMesi} mesi)
            </div>
            <div className="mt-1 text-2xl font-black text-[#041a20] tabular-nums">
              {fmtEur(res.capitaleNecessario)}
            </div>
            <div className="mt-1 text-[11px] font-medium text-[#09544d]">{res.etichettaFabbisogno}</div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <div className="text-[10px] text-[#63757a]">Deficit massimo</div>
              <div className="font-bold text-[#041a20]">{fmtEur(res.deficitMassimo)}</div>
              <div className="text-[10px] text-[#63757a]">al mese {res.meseMinimoCassa}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#63757a]">Riserva sicurezza</div>
              <div className="font-bold text-[#09544d]">{fmtEur(res.riservaSicurezza)}</div>
              <div className="text-[10px] text-[#63757a] truncate" title={fmtRiservaCriterio(config.riserva)}>
                {fmtRiservaCriterio(config.riserva)}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 2: Capitale disponibile / esaurimento */}
        <div
          data-testid="kpi-capitale-disponibile"
          className={`rounded-2xl border p-4 shadow-xs flex flex-col justify-between ${
            res.statoCopertura === "esaurito_prima_orizzonte"
              ? "border-rose-300 bg-rose-50/70"
              : res.statoCopertura === "coperto_sotto_riserva"
                ? "border-amber-300 bg-amber-50/60"
                : "border-[#dedbd2] bg-white"
          }`}
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              {isCapDisp ? "Capitale disponibile e tenuta" : "Capitale applicato al piano"}
            </div>
            <div className="mt-1 text-2xl font-black text-[#041a20] tabular-nums">
              {fmtEur(res.capitaleApplicatoNelGrafico)}
            </div>
            <div className="mt-1 text-[11px] font-medium">
              {!isCapDisp ? (
                res.meseEsaurimento === null ? (
                  <span className="inline-flex items-center gap-1 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Copre tutti i {res.orizzonteMesi} mesi con riserva
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-800">
                    <AlertTriangle className="w-3.5 h-3.5" /> Scoperto al mese {res.meseEsaurimento} (prima della raccolta)
                  </span>
                )
              ) : res.meseEsaurimento !== null ? (
                <span className="inline-flex items-center gap-1 text-rose-800 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" /> Esaurito al {fmtMeseLabel(res.meseEsaurimento, config.meseInizioPiano)}
                </span>
              ) : res.statoCopertura === "coperto_sotto_riserva" ? (
                <span className="text-amber-900">
                  Copre {res.orizzonteMesi} mesi, ma sotto riserva dal mese {res.primoMeseSottoRiserva}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Copre {res.orizzonteMesi} mesi con riserva
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <div className="text-[10px] text-[#63757a]">Mesi finanziati</div>
              <div className="font-bold text-[#041a20]">
                {res.mesiFinanziati} / {res.orizzonteMesi}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#63757a]">
                {isCapDisp ? "Capitale mancante (con ris.)" : "Cassa a fine periodo"}
              </div>
              <div className="font-bold text-[#041a20]">
                {isCapDisp ? fmtEur(res.capitaleAggiuntivoNecessario) : fmtEur(res.cassaFinale)}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Studi attivi, MRR e ARR */}
        <div
          data-testid="kpi-studi-mrr"
          className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              Studi attivi, MRR e ARR (al mese {res.meseValutazione})
            </div>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl font-black text-[#041a20]">{fmtNum(res.studiServitiFine, 1)}</span>
              <span className="text-xs font-medium text-[#63757a]">
                studi ({fmtNum(res.poltroneAttiveFine, 0)} poltrone)
              </span>
            </div>
            <div className="mt-1 text-[11px] text-[#4a5f64] tabular-nums">
              {fmtNum(res.clientiCommercialiFine, 1)} clienti commerciali · {fmtNum(res.pilotiAttiviFine, 0)} piloti
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <div className="text-[10px] text-[#63757a]">MRR mensile</div>
              <div className="font-bold text-[#09544d]">{fmtEur(res.mrrFine)}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#63757a]">ARR annualizzato</div>
              <div className="font-bold text-[#041a20]">{fmtEur(res.arrFine)}</div>
            </div>
          </div>
        </div>

        {/* KPI 4: Incassi, spese e saldo di cassa */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              Cassa nell'orizzonte (m1–m{res.orizzonteMesi})
            </div>
            <div className="mt-1 text-2xl font-black text-[#041a20] tabular-nums">{fmtEur(res.cassaFinale)}</div>
            <div className="mt-1 text-[11px] text-[#63757a]">
              Saldo di cassa finale (senza raccolta: {fmtEur(res.cassaSenzaCapitaleFinale)})
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <div className="text-[10px] text-[#63757a]">Incassi netti totali</div>
              <div className="font-bold text-emerald-800">{fmtEur(res.totaleIncassiNetti)}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#63757a]">Spese e imposte uscite</div>
              <div className="font-bold text-[#041a20]">{fmtEur(res.totaleUsciteLorde)}</div>
            </div>
          </div>
        </div>

        {/* KPI 5: Ricavi maturati, margini e risconti */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              Ricavi maturati e margine lordo
            </div>
            <div className="mt-1 text-2xl font-black text-[#041a20] tabular-nums">{fmtEur(res.totaleRicavi)}</div>
            <div className="mt-1 text-[11px] text-[#4a5f64] tabular-nums">
              Margine lordo: <strong>{fmtPct(res.margineLordoPct, 1)}</strong> ({fmtEur(res.totaleMargineLordo)})
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div>
              <div className="text-[10px] text-[#63757a]">EBITDA cumulato</div>
              <div className={`font-bold ${res.totaleEbitda >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                {fmtEur(res.totaleEbitda)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#63757a]">Risconti passivi fine m{res.orizzonteMesi}</div>
              <div className="font-bold text-[#041a20]">{fmtEur(res.riscontiPassiviFine)}</div>
            </div>
          </div>
        </div>

        {/* KPI 6: Pareggi */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#63757a]">
              Pareggi entro {res.orizzonteMesi} mesi
            </div>
            <div className="mt-2 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4a5f64]">Pareggio operativo (EBITDA):</span>
                <span
                  className={`font-bold ${res.pareggioEbitdaMese ? "text-emerald-800" : "text-[#63757a]"}`}
                >
                  {res.pareggioEbitdaMese ? `Mese ${res.pareggioEbitdaMese}` : `Non entro m${res.orizzonteMesi}`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4a5f64]">Pareggio cassa mensile:</span>
                <span
                  className={`font-bold ${res.pareggioCassaOperativaMese ? "text-emerald-800" : "text-[#63757a]"}`}
                >
                  {res.pareggioCassaOperativaMese
                    ? `Mese ${res.pareggioCassaOperativaMese}`
                    : `Non entro m${res.orizzonteMesi}`}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#eceae3] flex items-center justify-between text-xs tabular-nums">
            <span className="text-[10px] text-[#63757a]">Risultato netto cumulato</span>
            <span className={`font-bold ${res.totaleRisultatoNetto >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
              {fmtEur(res.totaleRisultatoNetto)}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================ GRAFICO CASSA + USO DEI FONDI */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-4">
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#041a20]">
                Andamento della cassa (mesi 1–{res.orizzonteMesi})
              </h3>
              <p className="text-[11px] text-[#63757a]">
                Usa esattamente il capitale ({fmtEur(res.capitaleApplicatoNelGrafico)}) e l’orizzonte selezionati.
              </p>
            </div>
            <span className="text-[11px] text-[#63757a] tabular-nums">
              {res.dataInizio} → {res.dataFine}
            </span>
          </div>
          <CashBalanceChart
            mensile={res.mensile}
            riserva={res.riservaSicurezza}
            meseLancio={res.meseLancio}
            meseEsaurimento={res.meseEsaurimento}
            capitaleApplicato={res.capitaleApplicatoNelGrafico}
          />
        </div>

        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Uso dei fondi per categoria</h3>
            <p className="text-[11px] text-[#63757a] mb-3">
              Uscite di cassa lorde cumulate nei {res.orizzonteMesi} mesi (IVA e imposte versate incluse).
            </p>
            <UseOfFundsChart usoFondi={res.usoFondi} totale={res.usoFondiTotaleUscite} />
          </div>
          <div className="mt-3 rounded-lg bg-[#f4f3ef] px-3 py-2 text-[11px] text-[#4a5f64]">
            <strong>Riconciliazione cassa:</strong> incassi ({fmtEur(res.totaleIncassiNetti)}) − uscite (
            {fmtEur(res.totaleUsciteLorde)}) = <strong>{fmtEur(res.cassaSenzaCapitaleFinale - config.cassaIniziale)}</strong>.
          </div>
        </div>
      </div>

      {/* ============================================================ GRAFICO INCASSI VS SPESE MENSILI */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs">
        <div className="mb-2">
          <h3 className="text-sm font-bold text-[#041a20]">Incassi mensili vs spese totali</h3>
          <p className="text-[11px] text-[#63757a]">
            Confronta ogni mese gli incassi effettivi (con pagamento annuale anticipato) e le uscite lorde complessive.
          </p>
        </div>
        <InflowsOutflowsChart mensile={res.mensile} />
      </div>

      {/* ============================================================ TABELLA MENSILE CONSULTABILE */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Tabella mensile dettagliata (mesi 1–{res.orizzonteMesi})</h3>
            <p className="text-[11px] text-[#63757a]">
              Ricavi maturati (competenza), incassi netti (cassa), risconti passivi, costi per categoria e saldo di cassa.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#dedbd2] bg-[#f4f3ef] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTableMode("sintesi")}
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  tableMode === "sintesi" ? "bg-white text-[#041a20] shadow-xs" : "text-[#63757a]"
                }`}
              >
                Sintesi
              </button>
              <button
                type="button"
                onClick={() => setTableMode("completa")}
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  tableMode === "completa" ? "bg-white text-[#041a20] shadow-xs" : "text-[#63757a]"
                }`}
              >
                Completa
              </button>
            </div>
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1 rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#041a20] hover:bg-[#f4f3ef]"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[440px] border border-[#eceae3] rounded-xl">
          <table className="w-full text-xs text-right tabular-nums border-collapse">
            <thead className="sticky top-0 z-10 bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
              <tr>
                <th className="text-left px-2.5 py-2 font-semibold sticky left-0 bg-[#f4f3ef]">Mese</th>
                <th className="px-2 py-2 font-semibold">Studi</th>
                <th className="px-2 py-2 font-semibold">Nuovi</th>
                <th className="px-2 py-2 font-semibold">MRR</th>
                <th className="px-2 py-2 font-semibold">Ricavi</th>
                <th className="px-2 py-2 font-semibold">Incassi</th>
                {tableMode === "completa" && (
                  <>
                    <th className="px-2 py-2 font-semibold">Risconti</th>
                    <th className="px-2 py-2 font-semibold">Servizio</th>
                    <th className="px-2 py-2 font-semibold">Founder</th>
                    <th className="px-2 py-2 font-semibold">Collab.</th>
                    <th className="px-2 py-2 font-semibold">Forn./Mkt</th>
                    <th className="px-2 py-2 font-semibold">Gest./Leg.</th>
                  </>
                )}
                <th className="px-2 py-2 font-semibold">Uscite</th>
                <th className="px-2 py-2 font-semibold">EBITDA</th>
                <th className="px-2 py-2 font-semibold">Flusso op.</th>
                <th className="px-2.5 py-2 font-semibold">Saldo cassa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae3]">
              {res.mensile.map((p) => (
                <tr
                  key={p.mese}
                  className={`hover:bg-[#f9f8f5] ${!p.finanziato ? "bg-rose-50/50 text-rose-900" : ""}`}
                >
                  <td className="text-left px-2.5 py-1.5 font-semibold sticky left-0 bg-inherit whitespace-nowrap">
                    m{p.mese} <span className="font-normal text-[#63757a]">{p.data}</span>
                  </td>
                  <td className="px-2 py-1.5">{fmtNum(p.studiServiti, 1)}</td>
                  <td className="px-2 py-1.5">{fmtNum(p.nuoviFirmatiTotali, 1)}</td>
                  <td className="px-2 py-1.5">{fmtEur(p.mrr)}</td>
                  <td className="px-2 py-1.5">{fmtEur(p.ricaviTotali)}</td>
                  <td className="px-2 py-1.5 text-emerald-800">{fmtEur(p.incassiNetti)}</td>
                  {tableMode === "completa" && (
                    <>
                      <td className="px-2 py-1.5 text-[#63757a]">{fmtEur(p.riscontiPassivi)}</td>
                      <td className="px-2 py-1.5">{fmtEur(p.costiCogs)}</td>
                      <td className="px-2 py-1.5">{fmtEur(p.costiFounder)}</td>
                      <td className="px-2 py-1.5">{fmtEur(p.costiCollaboratori)}</td>
                      <td className="px-2 py-1.5">{fmtEur(p.costiFornitoriMarketing)}</td>
                      <td className="px-2 py-1.5">{fmtEur(p.costiGestioneLegale + p.costiTecnologiaFissi)}</td>
                    </>
                  )}
                  <td className="px-2 py-1.5">{fmtEur(p.usciteLordeTotali)}</td>
                  <td className={`px-2 py-1.5 font-medium ${p.ebitda >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                    {fmtEur(p.ebitda)}
                  </td>
                  <td className={`px-2 py-1.5 ${p.flussoOperativo >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                    {fmtEur(p.flussoOperativo)}
                  </td>
                  <td className={`px-2.5 py-1.5 font-bold ${p.cassaConCapitale >= 0 ? "text-[#041a20]" : "text-rose-700"}`}>
                    {fmtEur(p.cassaConCapitale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
