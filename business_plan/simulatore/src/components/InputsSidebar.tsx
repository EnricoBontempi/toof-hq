import React, { useState } from "react";
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  Euro,
  Megaphone,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  Users,
} from "lucide-react";
import { calcolaDirettaFormulaMese, getDirettaMese } from "../engine/presets";
import {
  type AreaCollaboratore,
  type CategoriaFornitore,
  type CollaboratoreRow,
  type EvidenzaStato,
  type FornitoreRow,
  type MetodoIncasso,
  type ModalitaServizio,
  NOMI_AREE_COLLABORATORE,
  NOMI_CATEGORIE_FORNITORE,
  type ProviderCloud,
  type SimConfig,
  type StackAi,
} from "../engine/types";
import { EVIDENZA_BADGE, fmtEur, fmtNum, fmtPct } from "../utils/format";

interface InputsSidebarProps {
  config: SimConfig;
  onChange: (next: SimConfig) => void;
  onReset: () => void;
}

type SectionKey = "calendario" | "prezzo" | "acquisizione" | "persone" | "tecnologia" | "altre";

const Tag: React.FC<{ stato: EvidenzaStato }> = ({ stato }) => {
  const info = EVIDENZA_BADGE[stato];
  return (
    <span
      title={info.desc}
      className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none ${info.cls}`}
    >
      {info.label}
    </span>
  );
};

interface NumFieldProps {
  label: string;
  unit?: string;
  help: string;
  stato: EvidenzaStato;
  value: number | null;
  onChange: (val: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  nullable?: boolean;
  placeholder?: string;
  asPercent?: boolean;
  inputId?: string;
}

const NumField: React.FC<NumFieldProps> = ({
  label,
  unit,
  help,
  stato,
  value,
  onChange,
  min,
  max,
  step = 1,
  nullable = false,
  placeholder = "",
  asPercent = false,
  inputId,
}) => {
  const displayVal =
    value === null || Number.isNaN(value)
      ? ""
      : asPercent
        ? Math.round(value * 10000) / 100
        : value;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-semibold text-[#041a20] leading-tight">
          {label}
          {unit && <span className="ml-1 font-normal text-[#63757a]">({unit})</span>}
        </label>
        <Tag stato={stato} />
      </div>
      <input
        id={inputId}
        type="number"
        value={displayVal}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === "") {
            if (nullable) onChange(null);
            else onChange(0);
            return;
          }
          const num = parseFloat(raw);
          if (!Number.isFinite(num)) return;
          onChange(asPercent ? num / 100 : num);
        }}
        className="w-full rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#041a20] tabular-nums focus:border-[#09544d] focus:outline-none focus:ring-1 focus:ring-[#09544d]"
      />
      <p className="text-[11px] leading-snug text-[#63757a]">{help}</p>
    </div>
  );
};

interface ToggleFieldProps {
  label: string;
  help: string;
  stato: EvidenzaStato;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleField: React.FC<ToggleFieldProps> = ({ label, help, stato, checked, onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between gap-2">
      <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#041a20]">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-3.5 w-3.5 rounded border-[#dedbd2] accent-[#09544d]"
        />
        <span>{label}</span>
      </label>
      <Tag stato={stato} />
    </div>
    <p className="text-[11px] leading-snug text-[#63757a] pl-5">{help}</p>
  </div>
);

interface SectionAccordionProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  badge?: string;
  children: React.ReactNode;
}

const SectionAccordion: React.FC<SectionAccordionProps> = ({
  title,
  subtitle,
  icon,
  open,
  onToggle,
  badge,
  children,
}) => (
  <section className="rounded-xl border border-[#dedbd2] bg-white shadow-xs overflow-hidden">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-[#f9f8f5] transition-colors"
      aria-expanded={open}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#09544d]/10 text-[#09544d]">
          {icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#041a20]">{title}</span>
            {badge && (
              <span className="rounded-full bg-[#eceae3] px-1.5 py-0.5 text-[10px] font-semibold text-[#041a20]">
                {badge}
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#63757a] truncate">{subtitle}</div>
        </div>
      </div>
      {open ? (
        <ChevronDown className="w-4 h-4 shrink-0 text-[#63757a]" />
      ) : (
        <ChevronRight className="w-4 h-4 shrink-0 text-[#63757a]" />
      )}
    </button>
    {open && <div className="border-t border-[#eceae3] px-3.5 py-3 space-y-3.5 bg-[#fcfcfa]">{children}</div>}
  </section>
);

export const InputsSidebar: React.FC<InputsSidebarProps> = ({ config, onChange, onReset }) => {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    calendario: true,
    prezzo: true,
    acquisizione: true,
    persone: true,
    tecnologia: false,
    altre: false,
  });
  const [showMonthlyEditor, setShowMonthlyEditor] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggle = (k: SectionKey) => setOpenSections((prev) => ({ ...prev, [k]: !prev[k] }));

  const patch = (updates: Partial<SimConfig>) => {
    onChange({
      ...config,
      id: config.id.startsWith("preset_") ? `custom_${Date.now()}` : config.id,
      nome: config.id.startsWith("preset_") ? "Scenario personalizzato" : config.nome,
      presetOrigine: "personalizzato",
      ...updates,
    });
  };

  // Helpers Collaboratori
  const addCollaboratore = () => {
    const row: CollaboratoreRow = {
      id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      descrizione: "Assistenza telefonica",
      numeroPersone: 1,
      costoMensileAzienda: 1000,
      meseIngresso: Math.min(config.orizzonteMesi, Math.max(1, config.meseLancio + 1)),
      meseUscita: null,
      area: "assistenza_attivazione",
    };
    patch({ collaboratori: [...config.collaboratori, row] });
  };

  const updateCollaboratore = (id: string, upd: Partial<CollaboratoreRow>) => {
    patch({
      collaboratori: config.collaboratori.map((c) => (c.id === id ? { ...c, ...upd } : c)),
    });
  };

  const duplicateCollaboratore = (row: CollaboratoreRow) => {
    const copy: CollaboratoreRow = {
      ...row,
      id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      descrizione: `${row.descrizione} (copia)`,
    };
    patch({ collaboratori: [...config.collaboratori, copy] });
  };

  const removeCollaboratore = (id: string) => {
    patch({ collaboratori: config.collaboratori.filter((c) => c.id !== id) });
  };

  // Helpers Fornitori
  const addFornitore = () => {
    const row: FornitoreRow = {
      id: `forn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      descrizione: "Agenzia / consulenza",
      importo: 10000,
      tipo: "una_tantum",
      meseInizio: Math.min(config.orizzonteMesi, 3),
      meseFine: null,
      categoria: "vendita_marketing",
      regimeIva: "it22",
    };
    patch({ fornitori: [...config.fornitori, row] });
  };

  const updateFornitore = (id: string, upd: Partial<FornitoreRow>) => {
    patch({
      fornitori: config.fornitori.map((f) => (f.id === id ? { ...f, ...upd } : f)),
    });
  };

  const duplicateFornitore = (row: FornitoreRow) => {
    const copy: FornitoreRow = {
      ...row,
      id: `forn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      descrizione: `${row.descrizione} (copia)`,
    };
    patch({ fornitori: [...config.fornitori, copy] });
  };

  const removeFornitore = (id: string) => {
    patch({ fornitori: config.fornitori.filter((f) => f.id !== id) });
  };

  // Helpers Tranche Capitale
  const addTranche = () => {
    patch({
      trancheCapitale: [
        ...config.trancheCapitale,
        {
          id: `tr_${Date.now()}`,
          mese: Math.min(config.orizzonteMesi, 12),
          importo: 150_000,
          etichetta: `Tranche ${config.trancheCapitale.length + 1}`,
        },
      ],
    });
  };

  const poltroneMedie =
    1 * config.mixPoltrone.p1 + 2 * config.mixPoltrone.p2 + 3 * config.mixPoltrone.p3;
  const canoneMedioStudio = config.prezzoPoltronaMese * poltroneMedie;
  const mixSomma = config.mixPoltrone.p1 + config.mixPoltrone.p2 + config.mixPoltrone.p3;

  return (
    <div className="space-y-2.5 pb-6">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-bold text-[#041a20]">Ipotesi e scelte operative</h2>
          <p className="text-[11px] text-[#63757a]">
            Ogni modifica aggiorna subito i risultati a destra.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg border border-[#dedbd2] bg-white px-2 py-1 text-[11px] font-medium text-[#4a5f64] hover:bg-[#f4f3ef]"
          title="Ripristina i valori iniziali"
        >
          <RotateCcw className="w-3 h-3" /> Ripristina
        </button>
      </div>

      {/* ==================================================================== 1. CALENDARIO E RACCOLTA */}
      <SectionAccordion
        title="1. Calendario e raccolta"
        subtitle={`Orizzonte ${config.orizzonteMesi} mesi · Lancio mese ${config.meseLancio}`}
        icon={<Calendar className="w-4 h-4" />}
        open={openSections.calendario}
        onToggle={() => toggle("calendario")}
      >
        {/* Orizzonte */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">
              Orizzonte da pianificare <span className="font-normal text-[#63757a]">(mesi)</span>
            </span>
            <Tag stato="scelta" />
          </div>
          <div className="grid grid-cols-5 gap-1">
            {[12, 18, 24, 36, 60].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() =>
                  patch({
                    orizzonteMesi: h,
                    meseLancio: Math.min(config.meseLancio, h),
                    meseRaccolta: Math.min(config.meseRaccolta, h),
                  })
                }
                className={`rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
                  config.orizzonteMesi === h
                    ? "bg-[#09544d] text-white border-[#09544d]"
                    : "bg-white text-[#041a20] border-[#dedbd2] hover:bg-[#f4f3ef]"
                }`}
              >
                {h}m
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#63757a]">
            Calcola esclusivamente l’orizzonte selezionato: fabbisogno, grafici e tabella si fermano al mese{" "}
            {config.orizzonteMesi}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <NumField
            inputId="input-mese-lancio"
            label="Mese di lancio"
            unit="1–60"
            help="Input diretto (base: mese 4). Nessuno slittamento automatico."
            stato="scelta"
            value={config.meseLancio}
            min={1}
            max={config.orizzonteMesi}
            step={1}
            onChange={(v) => patch({ meseLancio: Math.max(1, Math.min(config.orizzonteMesi, Math.trunc(v ?? 4))) })}
          />
          <NumField
            inputId="input-mese-raccolta"
            label="Mese raccolta"
            unit="1–60"
            help="Mese in cui entra in cassa il capitale raccolto."
            stato="scelta"
            value={config.meseRaccolta}
            min={1}
            max={config.orizzonteMesi}
            step={1}
            onChange={(v) => patch({ meseRaccolta: Math.max(1, Math.min(config.orizzonteMesi, Math.trunc(v ?? 1))) })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#041a20]">Mese 1 del piano</label>
              <Tag stato="scelta" />
            </div>
            <input
              type="month"
              value={config.meseInizioPiano}
              onChange={(e) => e.target.value && patch({ meseInizioPiano: e.target.value })}
              className="w-full rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#041a20]"
            />
            <p className="text-[11px] text-[#63757a]">Data di partenza per calendario e scadenze IVA/imposte.</p>
          </div>
          <NumField
            label="Cassa iniziale"
            unit="€"
            help="Liquidità già disponibile prima della raccolta (base: 0 €)."
            stato="scelta"
            value={config.cassaIniziale}
            min={0}
            step={1000}
            onChange={(v) => patch({ cassaIniziale: Math.max(0, v ?? 0) })}
          />
        </div>

        {/* Modalità capitale */}
        <div className="space-y-2 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">Modalità di pianificazione del capitale</span>
            <Tag stato="scelta" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ["fabbisogno", "Calcola fabbisogno"],
                ["capitale_disponibile", "Capitale disponibile"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => patch({ modalitaCapitale: m })}
                className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${
                  config.modalitaCapitale === m
                    ? "bg-[#041a20] text-white border-[#041a20]"
                    : "bg-[#f4f3ef] text-[#4a5f64] border-[#dedbd2]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {config.modalitaCapitale === "capitale_disponibile" && (
            <div className="space-y-2 pt-1 border-t border-[#eceae3]">
              <div className="text-[11px] text-[#4a5f64]">
                Inserisci il capitale che intendi raccogliere (una o più tranche): il simulatore calcola se basta per{" "}
                {config.orizzonteMesi} mesi o in che mese si esaurisce.
              </div>
              {config.trancheCapitale.map((tr) => (
                <div key={tr.id} className="grid grid-cols-[1fr_70px_28px] gap-1.5 items-center">
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={tr.importo}
                    aria-label="Importo tranche capitale (€)"
                    onChange={(e) =>
                      patch({
                        trancheCapitale: config.trancheCapitale.map((x) =>
                          x.id === tr.id ? { ...x, importo: Math.max(0, parseFloat(e.target.value) || 0) } : x,
                        ),
                      })
                    }
                    className="rounded-md border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                  />
                  <div className="relative">
                    <span className="absolute left-1.5 top-1 text-[10px] text-[#63757a]">m</span>
                    <input
                      type="number"
                      min={1}
                      max={config.orizzonteMesi}
                      value={tr.mese}
                      aria-label="Mese di incasso tranche"
                      onChange={(e) =>
                        patch({
                          trancheCapitale: config.trancheCapitale.map((x) =>
                            x.id === tr.id
                              ? { ...x, mese: Math.max(1, Math.min(config.orizzonteMesi, parseInt(e.target.value, 10) || 1)) }
                              : x,
                          ),
                        })
                      }
                      className="w-full rounded-md border border-[#dedbd2] pl-5 pr-1.5 py-1 text-xs tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={config.trancheCapitale.length <= 1}
                    onClick={() =>
                      patch({ trancheCapitale: config.trancheCapitale.filter((x) => x.id !== tr.id) })
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#63757a] hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30"
                    title="Rimuovi tranche"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addTranche}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#09544d] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Aggiungi seconda tranche
              </button>
            </div>
          )}
        </div>

        {/* Riserva di sicurezza */}
        <div className="space-y-2 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">Riserva di sicurezza (separata dal deficit)</span>
            <Tag stato="scelta" />
          </div>
          <select
            value={config.riserva.criterio}
            onChange={(e) => {
              const c = e.target.value;
              if (c === "mesi_uscite") patch({ riserva: { criterio: "mesi_uscite", mesi: 6 } });
              else if (c === "importo") patch({ riserva: { criterio: "importo", eur: 50_000 } });
              else patch({ riserva: { criterio: "margine_pct", pct: 0.25 } });
            }}
            className="w-full rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-medium"
          >
            <option value="mesi_uscite">Mesi di uscite medie (cuscinetto di cassa)</option>
            <option value="importo">Importo fisso in euro</option>
            <option value="margine_pct">Percentuale sul deficit massimo</option>
          </select>
          {config.riserva.criterio === "mesi_uscite" && (
            <NumField
              label="Mesi di riserva"
              unit="mesi"
              help="Cassa minima da mantenere al punto più basso (0 = nessuna riserva)."
              stato="scelta"
              value={config.riserva.mesi}
              min={0}
              max={18}
              step={1}
              onChange={(v) => patch({ riserva: { criterio: "mesi_uscite", mesi: Math.max(0, v ?? 0) } })}
            />
          )}
          {config.riserva.criterio === "importo" && (
            <NumField
              label="Riserva fissa"
              unit="€"
              help="Liquidità minima da tenere sempre sul conto."
              stato="scelta"
              value={config.riserva.eur}
              min={0}
              step={5000}
              onChange={(v) => patch({ riserva: { criterio: "importo", eur: Math.max(0, v ?? 0) } })}
            />
          )}
          {config.riserva.criterio === "margine_pct" && (
            <NumField
              label="Margine di sicurezza sul deficit"
              unit="%"
              help="Percentuale aggiunta sopra il deficit massimo di cassa."
              stato="scelta"
              value={config.riserva.pct}
              asPercent
              min={0}
              max={100}
              step={5}
              onChange={(v) => patch({ riserva: { criterio: "margine_pct", pct: Math.max(0, v ?? 0) } })}
            />
          )}
        </div>
      </SectionAccordion>

      {/* ==================================================================== 2. PREZZO E CLIENTI */}
      <SectionAccordion
        title="2. Prezzo e clienti"
        subtitle={`${fmtEur(config.prezzoPoltronaMese)}/poltrona · ${fmtEur(canoneMedioStudio)}/studio/mese`}
        icon={<Euro className="w-4 h-4" />}
        open={openSections.prezzo}
        onToggle={() => toggle("prezzo")}
      >
        <NumField
          inputId="input-prezzo-poltrona"
          label="Canone per poltrona"
          unit="€/poltrona/mese, IVA esclusa"
          help={`Con ${poltroneMedie.toFixed(2)} poltrone medie equivale a ${fmtEur(canoneMedioStudio)}/mese (${fmtEur(canoneMedioStudio * 12)}/anno) per studio.`}
          stato="scelta"
          value={config.prezzoPoltronaMese}
          min={0}
          step={1}
          onChange={(v) => patch({ prezzoPoltronaMese: Math.max(0, v ?? 0) })}
        />

        {/* Mix poltrone */}
        <div className="space-y-1.5 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">
              Mix studi per numero di poltrone{" "}
              <span className={Math.abs(mixSomma - 1) > 1e-3 ? "text-rose-700 font-bold" : "text-[#63757a]"}>
                (somma {fmtPct(mixSomma, 0)})
              </span>
            </span>
            <Tag stato="stima" />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["p1", "1 poltrona"],
                ["p2", "2 poltrone"],
                ["p3", "3 poltrone"],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k}>
                <label className="block text-[10px] font-medium text-[#63757a] mb-0.5">{lbl} (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(config.mixPoltrone[k] * 100)}
                  onChange={(e) => {
                    const pct = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) / 100;
                    patch({ mixPoltrone: { ...config.mixPoltrone, [k]: pct } });
                  }}
                  className="w-full rounded-md border border-[#dedbd2] px-2 py-1 text-xs tabular-nums"
                />
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#63757a]">
            Cambia sia il canone medio per studio sia i consumi AI e documenti per dimensione.
          </p>
        </div>

        {/* Pagamento annuale vs mensile */}
        <div className="space-y-2 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">Modalità di pagamento del canone</span>
            <Tag stato="scelta" />
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              [1, "100% Annuale"],
              [0.5, "50% / 50%"],
              [0, "100% Mensile"],
            ].map(([q, lbl]) => (
              <button
                key={String(q)}
                type="button"
                onClick={() => patch({ quotaAnnuale: Number(q) })}
                className={`rounded-md border py-1 text-[11px] font-semibold ${
                  Math.abs(config.quotaAnnuale - Number(q)) < 1e-4
                    ? "bg-[#09544d] text-white border-[#09544d]"
                    : "bg-[#f4f3ef] text-[#4a5f64] border-[#dedbd2]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumField
              label="Quota annuale anticipata"
              unit="%"
              help="Incasso 12 mesi anticipato (risconti passivi); il resto è mensile."
              stato="scelta"
              value={config.quotaAnnuale}
              asPercent
              min={0}
              max={100}
              step={5}
              onChange={(v) => patch({ quotaAnnuale: Math.max(0, Math.min(1, v ?? 1)) })}
            />
            <NumField
              label="Maggiorazione mensile"
              unit="%"
              help="Sovrapprezzo sui soli contratti mensili (0% = stesso prezzo)."
              stato="scelta"
              value={config.maggiorazioneMensilePct}
              asPercent
              min={0}
              max={100}
              step={5}
              onChange={(v) => patch({ maggiorazioneMensilePct: Math.max(0, v ?? 0) })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <NumField
            label="Giorni di incasso"
            unit="giorni"
            help="0 = incasso immediato; 30 = incasso al mese successivo alla fattura."
            stato="stima"
            value={config.giorniIncasso}
            min={0}
            max={90}
            step={15}
            onChange={(v) => patch({ giorniIncasso: Math.max(0, v ?? 0) })}
          />
          <NumField
            label="Tempo attivazione"
            unit="settimane"
            help="Tempo tra firma e avvio (0 = stesso mese, 1–4 sett. = +1 mese)."
            stato="stima"
            value={config.settimaneAttivazione}
            min={0}
            max={12}
            step={1}
            onChange={(v) => patch({ settimaneAttivazione: Math.max(0, v ?? 0) })}
          />
        </div>

        {/* Piloti */}
        <div className="space-y-2 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#041a20]">Studi pilota iniziali</span>
            <Tag stato="scelta" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumField
              label="Numero piloti"
              unit="studi"
              help="0 = nessun pilota. Non ritardano il mese di lancio."
              stato="scelta"
              value={config.pilotiNumero}
              min={0}
              step={1}
              onChange={(v) => patch({ pilotiNumero: Math.max(0, Math.trunc(v ?? 0)) })}
            />
            <NumField
              label="Mese inizio piloti"
              unit="mese"
              help="Mese in cui i piloti iniziano a usare Toof."
              stato="scelta"
              value={config.pilotiMeseInizio}
              min={1}
              max={config.orizzonteMesi}
              step={1}
              onChange={(v) => patch({ pilotiMeseInizio: Math.max(1, Math.trunc(v ?? 2)) })}
            />
            <NumField
              label="Durata pilota"
              unit="mesi"
              help="Mesi di prova pilota prima della conversione."
              stato="scelta"
              value={config.pilotiDurataMesi}
              min={1}
              max={12}
              step={1}
              onChange={(v) => patch({ pilotiDurataMesi: Math.max(1, Math.trunc(v ?? 2)) })}
            />
            <NumField
              label="Conversione piloti"
              unit="%"
              help="Quota di piloti che diventa cliente a pagamento."
              stato="scelta"
              value={config.pilotiConversione}
              asPercent
              min={0}
              max={100}
              step={5}
              onChange={(v) => patch({ pilotiConversione: Math.max(0, Math.min(1, v ?? 0)) })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#041a20]">Prezzo durante il pilota</label>
            <div className="grid grid-cols-3 gap-1">
              {[
                [0, "Gratuito (0%)"],
                [0.5, "Scontato (50%)"],
                [1, "Pieno (100%)"],
              ].map(([q, lbl]) => (
                <button
                  key={String(q)}
                  type="button"
                  onClick={() => patch({ pilotiQuotaPrezzo: Number(q) })}
                  className={`rounded-md border py-1 text-[11px] font-medium ${
                    Math.abs(config.pilotiQuotaPrezzo - Number(q)) < 1e-4
                      ? "bg-[#09544d] text-white border-[#09544d]"
                      : "bg-[#f4f3ef] text-[#4a5f64] border-[#dedbd2]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rinnovi, cessazioni, prova */}
        <div className="grid grid-cols-2 gap-2.5">
          <NumField
            label="Rinnovo annuale"
            unit="%"
            help="Quota di studi che rinnova alla scadenza dei 12 mesi."
            stato="scelta"
            value={config.tassoRinnovoAnnuale}
            asPercent
            min={0}
            max={100}
            step={1}
            onChange={(v) => patch({ tassoRinnovoAnnuale: Math.max(0, Math.min(1, v ?? 0.85)) })}
          />
          <NumField
            label="Cessazioni nell'anno"
            unit="%/anno"
            help="Abbandoni anticipati durante il contratto annuale."
            stato="scelta"
            value={config.cessazioneAnnuaAnticipata}
            asPercent
            min={0}
            max={50}
            step={1}
            onChange={(v) => patch({ cessazioneAnnuaAnticipata: Math.max(0, Math.min(1, v ?? 0.02)) })}
          />
          <NumField
            label="Periodo di prova"
            unit="giorni"
            help="Giorni con diritto di recesso e rimborso (0 = nessuna prova)."
            stato="scelta"
            value={config.giorniProva}
            min={0}
            max={60}
            step={15}
            onChange={(v) => {
              const g = Math.max(0, Math.trunc(v ?? 0));
              patch({ giorniProva: g, quotaRecessoProva: g === 0 ? 0 : config.quotaRecessoProva });
            }}
          />
          <NumField
            label="Recessi in prova"
            unit="%"
            help="Quota di nuovi studi che recede durante il periodo di prova."
            stato="scelta"
            value={config.quotaRecessoProva}
            asPercent
            min={0}
            max={50}
            step={1}
            onChange={(v) => patch({ quotaRecessoProva: Math.max(0, Math.min(1, v ?? 0)) })}
          />
        </div>

        {config.quotaAnnuale < 1 && (
          <NumField
            label="Abbandono contratti mensili"
            unit="%/mese"
            help="Quota mensile di disdetta applicata ai soli contratti mensili."
            stato="scelta"
            value={config.abbandonoMensile}
            asPercent
            min={0}
            max={30}
            step={0.5}
            onChange={(v) => patch({ abbandonoMensile: Math.max(0, Math.min(1, v ?? 0.02)) })}
          />
        )}

        {/* Referral */}
        <div className="space-y-2 rounded-lg border border-[#dedbd2] bg-white p-2.5">
          <ToggleField
            label="Programma referral attivo (1/3 di sconto per 12 mesi)"
            help="Ogni nuovo studio presentato che diventa cliente dà 1/3 di sconto per 12 mesi al presentatore (3 presentati = anno gratis, tetto 100%)."
            stato="scelta"
            checked={config.referralAttivo}
            onChange={(checked) => patch({ referralAttivo: checked })}
          />
          {config.referralAttivo && (
            <div className="space-y-2 pt-1.5 border-t border-[#eceae3] text-[11px] text-[#4a5f64]">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-[#041a20]">Maturazione premio</label>
                  <select
                    value={config.referralMaturazione}
                    onChange={(e) =>
                      patch({
                        referralMaturazione: e.target.value as SimConfig["referralMaturazione"],
                      })
                    }
                    className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
                  >
                    <option value="fine_prova">Dopo fine prova (consigliato)</option>
                    <option value="attivazione">All’attivazione del presentato</option>
                    <option value="permanenza">Dopo permanenza minima</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[#041a20]">Utilizzo premio</label>
                  <select
                    value={config.referralApplicazione}
                    onChange={(e) =>
                      patch({
                        referralApplicazione: e.target.value as SimConfig["referralApplicazione"],
                      })
                    }
                    className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
                  >
                    <option value="credito_rinnovo">Credito al rinnovo (base)</option>
                    <option value="fatture_successive">Su fatture successive</option>
                    <option value="rimborso">Nota di credito / rimborso</option>
                  </select>
                </div>
              </div>
              <p className="leading-snug text-[#63757a]">
                Convenzione esplicita: max {config.referralTettoPremiAnno} premi per studio ogni 12 mesi (= gratuità
                100% del canone, mai credito negativo). Se il presentatore cessa prima dell’uso, il credito{" "}
                {config.referralDecadenza === "perso" ? "decade" : "viene rimborsato"}.
              </p>
            </div>
          )}
        </div>
      </SectionAccordion>

      {/* ==================================================================== 3. ACQUISIZIONE */}
      <SectionAccordion
        title="3. Acquisizione clienti"
        subtitle={
          config.modalitaAcquisizione === "diretta"
            ? "Modalità A: clienti inseriti direttamente"
            : "Modalità B: acquisizione per canale"
        }
        icon={<Megaphone className="w-4 h-4" />}
        open={openSections.acquisizione}
        onToggle={() => toggle("acquisizione")}
      >
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-2 text-[11px] text-amber-950">
          La crescita è un’<strong>ipotesi esplorativa</strong>, non una previsione validata. Le due modalità sono{" "}
          <strong>alternative</strong> e non vengono mai sommate.
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ["diretta", "A. Clienti diretti"],
              ["canali", "B. Per canale"],
            ] as const
          ).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              onClick={() => patch({ modalitaAcquisizione: m })}
              className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors ${
                config.modalitaAcquisizione === m
                  ? "bg-[#09544d] text-white border-[#09544d]"
                  : "bg-white text-[#4a5f64] border-[#dedbd2] hover:bg-[#f4f3ef]"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {config.modalitaAcquisizione === "diretta" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <NumField
                inputId="input-nuovi-lancio"
                label="Nuovi studi al lancio"
                unit="studi/mese"
                help={`Nuovi contratti firmati nel mese ${config.meseLancio}.`}
                stato="scelta"
                value={config.direttaNuoviAlLancio}
                min={0}
                step={1}
                onChange={(v) => patch({ direttaNuoviAlLancio: Math.max(0, v ?? 0) })}
              />
              <NumField
                label="Crescita mensile"
                unit="%/mese"
                help="Incremento mensile dei nuovi studi (senza tetti arbitrari)."
                stato="scelta"
                value={config.direttaCrescitaMensilePct}
                asPercent
                min={-50}
                max={100}
                step={1}
                onChange={(v) => patch({ direttaCrescitaMensilePct: v ?? 0 })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <NumField
                label="Tetto mensile (opzionale)"
                unit="studi/mese"
                help="Lascia vuoto per esplorare senza tetto massimo."
                stato="scelta"
                value={config.direttaTettoMensile}
                nullable
                placeholder="Nessun tetto"
                min={1}
                step={5}
                onChange={(v) => patch({ direttaTettoMensile: v !== null ? Math.max(0, v) : null })}
              />
              <NumField
                label="Budget variabile / studio"
                unit="€/nuovo studio"
                help="Opzionale (0 € = nessun budget pubblicitario obbligatorio)."
                stato="scelta"
                value={config.direttaCostoVariabileStudio}
                min={0}
                step={50}
                onChange={(v) => patch({ direttaCostoVariabileStudio: Math.max(0, v ?? 0) })}
              />
            </div>

            {config.referralAttivo && (
              <NumField
                label="Di cui provenienti da referral"
                unit="% dei nuovi"
                help="Quota inclusa nel totale sopra (mai sommata): attiva lo sconto referral per gli studi presentatori."
                stato="scelta"
                value={config.direttaQuotaReferral}
                asPercent
                min={0}
                max={80}
                step={5}
                onChange={(v) => patch({ direttaQuotaReferral: Math.max(0, Math.min(1, v ?? 0)) })}
              />
            )}

            {/* Editor mensile manuale */}
            <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowMonthlyEditor((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#09544d] hover:underline"
                >
                  {showMonthlyEditor ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  Modifica nuovi studi mese per mese
                </button>
                {Object.keys(config.direttaPercorsoManuale).length > 0 && (
                  <button
                    type="button"
                    onClick={() => patch({ direttaPercorsoManuale: {} })}
                    className="text-[11px] text-rose-700 hover:underline"
                  >
                    Azzera modifiche ({Object.keys(config.direttaPercorsoManuale).length})
                  </button>
                )}
              </div>

              {showMonthlyEditor && (
                <div className="space-y-2">
                  <p className="text-[11px] text-[#63757a]">
                    Inserisci un numero in uno o più mesi dal lancio (m{config.meseLancio}) per sovrascrivere la curva
                    automatica. Lascia vuoto per usare il valore della formula.
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-1">
                    {Array.from({ length: config.orizzonteMesi - config.meseLancio + 1 }, (_, i) => {
                      const m = config.meseLancio + i;
                      const isOver = m in config.direttaPercorsoManuale;
                      const val = getDirettaMese(config, m);
                      const formulaVal = calcolaDirettaFormulaMese(config, m);
                      return (
                        <div key={m} className="space-y-0.5">
                          <label className="block text-[10px] font-semibold text-[#4a5f64]">
                            Mese {m} {isOver && <span className="text-[#09544d]">●</span>}
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={isOver ? config.direttaPercorsoManuale[m] : ""}
                            placeholder={fmtNum(formulaVal, 1)}
                            onChange={(e) => {
                              const next = { ...config.direttaPercorsoManuale };
                              if (e.target.value === "") {
                                delete next[m];
                              } else {
                                next[m] = Math.max(0, parseFloat(e.target.value) || 0);
                              }
                              patch({ direttaPercorsoManuale: next });
                            }}
                            title={`Attuale: ${fmtNum(val, 1)} nuovi studi`}
                            className={`w-full rounded border px-1.5 py-1 text-[11px] tabular-nums ${
                              isOver ? "border-[#09544d] bg-[#14c9a8]/10 font-bold" : "border-[#dedbd2] bg-white"
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* MODALITÀ B: ACQUISIZIONE PER CANALE */
          <div className="space-y-3">
            {/* Canale 1: Outreach Email */}
            <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
              <ToggleField
                label="Outreach email (contatti raccolti)"
                help="Distingue contatti unici raggiunti da messaggi ripetuti. Zero spesa pubblicitaria obbligatoria."
                stato="scelta"
                checked={config.canaleEmail.attivo}
                onChange={(attivo) => patch({ canaleEmail: { ...config.canaleEmail, attivo } })}
              />
              {config.canaleEmail.attivo && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#eceae3]">
                  <NumField
                    label="Bacino contatti"
                    unit="studi unici"
                    help="Contatti disponibili (non diventano automaticamente clienti)."
                    stato="scelta"
                    value={config.canaleEmail.bacinoContatti}
                    min={0}
                    step={250}
                    onChange={(v) => patch({ canaleEmail: { ...config.canaleEmail, bacinoContatti: Math.max(0, v ?? 0) } })}
                  />
                  <NumField
                    label="Contatti unici / mese"
                    unit="nuovi/mese"
                    help="Nuovi studi contattati ogni mese fino a esaurimento bacino."
                    stato="scelta"
                    value={config.canaleEmail.contattiUniciMese}
                    min={0}
                    step={50}
                    onChange={(v) =>
                      patch({ canaleEmail: { ...config.canaleEmail, contattiUniciMese: Math.max(0, v ?? 0) } })
                    }
                  />
                  <NumField
                    label="Messaggi per contatto"
                    unit="email/studio"
                    help="Include eventuali follow-up (separato dai contatti unici)."
                    stato="scelta"
                    value={config.canaleEmail.messaggiPerContatto}
                    min={1}
                    max={10}
                    step={1}
                    onChange={(v) =>
                      patch({ canaleEmail: { ...config.canaleEmail, messaggiPerContatto: Math.max(1, v ?? 1) } })
                    }
                  />
                  <NumField
                    label="Mese inizio invii"
                    unit="mese"
                    help="Può precedere il lancio per preparare la pipeline."
                    stato="scelta"
                    value={config.canaleEmail.meseInizio}
                    min={1}
                    max={config.orizzonteMesi}
                    step={1}
                    onChange={(v) =>
                      patch({ canaleEmail: { ...config.canaleEmail, meseInizio: Math.max(1, Math.trunc(v ?? 3)) } })
                    }
                  />
                  <NumField
                    label="Risposta → demo"
                    unit="% su unici"
                    help="Percentuale di contatti unici che accetta una demo."
                    stato="scelta"
                    value={config.canaleEmail.tassoRispostaDemo}
                    asPercent
                    min={0}
                    max={50}
                    step={0.5}
                    onChange={(v) =>
                      patch({
                        canaleEmail: { ...config.canaleEmail, tassoRispostaDemo: Math.max(0, Math.min(1, v ?? 0)) },
                      })
                    }
                  />
                  <NumField
                    label="Demo → cliente"
                    unit="%"
                    help="Percentuale di demo che firma il contratto."
                    stato="scelta"
                    value={config.canaleEmail.tassoChiusura}
                    asPercent
                    min={0}
                    max={100}
                    step={5}
                    onChange={(v) =>
                      patch({
                        canaleEmail: { ...config.canaleEmail, tassoChiusura: Math.max(0, Math.min(1, v ?? 0)) },
                      })
                    }
                  />
                  <NumField
                    label="Ritardo chiusura"
                    unit="mesi"
                    help="Mesi tra la demo e la firma del contratto."
                    stato="scelta"
                    value={config.canaleEmail.ritardoChiusuraMesi}
                    min={0}
                    max={6}
                    step={1}
                    onChange={(v) =>
                      patch({ canaleEmail: { ...config.canaleEmail, ritardoChiusuraMesi: Math.max(0, Math.trunc(v ?? 0)) } })
                    }
                  />
                  <NumField
                    label="Strumenti invio email"
                    unit="€/mese"
                    help="Spesa esplicita per software invio (può essere 0 €)."
                    stato="scelta"
                    value={config.canaleEmail.costoStrumentiMese}
                    min={0}
                    step={10}
                    onChange={(v) =>
                      patch({ canaleEmail: { ...config.canaleEmail, costoStrumentiMese: Math.max(0, v ?? 0) } })
                    }
                  />
                </div>
              )}
            </div>

            {/* Canale 2: Visite dirette */}
            <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
              <ToggleField
                label="Visite dirette agli studi"
                help="Incontri sul territorio svolti dai founder o collaboratori, anche a costo pubblicitario zero."
                stato="scelta"
                checked={config.canaleVisite.attivo}
                onChange={(attivo) => patch({ canaleVisite: { ...config.canaleVisite, attivo } })}
              />
              {config.canaleVisite.attivo && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#eceae3]">
                  <NumField
                    label="Studi visitati / mese"
                    unit="visite/mese"
                    help="Studi visitati direttamente ogni mese."
                    stato="scelta"
                    value={config.canaleVisite.visiteMese}
                    min={0}
                    step={5}
                    onChange={(v) => patch({ canaleVisite: { ...config.canaleVisite, visiteMese: Math.max(0, v ?? 0) } })}
                  />
                  <NumField
                    label="Mese avvio visite"
                    unit="mese"
                    help="Mese di inizio visite sul territorio."
                    stato="scelta"
                    value={config.canaleVisite.meseInizio}
                    min={1}
                    max={config.orizzonteMesi}
                    step={1}
                    onChange={(v) =>
                      patch({ canaleVisite: { ...config.canaleVisite, meseInizio: Math.max(1, Math.trunc(v ?? 4)) } })
                    }
                  />
                  <NumField
                    label="Visita → demo"
                    unit="%"
                    help="Quota visite che porta a una demo o trattativa."
                    stato="scelta"
                    value={config.canaleVisite.tassoDemo}
                    asPercent
                    min={0}
                    max={100}
                    step={5}
                    onChange={(v) =>
                      patch({ canaleVisite: { ...config.canaleVisite, tassoDemo: Math.max(0, Math.min(1, v ?? 0)) } })
                    }
                  />
                  <NumField
                    label="Demo → cliente"
                    unit="%"
                    help="Quota demo che si converte in cliente."
                    stato="scelta"
                    value={config.canaleVisite.tassoChiusura}
                    asPercent
                    min={0}
                    max={100}
                    step={5}
                    onChange={(v) =>
                      patch({ canaleVisite: { ...config.canaleVisite, tassoChiusura: Math.max(0, Math.min(1, v ?? 0)) } })
                    }
                  />
                  <NumField
                    label="Ritardo chiusura"
                    unit="mesi"
                    help="Mesi tra demo e firma contratto."
                    stato="scelta"
                    value={config.canaleVisite.ritardoChiusuraMesi}
                    min={0}
                    max={6}
                    step={1}
                    onChange={(v) =>
                      patch({ canaleVisite: { ...config.canaleVisite, ritardoChiusuraMesi: Math.max(0, Math.trunc(v ?? 0)) } })
                    }
                  />
                  <NumField
                    label="Trasferte / materiali"
                    unit="€/mese"
                    help="Spesa mensile per spostamenti (può essere 0 €)."
                    stato="scelta"
                    value={config.canaleVisite.costoMensile}
                    min={0}
                    step={50}
                    onChange={(v) => patch({ canaleVisite: { ...config.canaleVisite, costoMensile: Math.max(0, v ?? 0) } })}
                  />
                </div>
              )}
            </div>

            {/* Canale 3: Canali a pagamento */}
            <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
              <ToggleField
                label="Canali a pagamento (campagne, eventi)"
                help="Opzionale e spento di default: attiva solo se prevedi spesa pubblicitaria o fiere."
                stato="scelta"
                checked={config.canalePagamento.attivo}
                onChange={(attivo) => patch({ canalePagamento: { ...config.canalePagamento, attivo } })}
              />
              {config.canalePagamento.attivo && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#eceae3]">
                  <NumField
                    label="Contatti / mese"
                    unit="contatti/mese"
                    help="Contatti generati dalle campagne."
                    stato="scelta"
                    value={config.canalePagamento.contattiMese}
                    min={0}
                    step={10}
                    onChange={(v) =>
                      patch({ canalePagamento: { ...config.canalePagamento, contattiMese: Math.max(0, v ?? 0) } })
                    }
                  />
                  <NumField
                    label="Costo per contatto"
                    unit="€/contatto"
                    help="Spesa variabile per contatto qualificato."
                    stato="scelta"
                    value={config.canalePagamento.costoPerContatto}
                    min={0}
                    step={5}
                    onChange={(v) =>
                      patch({ canalePagamento: { ...config.canalePagamento, costoPerContatto: Math.max(0, v ?? 0) } })
                    }
                  />
                  <NumField
                    label="Budget fisso canale"
                    unit="€/mese"
                    help="Spesa fissa mensile del canale (eventi/gestione)."
                    stato="scelta"
                    value={config.canalePagamento.budgetFissoMese}
                    min={0}
                    step={100}
                    onChange={(v) =>
                      patch({ canalePagamento: { ...config.canalePagamento, budgetFissoMese: Math.max(0, v ?? 0) } })
                    }
                  />
                  <NumField
                    label="Mese inizio"
                    unit="mese"
                    help="Mese di avvio delle campagne."
                    stato="scelta"
                    value={config.canalePagamento.meseInizio}
                    min={1}
                    max={config.orizzonteMesi}
                    step={1}
                    onChange={(v) =>
                      patch({ canalePagamento: { ...config.canalePagamento, meseInizio: Math.max(1, Math.trunc(v ?? 6)) } })
                    }
                  />
                  <NumField
                    label="Contatto → demo"
                    unit="%"
                    help="Conversione da contatto a demo."
                    stato="scelta"
                    value={config.canalePagamento.tassoDemo}
                    asPercent
                    min={0}
                    max={100}
                    step={5}
                    onChange={(v) =>
                      patch({ canalePagamento: { ...config.canalePagamento, tassoDemo: Math.max(0, Math.min(1, v ?? 0)) } })
                    }
                  />
                  <NumField
                    label="Demo → cliente"
                    unit="%"
                    help="Conversione da demo a firma."
                    stato="scelta"
                    value={config.canalePagamento.tassoChiusura}
                    asPercent
                    min={0}
                    max={100}
                    step={5}
                    onChange={(v) =>
                      patch({
                        canalePagamento: { ...config.canalePagamento, tassoChiusura: Math.max(0, Math.min(1, v ?? 0)) },
                      })
                    }
                  />
                </div>
              )}
            </div>

            {/* Canale 4: Passaparola / Referral */}
            {config.referralAttivo && (
              <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
                <ToggleField
                  label="Passaparola / Referral dai clienti attivi"
                  help="Genera nuovi contatti proporzionali agli studi attivi, senza costo pubblicitario (sconto al presentatore)."
                  stato="scelta"
                  checked={config.canaleReferral.attivo}
                  onChange={(attivo) => patch({ canaleReferral: { ...config.canaleReferral, attivo } })}
                />
                {config.canaleReferral.attivo && (
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#eceae3]">
                    <NumField
                      label="Segnalazioni / studio"
                      unit="all'anno"
                      help="Quanti colleghi segnala in media uno studio attivo in 12 mesi."
                      stato="scelta"
                      value={config.canaleReferral.segnalazioniPerStudioAnno}
                      min={0}
                      max={5}
                      step={0.05}
                      onChange={(v) =>
                        patch({
                          canaleReferral: { ...config.canaleReferral, segnalazioniPerStudioAnno: Math.max(0, v ?? 0) },
                        })
                      }
                    />
                    <NumField
                      label="Segnalazione → demo"
                      unit="%"
                      help="Quota segnalazioni che effettua una demo."
                      stato="scelta"
                      value={config.canaleReferral.tassoDemo}
                      asPercent
                      min={0}
                      max={100}
                      step={5}
                      onChange={(v) =>
                        patch({
                          canaleReferral: { ...config.canaleReferral, tassoDemo: Math.max(0, Math.min(1, v ?? 0)) },
                        })
                      }
                    />
                    <NumField
                      label="Demo → cliente"
                      unit="%"
                      help="Quota demo da referral che diventa cliente."
                      stato="scelta"
                      value={config.canaleReferral.tassoChiusura}
                      asPercent
                      min={0}
                      max={100}
                      step={5}
                      onChange={(v) =>
                        patch({
                          canaleReferral: { ...config.canaleReferral, tassoChiusura: Math.max(0, Math.min(1, v ?? 0)) },
                        })
                      }
                    />
                    <NumField
                      label="Ritardo chiusura"
                      unit="mesi"
                      help="Mesi dalla segnalazione alla firma."
                      stato="scelta"
                      value={config.canaleReferral.ritardoChiusuraMesi}
                      min={0}
                      max={6}
                      step={1}
                      onChange={(v) =>
                        patch({
                          canaleReferral: { ...config.canaleReferral, ritardoChiusuraMesi: Math.max(0, Math.trunc(v ?? 0)) },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </SectionAccordion>

      {/* ==================================================================== 4. FOUNDER, COLLABORATORI E FORNITORI */}
      <SectionAccordion
        title="4. Founder, collaboratori e fornitori"
        subtitle={`${config.founderNumero} founder · ${config.collaboratori.length} collaboratori · ${config.fornitori.length} fornitori`}
        icon={<Users className="w-4 h-4" />}
        open={openSections.persone}
        onToggle={() => toggle("persone")}
      >
        {/* Compensi Founder */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <div>
            <div className="text-xs font-bold text-[#041a20]">Compensi dei founder (separati dai collaboratori)</div>
            <p className="text-[11px] text-[#63757a]">
              I founder sviluppano direttamente il prodotto: nessuna assunzione automatica di sviluppatori esterni.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumField
              inputId="input-founder-numero"
              label="Founder retribuiti"
              unit="persone"
              help="Numero di founder con compenso (0–5)."
              stato="scelta"
              value={config.founderNumero}
              min={0}
              max={5}
              step={1}
              onChange={(v) => patch({ founderNumero: Math.max(0, Math.trunc(v ?? 0)) })}
            />
            <NumField
              inputId="input-founder-costo"
              label="Costo azienda / founder"
              unit="€/mese"
              help="Costo totale mensile per la società (0 € = nessun compenso)."
              stato="scelta"
              value={config.founderCostoMensile}
              min={0}
              step={250}
              onChange={(v) => patch({ founderCostoMensile: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Dal mese"
              unit="mese"
              help="Mese di decorrenza dei compensi (es. mese di raccolta)."
              stato="scelta"
              value={config.founderMeseInizio}
              min={1}
              max={config.orizzonteMesi}
              step={1}
              onChange={(v) => patch({ founderMeseInizio: Math.max(1, Math.trunc(v ?? 1)) })}
            />
            <NumField
              label="Al mese (opz.)"
              unit="mese"
              help="Vuoto = fino alla fine del piano."
              stato="scelta"
              value={config.founderMeseFine}
              nullable
              placeholder="Fine piano"
              min={1}
              max={config.orizzonteMesi}
              step={1}
              onChange={(v) => patch({ founderMeseFine: v !== null ? Math.max(1, Math.trunc(v)) : null })}
            />
          </div>
        </div>

        {/* Tabella Persone e collaboratori */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#041a20]">Persone e collaboratori</div>
              <p className="text-[11px] text-[#63757a]">
                Sostituisce le assunzioni automatiche. Tabella vuota = 0 € di spesa aggiuntiva.
              </p>
            </div>
            <button
              type="button"
              id="btn-add-collaboratore"
              onClick={addCollaboratore}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#09544d] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0b3038]"
            >
              <Plus className="w-3.5 h-3.5" /> Aggiungi
            </button>
          </div>

          {config.collaboratori.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#dedbd2] bg-[#f9f8f5] px-3 py-3 text-center text-[11px] text-[#63757a]">
              Nessun collaboratore inserito (0 €/mese). Clicca <strong>Aggiungi</strong> per inserire un ruolo (es.
              assistenza telefonica, 1.000 €/mese dal mese 5).
            </div>
          ) : (
            <div className="space-y-2">
              {config.collaboratori.map((row, idx) => (
                <div
                  key={row.id}
                  data-testid={`collaboratore-row-${idx}`}
                  className="rounded-lg border border-[#dedbd2] bg-[#fcfcfa] p-2 space-y-2"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={row.descrizione}
                      placeholder="Ruolo / descrizione"
                      aria-label="Descrizione collaboratore"
                      onChange={(e) => updateCollaboratore(row.id, { descrizione: e.target.value })}
                      className="flex-1 rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs font-semibold text-[#041a20]"
                    />
                    <button
                      type="button"
                      onClick={() => duplicateCollaboratore(row)}
                      title="Duplica riga"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#dedbd2] bg-white text-[#4a5f64] hover:bg-[#f4f3ef]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCollaboratore(row.id)}
                      title="Elimina riga"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#dedbd2] bg-white text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">N. persone</label>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={row.numeroPersone}
                        aria-label="Numero persone"
                        onChange={(e) =>
                          updateCollaboratore(row.id, { numeroPersone: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">Costo azienda (€/mese/pers.)</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={row.costoMensileAzienda}
                        aria-label="Costo mensile per persona"
                        onChange={(e) =>
                          updateCollaboratore(row.id, {
                            costoMensileAzienda: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">Mese ingresso</label>
                      <input
                        type="number"
                        min={1}
                        max={config.orizzonteMesi}
                        step={1}
                        value={row.meseIngresso}
                        aria-label="Mese di ingresso"
                        onChange={(e) =>
                          updateCollaboratore(row.id, {
                            meseIngresso: Math.max(1, Math.min(config.orizzonteMesi, parseInt(e.target.value, 10) || 1)),
                          })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">Mese uscita (facolt.)</label>
                      <input
                        type="number"
                        min={row.meseIngresso}
                        max={config.orizzonteMesi}
                        step={1}
                        value={row.meseUscita ?? ""}
                        placeholder="Fine piano"
                        aria-label="Mese di uscita"
                        onChange={(e) =>
                          updateCollaboratore(row.id, {
                            meseUscita:
                              e.target.value === ""
                                ? null
                                : Math.max(row.meseIngresso, Math.min(config.orizzonteMesi, parseInt(e.target.value, 10) || config.orizzonteMesi)),
                          })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                  <select
                    value={row.area}
                    onChange={(e) => updateCollaboratore(row.id, { area: e.target.value as AreaCollaboratore })}
                    className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px] text-[#4a5f64]"
                  >
                    {(Object.entries(NOMI_AREE_COLLABORATORE) as Array<[AreaCollaboratore, string]>).map(([k, v]) => (
                      <option key={k} value={k}>
                        Area: {v}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tabella Fornitori e altre spese */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#041a20]">Fornitori e altre spese</div>
              <p className="text-[11px] text-[#63757a]">
                Spese extra (es. agenzia 10.000 € al mese 3). Non ripetere cloud, AI o spese già nella sezione 6.
              </p>
            </div>
            <button
              type="button"
              id="btn-add-fornitore"
              onClick={addFornitore}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#09544d] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0b3038]"
            >
              <Plus className="w-3.5 h-3.5" /> Aggiungi
            </button>
          </div>

          {config.fornitori.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#dedbd2] bg-[#f9f8f5] px-3 py-3 text-center text-[11px] text-[#63757a]">
              Nessun fornitore extra inserito (0 €). Clicca <strong>Aggiungi</strong> per spese una tantum o ricorrenti.
            </div>
          ) : (
            <div className="space-y-2">
              {config.fornitori.map((row, idx) => (
                <div
                  key={row.id}
                  data-testid={`fornitore-row-${idx}`}
                  className="rounded-lg border border-[#dedbd2] bg-[#fcfcfa] p-2 space-y-2"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={row.descrizione}
                      placeholder="Descrizione spesa"
                      aria-label="Descrizione fornitore"
                      onChange={(e) => updateFornitore(row.id, { descrizione: e.target.value })}
                      className="flex-1 rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs font-semibold text-[#041a20]"
                    />
                    <button
                      type="button"
                      onClick={() => duplicateFornitore(row)}
                      title="Duplica riga"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#dedbd2] bg-white text-[#4a5f64] hover:bg-[#f4f3ef]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFornitore(row.id)}
                      title="Elimina riga"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#dedbd2] bg-white text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">Importo (€, IVA escl.)</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={row.importo}
                        aria-label="Importo fornitore"
                        onChange={(e) =>
                          updateFornitore(row.id, { importo: Math.max(0, parseFloat(e.target.value) || 0) })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">Frequenza</label>
                      <select
                        value={row.tipo}
                        aria-label="Frequenza fornitore"
                        onChange={(e) =>
                          updateFornitore(row.id, {
                            tipo: e.target.value as "una_tantum" | "ricorrente",
                          })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs"
                      >
                        <option value="una_tantum">Una tantum</option>
                        <option value="ricorrente">Ricorrente (mensile)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#63757a]">
                        {row.tipo === "una_tantum" ? "Mese di spesa" : "Mese iniziale"}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={config.orizzonteMesi}
                        step={1}
                        value={row.meseInizio}
                        aria-label="Mese inizio fornitore"
                        onChange={(e) =>
                          updateFornitore(row.id, {
                            meseInizio: Math.max(1, Math.min(config.orizzonteMesi, parseInt(e.target.value, 10) || 1)),
                          })
                        }
                        className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                      />
                    </div>
                    {row.tipo === "ricorrente" ? (
                      <div>
                        <label className="block text-[10px] font-medium text-[#63757a]">Mese finale (facolt.)</label>
                        <input
                          type="number"
                          min={row.meseInizio}
                          max={config.orizzonteMesi}
                          step={1}
                          value={row.meseFine ?? ""}
                          placeholder="Fine piano"
                          aria-label="Mese fine fornitore"
                          onChange={(e) =>
                            updateFornitore(row.id, {
                              meseFine:
                                e.target.value === ""
                                  ? null
                                  : Math.max(row.meseInizio, Math.min(config.orizzonteMesi, parseInt(e.target.value, 10) || config.orizzonteMesi)),
                            })
                          }
                          className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-xs tabular-nums"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[10px] font-medium text-[#63757a]">IVA</label>
                        <select
                          value={row.regimeIva}
                          onChange={(e) =>
                            updateFornitore(row.id, { regimeIva: e.target.value as FornitoreRow["regimeIva"] })
                          }
                          className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
                        >
                          <option value="it22">Italia 22% (detraibile)</option>
                          <option value="rc">Estero / reverse charge</option>
                          <option value="fuori">Esente / forfettario</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <select
                    value={row.categoria}
                    onChange={(e) =>
                      updateFornitore(row.id, { categoria: e.target.value as CategoriaFornitore })
                    }
                    className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px] text-[#4a5f64]"
                  >
                    {(Object.entries(NOMI_CATEGORIE_FORNITORE) as Array<[CategoriaFornitore, string]>).map(([k, v]) => (
                      <option key={k} value={k}>
                        Categoria: {v}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionAccordion>

      {/* ==================================================================== 5. TECNOLOGIA E CONSUMI */}
      <SectionAccordion
        title="5. Tecnologia e consumi"
        subtitle={`${config.providerCloud.replace("_", " ")} · AI ${config.stackAi}`}
        icon={<Cpu className="w-4 h-4" />}
        open={openSections.tecnologia}
        onToggle={() => toggle("tecnologia")}
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label htmlFor="select-provider" className="text-xs font-semibold text-[#041a20]">
              Provider cloud infrastruttura
            </label>
            <Tag stato="stima" />
          </div>
          <select
            id="select-provider"
            value={config.providerCloud}
            onChange={(e) => patch({ providerCloud: e.target.value as ProviderCloud })}
            className="w-full rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-medium"
          >
            <option value="OVH_HDS">OVHcloud HDS (UE Francia · da 643 €/mese)</option>
            <option value="SCALEWAY_HDS">Scaleway HDS (UE Francia · da 576 €/mese)</option>
            <option value="AWS_MILANO">AWS Milano eu-south-1 (da 532 €/mese)</option>
            <option value="AWS_SOVEREIGN">AWS European Sovereign Cloud (da 598 €/mese)</option>
            <option value="HETZNER_CNPG">Hetzner UE autogestito (da 331 €/mese)</option>
            <option value="RENDER_SUPABASE">Render + Supabase (solo confronto / prototipo)</option>
          </select>
          <p className="text-[11px] text-[#63757a]">
            Aggiorna direttamente la curva di costo infrastrutturale e l’eventuale egress, senza aggiungere personale o
            ritardi nascosti.
          </p>
        </div>

        {config.providerCloud === "OVH_HDS" && (
          <ToggleField
            label="Supporto Business OVH HDS attivo (+250 €/mese inclusi)"
            help="Prerequisito HDS oltre 50 studi; disattivabile sotto i 50 studi (−250 €/mese)."
            stato="verificato"
            checked={config.supportoOvhHdsAttivo}
            onChange={(supportoOvhHdsAttivo) => patch({ supportoOvhHdsAttivo })}
          />
        )}

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label htmlFor="select-stack-ai" className="text-xs font-semibold text-[#041a20]">
              Stack AI (trascrizione Scribe + agente)
            </label>
            <Tag stato="stima" />
          </div>
          <select
            id="select-stack-ai"
            value={config.stackAi}
            onChange={(e) => patch({ stackAi: e.target.value as StackAi })}
            className="w-full rounded-lg border border-[#dedbd2] bg-white px-2.5 py-1.5 text-xs font-medium"
          >
            <option value="B1">B1 — Ibrido OpenAI UE + router economico (~13,4 €/studio/mese)</option>
            <option value="A2">A2 — Mistral UE (~12,5 €/studio/mese)</option>
            <option value="A1">A1 — OpenAI UE senza router (~21,9 €/studio/mese)</option>
            <option value="A3">A3 — Anthropic Claude su AWS Bedrock UE (~36,1 €/studio/mese)</option>
            <option value="B2">B2 — Trascrizione self-hosted GPU L40S + LLM API (~7,3 € + GPU)</option>
          </select>
          <p className="text-[11px] text-[#63757a]">
            Listini verificati UE moltiplicati per i volumi stimati su studi da 1–3 poltrone.
          </p>
        </div>

        {config.stackAi === "B2" &&
          config.providerCloud !== "OVH_HDS" &&
          config.providerCloud !== "SCALEWAY_HDS" && (
            <NumField
              label="Costo GPU riservata (obbligatorio su questo cloud)"
              unit="€/GPU/mese"
              help="Il listino GPU 766 €/mese è documentato solo su OVH/Scaleway: inserisci un valore esplicito."
              stato="da_verificare"
              value={config.prezzoGpuPersonalizzato}
              nullable
              placeholder="Inserisci €/GPU/mese"
              min={1}
              step={50}
              onChange={(v) => patch({ prezzoGpuPersonalizzato: v })}
            />
          )}

        <div className="grid grid-cols-2 gap-2">
          <NumField
            label="Moltiplicatore volumi AI"
            unit="×"
            help="Es. 1,5 = +50% visite registrate e turni agente."
            stato="stima"
            value={config.moltVolumiAi}
            min={0.1}
            max={5}
            step={0.1}
            onChange={(v) => patch({ moltVolumiAi: Math.max(0.1, v ?? 1) })}
          />
          <NumField
            label="Moltiplicatore listini AI"
            unit="×"
            help="Es. 1,3 = +30% rincaro prezzi API."
            stato="scelta"
            value={config.moltPrezziAi}
            min={0.1}
            max={5}
            step={0.1}
            onChange={(v) => patch({ moltPrezziAi: Math.max(0.1, v ?? 1) })}
          />
        </div>

        {/* Connettori e servizi */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <div className="text-xs font-bold text-[#041a20]">Connettori e servizi accessori</div>

          <ToggleField
            label="Web Service Sistema TS diretto (riduce del 90% l'intermediario)"
            help="Con intermediario A-Cube si pagano tutti i documenti (0,04→0,013 €/doc); con WS diretto resta solo il 10% SDI."
            stato="stima"
            checked={config.wsTsDirettoAttivo}
            onChange={(wsTsDirettoAttivo) => patch({ wsTsDirettoAttivo })}
          />
          {config.wsTsDirettoAttivo && (
            <NumField
              label="Attivo dal mese"
              unit="mese"
              help="Mese di attivazione del collegamento diretto al Sistema TS."
              stato="scelta"
              value={config.wsTsDirettoDalMese}
              min={1}
              max={config.orizzonteMesi}
              step={1}
              onChange={(v) => patch({ wsTsDirettoDalMese: Math.max(1, Math.trunc(v ?? 12)) })}
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#041a20]">WhatsApp Business</label>
              <select
                value={config.whatsappModo}
                onChange={(e) => patch({ whatsappModo: e.target.value as ModalitaServizio })}
                className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
              >
                <option value="diretto">A carico studio (0 € Toof)</option>
                <option value="incluso">Incluso nel canone</option>
                <option value="consumo">Rifatturato a consumo</option>
                <option value="addon">Add-on mensile</option>
                <option value="non_attivo">Non attivo</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#041a20]">Firma elettronica (FEA)</label>
              <select
                value={config.feaModo}
                onChange={(e) => patch({ feaModo: e.target.value as ModalitaServizio })}
                className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
              >
                <option value="consumo">Rifatturata a consumo</option>
                <option value="incluso">Inclusa nel canone</option>
                <option value="addon">Add-on mensile</option>
                <option value="diretto">A carico studio</option>
                <option value="non_attivo">Non attiva</option>
              </select>
            </div>
          </div>

          {config.whatsappModo === "addon" && (
            <NumField
              label="Prezzo add-on WhatsApp"
              unit="€/studio/mese"
              help="Prezzo mensile addebitato allo studio."
              stato="scelta"
              value={config.whatsappPrezzoAddon}
              nullable
              placeholder="Es. 15"
              min={0}
              step={1}
              onChange={(v) => patch({ whatsappPrezzoAddon: v })}
            />
          )}
          {config.feaModo === "addon" && (
            <NumField
              label="Prezzo add-on firma FEA"
              unit="€/studio/mese"
              help="Prezzo mensile addebitato allo studio."
              stato="scelta"
              value={config.feaPrezzoAddon}
              nullable
              placeholder="Es. 35"
              min={0}
              step={1}
              onChange={(v) => patch({ feaPrezzoAddon: v })}
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#041a20]">Conservazione AgID</label>
              <select
                value={config.conservazioneModo}
                onChange={(e) => patch({ conservazioneModo: e.target.value as ModalitaServizio })}
                className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
              >
                <option value="non_attivo">AdE gratuita (0 €)</option>
                <option value="incluso">Inclusa nel canone</option>
                <option value="consumo">Rifatturata a consumo</option>
                <option value="addon">Add-on mensile</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#041a20]">Metodo di incasso</label>
              <select
                value={config.metodoIncasso}
                onChange={(e) => patch({ metodoIncasso: e.target.value as MetodoIncasso })}
                className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
              >
                <option value="SDD">Addebito SEPA (0,35 €)</option>
                <option value="bonifico">Bonifico (0 €)</option>
                <option value="carta">Carta Stripe (1,5% + 0,25 €)</option>
              </select>
            </div>
          </div>

          {config.conservazioneModo === "addon" && (
            <NumField
              label="Prezzo add-on conservazione"
              unit="€/studio/mese"
              help="Prezzo mensile addebitato allo studio."
              stato="scelta"
              value={config.conservazionePrezzoAddon}
              nullable
              placeholder="Es. 5"
              min={0}
              step={1}
              onChange={(v) => patch({ conservazionePrezzoAddon: v })}
            />
          )}

          <ToggleField
            label="FEA wholesale Namirial/Aruba (0,70 € vs 1,10 € Openapi)"
            help="Riduce il costo per firma a partire dal mese scelto."
            stato="stima"
            checked={config.feaWholesaleAttivo}
            onChange={(feaWholesaleAttivo) => patch({ feaWholesaleAttivo })}
          />
          {config.feaWholesaleAttivo && (
            <NumField
              label="FEA wholesale dal mese"
              unit="mese"
              help="Mese di attivazione tariffa wholesale."
              stato="scelta"
              value={config.feaWholesaleDalMese}
              min={1}
              max={config.orizzonteMesi}
              step={1}
              onChange={(v) => patch({ feaWholesaleDalMese: Math.max(1, Math.trunc(v ?? 12)) })}
            />
          )}

          <ToggleField
            label="Google CASA annuale (770 €/anno per lettura Gmail)"
            help="Necessario solo se si attiva il connettore gmail.readonly in produzione."
            stato="verificato"
            checked={config.googleCasaAttivo}
            onChange={(googleCasaAttivo) => patch({ googleCasaAttivo })}
          />

          <ToggleField
            label="Cambio provider cloud in corso d'opera"
            help="Simula doppia infrastruttura per 1 mese + egress dati del provider di partenza."
            stato="scelta"
            checked={config.cambioProviderAttivo}
            onChange={(cambioProviderAttivo) => patch({ cambioProviderAttivo })}
          />
          {config.cambioProviderAttivo && (
            <div className="grid grid-cols-2 gap-2">
              <NumField
                label="Mese cambio"
                unit="mese"
                help="Mese del passaggio."
                stato="scelta"
                value={config.cambioProviderMese}
                min={2}
                max={config.orizzonteMesi}
                step={1}
                onChange={(v) => patch({ cambioProviderMese: Math.max(2, Math.trunc(v ?? 18)) })}
              />
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#041a20]">Nuovo provider</label>
                <select
                  value={config.cambioProviderDestinazione}
                  onChange={(e) => patch({ cambioProviderDestinazione: e.target.value as ProviderCloud })}
                  className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
                >
                  <option value="AWS_MILANO">AWS Milano</option>
                  <option value="OVH_HDS">OVH HDS</option>
                  <option value="SCALEWAY_HDS">Scaleway HDS</option>
                  <option value="AWS_SOVEREIGN">AWS Sovereign</option>
                  <option value="HETZNER_CNPG">Hetzner CNPG</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </SectionAccordion>

      {/* ==================================================================== 6. ALTRE SPESE E AVANZATE */}
      <SectionAccordion
        title="6. Altre spese e impostazioni avanzate"
        subtitle="Gestione, legale, conformità facoltativa e fiscalità"
        icon={<Building2 className="w-4 h-4" />}
        open={openSections.altre}
        onToggle={() => toggle("altre")}
      >
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-[#041a20]">Spese societarie e strumenti base</div>
          <div className="grid grid-cols-2 gap-2">
            <NumField
              label="Costituzione Srl"
              unit="€ una tantum"
              help="Al mese di raccolta (0 € se già costituita)."
              stato="stima"
              value={config.costituzioneSrlUnaTantum}
              min={0}
              step={250}
              onChange={(v) => patch({ costituzioneSrlUnaTantum: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Legale della raccolta"
              unit="€ una tantum"
              help="Patti/notaio al mese di raccolta (anche 0 €)."
              stato="scelta"
              value={config.legaleRaccoltaUnaTantum}
              min={0}
              step={500}
              onChange={(v) => patch({ legaleRaccoltaUnaTantum: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Commercialista"
              unit="€/mese"
              help="Contabilità ordinaria, bilancio e dichiarazioni."
              stato="stima"
              value={config.commercialistaMese}
              min={0}
              step={50}
              onChange={(v) => patch({ commercialistaMese: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Strumenti AI sviluppo"
              unit="€/founder/mese"
              help="Abbonamenti AI di sviluppo dei founder (listino 90–180 €)."
              stato="verificato"
              value={config.strumentiAiDevPerFounderMese}
              min={0}
              step={15}
              onChange={(v) => patch({ strumentiAiDevPerFounderMese: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Kit GDPR e contratti SaaS"
              unit="€ una tantum"
              help="Obbligo GDPR artt. 13/14/28/30 + ToS B2B (modificabile, anche 0 €)."
              stato="verificato"
              value={config.kitGdprContrattiUnaTantum}
              min={0}
              step={500}
              onChange={(v) => patch({ kitGdprContrattiUnaTantum: Math.max(0, v ?? 0) })}
            />
            <NumField
              label="Manutenzione privacy/fisco"
              unit="€/mese"
              help="Consulenza normativa ricorrente dal lancio (anche 0 €)."
              stato="stima"
              value={config.manutenzioneLegaleFiscaleMese}
              min={0}
              step={50}
              onChange={(v) => patch({ manutenzioneLegaleFiscaleMese: Math.max(0, v ?? 0) })}
            />
          </div>
        </div>

        {/* Misure prudenziali opzionali (NON obbligatorie!) */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <div>
            <div className="text-xs font-bold text-[#041a20]">Misure prudenziali opzionali</div>
            <p className="text-[11px] text-[#63757a]">
              Raccomandazioni prudenti o interpretazioni da verificare: nessuna è imposta automaticamente.
            </p>
          </div>
          <ToggleField
            label={`Polizza RC prodotto / E&O (${fmtEur(config.polizzaRcAnno)}/anno)`}
            help="Prudenziale: il D.Lgs. 211/2026 non impone un obbligo assicurativo."
            stato="da_verificare"
            checked={config.polizzaRcAttiva}
            onChange={(polizzaRcAttiva) => patch({ polizzaRcAttiva })}
          />
          <ToggleField
            label={`Penetration test esterno (${fmtEur(config.pentestIniziale)} + ${fmtEur(config.pentestAnnuale)}/anno)`}
            help="Prudenziale: il GDPR art. 32 richiede verifiche periodiche, non impone pentest esterno."
            stato="da_verificare"
            checked={config.pentestAttivo}
            onChange={(pentestAttivo) => patch({ pentestAttivo })}
          />
          <ToggleField
            label={`DPO esterno oltre ${config.dpoSogliaStudi} studi (${fmtEur(config.dpoAnno)}/anno)`}
            help="Interpretazione da verificare: il GDPR art. 37 non fissa una soglia numerica."
            stato="da_verificare"
            checked={config.dpoAttivo}
            onChange={(dpoAttivo) => patch({ dpoAttivo })}
          />
          <ToggleField
            label="Certificazione ISO 27001 (18.500 € + 4.500 €/anno)"
            help="Scelta commerciale facoltativa."
            stato="scelta"
            checked={config.iso27001Attiva}
            onChange={(iso27001Attiva) => patch({ iso27001Attiva })}
          />
          <ToggleField
            label="Scenario dispositivo medico MDR Classe IIa (86.000 € + 39.000 €/anno)"
            help="Solo se il prodotto dovesse entrare in perimetro diagnostico."
            stato="da_verificare"
            checked={config.mdrAttivo}
            onChange={(mdrAttivo) => patch({ mdrAttivo })}
          />
        </div>

        {/* Impostazioni avanzate (secondo piano) */}
        <div className="rounded-lg border border-[#dedbd2] bg-white p-2.5 space-y-2.5">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-[#041a20]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5 text-[#09544d]" /> Impostazioni avanzate (fiscalità, IVA, dettagli)
            </span>
            {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {showAdvanced && (
            <div className="space-y-2.5 pt-2 border-t border-[#eceae3]">
              <ToggleField
                label="Calcola imposte sul reddito (IRES 24% + IRAP 3,9%)"
                help="Include il riporto perdite fiscali (art. 84 TUIR) e gli acconti di giugno e novembre."
                stato="verificato"
                checked={config.calcolaImposteReddito}
                onChange={(calcolaImposteReddito) => patch({ calcolaImposteReddito })}
              />
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#041a20]">Liquidazione IVA</label>
                <select
                  value={config.liquidazioneIva}
                  onChange={(e) =>
                    patch({ liquidazioneIva: e.target.value as SimConfig["liquidazioneIva"] })
                  }
                  className="w-full rounded-md border border-[#dedbd2] bg-white px-2 py-1 text-[11px]"
                >
                  <option value="trimestrale_se_ammessa">Trimestrale finché ammessa (≤ 500k €, +1%)</option>
                  <option value="mensile">Mensile (versamento al mese successivo)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="Dilazione fornitori"
                  unit="mesi"
                  help="0 = uscita nello stesso mese; 1 = pagamento a 30 giorni."
                  stato="scelta"
                  value={config.dilazioneFornitoriMesi}
                  min={0}
                  max={3}
                  step={1}
                  onChange={(v) => patch({ dilazioneFornitoriMesi: Math.max(0, Math.trunc(v ?? 0)) })}
                />
                <NumField
                  label="Quota insoluti"
                  unit="%"
                  help="Frazione di fatture non incassate che diventano perdite su crediti."
                  stato="stima"
                  value={config.quotaInsoluti}
                  asPercent
                  min={0}
                  max={20}
                  step={0.5}
                  onChange={(v) => patch({ quotaInsoluti: Math.max(0, Math.min(0.5, v ?? 0)) })}
                />
                <NumField
                  label="AI test pre-lancio"
                  unit="€/mese"
                  help="Consumi AI di sviluppo prima del lancio (anche 0 €)."
                  stato="stima"
                  value={config.aiTestSviluppoMese}
                  min={0}
                  step={10}
                  onChange={(v) => patch({ aiTestSviluppoMese: Math.max(0, v ?? 0) })}
                />
                <NumField
                  label="AI test post-lancio"
                  unit="€/mese"
                  help="Consumi AI di staging/test dal lancio (anche 0 €)."
                  stato="stima"
                  value={config.aiTestEsercizioMese}
                  min={0}
                  step={10}
                  onChange={(v) => patch({ aiTestEsercizioMese: Math.max(0, v ?? 0) })}
                />
              </div>
              <ToggleField
                label="Scaglionamento buste paga (F24 al mese successivo)"
                help="Se attivo, versa contributi e ritenute al mese successivo invece di registrare il 100% dell'uscita nel mese."
                stato="scelta"
                checked={config.scaglionamentoBustePaga}
                onChange={(scaglionamentoBustePaga) => patch({ scaglionamentoBustePaga })}
              />
              <NumField
                label="Limite attivazioni mensili (opzionale)"
                unit="studi/mese"
                help="Vuoto = nessun limite di attivazione (nessuna coda forzata)."
                stato="scelta"
                value={config.limiteAttivazioniMese}
                nullable
                placeholder="Nessun limite"
                min={1}
                step={5}
                onChange={(v) => patch({ limiteAttivazioniMese: v !== null ? Math.max(1, v) : null })}
              />
            </div>
          )}
        </div>
      </SectionAccordion>
    </div>
  );
};
