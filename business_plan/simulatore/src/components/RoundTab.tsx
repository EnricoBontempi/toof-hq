import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert, TrendingUp } from "lucide-react";
import type { ScenarioConfig, SensitivityItem, SimulationSuccess } from "../engine/simulatorApi";
import type { RiservaSpec, TrancheSpec } from "../engine/types";
import { fmtEur, fmtMeseLabel, fmtNum, fmtRiservaCriterio } from "../utils/format";
import { CashChart, SensitivityChart, UseOfFundsChart } from "./Charts";

interface RoundTabProps {
  config: ScenarioConfig;
  res: SimulationSuccess;
  sensitivity: SensitivityItem[];
  onChange: (updater: (prev: ScenarioConfig) => ScenarioConfig) => void;
}

export const RoundTab: React.FC<RoundTabProps> = ({ config, res, sensitivity, onChange }) => {
  const [usoPeriodo, setUsoPeriodo] = useState<string>("round");
  const r = res.round;
  const tranches = (res.resolvedP5.FIN_TRANCHE?.v as TrancheSpec[] | undefined) ?? [];
  const isCapDisp = res.fin.modo === "capitale_disponibile";

  const setHorizon = (h: number) =>
    onChange((prev) => ({
      ...prev,
      roundHorizon: Math.max(6, Math.min(res.H, h)),
    }));

  const setFinMode = (mode: "fabbisogno" | "capitale_disponibile") => {
    if (mode === "fabbisogno") {
      onChange((prev) => {
        const nextP5 = { ...prev.p5 };
        delete nextP5.FIN_TRANCHE;
        return { ...prev, p5: nextP5 };
      });
    } else {
      const defaultAmt = Math.round(r.capitale_necessario_orizzonte / 50_000) * 50_000 || 750_000;
      onChange((prev) => ({
        ...prev,
        p5: { ...prev.p5, FIN_TRANCHE: [{ mese: res.racc, eur: defaultAmt }] },
      }));
    }
  };

  const setFirstTranche = (patch: Partial<TrancheSpec>) => {
    const baseTr = tranches.length > 0 ? tranches : [{ mese: res.racc, eur: 750_000 }];
    const next = baseTr.map((x, idx) => (idx === 0 ? { ...x, ...patch } : x));
    onChange((prev) => ({ ...prev, p5: { ...prev.p5, FIN_TRANCHE: next } }));
  };

  const setRiservaCriterio = (spec: RiservaSpec) =>
    onChange((prev) => ({ ...prev, p5: { ...prev.p5, FIN_RISERVA: spec } }));

  const usoSelezionato =
    usoPeriodo === "round"
      ? r.uso_fondi_orizzonte
      : res.uso[usoPeriodo] ?? res.uso["fino al minimo di cassa"];

  return (
    <div className="space-y-5">
      {/* Controllo rapido Orizzonte del round + Modalità finanziamento + Riserva */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#041a20]">Orizzonte del round e capitale</h2>
            <p className="text-xs text-[#4a5f64] mt-0.5">
              Risultati condizionati allo scenario attivo (<strong>{config.nome}</strong> · configurazione{" "}
              <strong>{config.cfg}</strong>). Gli importi del round sono output di simulazione, non raccomandazioni
              automatiche.
            </p>
          </div>

          {/* Toggle Fabbisogno vs Capitale disponibile */}
          <div className="inline-flex rounded-lg border border-[#dedbd2] bg-[#f4f3ef] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setFinMode("fabbisogno")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                !isCapDisp ? "bg-[#041a20] text-white" : "text-[#4a5f64] hover:text-[#041a20]"
              }`}
            >
              Calcola fabbisogno
            </button>
            <button
              type="button"
              onClick={() => setFinMode("capitale_disponibile")}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                isCapDisp ? "bg-[#041a20] text-white" : "text-[#4a5f64] hover:text-[#041a20]"
              }`}
            >
              Capitale disponibile
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-[#ece9e2]">
          {/* Orizzonte del round */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#041a20]">Orizzonte del round</span>
              <span className="tabular-nums font-bold text-[#09544d]">
                {r.orizzonte_mesi} mesi (fino a {r.data_fine_orizzonte})
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[12, 18, 24, 36, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setHorizon(m)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors ${
                    r.orizzonte_mesi === m
                      ? "bg-[#09544d] text-white border-[#09544d]"
                      : "bg-white text-[#4a5f64] border-[#dedbd2] hover:bg-[#f4f3ef]"
                  }`}
                >
                  {m === 60 ? "60m (intero piano)" : `${m} mesi`}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={6}
              max={res.H}
              step={1}
              value={r.orizzonte_mesi}
              onChange={(e) => setHorizon(Number(e.target.value))}
              aria-label="Orizzonte del round in mesi"
              className="w-full"
            />
          </div>

          {/* Criterio riserva o Capitale disponibile */}
          {!isCapDisp ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#041a20]">Criterio riserva (non cumulabile)</span>
                <span className="text-[11px] text-[#63757a]">{fmtRiservaCriterio(r.criterio_riserva)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={r.criterio_riserva.criterio}
                  onChange={(e) => {
                    const c = e.target.value;
                    if (c === "mesi_uscite") setRiservaCriterio({ criterio: "mesi_uscite", mesi: 6 });
                    else if (c === "importo") setRiservaCriterio({ criterio: "importo", eur: 250_000 });
                    else setRiservaCriterio({ criterio: "margine_pct", pct: 0.2 });
                  }}
                  aria-label="Criterio di riserva"
                  className="rounded-md border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs flex-1"
                >
                  <option value="mesi_uscite">Mesi di uscite lorde medie (base 02/05)</option>
                  <option value="importo">Importo fisso (€)</option>
                  <option value="margine_pct">Margine % sul deficit (alternativa)</option>
                </select>
                {r.criterio_riserva.criterio === "mesi_uscite" && (
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min={0}
                      max={18}
                      value={r.criterio_riserva.mesi}
                      onChange={(e) => setRiservaCriterio({ criterio: "mesi_uscite", mesi: Math.max(0, Number(e.target.value)) })}
                      className="w-16 rounded border border-[#dedbd2] px-2 py-1 text-right tabular-nums"
                    />
                    <span className="text-[#63757a]">mesi</span>
                  </label>
                )}
                {r.criterio_riserva.criterio === "importo" && (
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min={0}
                      max={2000000}
                      step={25000}
                      value={r.criterio_riserva.eur}
                      onChange={(e) => setRiservaCriterio({ criterio: "importo", eur: Math.max(0, Number(e.target.value)) })}
                      className="w-28 rounded border border-[#dedbd2] px-2 py-1 text-right tabular-nums"
                    />
                    <span className="text-[#63757a]">€</span>
                  </label>
                )}
                {r.criterio_riserva.criterio === "margine_pct" && (
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(r.criterio_riserva.pct * 100)}
                      onChange={(e) => setRiservaCriterio({ criterio: "margine_pct", pct: Math.max(0, Number(e.target.value) / 100) })}
                      className="w-16 rounded border border-[#dedbd2] px-2 py-1 text-right tabular-nums"
                    />
                    <span className="text-[#63757a]">%</span>
                  </label>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#041a20]">Capitale disponibile (tranche 1)</span>
                <span className="tabular-nums font-bold text-[#09544d]">{fmtEur(r.capitale_disponibile_totale)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={10_000_000}
                  step={50_000}
                  value={tranches[0]?.eur ?? 750_000}
                  onChange={(e) => setFirstTranche({ eur: Math.max(0, Number(e.target.value)) })}
                  aria-label="Importo capitale disponibile"
                  className="w-32 rounded border border-[#dedbd2] px-2.5 py-1 text-xs text-right tabular-nums"
                />
                <label className="inline-flex items-center gap-1 text-xs text-[#4a5f64]">
                  al mese
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={tranches[0]?.mese ?? res.racc}
                    onChange={(e) => setFirstTranche({ mese: Math.max(1, Math.trunc(Number(e.target.value))) })}
                    aria-label="Mese di disponibilità del capitale"
                    className="w-14 rounded border border-[#dedbd2] px-2 py-1 text-right tabular-nums text-[#041a20]"
                  />
                </label>
                <div className="flex flex-wrap gap-1">
                  {[500_000, 750_000, 1_000_000, 1_500_000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setFirstTranche({ eur: v })}
                      className="rounded border border-[#dedbd2] px-1.5 py-0.5 text-[11px] tabular-nums hover:bg-[#f4f3ef]"
                    >
                      {fmtEur(v, true)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Avviso esplicito se capitale disponibile si esaurisce */}
      {isCapDisp && r.mese_esaurimento !== null && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
          <div>
            <div className="font-bold">
              Cassa negativa da {fmtMeseLabel(r.mese_esaurimento, res.cal_inizio)}: la proiezione oltre m{r.mesi_finanziati} non
              è finanziata.
            </div>
            <p className="mt-0.5 text-rose-800">
              I clienti, l’MRR e i traguardi sotto sono valutati al mese <strong>m{r.mese_valutazione}</strong> (ultimo mese
              coperto). Servono <strong>{fmtEur(r.capitale_aggiuntivo_per_orizzonte)}</strong> aggiuntivi per coprire
              l’orizzonte di {r.orizzonte_mesi} mesi con la riserva, o{" "}
              <strong>{fmtEur(res.fin.B_aggiuntivo ?? 0)}</strong> per l’intero piano (60 mesi).
            </p>
          </div>
        </div>
      )}

      {/* Hero KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {/* Card 1: Capitale necessario entro orizzonte */}
        <div className="rounded-2xl border border-[#09544d]/30 bg-[#041a20] text-white p-4 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#2de6c4] font-semibold">
              Capitale entro m{r.orizzonte_mesi}
            </div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums">{fmtEur(r.capitale_necessario_orizzonte)}</div>
            <div className="mt-1 text-[11px] text-[#a8bcbf] leading-snug">{r.etichetta_capitale}</div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/15 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#a8bcbf]">Deficit max (m{r.mese_minimo_orizzonte}):</span>
              <span className="font-semibold">{fmtEur(r.deficit_orizzonte)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a8bcbf]">Riserva ({r.criterio_riserva.criterio === "mesi_uscite" ? `${r.criterio_riserva.mesi}m` : r.criterio_riserva.criterio === "importo" ? "fissa" : `${Math.round(r.criterio_riserva.pct * 100)}%`}):</span>
              <span className="font-semibold text-[#2de6c4]">{fmtEur(r.riserva_orizzonte)}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Confronto con l'intero piano */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#63757a] font-semibold">
              Confronto intero piano (60m)
            </div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums text-[#041a20]">
              {fmtEur(r.capitale_intero_piano)}
            </div>
            <div className="mt-1 text-[11px] text-[#4a5f64]">
              {res.fin.brucia_a_fine_piano
                ? "Fabbisogno limitato a m60 (cassa operativa ancora negativa)"
                : `Minimo di piano a m${r.mese_minimo_intero_piano}`}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#ece9e2] space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#63757a]">Deficit 60m + Riserva 60m:</span>
              <span>
                {fmtEur(r.deficit_intero_piano, true)} + {fmtEur(r.riserva_intero_piano, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#63757a]">Residuo oltre m{r.orizzonte_mesi}:</span>
              <span className="font-semibold text-[#09544d]">
                {r.delta_vs_intero_piano > 1 ? `+${fmtEur(r.delta_vs_intero_piano)}` : "0 € (coperto)"}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Copertura & Runway */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#63757a] font-semibold">
              {isCapDisp ? "Copertura capitale disponibile" : "Tempistica e pareggi"}
            </div>
            {isCapDisp ? (
              <>
                <div className="mt-1.5 text-2xl font-bold tabular-nums text-[#041a20]">
                  {r.mesi_finanziati} mesi finanziati
                </div>
                <div className="mt-1 text-[11px] text-[#4a5f64]">
                  {r.mese_esaurimento
                    ? `Esaurimento a ${fmtMeseLabel(r.mese_esaurimento, res.cal_inizio)}`
                    : "Nessun esaurimento entro 60 mesi"}
                </div>
              </>
            ) : (
              <>
                <div className="mt-1.5 text-2xl font-bold tabular-nums text-[#041a20]">
                  {fmtMeseLabel(res.lancio, res.cal_inizio)}
                </div>
                <div className="mt-1 text-[11px] text-[#4a5f64]">
                  Lancio commerciale · M1: m{res.m1_fine} · Piloti: m{res.pil_inizio}
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#ece9e2] space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#63757a]">Pareggio cassa (12m):</span>
              <span className="font-semibold">{fmtMeseLabel(res.pareggio.cassa_12m, res.cal_inizio)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#63757a]">Pareggio EBITDA (3m):</span>
              <span className="font-semibold">{fmtMeseLabel(res.pareggio.ebitda_primo, res.cal_inizio)}</span>
            </div>
          </div>
        </div>

        {/* Card 4: Risultati al mese valutato */}
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-[#63757a] font-semibold">
              Risultati a m{r.mese_valutazione} {isCapDisp && r.mese_valutazione < r.orizzonte_mesi ? "(ultimo finanziato)" : ""}
            </div>
            <div className="mt-1.5 text-2xl font-bold tabular-nums text-[#041a20]">
              {fmtNum(r.studi_serviti)} studi
            </div>
            <div className="mt-1 text-[11px] text-[#4a5f64] tabular-nums">
              {fmtNum(r.clienti_commerciali)} commerciali · {fmtNum(r.studi_paganti)} con canone &gt; 0
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#ece9e2] space-y-1 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#63757a]">MRR / ARR:</span>
              <span className="font-semibold text-[#09544d]">
                {fmtEur(r.mrr, true)} / {fmtEur(r.arr, true)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#63757a]">Cassa a m{r.mese_valutazione}:</span>
              <span className="font-semibold">{fmtEur(r.cassa_a_scadenza)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Grafico Cassa, Zero e Riserva */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Andamento cassa, soglia zero e riserva</h3>
            <p className="text-xs text-[#63757a]">
              {isCapDisp
                ? `Curva con capitale disponibile (${fmtEur(r.capitale_disponibile_totale)}) rispetto al percorso senza raccolta.`
                : `Curva con capitale dell'intero piano (${fmtEur(res.fin.K)}) e marcatore verticale all'orizzonte round m${r.orizzonte_mesi}.`}
            </p>
          </div>
          <span className="text-[11px] text-[#63757a] tabular-nums">
            Riserva piano: <strong>{fmtEur(res.fin.riserva)}</strong> · Riserva m{r.orizzonte_mesi}:{" "}
            <strong>{fmtEur(r.riserva_orizzonte)}</strong>
          </span>
        </div>
        <CashChart
          mensile={res.mensile}
          riserva={res.fin.riserva}
          roundHorizon={r.orizzonte_mesi}
          meseEsaurimento={isCapDisp ? r.mese_esaurimento : null}
          primaryLabel={isCapDisp ? "Cassa con capitale disponibile" : "Cassa con fabbisogno piano (60m)"}
        />
      </section>

      {/* Uso dei fondi + Traguardi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Uso dei fondi */}
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#041a20]">Uso dei fondi (cassa)</h3>
              <p className="text-xs text-[#63757a]">Uscite lorde IVA inclusa per area e copertura da incassi.</p>
            </div>
            <select
              value={usoPeriodo}
              onChange={(e) => setUsoPeriodo(e.target.value)}
              aria-label="Periodo uso dei fondi"
              className="rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs"
            >
              <option value="round">Entro orizzonte round (m1–m{r.orizzonte_mesi})</option>
              <option value="fino al minimo di cassa">Fino al minimo di cassa (m1–m{res.fin.mese_minimo})</option>
              <option value="pre-lancio">Pre-lancio (m1–m{res.lancio - 1})</option>
              {res.annuale.map((a) => (
                <option key={a.anno} value={`A${a.anno}`}>
                  {a.etichetta}
                </option>
              ))}
            </select>
          </div>
          <UseOfFundsChart uso={usoSelezionato} />
        </section>

        {/* Traguardi */}
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#041a20]">Traguardi e capitale assorbito</h3>
            <p className="text-xs text-[#63757a]">
              Verifica quali traguardi rientrano nell’orizzonte m{r.orizzonte_mesi} e nel capitale finanziato.
            </p>
          </div>
          <div className="max-h-[340px] overflow-y-auto divide-y divide-[#ece9e2] text-xs">
            {r.traguardi.map((tr) => (
              <div key={tr.nome} className="py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {tr.stato === "raggiunto_nel_round" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                  {tr.stato === "oltre_orizzonte" && <Clock className="w-3.5 h-3.5 text-[#63757a] shrink-0" />}
                  {tr.stato === "non_finanziato" && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                  {tr.stato === "non_raggiunto" && <span className="w-3.5 h-3.5 text-center text-[#94a3b8] shrink-0">—</span>}
                  <span className="truncate text-[#041a20]">{tr.nome}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                  <span className="text-[#4a5f64] font-medium">
                    {tr.mese ? `m${tr.mese}` : "non ragg."}
                  </span>
                  <span className="w-16 text-right text-[#63757a]">
                    {tr.capitale_assorbito !== null ? fmtEur(Math.max(0, tr.capitale_assorbito), true) : "—"}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      tr.stato === "raggiunto_nel_round"
                        ? "bg-emerald-50 text-emerald-900"
                        : tr.stato === "non_finanziato"
                          ? "bg-rose-50 text-rose-800"
                          : "bg-[#f4f3ef] text-[#63757a]"
                    }`}
                  >
                    {tr.stato === "raggiunto_nel_round"
                      ? "Nel round"
                      : tr.stato === "non_finanziato"
                        ? "Non fin."
                        : tr.stato === "oltre_orizzonte"
                          ? "Oltre T"
                          : "—"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Leve che incidono di più (Mini Tornado) */}
      {sensitivity.length > 0 && (
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#09544d]" />
              <div>
                <h3 className="text-sm font-bold text-[#041a20]">Quali ipotesi incidono di più sul capitale</h3>
                <p className="text-xs text-[#63757a]">
                  Variazione di una leva alla volta sul piano corrente (rosso = aumenta il fabbisogno, verde = riduce il
                  fabbisogno).
                </p>
              </div>
            </div>
          </div>
          <SensitivityChart items={sensitivity} metric="piano" limit={8} />
        </section>
      )}
    </div>
  );
};
