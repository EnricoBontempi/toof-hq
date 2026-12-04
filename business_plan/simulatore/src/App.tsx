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
  Trash2,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { ComparePanel } from "./components/ComparePanel";
import { EconomicsPanel } from "./components/EconomicsPanel";
import { InputsSidebar } from "./components/InputsSidebar";
import { OverviewPanel } from "./components/OverviewPanel";
import { SourcesPanel } from "./components/SourcesPanel";
import { runSensitivityOnDemand, runSim } from "./engine/model";
import { createPreset } from "./engine/presets";
import {
  buildMonthlyCsv,
  decodeConfigFromHash,
  encodeConfigToHash,
  normalizeConfig,
} from "./engine/serialization";
import type { SimConfig, SimResult, SimSensitivityItem, SimSuccessResult } from "./engine/types";
import type { WorkerRequest, WorkerResponse } from "./worker/simWorker";

const LS_KEY_ACTIVE = "toof_bp_sim_v2_active";
const LS_KEY_SAVED = "toof_bp_sim_v2_saved";

type TabId = "panoramica" | "economia" | "confronto" | "fonti";

function loadInitialConfig(): SimConfig {
  if (typeof window !== "undefined" && window.location.hash.startsWith("#v2=")) {
    const dec = decodeConfigFromHash(window.location.hash);
    if (dec) return dec;
  }
  try {
    const raw = localStorage.getItem(LS_KEY_ACTIVE);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SimConfig>;
      if (parsed && typeof parsed === "object" && typeof parsed.orizzonteMesi === "number") {
        return normalizeConfig(parsed);
      }
    }
  } catch {
    // ignore storage errors
  }
  return createPreset("base", 24);
}

