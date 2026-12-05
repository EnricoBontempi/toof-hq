# Deskvibe Dental AI Suite (Proactive Lab AI) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web + App Studio + App Pazienti) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | **PROACTIVE LAB AI LLC**, Albuquerque, New Mexico (USA), EIN 41-3610949, con un rappresentante UE ex art. 27 GDPR [D]. Risolve la lacuna del censimento sulla ragione sociale |
| Prezzo | Piano Studio €408/mese con fatturazione annuale (€490 mensile); Studio Pro €575/mese annuale (€690 mensile), IVA esclusa [D] |
| Hosting | Data center in Germania (Francoforte); cifratura AES-256 a riposo; backup automatici [D] |
| Contratto | I «Termini di Servizio completi relativi all'utilizzo della piattaforma SaaS… sono forniti separatamente… all'interno della dashboard o in fase di onboarding» [D] → **non pubblici**. Sul sito ci sono solo i termini e la privacy del sito web (31/07/2026) |

## 2. Prerequisiti
[N]. Non c'è documentazione pubblica su ruoli e permessi per l'export.

## 3. Procedura autonoma
Nessuna esportazione completa self-service è documentata. Export **parziali** dichiarati (menu esatti [N]):
- Contabilità: «Export in partita doppia per il commercialista» e «export per Profis, TeamSystem e Wolters Kluwer» [D].
- «Export radiologico per gli Enti» (registro radiografico) [D].
- Provvigioni: export per il consulente del lavoro [D].
- Privacy: «Export tracciato flussi dati» per il registro dei trattamenti. Riguarda la mappa dei flussi, non i dati dei pazienti [I].
- Integrazioni «via API, Google Sheets e Google Calendar» compaiono in una tabella comparativa della piattaforma [D]; portata e documentazione delle API [N].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Contabilità, provvigioni | Export per software contabili [D]; formato [N] |
| Registro radiologico | Export per gli enti [D]; formato [N] |
| Anagrafiche, agenda, cartella, odontogramma, piani, preventivi, documenti firmati, immagini | [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** `hello@deskvibe.ai`; assistenza specialistica e prioritaria nel piano Studio Pro [D].
- **(b) Estrazione in uscita:** documentata solo nella **garanzia dei 90 giorni**: in caso di recesso nei primi 3 mesi, rimborso e «assistenza specialistica per ri-esportare tutti i tuoi dati in formato aperto e strutturato» [D]; formato [N]. Dopo i 90 giorni non è descritta [N]. «Piano mensile senza vincoli e dati sempre tuoi» è una dichiarazione commerciale senza procedura [D].
- **(c) Necessità:** **non accertata**. Mancano i ToS SaaS e la documentazione di un eventuale export clinico self-service [N]. La migrazione in ingresso gestita dal team («Non ti chiediamo di esportare nulla da solo») riguarda l'ingresso, non l'uscita [D].

## 6. Costi e tempi
- Riesportazione inclusa nella garanzia dei 90 giorni [D]; tempi [N].
- Fuori garanzia: [N].

## 7. Condizioni pratiche
- Piano mensile «senza vincoli»; annuale con garanzia 90 giorni (rimborso dei mesi non goduti + riesportazione assistita) [D].
- Fornitore extra-UE (USA). Il dato è in Germania [D]. ToS e DPA non pubblici [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Home (funzioni, migrazione, garanzia) — https://www.deskvibe.ai/
- Prezzi (garanzia e riesportazione) — https://www.deskvibe.ai/prezzi
- Piattaforma (integrazioni, conformità) — https://www.deskvibe.ai/piattaforma
- Termini del sito (31/07/2026) — https://www.deskvibe.ai/terms
- Privacy del sito (31/07/2026) — https://www.deskvibe.ai/privacy

**Verifiche necessarie:**
1. Copia dei Termini di Servizio SaaS e del DPA (clausole su export, cessazione, cancellazione).
2. Domanda a Proactive Lab AI: «Esiste un export self-service completo (anagrafiche, agenda, cartella/odontogramma, piani/preventivi, fatture, incassi, documenti firmati, immagini)? Quale "formato aperto e strutturato" usate per la riesportazione? Vale anche dopo i 90 giorni? Le API sono documentate e quali entità espongono?».
3. Prova di 7 giorni (attivata «previa verifica del nostro team»): non svolta.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Deskvibe Dental AI Suite (cloud), Italia; fornitore statunitense · **Nessuna prova svolta.** Host `www.deskvibe.ai` aggiunto all'ambiente di ricerca il 2026-12-05. **Avvertenza sul metodo:** i termini del sito vietano di «Utilizzare sistemi automatizzati (bot, scraper, crawler) per estrarre dati dal sito». Sono state lette con un client automatico una dozzina di pagine pubbliche (home, prezzi, piattaforma, termini, fair use, sette articoli «risorse»), senza aggirare protezioni. Dopo aver letto quella clausola non è stata scaricata altra pagina. Eventuali letture future vanno fatte a mano o chieste al fornitore.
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

Non è documentato un pacchetto complessivo self-service. I percorsi dichiarati sono:

| Percorso | Natura | Formato dichiarato | Evidenza |
|---|---|---|---|
| «Riesportazione dati assistita» | Servizio del fornitore, legato alla **garanzia dei 90 giorni** | «formato aperto» / «formato aperto e strutturato», senza nome (CSV, XML, JSON…) | Home, prezzi, piattaforma |
| «1 Click: Export in partita doppia per il commercialista»; «export per Profis, TeamSystem e Wolters Kluwer» | Contabilità | Tracciati per software contabili, non descritti | Home |
| Provvigioni | Export per il consulente del lavoro | Non indicato | Home |
| «Export radiologico per gli Enti» | Registro radiografico (art. 168 D.Lgs. 101/2020) | Non indicato | Prezzi; articolo sul registro radiografico |
| Vibe Mentor (agente conversazionale) | Report generati su richiesta | «report Excel sui tuoi dati», «Report PDF mensile», esempio: «report Excel dei top 20 clienti per fatturato» | Piattaforma |
| «Integrazioni esterne via API, Google Sheets e Google Calendar» | Integrazioni | API non documentate pubblicamente | Piattaforma |
| «Export tracciato flussi dati» | Report per il registro dei trattamenti (art. 30 GDPR) | Mappa dei flussi, **non dati dei pazienti** | Home |
| App Pazienti | Download per il paziente | Fatture e riepilogo spese sanitarie del singolo paziente | Home |

I report di un agente AI sono estrazioni ad hoc. Non sono un tracciato stabile né un export completo, e non vanno considerati un percorso di migrazione senza verificare completezza e ripetibilità [I].

### P3.2 Struttura interna documentata

Nessun tracciato, schema o campione. Dal sito emerge il modello dei dati (dichiarazioni commerciali):
- 10 moduli clinici: anamnesi, «diario clinico strutturato in formato SOAP», odontogramma grafico, parodontale, impianti e protesi, ortodonzia, prevenzione e igiene, registro anestesie e altri;
- «Odontogramma FDI Interattivo», con le sigle delle prestazioni;
- cure eseguite «con firma automatica del medico attivo»; bozze bloccate fino all'approvazione;
- «ogni lastra endorale, panoramica o CBCT viene associata al paziente con i **riferimenti DICOM**»;
- firma elettronica «FOCA/OTP» di anamnesi, consensi e piani di cura;
- prescrizioni al laboratorio in PDF con arcata FDI.

### P3.3 Contenuto per categoria

| Categoria | Codice | Evidenza |
|---|---|---|
| Anagrafiche | **N** | Nessun export self-service citato; riesportazione assistita solo in garanzia |
| Agenda | **D** parziale | Sincronizzazione con Google Calendar dichiarata nella piattaforma (contenuto e direzione N) |
| Anamnesi, diario, odontogramma | **N** | Nessun export citato |
| Prestazioni, listini, piani, preventivi | **N** | Nessun export citato |
| Fatture, pagamenti, scadenze | **D** | Export contabili (partita doppia, Profis, TeamSystem, Wolters Kluwer), formato N; fatture fornitori acquisite da XML (ingresso) |
| Immagini | **N** | Nel modello interno le immagini sono «associate» con riferimenti DICOM: non è chiaro se le immagini stiano nella piattaforma o restino nell'archivio radiografico dello studio |
| Consensi e allegati | **N** | Documenti firmati con OTP nell'«Area Documentale»; export N |

Riesportazione assistita (solo nei primi 90 giorni): per **contenuto** il fornitore dichiara «tutti i tuoi dati» → **Dg** per ogni categoria, in quel percorso e in quella finestra. Formato e categorie effettive [N]. Il modello clinico descritto in P3.2 (SOAP, FDI, riferimenti DICOM, firme OTP) è **N·app**.

### P3.4 Collegamenti fra dati

Non documentati negli export. Nel modello interno: paziente → odontogramma (FDI) → piano di cura → cure eseguite (firma del medico) → fattura e magazzino; lastre → paziente tramite riferimenti DICOM.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Termini di Servizio SaaS e DPA (consegnati all'onboarding): clausole su export e restituzione dopo i 90 giorni.
2. Risposta scritta del fornitore: che cosa è il «formato aperto e strutturato» (nome del formato, elenco delle entità)? È disponibile anche dopo i 90 giorni e da soli? Le API sono documentate? Le immagini sono archiviate nella piattaforma o solo referenziate?

**Per dimostrare un limite effettivo:** l'unico limite che si può già formulare è temporale. Il solo export completo descritto (la riesportazione assistita) è legato alla garanzia dei 90 giorni, e oltre quel periodo non è descritto alcun percorso. Il punto 1 serve a confermare o smentire questo limite: oggi è un'**assenza di documentazione**, non un'esclusione.

**Fonti del passo 3 (2026-12-05):** https://www.deskvibe.ai/ ; https://www.deskvibe.ai/prezzi ; https://www.deskvibe.ai/piattaforma ; https://www.deskvibe.ai/terms ; https://www.deskvibe.ai/risorse/cambiare-gestionale-dentale-migrazione-dati ; …/risorse/cartella-clinica-odontoiatrica-digitale ; …/risorse/consensi-anamnesi-digitali-firma ; …/risorse/odontogramma-digitale ; …/risorse/registro-radiografico-art-168-studi-dentistici ; …/risorse/contabilita-studio-dentistico ; …/risorse/piano-di-cura-digitale-preventivi.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R19). Le evidenze dei passi 2 e 3 restano valide.

- Serve un account, e i termini del servizio vietano l'accesso automatico: nessuna prova.
- **Serve:** Termini SaaS e DPA (consegnati all'onboarding) e una risposta scritta del fornitore. Domande: nome del «formato aperto e strutturato» ed elenco delle entità; disponibilità dopo i 90 giorni e in autonomia; documentazione delle API; inclusione delle immagini. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (pagine pubbliche `deskvibe.ai` lette; ToS SaaS e DPA non pubblici, consegnati solo all'onboarding; nessuna prova pratica eseguita per necessità di account e divieto di automazione nei termini del sito, R19). Variante unica: **100% cloud SaaS** (hosting Francoforte, fornitore statunitense *Proactive Lab AI LLC*).

### A. Ottenimento dei dati

- **Archivio completo:** nessun export completo self-service è documentato. L'unico percorso di estrazione completa descritto pubblicamente è la **«riesportazione dati assistita in formato aperto e strutturato»** erogata dal fornitore, ma legata esclusivamente alla **garanzia dei 90 giorni** (recesso nei primi 3 mesi) [D]. Oltre i 90 giorni non è documentato alcun percorso pubblico perché i **Termini di Servizio SaaS e il DPA non sono pubblici** (forniti in dashboard/onboarding).
- **Export parziali dichiarati (menu e formati [N]):** export contabili in partita doppia (Profis, TeamSystem, Wolters Kluwer), registro radiologico per gli enti (D.Lgs. 101/2020), provvigioni per il consulente del lavoro, sync Google Calendar; integrazioni «via API, Google Sheets e Google Calendar» citate ma **API non documentate pubblicamente**. I report Excel/PDF dell'agente AI *Vibe Mentor* sono estrazioni ad hoc non strutturate né garantite complete [I].
- **Condizioni sconosciute:** ruoli/permessi, formato reale della riesportazione, disponibilità e costi oltre i 90 giorni, documentazione API, se le immagini siano archiviate nella piattaforma o solo referenziate (DICOM).

### B. Possibilità di trasferimento

- **Archivio completo:** **non valutabile.** Nella garanzia dei 90 giorni la riesportazione è coperta solo da una promessa generica (`Dg`: «tutti i tuoi dati in formato aperto e strutturato», senza nominare il formato né elencare le entità); oltre i 90 giorni manca qualsiasi evidenza.
- **Export parziali documentati:** riguardano solo contabilità, registro radiologico normativo, provvigioni e Google Calendar (direzione e contenuto N). Nessuna categoria clinica (diario SOAP, odontogramma FDI, piani, firme mediche e FOCA/OTP) ha un export autonomo documentato.
- **Immagini:** la documentazione parla di associazione tramite «riferimenti DICOM», lasciando non accertato se i file immagine risiedano in Deskvibe o nell'archivio radiografico locale dello studio [N].
- **Esclusioni vs non verificati:** nessuna categoria risulta tecnicamente esclusa; l'unico limite già visibile nella documentazione pubblica è **temporale** (riesportazione assistita citata solo nei primi 90 giorni). Tutto il resto è **non verificato** [N].

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) prima di R19.
- **Ostacoli concreti già emersi:** assenza di specifica sul «formato aperto e strutturato»; API non documentate pubblicamente; incertezza contrattuale (ToS SaaS e DPA non pubblici, fornitore extra-UE); modello clinico ricco (10 moduli clinici, diario SOAP, odontogramma FDI, firme FOCA/OTP) senza tracciati in uscita; ambiguità sulla residenza fisica delle immagini DICOM.

### D. Autonomia del dentista

- **Autonomia documentata:** limitata a export parziali contabili/normativi e sync calendario; per la riesportazione completa nei primi 90 giorni è previsto esplicitamente un servizio **assistito dal fornitore**.
- **Autonomia verificata operativamente:** **nessuna** (R19).
- **Percorso plausibile:** entro i primi 90 giorni, **richiesta al vecchio fornitore (riesportazione assistita)** seguita da un caricamento oggi **non valutabile** (formato ignoto); oltre i 90 giorni, **percorso ancora non valutabile** fino a lettura di ToS/DPA e risposta del fornitore.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Riesportazione completa (primi 90 giorni) | Estrazione in formato aperto e strutturato prevista dalla garanzia | Vecchio fornitore (Proactive Lab AI) | **Documentata come via prevista** nella garanzia 90 giorni |
| Ottenimento dati (oltre i 90 giorni) | Assenza di export self-service documentato e ToS SaaS non pubblici | Vecchio fornitore | **Non accertata** (dipende da ToS/DPA e da eventuali API/export in-app, R19) |
| Caricamento e raccolta DICOM | Gestione del formato consegnato ed eventuale raccolta delle lastre se solo referenziate | Assistenza del nuovo sistema | **Non valutabile / possibile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** una volta noto il formato, quadratura completa sul caso 6.1 verificando tutti i moduli clinici (SOAP, odontogramma FDI, firme OTP) e la presenza effettiva dei file immagine (non soli riferimenti DICOM).
- **Prova decisiva che può cambiare la valutazione (R19):** acquisire i **Termini SaaS e il DPA** (consegnati all'onboarding) e una risposta scritta di Proactive Lab AI su nome/schema del «formato aperto e strutturato», disponibilità e condizioni oltre i 90 giorni, documentazione delle API e inclusione fisica delle immagini.
