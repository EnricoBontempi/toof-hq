export type EvidenzaStato = "verificato" | "stima" | "scelta" | "da_verificare";

export type CategoriaSpesa =
  | "founder"
  | "collaboratori"
  | "fornitori_marketing"
  | "tecnologia_ai"
  | "gestione_legale"
  | "imposte_iva";

export const NOMI_CATEGORIE_SPESA: Record<CategoriaSpesa, string> = {
  founder: "Compensi founder",
  collaboratori: "Persone e collaboratori",
  fornitori_marketing: "Fornitori e acquisizione",
  tecnologia_ai: "Tecnologia, cloud e AI",
  gestione_legale: "Gestione aziendale e legale",
  imposte_iva: "Imposte e IVA versata",
};

export type CategoriaFornitore =
  | "vendita_marketing"
  | "prodotto_tecnologia"
  | "legale_conformita"
  | "gestione_aziendale"
  | "assistenza_attivazione";

export const NOMI_CATEGORIE_FORNITORE: Record<CategoriaFornitore, string> = {
  vendita_marketing: "Vendita e marketing",
  prodotto_tecnologia: "Prodotto e tecnologia",
  legale_conformita: "Legale e conformità",
  gestione_aziendale: "Gestione aziendale",
  assistenza_attivazione: "Assistenza e attivazione",
};

export type AreaCollaboratore =
  | "assistenza_attivazione"
  | "vendita_marketing"
  | "prodotto_tecnologia"
  | "gestione_aziendale";

export const NOMI_AREE_COLLABORATORE: Record<AreaCollaboratore, string> = {
  assistenza_attivazione: "Assistenza e attivazione",
  vendita_marketing: "Vendita e marketing",
  prodotto_tecnologia: "Prodotto e tecnologia",
  gestione_aziendale: "Amministrazione e gestione",
};

export interface CostoRow {
  id: string;
  tabella: string;
  voce: string;
  opzione: string;
  punto: string;
  unita: string;
  min: string;
  base: string;
  max: string;
  natura: string;
  fonte: string;
  url: string;
  data_fonte: string;
  valuta: string;
  iva: string;
  ricorrenza: string;
  decorrenza: string;
  driver: string;
  collegati: string;
  regola_note: string;
}

export interface BusinessPlanCatalogData {
  meta: {
    fonti: string[];
    generato_da: string;
  };
  costi: CostoRow[];
}

export type ProviderCloud =
  | "OVH_HDS"
  | "SCALEWAY_HDS"
  | "AWS_MILANO"
  | "AWS_SOVEREIGN"
  | "HETZNER_CNPG"
  | "RENDER_SUPABASE";

export type StackAi = "B1" | "A2" | "A1" | "A3" | "B2";

export type ModalitaServizio = "incluso" | "consumo" | "addon" | "diretto" | "non_attivo";

export type MetodoIncasso = "SDD" | "bonifico" | "carta";

export type RiservaCriterio =
  | { criterio: "mesi_uscite"; mesi: number }
  | { criterio: "importo"; eur: number }
  | { criterio: "margine_pct"; pct: number };

export interface TrancheCapitale {
  id: string;
  mese: number;
  importo: number;
  etichetta?: string;
}

export interface CollaboratoreRow {
  id: string;
  descrizione: string;
  numeroPersone: number;
  costoMensileAzienda: number;
  meseIngresso: number;
  meseUscita: number | null;
  area: AreaCollaboratore;
}

export interface FornitoreRow {
  id: string;
  descrizione: string;
  importo: number;
  tipo: "una_tantum" | "ricorrente";
  meseInizio: number;
  meseFine: number | null;
  categoria: CategoriaFornitore;
  regimeIva: "it22" | "rc" | "fuori";
}

export interface CanaleEmailConfig {
  attivo: boolean;
  meseInizio: number;
  bacinoContatti: number;
  contattiUniciMese: number;
  messaggiPerContatto: number;
  tassoRispostaDemo: number; // 0..1 sui contatti unici
  tassoChiusura: number; // 0..1 dalle demo
  ritardoDemoMesi: number;
  ritardoChiusuraMesi: number;
  costoStrumentiMese: number; // esplicito, può essere 0
}

