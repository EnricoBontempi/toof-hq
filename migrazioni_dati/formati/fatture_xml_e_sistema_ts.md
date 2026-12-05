# Fatture XML (FatturaPA) e dati per il Sistema TS — nota trasversale (Passo 3)

**Consultazione:** 2026-12-05. **Perché questa nota:** quasi tutte le schede citano «XML fatture» o export «TS» come unico output documentato. Qui si descrive una volta sola che cosa contengono questi file **per norma**, e soprattutto che cosa **non** contengono, per non presentarli come sostituti dell'archivio clinico. Le schede rimandano qui e non ripetono il tracciato.

## 1. FatturaPA (fattura elettronica XML)

**Fonte primaria letta:** schema XSD `Schema_VFPR12_v1.2.4.xsd` (formato FatturaPA per privati, versione 1.2.4, namespace `http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2`), scaricato da https://www.fatturapa.gov.it/export/documenti/fatturapa/v1.5/Schema_VFPR12_v1.2.4.xsd. La pagina https://www.fatturapa.gov.it/it/norme-e-regole/documentazione-fattura-elettronica/formato-fatturapa/ pubblica anche le specifiche tecniche v1.5 e le versioni precedenti (1.2.2, 1.2.3).

Struttura rilevante per una migrazione (nomi esatti dello schema):
- `FatturaElettronicaHeader` → `CessionarioCommittente` → `DatiAnagrafici` (contiene il codice fiscale del cliente) e `Sede`.
- `FatturaElettronicaBody` → `DatiGenerali/DatiGeneraliDocumento`: `TipoDocumento` (TD01…TD29), `Data`, `Numero`, `DatiBollo`, `ImportoTotaleDocumento`, `Causale`.
- `DatiBeniServizi/DettaglioLinee`: `NumeroLinea`, `CodiceArticolo` (`CodiceTipo`, `CodiceValore`), `Descrizione`, `Quantita`, `PrezzoUnitario`, `ScontoMaggiorazione`, `PrezzoTotale`, `AliquotaIVA`, `Natura`, `AltriDatiGestionali`; `DatiRiepilogo`.
- `DatiPagamento/DettaglioPagamento`: `ModalitaPagamento`, `DataScadenzaPagamento`, `ImportoPagamento`, `IBAN`…
- `Allegati`: `NomeAttachment`, `FormatoAttachment`, `Attachment` (base64).

**Che cosa un file FatturaPA non contiene (per schema):** nessun identificativo interno del gestionale (paziente, piano di cura, prestazione, appuntamento); nessun elemento per dente, superficie, stato della prestazione o dato clinico. Una prestazione compare solo come riga testuale (`Descrizione`), eventualmente con un codice libero in `CodiceArticolo`. Gli incassi effettivi non sono registrati: `DatiPagamento` descrive le condizioni e le scadenze di pagamento, non le transazioni avvenute. Il collegamento al paziente passa solo dal codice fiscale o dal nominativo del cessionario.

**Limite di copertura per gli studi dentistici (fonti secondarie, non verificate sul testo normativo):** per le prestazioni sanitarie rese a **persone fisiche** vige il divieto di emissione tramite SdI (art. 10-bis D.L. 119/2018). Secondo le fonti di stampa specializzata consultate come risultati di ricerca, con il D.Lgs. 81/2025 (in vigore dal 13/06/2025) il divieto è passato **a regime**: https://www.ecnews.it/fiscale/?p=150125, https://www.mysolution.it/fisco/informazioni/news/2026/01/13/prestazioni-sanitarie-a-regime-il-divieto-di-fatturazione-elettronica-ai-privati/, https://www.ipsoa.it/documents/quotidiano/2025/06/09/prestazioni-sanitarie-divieto-fatturazione-elettronica-regime. Conseguenza: i file FatturaPA **transitati dallo SdI** riguardano soprattutto fatture verso imprese ed enti e fatture passive. Un gestionale può comunque generare XML per le fatture ai pazienti (AlfaDocs lo dichiara, vedi [`alfadocs.md`](alfadocs.md) §3), ma questo va verificato prodotto per prodotto: che «XML fatture» comprenda le fatture ai pazienti non va dato per scontato.

## 2. Dati di spesa sanitaria per il Sistema Tessera Sanitaria (730 precompilato)

**Fonti non lette integralmente in questo passo.** Il portale ufficiale non è stato raggiunto (l'URL provato su `sistemats1.sanita.finanze.it` ha restituito HTTP 404). Riferimenti trovati come risultati di ricerca: D.M. 31/07/2015, allegato A, sulle modalità tecniche e il tracciato; specifiche dei servizi web sincroni (versione del 20/12/2020) e asincroni per la trasmissione dei dati di spesa.

Ciò che si può dire senza ricostruire il tracciato:
- I dati inviati al Sistema TS sono dati **fiscali per documento di spesa** (cittadino, documento, importi e tipo di spesa), non dati clinici.
- I codici di tipo spesa compaiono anche nell'API di AlfaDocs (`sistemaTsExpenseType`: `tk`, `tk2`, `fc`, `fv`, `sp`, `ad`, `as`, `sr`, `sr2`, `ct`, `pi`, `ic`, `aa`, `nn`), quindi alcuni gestionali li conservano accanto a fatture e incassi.
- Gli export «TS» citati nelle schede (es. Dento: `.txt` per XDENT, `.csv` per AlfaDocs, `.xlsx`; DrawDent: Excel per ANDI Brain) sono **tracciati di scambio verso altri programmi o intermediari**, non il tracciato ufficiale. Nessuno è documentato colonna per colonna.

**Verifica residua:** tracciato ufficiale vigente (XSD e disciplinare) dal portale Sistema TS, se servirà al passo 5. Per il passo 3 basta il punto essenziale: questi file non trasportano diario clinico, odontogramma, piani o immagini.

## 3. Uso nelle schede

Nelle matrici delle schede, «XML FatturaPA» e «export TS» valgono al massimo per la categoria **fatture e pagamenti** e, parzialmente, per le **anagrafiche** (dati del cessionario). Non coprono agenda, cartella, odontogramma, piani, immagini o consensi.
