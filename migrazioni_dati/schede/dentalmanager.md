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
> **Codici:** **S** campi o schema documentati · **C** campione pubblico · **D** dichiarata inclusa senza struttura · **A** assente da una specifica pubblicata · **E** esplicitamente esclusa · **N** non accertata.

### P3.1 Pacchetto e formato effettivo

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Export previsto dal contratto (Termini §2.1) | «possibilità di esportare i propri dati durante tutta la durata del contratto» | «formati file universali», non nominati | Termini (dicembre 2024) |
| Export prima della cancellazione | Dichiarazione FAQ | «tutti i tuoi dati in formati standard», non nominati | Home, FAQ |
| Piani di cura e preventivi | Documenti | **PDF** («Piani di cura con preventivi automatici e export PDF») | Home; Termini, allegato A |
| Fatture | Documenti fiscali | **XML FatturaPA** («Formato ufficiale per SDI»); integrazione Sistema TS. Vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md) | Home; Termini, allegato A |
| Backup giornaliero del fornitore | Copia di continuità | Non consegnata | Termini §2.1 |

### P3.2 Struttura interna documentata

- **S** solo per FatturaPA.
- Nessuno schema degli export «universali». Dal sito emerge il modello a video: «Odontogramma FDI con stato ogni dente», odontogramma 2D e 3D, «DICOM Viewer integrato» per panoramiche e immagini diagnostiche, cartelle «con storico, immagini diagnostiche, pianificazioni e firma digitale dei consensi», farmaci e terapie, ricerca per tessera sanitaria.

### P3.3 Contenuto per categoria

| Categoria | Codice | Evidenza |
|---|---|---|
| Anagrafiche | **D** | «tutti i tuoi dati in formati standard» (FAQ), formato N |
| Agenda | **D** | Idem |
| Anamnesi, diario, odontogramma | **D** | Idem. Rappresentazione dell'odontogramma 2D/3D nell'export: N |
| Prestazioni, listini, piani, preventivi | **D** + PDF | PDF dei piani e preventivi; dati strutturati secondo la FAQ |
| Fatture, pagamenti, scadenze | **S** (FatturaPA) + **D** | |
| Immagini | **D** | Generico «tutti i tuoi dati». Non è noto se i file DICOM originali siano inclusi |
| Consensi e allegati | **D** | Idem. Formato della firma digitale dei consensi: N |

Il codice **D** discende da una frase generica del contratto e della FAQ. Non ci sono elenchi di entità.

### P3.4 Collegamenti fra dati

Non documentati negli export. Nel modello interno: paziente → cartella (storico, immagini, piani, consensi) → odontogramma FDI per dente → preventivo → fattura.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Prova di 30 giorni con i dati dimostrativi precaricati (passo 4): menu di export, nomi dei «formati universali», entità, presenza di immagini DICOM e consensi firmati.
2. Domanda a THINKATIVE: l'export è self-service o lo produce il fornitore? Con quali formati e quale schema? Per quanto tempo restano accessibili i dati dopo la cessazione di un abbonamento pagato?

**Per dimostrare un limite effettivo:** nessuna categoria è esclusa. Un limite andrebbe dimostrato sull'export reale (punto 1).

**Fonti del passo 3 (2026-12-05):** https://www.dentalmanager.it/ ; https://www.dentalmanager.it/terms.html.
