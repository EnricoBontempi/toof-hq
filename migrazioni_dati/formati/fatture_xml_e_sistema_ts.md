# Fatture XML (FatturaPA) e dati per il Sistema TS — nota trasversale (Passo 3)

**Consultazione:** 2026-12-05. **Perché questa nota:** quasi tutte le schede citano «XML fatture» o export «TS» come unico output documentato. Qui si descrive una volta sola che cosa contengono questi file **per norma**, e soprattutto che cosa **non** contengono, per non presentarli come sostituti dell'archivio clinico. Le schede rimandano qui e non ripetono il tracciato.

## 1. FatturaPA (fattura elettronica XML)

**Fonte primaria letta:** schema XSD `Schema_VFPR12_v1.2.4.xsd` (formato FatturaPA per privati, versione 1.2.4, namespace `http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2`), scaricato da https://www.fatturapa.gov.it/export/documenti/fatturapa/v1.5/Schema_VFPR12_v1.2.4.xsd. La pagina https://www.fatturapa.gov.it/it/norme-e-regole/documentazione-fattura-elettronica/formato-fatturapa/ pubblica anche le specifiche tecniche v1.5 e le versioni precedenti (1.2.2, 1.2.3).

**Tre livelli da non confondere** (validi per FatturaPA e per il Sistema TS):
1. **Schema dello standard.** Che cosa un file conforme *può* contenere, con elementi obbligatori e facoltativi.
2. **Funzione del prodotto.** Che il gestionale generi il file, lo invii (allo SdI, al Sistema TS, a un servizio del fornitore) o ne permetta il **download allo studio**. Sono tre cose diverse: generare o inviare non significa che lo studio riceva l'XML.
3. **File effettivamente prodotto.** Quali elementi facoltativi il prodotto valorizzi e con quali contenuti (per esempio un codice interno in `CodiceArticolo`). Si conosce solo da un campione, e nessuno è stato osservato in questo passo.

Nelle schede il codice **S-std** indica il livello 1; il livello 2 è scritto a parte; il livello 3 è sempre **N**.

