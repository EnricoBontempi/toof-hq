import rawData from "../data/businessPlanData.json";
import { Costi, interp_lin, interp_totali } from "./costi";
import { getDirettaMese } from "./presets";
import type {
  BusinessPlanCatalogData,
  CategoriaSpesa,
  MonthlyChannelStats,
  ProviderCloud,
  ReconciliationCheck,
  RiservaCriterio,
  SimAnnualRow,
  SimConfig,
  SimMonthlyPoint,
  SimResult,
  SimSensitivityItem,
  SimSuccessResult,
  StackAi,
} from "./types";

const EPS = 1e-9;
export const CATALOG_DATA = rawData as unknown as BusinessPlanCatalogData;
export const SHARED_COSTI = new Costi(CATALOG_DATA.costi);

interface CalDate {
  ym: string;
  year: number;
  month: number; // 1..12
}

export function dateOfMonth(startYm: string, t: number): CalDate {
  const parts = startYm.split("-");
  const y0 = parseInt(parts[0], 10) || 2027;
  const m0 = Math.max(1, Math.min(12, parseInt(parts[1], 10) || 1));
  const total = y0 * 12 + (m0 - 1) + (t - 1);
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return {
    ym: `${year}-${String(month).padStart(2, "0")}`,
    year,
    month,
  };
}

function zeros(len: number): number[] {
  return new Array<number>(len).fill(0);
}

function cleanZero(x: number): number {
  return Math.abs(x) < 1e-9 ? 0 : x;
}

function sumRange(arr: number[], start: number, endInclusive: number): number {
  let s = 0;
  for (let i = start; i <= endInclusive; i++) s += arr[i] ?? 0;
  return s;
}

function gpuPagate(fabbisogno: number[], impegnoMesi: number, T: number): number[] {
  let lotti: number[] = [];
  const out = zeros(T + 2);
  for (let t = 1; t <= T; t++) {
    lotti = lotti.filter((fine) => fine >= t);
    const need = fabbisogno[t];
    while (lotti.length < need) {
      lotti.push(t + impegnoMesi - 1);
    }
    out[t] = lotti.length;
  }
  return out;
}

function validateConfig(cfg: SimConfig, costi: Costi): {
  missing: Array<{ campo: string; motivo: string }>;
  error: string | null;
} {
  const missing: Array<{ campo: string; motivo: string }> = [];

  if (!Number.isFinite(cfg.orizzonteMesi) || cfg.orizzonteMesi < 6 || cfg.orizzonteMesi > 60) {
    return { missing, error: "L'orizzonte deve essere compreso tra 6 e 60 mesi." };
  }
  if (!Number.isFinite(cfg.meseLancio) || cfg.meseLancio < 1 || cfg.meseLancio > cfg.orizzonteMesi) {
    return {
      missing,
      error: `Il mese di lancio commerciale (${cfg.meseLancio}) deve essere compreso tra 1 e l'orizzonte (${cfg.orizzonteMesi}).`,
    };
  }
  if (!Number.isFinite(cfg.meseRaccolta) || cfg.meseRaccolta < 1 || cfg.meseRaccolta > cfg.orizzonteMesi) {
    return {
      missing,
      error: `Il mese di raccolta (${cfg.meseRaccolta}) deve essere compreso tra 1 e l'orizzonte (${cfg.orizzonteMesi}).`,
    };
  }
  if (!Number.isFinite(cfg.prezzoPoltronaMese) || cfg.prezzoPoltronaMese < 0) {
    return { missing, error: "Il prezzo per poltrona al mese deve essere un numero non negativo." };
  }

  const mixSum = cfg.mixPoltrone.p1 + cfg.mixPoltrone.p2 + cfg.mixPoltrone.p3;
  if (Math.abs(mixSum - 1) > 1e-4) {
    return {
      missing,
      error: `Il mix di studi per poltrone (1 / 2 / 3) somma a ${(mixSum * 100).toFixed(1)}% invece di 100%.`,
    };
  }
  if (cfg.quotaAnnuale < 0 || cfg.quotaAnnuale > 1) {
    return { missing, error: "La quota di contratti annuali deve essere compresa tra 0% e 100%." };
  }
  if (cfg.tassoRinnovoAnnuale < 0 || cfg.tassoRinnovoAnnuale > 1) {
    return { missing, error: "Il tasso di rinnovo annuale deve essere compreso tra 0% e 100%." };
  }
  if (cfg.cessazioneAnnuaAnticipata < 0 || cfg.cessazioneAnnuaAnticipata > 1) {
    return { missing, error: "Le cessazioni anticipate annue devono essere comprese tra 0% e 100%." };
  }
  if (cfg.abbandonoMensile < 0 || cfg.abbandonoMensile > 1) {
    return { missing, error: "Il tasso di abbandono mensile deve essere compreso tra 0% e 100%." };
  }
  if (cfg.quotaRecessoProva < 0 || cfg.quotaRecessoProva > 1) {
    return { missing, error: "La quota di recesso nel periodo di prova deve essere compresa tra 0% e 100%." };
  }
  if (cfg.quotaRecessoProva > 0 && cfg.giorniProva <= 0) {
    return { missing, error: "Hai impostato una quota di recesso in prova, ma i giorni di prova sono 0." };
  }
  if (cfg.cambioUsdEur <= 0) {
    return { missing, error: "Il tasso di cambio USD/EUR deve essere maggiore di zero." };
  }

  // Valori sconosciuti (non diventano mai silenziosamente zero)
  if (
    cfg.stackAi === "B2" &&
    (cfg.providerCloud === "AWS_MILANO" ||
      cfg.providerCloud === "AWS_SOVEREIGN" ||
      cfg.providerCloud === "HETZNER_CNPG" ||
      cfg.providerCloud === "RENDER_SUPABASE") &&
    (cfg.prezzoGpuPersonalizzato === null || !Number.isFinite(cfg.prezzoGpuPersonalizzato))
  ) {
    missing.push({
      campo: "Costo mensile GPU riservata (stack B2)",
      motivo: `Nel catalogo costi il prezzo della GPU L40S (${costi.val("TEC_AI_GPU_STT")} €/mese) è documentato solo su OVH e Scaleway. Inserisci una stima esplicita per ${cfg.providerCloud} oppure scegli un altro stack AI.`,
    });
  }
  if (cfg.whatsappModo === "addon" && (cfg.whatsappPrezzoAddon === null || !Number.isFinite(cfg.whatsappPrezzoAddon))) {
    missing.push({
      campo: "Prezzo add-on WhatsApp (€/studio/mese)",
      motivo: "Hai scelto la modalità add-on per WhatsApp: inserisci il prezzo mensile richiesto allo studio.",
    });
  }
  if (cfg.feaModo === "addon" && (cfg.feaPrezzoAddon === null || !Number.isFinite(cfg.feaPrezzoAddon))) {
    missing.push({
      campo: "Prezzo add-on firma elettronica FEA (€/studio/mese)",
      motivo: "Hai scelto la modalità add-on per la firma elettronica: inserisci il prezzo mensile richiesto allo studio.",
    });
  }
  if (
    cfg.conservazioneModo === "addon" &&
    (cfg.conservazionePrezzoAddon === null || !Number.isFinite(cfg.conservazionePrezzoAddon))
  ) {
    missing.push({
      campo: "Prezzo add-on conservazione AgID (€/studio/mese)",
      motivo: "Hai scelto la modalità add-on per la conservazione gestita: inserisci il prezzo mensile richiesto allo studio.",
    });
  }
  if (
    cfg.migrazioneModo === "pagamento" &&
    (cfg.migrazionePrezzoStudio === null || !Number.isFinite(cfg.migrazionePrezzoStudio))
  ) {
    missing.push({
      campo: "Prezzo migrazione assistita (€/nuovo studio)",
      motivo: "Hai scelto la migrazione a pagamento: inserisci il corrispettivo una tantum per studio.",
    });
  }

  return { missing, error: null };
}

interface CohortState {
  attMese: number;
  tipo: "annuale" | "mensile";
  fromPilot: boolean;
  refShare: number; // quota di studi in questa coorte che sono stati presentati (per sconto benvenuto)
  attivi: number;
  riscontoResiduo: number;
  rateMensilePerStudio: number;
  cycleStartRatePerStudio: number;
}