export interface CanaleVisiteConfig {
  attivo: boolean;
  meseInizio: number;
  visiteMese: number;
  tassoDemo: number;
  tassoChiusura: number;
  ritardoDemoMesi: number;
  ritardoChiusuraMesi: number;
  costoMensile: number; // trasferte/materiali, può essere 0
}

export interface CanalePagamentoConfig {
  attivo: boolean;
  meseInizio: number;
  contattiMese: number;
  costoPerContatto: number;
  budgetFissoMese: number;
  tassoDemo: number;
  tassoChiusura: number;
  ritardoDemoMesi: number;
  ritardoChiusuraMesi: number;
}

export interface CanaleReferralConfig {
  attivo: boolean;
  segnalazioniPerStudioAnno: number;
  tassoDemo: number;
  tassoChiusura: number;
  ritardoDemoMesi: number;
  ritardoChiusuraMesi: number;
}

export interface SimConfig {
  id: string;
  nome: string;
  presetOrigine: "prudente" | "base" | "ambizioso" | "personalizzato";

  // 1. Calendario e raccolta
  meseInizioPiano: string; // "YYYY-MM"
  orizzonteMesi: number; // 6..60 (default 24; rapidi 12/18/24/36/60)
  meseLancio: number; // input diretto, default 4
  meseRaccolta: number; // default 1
  cassaIniziale: number; // default 0
  modalitaCapitale: "fabbisogno" | "capitale_disponibile";
  trancheCapitale: TrancheCapitale[];
  riserva: RiservaCriterio;

  // 2. Prezzo e clienti
  prezzoPoltronaMese: number; // default 89 €/poltrona/mese
  mixPoltrone: { p1: number; p2: number; p3: number }; // somma = 1
  quotaAnnuale: number; // 1 = 100% annuale anticipato, 0 = 100% mensile
  maggiorazioneMensilePct: number; // es. 0 o 0.15
  giorniIncasso: number; // default 30 (0 = immediato)
  settimaneAttivazione: number; // default 2 (0 = stesso mese, 1..4 = +1 mese)
  limiteAttivazioniMese: number | null; // null = nessun limite

  // Piloti
  pilotiNumero: number; // default 5 (0 = nessun pilota)
  pilotiMeseInizio: number; // default 2
  pilotiDurataMesi: number; // default 2
  pilotiQuotaPrezzo: number; // 0 gratis, 0.5 metà prezzo, 1 pieno
  pilotiConversione: number; // 0..1

  // Rinnovi, cessazioni, prova, insoluti
  tassoRinnovoAnnuale: number; // default 0.85
  cessazioneAnnuaAnticipata: number; // default 0.02
  abbandonoMensile: number; // default 0.02 (solo contratti mensili)
  giorniProva: number; // default 30 (0 = nessuna prova)
  quotaRecessoProva: number; // default 0.05
  regolaRimborsoCessazione: "nessuno" | "pro_quota";
  quotaInsoluti: number; // default 0.01
  mesiPerditaCrediti: number; // default 6

  // Referral
  referralAttivo: boolean;
  referralScontoPct: number; // default 1/3
  referralDurataMesi: number; // default 12
  referralTettoPremiAnno: number; // default 3 (100% gratuità)
  referralMaturazione: "fine_prova" | "attivazione" | "permanenza";
  referralPermanenzaMesi: number; // usato solo se "permanenza"
  referralApplicazione: "credito_rinnovo" | "fatture_successive" | "rimborso";
  referralDecadenza: "perso" | "rimborsato";
  referralScontoPresentatoPct: number; // default 0
  referralScontoPresentatoMesi: number; // default 0