Struttura rilevante per una migrazione (nomi esatti dello schema; molteplicità lette nell'XSD: «obbl.» = `minOccurs` 1, «fac.» = `minOccurs` 0):
- `FatturaElettronicaHeader` → `CessionarioCommittente` (obbl.) → `DatiAnagrafici` (obbl.) e `Sede` (obbl.).
  - In `DatiAnagrafici`, `Anagrafica` è obbligatoria (denominazione, oppure nome e cognome).
  - `CodiceFiscale` e `IdFiscaleIVA` sono entrambi facoltativi nell'XSD: la regola che ne richieda almeno uno sta nelle specifiche tecniche, non nello schema. Che il codice fiscale del paziente ci sia va quindi verificato sul file.
- `FatturaElettronicaBody` → `DatiGenerali/DatiGeneraliDocumento`:
  - obbligatori `TipoDocumento` (TD01…TD29), `Divisa`, `Data`, `Numero`;
  - facoltativi `DatiBollo`, `ImportoTotaleDocumento`, `Causale`.
- `DatiBeniServizi/DettaglioLinee` (almeno una riga):
  - obbligatori `NumeroLinea`, `Descrizione`, `PrezzoUnitario`, `PrezzoTotale`, `AliquotaIVA`;
  - facoltativi `CodiceArticolo` (`CodiceTipo`, `CodiceValore`), `Quantita`, `ScontoMaggiorazione`, `Natura`, `AltriDatiGestionali`;
  - `DatiRiepilogo` obbligatorio.
- `DatiPagamento` (**facoltativo**, ripetibile) → `DettaglioPagamento`:
  - obbligatori, se il blocco è presente, `ModalitaPagamento` e `ImportoPagamento`;
  - facoltativi `DataScadenzaPagamento`, `IBAN`…
- `Allegati` (**facoltativo**): `NomeAttachment`, `Attachment` (base64) obbligatori se presente; `FormatoAttachment` facoltativo.

**Che cosa un file FatturaPA non contiene (per schema):** nessun identificativo interno del gestionale (paziente, piano di cura, prestazione, appuntamento); nessun elemento per dente, superficie, stato della prestazione o dato clinico. Una prestazione compare solo come riga testuale (`Descrizione`), eventualmente con un codice libero in `CodiceArticolo`. Gli incassi effettivi non sono registrati: `DatiPagamento` descrive le condizioni e le scadenze di pagamento, non le transazioni avvenute. Il collegamento al paziente passa solo dal codice fiscale o dal nominativo del cessionario.

**Limite di copertura per gli studi dentistici (fonti secondarie, non verificate sul testo normativo):** per le prestazioni sanitarie rese a **persone fisiche** vige il divieto di emissione tramite SdI (art. 10-bis D.L. 119/2018). Secondo le fonti di stampa specializzata consultate come risultati di ricerca, con il D.Lgs. 81/2025 (in vigore dal 13/06/2025) il divieto è passato **a regime**: https://www.ecnews.it/fiscale/?p=150125, https://www.mysolution.it/fisco/informazioni/news/2026/01/13/prestazioni-sanitarie-a-regime-il-divieto-di-fatturazione-elettronica-ai-privati/, https://www.ipsoa.it/documents/quotidiano/2025/06/09/prestazioni-sanitarie-divieto-fatturazione-elettronica-regime. Conseguenza: i file FatturaPA **transitati dallo SdI** riguardano soprattutto fatture verso imprese ed enti e fatture passive. Un gestionale può comunque generare XML per le fatture ai pazienti (AlfaDocs lo dichiara, vedi [`alfadocs.md`](alfadocs.md) §3), ma questo va verificato prodotto per prodotto: che «XML fatture» comprenda le fatture ai pazienti non va dato per scontato, né che lo studio possa scaricarle.

## 2. Dati di spesa sanitaria per il Sistema Tessera Sanitaria (730 precompilato)

**Fonti primarie lette (2026-12-05, aggiornamento dopo la consegna):**
- Specifica «730 Spese Sanitarie — WS Asincrono — Invio dati di spesa sanitaria», versione 2.5 del 20/12/2020, 22 pagine, letta integralmente. Link dalla pagina https://sistemats1.sanita.finanze.it/portale/spese-sanitarie/documenti-e-specifiche-tecniche-strumenti-per-lo-sviluppo
- Kit di sviluppo ufficiale `kit730P_ver_20240214.zip`, dalla stessa pagina. Letti: `LEGGIMI.txt`, `changeLog.txt`, lo schema del file inviato `ValidatoreXml/730_precompilata.xsd` (identico a `TracciatiWS/WS_AsincronoInvioDati730/schemaFileAllegatoInvio/730_precompilata.xsd`), gli schemi dei servizi di interrogazione (`WS_Interrogazioni/*_schema.xsd`), la specifica delle ricevute del 16/11/2015 (§3.5, CSV degli errori) e l'esempio ufficiale `EsempiFileXmlInvioAsincrono/medico.xml`.
- I progetti SoapUI e i file `UtenzeTest*.txt` del kit contengono utenze per l'ambiente di test: non sono stati riportati.
- «Istruzioni operative medici e odontoiatri» (ver. 2.0, 18/12/2015), dalla pagina `…/documenti-e-specifiche-tecniche-utilizzo-dei-servizi`. È un documento procedurale (accreditamento, applicazione web, delega) e non aggiunge campi.
- Il testo del D.M. 31/07/2015 non è stato riletto: il tracciato viene dalle specifiche e dall'XSD.

**Modalità di invio (specifica §1, §4.5):** il file XML si invia in uno zip di massimo 5 MB tramite SOAP/MTOM (servizio asincrono). In alternativa si invia un documento per chiamata (servizio sincrono) o si inseriscono i dati nella pagina web del Sistema TS.

**Struttura del file inviato (nomi esatti dell'XSD `730_precompilata.xsd`).** Per ogni elemento sono indicati l'obbligatorietà nell'XSD e, se diversa, la regola della specifica (colonna O/F delle tabelle §1.1):

| Elemento | XSD | Specifica | Note |
|---|---|---|---|
| `precompilata` → `opzionale1-3` | fac. | — | Riservati a usi futuri |
| `proprietario` → `cfProprietario` | fac. | O per il professionista (odontoiatra compreso); per una struttura servono anche `codiceRegione`, `codiceAsl`, `codiceSSA` | Cifrato |
| `documentoSpesa` | obbl., ripetibile | — | |
| `idSpesa` → `pIva`, `dataEmissione`, `numDocumentoFiscale` (`dispositivo`, `numDocumento`) | obbl. | O | Identifica il documento fiscale |
| `dataPagamento` | obbl. | O | |
| `flagPagamentoAnticipato` | fac. | F, obbligatorio se il pagamento precede l'emissione | |
| `flagOperazione` | obbl. | O | `I` inserimento, `V` variazione, `R` rimborso, `C` cancellazione |
| `idRimborso` | fac. | Obbligatorio solo con `R` | |
| `cfCittadino` | fac. | O/F: deve essere **assente** se `flagOpposizione` = 1 | Cifrato |
| `pagamentoTracciato` | fac. | O dal 1/1/2020, salvo eccezioni (TK, FC, AD, FV, strutture pubbliche o accreditate) | `SI`/`NO` |
| `tipoDocumento` | fac. | O | `F` fattura, `D` documento commerciale |
| `flagOpposizione` | fac. | O/F; assente o `0` = nessuna opposizione | `0`/`1` |
| `voceSpesa` → `tipoSpesa`, `importo` | obbl., ripetibile | O | `tipoSpesa`: `TK`, `FC`, `FV`, `AS`, `AD`, `SR`, `CT`, `PI`, `IC`, `AA`, `SV`, `SP` |
| `voceSpesa` → `flagTipoSpesa` | fac. | F | `1` ticket di pronto soccorso (TK), `2` visita intramoenia (SR) |
| `voceSpesa` → `aliquotaIVA` o `naturaIVA` | scelta facoltativa | O/F, uno in alternativa all'altro | |

Il `changeLog.txt` del kit data al 18/12/2020 l'aggiunta di `pagamentoTracciato`, `tipoDocumento`, `flagOpposizione`, `aliquotaIVA` e `naturaIVA`. Quali elementi facoltativi un dato gestionale valorizzi non è accertato per nessun prodotto.

**Cifratura:** secondo `LEGGIMI.txt` e la specifica, i codici fiscali (`cfProprietario`, `cfCittadino`) e il pincode si cifrano con il certificato pubblico `SanitelCF.cer` fornito nel kit. Inferenza [I]: un file TS conservato dal gestionale così come è stato inviato non permette di risalire al codice fiscale del paziente senza la chiave privata del Sistema TS. Come fonte del codice fiscale non è quindi utilizzabile [I]. Potrebbe esserlo solo un'eventuale copia in chiaro tenuta dal gestionale, la cui esistenza non è documentata per nessun prodotto.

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

**Che cosa offrono i prodotti per il Sistema TS** (dalle schede; livello 2 sopra):

| Funzione documentata | Prodotti | File TS per lo studio |
|---|---|---|
| Download degli XML inviati («Scarica i file XML inviati per archiviazione») | Odontia | **Documentato** [D]; contenuto conforme allo standard **S-std**; campi facoltativi valorizzati N |
| Invio diretto o tramite servizio, senza download documentato | DENTIX (servizio web asincrono), FACILE.net (invio sincrono), TGSpeedy (invio diretto, ricevuta PDF), DrawDent Cloud (ricevute dei protocolli), Open Kanino, Hydradent, GipoDental, UNO, MIND, Dentus, DentalManager | **N**: l'invio non equivale alla disponibilità dell'XML |
| Tracciati di scambio verso altri programmi o intermediari | Dento (`.txt` per XDENT, `.csv` per AlfaDocs, Excel), DrawDent Desktop (Excel per ANDI Brain) | File per lo studio **D**, ma **non** nel tracciato ufficiale; colonne non documentate |
| Codici TS memorizzati accanto alle fatture | AlfaDocs (API, `sistemaTsExpenseType`) | Non è un file TS: è un campo dell'API (**S-p**) |

**Esito per il passo 3:** lo schema ufficiale è documentato (**S-std**). Conferma il punto essenziale: un file TS trasporta solo dati fiscali per documento di spesa, con codici fiscali cifrati. Non trasporta diario clinico, odontogramma, piani, immagini o anagrafiche in chiaro. Che uno studio possa ottenere quel file dal proprio gestionale è documentato solo per Odontia.

## 3. Uso nelle schede

- «XML FatturaPA» e «XML TS» valgono al massimo per la categoria **fatture e pagamenti** e, parzialmente, per le **anagrafiche**: solo dati del cessionario, con codice fiscale facoltativo nell'XSD; nel TS cifrato. Non coprono agenda, cartella, odontogramma, piani, immagini o consensi.
- Il codice **S-std** descrive lo standard. Si scrive accanto alla funzione documentata del prodotto: generazione, invio, download per lo studio o per il commercialista. Dove il download non è documentato, la scheda lo dice ([N]).
- Nessuna scheda può affermare che un campo facoltativo sia valorizzato: per tutti i prodotti il contenuto effettivo del file è **N** finché non si osserva un campione (passo 4).
