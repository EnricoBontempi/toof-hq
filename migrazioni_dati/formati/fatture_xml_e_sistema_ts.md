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

**Fonti primarie lette (2026-12-05, aggiornamento dopo la consegna):**
- Specifica «730 Spese Sanitarie — WS Asincrono — Invio dati di spesa sanitaria», versione 2.5 del 20/12/2020, 22 pagine, letta integralmente. Link dalla pagina https://sistemats1.sanita.finanze.it/portale/spese-sanitarie/documenti-e-specifiche-tecniche-strumenti-per-lo-sviluppo
- Kit di sviluppo ufficiale `kit730P_ver_20240214.zip`, dalla stessa pagina. Letti: `LEGGIMI.txt`, `changeLog.txt`, lo schema del file inviato `ValidatoreXml/730_precompilata.xsd` (identico a `TracciatiWS/WS_AsincronoInvioDati730/schemaFileAllegatoInvio/730_precompilata.xsd`), gli schemi dei servizi di interrogazione (`WS_Interrogazioni/*_schema.xsd`), la specifica delle ricevute del 16/11/2015 (§3.5, CSV degli errori) e l'esempio ufficiale `EsempiFileXmlInvioAsincrono/medico.xml`.
- I progetti SoapUI e i file `UtenzeTest*.txt` del kit contengono utenze per l'ambiente di test: non sono stati riportati.
- «Istruzioni operative medici e odontoiatri» (ver. 2.0, 18/12/2015), dalla pagina `…/documenti-e-specifiche-tecniche-utilizzo-dei-servizi`. È un documento procedurale (accreditamento, applicazione web, delega) e non aggiunge campi.
- Il testo del D.M. 31/07/2015 non è stato riletto: il tracciato viene dalle specifiche e dall'XSD.

**Modalità di invio (specifica §1, §4.5):** il file XML si invia in uno zip di massimo 5 MB tramite SOAP/MTOM (servizio asincrono). In alternativa si invia un documento per chiamata (servizio sincrono) o si inseriscono i dati nella pagina web del Sistema TS.

**Struttura del file inviato (nomi esatti dell'XSD `730_precompilata.xsd`):**
- Radice `precompilata`, con `opzionale1-3` riservati a usi futuri, un `proprietario` e `documentoSpesa` ripetibile (`maxOccurs="unbounded"`).
- `proprietario`:
  - per una struttura: `codiceRegione`, `codiceAsl`, `codiceSSA`, `cfProprietario`;
  - per un professionista, odontoiatra compreso: solo `cfProprietario`, cifrato.
- `documentoSpesa` contiene:
  - `idSpesa`, cioè `idDocumentoFiscale`: `pIva`, `dataEmissione`, `numDocumentoFiscale` (`dispositivo`, `numDocumento`);
  - `dataPagamento`, `flagPagamentoAnticipato`;
  - `flagOperazione` (`I` inserimento, `V` variazione, `R` rimborso, `C` cancellazione);
  - `cfCittadino`, cifrato: secondo la specifica deve essere assente se `flagOpposizione` vale `1`;
  - `pagamentoTracciato` (`SI`/`NO`) e `tipoDocumento` (`F` fattura, `D` documento commerciale);
  - `flagOpposizione` (`0`/`1`);
  - una o più `voceSpesa`, ciascuna con `tipoSpesa`, `flagTipoSpesa` (`1` per ticket di pronto soccorso con TK, `2` per visita intramoenia con SR), `importo` e, in alternativa fra loro, `aliquotaIVA` o `naturaIVA`;
  - `idRimborso`, obbligatorio solo con l'operazione `R`.
- Valori ammessi per `tipoSpesa` nell'XSD: `TK`, `FC`, `FV`, `AS`, `AD`, `SR`, `CT`, `PI`, `IC`, `AA`, `SV`, `SP`.
- Il `changeLog.txt` del kit data al 18/12/2020 l'aggiunta di `pagamentoTracciato`, `tipoDocumento`, `flagOpposizione`, `aliquotaIVA` e `naturaIVA`.

**Cifratura:** secondo `LEGGIMI.txt` e la specifica, i codici fiscali (`cfProprietario`, `cfCittadino`) e il pincode si cifrano con il certificato pubblico `SanitelCF.cer` fornito nel kit. Inferenza [I]: un file TS conservato dal gestionale così come è stato inviato non permette di risalire al codice fiscale del paziente senza la chiave privata del Sistema TS. Come fonte di anagrafiche è quindi inutilizzabile. Lo è solo l'eventuale copia in chiaro tenuta dal gestionale, da verificare prodotto per prodotto.

**Che cosa il tracciato non contiene (per schema):**
- nessun nome, indirizzo o recapito del paziente;
- nessuna descrizione della prestazione, solo il codice `tipoSpesa` (per l'odontoiatria di norma `SR`, [I]);
- nessun dente, piano, diagnosi, appuntamento, immagine o identificativo interno del gestionale;
- un documento di spesa si ricollega a una fattura solo tramite `pIva` + `dataEmissione` + `numDocumento`.

**Servizi di ritorno verso chi invia (dagli XSD del kit):**
- `InterrogazionePuntuale730`: restituisce, per un singolo documento, protocollo, date, totali per `tipoSpesa` ed errori.
- `ReportMensile730`: restituisce un `fileCSV` per `annoMese` e `tipoEstrazione`. Le colonne di questo CSV e i valori di `tipoEstrazione` **non sono descritti** nei file del kit letti [N].
- Il CSV di dettaglio errori ha colonne documentate (specifica ricevute §3.5): CF proprietario, codici struttura, partita IVA, data emissione, dispositivo, numero documento, tipo spesa, codice e descrizione errore.

**Confronto con l'API di AlfaDocs:**
- I codici `sistemaTsExpenseType` (`tk`, `tk2`, `fc`, `fv`, `sp`, `ad`, `as`, `sr`, `sr2`, `ct`, `pi`, `ic`, `aa`, `nn`) coincidono con i `tipoSpesa` dell'XSD. Inferenza [I]: `tk2` e `sr2` sembrano codificare il `flagTipoSpesa`, e `nn` non ha corrispondenti nell'XSD (forse «non inviare»). Il significato va confermato sulla documentazione AlfaDocs.
- `SV` (spese veterinarie) non compare fra i codici AlfaDocs. È coerente con un gestionale dentale [I].

**Export «TS» citati nelle schede:** quelli di Dento (`.txt` per XDENT, `.csv` per AlfaDocs, `.xlsx`) e DrawDent (Excel per ANDI Brain) restano **tracciati di scambio verso altri programmi o intermediari**. Non coincidono con il tracciato ufficiale e nessuno è documentato colonna per colonna.

**Esito per il passo 3:** il tracciato ufficiale è ora documentato a livello di schema (**S**). Conferma il punto essenziale: i file TS trasportano solo dati fiscali per documento di spesa, con codici fiscali cifrati. Non trasportano diario clinico, odontogramma, piani, immagini o anagrafiche in chiaro.

## 3. Uso nelle schede

Nelle matrici delle schede, «XML FatturaPA» e «export TS» valgono al massimo per la categoria **fatture e pagamenti** e, parzialmente, per le **anagrafiche** (dati del cessionario). Non coprono agenda, cartella, odontogramma, piani, immagini o consensi.
