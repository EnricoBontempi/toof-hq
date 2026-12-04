import { describe, expect, it } from "vitest";
import { runSensitivityOnDemand, runSim } from "../src/engine/model";
import { createBaseConfig, createPreset } from "../src/engine/presets";
import { decodeConfigFromHash, encodeConfigToHash } from "../src/engine/serialization";
import type { SimConfig, SimSuccessResult } from "../src/engine/types";

function expectOk(cfg: SimConfig): SimSuccessResult {
  const res = runSim(cfg);
  if (res.status !== "ok") {
    throw new Error(`Expected ok, got ${res.status}: ${JSON.stringify(res)}`);
  }
  for (const r of res.riconciliazioni) {
    expect(r.ok, `Reconciliation ${r.id} (${r.nome}) failed: ${r.dettaglio}`).toBe(true);
  }
  return res;
}

describe("Toof Simulatore Business Plan v2 — Verifiche del motore", () => {
  it("1. Zero collaboratori → zero spesa aggiuntiva per collaboratori", () => {
    const cfg = createBaseConfig(24);
    cfg.collaboratori = [];
    const res = expectOk(cfg);
    expect(res.usoFondi.collaboratori).toBe(0);
    for (const p of res.mensile) {
      expect(p.costiCollaboratori).toBe(0);
      expect(p.usciteCollaboratori).toBe(0);
    }
  });

  it("2. Collaboratore da 1.000 €/mese dal mese 5 → costo e uscita soltanto dal mese 5", () => {
    const baseCfg = createBaseConfig(18);
    baseCfg.collaboratori = [];
    baseCfg.paghePerPersonaMese = 0;
    baseCfg.softwareProduttivitaPerPersonaMese = 0;
    const baseRes = expectOk(baseCfg);

    const cfg = structuredClone(baseCfg);
    cfg.collaboratori = [
      {
        id: "c1",
        descrizione: "Assistenza telefonica",
        numeroPersone: 1,
        costoMensileAzienda: 1000,
        meseIngresso: 5,
        meseUscita: null,
        area: "assistenza_attivazione",
      },
    ];
    const res = expectOk(cfg);

    for (let m = 1; m <= 4; m++) {
      expect(res.mensile[m - 1].costiCollaboratori).toBe(0);
      expect(res.mensile[m - 1].usciteCollaboratori).toBe(0);
    }
    for (let m = 5; m <= 18; m++) {
      expect(res.mensile[m - 1].costiCollaboratori).toBeCloseTo(1000, 6);
      expect(res.mensile[m - 1].usciteCollaboratori).toBeCloseTo(1000, 6);
    }
    expect(res.usoFondi.collaboratori).toBeCloseTo(14 * 1000, 6);
    expect(res.usoFondi.collaboratori - baseRes.usoFondi.collaboratori).toBeCloseTo(14_000, 6);
  });

  it("3. Fornitore da 10.000 € una tantum al mese 3 → una sola uscita nel mese 3", () => {
    const baseCfg = createBaseConfig(18);
    baseCfg.fornitori = [];
    baseCfg.direttaCostoVariabileStudio = 0;
    const baseRes = expectOk(baseCfg);

    const cfg = structuredClone(baseCfg);
    cfg.fornitori = [
      {
        id: "f1",
        descrizione: "Agenzia lancio",
        importo: 10_000,
        tipo: "una_tantum",
        meseInizio: 3,
        meseFine: null,
        categoria: "vendita_marketing",
        regimeIva: "fuori",
      },
    ];
    const res = expectOk(cfg);

    for (let m = 1; m <= 18; m++) {
      const expected = m === 3 ? 10_000 : 0;
      expect(res.mensile[m - 1].costiFornitoriMarketing).toBeCloseTo(expected, 6);
      expect(res.mensile[m - 1].usciteFornitoriMarketing).toBeCloseTo(expected, 6);
    }
    expect(res.usoFondi.fornitori_marketing - baseRes.usoFondi.fornitori_marketing).toBeCloseTo(10_000, 6);
  });

  it("4. Lancio al mese 4 accettato direttamente senza costi nascosti o slittamenti automatici", () => {
    const cfg = createBaseConfig(24);
    cfg.meseLancio = 4;
    cfg.pilotiNumero = 0;
    cfg.settimaneAttivazione = 0;
    cfg.direttaNuoviAlLancio = 5;
    cfg.direttaCrescitaMensilePct = 0;
    cfg.collaboratori = [];
    cfg.fornitori = [];

    const res = expectOk(cfg);
    expect(res.meseLancio).toBe(4);
    expect(res.mensile[2].nuoviFirmatiTotali).toBe(0); // m3 = 0
    expect(res.mensile[3].nuoviFirmatiTotali).toBe(5); // m4 = 5
    expect(res.mensile[3].clientiCommerciali).toBeCloseTo(5, 6);
    expect(res.usoFondi.collaboratori).toBe(0);
    expect(res.usoFondi.fornitori_marketing).toBe(0);
  });

  it("5. Nessun cliente → nessun ricavo né incasso, ma restano le spese impostate", () => {
    const cfg = createBaseConfig(12);
    cfg.pilotiNumero = 0;
    cfg.direttaNuoviAlLancio = 0;
    cfg.direttaCrescitaMensilePct = 0;
    cfg.founderNumero = 3;
    cfg.founderCostoMensile = 2000;
    const res = expectOk(cfg);

    expect(res.totaleRicavi).toBe(0);
    expect(res.totaleIncassiNetti).toBe(0);
    expect(res.clientiCommercialiFine).toBe(0);
    expect(res.mrrFine).toBe(0);
    expect(res.usoFondi.founder).toBeCloseTo(12 * 3 * 2000, 6);
    expect(res.totaleUsciteLorde).toBeGreaterThan(72_000);
    expect(res.deficitMassimo).toBeGreaterThan(72_000);
  });

  it("6. Pagamento annuale anticipato vs mensile → ricavi maturati identici, incassi e risconti corretti", () => {
    const baseSetup = (quotaAnnuale: number): SimConfig => {
      const c = createBaseConfig(12);
      c.pilotiNumero = 0;
      c.meseLancio = 1;
      c.settimaneAttivazione = 0;
      c.giorniIncasso = 0;
      c.giorniProva = 0;
      c.quotaRecessoProva = 0;
      c.quotaInsoluti = 0;
      c.cessazioneAnnuaAnticipata = 0;
      c.abbandonoMensile = 0;
      c.referralAttivo = false;
      c.feaModo = "non_attivo";
      c.whatsappModo = "non_attivo";
      c.conservazioneModo = "non_attivo";
      c.mixPoltrone = { p1: 0, p2: 1, p3: 0 }; // esattamente 2 poltrone -> 178 €/mese -> 2.136 €/anno
      c.prezzoPoltronaMese = 89;
      c.quotaAnnuale = quotaAnnuale;
      c.maggiorazioneMensilePct = 0;
      c.direttaNuoviAlLancio = 0;
      c.direttaPercorsoManuale = { 1: 10 }; // solo 10 studi al mese 1
      return c;
    };

    const resAnn = expectOk(baseSetup(1.0));
    const resMens = expectOk(baseSetup(0.0));

    // Stessi ricavi totali sui 12 mesi: 10 * 178 * 12 = 21.360 €
    expect(resAnn.totaleRicavi).toBeCloseTo(21_360, 4);
    expect(resMens.totaleRicavi).toBeCloseTo(21_360, 4);

    // Annuale: mese 1 fattura 21.360 € (+22% IVA = 26.059,20 € incasso), ricavo m1 = 1.780 €, risconto m1 = 19.580 €
    expect(resAnn.mensile[0].fatturatoNetto).toBeCloseTo(21_360, 4);
    expect(resAnn.mensile[0].incassiNetti).toBeCloseTo(21_360 * 1.22, 4);
    expect(resAnn.mensile[0].ricaviCanoni).toBeCloseTo(1_780, 4);
    expect(resAnn.mensile[0].riscontiPassivi).toBeCloseTo(19_580, 4);
    expect(resAnn.mensile[1].incassiNetti).toBeCloseTo(0, 4);
    expect(resAnn.mensile[11].riscontiPassivi).toBeCloseTo(0, 4);

    // Mensile: ogni mese fattura 1.780 € (+22% IVA = 2.171,60 €), ricavo 1.780 €, risconto 0 €
    for (let m = 0; m < 12; m++) {
      expect(resMens.mensile[m].fatturatoNetto).toBeCloseTo(1_780, 4);
      expect(resMens.mensile[m].incassiNetti).toBeCloseTo(1_780 * 1.22, 4);
      expect(resMens.mensile[m].ricaviCanoni).toBeCloseTo(1_780, 4);
      expect(resMens.mensile[m].riscontiPassivi).toBeCloseTo(0, 4);
    }
  });

  it("7. Nessun doppio conteggio tra acquisizione diretta, canali e referral (incl. email unici vs messaggi)", () => {
    // 7a. Modalità diretta con quota referral 20%: il totale firmati rimane esattamente quello inserito
    const cfgDir = createBaseConfig(12);
    cfgDir.modalitaAcquisizione = "diretta";
    cfgDir.pilotiNumero = 0;
    cfgDir.meseLancio = 1;
    cfgDir.settimaneAttivazione = 0;
    cfgDir.direttaNuoviAlLancio = 10;
    cfgDir.direttaCrescitaMensilePct = 0;
    cfgDir.direttaQuotaReferral = 0.2;
    cfgDir.canaleEmail.attivo = true; // anche se configurato, non deve essere sommato in modalità diretta!
    const resDir = expectOk(cfgDir);

    // Mese 1: ancora 0 clienti attivi -> 0 referral, 10 diretti, totale 10
    expect(resDir.mensile[0].nuoviFirmatiTotali).toBeCloseTo(10, 6);
    expect(resDir.mensile[0].nuoviFirmatiReferral).toBeCloseTo(0, 6);
    // Mese 2+: 20% referral = 2, 80% non-referral = 8, totale = 10 (NON 12!)
    expect(resDir.mensile[1].nuoviFirmatiTotali).toBeCloseTo(10, 6);
    expect(resDir.mensile[1].nuoviFirmatiReferral).toBeCloseTo(2, 6);
    expect(resDir.mensile[1].nuoviFirmatiNonReferral).toBeCloseTo(8, 6);
    expect(resDir.totaleContattiUniciEmail).toBe(0);

    // 7b. Modalità canali: email con bacino 1.000, 400 unici/mese × 3 messaggi, zero spese pubblicitarie obbligatorie
    const cfgCan = createBaseConfig(12);
    cfgCan.modalitaAcquisizione = "canali";
    cfgCan.pilotiNumero = 0;
    cfgCan.meseLancio = 1;
    cfgCan.direttaNuoviAlLancio = 999; // deve essere completamente ignorato!
    cfgCan.canaleEmail = {
      attivo: true,
      meseInizio: 1,
      bacinoContatti: 1000,
      contattiUniciMese: 400,
      messaggiPerContatto: 3,
      tassoRispostaDemo: 0.05,
      tassoChiusura: 0.2,
      ritardoDemoMesi: 0,
      ritardoChiusuraMesi: 0,
      costoStrumentiMese: 0,
    };
    cfgCan.canaleVisite.attivo = false;
    cfgCan.canalePagamento.attivo = false;
    cfgCan.canaleReferral.attivo = false;

    const resCan = expectOk(cfgCan);
    // Mese 1: 400 unici, 1.200 messaggi; Mese 2: 400 unici; Mese 3: 200 unici (bacino esaurito!); Mese 4: 0
    expect(resCan.mensile[0].canali.emailContattiUnici).toBe(400);
    expect(resCan.mensile[0].canali.emailMessaggiInviati).toBe(1200);
    expect(resCan.mensile[2].canali.emailContattiUnici).toBe(200);
    expect(resCan.mensile[2].canali.emailBacinoResiduo).toBe(0);
    expect(resCan.mensile[3].canali.emailContattiUnici).toBe(0);
    expect(resCan.totaleContattiUniciEmail).toBe(1000);
    expect(resCan.totaleMessaggiEmail).toBe(3000);
    // 1.000 contatti × 5% demo × 20% chiusura = 10 nuovi clienti totali (mai i 999 diretti!)
    const totFirmati = resCan.mensile.reduce((s, p) => s + p.nuoviFirmatiTotali, 0);
    expect(totFirmati).toBeCloseTo(10, 6);
    expect(resCan.usoFondi.fornitori_marketing).toBe(0);
  });

  it("8. Cambio provider cloud e stack AI → aggiorna i costi pertinenti senza introdurre personale o ritardi", () => {
    const cfgOvh = createBaseConfig(24);
    cfgOvh.providerCloud = "OVH_HDS";
    cfgOvh.stackAi = "B1";
    const resOvh = expectOk(cfgOvh);

    const cfgAws = structuredClone(cfgOvh);
    cfgAws.providerCloud = "AWS_MILANO";
    cfgAws.stackAi = "A3";
    const resAws = expectOk(cfgAws);

    // Stesso mese di lancio e stessi clienti, zero collaboratori aggiunti, costi tecnologici diversi!
    expect(resAws.meseLancio).toBe(resOvh.meseLancio);
    expect(resAws.clientiCommercialiFine).toBeCloseTo(resOvh.clientiCommercialiFine, 6);
    expect(resAws.usoFondi.collaboratori).toBe(0);
    expect(resAws.usoFondi.tecnologia_ai).toBeGreaterThan(resOvh.usoFondi.tecnologia_ai);

    // Valore sconosciuto (B2 su AWS senza prezzo GPU) -> bloccato come missing_data, MAI 0 silenzioso
    const cfgB2Aws = structuredClone(cfgAws);
    cfgB2Aws.stackAi = "B2";
    cfgB2Aws.prezzoGpuPersonalizzato = null;
    const resMissing = runSim(cfgB2Aws);
    expect(resMissing.status).toBe("missing_data");
  });

  it("9. Riconciliazione capitale, saldo mensile, grafico su orizzonte 12/18/24m e capitale disponibile", () => {
    for (const h of [12, 18, 24]) {
      const cfg = createBaseConfig(h);
      cfg.modalitaCapitale = "fabbisogno";
      const res = expectOk(cfg);
      expect(res.mensile.length).toBe(h);
      expect(res.capitaleApplicatoNelGrafico).toBeCloseTo(res.capitaleNecessario, 4);
      // Al mese di minimo, cassaConCapitale === riservaSicurezza
      expect(res.mensile[res.meseMinimoCassa - 1].cassaConCapitale).toBeCloseTo(res.riservaSicurezza, 4);
    }

    // Capitale disponibile insufficiente -> esaurimento tracciato correttamente
    const cfgCap = createBaseConfig(24);
    cfgCap.modalitaCapitale = "capitale_disponibile";
    cfgCap.trancheCapitale = [{ id: "t1", mese: 1, importo: 40_000 }];
    const resCap = expectOk(cfgCap);
    expect(resCap.meseEsaurimento).not.toBeNull();
    expect(resCap.mesiFinanziati).toBe((resCap.meseEsaurimento as number) - 1);
    expect(resCap.statoCopertura).toBe("esaurito_prima_orizzonte");
    expect(resCap.mensile[(resCap.meseEsaurimento as number) - 1].cassaConCapitale).toBeLessThan(0);
  });

  it("10. Prestazioni con migliaia di studi (5.000+ studi su 60 mesi) entro ben sotto 1 secondo", () => {
    const cfg = createPreset("ambizioso", 60);
    cfg.direttaNuoviAlLancio = 100;
    cfg.direttaCrescitaMensilePct = 0.05;
    const res = expectOk(cfg);

    expect(res.clientiCommercialiFine).toBeGreaterThan(5_000);
    expect(res.elapsedMs).toBeLessThan(150);

    // Sensibilità on-demand su 60 mesi con migliaia di studi
    const t0 = performance.now();
    const sens = runSensitivityOnDemand(cfg, res);
    const sensMs = performance.now() - t0;
    expect(sens.length).toBeGreaterThan(10);
    expect(sensMs).toBeLessThan(1000);
  });

  it("11. Serializzazione URL hash round-trip", () => {
    const cfg = createBaseConfig(18);
    cfg.meseLancio = 5;
    cfg.collaboratori = [
      {
        id: "c1",
        descrizione: "Supporto",
        numeroPersone: 1,
        costoMensileAzienda: 1200,
        meseIngresso: 6,
        meseUscita: null,
        area: "assistenza_attivazione",
      },
    ];
    const hash = encodeConfigToHash(cfg);
    const decoded = decodeConfigFromHash(`#v2=${hash}`);
    expect(decoded).not.toBeNull();
    expect(decoded!.orizzonteMesi).toBe(18);
    expect(decoded!.meseLancio).toBe(5);
    expect(decoded!.collaboratori.length).toBe(1);
    expect(decoded!.collaboratori[0].costoMensileAzienda).toBe(1200);
  });
});