  // 3. Acquisizione (due modalità esclusive)
  modalitaAcquisizione: "diretta" | "canali";
  // Modalità A: clienti inseriti direttamente
  direttaNuoviAlLancio: number;
  direttaCrescitaMensilePct: number;
  direttaTettoMensile: number | null; // null = nessun tetto
  direttaPercorsoManuale: Record<number, number>; // override per singolo mese
  direttaQuotaReferral: number; // quota dei nuovi che arriva da referral (senza sommare!)
  direttaCostoVariabileStudio: number; // default 0 € (opzionale)
  // Modalità B: acquisizione per canale
  canaleEmail: CanaleEmailConfig;
  canaleVisite: CanaleVisiteConfig;
  canalePagamento: CanalePagamentoConfig;
  canaleReferral: CanaleReferralConfig;

  // 4. Founder, collaboratori e fornitori
  founderNumero: number; // default 3
  founderCostoMensile: number; // €/mese costo azienda per founder
  founderMeseInizio: number; // default 1
  founderMeseFine: number | null; // null = fino a fine piano
  founderRegime: "amministratore" | "dipendente";
  collaboratori: CollaboratoreRow[];
  fornitori: FornitoreRow[];

  // 5. Tecnologia e consumi
  providerCloud: ProviderCloud;
  supportoOvhHdsAttivo: boolean; // solo OVH_HDS
  infraPreLancioModo: "staging_provider" | "personalizzato";
  infraPreLancioEur: number; // usato se "personalizzato"
  cambioProviderAttivo: boolean;
  cambioProviderMese: number;
  cambioProviderDestinazione: ProviderCloud;

  stackAi: StackAi;
  prezzoGpuPersonalizzato: number | null; // necessario se B2 su AWS/Hetzner
  moltVolumiAi: number; // default 1.0
  moltPrezziAi: number; // default 1.0
  cambioUsdEur: number; // default 1.11
  aiTestSviluppoMese: number; // €/mese prima del lancio (modificabile, anche 0)
  aiTestEsercizioMese: number; // €/mese dal lancio (modificabile, anche 0)

  wsTsDirettoAttivo: boolean;
  wsTsDirettoDalMese: number;
  whatsappModo: ModalitaServizio;
  whatsappPrezzoAddon: number | null;
  feaModo: ModalitaServizio;
  feaPrezzoAddon: number | null;
  feaWholesaleAttivo: boolean;
  feaWholesaleDalMese: number;
  conservazioneModo: ModalitaServizio;
  conservazionePrezzoAddon: number | null;
  ricaricoRifatturazionePct: number; // default 0
  migrazioneModo: "incluso" | "pagamento";
  migrazionePrezzoStudio: number | null;
  googleCasaAttivo: boolean; // 770 €/anno se Gmail readonly attivo
  metodoIncasso: MetodoIncasso;
  stripeBillingAttivo: boolean;

  // 6. Altre spese aziendali e conformità (esplicite, nessuna duplicazione con Fornitori)
  costituzioneSrlUnaTantum: number; // default 3375 € al mese di raccolta (0 se già costituita)
  legaleRaccoltaUnaTantum: number; // default 5000 € al mese di raccolta (0 se scelto)
  commercialistaMese: number; // default 350 €/mese
  bancaMese: number; // default 15 €/mese
  strumentiAiDevPerFounderMese: number; // default 135 €/founder/mese (V da CSV)
  softwareProduttivitaPerPersonaMese: number; // default 6.80 €/persona/mese (V da CSV)
  paghePerPersonaMese: number; // default 35 €/persona retribuita/mese
  tasseSocietarieAnnualiAttive: boolean; // CCIAA 120 € + vidimazione libri 309,87 € dal 2° anno

  // Conformità: obblighi base vs misure prudenziali opzionali
  kitGdprContrattiUnaTantum: number; // GDPR artt. 13/14/28/30 + ToS B2B (default 5000 € al mese 1, modificabile)
  manutenzioneLegaleFiscaleMese: number; // default 200 €/mese dal lancio (modificabile, anche 0)
  polizzaRcAttiva: boolean; // prudenziale (D.Lgs. 211/2026 non la impone)
  polizzaRcAnno: number; // default 3250 €/anno
  pentestAttivo: boolean; // prudenziale (GDPR art. 32 chiede verifiche, non impone pentest esterno)
  pentestIniziale: number; // default 6500 €
  pentestAnnuale: number; // default 5500 €/anno
  dpoAttivo: boolean; // interpretazione da verificare (GDPR art. 37 senza soglia numerica)
  dpoSogliaStudi: number; // default 50
  dpoAnno: number; // default 4500 €/anno
  iso27001Attiva: boolean; // opzione commerciale
  mdrAttivo: boolean; // solo se dispositivo medico classe IIa

