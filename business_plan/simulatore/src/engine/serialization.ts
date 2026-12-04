import { createBaseConfig } from "./presets";
import type { SimConfig, SimSuccessResult } from "./types";

export function normalizeConfig(partial: Partial<SimConfig>): SimConfig {
  const base = createBaseConfig(partial.orizzonteMesi ?? 24);
  return {
    ...base,
    ...partial,
    mixPoltrone: { ...base.mixPoltrone, ...(partial.mixPoltrone ?? {}) },
    riserva: partial.riserva ? { ...partial.riserva } : base.riserva,
    trancheCapitale: Array.isArray(partial.trancheCapitale) ? partial.trancheCapitale : base.trancheCapitale,
    collaboratori: Array.isArray(partial.collaboratori) ? partial.collaboratori : base.collaboratori,
    fornitori: Array.isArray(partial.fornitori) ? partial.fornitori : base.fornitori,
    direttaPercorsoManuale:
      partial.direttaPercorsoManuale && typeof partial.direttaPercorsoManuale === "object"
        ? partial.direttaPercorsoManuale
        : base.direttaPercorsoManuale,
    canaleEmail: { ...base.canaleEmail, ...(partial.canaleEmail ?? {}) },
    canaleVisite: { ...base.canaleVisite, ...(partial.canaleVisite ?? {}) },
    canalePagamento: { ...base.canalePagamento, ...(partial.canalePagamento ?? {}) },
    canaleReferral: { ...base.canaleReferral, ...(partial.canaleReferral ?? {}) },
  };
}

export function encodeConfigToHash(cfg: SimConfig): string {
  const json = JSON.stringify({ v: 2, cfg });
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeConfigFromHash(hashStr: string): SimConfig | null {
  try {
    const cleaned = hashStr.replace(/^#?v2=/, "").trim();
    if (!cleaned) return null;
    const b64 = cleaned.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as { v?: number; cfg?: Partial<SimConfig> };
    if (!parsed || parsed.v !== 2 || !parsed.cfg) return null;
    return normalizeConfig({ ...parsed.cfg, id: `shared_${Date.now()}` });
  } catch {
    return null;
  }
}

export function buildMonthlyCsv(res: SimSuccessResult, scenarioName: string): string {
  const headers = [
    "scenario",
    "mese",
    "data",
    "finanziato",
    "studi_serviti",
    "clienti_commerciali",
    "piloti_attivi",
    "nuovi_firmati_totali",
    "nuovi_firmati_referral",
    "mrr",
    "arr",
    "ricavi_canoni",
    "ricavi_accessori",
    "ricavi_totali",
    "fatturato_netto",
    "incassi_netti",
    "risconti_passivi",
    "costi_servizio_cogs",
    "costi_founder",
    "costi_collaboratori",
    "costi_fornitori_marketing",
    "costi_gestione_legale",
    "margine_lordo",
    "ebitda",
    "imposte",
    "risultato_netto",
    "uscite_lorde_totali",
    "flusso_operativo",
    "capitale_entrato",
    "cassa_senza_raccolta",
    "cassa_con_capitale",
  ];
  const lines = [headers.join(";")];
  const f = (n: number) => n.toFixed(2);
  for (const p of res.mensile) {
    lines.push(
      [
        scenarioName.replace(/;/g, ","),
        p.mese,
        p.data,
        p.finanziato ? "si" : "no",
        f(p.studiServiti),
        f(p.clientiCommerciali),
        f(p.pilotiAttivi),
        f(p.nuoviFirmatiTotali),
        f(p.nuoviFirmatiReferral),
        f(p.mrr),
        f(p.arr),
        f(p.ricaviCanoni),
        f(p.ricaviAccessori),
        f(p.ricaviTotali),
        f(p.fatturatoNetto - p.noteCreditoNetto),
        f(p.incassiNetti),
        f(p.riscontiPassivi),
        f(p.costiCogs),
        f(p.costiFounder),
        f(p.costiCollaboratori),
        f(p.costiFornitoriMarketing),
        f(p.costiGestioneLegale + p.costiTecnologiaFissi),
        f(p.margineLordo),
        f(p.ebitda),
        f(p.imposte),
        f(p.risultatoNetto),
        f(p.usciteLordeTotali),
        f(p.flussoOperativo),
        f(p.capitaleEntratoMese),
        f(p.cassaSenzaCapitale),
        f(p.cassaConCapitale),
      ].join(";"),
    );
  }
  return lines.join("\n") + "\n";
}
