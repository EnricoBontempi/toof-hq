import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { BP_DATA, type SimulationSuccess } from "../engine/simulatorApi";
import { NATURA_INFO } from "../utils/format";

interface SourcesTabProps {
  res: SimulationSuccess | null;
}

export const SourcesTab: React.FC<SourcesTabProps> = ({ res }) => {
  const [query, setQuery] = useState("");
  const [tabellaFilter, setTabellaFilter] = useState("TUTTE");

  const tabelle = useMemo(
    () => ["TUTTE", ...Array.from(new Set(BP_DATA.costi.map((r) => r.tabella)))],
    [],
  );

  const filteredCosti = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BP_DATA.costi.filter((r) => {
      if (tabellaFilter !== "TUTTE" && r.tabella !== tabellaFilter) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.voce.toLowerCase().includes(q) ||
        r.opzione.toLowerCase().includes(q) ||
        r.fonte.toLowerCase().includes(q)
      );
    });
  }, [query, tabellaFilter]);

  return (
    <div className="space-y-5">
      {/* Metodologia e regole del modello */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-[#041a20]">Fonti, metodologia e perimetro dei calcoli</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4a5f64] leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-semibold text-[#041a20]">Motore di calcolo (calcolo locale nel browser)</h3>
            <p>
              Tutti i calcoli sono eseguiti interamente nel browser in TypeScript, replicando passo per passo la logica
              mensile del modello finanziario approvato (simulazione per singolo studio, coorti, arrotondamento a resto
              cumulato e generatore pseudocasuale MT19937 riproducibile). Nessun dato viene inviato a servizi esterni.
            </p>
            <p>
              A differenza delle approssimazioni a valore atteso su foglio di calcolo, il motore assegna esplicitamente
              ogni premio referral al singolo presentatore, applicando il tetto su finestra mobile di 12 mesi, la coda
              dei crediti e le decadenze senza anticipare gli sconti nei casi intensi.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-[#041a20]">Regole, vincoli e limiti dichiarati</h3>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Inizio a gennaio:</strong> il piano ammette solo mesi di partenza a gennaio (anni di piano = anni
                solari per IVA trimestrale/mensile, tredicesima, CCIAA e imposte). Altri mesi vengono bloccati.
              </li>
              <li>
                <strong>Dati mancanti (DS):</strong> un dato mancante non viene mai sostituito silenziosamente con zero.
                Lo zero esplicito (<code>0S</code>) è distinto e visibile.
              </li>
              <li>
                <strong>Nessun apporto personale nella base</strong> (cassa iniziale 0 €, spese pre-raccolta vietate
                nella base).
              </li>
              <li>
                <strong>Orizzonte del round:</strong> un importo su 12/18/24/36 mesi senza pareggio non è mai presentato
                come capitale fino al pareggio; i clienti gratuiti (piloti e referral) generano sempre utilizzo e costi.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Legenda natura delle evidenze */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5">
        <h3 className="text-sm font-bold text-[#041a20] mb-3">Stato dell’evidenza degli input</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          {Object.entries(NATURA_INFO).map(([k, info]) => (
            <div key={k} className="flex items-start gap-2 rounded-lg border border-[#ece9e2] bg-[#f9f8f5] p-2.5">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold border shrink-0 ${info.tone}`}>
                {info.label}
              </span>
              <span className="text-[#4a5f64] leading-snug">{info.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Controlli e riconciliazioni dal vivo */}
      {res && (
        <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#09544d]" />
              <h3 className="text-sm font-bold text-[#041a20]">
                Riconciliazioni interne e controlli sullo scenario attivo
              </h3>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 tabular-nums">
              {res.controlli_m4.length} commerciali + {res.controlli_m5.length} finanziarie superate
            </span>
          </div>

          {res.non_realizzabile.length > 0 && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-700" /> Combinazione non realizzabile ({res.non_realizzabile.length})
              </div>
              {res.non_realizzabile.map((msg, i) => (
                <div key={i}>• {msg}</div>
              ))}
            </div>
          )}

          {res.avvisi.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 space-y-1">
              <div className="font-semibold">Avvisi informativi ({res.avvisi.length})</div>
              {Array.from(new Set(res.avvisi)).map((msg, i) => (
                <div key={i}>• {msg}</div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto text-[11px]">
            {res.controlli_m5.map((c) => (
              <div key={c} className="flex items-center gap-1.5 text-[#4a5f64]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="truncate">{c}</span>
              </div>
            ))}
            {res.controlli_m4.map((c) => (
              <div key={c.nome} className="flex items-center gap-1.5 text-[#4a5f64]">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span className="truncate">{c.nome}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tabella autorevole dei costi (03_costi_dati.csv) */}
      <section className="rounded-2xl border border-[#dedbd2] bg-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">
              Parametri di costo e listini (da <code>03_costi_dati.csv</code>)
            </h3>
            <p className="text-xs text-[#63757a]">
              Fonte unica sincronizzata in build ({BP_DATA.costi.length} righe, nessun listino duplicato a mano).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={tabellaFilter}
              onChange={(e) => setTabellaFilter(e.target.value)}
              aria-label="Filtra per tabella costi"
              className="rounded-lg border border-[#dedbd2] bg-white px-2 py-1 text-xs"
            >
              {tabelle.map((t) => (
                <option key={t} value={t}>
                  {t === "TUTTE" ? "Tutte le tabelle (T1–T12)" : t}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#63757a] absolute left-2.5 top-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cerca voce, ID o fonte…"
                className="rounded-lg border border-[#dedbd2] pl-8 pr-2.5 py-1 text-xs w-52"
              />
            </div>
          </div>
        </div>

        <div className="max-h-[380px] overflow-auto border border-[#ece9e2] rounded-xl">
          <table className="w-full text-[11px] border-collapse">
            <thead className="sticky top-0 bg-[#f4f3ef] text-[#4a5f64] border-b border-[#dedbd2]">
              <tr>
                <th className="py-1.5 px-2 text-left">ID</th>
                <th className="py-1.5 px-2 text-left">Tab.</th>
                <th className="py-1.5 px-2 text-left">Opzione / Punto</th>
                <th className="py-1.5 px-2 text-right">Base</th>
                <th className="py-1.5 px-2 text-left">Unità</th>
                <th className="py-1.5 px-2 text-center">Nat.</th>
                <th className="py-1.5 px-2 text-left">Fonte e data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece9e2]">
              {filteredCosti.slice(0, 180).map((r, i) => (
                <tr key={`${r.id}-${r.opzione}-${r.punto}-${i}`} className="hover:bg-[#f9f8f5]">
                  <td className="py-1.5 px-2 font-mono text-[10px] text-[#09544d]">{r.id}</td>
                  <td className="py-1.5 px-2 text-[#63757a]">{r.tabella}</td>
                  <td className="py-1.5 px-2 text-[#041a20]">
                    {[r.opzione, r.punto].filter(Boolean).join(" · ") || r.voce.slice(0, 60)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-semibold tabular-nums">{r.base || "—"}</td>
                  <td className="py-1.5 px-2 text-[#63757a]">{r.unita}</td>
                  <td className="py-1.5 px-2 text-center font-semibold">{r.natura}</td>
                  <td className="py-1.5 px-2 text-[#63757a]">
                    {r.fonte} {r.data_fonte ? `(${r.data_fonte})` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCosti.length > 180 && (
            <div className="p-2 text-center text-[11px] text-[#63757a] bg-[#f9f8f5]">
              Mostrate 180 righe su {filteredCosti.length}. Usa il filtro o la ricerca per restringere.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
