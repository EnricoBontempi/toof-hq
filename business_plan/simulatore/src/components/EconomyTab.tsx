import React, { useState } from "react";
import type { SensitivityItem, SimulationSuccess } from "../engine/simulatorApi";
import { fmtEur, fmtMeseLabel, fmtNum, fmtPct } from "../utils/format";
import { ClientsMrrChart, PnlChart, SensitivityChart } from "./Charts";

interface EconomyTabProps {
  res: SimulationSuccess;
  sensitivity: SensitivityItem[];
}

export const EconomyTab: React.FC<EconomyTabProps> = ({ res, sensitivity }) => {
  const [refConv, setRefConv] = useState<"B" | "A">("B");
  const [sensMetric, setSensMetric] = useState<"piano" | "round">("piano");
  const [showMonthly, setShowMonthly] = useState(false);

  const last = res.mensile[res.mensile.length - 1];
  const a5 = res.annuale[res.annuale.length - 1];
  const totRicavi = res.annuale.reduce((a, r) => a + r.ricavi, 0);
  const totIncassi = res.annuale.reduce((a, r) => a + r.incassi_netti, 0);
  const totIvaVendite = res.annuale.reduce((a, r) => a + r.iva_vendite, 0);
  const totIvaVers = res.annuale.reduce((a, r) => a + r.versamenti_iva, 0);

  return (
    <div className="space-y-5">
      {/* Distinzione chiara: Popolazioni clienti & Ricavi vs Incassi vs IVA */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#63757a]">
            Clienti a fine piano (m{res.H})
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#041a20]">{fmtNum(last.studi_serviti)} serviti</div>
          <div className="mt-2 space-y-0.5 text-xs text-[#4a5f64] tabular-nums">
            <div className="flex justify-between">
              <span>Clienti commerciali (no piloti):</span>
              <strong>{fmtNum(last.clienti_commerciali)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Con canone positivo (&gt; 0 €):</span>
              <strong>{fmtNum(last.studi_paganti)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Gratuiti (referral / piloti):</span>
              <span>{fmtNum(last.studi_gratuiti)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#63757a]">
            Ricavi vs Incassi (60 mesi)
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#041a20]">{fmtEur(totRicavi, true)}</div>
          <div className="mt-2 space-y-0.5 text-xs text-[#4a5f64] tabular-nums">
            <div className="flex justify-between">
              <span>Incassi netti (IVA incl.):</span>
              <strong>{fmtEur(totIncassi, true)}</strong>
            </div>
            <div className="flex justify-between">
              <span>IVA vendite / versata:</span>
              <span>
                {fmtEur(totIvaVendite, true)} / {fmtEur(totIvaVers, true)}
              </span>
            </div>
            <div className="flex justify-between text-amber-800">
              <span>Risconti passivi fine piano:</span>
              <strong>{fmtEur(last.risconti_passivi, true)}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#63757a]">
            Redditività Anno 5
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#041a20]">{fmtEur(a5.ebitda, true)} EBITDA</div>
          <div className="mt-2 space-y-0.5 text-xs text-[#4a5f64] tabular-nums">
            <div className="flex justify-between">
              <span>Margine lordo (totale):</span>
              <strong>{fmtPct(a5.margine_lordo_pct)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Margine lordo (senza FEA pass-through):</span>
              <strong className="text-[#09544d]">{fmtPct(a5.margine_lordo_senza_fea_pct)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Risultato netto A5:</span>
              <strong>{fmtEur(a5.risultato_netto, true)}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#63757a]">
            Pareggi (economico e cassa)
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#09544d]">
            {res.pareggio.ebitda_primo ? `EBITDA m${res.pareggio.ebitda_primo}` : "EBITDA n.r."}
          </div>
          <div className="mt-2 space-y-0.5 text-xs text-[#4a5f64] tabular-nums">
            <div className="flex justify-between">
              <span>Cassa operativa 12m ≥ 0:</span>
              <strong>{fmtMeseLabel(res.pareggio.cassa_12m, res.cal_inizio)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Risultato netto (3m):</span>
              <span>{fmtMeseLabel(res.pareggio.netto_primo, res.cal_inizio)}</span>
            </div>
            <div className="flex justify-between">
              <span>MRR / ARR fine piano:</span>
              <strong>
                {fmtEur(last.mrr, true)} / {fmtEur(last.arr, true)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* Grafici Clienti & MRR + Conto Economico */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#041a20] mb-0.5">Clienti serviti, paganti ed MRR</h3>
          <p className="text-xs text-[#63757a] mb-3">
            Gli studi gratuiti (piloti e referral al 100%) restano fra gli studi serviti e generano utilizzo e costi.
          </p>
          <ClientsMrrChart mensile={res.mensile} roundHorizon={res.round.orizzonte_mesi} />
        </section>

        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[#041a20] mb-0.5">Ricavi, costi operativi, EBITDA e risultato netto</h3>
          <p className="text-xs text-[#63757a] mb-3">Competenza economica annuale (IVA esclusa). Gli anticipi annuali restano nei risconti.</p>
          <PnlChart annuale={res.annuale} />
        </section>
      </div>

      {/* Tabella Conto Economico & Flussi Annuali */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 overflow-x-auto">
        <h3 className="text-sm font-bold text-[#041a20] mb-1">Conto economico, incassi e IVA per anno</h3>
        <p className="text-xs text-[#63757a] mb-3">
          Importi in euro (IVA esclusa per conto economico; IVA inclusa per incassi netti).
        </p>
        <table className="w-full text-xs tabular-nums border-collapse">
          <thead>
            <tr className="border-b border-[#dedbd2] text-[#63757a]">
              <th className="py-2 pr-3 text-left font-semibold">Grandezza</th>
              {res.annuale.map((a) => (
                <th key={a.anno} className="py-2 px-2 text-right font-semibold">
                  {a.etichetta}
                </th>
              ))}
              <th className="py-2 pl-2 text-right font-semibold text-[#041a20]">Totale / Fine</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece9e2]">
            {(
              [
                ["Ricavi canoni (competenza, IVA escl.)", (a) => a.ricavi_canoni, "sum", false],
                ["Ricavi accessori (FEA/WA/Conserv/Mig)", (a) => a.ricavi_accessori, "sum", false],
                ["Ricavi totali", (a) => a.ricavi, "sum", true],
                ["COGS (infra, AI, connettori, FEA, assist.)", (a) => -a.cogs, "sum", false],
                ["Margine lordo", (a) => a.margine_lordo, "sum", true],
                ["Attivazione (onboarding)", (a) => -a.attivazione, "sum", false],
                ["Vendita e marketing", (a) => -a.vendita, "sum", false],
                ["Sviluppo (R&D)", (a) => -a.rnd, "sum", false],
                ["Generali e amministrative (incl. founder)", (a) => -a.gea, "sum", false],
                ["Legale e compliance", (a) => -a.compliance, "sum", false],
                ["Perdite su crediti", (a) => -a.perdite_crediti, "sum", false],
                ["EBITDA", (a) => a.ebitda, "sum", true],
                ["Ammortamenti e oneri finanziari", (a) => -(a.ammortamenti + a.oneri_finanziari), "sum", false],
                ["Imposte (IRES + IRAP)", (a) => -a.imposte, "sum", false],
                ["Risultato netto", (a) => a.risultato_netto, "sum", true],
                ["Fatturato netto emesso (IVA escl.)", (a) => a.fatturato_netto, "sum", false],
                ["Incassi netti da clienti (IVA inclusa)", (a) => a.incassi_netti, "sum", false],
                ["IVA vendite netta", (a) => a.iva_vendite, "sum", false],
                ["Versamenti IVA (regime)", (a) => a.versamenti_iva, "sum", false],
                ["Flusso operativo di cassa", (a) => a.flusso_operativo, "sum", true],
                ["Risconti passivi a fine anno", (a) => a.risconti_passivi_fine, "last", false],
                ["Cassa finale (con capitale)", (a) => a.cassa_fine, "last", true],
              ] as Array<[string, (a: (typeof res.annuale)[number]) => number, "sum" | "last", boolean]>
            ).map(([label, fn, agg, bold]) => {
              const tot = agg === "sum" ? res.annuale.reduce((acc, a) => acc + fn(a), 0) : fn(a5);
              return (
                <tr key={label} className={bold ? "bg-[#f9f8f5] font-semibold text-[#041a20]" : "text-[#4a5f64]"}>
                  <td className="py-1.5 pr-3 text-left">{label}</td>
                  {res.annuale.map((a) => {
                    const v = fn(a);
                    return (
                      <td key={a.anno} className={`py-1.5 px-2 text-right ${bold && v < 0 ? "text-rose-700" : ""}`}>
                        {fmtEur(v)}
                      </td>
                    );
                  })}
                  <td className={`py-1.5 pl-2 text-right font-semibold ${bold && tot < 0 ? "text-rose-700" : "text-[#041a20]"}`}>
                    {fmtEur(tot)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Unit Economics per Coorte */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 overflow-x-auto">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Unit economics per coorte (CAC, LTV e payback)</h3>
            <p className="text-xs text-[#63757a]">
              Stime dipendenti dalle ipotesi dello scenario (nessuno storico pagante). Stessa popolazione per CAC e LTV;
              riconciliazione K-19 attiva tra convenzione A e B.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-[#dedbd2] bg-[#f4f3ef] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setRefConv("B")}
              className={`rounded-md px-2.5 py-1 font-medium ${refConv === "B" ? "bg-[#09544d] text-white" : "text-[#4a5f64]"}`}
            >
              Conv. B (ricavi netti)
            </button>
            <button
              type="button"
              onClick={() => setRefConv("A")}
              className={`rounded-md px-2.5 py-1 font-medium ${refConv === "A" ? "bg-[#09544d] text-white" : "text-[#4a5f64]"}`}
            >
              Conv. A (premio nel CAC)
            </button>
          </div>
        </div>

        <table className="w-full text-xs tabular-nums border-collapse">
          <thead>
            <tr className="border-b border-[#dedbd2] text-[#63757a]">
              <th className="py-2 pr-2 text-left font-semibold">Coorte</th>
              <th className="py-2 px-2 text-right font-semibold">Studi</th>
              <th className="py-2 px-2 text-right font-semibold">CAC ({refConv})</th>
              <th className="py-2 px-2 text-right font-semibold">LTV marg.</th>
              <th className="py-2 px-2 text-right font-semibold">LTV ({refConv})</th>
              <th className="py-2 px-2 text-right font-semibold">LTV/CAC</th>
              <th className="py-2 px-2 text-right font-semibold">PB econ.</th>
              <th className="py-2 px-2 text-right font-semibold">PB cassa</th>
              <th className="py-2 px-2 text-right font-semibold">PB cassa+acc.</th>
              <th className="py-2 pl-2 text-left font-semibold">Tipo / Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece9e2]">
            {res.coorti.map((c) => {
              const cac = refConv === "B" ? c.cac_totale_B : c.cac_totale_A;
              const ltv = refConv === "B" ? c.ltv_B : c.ltv_A;
              const ratio = refConv === "B" ? c.ltv_cac_B : c.ltv_cac_A;
              const fmtPb = (v: number | null) =>
                c.cac_totale_B === null ? "n.d." : v === null ? "non ragg." : `${v} m`;
              return (
                <tr key={c.coorte} className="text-[#041a20]">
                  <td className="py-1.5 pr-2 font-semibold">{c.coorte}</td>
                  <td className="py-1.5 px-2 text-right">
                    {c.coorte === "in coda a fine piano" ? `${c.studi_firmati} firm.` : c.studi_iniziali}
                  </td>
                  <td className="py-1.5 px-2 text-right">{cac !== null ? fmtEur(cac) : "n.d."}</td>
                  <td className="py-1.5 px-2 text-right">{c.ltv_marginale !== null ? fmtEur(c.ltv_marginale) : "n.d."}</td>
                  <td className="py-1.5 px-2 text-right font-semibold">{ltv !== null ? fmtEur(ltv) : "n.d."}</td>
                  <td className="py-1.5 px-2 text-right font-semibold text-[#09544d]">
                    {ratio !== null ? `${ratio.toFixed(2)}×` : "n.d."}
                  </td>
                  <td className="py-1.5 px-2 text-right">{fmtPb(c.payback_economico_mesi)}</td>
                  <td className="py-1.5 px-2 text-right">{fmtPb(c.payback_cassa_mesi)}</td>
                  <td className="py-1.5 px-2 text-right">{fmtPb(c.payback_cassa_accantonamento_mesi)}</td>
                  <td className="py-1.5 pl-2 text-[11px] text-[#63757a]">
                    {c.ltv_tipo}
                    {refConv === "A" && c.premi_futuri_tot > 1 && (
                      <span className="ml-1 text-amber-800">
                        · premi futuri {fmtEur(c.premi_futuri_tot)} (fuori CAC A)
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Sensibilità completa */}
      {sensitivity.length > 0 && (
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#041a20]">Analisi di sensibilità (una variabile alla volta)</h3>
              <p className="text-xs text-[#63757a]">
                Ricalcolata dal vivo sullo scenario attivo (24 test univariati da 05_input.toml).
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#dedbd2] bg-[#f4f3ef] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSensMetric("piano")}
                className={`rounded-md px-2.5 py-1 font-medium ${sensMetric === "piano" ? "bg-[#041a20] text-white" : "text-[#4a5f64]"}`}
              >
                Capitale intero piano (60m)
              </button>
              <button
                type="button"
                onClick={() => setSensMetric("round")}
                className={`rounded-md px-2.5 py-1 font-medium ${sensMetric === "round" ? "bg-[#041a20] text-white" : "text-[#4a5f64]"}`}
              >
                Capitale orizzonte m{res.round.orizzonte_mesi}
              </button>
            </div>
          </div>
          <SensitivityChart items={sensitivity} metric={sensMetric} limit={16} />
        </section>
      )}

      {/* Saldi fine piano + Tabella mensile espandibile */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">Saldi patrimoniali e impegni a fine piano (m{res.H})</h3>
            <p className="text-xs text-[#63757a]">
              Il credito IVA non è cassa; i risconti passivi rappresentano servizio già fatturato da erogare.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMonthly(!showMonthly)}
            className="rounded-lg border border-[#09544d] px-3 py-1.5 text-xs font-semibold text-[#09544d] hover:bg-[#09544d]/5"
          >
            {showMonthly ? "Nascondi serie mensile (60 mesi)" : "Esplora serie mensile (60 mesi)"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs tabular-nums">
          {Object.entries(res.saldi_fine).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-2 rounded-lg bg-[#f9f8f5] px-3 py-2 border border-[#ece9e2]">
              <span className="text-[#4a5f64]">{k}</span>
              <span className="font-semibold text-[#041a20] shrink-0">
                {k.includes("FTE") ? fmtNum(v, 1) : fmtEur(v)}
              </span>
            </div>
          ))}
        </div>

        {showMonthly && (
          <div className="mt-4 overflow-x-auto max-h-[420px] border border-[#dedbd2] rounded-xl">
            <table className="w-full text-[11px] tabular-nums border-collapse">
              <thead className="sticky top-0 bg-[#f4f3ef] text-[#4a5f64] border-b border-[#dedbd2]">
                <tr>
                  <th className="py-1.5 px-2 text-left">Mese</th>
                  <th className="py-1.5 px-2 text-left">Data</th>
                  <th className="py-1.5 px-2 text-center">Fin.</th>
                  <th className="py-1.5 px-2 text-right">Serviti</th>
                  <th className="py-1.5 px-2 text-right">Comm.</th>
                  <th className="py-1.5 px-2 text-right">Paganti</th>
                  <th className="py-1.5 px-2 text-right">MRR</th>
                  <th className="py-1.5 px-2 text-right">Ricavi</th>
                  <th className="py-1.5 px-2 text-right">EBITDA</th>
                  <th className="py-1.5 px-2 text-right">Incassi</th>
                  <th className="py-1.5 px-2 text-right">Uscite lorde</th>
                  <th className="py-1.5 px-2 text-right">Cassa</th>
                  <th className="py-1.5 px-2 text-right">FTE</th>
                  <th className="py-1.5 px-2 text-left">Stack/Cloud</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ece9e2]">
                {res.mensile.map((p) => (
                  <tr key={p.mese} className={!p.finanziato ? "bg-rose-50/60" : p.mese === res.round.orizzonte_mesi ? "bg-[#14c9a8]/10 font-semibold" : ""}>
                    <td className="py-1 px-2 font-medium">m{p.mese}</td>
                    <td className="py-1 px-2 text-[#63757a]">{p.data}</td>
                    <td className="py-1 px-2 text-center">
                      {p.finanziato ? (
                        <span className="text-emerald-700 font-semibold">Sì</span>
                      ) : (
                        <span className="text-rose-700 font-semibold">No</span>
                      )}
                    </td>
                    <td className="py-1 px-2 text-right">{p.studi_serviti}</td>
                    <td className="py-1 px-2 text-right">{p.clienti_commerciali}</td>
                    <td className="py-1 px-2 text-right">{p.studi_paganti}</td>
                    <td className="py-1 px-2 text-right">{fmtEur(p.mrr)}</td>
                    <td className="py-1 px-2 text-right">{fmtEur(p.ricavi_totali)}</td>
                    <td className={`py-1 px-2 text-right ${p.ce_ebitda < 0 ? "text-rose-700" : "text-emerald-800"}`}>
                      {fmtEur(p.ce_ebitda)}
                    </td>
                    <td className="py-1 px-2 text-right">{fmtEur(p.incassi_netti)}</td>
                    <td className="py-1 px-2 text-right">{fmtEur(p.cf_uscite_lorde)}</td>
                    <td className={`py-1 px-2 text-right font-medium ${p.cf_cassa < 0 ? "text-rose-700" : ""}`}>
                      {fmtEur(p.cf_cassa)}
                    </td>
                    <td className="py-1 px-2 text-right">{p.fte_totale.toFixed(1)}</td>
                    <td className="py-1 px-2 text-[#63757a]">
                      {p.stack_ai} · {p.provider.replace("_HDS", "").replace("_MILANO", "")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
