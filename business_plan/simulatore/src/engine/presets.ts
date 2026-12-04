import type { SimConfig } from "./types";

export function createBaseConfig(orizzonteMesi = 24): SimConfig {
  return {
    id: "preset_base",
    nome: "Piano Base (ipotesi)",
    presetOrigine: "base",

    // 1. Calendario e raccolta
    meseInizioPiano: "2027-01",
    orizzonteMesi,
    meseLancio: 4,
    meseRaccolta: 1,
    cassaIniziale: 0,
    modalitaCapitale: "fabbisogno",
    trancheCapitale: [{ id: "t1", mese: 1, importo: 250_000, etichetta: "Round iniziale" }],
    riserva: { criterio: "mesi_uscite", mesi: 6 },

    // 2. Prezzo e clienti
    prezzoPoltronaMese: 89,
    mixPoltrone: { p1: 0.26, p2: 0.59, p3: 0.15 },
    quotaAnnuale: 1.0,
    maggiorazioneMensilePct: 0.0,
    giorniIncasso: 30,
    settimaneAttivazione: 2,
    limiteAttivazioniMese: null,

    // Piloti
    pilotiNumero: 5,
    pilotiMeseInizio: 2,
    pilotiDurataMesi: 2,
    pilotiQuotaPrezzo: 0.0,
    pilotiConversione: 0.8,

    // Rinnovi, cessazioni, prova, insoluti
    tassoRinnovoAnnuale: 0.85,
    cessazioneAnnuaAnticipata: 0.02,
    abbandonoMensile: 0.02,
    giorniProva: 30,
    quotaRecessoProva: 0.05,
    regolaRimborsoCessazione: "nessuno",
    quotaInsoluti: 0.01,
    mesiPerditaCrediti: 6,

    // Referral (base commerciale: 1/3 per 12 mesi, max gratuità)
    referralAttivo: true,
    referralScontoPct: 1 / 3,
    referralDurataMesi: 12,
    referralTettoPremiAnno: 3,
    referralMaturazione: "fine_prova",
    referralPermanenzaMesi: 3,
    referralApplicazione: "credito_rinnovo",
    referralDecadenza: "perso",
    referralScontoPresentatoPct: 0,
    referralScontoPresentatoMesi: 0,

    // 3. Acquisizione (due modalità esclusive)
    modalitaAcquisizione: "diretta",
    direttaNuoviAlLancio: 4,
    direttaCrescitaMensilePct: 0.12,
    direttaTettoMensile: null,
    direttaPercorsoManuale: {},
    direttaQuotaReferral: 0.1,
    direttaCostoVariabileStudio: 0,

    canaleEmail: {
      attivo: true,
      meseInizio: 3,
      bacinoContatti: 5000,
      contattiUniciMese: 400,
      messaggiPerContatto: 3,
      tassoRispostaDemo: 0.03,
      tassoChiusura: 0.25,
      ritardoDemoMesi: 0,
      ritardoChiusuraMesi: 1,
      costoStrumentiMese: 0,
    },
    canaleVisite: {
      attivo: true,
      meseInizio: 4,
      visiteMese: 20,
      tassoDemo: 0.35,
      tassoChiusura: 0.3,
      ritardoDemoMesi: 0,
      ritardoChiusuraMesi: 1,
      costoMensile: 0,
    },
    canalePagamento: {
      attivo: false,
      meseInizio: 6,
      contattiMese: 40,
      costoPerContatto: 25,
      budgetFissoMese: 0,
      tassoDemo: 0.3,
      tassoChiusura: 0.25,
      ritardoDemoMesi: 0,
      ritardoChiusuraMesi: 1,
    },
    canaleReferral: {
      attivo: true,
      segnalazioniPerStudioAnno: 0.3,
      tassoDemo: 0.7,
      tassoChiusura: 0.45,
      ritardoDemoMesi: 0,
      ritardoChiusuraMesi: 1,
    },

    // 4. Founder, collaboratori e fornitori
    founderNumero: 3,
    founderCostoMensile: 2000,
    founderMeseInizio: 1,
    founderMeseFine: null,
    founderRegime: "amministratore",
    collaboratori: [],
    fornitori: [],

    // 5. Tecnologia e consumi
    providerCloud: "OVH_HDS",
    supportoOvhHdsAttivo: true,
    infraPreLancioModo: "staging_provider",
    infraPreLancioEur: 150,
    cambioProviderAttivo: false,
    cambioProviderMese: 18,
    cambioProviderDestinazione: "AWS_MILANO",

    stackAi: "B1",
    prezzoGpuPersonalizzato: null,
    moltVolumiAi: 1.0,
    moltPrezziAi: 1.0,
    cambioUsdEur: 1.11,
    aiTestSviluppoMese: 70,
    aiTestEsercizioMese: 30,

    wsTsDirettoAttivo: false,
    wsTsDirettoDalMese: 18,
    whatsappModo: "diretto",
    whatsappPrezzoAddon: null,
    feaModo: "consumo",
    feaPrezzoAddon: null,
    feaWholesaleAttivo: false,
    feaWholesaleDalMese: 18,
    conservazioneModo: "non_attivo",
    conservazionePrezzoAddon: null,
    ricaricoRifatturazionePct: 0,
    migrazioneModo: "incluso",
    migrazionePrezzoStudio: null,
    googleCasaAttivo: false,
    metodoIncasso: "SDD",
    stripeBillingAttivo: false,

    // 6. Altre spese aziendali e conformità
    costituzioneSrlUnaTantum: 3375,
    legaleRaccoltaUnaTantum: 5000,
    commercialistaMese: 350,
    bancaMese: 15,
    strumentiAiDevPerFounderMese: 135,
    softwareProduttivitaPerPersonaMese: 6.8,
    paghePerPersonaMese: 35,
    tasseSocietarieAnnualiAttive: true,

    kitGdprContrattiUnaTantum: 5000,
    manutenzioneLegaleFiscaleMese: 200,
    polizzaRcAttiva: false,
    polizzaRcAnno: 3250,
    pentestAttivo: false,
    pentestIniziale: 6500,
    pentestAnnuale: 5500,
    dpoAttivo: false,
    dpoSogliaStudi: 50,
    dpoAnno: 4500,
    iso27001Attiva: false,
    mdrAttivo: false,

    // Impostazioni avanzate
    dilazioneFornitoriMesi: 0,
    scaglionamentoBustePaga: false,
    liquidazioneIva: "trimestrale_se_ammessa",
    calcolaImposteReddito: true,
    recuperaIvaInsoluti: false,
  };
}