  // Impostazioni avanzate contabili e fiscali
  dilazioneFornitoriMesi: number; // default 0 (uscita nello stesso mese), opz. 1 (30 gg)
  scaglionamentoBustePaga: boolean; // default false (100% uscita nel mese), true = netto nel mese + F24 mese succ.
  liquidazioneIva: "trimestrale_se_ammessa" | "mensile";
  calcolaImposteReddito: boolean; // IRES 24% + IRAP 3,9%
  recuperaIvaInsoluti: boolean;
}

export interface MonthlyChannelStats {
  emailContattiUnici: number;
  emailMessaggiInviati: number;
  emailBacinoResiduo: number;
  emailDemo: number;
  emailFirmati: number;
  emailCosto: number;
  visiteEffettuate: number;
  visiteDemo: number;
  visiteFirmati: number;
  visiteCosto: number;
  pagamentoContatti: number;
  pagamentoDemo: number;
  pagamentoFirmati: number;
  pagamentoCosto: number;
  referralSegnalazioni: number;
  referralDemo: number;
  referralFirmati: number;
}

export interface SimMonthlyPoint {
  mese: number;
  data: string;
  finanziato: boolean;

  // Clienti
  studiServiti: number; // commerciali + piloti
  clientiCommerciali: number;
  pilotiAttivi: number;
  inAttesaAttivazione: number;
  nuoviFirmatiTotali: number;
  nuoviFirmatiNonReferral: number;
  nuoviFirmatiReferral: number;
  nuoveAttivazioniCommerciali: number;
  pilotiConvertiti: number;
  cessazioniMese: number;
  poltroneAttive: number;

  // Ricavi, fatturato, incassi, risconti
  mrr: number;
  arr: number;
  ricaviCanoni: number;
  ricaviAccessori: number;
  ricaviTotali: number;
  fatturatoNetto: number;
  noteCreditoNetto: number;
  ivaVendite: number;
  ivaAcquisti: number;
  incassiLordi: number;
  rimborsiCassa: number;
  incassiNetti: number;
  riscontiPassivi: number;

  // Referral
  referralPremiMaturatiEur: number;
  referralPremiUsatiEur: number;
  referralBancaResiduaEur: number;
  referralEsclusiTettoN: number;

  // Costi di competenza per categoria (Conto Economico)
  costiCogs: number; // infra attiva, AI studi, connettori, servizi, commissioni
  costiFounder: number;
  costiCollaboratori: number;
  costiFornitoriMarketing: number;
  costiTecnologiaFissi: number; // staging pre-lancio, AI test, CASA
  costiGestioneLegale: number; // G&A + compliance + strumenti
  costiPerditeCrediti: number;
  costiOperativiTotali: number; // tutti i costi prima di oneri fin. e imposte

  // Margini Conto Economico
  margineLordo: number;
  ebitda: number;
  oneriFinanziari: number;
  imposte: number;
  risultatoNetto: number;

  // Uscite di cassa per categoria
  usciteFounder: number;
  usciteCollaboratori: number;
  usciteFornitoriMarketing: number;
  usciteTecnologiaAi: number;
  usciteGestioneLegale: number;
  versamentiIva: number;
  versamentiImposte: number;
  usciteLordeTotali: number;

  // Flussi e saldi di cassa
  flussoOperativo: number;
  capitaleEntratoMese: number;
  flussoNetto: number;
  cassaSenzaCapitale: number;
  cassaConCapitale: number;

  // Dettagli operativi
  gpuPagate: number;
  providerAttivo: ProviderCloud;
  canali: MonthlyChannelStats;
}