export function runSim(cfg: SimConfig, costi: Costi = SHARED_COSTI): SimResult {
  const t0 = performance.now();
  const check = validateConfig(cfg, costi);
  if (check.error) {
    return {
      status: "error",
      elapsedMs: performance.now() - t0,
      messaggio: check.error,
    };
  }
  if (check.missing.length > 0) {
    return {
      status: "missing_data",
      elapsedMs: performance.now() - t0,
      campiMancanti: check.missing,
    };
  }

  const T = Math.trunc(cfg.orizzonteMesi);
  const avvisi: string[] = [];

  if (cfg.providerCloud === "RENDER_SUPABASE") {
    avvisi.push(
      "Nota normativa verificata: Render + Supabase (con eventuale proxy US) non è idoneo a dati sanitari reali secondo la ricerca GDPR (02_gdpr_sicurezza). Usalo solo come confronto economico o ambiente prototipo.",
    );
  }
  if (cfg.providerCloud === "HETZNER_CNPG") {
    avvisi.push(
      "Nota operativa: Hetzner CNPG è autogestito (nessuna certificazione HDS francese) e richiede competenza sistemistica interna o esterna.",
    );
  }

  // Parametri derivati dal catalogo costi (03_costi_dati.csv)
  const IVA = costi.val("IVA_ALIQUOTA") / 100; // 0.22
  const IRES = costi.val("TAX_IRES") / 100; // 0.24
  const IRAP = costi.val("TAX_IRAP") / 100; // 0.039
  const TASSA_LIBRI = costi.val("GEA_TASSA_LIBRI"); // 309.87
  const CCIAA = costi.val("GEA_CCIAA"); // 120
  const CASA_COSTO = costi.val("TEC_CONN_CASA"); // 770
  const DOC_PER_VISITA = costi.val("TEC_CONN_DOC_VISITA"); // 0.5
  const FEA_PER_VISITA = costi.val("SRV_FEA_VOLUME"); // 0.19
  const FEA_OPENAPI = costi.val("SRV_FEA_COSTO", { opzione: "Openapi" }); // 1.1
  const FEA_WHOLESALE = costi.val("SRV_FEA_COSTO", { opzione: "wholesale (Namirial/Aruba)" }); // 0.7
  const DOC_CURVA = costi.curva("TEC_CONN_DOC");
  const CONSERV_CURVA = costi.curva("SRV_CONSERV_COSTO");
  const DATI_STUDIO_GB = costi.val("TEC_DATI_STUDIO"); // 2.3
  const GPU_IMPEGNO = Math.trunc(costi.val("TEC_AI_GPU_IMPEGNO")); // 12
  const GPU_PREZZO_BASE = costi.val("TEC_AI_GPU_STT"); // 766
  const AI_VARIE_FISSO = costi.val("TEC_AI_VARIE", { opzione: "fisso" }); // 150
  const AI_VARIE_STUDIO = costi.val("TEC_AI_VARIE", { opzione: "per studio" }); // 0.05
  const SUPPORTO_HDS_COSTO = costi.val("TEC_SUPPORTO_HDS"); // 250

  // Picco audio B2 da CSV
  const piccoRows = costi.rows.filter((r) => r.id === "TEC_AI_PICCO").map((r) => parseFloat(r.base));
  const [qUp, , burst, rtfx, ggOp, gpuRid] = piccoRows;

  // Volumi e costi per dimensione 1/2/3 poltrone
  const volDim = {
    1: costi.volumi(1),
    2: costi.volumi(2),
    3: costi.volumi(3),
  };
  const waDim = {
    1: costi.val("SRV_WA_COSTO", { opzione: "1 poltrone" }),
    2: costi.val("SRV_WA_COSTO", { opzione: "2 poltrone" }),
    3: costi.val("SRV_WA_COSTO", { opzione: "3 poltrone" }),
  };

  const mix = cfg.mixPoltrone;
  const poltroneMedie = 1 * mix.p1 + 2 * mix.p2 + 3 * mix.p3;
  const canoneMensileBase = cfg.prezzoPoltronaMese * poltroneMedie;
  const canoneMensileM = canoneMensileBase * (1 + cfg.maggiorazioneMensilePct);

  const visiteMedie = (mix.p1 * volDim[1].visite + mix.p2 * volDim[2].visite + mix.p3 * volDim[3].visite) * cfg.moltVolumiAi;
  const audioMedioMin = (mix.p1 * volDim[1].audio_min + mix.p2 * volDim[2].audio_min + mix.p3 * volDim[3].audio_min) * cfg.moltVolumiAi;
  const waMedio = mix.p1 * waDim[1] + mix.p2 * waDim[2] + mix.p3 * waDim[3];

  const fxMult = 1.11 / cfg.cambioUsdEur;
  const aiStackKey = cfg.stackAi === "B2" ? "B2_VAR" : cfg.stackAi;
  const aiDim = {
    1: costi.val("TEC_AI_STUDIO", { opzione: aiStackKey, punto: "1 poltrone" }),
    2: costi.val("TEC_AI_STUDIO", { opzione: aiStackKey, punto: "2 poltrone" }),
    3: costi.val("TEC_AI_STUDIO", { opzione: aiStackKey, punto: "3 poltrone" }),
  };
  const aiMedioStudio =
    (mix.p1 * aiDim[1] + mix.p2 * aiDim[2] + mix.p3 * aiDim[3]) *
    cfg.moltVolumiAi *
    cfg.moltPrezziAi *
    fxMult;

  const infraCurva = (pv: ProviderCloud): Array<[number, number]> =>
    costi.rows
      .filter((r) => r.id === "TEC_INFRA" && r.opzione === pv)
      .map((r): [number, number] => [parseFloat(r.punto), parseFloat(r.base)])
      .sort((a, b) => a[0] - b[0]);

  const egressTariffa = (pv: ProviderCloud): number =>
    costi.val("TEC_EGRESS", { opzione: pv });

  const providerDelMese = (t: number): ProviderCloud =>
    cfg.cambioProviderAttivo && t >= cfg.cambioProviderMese
      ? cfg.cambioProviderDestinazione
      : cfg.providerCloud;

  const ritardoAttMesi =
    cfg.settimaneAttivazione > 0 ? Math.ceil((cfg.settimaneAttivazione * 7) / 30.4 - EPS) : 0;
  const ritardoIncassoMesi = Math.max(0, Math.round(cfg.giorniIncasso / 30));
  const mesiProva = cfg.giorniProva > 0 ? Math.ceil(cfg.giorniProva / 30 - EPS) : 0;
  const cesMensile = 1 - Math.pow(1 - cfg.cessazioneAnnuaAnticipata, 1 / 12);

  // =========================================================================
  // FASE 1: SIMULAZIONE COMMERCIALE, COORTI, RICAVI, FATTURATO, INCASSI, REFERRAL
  // =========================================================================

  // Pipeline ritardate per Modalità B (canali)
  const emailDemoSched = zeros(T + 12);
  const emailFirmatiSched = zeros(T + 12);
  const visiteDemoSched = zeros(T + 12);
  const visiteFirmatiSched = zeros(T + 12);
  const pagDemoSched = zeros(T + 12);
  const pagFirmatiSched = zeros(T + 12);
  const refDemoSched = zeros(T + 12);
  const refFirmatiSched = zeros(T + 12);

  // Pipeline attivazioni (firma -> go-live)
  const attPronteNonRef = zeros(T + 12);
  const attPronteRef = zeros(T + 12);
  let codaAttNonRef = 0;
  let codaAttRef = 0;

  // Pipeline incassi e perdite crediti
  interface IncassoSched {
    lordo: number;
    netto: number;
    iva: number;
    nTransazioni: number;
  }
  const incassiSched: IncassoSched[] = Array.from({ length: T + 24 }, () => ({
    lordo: 0,
    netto: 0,
    iva: 0,
    nTransazioni: 0,
  }));
  const perditeNettoSched = zeros(T + 36);
  const perditeIvaSched = zeros(T + 36);

  // Referral: banca premi maturati (espressa in euro di sconto sul canone)
  const refMaturazioneSched = zeros(T + 24);
  const refPremiCountMaturatiSched = zeros(T + 24);
  let refBancaEur = 0;
  const refPremiUsati12mWindow = zeros(T + 2); // numero premi usati nei singoli mesi

  // Coorti attive
  const coorti: CohortState[] = [];

  // Tracking bacino email
  let emailBacinoResiduo = cfg.canaleEmail.bacinoContatti;

  // Serie mensili commerciali (1..T)
  const studiServitiArr = zeros(T + 2);
  const clientiCommercialiArr = zeros(T + 2);
  const pilotiAttiviArr = zeros(T + 2);
  const inAttesaArr = zeros(T + 2);
  const nuoviFirmatiTotArr = zeros(T + 2);
  const nuoviFirmatiNonRefArr = zeros(T + 2);
  const nuoviFirmatiRefArr = zeros(T + 2);
  const nuoveAttCommArr = zeros(T + 2);
  const pilotiConvertitiArr = zeros(T + 2);
  const cessazioniArr = zeros(T + 2);

  const mrrArr = zeros(T + 2);
  const ricaviCanoniArr = zeros(T + 2);
  const ricaviAccessoriArr = zeros(T + 2);
  const fatturatoNettoArr = zeros(T + 2);
  const noteCreditoNettoArr = zeros(T + 2);
  const ivaVenditeArr = zeros(T + 2);
  const incassiLordiArr = zeros(T + 2);
  const incassiTransazioniArr = zeros(T + 2);
  const rimborsiCassaArr = zeros(T + 2);
  const riscontiPassiviArr = zeros(T + 2);
  const perditeCreditiArr = zeros(T + 2);

  const refMaturatiEurArr = zeros(T + 2);
  const refUsatiEurArr = zeros(T + 2);
  const refBancaResiduaArr = zeros(T + 2);
  const refEsclusiTettoArr = zeros(T + 2);

  const fattureEmesseNArr = zeros(T + 2);
  const canaliStats: MonthlyChannelStats[] = new Array(T + 2);

  let clientiCommPrec = 0;

  const schedulaFattura = (
    t: number,
    netto: number,
    nFatture: number,
    noInsoluti = false,
  ) => {
    if (netto <= EPS) return;
    const ivaAmt = netto * IVA;
    const lordo = netto + ivaAmt;
    fatturatoNettoArr[t] += netto;
    ivaVenditeArr[t] += ivaAmt;
    fattureEmesseNArr[t] += nFatture;

    const qIns = noInsoluti ? 0 : cfg.quotaInsoluti;
    const mInc = t + ritardoIncassoMesi;
    if (mInc <= T) {
      incassiSched[mInc].lordo += lordo * (1 - qIns);
      incassiSched[mInc].netto += netto * (1 - qIns);
      incassiSched[mInc].iva += ivaAmt * (1 - qIns);
      incassiSched[mInc].nTransazioni += nFatture * (1 - qIns);
    }
    if (qIns > EPS) {
      const mPerd = mInc + Math.max(1, Math.trunc(cfg.mesiPerditaCrediti));
      if (mPerd <= T) {
        perditeNettoSched[mPerd] += netto * qIns;
        perditeIvaSched[mPerd] += ivaAmt * qIns;
      }
    }
  };

  for (let t = 1; t <= T; t++) {
    // --- A) Generazione acquisizioni del mese t ---
    const ch: MonthlyChannelStats = {
      emailContattiUnici: 0,
      emailMessaggiInviati: 0,
      emailBacinoResiduo,
      emailDemo: 0,
      emailFirmati: 0,
      emailCosto: 0,
      visiteEffettuate: 0,
      visiteDemo: 0,
      visiteFirmati: 0,
      visiteCosto: 0,
      pagamentoContatti: 0,
      pagamentoDemo: 0,
      pagamentoFirmati: 0,
      pagamentoCosto: 0,
      referralSegnalazioni: 0,
      referralDemo: 0,
      referralFirmati: 0,
    };

    let firmatiNonRef = 0;
    let firmatiRef = 0;

    if (cfg.modalitaAcquisizione === "diretta") {
      const totDiretta = getDirettaMese(cfg, t);
      if (totDiretta > 0) {
        // Regola anti-doppio conteggio: la quota referral è una PARTE di totDiretta, mai aggiunta sopra!
        // Inoltre, un referral è possibile solo se esistono già studi commerciali attivi.
        const qRef =
          cfg.referralAttivo && clientiCommPrec > EPS
            ? Math.max(0, Math.min(1, cfg.direttaQuotaReferral))
            : 0;
        firmatiRef = totDiretta * qRef;
        firmatiNonRef = totDiretta - firmatiRef;
      }
    } else {
      // Modalità B: Acquisizione per canale (mutuamente esclusiva rispetto a Modalità A)
      // 1. Outreach email
      if (cfg.canaleEmail.attivo && t >= cfg.canaleEmail.meseInizio) {
        const unici = Math.min(emailBacinoResiduo, Math.max(0, cfg.canaleEmail.contattiUniciMese));
        emailBacinoResiduo = Math.max(0, emailBacinoResiduo - unici);
        ch.emailContattiUnici = unici;
        ch.emailMessaggiInviati = unici * Math.max(1, cfg.canaleEmail.messaggiPerContatto);
        ch.emailBacinoResiduo = emailBacinoResiduo;
        if (unici > 0 || emailBacinoResiduo > 0) {
          ch.emailCosto = Math.max(0, cfg.canaleEmail.costoStrumentiMese);
        }
        const demo = unici * Math.max(0, Math.min(1, cfg.canaleEmail.tassoRispostaDemo));
        const tDemo = t + Math.max(0, Math.trunc(cfg.canaleEmail.ritardoDemoMesi));
        if (tDemo <= T) emailDemoSched[tDemo] += demo;
        const firmati = demo * Math.max(0, Math.min(1, cfg.canaleEmail.tassoChiusura));
        const tFirma = Math.max(
          cfg.meseLancio,
          tDemo + Math.max(0, Math.trunc(cfg.canaleEmail.ritardoChiusuraMesi)),
        );
        if (tFirma <= T) emailFirmatiSched[tFirma] += firmati;
      }
      ch.emailDemo = emailDemoSched[t];
      ch.emailFirmati = emailFirmatiSched[t];

      // 2. Visite dirette agli studi
      if (cfg.canaleVisite.attivo && t >= cfg.canaleVisite.meseInizio) {
        const vis = Math.max(0, cfg.canaleVisite.visiteMese);
        ch.visiteEffettuate = vis;
        ch.visiteCosto = Math.max(0, cfg.canaleVisite.costoMensile);
        const demo = vis * Math.max(0, Math.min(1, cfg.canaleVisite.tassoDemo));
        const tDemo = t + Math.max(0, Math.trunc(cfg.canaleVisite.ritardoDemoMesi));
        if (tDemo <= T) visiteDemoSched[tDemo] += demo;
        const firmati = demo * Math.max(0, Math.min(1, cfg.canaleVisite.tassoChiusura));
        const tFirma = Math.max(
          cfg.meseLancio,
          tDemo + Math.max(0, Math.trunc(cfg.canaleVisite.ritardoChiusuraMesi)),
        );
        if (tFirma <= T) visiteFirmatiSched[tFirma] += firmati;
      }
      ch.visiteDemo = visiteDemoSched[t];
      ch.visiteFirmati = visiteFirmatiSched[t];

      // 3. Canali a pagamento / campagne / eventi
      if (cfg.canalePagamento.attivo && t >= cfg.canalePagamento.meseInizio) {
        const cont = Math.max(0, cfg.canalePagamento.contattiMese);
        ch.pagamentoContatti = cont;
        ch.pagamentoCosto =
          Math.max(0, cfg.canalePagamento.budgetFissoMese) +
          cont * Math.max(0, cfg.canalePagamento.costoPerContatto);
        const demo = cont * Math.max(0, Math.min(1, cfg.canalePagamento.tassoDemo));
        const tDemo = t + Math.max(0, Math.trunc(cfg.canalePagamento.ritardoDemoMesi));
        if (tDemo <= T) pagDemoSched[tDemo] += demo;
        const firmati = demo * Math.max(0, Math.min(1, cfg.canalePagamento.tassoChiusura));
        const tFirma = Math.max(
          cfg.meseLancio,
          tDemo + Math.max(0, Math.trunc(cfg.canalePagamento.ritardoChiusuraMesi)),
        );
        if (tFirma <= T) pagFirmatiSched[tFirma] += firmati;
      }
      ch.pagamentoDemo = pagDemoSched[t];
      ch.pagamentoFirmati = pagFirmatiSched[t];

      // 4. Passaparola / Referral (generato dagli studi commerciali attivi)
      if (cfg.referralAttivo && cfg.canaleReferral.attivo && clientiCommPrec > EPS) {
        const segn = clientiCommPrec * (Math.max(0, cfg.canaleReferral.segnalazioniPerStudioAnno) / 12);
        ch.referralSegnalazioni = segn;
        const demo = segn * Math.max(0, Math.min(1, cfg.canaleReferral.tassoDemo));
        const tDemo = t + Math.max(0, Math.trunc(cfg.canaleReferral.ritardoDemoMesi));
        if (tDemo <= T) refDemoSched[tDemo] += demo;
        const firmati = demo * Math.max(0, Math.min(1, cfg.canaleReferral.tassoChiusura));
        const tFirma = Math.max(
          cfg.meseLancio,
          tDemo + Math.max(0, Math.trunc(cfg.canaleReferral.ritardoChiusuraMesi)),
        );
        if (tFirma <= T) refFirmatiSched[tFirma] += firmati;
      }
      ch.referralDemo = refDemoSched[t];
      ch.referralFirmati = refFirmatiSched[t];

      firmatiNonRef = ch.emailFirmati + ch.visiteFirmati + ch.pagamentoFirmati;
      firmatiRef = ch.referralFirmati;
    }

    canaliStats[t] = ch;
    nuoviFirmatiNonRefArr[t] = firmatiNonRef;
    nuoviFirmatiRefArr[t] = firmatiRef;
    nuoviFirmatiTotArr[t] = firmatiNonRef + firmatiRef;

    // Schedula l'attivazione dopo il ritardo di go-live
    const tAtt = t + ritardoAttMesi;
    if (tAtt <= T) {
      attPronteNonRef[tAtt] += firmatiNonRef;
      attPronteRef[tAtt] += firmatiRef;
    }

    // --- B) Piloti attivi e conversione piloti ---
    let pilotiAttivi = 0;
    let pilotiConv = 0;
    if (cfg.pilotiNumero > 0 && cfg.pilotiDurataMesi > 0) {
      const pStart = Math.trunc(cfg.pilotiMeseInizio);
      const pEnd = pStart + Math.trunc(cfg.pilotiDurataMesi) - 1;
      if (t >= pStart && t <= pEnd) {
        pilotiAttivi = cfg.pilotiNumero;
        if (cfg.pilotiQuotaPrezzo > EPS) {
          const canonePilotaTot = pilotiAttivi * canoneMensileBase * cfg.pilotiQuotaPrezzo;
          schedulaFattura(t, canonePilotaTot, pilotiAttivi, true);
          ricaviCanoniArr[t] += canonePilotaTot;
          mrrArr[t] += canonePilotaTot;
        }
      } else if (t === pEnd + 1) {
        pilotiConv = cfg.pilotiNumero * Math.max(0, Math.min(1, cfg.pilotiConversione));
        const pilotiUsciti = cfg.pilotiNumero - pilotiConv;
        cessazioniArr[t] += pilotiUsciti;
      }
    }
    pilotiAttiviArr[t] = pilotiAttivi;
    pilotiConvertitiArr[t] = pilotiConv;

    // --- C) Attivazioni commerciali del mese (con eventuale coda se limiteAttivazioniMese impostato) ---
    codaAttNonRef += attPronteNonRef[t];
    codaAttRef += attPronteRef[t];
    const prontiTot = codaAttNonRef + codaAttRef;
    let attNonRefMese = codaAttNonRef;
    let attRefMese = codaAttRef;

    if (cfg.limiteAttivazioniMese !== null && Number.isFinite(cfg.limiteAttivazioniMese) && prontiTot > cfg.limiteAttivazioniMese) {
      const ratio = Math.max(0, cfg.limiteAttivazioniMese) / prontiTot;
      attNonRefMese = codaAttNonRef * ratio;
      attRefMese = codaAttRef * ratio;
      codaAttNonRef -= attNonRefMese;
      codaAttRef -= attRefMese;
    } else {
      codaAttNonRef = 0;
      codaAttRef = 0;
    }

    inAttesaArr[t] = codaAttNonRef + codaAttRef;
    const attNuoviTot = attNonRefMese + attRefMese;
    const attCommercialiTot = attNuoviTot + pilotiConv;
    nuoveAttCommArr[t] = attCommercialiTot;

    // Schedulazione maturazione premi referral per i nuovi clienti referral attivati in questo mese
    if (cfg.referralAttivo && attRefMese > EPS) {
      const premioUnitaMesi = cfg.referralScontoPct * cfg.referralDurataMesi; // default 1/3 * 12 = 4 mensilità
      const premioPerPresentatoEur = premioUnitaMesi * canoneMensileBase;
      let tMat = t;
      let sopravvivenzaMat = 1;
      if (cfg.referralMaturazione === "fine_prova") {
        tMat = t + mesiProva;
        sopravvivenzaMat = 1 - (mesiProva > 0 ? cfg.quotaRecessoProva : 0);
      } else if (cfg.referralMaturazione === "permanenza") {
        const perm = Math.max(1, Math.trunc(cfg.referralPermanenzaMesi));
        tMat = t + perm;
        const sopProva = 1 - (mesiProva > 0 ? cfg.quotaRecessoProva : 0);
        const mesiPostProva = Math.max(0, perm - mesiProva);
        const sopAnn = Math.pow(1 - cesMensile, mesiPostProva);
        const sopMens = Math.pow(1 - cfg.abbandonoMensile, mesiPostProva);
        sopravvivenzaMat = sopProva * (cfg.quotaAnnuale * sopAnn + (1 - cfg.quotaAnnuale) * sopMens);
      }
      if (tMat <= T) {
        const effPresentati = attRefMese * sopravvivenzaMat;
        refMaturazioneSched[tMat] += effPresentati * premioPerPresentatoEur;
        refPremiCountMaturatiSched[tMat] += effPresentati;
      }
    }

    // Crea le nuove coorti del mese t
    const creaCoorti = (tot: number, fromPilot: boolean, refShare: number) => {
      if (tot <= EPS) return;
      const nAnn = tot * cfg.quotaAnnuale;
      const nMens = tot * (1 - cfg.quotaAnnuale);
      if (nAnn > EPS) {
        coorti.push({
          attMese: t,
          tipo: "annuale",
          fromPilot,
          refShare,
          attivi: nAnn,
          riscontoResiduo: 0,
          rateMensilePerStudio: canoneMensileBase,
          cycleStartRatePerStudio: canoneMensileBase,
        });
      }
      if (nMens > EPS) {
        coorti.push({
          attMese: t,
          tipo: "mensile",
          fromPilot,
          refShare,
          attivi: nMens,
          riscontoResiduo: 0,
          rateMensilePerStudio: canoneMensileM,
          cycleStartRatePerStudio: canoneMensileM,
        });
      }
    };

    const refShareNuovi = attNuoviTot > EPS ? attRefMese / attNuoviTot : 0;
    creaCoorti(attNuoviTot, false, refShareNuovi);
    creaCoorti(pilotiConv, true, 0);

    // --- D) Maturazione premi referral del mese t e controllo tetto gratuità ---
    let refMaturatiMeseEur = 0;
    let refEsclusiMeseN = 0;
    if (cfg.referralAttivo && refMaturazioneSched[t] > EPS) {
      const premioSingoloEur = cfg.referralScontoPct * cfg.referralDurataMesi * canoneMensileBase;
      // Tetto: ciascuno studio attivo può maturare al massimo `referralTettoPremiAnno` premi su 12 mesi mobili (= 100% canone annuo)
      const capienza12mPremi = Math.max(0, clientiCommPrec * cfg.referralTettoPremiAnno);
      const usatiUltimi11m = sumRange(refPremiUsati12mWindow, Math.max(1, t - 11), t - 1);
      const residuiInBancaPremi = premioSingoloEur > EPS ? refBancaEur / premioSingoloEur : 0;
      const spazioDisponibilePremi = Math.max(0, capienza12mPremi - usatiUltimi11m - residuiInBancaPremi);

      const premiInArrivo = refPremiCountMaturatiSched[t];
      const premiAccettati = Math.min(premiInArrivo, spazioDisponibilePremi);
      refEsclusiMeseN = Math.max(0, premiInArrivo - premiAccettati);
      refMaturatiMeseEur = premiAccettati * premioSingoloEur;
      refBancaEur += refMaturatiMeseEur;
    }
    refMaturatiEurArr[t] = refMaturatiMeseEur;
    refEsclusiTettoArr[t] = refEsclusiMeseN;

    // --- E) Evoluzione delle coorti esistenti nel mese t (sopravvivenza, fatturazione, risconti, ricavi) ---
    let commAttiviPrimaCess = 0;
    let commCessatiMese = 0;

    // Prima calcoliamo sopravvivenza e fatturazioni lorde di rinnovo/mensili per poter applicare la banca referral
    interface PendingInvoice {
      coorte: CohortState;
      grossNetto: number;
      mesiCiclo: number;
      isNewActivation: boolean;
    }
    const fattureRinnoviEMensili: PendingInvoice[] = [];
    const fattureNuoveAttivazioni: PendingInvoice[] = [];

    for (const c of coorti) {
      if (c.attivi <= EPS) continue;
      const eta = t - c.attMese;

      if (eta === 0) {
        // Nuova attivazione nel mese t
        const scontoBenvenutoMesi = Math.min(
          c.tipo === "annuale" ? 12 : 1,
          Math.max(0, cfg.referralScontoPresentatoMesi),
        );
        const scontoBenvenutoFactor =
          cfg.referralAttivo && c.refShare > 0 && cfg.referralScontoPresentatoPct > 0
            ? (c.refShare * cfg.referralScontoPresentatoPct * scontoBenvenutoMesi) /
              (c.tipo === "annuale" ? 12 : 1)
            : 0;
        const mesiCiclo = c.tipo === "annuale" ? 12 : 1;
        const baseMensile = c.tipo === "annuale" ? canoneMensileBase : canoneMensileM;
        const grossNetto = c.attivi * mesiCiclo * baseMensile * (1 - scontoBenvenutoFactor);
        fattureNuoveAttivazioni.push({
          coorte: c,
          grossNetto,
          mesiCiclo,
          isNewActivation: true,
        });
        continue;
      }

      commAttiviPrimaCess += c.attivi;

      // Recesso nel periodo di prova
      if (!c.fromPilot && mesiProva > 0 && cfg.quotaRecessoProva > 0 && eta === mesiProva) {
        const recessi = c.attivi * cfg.quotaRecessoProva;
        c.attivi -= recessi;
        commCessatiMese += recessi;
        cessazioniArr[t] += recessi;

        if (c.tipo === "annuale") {
          const stornoAccrued = recessi * mesiProva * c.rateMensilePerStudio;
          const stornoRisconto = Math.min(c.riscontoResiduo, recessi * (12 - mesiProva) * c.rateMensilePerStudio);
          const ncNetto = stornoAccrued + stornoRisconto;
          c.riscontoResiduo -= stornoRisconto;
          ricaviCanoniArr[t] -= stornoAccrued;
          noteCreditoNettoArr[t] += ncNetto;
          ivaVenditeArr[t] -= ncNetto * IVA;
          const rimborsoLordo = ncNetto * (1 + IVA) * (1 - cfg.quotaInsoluti);
          if (c.attMese + ritardoIncassoMesi <= t) {
            rimborsiCassaArr[t] += rimborsoLordo;
          } else {
            const mInc = c.attMese + ritardoIncassoMesi;
            if (mInc <= T) {
              incassiSched[mInc].lordo = Math.max(0, incassiSched[mInc].lordo - rimborsoLordo);
              incassiSched[mInc].netto = Math.max(0, incassiSched[mInc].netto - ncNetto * (1 - cfg.quotaInsoluti));
              incassiSched[mInc].iva = Math.max(0, incassiSched[mInc].iva - ncNetto * IVA * (1 - cfg.quotaInsoluti));
            }
          }
        } else {
          // Mensile: storno integrale dei mesi di prova fatturati
          const ncNetto = recessi * mesiProva * c.rateMensilePerStudio;
          ricaviCanoniArr[t] -= ncNetto;
          noteCreditoNettoArr[t] += ncNetto;
          ivaVenditeArr[t] -= ncNetto * IVA;
          const rimborsoLordo = ncNetto * (1 + IVA) * (1 - cfg.quotaInsoluti);
          rimborsiCassaArr[t] += rimborsoLordo;
        }
      } else if (c.tipo === "annuale") {
        if (eta % 12 === 0) {
          // Scadenza annuale -> rinnovo
          const nonRinn = c.attivi * (1 - cfg.tassoRinnovoAnnuale);
          c.attivi -= nonRinn;
          commCessatiMese += nonRinn;
          cessazioniArr[t] += nonRinn;

          if (c.attivi > EPS) {
            fattureRinnoviEMensili.push({
              coorte: c,
              grossNetto: c.attivi * 12 * canoneMensileBase,
              mesiCiclo: 12,
              isNewActivation: false,
            });
          }
        } else {
          // Cessazione anticipata infrannuale
          const cess = c.attivi * cesMensile;
          c.attivi -= cess;
          commCessatiMese += cess;
          cessazioniArr[t] += cess;

          const remMesi = 12 - (eta % 12);
          const remRisconto = Math.min(c.riscontoResiduo, cess * remMesi * c.rateMensilePerStudio);
          c.riscontoResiduo -= remRisconto;
          if (cfg.regolaRimborsoCessazione === "nessuno") {
            // Il risconto trattenuto diventa ricavo nel mese di cessazione
            ricaviCanoniArr[t] += remRisconto;
          } else {
            // Rimborso pro quota con nota di credito
            noteCreditoNettoArr[t] += remRisconto;
            ivaVenditeArr[t] -= remRisconto * IVA;
            rimborsiCassaArr[t] += remRisconto * (1 + IVA) * (1 - cfg.quotaInsoluti);
          }
        }
      } else {
        // Contratto mensile: abbandono mensile + nuova fattura mensile
        const cess = c.attivi * cfg.abbandonoMensile;
        c.attivi -= cess;
        commCessatiMese += cess;
        cessazioniArr[t] += cess;
      }

      // Per i contratti mensili sopravvissuti (anche dopo eventuale prova), fatturazione del mese t
      if (c.tipo === "mensile" && c.attivi > EPS) {
        fattureRinnoviEMensili.push({
          coorte: c,
          grossNetto: c.attivi * canoneMensileM,
          mesiCiclo: 1,
          isNewActivation: false,
        });
      }
    }

    // Decadenza proporzionale della banca crediti referral se studi attivi cessano
    if (refBancaEur > EPS && commAttiviPrimaCess > EPS && commCessatiMese > EPS) {
      const qCess = Math.min(1, commCessatiMese / commAttiviPrimaCess);
      const decaduto = refBancaEur * qCess;
      refBancaEur -= decaduto;
      if (cfg.referralDecadenza === "rimborsato") {
        noteCreditoNettoArr[t] += decaduto;
        ivaVenditeArr[t] -= decaduto * IVA;
        rimborsiCassaArr[t] += decaduto * (1 + IVA);
        ricaviCanoniArr[t] -= decaduto;
      }
    }

    // Applicazione dei crediti referral in banca
    let refUsatiMeseEur = 0;
    const premioSingoloEur = Math.max(EPS, cfg.referralScontoPct * cfg.referralDurataMesi * canoneMensileBase);

    if (cfg.referralAttivo && refBancaEur > EPS) {
      if (cfg.referralApplicazione === "rimborso") {
        // Rimborso diretto tramite nota di credito, comunque limitato al 100% del canone annuo degli studi attivi
        const maxRimb = Math.max(0, clientiCommPrec * 12 * canoneMensileBase);
        const usa = Math.min(refBancaEur, maxRimb);
        refBancaEur -= usa;
        refUsatiMeseEur += usa;
        noteCreditoNettoArr[t] += usa;
        ivaVenditeArr[t] -= usa * IVA;
        rimborsiCassaArr[t] += usa * (1 + IVA);
        ricaviCanoniArr[t] -= usa;
      } else {
        // credito_rinnovo oppure fatture_successive: riduce le fatture di rinnovo/mensili fino al 100% (max gratuità)
        const poolFatture =
          cfg.referralApplicazione === "fatture_successive"
            ? [...fattureRinnoviEMensili, ...fattureNuoveAttivazioni]
            : fattureRinnoviEMensili;

        for (const item of poolFatture) {
          if (refBancaEur <= EPS) break;
          const sconto = Math.min(refBancaEur, item.grossNetto);
          item.grossNetto -= sconto;
          refBancaEur -= sconto;
          refUsatiMeseEur += sconto;
        }
      }
    }
    refUsatiEurArr[t] = refUsatiMeseEur;
    refPremiUsati12mWindow[t] = refUsatiMeseEur / premioSingoloEur;
    refBancaResiduaArr[t] = refBancaEur;

    // Emissione effettiva delle fatture (nuove attivazioni + rinnovi + mensili)
    const tutteFatture = [...fattureNuoveAttivazioni, ...fattureRinnoviEMensili];
    for (const item of tutteFatture) {
      const c = item.coorte;
      if (item.grossNetto > EPS) {
        schedulaFattura(t, item.grossNetto, c.attivi, false);
      }
      if (c.tipo === "annuale") {
        c.riscontoResiduo += item.grossNetto;
        c.rateMensilePerStudio = c.attivi > EPS ? item.grossNetto / c.attivi / 12 : 0;
        c.cycleStartRatePerStudio = c.rateMensilePerStudio;
      } else {
        c.rateMensilePerStudio = c.attivi > EPS ? item.grossNetto / c.attivi : 0;
      }
    }

    // Maturazione ricavi di competenza e calcolo studi/MRR/risconti a fine mese t
    let commAttiviTot = 0;
    let riscontiTot = 0;
    for (const c of coorti) {
      if (c.attivi <= EPS) continue;
      commAttiviTot += c.attivi;
      if (c.tipo === "annuale") {
        const mat = Math.min(c.riscontoResiduo, c.attivi * c.rateMensilePerStudio);
        ricaviCanoniArr[t] += mat;
        c.riscontoResiduo -= mat;
        // Pulizia residui infinitesimali a fine ciclo annuale
        if ((t - c.attMese) % 12 === 11 && Math.abs(c.riscontoResiduo) < 1e-5) {
          ricaviCanoniArr[t] += c.riscontoResiduo;
          c.riscontoResiduo = 0;
        }
        riscontiTot += c.riscontoResiduo;
        mrrArr[t] += c.attivi * c.rateMensilePerStudio;
      } else {
        const mat = c.attivi * c.rateMensilePerStudio;
        ricaviCanoniArr[t] += mat;
        mrrArr[t] += mat;
      }
    }

    clientiCommercialiArr[t] = commAttiviTot;
    studiServitiArr[t] = commAttiviTot + pilotiAttivi;
    riscontiPassiviArr[t] = riscontiTot;
    clientiCommPrec = commAttiviTot;

    // --- F) Servizi accessori e migrazione (ricavi fatturati mensilmente) ---
    const N = studiServitiArr[t];
    const feaUnit =
      cfg.feaWholesaleAttivo && t >= cfg.feaWholesaleDalMese ? FEA_WHOLESALE : FEA_OPENAPI;
    const markup = 1 + Math.max(0, cfg.ricaricoRifatturazionePct);

    let ricAccMese = 0;
    if (N > EPS) {
      // WhatsApp ricavi accessori (se consumo o addon)
      if (cfg.whatsappModo === "consumo") {
        ricAccMese += N * waMedio * markup;
      } else if (cfg.whatsappModo === "addon" && cfg.whatsappPrezzoAddon !== null) {
        ricAccMese += N * cfg.whatsappPrezzoAddon;
      }
      // FEA ricavi accessori (se consumo o addon)
      const firmeMese = N * visiteMedie * FEA_PER_VISITA;
      if (cfg.feaModo === "consumo") {
        ricAccMese += firmeMese * feaUnit * markup;
      } else if (cfg.feaModo === "addon" && cfg.feaPrezzoAddon !== null) {
        ricAccMese += N * cfg.feaPrezzoAddon;
      }
      // Conservazione AgID ricavi accessori (se consumo o addon)
      if (cfg.conservazioneModo === "consumo") {
        ricAccMese += N * interp_totali(CONSERV_CURVA, Math.max(N, 10)) * markup;
      } else if (cfg.conservazioneModo === "addon" && cfg.conservazionePrezzoAddon !== null) {
        ricAccMese += N * cfg.conservazionePrezzoAddon;
      }
    }
    // Migrazione assistita a pagamento sui nuovi studi attivati
    if (cfg.migrazioneModo === "pagamento" && cfg.migrazionePrezzoStudio !== null && attCommercialiTot > EPS) {
      ricAccMese += attCommercialiTot * cfg.migrazionePrezzoStudio;
    }

    if (ricAccMese > EPS) {
      ricaviAccessoriArr[t] += ricAccMese;
      // Fattura mensile accessori (senza creare transazioni extra se già fatturato, ma incasso con stesso ritardo)
      schedulaFattura(t, ricAccMese, 0, false);
    }

    // Incassi effettivi e perdite su crediti del mese t
    incassiLordiArr[t] = incassiSched[t].lordo;
    incassiTransazioniArr[t] = incassiSched[t].nTransazioni;

    if (perditeNettoSched[t] > EPS) {
      if (cfg.recuperaIvaInsoluti) {
        ivaVenditeArr[t] -= perditeIvaSched[t];
        perditeCreditiArr[t] = perditeNettoSched[t];
      } else {
        perditeCreditiArr[t] = perditeNettoSched[t] + perditeIvaSched[t];
      }
    }
  }

  // =========================================================================
  // FASE 2: COSTI PER CATEGORIA, USCITE DI CASSA, IVA, IMPOSTE
  // =========================================================================

  // Pre-calcolo GPU riservate se stack AI = B2
  const gpuFabb = zeros(T + 2);
  if (cfg.stackAi === "B2") {
    for (let t = 1; t <= T; t++) {
      const N = studiServitiArr[t];
      if (N > EPS) {
        const audioTotMin = N * audioMedioMin;
        const piccoS = (((audioTotMin / ggOp) * qUp) / 60) * burst;
        gpuFabb[t] = Math.max(1, Math.ceil(piccoS / rtfx - EPS)) + Math.trunc(gpuRid);
      }
    }
  }
  const gpuPagateArr = gpuPagate(gpuFabb, GPU_IMPEGNO, T);
  const prezzoGpu =
    cfg.prezzoGpuPersonalizzato !== null && Number.isFinite(cfg.prezzoGpuPersonalizzato)
      ? cfg.prezzoGpuPersonalizzato
      : GPU_PREZZO_BASE;

  // Serie costi di competenza (Conto Economico)
  const costiCogs = zeros(T + 2);
  const costiFounder = zeros(T + 2);
  const costiCollaboratori = zeros(T + 2);
  const costiFornitoriMarketing = zeros(T + 2);
  const costiTecnologiaFissi = zeros(T + 2);
  const costiGestioneLegale = zeros(T + 2);

  // Serie uscite di cassa lorde per categoria (IVA inclusa dove applicabile)
  const usciteFounder = zeros(T + 2);
  const usciteCollaboratori = zeros(T + 2);
  const usciteFornitoriMarketing = zeros(T + 2);
  const usciteTecnologiaAi = zeros(T + 2);
  const usciteGestioneLegale = zeros(T + 2);

  const ivaAcquistiArr = zeros(T + 2);
  const lagForn = Math.max(0, Math.trunc(cfg.dilazioneFornitoriMesi));

  // Helper per registrare una spesa su Conto Economico + Cassa + IVA
  const addExpense = (
    t: number,
    eurNetto: number,
    ceTarget: number[],
    cashTarget: number[],
    ivaRegime: "it22" | "rc" | "fuori",
    immediateCash = false,
  ) => {
    if (Math.abs(eurNetto) < 1e-12 || t < 1 || t > T) return;
    ceTarget[t] += eurNetto;
    const ivaAmt = ivaRegime === "it22" ? eurNetto * IVA : 0;
    if (ivaAmt > 0) ivaAcquistiArr[t] += ivaAmt;
    const cashMonth = immediateCash ? t : t + lagForn;
    if (cashMonth <= T) {
      cashTarget[cashMonth] += eurNetto + ivaAmt;
    }
  };

  // Helper per spese annuali anticipate (es. polizza RC, Google CASA)
  const addAnnualPrepaid = (
    startMonth: number,
    eurAnno: number,
    ceTarget: number[],
    cashTarget: number[],
    ivaRegime: "it22" | "rc" | "fuori",
  ) => {
    if (eurAnno <= EPS || startMonth > T) return;
    for (let t = startMonth; t <= T; t += 12) {
      const ivaAmt = ivaRegime === "it22" ? eurAnno * IVA : 0;
      if (ivaAmt > 0) ivaAcquistiArr[t] += ivaAmt;
      cashTarget[t] += eurAnno + ivaAmt;
      for (let u = t; u <= Math.min(T, t + 11); u++) {
        ceTarget[u] += eurAnno / 12;
      }
    }
  };

  // Helper personale (founder e collaboratori)
  const addPersonnel = (
    t: number,
    costoAziendaMese: number,
    ceTarget: number[],
    cashTarget: number[],
    isAdmin: boolean,
  ) => {
    if (costoAziendaMese <= EPS || t < 1 || t > T) return;
    ceTarget[t] += costoAziendaMese;
    if (!cfg.scaglionamentoBustePaga) {
      cashTarget[t] += costoAziendaMese;
    } else {
      // Scomposizione netto mese t + ritenute/contributi mese t+1 (TFR accantonato per dipendenti)
      const coeff = isAdmin ? 1.23 : 1.36;
      const lordo = costoAziendaMese / coeff;
      const tfr = isAdmin ? 0 : lordo / 13.5;
      const ritenute = 0.25;
      const netto = lordo * (1 - ritenute);
      const versSucc = costoAziendaMese - netto - tfr;
      cashTarget[t] += netto;
      if (t + 1 <= T) cashTarget[t + 1] += versSucc;
    }
  };

  // Pre-cache curve infra
  const curvaOrig = infraCurva(cfg.providerCloud);
  const curvaDest = cfg.cambioProviderAttivo ? infraCurva(cfg.cambioProviderDestinazione) : curvaOrig;
  const docPrezzo = (N: number) => interp_lin(DOC_CURVA, Math.max(N, 10), false);

  let ovhNoSupportWarned = false;

  for (let t = 1; t <= T; t++) {
    const N = studiServitiArr[t];
    const cal = dateOfMonth(cfg.meseInizioPiano, t);
    const pv = providerDelMese(t);
    const curvaPv = pv === cfg.providerCloud ? curvaOrig : curvaDest;

    // 1. Infrastruttura cloud
    if (N > EPS) {
      let infra = interp_lin(curvaPv, Math.max(N, 10));
      if (pv === "OVH_HDS" && !cfg.supportoOvhHdsAttivo) {
        if (N > 50 && !ovhNoSupportWarned) {
          avvisi.push("OVH HDS senza Business Support è documentato solo fino a 50 studi (oltre 50 studi il supporto è prerequisito HDS).");
          ovhNoSupportWarned = true;
        }
        infra = Math.max(0, infra - SUPPORTO_HDS_COSTO);
      }
      addExpense(t, infra, costiCogs, usciteTecnologiaAi, "rc");

      // Doppia infrastruttura nel mese del cambio provider
      if (cfg.cambioProviderAttivo && t === cfg.cambioProviderMese) {
        const infraOld = interp_lin(curvaOrig, Math.max(N, 10));
        addExpense(t, infraOld, costiCogs, usciteTecnologiaAi, "rc");

        // Egress dati dal provider di partenza
        const sumN = sumRange(studiServitiArr, 1, t);
        const anniMedi = Math.max(1 / 12, sumN / Math.max(1, N) / 12);
        const gb = N * DATI_STUDIO_GB * anniMedi;
        const egressCosto = gb * egressTariffa(cfg.providerCloud);
        addExpense(t, egressCosto, costiCogs, usciteTecnologiaAi, "rc");
      }
    } else {
      // Nessuno studio ancora attivo: ambiente pre-lancio / staging
      let infraPre = 0;
      if (cfg.infraPreLancioModo === "staging_provider") {
        infraPre = interp_lin(curvaPv, 10);
        if (pv === "OVH_HDS") infraPre = Math.max(0, infraPre - SUPPORTO_HDS_COSTO);
      } else {
        infraPre = Math.max(0, cfg.infraPreLancioEur);
      }
      addExpense(t, infraPre, costiTecnologiaFissi, usciteTecnologiaAi, "rc");
    }

    // 2. Consumi AI (clienti + GPU B2 + test sviluppo/esercizio)
    if (N > EPS) {
      addExpense(t, N * aiMedioStudio, costiCogs, usciteTecnologiaAi, "rc");
    }
    if (gpuPagateArr[t] > 0) {
      addExpense(t, gpuPagateArr[t] * prezzoGpu, costiCogs, usciteTecnologiaAi, "rc");
      addExpense(t, AI_VARIE_FISSO + N * AI_VARIE_STUDIO, costiCogs, usciteTecnologiaAi, "rc");
    }
    const aiTest = t < cfg.meseLancio ? Math.max(0, cfg.aiTestSviluppoMese) : Math.max(0, cfg.aiTestEsercizioMese);
    addExpense(t, aiTest, costiTecnologiaFissi, usciteTecnologiaAi, "rc");

    // 3. Connettori fiscali (SDI/STS), FEA, WhatsApp, Conservazione, SDI Toof
    if (N > EPS) {
      const pDoc = docPrezzo(N);
      const docMese = N * visiteMedie * DOC_PER_VISITA;
      const quotaIntermediario = cfg.wsTsDirettoAttivo && t >= cfg.wsTsDirettoDalMese ? 0.1 : 1.0;
      addExpense(t, docMese * quotaIntermediario * pDoc, costiCogs, usciteTecnologiaAi, "it22");

      // Fatture emesse da Toof via SDI
      addExpense(t, fattureEmesseNArr[t] * pDoc, costiCogs, usciteTecnologiaAi, "it22");

      // FEA a carico di Toof (incluso, consumo o addon)
      if (cfg.feaModo === "incluso" || cfg.feaModo === "consumo" || cfg.feaModo === "addon") {
        const feaUnit = cfg.feaWholesaleAttivo && t >= cfg.feaWholesaleDalMese ? FEA_WHOLESALE : FEA_OPENAPI;
        addExpense(t, N * visiteMedie * FEA_PER_VISITA * feaUnit, costiCogs, usciteTecnologiaAi, "it22");
      }

      // WhatsApp a carico di Toof (incluso, consumo o addon)
      if (cfg.whatsappModo === "incluso" || cfg.whatsappModo === "consumo" || cfg.whatsappModo === "addon") {
        addExpense(t, N * waMedio, costiCogs, usciteTecnologiaAi, "rc");
      }

      // Conservazione AgID a carico di Toof
      if (
        cfg.conservazioneModo === "incluso" ||
        cfg.conservazioneModo === "consumo" ||
        cfg.conservazioneModo === "addon"
      ) {
        addExpense(
          t,
          N * interp_totali(CONSERV_CURVA, Math.max(N, 10)),
          costiCogs,
          usciteTecnologiaAi,
          "it22",
        );
      }
    }

    // 4. Commissioni di incasso (immediate nel mese, fuori campo IVA)
    let commInc = 0;
    if (incassiLordiArr[t] > EPS) {
      if (cfg.metodoIncasso === "SDD") {
        commInc += incassiTransazioniArr[t] * 0.35;
      } else if (cfg.metodoIncasso === "carta") {
        commInc += incassiLordiArr[t] * 0.015 + incassiTransazioniArr[t] * 0.25;
      }
    }
    if (cfg.stripeBillingAttivo && fatturatoNettoArr[t] > EPS) {
      commInc += fatturatoNettoArr[t] * 0.007;
    }
    addExpense(t, commInc, costiCogs, usciteTecnologiaAi, "fuori", true);

    // 5. Costi di acquisizione (Modalità A variabile opzionale OR Modalità B canali)
    if (cfg.modalitaAcquisizione === "diretta") {
      if (cfg.direttaCostoVariabileStudio > EPS && nuoviFirmatiNonRefArr[t] > EPS) {
        addExpense(
          t,
          nuoviFirmatiNonRefArr[t] * cfg.direttaCostoVariabileStudio,
          costiFornitoriMarketing,
          usciteFornitoriMarketing,
          "it22",
        );
      }
    } else {
      const ch = canaliStats[t];
      if (ch.emailCosto > EPS) {
        addExpense(t, ch.emailCosto, costiFornitoriMarketing, usciteFornitoriMarketing, "rc");
      }
      if (ch.visiteCosto > EPS) {
        addExpense(t, ch.visiteCosto, costiFornitoriMarketing, usciteFornitoriMarketing, "it22");
      }
      if (ch.pagamentoCosto > EPS) {
        addExpense(t, ch.pagamentoCosto, costiFornitoriMarketing, usciteFornitoriMarketing, "it22");
      }
    }

    // 6. Compensi dei founder (separati dai collaboratori!)
    const founderAttivi =
      cfg.founderNumero > 0 &&
      cfg.founderCostoMensile > 0 &&
      t >= cfg.founderMeseInizio &&
      (cfg.founderMeseFine === null || t <= cfg.founderMeseFine);
    if (founderAttivi) {
      addPersonnel(
        t,
        cfg.founderNumero * cfg.founderCostoMensile,
        costiFounder,
        usciteFounder,
        cfg.founderRegime === "amministratore",
      );
    }

    // 7. Tabella "Persone e collaboratori" (zero righe = zero spesa!)
    let nCollaboratoriAttiviMese = 0;
    for (const col of cfg.collaboratori) {
      const nPers = Math.max(0, col.numeroPersone);
      const costoM = Math.max(0, col.costoMensileAzienda);
      if (nPers <= 0 || costoM <= 0) continue;
      const inWindow = t >= col.meseIngresso && (col.meseUscita === null || t <= col.meseUscita);
      if (!inWindow) continue;
      nCollaboratoriAttiviMese += nPers;
      addPersonnel(t, nPers * costoM, costiCollaboratori, usciteCollaboratori, false);
    }

    // 8. Tabella "Fornitori e altre spese" (una tantum o ricorrente)
    for (const f of cfg.fornitori) {
      const imp = Math.max(0, f.importo);
      if (imp <= 0) continue;
      let attivo = false;
      if (f.tipo === "una_tantum") {
        attivo = t === Math.trunc(f.meseInizio);
      } else {
        attivo = t >= Math.trunc(f.meseInizio) && (f.meseFine === null || t <= Math.trunc(f.meseFine));
      }
      if (!attivo) continue;
      addExpense(t, imp, costiFornitoriMarketing, usciteFornitoriMarketing, f.regimeIva);
    }

    // 9. Spese aziendali base (G&A) e strumenti di sviluppo founder
    const nPersoneTotali = Math.max(0, cfg.founderNumero) + nCollaboratoriAttiviMese;
    const nPersoneRetribuite = (founderAttivi ? cfg.founderNumero : 0) + nCollaboratoriAttiviMese;

    if (t === cfg.meseRaccolta) {
      if (cfg.costituzioneSrlUnaTantum > EPS) {
        const imposteFisse = Math.min(cfg.costituzioneSrlUnaTantum, 775.87);
        const onorario = Math.max(0, cfg.costituzioneSrlUnaTantum - imposteFisse);
        addExpense(t, onorario, costiGestioneLegale, usciteGestioneLegale, "it22");
        addExpense(t, imposteFisse, costiGestioneLegale, usciteGestioneLegale, "fuori", true);
      }
      if (cfg.legaleRaccoltaUnaTantum > EPS) {
        addExpense(t, cfg.legaleRaccoltaUnaTantum, costiGestioneLegale, usciteGestioneLegale, "it22");
      }
    }

    if (t >= cfg.meseRaccolta) {
      addExpense(t, Math.max(0, cfg.commercialistaMese), costiGestioneLegale, usciteGestioneLegale, "it22");
      addExpense(t, Math.max(0, cfg.bancaMese), costiGestioneLegale, usciteGestioneLegale, "fuori", true);
      if (nPersoneRetribuite > 0 && cfg.paghePerPersonaMese > EPS) {
        addExpense(t, nPersoneRetribuite * cfg.paghePerPersonaMese, costiGestioneLegale, usciteGestioneLegale, "it22");
      }
      if (nPersoneTotali > 0 && cfg.softwareProduttivitaPerPersonaMese > EPS) {
        addExpense(
          t,
          nPersoneTotali * cfg.softwareProduttivitaPerPersonaMese,
          costiGestioneLegale,
          usciteGestioneLegale,
          "rc",
        );
      }
      if (cfg.tasseSocietarieAnnualiAttive) {
        if (cal.month === 3 && t > 12) {
          addExpense(t, TASSA_LIBRI, costiGestioneLegale, usciteGestioneLegale, "fuori", true);
        }
        if (cal.month === 6) {
          addExpense(t, CCIAA, costiGestioneLegale, usciteGestioneLegale, "fuori", true);
        }
      }
    }

    // Strumenti AI di sviluppo dei founder (attivi dal mese 1)
    if (cfg.founderNumero > 0 && cfg.strumentiAiDevPerFounderMese > EPS) {
      addExpense(
        t,
        cfg.founderNumero * cfg.strumentiAiDevPerFounderMese,
        costiGestioneLegale,
        usciteGestioneLegale,
        "rc",
      );
    }

    // 10. Conformità (base + opzionali)
    if (t === Math.min(cfg.meseRaccolta, cfg.meseLancio) && cfg.kitGdprContrattiUnaTantum > EPS) {
      addExpense(t, cfg.kitGdprContrattiUnaTantum, costiGestioneLegale, usciteGestioneLegale, "it22");
    }
    if (t >= cfg.meseLancio && cfg.manutenzioneLegaleFiscaleMese > EPS) {
      addExpense(t, cfg.manutenzioneLegaleFiscaleMese, costiGestioneLegale, usciteGestioneLegale, "it22");
    }
    if (cfg.pentestAttivo) {
      const mInit = Math.max(1, cfg.meseLancio - 1);
      if (t === mInit) {
        addExpense(t, Math.max(0, cfg.pentestIniziale), costiGestioneLegale, usciteGestioneLegale, "it22");
      } else if (t > cfg.meseLancio && (t - cfg.meseLancio) % 12 === 0) {
        addExpense(t, Math.max(0, cfg.pentestAnnuale), costiGestioneLegale, usciteGestioneLegale, "it22");
      }
    }
    if (cfg.dpoAttivo && N >= cfg.dpoSogliaStudi && t >= cfg.meseLancio) {
      addExpense(t, Math.max(0, cfg.dpoAnno) / 12, costiGestioneLegale, usciteGestioneLegale, "it22");
    }
    if (cfg.iso27001Attiva && t >= cfg.meseLancio) {
      if (t === cfg.meseLancio) {
        addExpense(t, 18500, costiGestioneLegale, usciteGestioneLegale, "it22");
      }
      addExpense(t, 4500 / 12, costiGestioneLegale, usciteGestioneLegale, "it22");
    }
    if (cfg.mdrAttivo) {
      const mdrDur = 18;
      if (t <= mdrDur) {
        addExpense(t, 86000 / mdrDur, costiGestioneLegale, usciteGestioneLegale, "it22");
      } else {
        addExpense(t, 39000 / 12, costiGestioneLegale, usciteGestioneLegale, "it22");
      }
    }
  }

  // Spese annuali anticipate (Google CASA, polizza RC)
  if (cfg.googleCasaAttivo) {
    addAnnualPrepaid(cfg.meseLancio, CASA_COSTO, costiTecnologiaFissi, usciteTecnologiaAi, "rc");
  }
  if (cfg.polizzaRcAttiva && cfg.polizzaRcAnno > EPS) {
    addAnnualPrepaid(cfg.meseRaccolta, cfg.polizzaRcAnno, costiGestioneLegale, usciteGestioneLegale, "fuori");
  }

  // =========================================================================
  // FASE 3: LIQUIDAZIONE IVA, CONTO ECONOMICO, IMPOSTE IRES/IRAP, CASSA
  // =========================================================================

  // Raggruppa mesi per anno solare per verificare la soglia 500k € IVA trimestrale
  const fatturatoPerAnnoSolare = new Map<number, number>();
  for (let t = 1; t <= T; t++) {
    const yr = dateOfMonth(cfg.meseInizioPiano, t).year;
    fatturatoPerAnnoSolare.set(yr, (fatturatoPerAnnoSolare.get(yr) ?? 0) + (fatturatoNettoArr[t] - noteCreditoNettoArr[t]));
  }
  const regimeIvaAnno = (yr: number): "mensile" | "trimestrale" => {
    if (cfg.liquidazioneIva === "mensile") return "mensile";
    const precFatt = fatturatoPerAnnoSolare.get(yr - 1) ?? 0;
    return precFatt <= 500_000 ? "trimestrale" : "mensile";
  };

  // Liquidazione IVA
  const versamentiIva = zeros(T + 2);
  const interessiIva = zeros(T + 2);
  let riportoCreditoIva = 0;
  let saldoPeriodoIva = 0;
  const qOffset: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 3 };
  for (let t = 1; t <= T; t++) {
    const cal = dateOfMonth(cfg.meseInizioPiano, t);
    saldoPeriodoIva += ivaVenditeArr[t] - ivaAcquistiArr[t];
    const reg = regimeIvaAnno(cal.year);
    const finePeriodo = reg === "mensile" || cal.month % 3 === 0;
    if (!finePeriodo) continue;
    const daVersare = saldoPeriodoIva - riportoCreditoIva;
    saldoPeriodoIva = 0;
    if (daVersare > 0) {
      riportoCreditoIva = 0;
      let mPag: number;
      let inter = 0;
      if (reg === "mensile") {
        mPag = t + 1;
      } else {
        const q = Math.floor((cal.month - 1) / 3) + 1;
        mPag = t + qOffset[q];
        inter = daVersare * 0.01;
      }
      if (mPag <= T) {
        versamentiIva[mPag] += daVersare + inter;
        interessiIva[mPag] += inter;
      }
    } else {
      riportoCreditoIva = -daVersare;
    }
  }

  // Conto Economico mensile (prima delle imposte)
  const ricaviTotaliArr = zeros(T + 2);
  const margineLordoArr = zeros(T + 2);
  const ebitdaArr = zeros(T + 2);
  const ebtArr = zeros(T + 2);
  const imposteArr = zeros(T + 2);
  const risultatoNettoArr = zeros(T + 2);

  for (let t = 1; t <= T; t++) {
    ricaviTotaliArr[t] = ricaviCanoniArr[t] + ricaviAccessoriArr[t];
    margineLordoArr[t] = ricaviTotaliArr[t] - costiCogs[t];
    ebitdaArr[t] =
      margineLordoArr[t] -
      costiFounder[t] -
      costiCollaboratori[t] -
      costiFornitoriMarketing[t] -
      costiTecnologiaFissi[t] -
      costiGestioneLegale[t] -
      perditeCreditiArr[t];
    ebtArr[t] = ebitdaArr[t] - interessiIva[t];
  }

  // Imposte IRES 24% (con riporto perdite art. 84 TUIR) + IRAP 3,9% per anno solare
  const versamentiImposte = zeros(T + 2);
  if (cfg.calcolaImposteReddito) {
    const anniSolari = Array.from(new Set(Array.from({ length: T }, (_, i) => dateOfMonth(cfg.meseInizioPiano, i + 1).year))).sort((a, b) => a - b);
    let perditeIllimitate = 0;
    let perditeLimitate = 0;
    const impostaPerAnno = new Map<number, number>();

    anniSolari.forEach((yr, idx) => {
      const mesiAnno: number[] = [];
      for (let t = 1; t <= T; t++) {
        if (dateOfMonth(cfg.meseInizioPiano, t).year === yr) mesiAnno.push(t);
      }
      const ebtY = mesiAnno.reduce((s, m) => s + ebtArr[m], 0);
      const founderAmmY =
        cfg.founderRegime === "amministratore"
          ? mesiAnno.reduce((s, m) => s + costiFounder[m], 0)
          : 0;
      const baseIrapY = mesiAnno.reduce((s, m) => s + ebitdaArr[m], 0) + founderAmmY;

      let imponibile = 0;
      if (ebtY < 0) {
        if (idx < 3) perditeIllimitate += -ebtY;
        else perditeLimitate += -ebtY;
      } else {
        const u1 = Math.min(perditeIllimitate, ebtY);
        perditeIllimitate -= u1;
        const r1 = ebtY - u1;
        const u2 = Math.min(perditeLimitate, 0.8 * r1);
        perditeLimitate -= u2;
        imponibile = r1 - u2;
      }
      const iresY = imponibile * IRES;
      const irapY = Math.max(0, baseIrapY) * IRAP;
      const totImp = iresY + irapY;
      impostaPerAnno.set(yr, totImp);

      // Ripartizione di competenza sui mesi dell'anno
      const quotaMese = totImp / Math.max(1, mesiAnno.length);
      for (const m of mesiAnno) imposteArr[m] = quotaMese;
    });

    // Versamenti imposte (acconti giugno 40%, novembre 60% dell'anno precedente + saldo giugno anno successivo)
    const dovutiPerMese = new Map<number, number>();
    const findMonthIndex = (yr: number, mo: number): number | null => {
      for (let t = 1; t <= T; t++) {
        const d = dateOfMonth(cfg.meseInizioPiano, t);
        if (d.year === yr && d.month === mo) return t;
      }
      return null;
    };

    anniSolari.forEach((yr, idx) => {
      const impY = impostaPerAnno.get(yr) ?? 0;
      const impPrec = idx > 0 ? (impostaPerAnno.get(anniSolari[idx - 1]) ?? 0) : 0;
      if (idx > 0 && impPrec > EPS) {
        const m6 = findMonthIndex(yr, 6);
        const m11 = findMonthIndex(yr, 11);
        if (m6 !== null) dovutiPerMese.set(m6, (dovutiPerMese.get(m6) ?? 0) + 0.4 * impPrec);
        if (m11 !== null) dovutiPerMese.set(m11, (dovutiPerMese.get(m11) ?? 0) + 0.6 * impPrec);
      }
      const mSaldo = findMonthIndex(yr + 1, 6);
      if (mSaldo !== null) {
        dovutiPerMese.set(mSaldo, (dovutiPerMese.get(mSaldo) ?? 0) + (impY - impPrec));
      }
    });

    let creditoImp = 0;
    for (const m of Array.from(dovutiPerMese.keys()).sort((a, b) => a - b)) {
      let x = (dovutiPerMese.get(m) ?? 0) - creditoImp;
      creditoImp = 0;
      if (x < 0) {
        creditoImp = -x;
        x = 0;
      }
      versamentiImposte[m] += x;
    }
  }

  for (let t = 1; t <= T; t++) {
    risultatoNettoArr[t] = ebtArr[t] - imposteArr[t];
  }

  // =========================================================================
  // FASE 4: FLUSSO DI CASSA, FABBISOGNO, RISERVA E CAPITALE DISPONIBILE
  // =========================================================================
  const usciteLordeArr = zeros(T + 2);
  const incassiNettiArr = zeros(T + 2);
  const flussoOperativoArr = zeros(T + 2);
  const cassaSenzaCapArr = zeros(T + 2);

  let cassaCum = cfg.cassaIniziale;
  for (let t = 1; t <= T; t++) {
    incassiNettiArr[t] = incassiLordiArr[t] - rimborsiCassaArr[t];
    usciteLordeArr[t] =
      usciteFounder[t] +
      usciteCollaboratori[t] +
      usciteFornitoriMarketing[t] +
      usciteTecnologiaAi[t] +
      usciteGestioneLegale[t] +
      versamentiIva[t] +
      versamentiImposte[t];
    flussoOperativoArr[t] = incassiNettiArr[t] - usciteLordeArr[t];
    cassaCum += flussoOperativoArr[t];
    cassaSenzaCapArr[t] = cassaCum;
  }

  // Minimo di cassa senza capitale entro 1..T
  let meseMinimo = 1;
  let minimoCassa = cassaSenzaCapArr[1];
  for (let t = 2; t <= T; t++) {
    if (cassaSenzaCapArr[t] < minimoCassa) {
      minimoCassa = cassaSenzaCapArr[t];
      meseMinimo = t;
    }
  }
  const deficitMassimo = Math.max(0, -minimoCassa);

  // Calcolo riserva esplicita
  let riservaSicurezza = 0;
  let usciteMedieRiserva: number | null = null;
  const spec: RiservaCriterio = cfg.riserva;
  if (spec.criterio === "importo") {
    riservaSicurezza = Math.max(0, spec.eur);
  } else if (spec.criterio === "margine_pct") {
    riservaSicurezza = deficitMassimo * Math.max(0, spec.pct);
  } else {
    const startW = Math.max(1, meseMinimo - 11);
    usciteMedieRiserva = sumRange(usciteLordeArr, startW, meseMinimo) / (meseMinimo - startW + 1);
    riservaSicurezza = Math.max(0, spec.mesi) * usciteMedieRiserva;
  }

  const capitaleNecessario = Math.max(0, riservaSicurezza - minimoCassa);

  // Calcolo pareggi (entro 1..T)
  const calcPareggio = (serie: number[], da: number, consec = 1): [number | null, number | null] => {
    let primo: number | null = null;
    for (let t = da; t <= T - consec + 1; t++) {
      let ok = true;
      for (let u = t; u < t + consec; u++) {
        if (serie[u] < -EPS) {
          ok = false;
          break;
        }
      }
      if (ok) {
        primo = t;
        break;
      }
    }
    let stabile: number | null = null;
    for (let t = T; t >= da; t--) {
      if (serie[t] >= -EPS) stabile = t;
      else break;
    }
    return [primo, stabile];
  };

  const [pareggioEbitdaMese, pareggioEbitdaStabileMese] = calcPareggio(ebitdaArr, cfg.meseLancio, 1);
  const [pareggioCassaOpMese, pareggioCassaOpStabileMese] = calcPareggio(flussoOperativoArr, cfg.meseLancio, 1);

  const bruciaAFine = flussoOperativoArr[T] < -EPS;
  const coprePareggioCassa = pareggioCassaOpStabileMese !== null && !bruciaAFine;
  const coprePareggioEbitda = pareggioEbitdaStabileMese !== null;

  let etichettaFabbisogno: string;
  if (coprePareggioCassa && coprePareggioEbitda) {
    etichettaFabbisogno = `Capitale fino al pareggio entro ${T} mesi`;
  } else if (coprePareggioCassa) {
    etichettaFabbisogno = `Fabbisogno fino al pareggio di cassa entro ${T} mesi`;
  } else {
    etichettaFabbisogno = `Fabbisogno per ${T} mesi (pareggio non raggiunto nell'orizzonte)`;
  }

  // Applicazione capitale effettivamente selezionato (Fabbisogno vs Capitale disponibile)
  const capitaleEntratoMese = zeros(T + 2);
  const cassaConCapArr = zeros(T + 2);
  let capitaleDisponibileTotale = 0;
  let capitaleApplicato = 0;
  let meseEsaurimento: number | null = null;
  let primoMeseSottoRiserva: number | null = null;
  let mesiFinanziati = T;
  let capitaleAggiuntivo = 0;
  let statoCopertura: SimSuccessResult["statoCopertura"] = "modalita_fabbisogno";

  if (cfg.modalitaCapitale === "fabbisogno") {
    capitaleApplicato = capitaleNecessario;
    capitaleEntratoMese[cfg.meseRaccolta] = capitaleNecessario;
    let cumCap = 0;
    for (let t = 1; t <= T; t++) {
      cumCap += capitaleEntratoMese[t];
      cassaConCapArr[t] = cassaSenzaCapArr[t] + cumCap;
      if (meseEsaurimento === null && cassaConCapArr[t] < -1e-6) {
        meseEsaurimento = t;
      }
    }
    if (meseEsaurimento !== null) {
      mesiFinanziati = Math.max(0, meseEsaurimento - 1);
      avvisi.push(
        `Attenzione: c'è un disavanzo di cassa al mese ${meseEsaurimento}, prima del mese di raccolta (mese ${cfg.meseRaccolta}).`,
      );
    }
  } else {
    for (const tr of cfg.trancheCapitale) {
      const m = Math.trunc(tr.mese);
      const imp = Math.max(0, tr.importo);
      capitaleDisponibileTotale += imp;
      if (m >= 1 && m <= T) {
        capitaleEntratoMese[m] += imp;
        capitaleApplicato += imp;
      }
    }
    let cumCap = 0;
    let maxGapRiserva = 0;
    for (let t = 1; t <= T; t++) {
      cumCap += capitaleEntratoMese[t];
      cassaConCapArr[t] = cassaSenzaCapArr[t] + cumCap;
      if (meseEsaurimento === null && cassaConCapArr[t] < -1e-6) meseEsaurimento = t;
      if (primoMeseSottoRiserva === null && cassaConCapArr[t] < riservaSicurezza - 1e-6) {
        primoMeseSottoRiserva = t;
      }
      if (riservaSicurezza - cassaConCapArr[t] > maxGapRiserva) {
        maxGapRiserva = riservaSicurezza - cassaConCapArr[t];
      }
    }
    mesiFinanziati = meseEsaurimento === null ? T : Math.max(0, meseEsaurimento - 1);
    capitaleAggiuntivo = Math.max(0, maxGapRiserva);
    if (meseEsaurimento !== null) {
      statoCopertura = "esaurito_prima_orizzonte";
    } else if (primoMeseSottoRiserva !== null) {
      statoCopertura = "coperto_sotto_riserva";
    } else {
      statoCopertura = "coperto_con_riserva";
    }
  }

  // =========================================================================
  // FASE 5: COSTRUZIONE SERIE MENSILI, ANNUALI, USO FONDI E RICONCILIAZIONI
  // =========================================================================
  const mensile: SimMonthlyPoint[] = [];
  for (let t = 1; t <= T; t++) {
    const cal = dateOfMonth(cfg.meseInizioPiano, t);
    const costiOpTot =
      costiCogs[t] +
      costiFounder[t] +
      costiCollaboratori[t] +
      costiFornitoriMarketing[t] +
      costiTecnologiaFissi[t] +
      costiGestioneLegale[t] +
      perditeCreditiArr[t];

    mensile.push({
      mese: t,
      data: cal.ym,
      finanziato: meseEsaurimento === null ? true : t < meseEsaurimento,
      studiServiti: cleanZero(studiServitiArr[t]),
      clientiCommerciali: cleanZero(clientiCommercialiArr[t]),
      pilotiAttivi: cleanZero(pilotiAttiviArr[t]),
      inAttesaAttivazione: cleanZero(inAttesaArr[t]),
      nuoviFirmatiTotali: cleanZero(nuoviFirmatiTotArr[t]),
      nuoviFirmatiNonReferral: cleanZero(nuoviFirmatiNonRefArr[t]),
      nuoviFirmatiReferral: cleanZero(nuoviFirmatiRefArr[t]),
      nuoveAttivazioniCommerciali: cleanZero(nuoveAttCommArr[t]),
      pilotiConvertiti: cleanZero(pilotiConvertitiArr[t]),
      cessazioniMese: cleanZero(cessazioniArr[t]),
      poltroneAttive: cleanZero(studiServitiArr[t] * poltroneMedie),
      mrr: cleanZero(mrrArr[t]),
      arr: cleanZero(mrrArr[t] * 12),
      ricaviCanoni: cleanZero(ricaviCanoniArr[t]),
      ricaviAccessori: cleanZero(ricaviAccessoriArr[t]),
      ricaviTotali: cleanZero(ricaviTotaliArr[t]),
      fatturatoNetto: cleanZero(fatturatoNettoArr[t]),
      noteCreditoNetto: cleanZero(noteCreditoNettoArr[t]),
      ivaVendite: cleanZero(ivaVenditeArr[t]),
      ivaAcquisti: cleanZero(ivaAcquistiArr[t]),
      incassiLordi: cleanZero(incassiLordiArr[t]),
      rimborsiCassa: cleanZero(rimborsiCassaArr[t]),
      incassiNetti: cleanZero(incassiNettiArr[t]),
      riscontiPassivi: cleanZero(riscontiPassiviArr[t]),
      referralPremiMaturatiEur: cleanZero(refMaturatiEurArr[t]),
      referralPremiUsatiEur: cleanZero(refUsatiEurArr[t]),
      referralBancaResiduaEur: cleanZero(refBancaResiduaArr[t]),
      referralEsclusiTettoN: cleanZero(refEsclusiTettoArr[t]),
      costiCogs: cleanZero(costiCogs[t]),
      costiFounder: cleanZero(costiFounder[t]),
      costiCollaboratori: cleanZero(costiCollaboratori[t]),
      costiFornitoriMarketing: cleanZero(costiFornitoriMarketing[t]),
      costiTecnologiaFissi: cleanZero(costiTecnologiaFissi[t]),
      costiGestioneLegale: cleanZero(costiGestioneLegale[t]),
      costiPerditeCrediti: cleanZero(perditeCreditiArr[t]),
      costiOperativiTotali: cleanZero(costiOpTot),
      margineLordo: cleanZero(margineLordoArr[t]),
      ebitda: cleanZero(ebitdaArr[t]),
      oneriFinanziari: cleanZero(interessiIva[t]),
      imposte: cleanZero(imposteArr[t]),
      risultatoNetto: cleanZero(risultatoNettoArr[t]),
      usciteFounder: cleanZero(usciteFounder[t]),
      usciteCollaboratori: cleanZero(usciteCollaboratori[t]),
      usciteFornitoriMarketing: cleanZero(usciteFornitoriMarketing[t]),
      usciteTecnologiaAi: cleanZero(usciteTecnologiaAi[t]),
      usciteGestioneLegale: cleanZero(usciteGestioneLegale[t]),
      versamentiIva: cleanZero(versamentiIva[t]),
      versamentiImposte: cleanZero(versamentiImposte[t]),
      usciteLordeTotali: cleanZero(usciteLordeArr[t]),
      flussoOperativo: cleanZero(flussoOperativoArr[t]),
      capitaleEntratoMese: cleanZero(capitaleEntratoMese[t]),
      flussoNetto: cleanZero(flussoOperativoArr[t] + capitaleEntratoMese[t]),
      cassaSenzaCapitale: cleanZero(cassaSenzaCapArr[t]),
      cassaConCapitale: cleanZero(cassaConCapArr[t]),
      gpuPagate: gpuPagateArr[t],
      providerAttivo: providerDelMese(t),
      canali: canaliStats[t],
    });
  }

  // Righe annuali (blocchi da 12 mesi del piano: Anno 1 = m1..m12, Anno 2 = m13..m24, ecc., anche parziali come 18m -> A1 12m + A2 6m)
  const annuale: SimAnnualRow[] = [];
  const numBlocchi = Math.ceil(T / 12);
  for (let b = 0; b < numBlocchi; b++) {
    const slice = mensile.slice(b * 12, Math.min(T, (b + 1) * 12));
    const sum = (fn: (p: SimMonthlyPoint) => number) => slice.reduce((a, p) => a + fn(p), 0);
    const last = slice[slice.length - 1];
    const ric = sum((p) => p.ricaviTotali);
    const cogs = sum((p) => p.costiCogs);
    const ml = ric - cogs;
    const mStart = slice[0].mese;
    const mEnd = last.mese;
    annuale.push({
      annoIndex: b + 1,
      etichetta: slice.length === 12 ? `Anno ${b + 1} (m${mStart}–m${mEnd})` : `Anno ${b + 1} parz. (m${mStart}–m${mEnd})`,
      mesiInclusi: slice.length,
      ricaviCanoni: sum((p) => p.ricaviCanoni),
      ricaviAccessori: sum((p) => p.ricaviAccessori),
      ricaviTotali: ric,
      fatturatoNetto: sum((p) => p.fatturatoNetto - p.noteCreditoNetto),
      incassiNetti: sum((p) => p.incassiNetti),
      cogs,
      margineLordo: ml,
      margineLordoPct: ric > 1e-6 ? ml / ric : null,
      costiFounder: sum((p) => p.costiFounder),
      costiCollaboratori: sum((p) => p.costiCollaboratori),
      costiFornitoriMarketing: sum((p) => p.costiFornitoriMarketing),
      costiGestioneLegale: sum((p) => p.costiGestioneLegale + p.costiTecnologiaFissi),
      ebitda: sum((p) => p.ebitda),
      imposte: sum((p) => p.imposte),
      risultatoNetto: sum((p) => p.risultatoNetto),
      flussoOperativo: sum((p) => p.flussoOperativo),
      clientiCommercialiFine: last.clientiCommerciali,
      studiServitiFine: last.studiServiti,
      mrrFine: last.mrr,
      arrFine: last.arr,
      cassaFine: last.cassaConCapitale,
      riscontiPassiviFine: last.riscontiPassivi,
    });
  }

  // Uso dei fondi (uscite di cassa lorde per categoria entro 1..T)
  const usoFondi: Record<CategoriaSpesa, number> = {
    founder: cleanZero(sumRange(usciteFounder, 1, T)),
    collaboratori: cleanZero(sumRange(usciteCollaboratori, 1, T)),
    fornitori_marketing: cleanZero(sumRange(usciteFornitoriMarketing, 1, T)),
    tecnologia_ai: cleanZero(sumRange(usciteTecnologiaAi, 1, T)),
    gestione_legale: cleanZero(sumRange(usciteGestioneLegale, 1, T)),
    imposte_iva: cleanZero(sumRange(versamentiIva, 1, T) + sumRange(versamentiImposte, 1, T)),
  };
  const usoFondiTotaleUscite = Object.values(usoFondi).reduce((a, b) => a + b, 0);

  // Metriche al mese di valutazione (ultimo mese finanziato in modalità capitale disponibile se esaurito prima)
  const meseValutazione =
    cfg.modalitaCapitale === "capitale_disponibile" ? Math.min(T, mesiFinanziati) : T;
  const ptVal = meseValutazione >= 1 ? mensile[meseValutazione - 1] : null;
  const ptEnd = mensile[T - 1];

  const totRicavi = mensile.reduce((a, p) => a + p.ricaviTotali, 0);
  const totIncassiNetti = mensile.reduce((a, p) => a + p.incassiNetti, 0);
  const totUsciteLorde = mensile.reduce((a, p) => a + p.usciteLordeTotali, 0);
  const totCogs = mensile.reduce((a, p) => a + p.costiCogs, 0);
  const totMl = totRicavi - totCogs;
  const totEbitda = mensile.reduce((a, p) => a + p.ebitda, 0);
  const totNetto = mensile.reduce((a, p) => a + p.risultatoNetto, 0);
  const totRefUsati = mensile.reduce((a, p) => a + p.referralPremiUsatiEur, 0);
  const totRefEsclusi = mensile.reduce((a, p) => a + p.referralEsclusiTettoN, 0);
  const totEmailUnici = mensile.reduce((a, p) => a + p.canali.emailContattiUnici, 0);
  const totEmailMsg = mensile.reduce((a, p) => a + p.canali.emailMessaggiInviati, 0);

  // =========================================================================
  // FASE 6: RICONCILIAZIONI INTERNE AUTOMATICHE
  // =========================================================================
  const errAcq = mensile.reduce(
    (m, p) => Math.max(m, Math.abs(p.nuoviFirmatiNonReferral + p.nuoviFirmatiReferral - p.nuoviFirmatiTotali)),
    0,
  );
  const totFattNettoMenoNc = mensile.reduce((a, p) => a + p.fatturatoNetto - p.noteCreditoNetto, 0);
  const errRisconti = Math.abs(totFattNettoMenoNc - totRicavi - ptEnd.riscontiPassivi);
  const errCassaBase = Math.abs(cfg.cassaIniziale + totIncassiNetti - totUsciteLorde - ptEnd.cassaSenzaCapitale);
  const errCassaCap = Math.abs(ptEnd.cassaSenzaCapitale + capitaleApplicato - ptEnd.cassaConCapitale);
  const errUsoFondi = Math.abs(usoFondiTotaleUscite - totUsciteLorde);
  const errFabb =
    minimoCassa < 0
      ? Math.abs(deficitMassimo + riservaSicurezza - capitaleNecessario)
      : Math.abs(Math.max(0, riservaSicurezza - minimoCassa) - capitaleNecessario);
  const errMinGraph =
    cfg.modalitaCapitale === "fabbisogno" && meseMinimo >= cfg.meseRaccolta && capitaleNecessario > EPS
      ? Math.abs(cassaConCapArr[meseMinimo] - riservaSicurezza)
      : 0;

  const riconciliazioni: ReconciliationCheck[] = [
    {
      id: "R1",
      nome: "Nessun doppio conteggio acquisizioni",
      ok: errAcq < 1e-6,
      dettaglio: `Scarto massimo: ${errAcq.toExponential(1)}`,
    },
    {
      id: "R2",
      nome: "Riconciliazione fatturato, ricavi maturati e risconti passivi",
      ok: errRisconti < 1e-4,
      dettaglio: `Scarto: ${errRisconti.toFixed(4)} €`,
    },
    {
      id: "R3",
      nome: "Riconciliazione cassa senza raccolta (incassi − uscite)",
      ok: errCassaBase < 1e-4,
      dettaglio: `Scarto: ${errCassaBase.toFixed(4)} €`,
    },
    {
      id: "R4",
      nome: "Riconciliazione capitale applicato e saldo di cassa finale",
      ok: errCassaCap < 1e-4,
      dettaglio: `Scarto: ${errCassaCap.toFixed(4)} €`,
    },
    {
      id: "R5",
      nome: "Riconciliazione uso dei fondi per categoria",
      ok: errUsoFondi < 1e-4,
      dettaglio: `Scarto: ${errUsoFondi.toFixed(4)} €`,
    },
    {
      id: "R6",
      nome: "Riconciliazione fabbisogno = deficit + riserva",
      ok: errFabb < 1e-4,
      dettaglio: `Scarto: ${errFabb.toFixed(4)} €`,
    },
    {
      id: "R7",
      nome: "Coerenza grafico di cassa al punto di minimo",
      ok: errMinGraph < 1e-4,
      dettaglio: `Scarto: ${errMinGraph.toFixed(4)} €`,
    },
  ];

  return {
    status: "ok",
    elapsedMs: performance.now() - t0,
    orizzonteMesi: T,
    dataInizio: dateOfMonth(cfg.meseInizioPiano, 1).ym,
    dataFine: dateOfMonth(cfg.meseInizioPiano, T).ym,
    meseLancio: cfg.meseLancio,
    modalitaCapitale: cfg.modalitaCapitale,
    deficitMassimo: cleanZero(deficitMassimo),
    meseMinimoCassa: meseMinimo,
    minimoCassaSenzaCapitale: cleanZero(minimoCassa),
    riservaSicurezza: cleanZero(riservaSicurezza),
    usciteMedieMensiliRiserva: usciteMedieRiserva !== null ? cleanZero(usciteMedieRiserva) : null,
    capitaleNecessario: cleanZero(capitaleNecessario),
    etichettaFabbisogno,
    capitaleDisponibileTotale: cleanZero(capitaleDisponibileTotale),
    capitaleApplicatoNelGrafico: cleanZero(capitaleApplicato),
    mesiFinanziati,
    meseEsaurimento,
    primoMeseSottoRiserva,
    capitaleAggiuntivoNecessario: cleanZero(capitaleAggiuntivo),
    statoCopertura,
    meseValutazione,
    studiServitiFine: ptVal ? ptVal.studiServiti : 0,
    clientiCommercialiFine: ptVal ? ptVal.clientiCommerciali : 0,
    pilotiAttiviFine: ptVal ? ptVal.pilotiAttivi : 0,
    poltroneAttiveFine: ptVal ? ptVal.poltroneAttive : 0,
    mrrFine: ptVal ? ptVal.mrr : 0,
    arrFine: ptVal ? ptVal.arr : 0,
    cassaFinale: ptEnd.cassaConCapitale,
    cassaSenzaCapitaleFinale: ptEnd.cassaSenzaCapitale,
    riscontiPassiviFine: ptEnd.riscontiPassivi,
    totaleRicavi: cleanZero(totRicavi),
    totaleIncassiNetti: cleanZero(totIncassiNetti),
    totaleUsciteLorde: cleanZero(totUsciteLorde),
    totaleCogs: cleanZero(totCogs),
    totaleMargineLordo: cleanZero(totMl),
    margineLordoPct: totRicavi > 1e-6 ? totMl / totRicavi : null,
    totaleEbitda: cleanZero(totEbitda),
    totaleRisultatoNetto: cleanZero(totNetto),
    totalePremiReferralUsati: cleanZero(totRefUsati),
    totalePremiReferralEsclusiTetto: cleanZero(totRefEsclusi),
    totaleContattiUniciEmail: cleanZero(totEmailUnici),
    totaleMessaggiEmail: cleanZero(totEmailMsg),
    usoFondi,
    usoFondiTotaleUscite: cleanZero(usoFondiTotaleUscite),
    pareggioEbitdaMese,
    pareggioEbitdaStabileMese,
    pareggioCassaOperativaMese: pareggioCassaOpMese,
    pareggioCassaOperativaStabileMese: pareggioCassaOpStabileMese,
    mensile,
    annuale,
    avvisi,
    riconciliazioni,
  };
}