export function createPreset(
  kind: "prudente" | "base" | "ambizioso",
  orizzonteMesi = 24,
): SimConfig {
  const cfg = createBaseConfig(orizzonteMesi);
  if (kind === "base") {
    return cfg;
  }
  if (kind === "prudente") {
    return {
      ...cfg,
      id: "preset_prudente",
      nome: "Prudente (lancio m6, crescita lenta)",
      presetOrigine: "prudente",
      meseLancio: 6,
      pilotiMeseInizio: 3,
      pilotiDurataMesi: 3,
      pilotiConversione: 0.6,
      direttaNuoviAlLancio: 2,
      direttaCrescitaMensilePct: 0.08,
      direttaQuotaReferral: 0.05,
      tassoRinnovoAnnuale: 0.75,
      cessazioneAnnuaAnticipata: 0.04,
      moltVolumiAi: 1.3,
      polizzaRcAttiva: true,
      pentestAttivo: true,
    };
  }
  return {
    ...cfg,
    id: "preset_ambizioso",
    nome: "Crescita rapida (ipotesi esplorativa)",
    presetOrigine: "ambizioso",
    meseLancio: 4,
    pilotiNumero: 8,
    pilotiMeseInizio: 2,
    pilotiDurataMesi: 2,
    pilotiConversione: 0.9,
    direttaNuoviAlLancio: 6,
    direttaCrescitaMensilePct: 0.16,
    direttaQuotaReferral: 0.15,
    tassoRinnovoAnnuale: 0.9,
    cessazioneAnnuaAnticipata: 0.01,
    moltVolumiAi: 0.9,
  };
}

/**
 * Calcola i nuovi clienti diretti previsti nel mese t (prima degli override manuali).
 */
export function calcolaDirettaFormulaMese(cfg: SimConfig, t: number): number {
  if (t < cfg.meseLancio) return 0;
  const raw = cfg.direttaNuoviAlLancio * Math.pow(1 + cfg.direttaCrescitaMensilePct, t - cfg.meseLancio);
  const capped = cfg.direttaTettoMensile !== null ? Math.min(raw, cfg.direttaTettoMensile) : raw;
  return Math.max(0, Math.round(capped * 100) / 100);
}

/**
 * Restituisce il numero di nuovi clienti diretti effettivi nel mese t (incluso eventuale override manuale).
 */
export function getDirettaMese(cfg: SimConfig, t: number): number {
  if (t < cfg.meseLancio) return 0;
  if (t in cfg.direttaPercorsoManuale && Number.isFinite(cfg.direttaPercorsoManuale[t])) {
    return Math.max(0, cfg.direttaPercorsoManuale[t]);
  }
  return calcolaDirettaFormulaMese(cfg, t);
}