export interface SimAnnualRow {
  annoIndex: number;
  etichetta: string;
  mesiInclusi: number;
  ricaviCanoni: number;
  ricaviAccessori: number;
  ricaviTotali: number;
  fatturatoNetto: number;
  incassiNetti: number;
  cogs: number;
  margineLordo: number;
  margineLordoPct: number | null;
  costiFounder: number;
  costiCollaboratori: number;
  costiFornitoriMarketing: number;
  costiGestioneLegale: number;
  ebitda: number;
  imposte: number;
  risultatoNetto: number;
  flussoOperativo: number;
  clientiCommercialiFine: number;
  studiServitiFine: number;
  mrrFine: number;
  arrFine: number;
  cassaFine: number;
  riscontiPassiviFine: number;
}

export interface ReconciliationCheck {
  id: string;
  nome: string;
  ok: boolean;
  dettaglio: string;
}

export interface SimSensitivityItem {
  id: string;
  gruppo: string;
  nome: string;
  capitaleNecessario: number;
  deltaCapitale: number;
  clientiFine: number;
  mrrFine: number;
  cassaFine: number;
  pareggioEbitda: number | null;
  pareggioCassa: number | null;
  errore?: string;
}

export interface SimSuccessResult {
  status: "ok";
  elapsedMs: number;
  orizzonteMesi: number;
  dataInizio: string;
  dataFine: string;
  meseLancio: number;

  // Capitale e cassa sull'orizzonte scelto
  modalitaCapitale: "fabbisogno" | "capitale_disponibile";
  deficitMassimo: number;
  meseMinimoCassa: number;
  minimoCassaSenzaCapitale: number;
  riservaSicurezza: number;
  usciteMedieMensiliRiserva: number | null;
  capitaleNecessario: number;
  etichettaFabbisogno: string;

  capitaleDisponibileTotale: number;
  capitaleApplicatoNelGrafico: number;
  mesiFinanziati: number;
  meseEsaurimento: number | null;
  primoMeseSottoRiserva: number | null;
  capitaleAggiuntivoNecessario: number;
  statoCopertura: "modalita_fabbisogno" | "coperto_con_riserva" | "coperto_sotto_riserva" | "esaurito_prima_orizzonte";

  // Metriche al mese di valutazione (fine orizzonte, o ultimo mese finanziato se esaurito)
  meseValutazione: number;
  studiServitiFine: number;
  clientiCommercialiFine: number;
  pilotiAttiviFine: number;
  poltroneAttiveFine: number;
  mrrFine: number;
  arrFine: number;
  cassaFinale: number;
  cassaSenzaCapitaleFinale: number;
  riscontiPassiviFine: number;

  // Totali cumulati sull'orizzonte
  totaleRicavi: number;
  totaleIncassiNetti: number;
  totaleUsciteLorde: number;
  totaleCogs: number;
  totaleMargineLordo: number;
  margineLordoPct: number | null;
  totaleEbitda: number;
  totaleRisultatoNetto: number;
  totalePremiReferralUsati: number;
  totalePremiReferralEsclusiTetto: number;
  totaleContattiUniciEmail: number;
  totaleMessaggiEmail: number;

  // Uso dei fondi (uscite di cassa lorde per categoria entro l'orizzonte)
  usoFondi: Record<CategoriaSpesa, number>;
  usoFondiTotaleUscite: number;

  // Pareggi (entro l'orizzonte scelto; null = non raggiunto entro T)
  pareggioEbitdaMese: number | null;
  pareggioEbitdaStabileMese: number | null;
  pareggioCassaOperativaMese: number | null;
  pareggioCassaOperativaStabileMese: number | null;

  // Serie e controlli
  mensile: SimMonthlyPoint[];
  annuale: SimAnnualRow[];
  avvisi: string[];
  riconciliazioni: ReconciliationCheck[];
}

export interface SimMissingDataResult {
  status: "missing_data";
  elapsedMs: number;
  campiMancanti: Array<{ campo: string; motivo: string }>;
}

export interface SimErrorResult {
  status: "error";
  elapsedMs: number;
  messaggio: string;
}

export type SimResult = SimSuccessResult | SimMissingDataResult | SimErrorResult;