/**
 * Analisi di sensibilità eseguita ESCLUSIVAMENTE su richiesta dell'utente.
 */
export function runSensitivityOnDemand(cfg: SimConfig, baseRes: SimSuccessResult): SimSensitivityItem[] {
  const cases: Array<{ id: string; gruppo: string; nome: string; mutate: (c: SimConfig) => SimConfig }> = [
    {
      id: "lancio_p2",
      gruppo: "Calendario",
      nome: "Lancio ritardato di +2 mesi",
      mutate: (c) => ({ ...c, meseLancio: Math.min(c.orizzonteMesi, c.meseLancio + 2) }),
    },
    {
      id: "lancio_p4",
      gruppo: "Calendario",
      nome: "Lancio ritardato di +4 mesi",
      mutate: (c) => ({ ...c, meseLancio: Math.min(c.orizzonteMesi, c.meseLancio + 4) }),
    },
    {
      id: "vendite_m50",
      gruppo: "Acquisizione",
      nome: "Vendite dimezzate (−50%)",
      mutate: (c) => ({
        ...c,
        direttaNuoviAlLancio: c.direttaNuoviAlLancio * 0.5,
        direttaPercorsoManuale: Object.fromEntries(
          Object.entries(c.direttaPercorsoManuale).map(([k, v]) => [k, v * 0.5]),
        ),
        canaleEmail: { ...c.canaleEmail, tassoChiusura: c.canaleEmail.tassoChiusura * 0.5 },
        canaleVisite: { ...c.canaleVisite, tassoChiusura: c.canaleVisite.tassoChiusura * 0.5 },
        canalePagamento: { ...c.canalePagamento, tassoChiusura: c.canalePagamento.tassoChiusura * 0.5 },
      }),
    },
    {
      id: "vendite_p50",
      gruppo: "Acquisizione",
      nome: "Vendite accelerate (+50%)",
      mutate: (c) => ({
        ...c,
        direttaNuoviAlLancio: c.direttaNuoviAlLancio * 1.5,
        direttaPercorsoManuale: Object.fromEntries(
          Object.entries(c.direttaPercorsoManuale).map(([k, v]) => [k, v * 1.5]),
        ),
        canaleEmail: { ...c.canaleEmail, tassoChiusura: Math.min(1, c.canaleEmail.tassoChiusura * 1.5) },
        canaleVisite: { ...c.canaleVisite, tassoChiusura: Math.min(1, c.canaleVisite.tassoChiusura * 1.5) },
        canalePagamento: { ...c.canalePagamento, tassoChiusura: Math.min(1, c.canalePagamento.tassoChiusura * 1.5) },
      }),
    },
    {
      id: "prezzo_70",
      gruppo: "Prezzo",
      nome: "Prezzo ridotto a 70 €/poltrona/mese",
      mutate: (c) => ({ ...c, prezzoPoltronaMese: 70 }),
    },
    {
      id: "prezzo_110",
      gruppo: "Prezzo",
      nome: "Prezzo aumentato a 110 €/poltrona/mese",
      mutate: (c) => ({ ...c, prezzoPoltronaMese: 110 }),
    },
    {
      id: "pagamento_mensile",
      gruppo: "Incassi",
      nome: "100% pagamento mensile (invece di annuale anticipato)",
      mutate: (c) => ({ ...c, quotaAnnuale: 0 }),
    },
    {
      id: "rinnovo_75",
      gruppo: "Rinnovi",
      nome: "Rinnovo annuale 75% (cessazioni 4%)",
      mutate: (c) => ({ ...c, tassoRinnovoAnnuale: 0.75, cessazioneAnnuaAnticipata: 0.04 }),
    },
    {
      id: "founder_0",
      gruppo: "Spese",
      nome: "Compensi founder azzerati (0 €/mese)",
      mutate: (c) => ({ ...c, founderCostoMensile: 0 }),
    },
    {
      id: "founder_3500",
      gruppo: "Spese",
      nome: "Compensi founder a 3.500 €/mese ciascuno",
      mutate: (c) => ({ ...c, founderCostoMensile: 3500 }),
    },
    {
      id: "cloud_aws",
      gruppo: "Tecnologia",
      nome: "Cloud AWS Milano + AI Bedrock (A3)",
      mutate: (c) => ({ ...c, providerCloud: "AWS_MILANO", stackAi: "A3" }),
    },
    {
      id: "ai_vol_15",
      gruppo: "Tecnologia",
      nome: "Consumi AI +50%",
      mutate: (c) => ({ ...c, moltVolumiAi: c.moltVolumiAi * 1.5 }),
    },
    {
      id: "ref_off",
      gruppo: "Referral",
      nome: "Programma referral disattivato",
      mutate: (c) => ({ ...c, referralAttivo: false }),
    },
    {
      id: "spese_extra_20k",
      gruppo: "Spese",
      nome: "Spesa imprevista +2.000 €/mese dal mese 1",
      mutate: (c) => ({
        ...c,
        fornitori: [
          ...c.fornitori,
          {
            id: "_sens_extra",
            descrizione: "Imprevisti sensibilità",
            importo: 2000,
            tipo: "ricorrente",
            meseInizio: 1,
            meseFine: null,
            categoria: "gestione_aziendale",
            regimeIva: "it22",
          },
        ],
      }),
    },
  ];

  return cases
    .map((cs): SimSensitivityItem => {
      const cloned = structuredClone(cfg);
      const res = runSim(cs.mutate(cloned));
      if (res.status !== "ok") {
        return {
          id: cs.id,
          gruppo: cs.gruppo,
          nome: cs.nome,
          capitaleNecessario: baseRes.capitaleNecessario,
          deltaCapitale: 0,
          clientiFine: baseRes.clientiCommercialiFine,
          mrrFine: baseRes.mrrFine,
          cassaFine: baseRes.cassaFinale,
          pareggioEbitda: baseRes.pareggioEbitdaMese,
          pareggioCassa: baseRes.pareggioCassaOperativaMese,
          errore: res.status === "error" ? res.messaggio : "Dati mancanti",
        };
      }
      return {
        id: cs.id,
        gruppo: cs.gruppo,
        nome: cs.nome,
        capitaleNecessario: res.capitaleNecessario,
        deltaCapitale: res.capitaleNecessario - baseRes.capitaleNecessario,
        clientiFine: res.clientiCommercialiFine,
        mrrFine: res.mrrFine,
        cassaFine: res.cassaFinale,
        pareggioEbitda: res.pareggioEbitdaMese,
        pareggioCassa: res.pareggioCassaOperativaMese,
      };
    })
    .sort((a, b) => Math.abs(b.deltaCapitale) - Math.abs(a.deltaCapitale));
}