function loadSavedScenarios(): SimConfig[] {
  try {
    const raw = localStorage.getItem(LS_KEY_SAVED);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Array<Partial<SimConfig>>;
    return Array.isArray(arr) ? arr.map((x) => normalizeConfig(x)) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [config, setConfig] = useState<SimConfig>(() => loadInitialConfig());
  const [compareConfig, setCompareConfig] = useState<SimConfig>(() => createPreset("prudente", 24));
  const [savedScenarios, setSavedScenarios] = useState<SimConfig[]>(() => loadSavedScenarios());
  const [activeTab, setActiveTab] = useState<TabId>("panoramica");
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);

  const [simResult, setSimResult] = useState<SimResult>(() => runSim(config));
  const [compareResult, setCompareResult] = useState<SimResult | null>(null);
  const [isComputing, setIsComputing] = useState(false);

  // Sensibilità rigorosamente su richiesta (mai lanciata ad ogni edit)
  const [sensitivity, setSensitivity] = useState<SimSensitivityItem[] | null>(null);
  const [sensitivityStale, setSensitivityStale] = useState(false);
  const [sensitivityRunning, setSensitivityRunning] = useState(false);
  const [sensitivityElapsedMs, setSensitivityElapsedMs] = useState<number | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const sensWorkerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);
  const sensReqIdRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  // Persist active & saved scenarios in localStorage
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

  // Hash navigation
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash.startsWith("#v2=")) {
        const dec = decodeConfigFromHash(window.location.hash);
        if (dec) {
          setConfig(dec);
          showToast(`Scenario caricato dal link: ${dec.nome}`);
        }
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Init dedicated primary Web Worker (cancels/ignores stale responses via reqId)
  useEffect(() => {
    let w: Worker | null = null;
    try {
      w = new Worker(new URL("./worker/simWorker.ts", import.meta.url), { type: "module" });
      w.onmessage = (ev: MessageEvent<WorkerResponse>) => {
        if (ev.data.type !== "primary") return;
        if (ev.data.reqId !== reqIdRef.current) return; // ignora richieste superate
        if (ev.data.result) setSimResult(ev.data.result);
        if (ev.data.compareResult !== undefined) setCompareResult(ev.data.compareResult);
        setIsComputing(false);
      };
      w.onerror = () => {
        workerRef.current = null;
        setIsComputing(false);
      };
      workerRef.current = w;
    } catch {
      workerRef.current = null;
    }
    return () => {
      w?.terminate();
      workerRef.current = null;
      sensWorkerRef.current?.terminate();
      sensWorkerRef.current = null;
    };
  }, []);

  // Recalculate primary simulation when config / compareConfig / tab changes
  useEffect(() => {
    if (sensitivity !== null) setSensitivityStale(true);

    const reqId = ++reqIdRef.current;
    const needCompare = activeTab === "confronto";
    const cmpPayload = needCompare ? { ...compareConfig, orizzonteMesi: config.orizzonteMesi } : null;

    if (workerRef.current) {
      setIsComputing(true);
      const req: WorkerRequest = {
        reqId,
        type: "primary",
        config,
        compareConfig: cmpPayload,
      };
      workerRef.current.postMessage(req);
    } else {
      setSimResult(runSim(config));
      if (cmpPayload) setCompareResult(runSim(cmpPayload));
      setIsComputing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, compareConfig, activeTab]);

  // On-demand sensitivity execution
  const handleRunSensitivity = () => {
    const sReqId = ++sensReqIdRef.current;
    setSensitivityRunning(true);
    try {
      sensWorkerRef.current?.terminate();
      const wSens = new Worker(new URL("./worker/simWorker.ts", import.meta.url), { type: "module" });
      wSens.onmessage = (ev: MessageEvent<WorkerResponse>) => {
        if (ev.data.reqId !== sensReqIdRef.current) return;
        setSensitivity(ev.data.sensitivity ?? []);
        setSensitivityElapsedMs(ev.data.sensitivityElapsedMs ?? null);
        setSensitivityStale(false);
        setSensitivityRunning(false);
      };
      wSens.onerror = () => {
        const t0 = performance.now();
        const r = runSim(config);
        if (r.status === "ok") {
          setSensitivity(runSensitivityOnDemand(config, r));
          setSensitivityElapsedMs(performance.now() - t0);
          setSensitivityStale(false);
        }
        setSensitivityRunning(false);
      };
      sensWorkerRef.current = wSens;
      const req: WorkerRequest = { reqId: sReqId, type: "sensitivity", config };
      wSens.postMessage(req);
    } catch {
      const t0 = performance.now();
      const r = runSim(config);
      if (r.status === "ok") {
        setSensitivity(runSensitivityOnDemand(config, r));
        setSensitivityElapsedMs(performance.now() - t0);
        setSensitivityStale(false);
      }
      setSensitivityRunning(false);
    }
  };

  // Top-bar actions
  const selectPreset = (kind: "prudente" | "base" | "ambizioso") => {
    setConfig(createPreset(kind, config.orizzonteMesi));
    if (window.location.hash.startsWith("#v2=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const handleReset = () => {
    setConfig(createPreset("base", 24));
    if (window.location.hash.startsWith("#v2=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    showToast("Ipotesi ripristinate al piano base (24 mesi, lancio mese 4)");
  };

  const handleDuplicateCompare = () => {
    const copy: SimConfig = {
      ...structuredClone(config),
      id: `cmp_${Date.now()}`,
      nome: `${config.nome} (copia)`,
    };
    setCompareConfig(copy);
    setActiveTab("confronto");
    showToast(`Copiato nel confronto come «${copy.nome}»`);
  };

  const handleSaveLocal = () => {
    const defName = config.id.startsWith("preset_") ? `${config.nome} (salvato)` : config.nome;
    const name = window.prompt("Nome dello scenario da salvare nel browser:", defName);
    if (!name || !name.trim()) return;
    const entry: SimConfig = {
      ...structuredClone(config),
      id: `saved_${Date.now()}`,
      nome: name.trim(),
    };
    setSavedScenarios((prev) => [entry, ...prev.filter((x) => x.nome !== entry.nome)].slice(0, 12));
    setConfig(entry);
    showToast(`Scenario «${entry.nome}» salvato in locale`);
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeConfigToHash(config);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#v2=${encoded}`);
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link condivisibile copiato negli appunti");
    } catch {
      showToast("Link aggiornato nella barra degli indirizzi");
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toof_piano_${config.nome.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.json`;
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
        const parsed = JSON.parse(String(reader.result)) as Partial<SimConfig>;
        if (!parsed || typeof parsed !== "object") throw new Error("JSON non valido");
        const norm = normalizeConfig({ ...parsed, id: `imp_${Date.now()}` });
        setConfig(norm);
        showToast(`Scenario importato: ${norm.nome}`);
      } catch (e) {
        showToast(`Importazione fallita: ${e instanceof Error ? e.message : "file non valido"}`);
      }
    };
    reader.readAsText(file);
    ev.target.value = "";
  };

  const handleExportCsv = () => {
    if (simResult.status !== "ok") {
      showToast("Risolvi prima gli errori o i dati mancanti per esportare il CSV.");
      return;
    }
    const csv = buildMonthlyCsv(simResult, config.nome);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toof_piano_mensile_${config.orizzonteMesi}m.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Tabella mensile esportata in CSV");
  };

  const okRes = simResult.status === "ok" ? (simResult as SimSuccessResult) : null;

  return (
    <div className="min-h-screen bg-[#f4f3ef] text-[#041a20] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#dedbd2] bg-[#041a20] text-white">
        <div className="mx-auto max-w-[1540px] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#14c9a8] text-[#041a20] font-black text-base">
              T
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight">Toof · Simulatore Business Plan</h1>
                <span className="hidden sm:inline-block rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#a8bcbf]">
                  Mercato Italia 1–3 poltrone · Calcolo nel browser
                </span>
              </div>
              <div className="text-[11px] text-[#a8bcbf]">
                89 €/poltrona/mese · annuale anticipato · sviluppo svolto dai 3 founder · ipotesi modificabili
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Presets */}
            <div className="inline-flex rounded-lg bg-[#0b3038] p-0.5 text-xs">
              {(
                [
                  ["prudente", "Prudente"],
                  ["base", "Base"],
                  ["ambizioso", "Crescita rapida"],
                ] as const
              ).map(([k, lbl]) => {
                const active = config.presetOrigine === k && config.id.startsWith("preset_");
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => selectPreset(k)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      active ? "bg-[#ffd23f] text-[#041a20] font-semibold" : "text-[#a8bcbf] hover:text-white"
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
              {config.presetOrigine === "personalizzato" && (
                <span className="rounded-md bg-[#14c9a8] px-2.5 py-1 font-semibold text-[#041a20] max-w-[130px] truncate">
                  {config.nome}
                </span>
              )}
            </div>

            {/* Utility Actions */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleDuplicateCompare}
                title="Duplica lo scenario e apri il confronto affiancato"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Copy className="w-3.5 h-3.5" /> <span className="hidden md:inline">Confronta</span>
              </button>
              <button
                type="button"
                onClick={handleSaveLocal}
                title="Salva nel browser"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Save className="w-3.5 h-3.5" /> <span className="hidden md:inline">Salva</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                title="Copia link condivisibile"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Link2 className="w-3.5 h-3.5" /> <span className="hidden lg:inline">Link</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                title="Esporta JSON"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Download className="w-3.5 h-3.5" /> <span className="hidden xl:inline">JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Importa JSON"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-white hover:bg-white/15"
              >
                <Upload className="w-3.5 h-3.5" /> <span className="hidden xl:inline">Importa</span>
              </button>
              <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={handleImportJson} className="hidden" />
              <button
                type="button"
                onClick={handleReset}
                title="Ripristina piano base"
                className="inline-flex items-center rounded-md border border-white/15 bg-white/5 p-1.5 text-xs text-[#a8bcbf] hover:text-white hover:bg-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation sub-bar */}
        <div className="border-t border-white/10 bg-[#0b3038]">
          <div className="mx-auto max-w-[1540px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
            <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Sezioni risultati">
              {(
                [
                  ["panoramica", "Panoramica e Cassa", Wallet],
                  ["economia", "Conto Economico e Sensibilità", BarChart3],
                  ["confronto", "Confronto Scenari", GitCompare],
                  ["fonti", "Fonti, Regole e Differenze", BookOpen],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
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

            <div className="flex items-center gap-2 py-1 text-[11px]">
              {isComputing ? (
                <span className="inline-flex items-center gap-1 text-[#2de6c4]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Ricalcolo…
                </span>
              ) : okRes ? (
                <span className="inline-flex items-center gap-1.5 text-[#a8bcbf] tabular-nums">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2de6c4]" />
                  <span>
                    {okRes.riconciliazioni.filter((x) => x.ok).length}/{okRes.riconciliazioni.length} controlli ·{" "}
                    {Math.max(1, Math.round(okRes.elapsedMs))} ms
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" /> Dati da completare
                </span>
              )}

              <button
                type="button"
                onClick={() => setMobileInputsOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 rounded-md bg-[#ffd23f] px-2.5 py-1 text-xs font-bold text-[#041a20]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Modifica ipotesi
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Saved scenarios bar */}
      {savedScenarios.length > 0 && (
        <div className="border-b border-[#dedbd2] bg-[#eceae3]">
          <div className="mx-auto max-w-[1540px] px-4 sm:px-6 py-1.5 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-[11px] font-semibold text-[#63757a] shrink-0">Scenari salvati:</span>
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

      {/* Main Two-Column Layout: Inputs LEFT, Results RIGHT */}
      <main className="mx-auto w-full max-w-[1540px] flex-1 px-4 sm:px-6 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-5 items-start">
          {/* Desktop Left Column: Input */}
          <aside className="hidden lg:block sticky top-[104px] max-h-[calc(100vh-120px)] overflow-y-auto pr-1">
            <InputsSidebar config={config} onChange={setConfig} onReset={handleReset} />
          </aside>

          {/* Mobile Drawer for Inputs */}
          {mobileInputsOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/40" onClick={() => setMobileInputsOpen(false)} />
              <div className="relative z-10 w-[min(94vw,420px)] bg-[#f4f3ef] h-full overflow-y-auto p-4 shadow-2xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold">Ipotesi e scelte</span>
                  <button
                    type="button"
                    onClick={() => setMobileInputsOpen(false)}
                    className="rounded-lg border border-[#dedbd2] bg-white p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <InputsSidebar config={config} onChange={setConfig} onReset={handleReset} />
              </div>
            </div>
          )}

          {/* Right Column: Results */}
          <div className="min-w-0 space-y-4">
            {simResult.status === "error" && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-900 space-y-2" role="alert">
                <div className="flex items-center gap-2 font-bold text-rose-800">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  Combinazione di input non valida
                </div>
                <p className="text-xs leading-relaxed">{simResult.messaggio}</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-900"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Ripristina piano base
                </button>
              </div>
            )}

            {simResult.status === "missing_data" && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 space-y-2" role="alert">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  Valori sconosciuti da completare
                </div>
                <p className="text-xs leading-relaxed">
                  Un valore sconosciuto non viene mai trasformato silenziosamente in zero. Inserisci una stima esplicita
                  nel pannello a sinistra:
                </p>
                <ul className="space-y-1.5 text-xs">
                  {simResult.campiMancanti.map((m) => (
                    <li key={m.campo} className="rounded-lg bg-white border border-amber-200 p-2.5">
                      <div className="font-bold text-[#041a20]">{m.campo}</div>
                      <div className="text-[11px] text-[#4a5f64]">{m.motivo}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "panoramica" && okRes && (
              <OverviewPanel config={config} res={okRes} onExportCsv={handleExportCsv} />
            )}
            {activeTab === "economia" && okRes && (
              <EconomicsPanel
                config={config}
                res={okRes}
                sensitivity={sensitivity}
                sensitivityStale={sensitivityStale}
                sensitivityRunning={sensitivityRunning}
                sensitivityElapsedMs={sensitivityElapsedMs}
                onRunSensitivity={handleRunSensitivity}
              />
            )}
            {activeTab === "confronto" && okRes && (
              <ComparePanel
                configA={config}
                resA={okRes}
                configB={compareConfig}
                resB={compareResult}
                savedScenarios={savedScenarios}
                onSelectB={setCompareConfig}
                onDuplicateAToB={handleDuplicateCompare}
              />
            )}
            {activeTab === "fonti" && <SourcesPanel res={okRes} />}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#dedbd2] bg-white py-2.5 px-4 sm:px-6 text-[11px] text-[#63757a]">
        <div className="mx-auto max-w-[1540px] flex flex-wrap items-center justify-between gap-2">
          <span>
            Toof · Simulatore Business Plan (calcolo autonomo nel browser, nessun backend né invio di email o dati).
          </span>
          <span>
            Listini tecnici da <code>03_costi_dati.csv</code>. Le ipotesi di crescita sono strumenti esplorativi, non
            previsioni validate.
          </span>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-[#041a20] text-white px-4 py-2.5 text-xs font-medium shadow-lg">
          <Check className="w-4 h-4 text-[#2de6c4]" />
          {toast}
        </div>
      )}
    </div>
  );
}
