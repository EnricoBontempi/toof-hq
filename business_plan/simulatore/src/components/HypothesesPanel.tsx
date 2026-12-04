import React, { useState } from "react";
import { ChevronDown, ChevronRight, RotateCcw, SlidersHorizontal } from "lucide-react";
import { BP_DATA, type ScenarioConfig, getResolvedInputs } from "../engine/simulatorApi";
import type { ContrattoSpec, RampaSpec, RiservaSpec, TrancheSpec } from "../engine/types";
import { NATURA_INFO } from "../utils/format";

interface HypothesesPanelProps {
  config: ScenarioConfig;
  onChange: (updater: (prev: ScenarioConfig) => ScenarioConfig) => void;
  onReset: () => void;
}

const Badge: React.FC<{ natura: string }> = ({ natura }) => {
  const info = NATURA_INFO[natura] ?? { label: natura, desc: natura, tone: "bg-stone-100 text-stone-700 border-stone-300" };
  return (
    <span
      title={info.desc}
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold border leading-none cursor-help ${info.tone}`}
    >
      {info.label}
    </span>
  );
};

interface FieldWrapProps {
  label: string;
  unit?: string;
  desc?: string;
  natura: string;
  modified?: boolean;
  onMarkDs?: () => void;
  isDs?: boolean;
  children: React.ReactNode;
}

const FieldWrap: React.FC<FieldWrapProps> = ({
  label,
  unit,
  desc,
  natura,
  modified,
  onMarkDs,
  isDs,
  children,
}) => (
  <div className={`space-y-1 py-2 border-b border-[#ece9e2] last:border-b-0 ${modified ? "bg-[#14c9a8]/5 -mx-2 px-2 rounded" : ""}`}>
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-[#041a20]">{label}</span>
          {unit && <span className="text-[10px] text-[#63757a]">({unit})</span>}
        </div>
        {desc && <p className="text-[11px] text-[#63757a] leading-snug mt-0.5">{desc}</p>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {onMarkDs && !isDs && (
          <button
            type="button"
            onClick={onMarkDs}
            title="Imposta come dato mancante (DS) per verificare il blocco dei risultati dipendenti"
            className="text-[10px] text-[#63757a] hover:text-rose-700 underline decoration-dotted px-1"
          >
            DS
          </button>
        )}
        <Badge natura={isDs ? "DS" : natura} />
      </div>
    </div>
    <div>{children}</div>
  </div>
);

const Accordion: React.FC<{
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, subtitle, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-[#dedbd2] bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#f9f8f5] transition-colors"
      >
        <div>
          <div className="text-xs font-semibold text-[#041a20]">{title}</div>
          {subtitle && <div className="text-[11px] text-[#63757a]">{subtitle}</div>}
        </div>
        {open ? <ChevronDown className="w-4 h-4 text-[#4a5f64] shrink-0" /> : <ChevronRight className="w-4 h-4 text-[#4a5f64] shrink-0" />}
      </button>
      {open && <div className="px-3.5 pb-3 pt-1 border-t border-[#ece9e2]">{children}</div>}
    </div>
  );
};

export const HypothesesPanel: React.FC<HypothesesPanelProps> = ({ config, onChange, onReset }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const resolved = getResolvedInputs(config);

  const p4v = <T,>(k: string): T => resolved.p4[k]?.v as T;
  const p4n = (k: string): string => resolved.p4[k]?.n ?? "P";
  const p5v = <T,>(k: string): T => resolved.p5[k]?.v as T;
  const p5n = (k: string): string => resolved.p5[k]?.n ?? "P";

  const isDs4 = (k: string) => resolved.p4[k]?.n === "DS" || resolved.p4[k]?.v === "DS" || resolved.p4[k]?.v === undefined;
  const isDs5 = (k: string) => resolved.p5[k]?.n === "DS" || resolved.p5[k]?.v === "DS" || resolved.p5[k]?.v === undefined;

  const setP4 = (k: string, val: unknown) =>
    onChange((prev) => ({
      ...prev,
      nome: prev.id.startsWith("preset_") ? "Personalizzato" : prev.nome,
      id: prev.id.startsWith("preset_") ? "custom_active" : prev.id,
      p4: { ...prev.p4, [k]: val },
    }));

  const setP5 = (k: string, val: unknown) =>
    onChange((prev) => ({
      ...prev,
      nome: prev.id.startsWith("preset_") ? "Personalizzato" : prev.nome,
      id: prev.id.startsWith("preset_") ? "custom_active" : prev.id,
      p5: { ...prev.p5, [k]: val },
    }));

  const setCfg = (cfg: string) =>
    onChange((prev) => {
      // Clear overrides on fields controlled by cfg so preset cfg applies cleanly
      const nextP5 = { ...prev.p5 };
      const nextP4 = { ...prev.p4 };
      delete nextP5.TEC_CLOUD;
      delete nextP5.TEC_AI_PIANO;
      delete nextP5.TEC_FISCALE_WS_DAL;
      delete nextP5.TEC_CAMBIO;
      delete nextP4.SRV_FEA_WHOLESALE_DAL;
      return {
        ...prev,
        cfg,
        p4: nextP4,
        p5: nextP5,
      };
    });

  // Derived helpers for compound controls
  const rampa = p4v<RampaSpec>("ACQ_RAMPA") ?? { inizio: 9, iniziale: 4, crescita: 0.06, tetto: 50 };
  const mix = p4v<Record<string, number>>("CLI_MIX") ?? { "1": 0.26, "2": 0.59, "3": 0.15 };
  const conMix = p4v<ContrattoSpec[]>("CON_MIX") ?? [
    { id: "12m_annuale", durata: 12, fatturazione: 12, scadenza: "anticipata", maggiorazione: 0, quota: 1 },
  ];
  const curCon = conMix[0];
  const refSconto = p4v<{ pct: number; mesi: number }>("REF_SCONTO") ?? { pct: 1 / 3, mesi: 12 };
  const riservaSpec = p5v<RiservaSpec>("FIN_RISERVA") ?? { criterio: "mesi_uscite", mesi: 6 };
  const tranches = p5v<TrancheSpec[]>("FIN_TRANCHE") ?? [];
  const aiPiano = p5v<Array<[number | string, string]>>("TEC_AI_PIANO") ?? [[1, "A2"], ["lancio", "B1"]];
  const cambioSpec = p5v<"nessuno" | { mese: number; destinazione: string }>("TEC_CAMBIO") ?? "nessuno";
  const copSvi = p5v<Array<{ quote: Record<string, number> }>>("COP_SVILUPPO") ?? [{ quote: { "full-stack senior": 1 } }];
  const sviMode =
    copSvi[0]?.quote?.esterna === 1
      ? "esterna"
      : copSvi[0]?.quote?.founder === 1
        ? "founder"
        : copSvi[0]?.quote?.non_retribuita === 1
          ? "non_retribuita"
          : "interna";

  const modifiedCount = Object.keys(config.p4).length + Object.keys(config.p5).length + (config.cfg !== "cfg_a" ? 1 : 0);

  const setMixKey = (key: "1" | "2" | "3", newPct: number) => {
    const val = Math.max(0, Math.min(1, newPct / 100));
    const others = (["1", "2", "3"] as const).filter((k) => k !== key);
    const rem = 1 - val;
    const oldSum = (mix[others[0]] ?? 0) + (mix[others[1]] ?? 0);
    const next: Record<string, number> = { ...mix, [key]: val };
    if (oldSum > 1e-6) {
      next[others[0]] = Number(((mix[others[0]] / oldSum) * rem).toFixed(4));
      next[others[1]] = Number((1 - val - next[others[0]]).toFixed(4));
    } else {
      next[others[0]] = Number((rem / 2).toFixed(4));
      next[others[1]] = Number((1 - val - next[others[0]]).toFixed(4));
    }
    setP4("CLI_MIX", next);
  };

  const applyContractPreset = (preset: string) => {
    if (preset === "12m_annuale") {
      setP4("CON_MIX", [{ id: "12m_annuale", durata: 12, fatturazione: 12, scadenza: "anticipata", maggiorazione: 0, quota: 1 }]);
    } else if (preset === "12m_trimestrale") {
      setP4("CON_MIX", [{ id: "12m_trimestrale", durata: 12, fatturazione: 3, scadenza: "anticipata", maggiorazione: 0, quota: 1 }]);
    } else if (preset === "12m_mensile") {
      setP4("CON_MIX", [{ id: "12m_mensile", durata: 12, fatturazione: 1, scadenza: "anticipata", maggiorazione: 0, quota: 1 }]);
    } else if (preset === "1m_mensile") {
      setP4("CON_MIX", [{ id: "1m_mensile", durata: 1, fatturazione: 1, scadenza: "anticipata", maggiorazione: 0, quota: 1 }]);
    } else if (preset === "24m_annuale") {
      setP4("CON_MIX", [{ id: "24m_annuale", durata: 24, fatturazione: 12, scadenza: "anticipata", maggiorazione: 0, quota: 1 }]);
    }
  };

  const contractPresetValue =
    curCon.durata === 12 && curCon.fatturazione === 12
      ? "12m_annuale"
      : curCon.durata === 12 && curCon.fatturazione === 3
        ? "12m_trimestrale"
        : curCon.durata === 12 && curCon.fatturazione === 1
          ? "12m_mensile"
          : curCon.durata === 1
            ? "1m_mensile"
            : "24m_annuale";

  const applySviMode = (mode: string) => {
    if (mode === "interna") {
      onChange((prev) => ({
        ...prev,
        p5: {
          ...prev.p5,
          COP_SVILUPPO: [{ quote: { "full-stack senior": 1.0 } }],
          FON_CAPACITA_FTE: 0,
          FON_IMPUTAZIONE: { gea: 1.0 },
        },
      }));
    } else if (mode === "esterna") {
      onChange((prev) => ({
        ...prev,
        p5: {
          ...prev.p5,
          COP_SVILUPPO: [{ quote: { esterna: 1.0 } }],
          FON_CAPACITA_FTE: 0,
        },
      }));
    } else if (mode === "founder") {
      onChange((prev) => ({
        ...prev,
        p5: {
          ...prev.p5,
          COP_SVILUPPO: [{ quote: { founder: 1.0 } }],
          FON_CAPACITA_FTE: 1.0,
          FON_IMPUTAZIONE: { rnd: 1.0 },
        },
      }));
    } else if (mode === "non_retribuita") {
      onChange((prev) => ({
        ...prev,
        p5: {
          ...prev.p5,
          COP_SVILUPPO: [{ quote: { non_retribuita: 1.0 } }],
          RIS_NON_RETRIB_ORE: [[1, 600]],
        },
      }));
    }
  };

  return (
    <aside className="space-y-3" aria-label="Pannello ipotesi">
      {/* Header */}
      <div className="rounded-xl border border-[#dedbd2] bg-white p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#09544d]" />
            <h2 className="text-sm font-bold text-[#041a20]">Ipotesi del modello</h2>
          </div>
          {modifiedCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md border border-[#dedbd2] px-2 py-1 text-[11px] font-medium text-[#4a5f64] hover:bg-[#f4f3ef] hover:text-[#041a20]"
            >
              <RotateCcw className="w-3 h-3" /> Ripristina ({modifiedCount})
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-[#63757a]">
          Ogni modifica ricalcola in tempo reale il motore mensile (60 mesi, 39 riconciliazioni). Passa il cursore sulle
          sigle (<strong className="text-[#4a5f64]">V, S, R, P, PROP, ILL, DV</strong>) per leggere lo stato dell’evidenza.
        </p>
      </div>

      {/* PANNELLO SEMPLICE: LEVE PRINCIPALI */}
      <div className="rounded-xl border border-[#dedbd2] bg-white p-3.5 space-y-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#09544d] mb-1">Leve principali</div>

        {/* Prezzo */}
        <FieldWrap
          label="Prezzo per poltrona"
          unit="€/mese IVA escl."
          desc="Canone base mensile per riunito fisico (base roadmap: 89 €)."
          natura={p4n("PRZ_POLTRONA")}
          modified={"PRZ_POLTRONA" in config.p4}
        >
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={50}
              max={160}
              step={1}
              value={Number(p4v("PRZ_POLTRONA") ?? 89)}
              onChange={(e) => setP4("PRZ_POLTRONA", Number(e.target.value))}
              aria-label="Prezzo per poltrona"
              className="flex-1"
            />
            <input
              type="number"
              min={10}
              max={500}
              value={Number(p4v("PRZ_POLTRONA") ?? 89)}
              onChange={(e) => setP4("PRZ_POLTRONA", Number(e.target.value))}
              className="w-16 rounded border border-[#dedbd2] px-2 py-1 text-xs text-right tabular-nums"
            />
          </div>
        </FieldWrap>

        {/* Contratto & fatturazione */}
        <FieldWrap
          label="Contratto e fatturazione"
          desc="Durata dell'impegno separata dalla periodicità di incasso."
          natura={p4n("CON_MIX")}
          modified={"CON_MIX" in config.p4}
        >
          <select
            value={contractPresetValue}
            onChange={(e) => applyContractPreset(e.target.value)}
            aria-label="Contratto e fatturazione"
            className="w-full rounded border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs text-[#041a20]"
          >
            <option value="12m_annuale">Impegno 12 mesi · fatturazione annuale anticipata</option>
            <option value="12m_trimestrale">Impegno 12 mesi · fatturazione trimestrale</option>
            <option value="12m_mensile">Impegno 12 mesi · fatturazione mensile</option>
            <option value="1m_mensile">Impegno 1 mese · fatturazione mensile</option>
            <option value="24m_annuale">Impegno 24 mesi · fatturazione annuale</option>
          </select>
        </FieldWrap>

        {/* Metodo d'incasso */}
        <FieldWrap
          label="Metodo d’incasso"
          desc="SDD 0,35 €/incasso · Carta 1,5% + 0,25 € · Bonifico 0 €."
          natura={p5n("INC_METODO")}
          modified={"INC_METODO" in config.p5}
        >
          <div className="grid grid-cols-3 gap-1">
            {(["SDD", "carta", "bonifico"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setP5("INC_METODO", m)}
                className={`rounded border px-2 py-1 text-xs font-medium capitalize transition-colors ${
                  p5v("INC_METODO") === m
                    ? "bg-[#09544d] text-white border-[#09544d]"
                    : "bg-white text-[#4a5f64] border-[#dedbd2] hover:bg-[#f4f3ef]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </FieldWrap>

        {/* Acquisizioni (rampa) */}
        <FieldWrap
          label="Nuove firme al lancio / tetto"
          unit="studi/mese"
          desc="Rampa illustrativa: firme iniziali, crescita mensile e tetto mensile."
          natura={p4n("ACQ_RAMPA")}
          modified={"ACQ_RAMPA" in config.p4}
        >
          <div className="grid grid-cols-3 gap-1.5">
            <label className="text-[10px] text-[#63757a]">
              Iniziali
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={rampa.iniziale}
                onChange={(e) => setP4("ACQ_RAMPA", { ...rampa, iniziale: Math.max(0, Number(e.target.value)) })}
                className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums text-[#041a20]"
              />
            </label>
            <label className="text-[10px] text-[#63757a]">
              Cresc./m %
              <input
                type="number"
                min={0}
                max={40}
                step={1}
                value={Number((rampa.crescita * 100).toFixed(1))}
                onChange={(e) => setP4("ACQ_RAMPA", { ...rampa, crescita: Math.max(0, Number(e.target.value) / 100) })}
                className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums text-[#041a20]"
              />
            </label>
            <label className="text-[10px] text-[#63757a]">
              Tetto/m
              <input
                type="number"
                min={0}
                max={500}
                step={5}
                value={rampa.tetto}
                onChange={(e) => setP4("ACQ_RAMPA", { ...rampa, tetto: Math.max(0, Number(e.target.value)) })}
                className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums text-[#041a20]"
              />
            </label>
          </div>
        </FieldWrap>

        {/* Rinnovi */}
        <FieldWrap
          label="Tasso di rinnovo annuo"
          unit="% sopravvissuti"
          desc="Quota degli studi attivi che rinnova alla scadenza annuale."
          natura={p4n("REN_TASSO")}
          modified={"REN_TASSO" in config.p4}
        >
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={50}
              max={98}
              step={1}
              value={Math.round(Number(p4v("REN_TASSO") ?? 0.85) * 100)}
              onChange={(e) => setP4("REN_TASSO", Number(e.target.value) / 100)}
              className="flex-1"
            />
            <span className="w-12 text-right text-xs font-semibold tabular-nums">
              {Math.round(Number(p4v("REN_TASSO") ?? 0.85) * 100)}%
            </span>
          </div>
        </FieldWrap>

        {/* Compensi founder */}
        <FieldWrap
          label="Compenso per founder"
          unit="€/mese costo azienda"
          desc={`Moltiplicato per ${Number(p5v("FON_N") ?? 3)} founder dalla raccolta (0 = zero scelto).`}
          natura={Number(p5v("FON_COMP")) === 0 ? "0S" : p5n("FON_COMP")}
          modified={"FON_COMP" in config.p5 || "FON_N" in config.p5}
          isDs={isDs5("FON_COMP")}
          onMarkDs={() => setP5("FON_COMP", { n: "DS" })}
        >
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={6000}
              step={250}
              value={isDs5("FON_COMP") ? 0 : Number(p5v("FON_COMP") ?? 3000)}
              onChange={(e) => setP5("FON_COMP", Number(e.target.value))}
              className="flex-1"
            />
            <input
              type="number"
              min={0}
              max={15000}
              step={250}
              value={isDs5("FON_COMP") ? "" : Number(p5v("FON_COMP") ?? 3000)}
              placeholder="DS"
              onChange={(e) => setP5("FON_COMP", e.target.value === "" ? { n: "DS" } : Number(e.target.value))}
              className="w-20 rounded border border-[#dedbd2] px-2 py-1 text-xs text-right tabular-nums"
            />
          </div>
        </FieldWrap>

        {/* Copertura sviluppo */}
        <FieldWrap
          label="Copertura dello sviluppo"
          desc="Chi esegue M1/M2 e lo sviluppo post-lancio (nessun doppio conteggio)."
          natura={p5n("COP_SVILUPPO")}
          modified={"COP_SVILUPPO" in config.p5}
        >
          <select
            value={sviMode}
            onChange={(e) => applySviMode(e.target.value)}
            aria-label="Copertura dello sviluppo"
            className="w-full rounded border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="interna">Dipendenti full-stack interni (base)</option>
            <option value="founder">Founder retribuiti (1 FTE ciascuno)</option>
            <option value="esterna">Fornitore esterno (500 €/gg)</option>
            <option value="non_retribuita">Interna non retribuita (carico visibile)</option>
          </select>
        </FieldWrap>

        {/* Spesa commerciale */}
        <FieldWrap
          label="Spesa commerciale esterna"
          unit="€/mese fisso · €/firma"
          desc="Marketing fisso e CAC variabile esterno (escluso personale SDR)."
          natura={p5n("ACQ_CAC_VAR")}
          modified={"ACQ_FISSO" in config.p5 || "ACQ_CAC_VAR" in config.p5}
          isDs={isDs5("ACQ_CAC_VAR")}
          onMarkDs={() => setP5("ACQ_CAC_VAR", { n: "DS" })}
        >
          <div className="grid grid-cols-2 gap-1.5">
            <label className="text-[10px] text-[#63757a]">
              Fisso €/mese
              <input
                type="number"
                min={0}
                max={20000}
                step={250}
                value={isDs5("ACQ_FISSO") ? "" : Number(p5v("ACQ_FISSO") ?? 1500)}
                placeholder="DS"
                onChange={(e) => setP5("ACQ_FISSO", e.target.value === "" ? { n: "DS" } : Number(e.target.value))}
                className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums text-[#041a20]"
              />
            </label>
            <label className="text-[10px] text-[#63757a]">
              Var. €/firma
              <input
                type="number"
                min={0}
                max={3000}
                step={50}
                value={isDs5("ACQ_CAC_VAR") ? "" : Number(p5v("ACQ_CAC_VAR") ?? 300)}
                placeholder="DS"
                onChange={(e) => setP5("ACQ_CAC_VAR", e.target.value === "" ? { n: "DS" } : Number(e.target.value))}
                className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums text-[#041a20]"
              />
            </label>
          </div>
        </FieldWrap>

        {/* Configurazione tecnica rapida */}
        <FieldWrap
          label="Configurazione tecnica"
          desc="Provider cloud, stack AI, cambio in corsa, WS TS e FEA wholesale."
          natura="D"
          modified={config.cfg !== "cfg_a"}
        >
          <select
            value={config.cfg}
            onChange={(e) => setCfg(e.target.value)}
            aria-label="Configurazione tecnica"
            className="w-full rounded border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs"
          >
            {Object.entries(BP_DATA.input5.configurazioni).map(([k, v]) => (
              <option key={k} value={k}>
                {k}: {String((v as { nota?: string }).nota ?? k)}
              </option>
            ))}
          </select>
        </FieldWrap>

        {/* Referral rapido */}
        <FieldWrap
          label="Programma referral"
          unit="% nuovi da referral"
          desc="1/3 di sconto × 12 mesi per presentato (tetto 3 premi/12m)."
          natura={p4n("REF_QUOTA")}
          modified={"REF_ATTIVO" in config.p4 || "REF_QUOTA" in config.p4}
        >
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(p4v("REF_ATTIVO"))}
                onChange={(e) => setP4("REF_ATTIVO", e.target.checked)}
              />
              Attivo
            </label>
            {Boolean(p4v("REF_ATTIVO")) && (
              <>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={Math.round(Number(p4v("REF_QUOTA") ?? 0.1) * 100)}
                  onChange={(e) => setP4("REF_QUOTA", Number(e.target.value) / 100)}
                  className="flex-1"
                />
                <span className="w-10 text-right text-xs font-semibold tabular-nums">
                  {Math.round(Number(p4v("REF_QUOTA") ?? 0.1) * 100)}%
                </span>
              </>
            )}
          </div>
        </FieldWrap>

        {/* Moltiplicatore volumi AI */}
        <FieldWrap
          label="Utilizzo AI (moltiplicatore volumi)"
          unit="×"
          desc="Scala visite, minuti audio Scribe e turni agente (base 1,0×)."
          natura={p4n("TEC_AI_VOL_MOLT")}
          modified={"TEC_AI_VOL_MOLT" in config.p4}
        >
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={Number(p4v("TEC_AI_VOL_MOLT") ?? 1.0)}
              onChange={(e) => setP4("TEC_AI_VOL_MOLT", Number(e.target.value))}
              className="flex-1"
            />
            <span className="w-10 text-right text-xs font-semibold tabular-nums">
              {Number(p4v("TEC_AI_VOL_MOLT") ?? 1.0).toFixed(1)}×
            </span>
          </div>
        </FieldWrap>
      </div>

      {/* TOGGLE SEZIONI AVANZATE */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="w-full rounded-xl border border-[#09544d]/30 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#09544d] hover:bg-[#09544d]/5 flex items-center justify-between transition-colors"
      >
        <span>{showAdvanced ? "Nascondi sezioni avanzate" : "Mostra sezioni avanzate (tutti i parametri)"}</span>
        {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {showAdvanced && (
        <div className="space-y-2.5">
          {/* 1. Prezzo e mix 1/2/3 poltrone */}
          <Accordion title="1. Prezzo e mix 1/2/3 poltrone" subtitle="Mix target, poltrone fatturabili, rinnovo, sconto lancio">
            <FieldWrap label="Mix 1 / 2 / 3 poltrone" unit="%" desc="Somma vincolata al 100% (mai '3+' di Key-Stone)." natura={p4n("CLI_MIX")}>
              <div className="grid grid-cols-3 gap-1.5">
                {(["1", "2", "3"] as const).map((k) => (
                  <label key={k} className="text-[10px] text-[#63757a]">
                    {k} poltr. %
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={Math.round((mix[k] ?? 0) * 100)}
                      onChange={(e) => setMixKey(k, Number(e.target.value))}
                      className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums text-[#041a20]"
                    />
                  </label>
                ))}
              </div>
              <div className="text-[10px] text-[#63757a] mt-1">
                Media: {(mix["1"] * 1 + mix["2"] * 2 + mix["3"] * 3).toFixed(2)} poltrone/studio
              </div>
            </FieldWrap>
            <FieldWrap label="Variazione prezzo al rinnovo" unit="%/anno" natura={p4n("PRZ_RINNOVO")}>
              <input
                type="number"
                min={-10}
                max={20}
                step={0.5}
                value={Number((Number(p4v("PRZ_RINNOVO") ?? 0) * 100).toFixed(1))}
                onChange={(e) => setP4("PRZ_RINNOVO", Number(e.target.value) / 100)}
                className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap label="Maggiorazione contratto" unit="%" desc="Maggiorazione sul listino per fatturazione infrannuale." natura="D">
              <input
                type="number"
                min={0}
                max={50}
                step={1}
                value={Math.round((Number(curCon.maggiorazione) || 0) * 100)}
                onChange={(e) =>
                  setP4("CON_MIX", [{ ...curCon, maggiorazione: Number(e.target.value) / 100 }])
                }
                className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
          </Accordion>

          {/* 2. Acquisizioni, rinnovi e piloti */}
          <Accordion title="2. Acquisizioni, rinnovi e piloti" subtitle="Piloti, cessazioni, prova, go-live, ritardo lancio">
            <FieldWrap label="Studi pilota" unit="n · prezzo % · conv %" natura={p4n("PIL_N")}>
              <div className="grid grid-cols-3 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  N. piloti
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={Number(p4v("PIL_N") ?? 10)}
                    onChange={(e) => setP4("PIL_N", Math.max(0, Math.trunc(Number(e.target.value))))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Prezzo %
                  <select
                    value={String(p4v("PIL_PREZZO") ?? 0)}
                    onChange={(e) => setP4("PIL_PREZZO", Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] bg-white px-1 py-1 text-xs"
                  >
                    <option value="0">0%</option>
                    <option value="0.5">50%</option>
                    <option value="1">100%</option>
                  </select>
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Conv. %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round(Number(p4v("PIL_CONV") ?? 0.8) * 100)}
                    onChange={(e) => setP4("PIL_CONV", Math.min(1, Math.max(0, Number(e.target.value) / 100)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap label="Cessazioni durante impegno" unit="%/anno" natura={p4n("CES_ANNUA")}>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={Number((Number(p4v("CES_ANNUA") ?? 0.02) * 100).toFixed(1))}
                onChange={(e) => setP4("CES_ANNUA", Math.min(1, Math.max(0, Number(e.target.value) / 100)))}
                className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap label="Periodo di prova e recessi" unit="giorni · % recessi" natura={p4n("RIMB_PROVA")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  Giorni prova
                  <input
                    type="number"
                    min={0}
                    max={90}
                    step={15}
                    value={Number(p4v("RIMB_PROVA") ?? 30)}
                    onChange={(e) => setP4("RIMB_PROVA", Math.max(0, Number(e.target.value)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Recessi %
                  <input
                    type="number"
                    min={0}
                    max={40}
                    step={1}
                    value={Math.round(Number(p4v("RIMB_PROVA_QUOTA") ?? 0.05) * 100)}
                    onChange={(e) => setP4("RIMB_PROVA_QUOTA", Math.max(0, Number(e.target.value) / 100))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap label="Go-live e ritardo lancio" unit="sett. · mesi" natura={p4n("ONB_GO_LIVE")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  Go-live (sett.)
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={Number(p4v("ONB_GO_LIVE") ?? 3)}
                    onChange={(e) => setP4("ONB_GO_LIVE", Math.max(0, Number(e.target.value)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Ritardo lancio (m)
                  <input
                    type="number"
                    min={0}
                    max={18}
                    value={Number(p5v("CAL_LANCIO_RITARDO") ?? 0)}
                    onChange={(e) => setP5("CAL_LANCIO_RITARDO", Math.max(0, Math.trunc(Number(e.target.value))))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
          </Accordion>

          {/* 3. Incassi, insoluti, rimborsi e Stripe Billing */}
          <Accordion title="3. Incassi, insoluti e rimborsi" subtitle="Giorni incasso, insoluti, regola rimborsi, Stripe Billing">
            <FieldWrap
              label="Insoluti su fatture"
              unit="%"
              natura={p4n("INC_INSOLUTI")}
              isDs={isDs4("INC_INSOLUTI")}
              onMarkDs={() => setP4("INC_INSOLUTI", { n: "DS" })}
            >
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={isDs4("INC_INSOLUTI") ? "" : Number((Number(p4v("INC_INSOLUTI") ?? 0.01) * 100).toFixed(1))}
                placeholder="DS"
                onChange={(e) => setP4("INC_INSOLUTI", e.target.value === "" ? { n: "DS" } : Number(e.target.value) / 100)}
                className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap label="Giorni di incasso" unit="giorni" natura={p4n("INC_GIORNI")}>
              <input
                type="number"
                min={0}
                max={90}
                step={15}
                value={Number(p4v("INC_GIORNI") ?? 30)}
                onChange={(e) => setP4("INC_GIORNI", Math.max(0, Number(e.target.value)))}
                className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap label="Rimborso oltre prova" natura={p4n("RIMB_REGOLA")}>
              <select
                value={String(p4v("RIMB_REGOLA") ?? "nessuno")}
                onChange={(e) => setP4("RIMB_REGOLA", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="nessuno">Nessuno (risconto trattenuto a ricavo)</option>
                <option value="pro_quota">Pro quota (nota di credito e rimborso)</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Stripe Billing (0,7% sul fatturato)" natura={p5n("INC_BILLING")}>
              <select
                value={String(p5v("INC_BILLING") ?? "no")}
                onChange={(e) => setP5("INC_BILLING", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="no">Disattivo</option>
                <option value="si">Attivo (+0,7% su fatturato netto)</option>
              </select>
            </FieldWrap>
          </Accordion>

          {/* 4. Referral avanzato */}
          <Accordion title="4. Referral (regole di dettaglio)" subtitle="Sconto, applicazione, sovrapposizione, tetto, decadenza">
            <FieldWrap label="Valore premio (% × mesi)" natura={p4n("REF_SCONTO")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  Sconto %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={Number((refSconto.pct * 100).toFixed(1))}
                    onChange={(e) => setP4("REF_SCONTO", { ...refSconto, pct: Math.min(1, Math.max(0, Number(e.target.value) / 100)) })}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Mesi
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={refSconto.mesi}
                    onChange={(e) => setP4("REF_SCONTO", { ...refSconto, mesi: Math.max(1, Math.trunc(Number(e.target.value))) })}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap label="Applicazione del premio" natura={p4n("REF_APPLICAZIONE")}>
              <select
                value={String(p4v("REF_APPLICAZIONE") ?? "credito_rinnovo")}
                onChange={(e) => setP4("REF_APPLICAZIONE", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="credito_rinnovo">Credito al rinnovo</option>
                <option value="fatture_successive">Fatture successive</option>
                <option value="rimborso">Rimborso in denaro (nota di credito)</option>
                <option value="proroga">Proroga della scadenza</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Sovrapposizione premi" natura={p4n("REF_SOVRAPPOSIZIONE")}>
              <select
                value={String(p4v("REF_SOVRAPPOSIZIONE") ?? "banca")}
                onChange={(e) => setP4("REF_SOVRAPPOSIZIONE", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="banca">Banca di mesi (sequenza)</option>
                <option value="finestre">Finestre sovrapposte (max 100%)</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Tetto per presentatore (12 mesi mobili)" natura={p4n("REF_TETTO")}>
              <select
                value={String(p4v("REF_TETTO") ?? 3)}
                onChange={(e) => setP4("REF_TETTO", e.target.value === "illimitato" ? "illimitato" : Number(e.target.value))}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="1">1 premio / 12 mesi</option>
                <option value="2">2 premi / 12 mesi</option>
                <option value="3">3 premi / 12 mesi (base = 1 anno gratis)</option>
                <option value="6">6 premi / 12 mesi</option>
                <option value="illimitato">Illimitato</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Decadenza se presentatore cessa" natura={p4n("REF_DECADENZA")}>
              <select
                value={String(p4v("REF_DECADENZA") ?? "perso")}
                onChange={(e) => setP4("REF_DECADENZA", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="perso">Credito perso (base)</option>
                <option value="rimborsato">Rimborsato con nota di credito</option>
              </select>
            </FieldWrap>
          </Accordion>

          {/* 5. AI, Cloud e configurazione tecnica */}
          <Accordion title="5. Utilizzo AI, cloud e cambi configurazione" subtitle="Provider, cambio in corsa, stack AI, B2 GPU, WS TS">
            <FieldWrap label="Provider cloud iniziale" natura={p5n("TEC_CLOUD")}>
              <select
                value={String(p5v("TEC_CLOUD") ?? "OVH_HDS")}
                onChange={(e) => setP5("TEC_CLOUD", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="OVH_HDS">OVH HDS Milano</option>
                <option value="SCALEWAY_HDS">Scaleway HDS</option>
                <option value="AWS_MILANO">AWS Milano</option>
                <option value="AWS_SOVEREIGN">AWS European Sovereign</option>
                <option value="HETZNER_CNPG">Hetzner + CloudNativePG</option>
                <option value="RENDER_SUPABASE">Render / Supabase (non adatto a dati reali)</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Cambio provider in corsa" desc="Doppia infrastruttura, 14 gg lavoro ed egress." natura={p5n("TEC_CAMBIO")}>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={cambioSpec === "nessuno" ? "nessuno" : cambioSpec.destinazione}
                  onChange={(e) =>
                    setP5(
                      "TEC_CAMBIO",
                      e.target.value === "nessuno"
                        ? "nessuno"
                        : { mese: cambioSpec === "nessuno" ? 36 : cambioSpec.mese, destinazione: e.target.value },
                    )
                  }
                  className="rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="nessuno">Nessun cambio</option>
                  <option value="AWS_MILANO">→ AWS Milano</option>
                  <option value="OVH_HDS">→ OVH HDS</option>
                  <option value="SCALEWAY_HDS">→ Scaleway HDS</option>
                  <option value="HETZNER_CNPG">→ Hetzner CNPG</option>
                </select>
                {cambioSpec !== "nessuno" && (
                  <input
                    type="number"
                    min={12}
                    max={60}
                    value={cambioSpec.mese}
                    onChange={(e) => setP5("TEC_CAMBIO", { ...cambioSpec, mese: Math.trunc(Number(e.target.value)) })}
                    className="rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                    placeholder="Mese"
                  />
                )}
              </div>
            </FieldWrap>
            <FieldWrap label="Stack AI dal lancio / passaggio B2 GPU" natura={p5n("TEC_AI_PIANO")}>
              <select
                value={JSON.stringify(aiPiano)}
                onChange={(e) => setP5("TEC_AI_PIANO", JSON.parse(e.target.value))}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value={JSON.stringify([[1, "A2"], ["lancio", "B1"]])}>A2 → B1 al lancio (base)</option>
                <option value={JSON.stringify([[1, "A2"]])}>A2 Mistral UE fisso</option>
                <option value={JSON.stringify([[1, "A3"]])}>A3 AWS Bedrock UE fisso</option>
                <option value={JSON.stringify([[1, "A2"], ["lancio", "A1"]])}>A2 → A1 OpenAI UE al lancio</option>
                <option value={JSON.stringify([[1, "A2"], ["lancio", "B1"], [37, "B2"]])}>A2 → B1 → B2 GPU dal mese 37</option>
                <option value={JSON.stringify([[1, "A2"], ["lancio", "B1"], [49, "B2"]])}>A2 → B1 → B2 GPU dal mese 49</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Moltiplicatore listini AI / cambio USD/EUR" natura={p5n("TEC_AI_PREZZO_MOLT")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  Listini AI (×)
                  <input
                    type="number"
                    min={0.3}
                    max={2.5}
                    step={0.1}
                    value={Number(p5v("TEC_AI_PREZZO_MOLT") ?? 1)}
                    onChange={(e) => setP5("TEC_AI_PREZZO_MOLT", Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  USD/EUR
                  <input
                    type="number"
                    min={0.8}
                    max={1.5}
                    step={0.01}
                    value={Number(p5v("FX_USD_EUR") ?? 1.11)}
                    onChange={(e) => setP5("FX_USD_EUR", Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap label="Web Service TS diretto (E-31)" desc="Riduce documenti via intermediario al 10%. Prerequisito FEA wholesale." natura={p5n("TEC_FISCALE_WS_DAL")}>
              <div className="flex items-center gap-2">
                <select
                  value={p5v("TEC_FISCALE_WS_DAL") === "mai" ? "mai" : "attivo"}
                  onChange={(e) => setP5("TEC_FISCALE_WS_DAL", e.target.value === "mai" ? "mai" : 37)}
                  className="flex-1 rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="mai">Mai (solo intermediario)</option>
                  <option value="attivo">Attivo dal mese:</option>
                </select>
                {p5v("TEC_FISCALE_WS_DAL") !== "mai" && (
                  <input
                    type="number"
                    min={12}
                    max={60}
                    value={Number(p5v("TEC_FISCALE_WS_DAL"))}
                    onChange={(e) => setP5("TEC_FISCALE_WS_DAL", Math.trunc(Number(e.target.value)))}
                    className="w-16 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                )}
              </div>
            </FieldWrap>
          </Accordion>

          {/* 6. Servizi accessori */}
          <Accordion title="6. Servizi inclusi, rifatturati o diretti" subtitle="WhatsApp, FEA (+ wholesale), Conservazione, Migrazione">
            {(
              [
                ["WA", "WhatsApp Business"],
                ["FEA", "Firma Elettronica Avanzata (FEA)"],
                ["CONSERV", "Conservazione a norma"],
              ] as const
            ).map(([code, lbl]) => (
              <FieldWrap key={code} label={lbl} natura={p4n(`SRV_${code}`)}>
                <div className="flex items-center gap-1.5">
                  <select
                    value={String(p4v(`SRV_${code}`))}
                    onChange={(e) => {
                      const val = e.target.value;
                      setP4(`SRV_${code}`, val);
                      if (val === "addon" && isDs4(`SRV_${code}_PREZZO`)) {
                        setP4(`SRV_${code}_PREZZO`, code === "WA" ? 12 : code === "FEA" ? 45 : 2);
                      }
                    }}
                    className="flex-1 rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                  >
                    <option value="diretto">Diretto (paga lo studio)</option>
                    <option value="consumo">Rifatturato a consumo</option>
                    <option value="incluso">Incluso nel canone</option>
                    <option value="addon">Add-on fisso mensile</option>
                    <option value="non_attivo">Non attivo</option>
                  </select>
                  {p4v(`SRV_${code}`) === "addon" && (
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={Number(p4v(`SRV_${code}_PREZZO`) ?? 10)}
                      onChange={(e) => setP4(`SRV_${code}_PREZZO`, Number(e.target.value))}
                      className="w-16 rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                      title="€/studio/mese"
                    />
                  )}
                </div>
              </FieldWrap>
            ))}
            <FieldWrap label="FEA wholesale (Namirial/Aruba 0,70 €)" desc="Richiede E-31 (WS TS diretto) completato entro quel mese." natura={p4n("SRV_FEA_WHOLESALE_DAL")}>
              <div className="flex items-center gap-2">
                <select
                  value={p4v("SRV_FEA_WHOLESALE_DAL") === "mai" ? "mai" : "attivo"}
                  onChange={(e) => setP4("SRV_FEA_WHOLESALE_DAL", e.target.value === "mai" ? "mai" : 37)}
                  className="flex-1 rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="mai">Mai (Openapi 1,10 €)</option>
                  <option value="attivo">Wholesale dal mese:</option>
                </select>
                {p4v("SRV_FEA_WHOLESALE_DAL") !== "mai" && (
                  <input
                    type="number"
                    min={12}
                    max={60}
                    value={Number(p4v("SRV_FEA_WHOLESALE_DAL"))}
                    onChange={(e) => setP4("SRV_FEA_WHOLESALE_DAL", Math.trunc(Number(e.target.value)))}
                    className="w-16 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                )}
              </div>
            </FieldWrap>
            <FieldWrap label="Migrazione assistita" natura={p4n("SRV_MIG")}>
              <div className="flex items-center gap-1.5">
                <select
                  value={String(p4v("SRV_MIG"))}
                  onChange={(e) => {
                    setP4("SRV_MIG", e.target.value);
                    if (e.target.value === "pagamento" && isDs4("SRV_MIG_PREZZO")) {
                      setP4("SRV_MIG_PREZZO", 300);
                    }
                  }}
                  className="flex-1 rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="incluso">Inclusa (base)</option>
                  <option value="pagamento">A pagamento una tantum</option>
                </select>
                {p4v("SRV_MIG") === "pagamento" && (
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    step={50}
                    value={Number(p4v("SRV_MIG_PREZZO") ?? 300)}
                    onChange={(e) => setP4("SRV_MIG_PREZZO", Number(e.target.value))}
                    className="w-20 rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                  />
                )}
              </div>
            </FieldWrap>
          </Accordion>

          {/* 7. Sviluppo, personale e compensi */}
          <Accordion title="7. Sviluppo, personale e compensi" subtitle="FTE, effort, founder, capitalizzazione, coperture">
            <FieldWrap label="FTE sviluppo (M1–M2 / post-M2)" unit="FTE" natura={p5n("SVI_FTE_POST")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  M1–M2
                  <input
                    type="number"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={Number(p5v("SVI_FTE") ?? 2.5)}
                    onChange={(e) => setP5("SVI_FTE", Math.max(0.5, Number(e.target.value)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  Post-M2
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    value={Number(p5v("SVI_FTE_POST") ?? 2.0)}
                    onChange={(e) => setP5("SVI_FTE_POST", Math.max(0, Number(e.target.value)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap label="Effort base e moltiplicatore" natura={p5n("SVI_EFFORT_MOLT")}>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={String(p5v("SVI_EFFORT_BASE") ?? "AI-assistito")}
                  onChange={(e) => setP5("SVI_EFFORT_BASE", e.target.value)}
                  className="rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="AI-assistito">AI-assistito</option>
                  <option value="classico">Classico</option>
                </select>
                <input
                  type="number"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={Number(p5v("SVI_EFFORT_MOLT") ?? 1.0)}
                  onChange={(e) => setP5("SVI_EFFORT_MOLT", Math.max(0.5, Number(e.target.value)))}
                  className="rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                />
              </div>
            </FieldWrap>
            <FieldWrap label="Numero founder retribuiti e regime" natura={p5n("FON_N")}>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={3}
                  step={1}
                  value={Number(p5v("FON_N") ?? 3)}
                  onChange={(e) => setP5("FON_N", Math.max(0, Math.min(3, Math.trunc(Number(e.target.value)))))}
                  className="rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                />
                <select
                  value={String(p5v("FON_REGIME") ?? "amministratore")}
                  onChange={(e) => setP5("FON_REGIME", e.target.value)}
                  className="rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="amministratore">Amministratore (GS)</option>
                  <option value="dipendente">Dipendente</option>
                </select>
              </div>
            </FieldWrap>
            <FieldWrap label="Capitalizzazione M1/M2" desc="Incide sul risultato economico (ammortamenti), non sulla cassa." natura={p5n("SVI_CAPITALIZZA")}>
              <select
                value={String(p5v("SVI_CAPITALIZZA") ?? "no")}
                onChange={(e) => setP5("SVI_CAPITALIZZA", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="no">No (costi a conto economico)</option>
                <option value="si">Sì (immobilizzazioni, vita utile 5 anni)</option>
              </select>
            </FieldWrap>
          </Accordion>

          {/* 8. Vendita, compliance e imposte */}
          <Accordion title="8. Vendita, compliance, MDR e imposte" subtitle="Demo/firma, ACQ_LAG, MDR classe IIa, ISO, imposte">
            <FieldWrap label="Demo per firma e anticipo spesa (ACQ_LAG)" unit="n · mesi" natura={p5n("CAN_DEMO_PER_FIRMA")}>
              <div className="grid grid-cols-2 gap-1.5">
                <label className="text-[10px] text-[#63757a]">
                  Demo/firma
                  <input
                    type="number"
                    min={1}
                    max={15}
                    step={0.5}
                    value={Number(p5v("CAN_DEMO_PER_FIRMA") ?? 3)}
                    onChange={(e) => setP5("CAN_DEMO_PER_FIRMA", Math.max(1, Number(e.target.value)))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[10px] text-[#63757a]">
                  ACQ_LAG (m)
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={Number(p5v("ACQ_LAG") ?? 2)}
                    onChange={(e) => setP5("ACQ_LAG", Math.max(0, Math.trunc(Number(e.target.value))))}
                    className="mt-0.5 w-full rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            </FieldWrap>
            <FieldWrap
              label="Scenario MDR (dispositivo medico IIa)"
              desc="Attiva costi certificazione (+86 k€) e ritarda piloti/lancio di 18 mesi."
              natura={p5n("TEC_MDR")}
            >
              <select
                value={String(p5v("TEC_MDR") ?? "no")}
                onChange={(e) => setP5("TEC_MDR", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="no">No (gestionale non dispositivo medico)</option>
                <option value="si">Sì (percorso MDR classe IIa)</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Certificazione ISO 27001 (opzione commerciale)" natura={p5n("CMP_ISO")}>
              <select
                value={String(p5v("CMP_ISO") ?? "no")}
                onChange={(e) => setP5("CMP_ISO", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="no">No</option>
                <option value="si">Sì (avvio al lancio)</option>
              </select>
            </FieldWrap>
            <FieldWrap label="Imposte sul reddito (IRES/IRAP)" desc="Azzerabili solo in modo esplicito (0S) o marcabili DS." natura={p5n("TAX_MODO")}>
              <select
                value={String(p5v("TAX_MODO") ?? "calcolate")}
                onChange={(e) => setP5("TAX_MODO", e.target.value)}
                className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
              >
                <option value="calcolate">Calcolate (IRES 24% + IRAP 3,9%)</option>
                <option value="0S">0S — Azzerate in modo visibile</option>
                <option value="DS">DS — Da validare (blocca esito completo)</option>
              </select>
            </FieldWrap>
          </Accordion>

          {/* 9. Date, capitale e riserva */}
          <Accordion title="9. Date, capitale e riserva" subtitle="Inizio (solo gennaio), raccolta, tranche, criterio riserva">
            <FieldWrap
              label="Mese 1 del piano (solo gennaio)"
              desc="Il modello finanziario lega anni solari, IVA, 13ª e imposte a gennaio: un altro mese è respinto."
              natura={p4n("CAL_INIZIO")}
            >
              <input
                type="text"
                value={String(p4v("CAL_INIZIO") ?? "2027-01")}
                onChange={(e) => setP4("CAL_INIZIO", e.target.value)}
                placeholder="AAAA-01"
                className="w-28 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap label="Mese di chiusura raccolta" unit="mese" natura={p5n("FIN_RACC_MESE")}>
              <input
                type="number"
                min={1}
                max={18}
                value={Number(p5v("FIN_RACC_MESE") ?? 1)}
                onChange={(e) => setP5("FIN_RACC_MESE", Math.max(1, Math.min(18, Math.trunc(Number(e.target.value)))))}
                className="w-20 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
              />
            </FieldWrap>
            <FieldWrap
              label="Criterio di riserva di cassa"
              desc="Scegli un solo criterio (mesi di uscite, importo fisso o margine % alternativo: mai sommati implicitamente)."
              natura={riservaSpec.criterio === "margine_pct" ? "D" : p5n("FIN_RISERVA")}
            >
              <div className="space-y-1.5">
                <select
                  value={riservaSpec.criterio}
                  onChange={(e) => {
                    const c = e.target.value;
                    if (c === "mesi_uscite") setP5("FIN_RISERVA", { criterio: "mesi_uscite", mesi: 6 });
                    else if (c === "importo") setP5("FIN_RISERVA", { criterio: "importo", eur: 250000 });
                    else setP5("FIN_RISERVA", { criterio: "margine_pct", pct: 0.2 });
                  }}
                  className="w-full rounded border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                >
                  <option value="mesi_uscite">Mesi di uscite lorde medie (base: 6 mesi)</option>
                  <option value="importo">Importo fisso (€)</option>
                  <option value="margine_pct">Margine percentuale sul deficit (%)</option>
                </select>
                {riservaSpec.criterio === "mesi_uscite" && (
                  <input
                    type="number"
                    min={0}
                    max={18}
                    step={1}
                    value={riservaSpec.mesi}
                    onChange={(e) => setP5("FIN_RISERVA", { criterio: "mesi_uscite", mesi: Math.max(0, Number(e.target.value)) })}
                    className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                )}
                {riservaSpec.criterio === "importo" && (
                  <input
                    type="number"
                    min={0}
                    max={2000000}
                    step={25000}
                    value={riservaSpec.eur}
                    onChange={(e) => setP5("FIN_RISERVA", { criterio: "importo", eur: Math.max(0, Number(e.target.value)) })}
                    className="w-32 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                )}
                {riservaSpec.criterio === "margine_pct" && (
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(riservaSpec.pct * 100)}
                    onChange={(e) => setP5("FIN_RISERVA", { criterio: "margine_pct", pct: Math.max(0, Number(e.target.value) / 100) })}
                    className="w-24 rounded border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                )}
              </div>
            </FieldWrap>
            {tranches.length > 0 && (
              <FieldWrap label="Seconda tranche (opzionale)" desc="Aggiungi una tranche successiva in modalità capitale disponibile." natura="D">
                <div className="space-y-1">
                  {tranches.map((tr, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[#63757a] w-6">T{i + 1}</span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={tr.mese}
                        onChange={(e) => {
                          const next = tranches.map((x, idx) => (idx === i ? { ...x, mese: Math.max(1, Math.trunc(Number(e.target.value))) } : x));
                          setP5("FIN_TRANCHE", next);
                        }}
                        className="w-14 rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                        title="Mese"
                      />
                      <input
                        type="number"
                        min={0}
                        max={10000000}
                        step={50000}
                        value={tr.eur}
                        onChange={(e) => {
                          const next = tranches.map((x, idx) => (idx === i ? { ...x, eur: Math.max(0, Number(e.target.value)) } : x));
                          setP5("FIN_TRANCHE", next);
                        }}
                        className="flex-1 rounded border border-[#dedbd2] px-1.5 py-1 text-xs tabular-nums"
                        title="Importo €"
                      />
                      {tranches.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setP5("FIN_TRANCHE", tranches.filter((_, idx) => idx !== i))}
                          className="text-xs text-rose-700 px-1"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {tranches.length < 3 && (
                    <button
                      type="button"
                      onClick={() => setP5("FIN_TRANCHE", [...tranches, { mese: 19, eur: 500000 }])}
                      className="text-[11px] text-[#09544d] font-medium hover:underline"
                    >
                      + Aggiungi tranche
                    </button>
                  )}
                </div>
              </FieldWrap>
            )}
          </Accordion>
        </div>
      )}
    </aside>
  );
};
