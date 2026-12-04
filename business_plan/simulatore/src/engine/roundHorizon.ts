/**
 * Calcolo dell'orizzonte del round (ROUND_ORIZZONTE) sopra il motore approvato del Passo 5.
 *
 * Regole:
 * 1. Usa esattamente il percorso di cassa senza capitale `cassa_senza_capitale[1..T]`
 *    e le uscite lorde `uscite_lorde[1..T]` del motore Python/TS del Passo 5.
 * 2. Applica il criterio di riserva esplicito (`FIN_RISERVA`: `mesi_uscite` | `importo` | `margine_pct`)
 *    sul minimo di cassa entro l'orizzonte `1..T` senza sommare mai buffer impliciti.
 * 3. Non etichetta MAI come «capitale fino al pareggio» un fabbisogno su orizzonte T
 *    quando il pareggio di cassa non è raggiunto entro T o il minimo dell'intero piano è oltre T.
 * 4. In modalità capitale disponibile, i clienti, l'MRR e i traguardi sono valutati al più fino al
 *    mese finanziato (`min(T, mesi_finanziati)`): nessuna crescita post-esaurimento viene mostrata come finanziata.
 */
import { EPS, getNum } from "./modello4";
import { type Modello5, capitale_disponibile, fabbisogno, riserva } from "./modello5";
import type { RiservaSpec, RoundHorizonResult, TrancheSpec } from "./types";

