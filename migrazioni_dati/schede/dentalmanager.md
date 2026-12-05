# DentalManager (THINKATIVE) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web `manager.dental`) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | THINKATIVE di Tartaglia Vincenzo, Apricena (FG), P.IVA IT02768660694 [D] |
| Prezzo | Unico piano annuale **€360 + IVA** (pagamento anticipato); prova di 30 giorni [D] |
| Hosting | Server europei (Francoforte), ISO 27001; backup automatici giornalieri [D] |
| Contratto | «Termini e Condizioni — Contratto di Prestazione dei Servizi DentalManager», **ultimo aggiornamento dicembre 2024**, pubblico [D] |

## 2. Prerequisiti
Abbonamento attivo («durante tutta la durata del contratto») [D]. Ruoli previsti: admin, dentista, assistente, receptionist [D]; chi possa esportare [N].

## 3. Procedura autonoma
- Termini §2.1: «Il FORNITORE offre al CLIENTE la possibilità di esportare i propri dati durante tutta la durata del contratto. Tali export vengono forniti in **formati file universali**» [D]. Menu, formati e categorie non sono specificati [N].
- FAQ: «Prima della cancellazione, potrai esportare tutti i tuoi dati in formati standard» [D].
- Export specifici: preventivi/piani di cura in **PDF**; fatture in **XML FatturaPA** [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Piani di cura, preventivi | PDF [D] |
| Fatture | XML FatturaPA [D] |
| Altre categorie (anagrafiche, agenda, cartella, odontogramma 2D/3D, pagamenti, immagini DICOM, consensi) | Export «in formati universali/standard» dichiarato [D]; dettaglio [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** e-mail, telefono e WhatsApp (info@dentalmanager.it, +39 345 239 4557) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. L'import in ingresso dal vecchio gestionale è incluso nell'abbonamento (non nella prova) [D].
- **(c) Necessità:** **non accertata**. I Termini §2.1 prevedono la *possibilità contrattuale* di esportare («Tali export vengono forniti in formati file universali») [D]. Non dicono se sia una funzione self-service o un export fornito dal fornitore. La FAQ («potrai esportare tutti i tuoi dati») suggerisce un'operazione dell'utente, ma non c'è una procedura documentata [N].

## 6. Costi e tempi
Export incluso nel servizio secondo i Termini [D]; tempi [N].

## 7. Condizioni pratiche
- Contratto annuale con rinnovo automatico; disdetta **con almeno 30 giorni di preavviso** rispetto alla scadenza (Termini §4.3). La FAQ della home dice invece «puoi disdire l'abbonamento in qualsiasi momento», con il servizio attivo fino a scadenza e senza rimborso [D] → **le due fonti non coincidono**.
- Insoluto: l'accesso può essere sospeso fino al pagamento (§3.3) [D].
- Dopo la prova senza abbonamento: dati conservati 30 giorni, poi eliminati (All. B) [D]. Sorte dei dati dopo la cessazione di un abbonamento pagato [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Termini e Condizioni (dicembre 2024; §2.1, §3, §4.3, §7.3, All. A–B) — https://www.dentalmanager.it/terms.html
- Home, prezzi e FAQ — https://www.dentalmanager.it/

**Verifiche necessarie:**
1. Prova di 30 giorni con i dati di prova precaricati: verificare menu, formati e completezza degli export (non svolta, richiede registrazione).
2. Domanda a THINKATIVE: «Quali "formati universali" usa l'export e quali entità copre (odontogramma, immagini DICOM, consensi firmati)? Per quanto tempo restano accessibili i dati dopo la cessazione?».

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** DentalManager (cloud, `manager.dental`), Italia · **Nessuna prova svolta**: la prova di 30 giorni richiede registrazione. Home e termini riletti il 2026-12-05; la sitemap non risponde.
> **Codici (legenda rivista il 2026-12-05, vedi [`03_formati.md` §2](../03_formati.md#2-metodo)):** ogni codice vale **per il percorso di estrazione** della riga o della colonna, non per l'applicazione.
> - **S-p**: campi documentati dal prodotto per quel percorso.
> - **S-std**: file dichiarato conforme a uno standard pubblico (FatturaPA, Sistema TS). Lo standard dice quali campi sono obbligatori o facoltativi, non quali il prodotto valorizza né se lo studio possa scaricare il file.
> - **C**: campione pubblico (fonte e versione indicate).
> - **D**: categoria dichiarata inclusa in quel percorso.
> - **Dg**: percorso dichiarato «completo» o «con tutti i dati» senza elenco; l'inclusione della categoria non è verificata.
> - **N·app**: dato presente nell'applicazione o nel database interno, contenuto dell'export non accertato.
> - **A**: assente da una specifica pubblicata.
> - **E**: esplicitamente esclusa.
> - **N**: non accertata.

### P3.1 Pacchetto e formato effettivo

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Export previsto dal contratto (Termini §2.1) | «possibilità di esportare i propri dati durante tutta la durata del contratto» | «formati file universali», non nominati | Termini (dicembre 2024) |
| Export prima della cancellazione | Dichiarazione FAQ | «tutti i tuoi dati in formati standard», non nominati | Home, FAQ |
| Piani di cura e preventivi | Documenti | **PDF** («Piani di cura con preventivi automatici e export PDF») | Home; Termini, allegato A |
| Fatture | Documenti fiscali | **XML FatturaPA** («Formato ufficiale per SDI»); integrazione Sistema TS. Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Home; Termini, allegato A |
| Backup giornaliero del fornitore | Copia di continuità | Non consegnata | Termini §2.1 |

### P3.2 Struttura interna documentata

- **S-std** solo per FatturaPA (lo standard, non i campi effettivamente valorizzati).
- Nessuno schema degli export «universali». Dal sito emerge il modello a video: «Odontogramma FDI con stato ogni dente», odontogramma 2D e 3D, «DICOM Viewer integrato» per panoramiche e immagini diagnostiche, cartelle «con storico, immagini diagnostiche, pianificazioni e firma digitale dei consensi», farmaci e terapie, ricerca per tessera sanitaria.

### P3.3 Contenuto per categoria

| Categoria | Export «universale» (Termini §2.1, FAQ) | PDF / XML | Evidenza |
|---|---|---|---|
| Anagrafiche | **Dg** | — | «tutti i tuoi dati in formati standard» (FAQ), formato N |
| Agenda | **Dg** | — | Idem |
| Anamnesi, diario, odontogramma | **Dg** | — | Idem. Odontogramma 2D/3D e FDI a video: **N·app**; rappresentazione nell'export N |
| Prestazioni, listini, piani, preventivi | **Dg** | PDF dei piani con preventivi **D** | «Piani di cura con preventivi automatici e export PDF» |
| Fatture, pagamenti, scadenze | **Dg** | XML FatturaPA **S-std** («Formato ufficiale per SDI»); download dei file per lo studio non descritto [N] | |
| Immagini | **Dg** | — | Viewer DICOM integrato: **N·app**. Non è noto se i file DICOM originali escano |
| Consensi e allegati | **Dg** | — | Firma digitale dei consensi a video: **N·app**; formato della firma nell'export N |

**Dg** discende da una frase generica del contratto e della FAQ, senza elenco di entità.

### P3.4 Collegamenti fra dati

Non documentati negli export. Nel modello interno: paziente → cartella (storico, immagini, piani, consensi) → odontogramma FDI per dente → preventivo → fattura.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Prova di 30 giorni con i dati dimostrativi precaricati (passo 4): menu di export, nomi dei «formati universali», entità, presenza di immagini DICOM e consensi firmati.
2. Domanda a THINKATIVE: l'export è self-service o lo produce il fornitore? Con quali formati e quale schema? Per quanto tempo restano accessibili i dati dopo la cessazione di un abbonamento pagato?

**Per dimostrare un limite effettivo:** nessuna categoria è esclusa. Un limite andrebbe dimostrato sull'export reale (punto 1).

**Fonti del passo 3 (2026-12-05):** https://www.dentalmanager.it/ ; https://www.dentalmanager.it/terms.html.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R22). Le evidenze dei passi 2 e 3 restano valide.

- La prova di 30 giorni richiede un account. Il 2026-12-05, inoltre, il sito `www.dentalmanager.it` ha chiuso la connessione.
- **Serve:** una decisione interna sull'account, poi sui dati dimostrativi precaricati o sul caso fittizio comune: menu di export, nomi dei «formati universali», entità, immagini DICOM e consensi firmati. Serve anche una risposta di THINKATIVE: export self-service o prodotto dal fornitore, formati e schema, accessibilità dei dati dopo la cessazione. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (Termini e Condizioni di dicembre 2024 e pagine `dentalmanager.it` letti integralmente; nessuna guida operativa sui menu né prova pratica eseguita, R22). Variante unica: **100% cloud SaaS** (`manager.dental`, hosting Francoforte).

### A. Ottenimento dei dati

- **Possibilità contrattuale con modalità non chiarita:** i Termini §2.1 prevedono che il fornitore offra «la possibilità di esportare i propri dati durante tutta la durata del contratto. Tali export vengono forniti in **formati file universali**» [D], ma non precisano se si tratti di una funzione self-service da interfaccia o di un export prodotto dal fornitore su richiesta. La FAQ («Prima della cancellazione, potrai esportare tutti i tuoi dati in formati standard») suggerisce un'operazione dell'utente, ma senza menu né procedura documentata [N].
- **Export specifici dichiarati:** piani di cura e preventivi in **PDF** [D]; fatture in **XML FatturaPA** («Formato ufficiale per SDI», download dei file per lo studio non descritto [N]).
- **Tempistiche e incongruenze contrattuali:** i Termini §4.3 fissano contratto annuale con rinnovo automatico e **preavviso di disdetta di 30 giorni**, in contrasto con la FAQ («puoi disdire in qualsiasi momento»). Inoltre, la conservazione di 30 giorni è documentata solo per la prova gratuita (All. B), mentre sorte e accessibilità dei dati dopo la cessazione di un abbonamento pagato sono ignote [N]. In caso di insoluto l'accesso può essere sospeso (§3.3).
- **Condizioni sconosciute:** ruoli abilitati (admin, dentista, assistente, receptionist), modalità reale (self-service o su richiesta), nomi dei «formati universali», schema, tempi e finestra post-cessazione.

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile** oltre la promessa generica (`Dg`: «formati file universali / standard» senza nomi di formato né elenco di entità).
- **Documenti consultabili certi:** solo PDF di piani di cura e preventivi (non dati strutturati).
- **Punti non verificati (`N·app`):** rappresentazione in uscita dell'odontogramma 2D/3D FDI, esportabilità dei file DICOM originali dal viewer integrato, formato e metadati della firma digitale dei consensi, download XML FatturaPA, pagamenti e collegamenti fra record.
- **Esclusioni vs non verificati:** nessuna categoria risulta esplicitamente esclusa; tutte le categorie dell'export «universale» restano **non verificate** (coperte solo da `Dg`).
- **Condizioni perché funzioni:** ispezionare l'export reale nella prova di 30 giorni (R22) per conoscere formati, entità e collegamenti.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) finché non sono noti nemmeno i nomi dei «formati file universali», la modalità di estrazione e l'inclusione di DICOM e consensi (R22).

### D. Autonomia del dentista

- **Autonomia documentata:** ambigua — la FAQ lascia intendere un export dell'utente prima della cancellazione, ma i Termini usano la forma «vengono forniti» e non esiste alcuna guida operativa.
- **Autonomia verificata operativamente:** **nessuna** (R22).
- **Percorso plausibile:** **percorso ancora non valutabile** prima di R22 (se la prova confermasse un export self-service completo in formati aperti standard, sarebbe plausibile un flusso guidato; oggi non è dimostrato).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento export | Modalità non chiarita nei Termini §2.1 (self-service o export fornito dal fornitore); incertezza su accesso post-cessazione | Vecchio fornitore (THINKATIVE) | **Non accertata** (dipende da R22) |
| Interpretazione e caricamento | Dipende integralmente dai formati verificati in R22 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verificare i formati reali, la copertura di tutte le categorie del caso fittizio 6.1 (in particolare odontogramma 2D/3D FDI, DICOM originali e consensi firmati digitalmente) e i collegamenti fra record e file.
- **Prova decisiva che può cambiare la valutazione (R22):** previa decisione interna, attivare la prova gratuita di 30 giorni per verificare menu, formati reali e contenuto dell'export sui dati precaricati / caso fittizio 6.1, insieme a una risposta scritta di THINKATIVE su self-service vs fornitore, schema e finestra di accesso dopo la cessazione di un abbonamento pagato.
