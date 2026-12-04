import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  GitCompare,
  Link2,
  Loader2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Target,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CompareTab } from "./components/CompareTab";
import { EconomyTab } from "./components/EconomyTab";
import { HypothesesPanel } from "./components/HypothesesPanel";
import { RoundTab } from "./components/RoundTab";
import { SourcesTab } from "./components/SourcesTab";
import {
  type ScenarioConfig,
  type SensitivityItem,
  type SimulationResult,
  type SimulationSuccess,
  buildMonthlyCsv,
  createPresetScenario,
  decodeScenarioFromHash,
  encodeScenarioToHash,
  runSensitivitySuite,
  runSimulation,
} from "./engine/simulatorApi";
import type { WorkerRequest, WorkerResponse } from "./worker/simWorker";

const LS_KEY_SAVED = "toof_bp_saved_scenarios_v1";
const LS_KEY_ACTIVE = "toof_bp_active_scenario_v1";

type TabId = "round" | "economia" | "confronto" | "fonti";

function loadInitialScenario(): ScenarioConfig {
  if (typeof window !== "undefined" && window.location.hash.startsWith("#s=")) {
    const decoded = decodeScenarioFromHash(window.location.hash);
    if (decoded) return decoded;
  }
  try {
    const raw = localStorage.getItem(LS_KEY_ACTIVE);
    if (raw) {
      const parsed = JSON.parse(raw) as ScenarioConfig;
      if (parsed && ["prudente", "base", "espansivo"].includes(parsed.baseScenario)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  return createPresetScenario("base", 24);
}

function loadSavedScenarios(): ScenarioConfig[] {
  try {
    const raw = localStorage.getItem(LS_KEY_SAVED);
    if (!raw) return [];
    const arr = JSON.parse(raw) as ScenarioConfig[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [config, setConfig] = useState<ScenarioConfig>(() => loadInitialScenario());
  const [compareConfig, setCompareConfig] = useState<ScenarioConfig>(() => createPresetScenario("prudente", 24));
  const [savedScenarios, setSavedScenarios] = useState<ScenarioConfig[]>(() => loadSavedScenarios());
  const [activeTab, setActiveTab] = useState<TabId>("round");
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const [simResult, setSimResult] = useState<SimulationResult>(() => runSimulation(config));
  const [compareResult, setCompareResult] = useState<SimulationResult | null>(null);
  const [sensitivity, setSensitivity] = useState<SensitivityItem[]>([]);
  const [isComputing, setIsComputing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const primaryWorkerRef = useRef<Worker | null>(null);
  const sensWorkerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);
  const sensReqIdRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Persist active scenario in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY_ACTIVE, JSON.stringify(config));
    } catch {
      // ignore quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY_SAVED, JSON.stringify(savedScenarios));
    } catch {
      // ignore quota errors
    }
  }, [savedScenarios]);

  // Listen to hash changes (shareable link pasted/navigated)
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash.startsWith("#s=")) {
        const dec = decodeScenarioFromHash(window.location.hash);
        if (dec) {
          setConfig(dec);
          showToast(`Ripristinato da link condiviso: ${dec.nome}`);
        }
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Init dedicated primary Web Worker (always instant, never blocked by 24-case sensitivity)
  useEffect(() => {
    let wPrimary: Worker | null = null;
    try {
      wPrimary = new Worker(new URL("./worker/simWorker.ts", import.meta.url), { type: "module" });
      wPrimary.onmessage = (ev: MessageEvent<WorkerResponse>) => {
        if (ev.data.reqId !== reqIdRef.current) return;
        if (ev.data.result) setSimResult(ev.data.result);
        if (ev.data.compareResult !== undefined) {
          setCompareResult(ev.data.compareResult);
        }
        setIsComputing(false);
      };
      wPrimary.onerror = () => {
        primaryWorkerRef.current = null;
        setIsComputing(false);
      };
      primaryWorkerRef.current = wPrimary;
    } catch {
      primaryWorkerRef.current = null;
    }
    return () => {
      wPrimary?.terminate();
      primaryWorkerRef.current = null;
      sensWorkerRef.current?.terminate();
      sensWorkerRef.current = null;
    };
  }, []);

  // Trigger instant primary recalculation
  useEffect(() => {
    const reqId = ++reqIdRef.current;
    const needCompare = activeTab === "confronto";
    const cmpPayload = needCompare ? { ...compareConfig, roundHorizon: config.roundHorizon } : null;

    if (primaryWorkerRef.current) {
      setIsComputing(true);
      const req: WorkerRequest = {
        reqId,
        type: "primary",
        config,
        compareConfig: cmpPayload,
      };
      primaryWorkerRef.current.postMessage(req);
    } else {
      const r = runSimulation(config);
      setSimResult(r);
      if (cmpPayload) setCompareResult(runSimulation(cmpPayload));
      setIsComputing(false);
    }
  }, [config, compareConfig, activeTab]);

  // Trigger debounced sensitivity recalculation on its own worker (cancels stale runs)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const sReqId = ++sensReqIdRef.current;
      try {
        sensWorkerRef.current?.terminate();
        const wSens = new Worker(new URL("./worker/simWorker.ts", import.meta.url), { type: "module" });
        wSens.onmessage = (ev: MessageEvent<WorkerResponse>) => {
          if (ev.data.reqId !== sensReqIdRef.current) return;
          if (ev.data.sensitivity) setSensitivity(ev.data.sensitivity);
        };
        sensWorkerRef.current = wSens;
        const req: WorkerRequest = { reqId: sReqId, type: "sensitivity", config };
        wSens.postMessage(req);
      } catch {
        const r = runSimulation(config);
        if (r.status === "ok") setSensitivity(runSensitivitySuite(config, r));
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [config]);

  // Actions
  const selectPreset = (preset: "prudente" | "base" | "espansivo") => {
    setConfig(createPresetScenario(preset, config.roundHorizon));
    if (window.location.hash.startsWith("#s=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const handleReset = () => {
    setConfig(createPresetScenario(config.baseScenario, 24));
    if (window.location.hash.startsWith("#s=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    showToast("Ipotesi ripristinate ai valori del preset");
  };

  const handleSaveLocal = () => {
    const defaultName =
      config.id.startsWith("preset_") ? `${config.nome} (copia)` : config.nome;
    const name = window.prompt("Nome dello scenario da salvare in locale:", defaultName);
    if (!name || !name.trim()) return;
    const entry: ScenarioConfig = {
      ...config,
      id: `saved_${Date.now()}`,
      nome: name.trim(),
    };
    setSavedScenarios((prev) => [entry, ...prev.filter((x) => x.nome !== entry.nome)].slice(0, 12));
    setConfig(entry);
    showToast(`Scenario «${entry.nome}» salvato nel browser`);
  };

  const handleDuplicateCompare = () => {
    const copy: ScenarioConfig = {
      ...config,
      id: `cmp_${Date.now()}`,
      nome: `${config.nome} (copia)`,
      p4: structuredClone(config.p4),
      p5: structuredClone(config.p5),
    };
    setCompareConfig(copy);
    setActiveTab("confronto");
    showToast(`Scenario duplicato nel confronto come «${copy.nome}»`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toof_scenario_${config.nome.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Scenario esportato in JSON");
  };

  const handleImportJson = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ScenarioConfig;
        if (!parsed || !["prudente", "base", "espansivo"].includes(parsed.baseScenario)) {
          throw new Error("Formato JSON dello scenario non valido (manca baseScenario).");
        }
        setConfig({
          id: `imp_${Date.now()}`,
          nome: parsed.nome || "Scenario importato",
          baseScenario: parsed.baseScenario,
          cfg: parsed.cfg || "cfg_a",
          roundHorizon: typeof parsed.roundHorizon === "number" ? parsed.roundHorizon : 24,
          p4: parsed.p4 && typeof parsed.p4 === "object" ? parsed.p4 : {},
          p5: parsed.p5 && typeof parsed.p5 === "object" ? parsed.p5 : {},
        });
        showToast(`Scenario importato: ${parsed.nome || "Scenario importato"}`);
      } catch (e) {
        showToast(`Importazione fallita: ${e instanceof Error ? e.message : "file non valido"}`);
      }
    };
    reader.readAsText(file);
    ev.target.value = "";
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeScenarioToHash(config);
    const hash = `#s=${encoded}`;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
    const fullUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast("Link condivisibile copiato negli appunti");
    } catch {
      showToast("Link aggiornato nella barra degli indirizzi");
    }
  };

  const handleExportCsv = () => {
    if (simResult.status !== "ok") {
      showToast("Impossibile esportare CSV: risolvi prima gli errori o i dati mancanti (DS)");
      return;
    }
    const csv = buildMonthlyCsv(simResult, config.nome);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toof_piano_mensile_${config.nome.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Risultati mensili esportati in CSV");
  };

  const okRes = simResult.status === "ok" ? (simResult as SimulationSuccess) : null;
  const isCustom = !config.id.startsWith("preset_");

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-[#041a20] flex flex-col">
      {/* Top Executive Header */}
      <header className="sticky top-0 z-30 border-b border-[#dedbd2] bg-[#041a20] text-white">
        <div className="mx-auto max-w-[1480px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#14c9a8] text-[#041a20] font-black text-sm">
                T
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-tight">Toof · Simulatore Business Plan</span>
                  <span className="hidden sm:inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#a8bcbf]">
                    Calcolo locale · Scenari illustrativi
                  </span>
                </div>
                <div className="text-[11px] text-[#a8bcbf]">
                  Base 89 €/poltrona/mese · target 1–3 poltrone · 0 clienti paganti documentati (ipotesi esplicite)
                </div>
              </div>
            </div>
          </div>

          {/* Preset pills + actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-[#0b3038] p-0.5 text-xs">
              {(["prudente", "base", "espansivo"] as const).map((sc) => {
                const active = !isCustom && config.baseScenario === sc;
                return (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => selectPreset(sc)}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
                      active ? "bg-[#ffd23f] text-[#041a20] font-semibold" : "text-[#a8bcbf] hover:text-white"
                    }`}
                  >
                    {sc}
                  </button>
                );
              })}
              {isCustom && (
                <span className="rounded-md bg-[#14c9a8] px-2.5 py-1 font-semibold text-[#041a20] max-w-[130px] truncate">
                  {config.nome}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleDuplicateCompare}
                title="Duplica lo scenario attivo e apri il confronto affiancato"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Copy className="w-3.5 h-3.5" /> <span className="hidden md:inline">Duplica</span>
              </button>
              <button
                type="button"
                onClick={handleSaveLocal}
                title="Salva scenario in locale nel browser"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Save className="w-3.5 h-3.5" /> <span className="hidden md:inline">Salva</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                title="Copia link condivisibile con gli input correnti"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Link2 className="w-3.5 h-3.5" /> <span className="hidden lg:inline">Link</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                title="Esporta scenario in JSON"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Download className="w-3.5 h-3.5" /> <span className="hidden xl:inline">JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Importa scenario da JSON"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Upload className="w-3.5 h-3.5" /> <span className="hidden xl:inline">Importa</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleExportCsv}
                title="Esporta risultati mensili in CSV"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Download className="w-3.5 h-3.5" /> <span className="hidden lg:inline">CSV</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Ripristina gli input del preset"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-[#a8bcbf] hover:text-white hover:bg-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sub-bar: Navigation Tabs + Recalc Status */}
        <div className="border-t border-white/10 bg-[#0b3038]">
          <div className="mx-auto max-w-[1480px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
            <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Aree del simulatore">
              {(
                [
                  ["round", "1. Round e Traguardi", Target],
                  ["economia", "2. Economia del Progetto", BarChart3],
                  ["confronto", "Confronto Scenari", GitCompare],
                  ["fonti", "Fonti e Metodologia", BookOpen],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeTab === id
                      ? "border-[#14c9a8] text-white"
                      : "border-transparent text-[#a8bcbf] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </nav>

            {/* Status pill + mobile hypotheses button */}
            <div className="flex items-center gap-2 py-1.5 text-[11px]">
              {isComputing ? (
                <span className="inline-flex items-center gap-1 text-[#2de6c4]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Ricalcolo…
                </span>
              ) : okRes ? (
                <span className="inline-flex items-center gap-1.5 text-[#a8bcbf] tabular-nums">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2de6c4]" />
                  <span>
                    {okRes.controlli_m5.length}/{okRes.controlli_m5.length} riconciliazioni · {Math.round(okRes.elapsedMs)} ms
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" /> Calcolo bloccato
                </span>
              )}

              <button
                type="button"
                onClick={() => setMobilePanelOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 rounded-md bg-[#ffd23f] px-2.5 py-1 text-xs font-bold text-[#041a20]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Ipotesi
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Saved scenarios strip (if user saved any locally) */}
      {savedScenarios.length > 0 && (
        <div className="border-b border-[#dedbd2] bg-[#eceae3]">
          <div className="mx-auto max-w-[1480px] px-4 sm:px-6 py-1.5 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-[11px] font-semibold text-[#63757a] shrink-0">Salvati in locale:</span>
            {savedScenarios.map((sc) => (
              <div
                key={sc.id}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] shrink-0 ${
                  config.id === sc.id
                    ? "bg-[#09544d] text-white border-[#09544d]"
                    : "bg-white text-[#041a20] border-[#dedbd2]"
                }`}
              >
                <button type="button" onClick={() => setConfig(sc)} className="font-medium">
                  {sc.nome}
                </button>
                <button
                  type="button"
                  onClick={() => setSavedScenarios((prev) => prev.filter((x) => x.id !== sc.id))}
                  title="Elimina scenario salvato"
                  className="opacity-70 hover:opacity-100 ml-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Workspace: Sticky Hypotheses Left Panel + Main Results Right */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-5 items-start">
          {/* Desktop Left Column: Area 3 IPOTESI */}
          <div className="hidden lg:block sticky top-[112px] max-h-[calc(100vh-128px)] overflow-y-auto pr-1">
            <HypothesesPanel config={config} onChange={setConfig} onReset={handleReset} />
          </div>

          {/* Mobile Slide-Over Drawer for IPOTESI */}
          {mobilePanelOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/40" onClick={() => setMobilePanelOpen(false)} />
              <div className="relative z-10 w-[min(92vw,380px)] bg-[#f4f3ef] h-full overflow-y-auto p-4 shadow-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold">Ipotesi del modello</span>
                  <button
                    type="button"
                    onClick={() => setMobilePanelOpen(false)}
                    className="rounded-lg border border-[#dedbd2] bg-white p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <HypothesesPanel config={config} onChange={setConfig} onReset={handleReset} />
              </div>
            </div>
          )}

          {/* Right Column: Results & Alerts */}
          <div className="min-w-0 space-y-4">
            {/* Blocking Error Banner (InputErrato / NonSupportato) */}
            {simResult.status === "error" && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-900 space-y-2" role="alert">
                <div className="flex items-center gap-2 font-bold text-rose-800">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  Combinazione non valida o non supportata ({simResult.errorType})
                </div>
                <p className="text-xs leading-relaxed">{simResult.message}</p>
                <p className="text-[11px] text-rose-700">
                  Il simulatore blocca esplicitamente le combinazioni incoerenti o non supportate invece di ignorarle
                  silenziosamente. Correggi l’input nel pannello Ipotesi oppure ripristina il preset.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-900"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Ripristina scenario
                </button>
              </div>
            )}

            {/* Incomplete DS Banner */}
            {simResult.status === "incomplete_ds" && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 space-y-2" role="alert">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  Input mancanti (DS): risultati bloccati
                </div>
                <p className="text-xs leading-relaxed">{simResult.messaggio}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {simResult.mancanti.map((k) => (
                    <span key={k} className="rounded bg-white border border-amber-300 px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {k}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#041a20] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b3038]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Ripristina valori completi
                </button>
              </div>
            )}

            {/* Non-realizzabile warning banner (when simulation ran but triggered feasibility rules) */}
            {okRes && okRes.non_realizzabile.length > 0 && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900 space-y-1" role="alert">
                <div className="font-bold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Attenzione — Scenario segnalato non realizzabile ({okRes.non_realizzabile.length})
                </div>
                {okRes.non_realizzabile.map((msg, idx) => (
                  <div key={idx}>• {msg}</div>
                ))}
              </div>
            )}

            {/* Active Tab Body */}
            {activeTab === "round" && okRes && (
              <RoundTab config={config} res={okRes} sensitivity={sensitivity} onChange={setConfig} />
            )}
            {activeTab === "economia" && okRes && <EconomyTab res={okRes} sensitivity={sensitivity} />}
            {activeTab === "confronto" && okRes && (
              <CompareTab
                configA={config}
                resA={okRes}
                configB={compareConfig}
                resB={compareResult}
                savedScenarios={savedScenarios}
                onSelectB={setCompareConfig}
                onDuplicateAToB={handleDuplicateCompare}
              />
            )}
            {activeTab === "fonti" && <SourcesTab res={okRes} />}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#dedbd2] bg-white py-3 px-4 sm:px-6 text-[11px] text-[#63757a]">
        <div className="mx-auto max-w-[1480px] flex flex-wrap items-center justify-between gap-2">
          <span>
            Toof · Simulatore Business Plan (calcoli autonomi nel browser, nessun invio di dati a servizi esterni).
          </span>
          <span>
            Fonti parametri: <code>03_costi_dati.csv</code>, <code>04_input.toml</code>, <code>05_input.toml</code>.
            Scenari illustrativi, non previsioni validate.
          </span>
        </div>
      </footer>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-[#041a20] text-white px-4 py-2.5 text-xs font-medium shadow-lg">
          <Check className="w-4 h-4 text-[#2de6c4]" />
          {toast}
        </div>
      )}
    </div>
  );
}
