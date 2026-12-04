import React, { useMemo, useState } from "react";
import { CheckCircle2, Search, ShieldCheck, XCircle } from "lucide-react";
import { CATALOG_DATA } from "../engine/model";
import type { EvidenzaStato, SimSuccessResult } from "../engine/types";
import { EVIDENZA_BADGE } from "../utils/format";

export const SourcesPanel: React.FC<{ res: SimSuccessResult | null }> = ({ res }) => {
  const [query, setQuery] = useState("");
  const [tableFilter, setTableFilter] = useState("tutte");

  const tables = useMemo(() => {
    const set = new Set(CATALOG_DATA.costi.map((r) => r.tabella));
    return Array.from(set).sort();
  }, []);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_DATA.costi.filter((r) => {
      if (tableFilter !== "tutte" && r.tabella !== tableFilter) return false;
      if (!q) return true;
      return (
        r.voce.toLowerCase().includes(q) ||
        r.opzione.toLowerCase().includes(q) ||
        r.fonte.toLowerCase().includes(q) ||
        r.regola_note.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    });
  }, [query, tableFilter]);

  return (
    <div className="space-y-4">
      {/* 1. Riconciliazioni live */}
      {res && (
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#041a20] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#09544d]" /> Controlli automatici di coerenza
            </h3>
            <span className="text-xs font-semibold text-emerald-800">
              {res.riconciliazioni.filter((x) => x.ok).length}/{res.riconciliazioni.length} superati
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {res.riconciliazioni.map((r) => (
              <div
                key={r.id}
                className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                  r.ok ? "border-emerald-200 bg-emerald-50/50" : "border-rose-300 bg-rose-50"
                }`}
              >
                {r.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-[#041a20]">{r.nome}</div>
                  <div className="text-[11px] text-[#63757a]">{r.dettaglio}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Differenze intenzionali rispetto al vecchio modello (Excel e Python) */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-2.5">
        <h3 className="text-sm font-bold text-[#041a20]">
          Differenze intenzionali rispetto al vecchio modello (Excel e Python dei Passi 4–6)
        </h3>
        <p className="text-xs text-[#4a5f64] leading-relaxed">
          Questo simulatore è il <strong>modello operativo aggiornato</strong> di Toof. I file precedenti (
          <code>Toof_Business_Plan.xlsx</code>, <code>04_modello.py</code>, <code>05_modello.py</code>) restano in
          archivio storico e <strong>non sono equivalenti</strong> a questo simulatore per le seguenti assunzioni
          superate:
        </p>
        <div className="overflow-x-auto border border-[#eceae3] rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
              <tr>
                <th className="px-3 py-2 font-semibold">Tema</th>
                <th className="px-3 py-2 font-semibold">Vecchio modello (Excel / Python) — superato</th>
                <th className="px-3 py-2 font-semibold">Nuovo simulatore (aggiornato)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae3]">
              <tr>
                <td className="px-3 py-2 font-semibold">Mese di lancio</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Derivato automaticamente da vecchie stime di effort, 2,5 sviluppatori e 3 mesi di pilota (mese 9).
                </td>
                <td className="px-3 py-2">
                  Input diretto modificabile (ipotesi iniziale: <strong>mese 4</strong>), senza slittamenti automatici.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">Sviluppo e personale</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Assunzioni automatiche di sviluppatori, DevOps, data ops, assistenza e commerciali in base ai carichi.
                </td>
                <td className="px-3 py-2">
                  I 3 founder sviluppano con strumenti AI. Compensi founder separati + tabella libera{" "}
                  <strong>Persone e collaboratori</strong> (vuota = 0 €).
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">Marketing e canali</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Budget marketing fisso/variabile preimpostato; imbuto per canale bloccato da costo lead mancante.
                </td>
                <td className="px-3 py-2">
                  Budget commerciale liberamente azzerabile (0 €). Due modalità esclusive: diretta (modificabile mese
                  per mese) o per canale (email con bacino unici vs messaggi, visite dirette, pagati, referral).
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">Alternative tecniche</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Cambio provider o B2 attivava carichi SRE/MLOps e giornate esterne di sviluppo nascoste.
                </td>
                <td className="px-3 py-2">
                  Cloud, stack AI e connettori aggiornano solo i relativi costi di listino/consumo, senza aggiungere
                  personale o ritardi nascosti.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">Conformità e legali</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Polizza RC, DPO da 50 studi, pentest esterno e 28k € legali trattati come voci attive predefinite.
                </td>
                <td className="px-3 py-2">
                  Distingue obblighi verificati da misure prudenziali facoltative; nessun costo minimo imposto.
                </td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">Orizzonte e prestazioni</td>
                <td className="px-3 py-2 text-[#4a5f64]">
                  Calcolava sempre 60 mesi simulando singoli studi + 24 sensibilità automatiche a ogni modifica.
                </td>
                <td className="px-3 py-2">
                  Calcola solo l’orizzonte richiesto (12/18/24/36/60m) per coorti aggregate (&lt;5 ms anche con 5.000+
                  studi); sensibilità avviata su richiesta.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Requisiti normativi verificati vs misure prudenziali & Convenzioni referral */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-2 text-xs text-[#4a5f64] leading-relaxed">
          <h3 className="text-sm font-bold text-[#041a20]">Requisiti normativi verificati vs misure prudenziali</h3>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>
              <strong className="text-[#041a20]">Obblighi verificati:</strong> documentazione GDPR (informative artt. 13/14,
              nomina responsabile art. 28, registro art. 30), adempimenti fiscali/IVA Srl (DPR 633/1972, IRES 24%, IRAP
              3,9%, diritto camerale e vidimazione libri), esportabilità dati gratuita dal 12/01/2027 (Data Act Reg. UE
              2023/2854), requisiti fiscali dello studio (SDI/Sistema TS) gestiti via intermediario o WS diretto.
            </li>
            <li>
              <strong className="text-[#041a20]">D.Lgs. 211/2026 (responsabilità software):</strong> fonda la
              responsabilità per prodotto difettoso ma <strong>non impone</strong> una polizza assicurativa obbligatoria.
              La polizza RC prodotto è quindi un’opzione prudenziale attivabile.
            </li>
            <li>
              <strong className="text-[#041a20]">DPO e penetration test:</strong> il GDPR art. 37 non fissa una soglia
              numerica di studi per il DPO, e l’art. 32 richiede verifiche periodiche di sicurezza senza imporre un
              pentest esterno a data fissa. Entrambi sono voci opzionali configurabili.
            </li>
            <li>
              <strong className="text-[#041a20]">Residenza dati UE / HDS:</strong> Render/Supabase con proxy USA sono
              segnalati come non idonei a dati sanitari reali; OVH HDS, Scaleway HDS, AWS Milano e AWS Sovereign sono le
              alternative UE confrontabili.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-2 text-xs text-[#4a5f64] leading-relaxed">
          <h3 className="text-sm font-bold text-[#041a20]">Convenzioni commerciali, referral e contabili</h3>
          <ul className="list-disc pl-4 space-y-1.5">
            <li>
              <strong className="text-[#041a20]">Base commerciale:</strong> 89 €/poltrona/mese (IVA 22% esclusa),
              contratto annuale con pagamento anticipato. L’incasso entra subito in cassa (IVA inclusa); il ricavo
              matura 1/12 al mese nel conto economico, mentre la quota residua resta nei <em>risconti passivi</em>.
            </li>
            <li>
              <strong className="text-[#041a20]">Premio referral (1/3 per 12 mesi):</strong> equivale a 4 mensilità di
              canone per ogni nuovo studio presentato che diventa cliente. Con 3 presentati in 12 mesi mobili si
              raggiunge il tetto massimo del <strong>100% di gratuità del canone</strong> (mai credito negativo).
            </li>
            <li>
              <strong className="text-[#041a20]">Maturazione e utilizzo (espliciti):</strong> di default il premio
              matura al termine del periodo di prova del presentato (30 giorni) e viene scontato sulla fattura di rinnovo
              del presentatore (oppure su fatture successive o rimborso, a scelta nella sezione 2). Se il presentatore
              cessa prima di utilizzare il credito, questo decade (modificabile).
            </li>
            <li>
              <strong className="text-[#041a20]">Dati sconosciuti:</strong> nessun valore sconosciuto (es. GPU su cloud
              senza listino o prezzo add-on vuoto) diventa silenziosamente zero: il simulatore segnala chiaramente il
              dato mancante.
            </li>
          </ul>
        </div>
      </div>

      {/* 4. Legenda stato delle evidenze */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-2">
        <h3 className="text-sm font-bold text-[#041a20]">Come leggere le etichette dei campi</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {(Object.entries(EVIDENZA_BADGE) as Array<[EvidenzaStato, (typeof EVIDENZA_BADGE)[EvidenzaStato]]>).map(
            ([k, info]) => (
              <div key={k} className="rounded-lg border border-[#eceae3] p-2.5 space-y-1">
                <span className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${info.cls}`}>
                  {info.label}
                </span>
                <p className="text-[11px] text-[#4a5f64] leading-snug">{info.desc}</p>
              </div>
            ),
          )}
        </div>
      </div>

      {/* 5. Catalogo costi verificati/stimati (03_costi_dati.csv) */}
      <div className="rounded-2xl border border-[#dedbd2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#041a20]">
              Catalogo fonti costi tecnici e fiscali ({CATALOG_DATA.costi.length} voci da <code>03_costi_dati.csv</code>)
            </h3>
            <p className="text-[11px] text-[#63757a]">
              Unica sorgente dei listini cloud, AI, connettori, tariffe di incasso e aliquote usati dal simulatore.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#63757a] absolute left-2.5 top-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cerca fornitore, listino, fonte…"
                className="rounded-lg border border-[#dedbd2] pl-8 pr-2.5 py-1.5 text-xs w-56"
              />
            </div>
            <select
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              className="rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="tutte">Tutte le tabelle</option>
              {tables.map((t) => (
                <option key={t} value={t}>
                  Tabella {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[360px] border border-[#eceae3] rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="sticky top-0 bg-[#f4f3ef] text-[#4a5f64] text-[11px]">
              <tr>
                <th className="px-2.5 py-2 font-semibold">Tab.</th>
                <th className="px-2.5 py-2 font-semibold">Voce / Opzione</th>
                <th className="px-2.5 py-2 font-semibold text-right">Valore base</th>
                <th className="px-2.5 py-2 font-semibold">Unità</th>
                <th className="px-2.5 py-2 font-semibold">Fonte e data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae3]">
              {filteredRows.slice(0, 120).map((r, i) => (
                <tr key={`${r.id}_${i}`} className="hover:bg-[#f9f8f5]">
                  <td className="px-2.5 py-1.5 font-mono text-[11px] text-[#63757a]">{r.tabella}</td>
                  <td className="px-2.5 py-1.5">
                    <div className="font-medium text-[#041a20]">{r.voce}</div>
                    {(r.opzione || r.punto) && (
                      <div className="text-[10px] text-[#63757a]">
                        {[r.opzione, r.punto].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </td>
                  <td className="px-2.5 py-1.5 text-right font-semibold tabular-nums whitespace-nowrap">{r.base}</td>
                  <td className="px-2.5 py-1.5 text-[#63757a] whitespace-nowrap">{r.unita}</td>
                  <td className="px-2.5 py-1.5 text-[11px] text-[#4a5f64]">
                    {r.fonte} {r.data_fonte ? `(${r.data_fonte})` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredRows.length > 120 && (
          <div className="text-[11px] text-[#63757a]">
            Mostrate le prime 120 voci su {filteredRows.length}. Usa il filtro di ricerca per restringere i risultati.
          </div>
        )}
      </div>
    </div>
  );
};