export function calcolaOrizzonteRound(
  m: Modello5,
  orizzonteRichiesto: number,
  riservaOverride?: RiservaSpec,
): RoundHorizonResult {
  const H = m.H;
  const T = Math.max(1, Math.min(H, Math.trunc(orizzonteRichiesto)));
  const cassa0 = m.cf.cassa_senza_capitale;
  const uscite = m.cf.uscite_lorde;
  const spec = riservaOverride ?? m.fin.criterio_riserva;

  // Riserva e fabbisogno ristretti all'orizzonte 1..T
  const { R: riservaRound, tmin: tminRound, media: mediaRound } = riserva(spec, uscite, cassa0, T);
  const fabRound = fabbisogno(cassa0, riservaRound, T);

  const pareggioCassa = m.metr.pareggio.cassa_12m;
  const pareggioEbitda = m.metr.pareggio.ebitda_primo;
  const coprePareggioCassa = pareggioCassa !== null && pareggioCassa <= T;
  const coprePareggioEbitda = pareggioEbitda !== null && pareggioEbitda <= T;
  const copreMinimoInteroPiano = !m.fin.brucia_a_fine_piano && m.fin.mese_minimo <= T;

  let etichetta: string;
  if (coprePareggioCassa && coprePareggioEbitda && copreMinimoInteroPiano) {
    etichetta = `Capitale fino al pareggio entro m${T} (pareggio cassa m${pareggioCassa}, EBITDA m${pareggioEbitda})`;
  } else if (coprePareggioCassa && copreMinimoInteroPiano) {
    etichetta = `Capitale fino al pareggio di cassa entro m${T} (pareggio EBITDA ${pareggioEbitda ? `m${pareggioEbitda}` : "non raggiunto"})`;
  } else if (T === H && m.fin.brucia_a_fine_piano) {
    etichetta = `Fabbisogno limitato a ${T} mesi (pareggio non raggiunto nell'orizzonte)`;
  } else {
    etichetta = `Fabbisogno per orizzonte di ${T} mesi (pareggio non raggiunto entro m${T})`;
  }

  const tranche = m.P.get<TrancheSpec[]>("FIN_TRANCHE", []);
  const modo = m.fin.modo;
  const capitaleDisponibileTotale = tranche.reduce((a, x) => a + x.eur, 0);
  const trancheEntroOrizzonte = tranche.filter((x) => x.mese <= T).reduce((a, x) => a + x.eur, 0);

  let mesiFinanziati = H;
  let meseEsaurimento: number | null = null;
  let primoMeseSottoRiserva: number | null = null;
  let capitaleAggiuntivoPerOrizzonte = 0;
  let statoCopertura: RoundHorizonResult["stato_copertura"] = "modalita_fabbisogno";
  let cassaAScadenza: number;

  if (modo === "capitale_disponibile") {
    const capFull = capitale_disponibile(cassa0, tranche, m.fin.riserva, H);
    const capT = capitale_disponibile(cassa0, tranche, riservaRound, T);
    meseEsaurimento = capFull.primo_mese_negativo;
    mesiFinanziati = meseEsaurimento === null ? H : Math.max(0, meseEsaurimento - 1);
    primoMeseSottoRiserva = capT.primo_mese_sotto_riserva;
    capitaleAggiuntivoPerOrizzonte = capT.aggiuntivo;
    if (meseEsaurimento !== null && meseEsaurimento <= T) {
      statoCopertura = "esaurito_prima_orizzonte";
    } else if (primoMeseSottoRiserva !== null && primoMeseSottoRiserva <= T) {
      statoCopertura = "coperto_sotto_riserva";
    } else {
      statoCopertura = "coperto_con_riserva";
    }
    const meseVal = Math.min(T, mesiFinanziati);
    cassaAScadenza = meseVal > 0 ? capFull.cassa[meseVal] : 0;
  } else {
    // Modalità fabbisogno: ipotizziamo disponibile `fabRound.K` al mese di raccolta per l'orizzonte T
    cassaAScadenza = fabRound.K + cassa0[T];
    // Controllo se ci sono deficit prima della raccolta
    if (fabRound.primo_mese_deficit !== null && fabRound.primo_mese_deficit < m.racc) {
      meseEsaurimento = fabRound.primo_mese_deficit;
      mesiFinanziati = Math.max(0, meseEsaurimento - 1);
    } else {
      mesiFinanziati = T;
    }
  }

  // Mese di valutazione dei risultati (mai oltre l'esaurimento in modalità capitale disponibile!)
  const meseValutazione = modo === "capitale_disponibile" ? Math.min(T, mesiFinanziati) : T;
  const rowVal = meseValutazione > 0 ? m.m4.righe[meseValutazione - 1] : null;

  const usoOrizzonte = m.calcolaUsoFondiPeriodo(1, T);

  const traguardi = m.traguardi.map(([nome, mese, capAssorbito]) => {
    let stato: RoundHorizonResult["traguardi"][number]["stato"];
    if (mese === null) {
      stato = "non_raggiunto";
    } else if (modo === "capitale_disponibile" && meseEsaurimento !== null && mese >= meseEsaurimento) {
      stato = "non_finanziato";
    } else if (mese <= T) {
      stato = "raggiunto_nel_round";
    } else {
      stato = "oltre_orizzonte";
    }
    return {
      nome,
      mese,
      data: mese !== null ? m.m4.data(mese) : null,
      capitale_assorbito: capAssorbito,
      stato,
    };
  });

  // Sanity: avoid -0
  const cleanZero = (x: number) => (Math.abs(x) < EPS ? 0 : x);

  return {
    orizzonte_mesi: T,
    data_fine_orizzonte: m.m4.data(T),
    modo,
    mese_minimo_orizzonte: tminRound,
    minimo_cassa_orizzonte: cleanZero(fabRound.minimo),
    deficit_orizzonte: cleanZero(fabRound.deficit_max),
    riserva_orizzonte: cleanZero(riservaRound),
    criterio_riserva: spec,
    uscite_medie_orizzonte: mediaRound,
    capitale_necessario_orizzonte: cleanZero(fabRound.K),
    copre_pareggio_cassa: coprePareggioCassa,
    copre_pareggio_ebitda: coprePareggioEbitda,
    copre_minimo_intero_piano: copreMinimoInteroPiano,
    etichetta_capitale: etichetta,
    capitale_intero_piano: cleanZero(m.fin.K),
    deficit_intero_piano: cleanZero(m.fin.deficit_max),
    riserva_intero_piano: cleanZero(m.fin.riserva),
    mese_minimo_intero_piano: m.fin.mese_minimo,
    delta_vs_intero_piano: cleanZero(m.fin.K - fabRound.K),
    capitale_disponibile_totale: cleanZero(capitaleDisponibileTotale),
    tranche_entro_orizzonte: cleanZero(trancheEntroOrizzonte),
    mesi_finanziati: mesiFinanziati,
    mese_esaurimento: meseEsaurimento,
    primo_mese_sotto_riserva: primoMeseSottoRiserva,
    capitale_aggiuntivo_per_orizzonte: cleanZero(capitaleAggiuntivoPerOrizzonte),
    stato_copertura: statoCopertura,
    mese_valutazione: meseValutazione,
    studi_serviti: rowVal ? getNum(rowVal, "studi_serviti") : 0,
    clienti_commerciali: rowVal ? getNum(rowVal, "clienti_commerciali") : 0,
    studi_paganti: rowVal ? getNum(rowVal, "studi_paganti") : 0,
    mrr: rowVal ? getNum(rowVal, "mrr") : 0,
    arr: rowVal ? getNum(rowVal, "arr") : 0,
    cassa_a_scadenza: cleanZero(cassaAScadenza),
    uso_fondi_orizzonte: usoOrizzonte,
    traguardi,
  };
}
