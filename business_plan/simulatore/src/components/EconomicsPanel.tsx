import React from "react";
import { Loader2, Play, RefreshCw } from "lucide-react";
import type { SimConfig, SimSensitivityItem, SimSuccessResult } from "../engine/types";
import { fmtEur, fmtNum, fmtPct } from "../utils/format";
import { RevenueClientsChart, SensitivityTornado } from "./Charts";

interface EconomicsPanelProps {
  config: SimConfig;
  res: SimSuccessResult;
  sensitivity: SimSensitivityItem[] | null;
  sensitivityStale: boolean;
  sensitivityRunning: boolean;
  sensitivityElapsedMs: number | null;
  onRunSensitivity: () => void;
}

export const EconomicsPanel: React.FC<EconomicsPanelProps> = ({
  config,
  res,
  sensitivity,
  sensitivityStale,
  sensitivityRunning,
  sensitivityElapsedMs,
  onRunSensitivity,
}) => {
  // Aggregati canali (Modalità B)
  const totEmailUnici = res.mensile.reduce((s, p) => s + p.canali.emailContattiUnici, 0);
  const totEmailMsg = res.mensile.reduce((s, p) => s + p.canali.emailMessaggiInviati, 0);
  const totEmailDemo = res.mensile.reduce((s, p) => s + p.canali.emailDemo, 0);
  const totEmailFirm = res.mensile.reduce((s, p) => s + p.canali.emailFirmati, 0);
  const totEmailCosto = res.mensile.reduce((s, p) => s + p.canali.emailCosto, 0);
  const bacinoFine = res.mensile.length > 0 ? res.mensile[res.mensile.length - 1].canali.emailBacinoResiduo : 0;

  const totVisite = res.mensile.reduce((s, p) => s + p.canali.visiteEffettuate, 0);
  const totVisiteDemo = res.mensile.reduce((s, p) => s + p.canali.visiteDemo, 0);
  const totVisiteFirm = res.mensile.reduce((s, p) => s + p.canali.visiteFirmati, 0);
  const totVisiteCosto = res.mensile.reduce((s, p) => s + p.canali.visiteCosto, 0);

  const totPagCont = res.mensile.reduce((s, p) => s + p.canali.pagamentoContatti, 0);
  const totPagDemo = res.mensile.reduce((s, p) => s + p.canali.pagamentoDemo, 0);
  const totPagFirm = res.mensile.reduce((s, p) => s + p.canali.pagamentoFirmati, 0);
  const totPagCosto = res.mensile.reduce((s, p) => s + p.canali.pagamentoCosto, 0);

  const totRefSegn = res.mensile.reduce((s, p) => s + p.canali.referralSegnalazioni, 0);
  const totRefDemo = res.mensile.reduce((s, p) => s + p.canali.referralDemo, 0);
  const totRefFirm = res.mensile.reduce((s, p) => s + p.nuoviFirmatiReferral, 0);
  const totFirmati = res.mensile.reduce((s, p) => s + p.nuoviFirmatiTotali, 0);

  return (
    <div className="space-y-4">
      {/* ============================================================ GRAFICO RICAVI MATURATI VS INCASSI + CLIENTI */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs">
        <div className="mb-2">
          <h3 className="text-sm font-bold text-[#041a20]">Ricavi maturati, incassi e crescita clienti</h3>
          <p className="text-[11px] text-[#63757a]">
            Con il canone annuale anticipato gli incassi arrivano subito in cassa (IVA inclusa), mentre i ricavi maturano
            1/12 al mese nel conto economico.
          </p>
        </div>
        <RevenueClientsChart mensile={res.mensile} />
      </div>

      {/* ============================================================ CONTO ECONOMICO PER ANNO */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-[#041a20]">Conto economico per periodo (competenza, IVA esclusa)</h3>
          <p className="text-[11px] text-[#63757a]">
            Distinzione esplicita tra ricavi maturati, incassi netti, risconti passivi (servizio ancora da erogare) e
            risultato netto.
          </p>
        </div>

        <div className="overflow-x-auto border border-[#eceae3] rounded-xl">
          <table className="w-full text-xs text-right tabular-nums border-collapse">
            <thead className="bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
              <tr>
                <th className="text-left px-3 py-2 font-semibold">Voce</th>
                {res.annuale.map((a) => (
                  <th key={a.annoIndex} className="px-2.5 py-2 font-semibold whitespace-nowrap">
                    {a.etichetta}
                  </th>
                ))}
                <th className="px-3 py-2 font-bold text-[#041a20] whitespace-nowrap">Totale ({res.orizzonteMesi}m)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae3]">
              <tr>
                <td className="text-left px-3 py-1.5 font-semibold text-[#041a20]">Ricavi maturati totali</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5 font-semibold">
                    {fmtEur(a.ricaviTotali)}
                  </td>
                ))}
                <td className="px-3 py-1.5 font-bold">{fmtEur(res.totaleRicavi)}</td>
              </tr>
              <tr className="text-[#4a5f64]">
                <td className="text-left px-3 py-1.5 pl-6">di cui canoni gestionale</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    {fmtEur(a.ricaviCanoni)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  {fmtEur(res.annuale.reduce((s, a) => s + a.ricaviCanoni, 0))}
                </td>
              </tr>
              <tr className="text-[#4a5f64]">
                <td className="text-left px-3 py-1.5 pl-6">di cui servizi accessori / rifatturazioni</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    {fmtEur(a.ricaviAccessori)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  {fmtEur(res.annuale.reduce((s, a) => s + a.ricaviAccessori, 0))}
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Costi diretti del servizio (cloud, AI, connettori)</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.cogs)}
                  </td>
                ))}
                <td className="px-3 py-1.5">−{fmtEur(res.totaleCogs)}</td>
              </tr>
              <tr className="bg-[#f9f8f5] font-semibold">
                <td className="text-left px-3 py-1.5">Margine lordo (%)</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    {fmtEur(a.margineLordo)} <span className="text-[10px] text-[#63757a]">({fmtPct(a.margineLordoPct, 0)})</span>
                  </td>
                ))}
                <td className="px-3 py-1.5 font-bold">
                  {fmtEur(res.totaleMargineLordo)}{" "}
                  <span className="text-[10px] text-[#63757a]">({fmtPct(res.margineLordoPct, 0)})</span>
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Compensi founder</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.costiFounder)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  −{fmtEur(res.annuale.reduce((s, a) => s + a.costiFounder, 0))}
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Persone e collaboratori</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.costiCollaboratori)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  −{fmtEur(res.annuale.reduce((s, a) => s + a.costiCollaboratori, 0))}
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Fornitori e acquisizione</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.costiFornitoriMarketing)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  −{fmtEur(res.annuale.reduce((s, a) => s + a.costiFornitoriMarketing, 0))}
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Gestione aziendale, legale e test</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.costiGestioneLegale)}
                  </td>
                ))}
                <td className="px-3 py-1.5">
                  −{fmtEur(res.annuale.reduce((s, a) => s + a.costiGestioneLegale, 0))}
                </td>
              </tr>
              <tr className="bg-[#f4f3ef] font-bold">
                <td className="text-left px-3 py-1.5">EBITDA</td>
                {res.annuale.map((a) => (
                  <td
                    key={a.annoIndex}
                    className={`px-2.5 py-1.5 ${a.ebitda >= 0 ? "text-emerald-800" : "text-rose-700"}`}
                  >
                    {fmtEur(a.ebitda)}
                  </td>
                ))}
                <td className={`px-3 py-1.5 ${res.totaleEbitda >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                  {fmtEur(res.totaleEbitda)}
                </td>
              </tr>
              <tr>
                <td className="text-left px-3 py-1.5">Imposte (IRES + IRAP)</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    −{fmtEur(a.imposte)}
                  </td>
                ))}
                <td className="px-3 py-1.5">−{fmtEur(res.annuale.reduce((s, a) => s + a.imposte, 0))}</td>
              </tr>
              <tr className="font-bold">
                <td className="text-left px-3 py-1.5">Risultato netto</td>
                {res.annuale.map((a) => (
                  <td
                    key={a.annoIndex}
                    className={`px-2.5 py-1.5 ${a.risultatoNetto >= 0 ? "text-emerald-800" : "text-rose-700"}`}
                  >
                    {fmtEur(a.risultatoNetto)}
                  </td>
                ))}
                <td className={`px-3 py-1.5 ${res.totaleRisultatoNetto >= 0 ? "text-emerald-800" : "text-rose-700"}`}>
                  {fmtEur(res.totaleRisultatoNetto)}
                </td>
              </tr>
              <tr className="bg-[#eceae3]/50 text-[#4a5f64]">
                <td className="text-left px-3 py-1.5 font-semibold">Incassi netti di cassa (IVA inclusa)</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5 font-semibold text-emerald-800">
                    {fmtEur(a.incassiNetti)}
                  </td>
                ))}
                <td className="px-3 py-1.5 font-bold text-emerald-800">{fmtEur(res.totaleIncassiNetti)}</td>
              </tr>
              <tr className="text-[#4a5f64]">
                <td className="text-left px-3 py-1.5">Risconti passivi a fine periodo (canoni incassati da maturare)</td>
                {res.annuale.map((a) => (
                  <td key={a.annoIndex} className="px-2.5 py-1.5">
                    {fmtEur(a.riscontiPassiviFine)}
                  </td>
                ))}
                <td className="px-3 py-1.5 font-semibold">{fmtEur(res.riscontiPassiviFine)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================ DETTAGLIO ACQUISIZIONE & REFERRAL */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[#041a20]">
            Riepilogo acquisizione ({config.modalitaAcquisizione === "diretta" ? "Modalità A · Clienti diretti" : "Modalità B · Per canale"}) e referral
          </h3>
          <p className="text-[11px] text-[#63757a]">
            Nessun doppio conteggio: ogni nuovo studio è contato una sola volta.
          </p>
        </div>

        {config.modalitaAcquisizione === "canali" ? (
          <div className="overflow-x-auto border border-[#eceae3] rounded-xl">
            <table className="w-full text-xs text-right tabular-nums">
              <thead className="bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold">Canale</th>
                  <th className="px-2.5 py-2 font-semibold">Contatti unici / Visite</th>
                  <th className="px-2.5 py-2 font-semibold">Messaggi inviati</th>
                  <th className="px-2.5 py-2 font-semibold">Demo</th>
                  <th className="px-2.5 py-2 font-semibold">Contratti firmati</th>
                  <th className="px-3 py-2 font-semibold">Costo canale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceae3]">
                <tr>
                  <td className="text-left px-3 py-1.5 font-semibold">
                    Outreach email{" "}
                    <span className="font-normal text-[#63757a]">(bacino residuo: {fmtNum(bacinoFine)})</span>
                  </td>
                  <td className="px-2.5 py-1.5">{fmtNum(totEmailUnici)}</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totEmailMsg)}</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totEmailDemo, 1)}</td>
                  <td className="px-2.5 py-1.5 font-semibold">{fmtNum(totEmailFirm, 1)}</td>
                  <td className="px-3 py-1.5">{fmtEur(totEmailCosto)}</td>
                </tr>
                <tr>
                  <td className="text-left px-3 py-1.5 font-semibold">Visite dirette agli studi</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totVisite)}</td>
                  <td className="px-2.5 py-1.5">—</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totVisiteDemo, 1)}</td>
                  <td className="px-2.5 py-1.5 font-semibold">{fmtNum(totVisiteFirm, 1)}</td>
                  <td className="px-3 py-1.5">{fmtEur(totVisiteCosto)}</td>
                </tr>
                <tr>
                  <td className="text-left px-3 py-1.5 font-semibold">Canali a pagamento / eventi</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totPagCont)}</td>
                  <td className="px-2.5 py-1.5">—</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totPagDemo, 1)}</td>
                  <td className="px-2.5 py-1.5 font-semibold">{fmtNum(totPagFirm, 1)}</td>
                  <td className="px-3 py-1.5">{fmtEur(totPagCosto)}</td>
                </tr>
                <tr>
                  <td className="text-left px-3 py-1.5 font-semibold">Passaparola / Referral</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totRefSegn, 1)}</td>
                  <td className="px-2.5 py-1.5">—</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totRefDemo, 1)}</td>
                  <td className="px-2.5 py-1.5 font-semibold">{fmtNum(totRefFirm, 1)}</td>
                  <td className="px-3 py-1.5">0 € (sconto canone)</td>
                </tr>
                <tr className="bg-[#f4f3ef] font-bold">
                  <td className="text-left px-3 py-1.5">Totale contratti firmati ({res.orizzonteMesi}m)</td>
                  <td className="px-2.5 py-1.5">—</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totEmailMsg)}</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totEmailDemo + totVisiteDemo + totPagDemo + totRefDemo, 1)}</td>
                  <td className="px-2.5 py-1.5">{fmtNum(totFirmati, 1)}</td>
                  <td className="px-3 py-1.5">{fmtEur(totEmailCosto + totVisiteCosto + totPagCosto)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
            <div className="rounded-xl bg-[#f4f3ef] p-3">
              <div className="text-[11px] text-[#63757a]">Nuovi contratti firmati</div>
              <div className="text-base font-bold text-[#041a20]">{fmtNum(totFirmati, 1)}</div>
            </div>
            <div className="rounded-xl bg-[#f4f3ef] p-3">
              <div className="text-[11px] text-[#63757a]">Di cui da referral</div>
              <div className="text-base font-bold text-[#09544d]">{fmtNum(totRefFirm, 1)}</div>
            </div>
            <div className="rounded-xl bg-[#f4f3ef] p-3">
              <div className="text-[11px] text-[#63757a]">Sconti referral applicati</div>
              <div className="text-base font-bold text-[#041a20]">{fmtEur(res.totalePremiReferralUsati)}</div>
            </div>
            <div className="rounded-xl bg-[#f4f3ef] p-3">
              <div className="text-[11px] text-[#63757a]">Premi oltre tetto gratuità</div>
              <div className="text-base font-bold text-[#041a20]">{fmtNum(res.totalePremiReferralEsclusiTetto, 1)}</div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ SENSIBILITÀ SU RICHIESTA */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">
              Analisi di sensibilità ("Cosa succede se…") — su richiesta
            </h3>
            <p className="text-[11px] text-[#63757a]">
              Non viene rieseguita automaticamente a ogni modifica per mantenere l’interfaccia istantanea. Avviala quando
              vuoi confrontare ritardi di lancio, meno vendite o più spese.
            </p>
          </div>
          <button
            type="button"
            id="btn-run-sensitivity"
            disabled={sensitivityRunning}
            onClick={onRunSensitivity}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#09544d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0b3038] disabled:opacity-60"
          >
            {sensitivityRunning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Calcolo in corso…
              </>
            ) : sensitivity ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" /> Aggiorna sensibilità
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Calcola sensibilità (14 varianti)
              </>
            )}
          </button>
        </div>

        {sensitivity && sensitivityStale && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            Gli input sono cambiati dall’ultima analisi: clicca <strong>Aggiorna sensibilità</strong> per ricalcolare le
            varianti sui parametri correnti.
          </div>
        )}

        {sensitivity ? (
          <div className="space-y-4">
            <div className="text-[11px] text-[#63757a]">
              Variazione del <strong>capitale necessario</strong> su {res.orizzonteMesi} mesi rispetto allo scenario
              corrente ({fmtEur(res.capitaleNecessario)}).{" "}
              {sensitivityElapsedMs !== null && `Calcolata in ${Math.round(sensitivityElapsedMs)} ms.`}
            </div>
            <SensitivityTornado items={sensitivity} />

            <div className="overflow-x-auto border border-[#eceae3] rounded-xl">
              <table className="w-full text-xs text-right tabular-nums">
                <thead className="bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold">Variante</th>
                    <th className="px-2.5 py-2 font-semibold">Capitale nec.</th>
                    <th className="px-2.5 py-2 font-semibold">Delta capitale</th>
                    <th className="px-2.5 py-2 font-semibold">Clienti fine m{res.orizzonteMesi}</th>
                    <th className="px-2.5 py-2 font-semibold">MRR fine</th>
                    <th className="px-3 py-2 font-semibold">Pareggio EBITDA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceae3]">
                  {sensitivity.map((it) => (
                    <tr key={it.id} className="hover:bg-[#f9f8f5]">
                      <td className="text-left px-3 py-1.5 font-medium text-[#041a20]">{it.nome}</td>
                      <td className="px-2.5 py-1.5">{fmtEur(it.capitaleNecessario)}</td>
                      <td
                        className={`px-2.5 py-1.5 font-semibold ${
                          it.deltaCapitale > 0 ? "text-rose-700" : it.deltaCapitale < 0 ? "text-emerald-700" : "text-[#63757a]"
                        }`}
                      >
                        {it.deltaCapitale > 0 ? "+" : ""}
                        {fmtEur(it.deltaCapitale)}
                      </td>
                      <td className="px-2.5 py-1.5">{fmtNum(it.clientiFine, 1)}</td>
                      <td className="px-2.5 py-1.5">{fmtEur(it.mrrFine)}</td>
                      <td className="px-3 py-1.5">
                        {it.pareggioEbitda ? `Mese ${it.pareggioEbitda}` : "Non raggiunto"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#dedbd2] bg-[#f9f8f5] p-6 text-center text-xs text-[#63757a]">
            Clicca <strong>Calcola sensibilità</strong> per simulare 14 scenari alternativi (lancio +2/+4 mesi, vendite
            −50%/+50%, prezzo 70/110 €, pagamento mensile, AWS+Bedrock, compensi founder, spese impreviste).
          </div>
        )}
      </div>
    </div>
  );
};
