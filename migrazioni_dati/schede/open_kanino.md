# Open Kanino (Lime Time Software) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** 100% cloud (browser, `app.openkanino.it`); piani FREE, PLUS, ENTERPRISE · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | LIME TIME SOFTWARE S.L., CIF B76267442, Telde (Las Palmas, Spagna) [D] |
| Piani | FREE (100 pazienti, un utente, «No importazione dati»); PLUS «a partire da 39€/mese», multiutente €24 al mese per utente; ENTERPRISE (fino a 10 utenti, 25 GB) [D] |
| Hosting | Data center DigitalOcean di Amsterdam (UE); backup giornaliero dell'intero archivio; dati cifrati in transito e a riposo [D] |
| Documenti contrattuali | **Termini del servizio** (ultima modifica 09/10/2026) e **Accordo per il trattamento dei dati art. 28, v2.1 in vigore dal 24/11/2026** (PDF), entrambi pubblici e letti |

## 2. Prerequisiti
- Accesso con l'**account principale** (l'export è in `Impostazioni → Account` dell'account principale) [D].
- Il piano FREE dichiara che «Tutti gli utenti possono effettuare il backup e il download dei dati» (FAQ) [D]. Il FREE ha funzionalità ridotte; se l'export completo sia incluso anche nel FREE non è indicato esplicitamente nei T&C [N].

## 3. Procedura autonoma
**Possibilità contrattuale con percorso di menu indicato (`Impostazioni → Account`), non procedura documentata passo per passo:** nessuna guida operativa pubblica; non provata.
- DPA §11.2: «Per tutta la durata del contratto il Titolare può esportare in autonomia tutti i propri dati dall'account principale (`Impostazioni → Account`): tabelle in formato XML, immagini diagnostiche e documenti in archivio ZIP» [D].
- T&C §2.1: il fornitore offre «la possibilità di scaricare dei propri backup contenenti i dati principali… Il backup completo è scaricabile in qualsiasi momento dall'account principale (`Impostazioni → Account`): i dati in formato XML, le immagini diagnostiche e i documenti in un archivio ZIP» [D].
- Home: «Scarica in qualsiasi momento un backup dei tuoi dati, crea archivi personalizzati o esporta istantaneamente qualsiasi tabella in un formato universale» [D]. Il «formato universale» non è specificato [N].
- Fatture elettroniche: «Crea ed esporta… in formato XML» [D].
- DPA §9.2: l'applicazione consente di «consultare, correggere, esportare e cancellare i dati dei propri pazienti» [D].

**Incoerenza da chiarire:** i T&C parlano sia di backup con i «dati principali» sia di «backup completo». Il DPA dice «tutti i propri dati». Quali tabelle e campi siano inclusi non è documentato [N].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Tutte le tabelle (anagrafiche, agenda, cartella/diario clinico, piani di cura, preventivi, fatture, pagamenti, anamnesi; vedi DPA All. 1) | XML [D]; schema, campi e codifica [N] |
| Immagini diagnostiche, documenti | Archivio ZIP [D]; struttura e nomi dei file [N] |
| Firme sui documenti | Elencate tra i dati trattati (DPA All. 1) [D]; presenza nell'export [N] |
| Odontogramma | Rappresentazione nell'XML [N] |
| Fatture elettroniche | XML FatturaPA [D] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** PLUS via `support@openkanino.it` o telefono, risposta entro 24 ore lavorative (T&C All. A) [D]. Per le richieste che il titolare «non può soddisfare in autonomia», il fornitore presta assistenza (DPA §9.2) [D].
- **(b) Estrazione tramite fornitore:** nessun servizio specifico descritto oltre all'assistenza generica del DPA §9.2 [N]. L'import da altri gestionali richiede il personale tecnico (FAQ) [D], ma riguarda l'ingresso.
- **(c) Necessità:** secondo DPA §11.2 e T&C §2.1 l'export si fa «in autonomia» da `Impostazioni → Account` [D: **possibilità contrattuale con percorso indicato**]. Una guida operativa con i passaggi non è pubblicata e l'export non è stato provato. Se il risultato sia completo non è accertato: i T&C parlano anche di backup dei «dati principali» [D/N].

## 6. Costi e tempi
- Export autonomo previsto dal contratto senza costi indicati [D].
- Tempi di generazione e dimensione dei file [N].
- Cancellazione su richiesta a fine rapporto: account e dati entro 7 giorni dalla conferma, backup e snapshot entro i 7 giorni successivi, conferma scritta (DPA §11.3) [D].

## 7. Condizioni pratiche
- PLUS: cancellabile in qualsiasi momento da `Impostazioni >> Stato account >> Gestione abbonamento`, con effetto immediato e senza rimborso del periodo in corso (T&C §3, §4.2) [D] → **esportare prima di cancellare** [I].
- ENTERPRISE: annuale con rinnovo automatico, disdetta via e-mail almeno 60 giorni prima della scadenza; alla cessazione export e cancellazione seguono la sezione 7 e il DPA (T&C All. C §5–6) [D].
- Cessazione senza richiesta (mancato pagamento o rinnovo): dati conservati **90 giorni** «per consentire al Titolare di regolarizzare la posizione o di esportarli», poi cancellati (DPA §11.4) [D].
- Insoluto: l'accesso può essere bloccato fino al pagamento (T&C §3.3) [D] → durante il blocco l'export potrebbe non essere disponibile [I].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Accordo per il trattamento dei dati v2.1 (PDF, letto integralmente; contiene il recapito personale del DPO, non riportato qui) — https://www.openkanino.it/docs/OpenKanino_AccordoTrattamentoDati_v2.1.pdf (§7, §9.2, §11, All. 1)
- Termini del servizio (ultima modifica 09/10/2026, testo integrale) — https://www.openkanino.it/terms-and-conditions (§2.1, §3, §4, §7, All. A–D)
- Home, piani e FAQ — https://www.openkanino.it/

**Verifiche necessarie:**
1. Account di prova con dati fittizi: eseguire l'export da `Impostazioni → Account` e documentare l'elenco delle tabelle XML, lo schema, la struttura dello ZIP e la presenza di odontogramma e firme (richiede registrazione: non svolta).
2. Domanda al fornitore: «Il backup in `Impostazioni → Account` contiene tutte le tabelle o solo i "dati principali"? È disponibile nel piano FREE? Esiste una descrizione dello schema XML?».

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Open Kanino (cloud, `app.openkanino.it`), piani FREE, PLUS ed ENTERPRISE; fornitore spagnolo, servizio in italiano · **Nessuna prova svolta**: l'export richiede un account, non creato.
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

**Che cosa è promesso.** È l'unico prodotto del censimento con un export completo descritto **nel contratto**. Le formulazioni sono tre, non del tutto coincidenti:

| Fonte | Testo | Portata |
|---|---|---|
| DPA v2.1 (24/11/2026) §11.2 | «il Titolare può esportare in autonomia **tutti i propri dati** dall'account principale (Impostazioni → Account): **tabelle in formato XML**, immagini diagnostiche e documenti in **archivio ZIP**» | Obbligo contrattuale: tutto, in XML + ZIP |
| Termini del servizio (09/10/2026) §2.1 | «la possibilità di scaricare dei propri backup contenenti i **dati principali**… Il **backup completo** è scaricabile in qualsiasi momento dall'account principale…: i dati in formato XML, le immagini diagnostiche e i documenti in un archivio ZIP» | «Dati principali» e «backup completo» nello stesso paragrafo |
| Home | «Scarica in qualsiasi momento un backup dei tuoi dati, crea archivi personalizzati o esporta istantaneamente **qualsiasi tabella in un formato universale**» | Dichiarazione commerciale; il «formato universale» non è nominato |

**Che cosa è documentato.** Solo questo:
- percorso di menu: `Impostazioni → Account` dell'account principale;
- formati: XML per le tabelle, ZIP per immagini e documenti.

**Non** sono documentati:
- se XML e ZIP siano file separati o uno solo;
- nomi dei file e struttura delle cartelle;
- elenco delle tabelle;
- schema XML, codifica dei caratteri, formati di date e importi;
- formato delle immagini (originale o convertito; DICOM non citato);
- nomi dei file nello ZIP e loro collegamento ai record XML.

Non esistono guide operative né campioni pubblici: la sitemap del sito contiene solo home, privacy e termini. Una ricerca web del 2026-12-05 non ha trovato descrizioni di terzi.

**Altri percorsi:**
- **Fattura elettronica:** «Crea ed esporta… in formato XML» → FatturaPA [I] (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)).
- **Sistema TS:** invio dei dati di spesa «su istruzione dello studio» (DPA, allegato 1); file per lo studio [N].
- **Backup giornaliero del fornitore** (T&C §2.1): copia di continuità, non consegnata.

### P3.2 Struttura interna documentata

Nessuna. Il contratto fissa i **formati** (XML, ZIP), non la **struttura**. L'allegato 1 del DPA descrive i dati *trattati*, non il contenuto dell'export. È però il riferimento più preciso per verificare un futuro campione:
- **attività:** «agenda e appuntamenti, cartella clinica e diario clinico, piani di cura, preventivi, fatturazione e pagamenti, archivio di immagini e documenti, comunicazioni ai pazienti (email, SMS, WhatsApp)…, invio dei dati di spesa al Sistema Tessera Sanitaria»;
- **dati comuni:** «Dati anagrafici e codice fiscale; dati di contatto; appuntamenti; dati amministrativi, di fatturazione e di pagamento; **firme apposte sui documenti**; dati di accesso degli utenti dello studio»;
- **dati sanitari:** «anamnesi, diario clinico, piani di cura e prestazioni, immagini diagnostiche e documenti clinici»;
- **dati importati da servizi esterni** collegati dallo studio (per esempio fatture ricevute da Fatture in Cloud), «trattati come gli altri dati del Titolare».

### P3.3 Contenuto per categoria

Il contratto promette «**tutti i propri dati**» (DPA §11.2) e nomina nell'export solo due contenitori: «tabelle in formato XML» e «immagini diagnostiche e documenti in archivio ZIP». L'allegato 1 del DPA elenca i dati **trattati**, non il contenuto dell'export. Le categorie non nominate sono quindi **Dg**: coperte dalla promessa generale, inclusione non verificata. La formula dei «dati principali» (T&C §2.1) è una riserva ulteriore.

| Categoria | Codice | Evidenza |
|---|---|---|
| Anagrafiche | **Dg** | «tutti i propri dati»; allegato 1 come dati trattati |
| Agenda | **Dg** | Allegato 1 («appuntamenti») come dati trattati |
| Anamnesi, diario, odontogramma | **Dg** per anamnesi e diario; **N** per l'odontogramma | L'odontogramma («interattivo nei piani di trattamento», home) non è nominato neppure nell'allegato 1. Come venga rappresentato nell'XML non si sa |
| Prestazioni, listini, piani, preventivi | **Dg** | Allegato 1 («piani di cura e prestazioni», «preventivi»); listini citati solo in home |
| Fatture, pagamenti, scadenze | **Dg**; XML FatturaPA **S-std** | «Crea ed esporta… in formato XML» [D]: il file esce. Campi facoltativi valorizzati [N] |
| Immagini | **D** | «immagini diagnostiche… in archivio ZIP» (DPA §11.2); formato originale o convertito [N] |
| Consensi e allegati | **D** per i documenti; **N** per i dati di firma | «documenti in archivio ZIP». La home precisa che con la firma grafometrica «i dati della firma sono cifrati e il documento firmato resta protetto». Non è noto se l'export contenga il PDF firmato, i dati biometrici cifrati o entrambi |

Nessuna categoria è esplicitamente esclusa.

### P3.4 Collegamenti fra dati

Non documentati nell'export. La home dichiara che immagini e radiografie si associano «ai piani di cura o a denti specifici»: nel modello interno esiste quindi un legame immagine → piano/dente. Se l'export lo conservi (per esempio con un riferimento nell'XML al file dello ZIP) è **[N]**. Lo stesso vale per la codifica dei denti e per gli identificativi.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Account di prova FREE con dati fittizi, rimandato al passo 4. Eseguire l'export da `Impostazioni → Account` e descrivere:
   - file prodotti;
   - elenco delle tabelle XML e schema;
   - struttura dello ZIP;
   - riferimenti fra record e file;
   - rappresentazione dell'odontogramma e delle firme.
   Il FREE ha moduli ridotti: alcune tabelle potrebbero mancare per limiti del piano e non per limiti dell'export.
2. Domanda scritta al fornitore: «dati principali» o «tutti i dati»? Esiste uno schema XML pubblicabile? Che cosa si intende con «formato universale» (CSV?) e con «archivi personalizzati»?

**Per dimostrare un limite effettivo:** oggi il contratto impegna il fornitore all'export completo (DPA §11.2). Un limite sarebbe dimostrato solo da un campione in cui una categoria dell'allegato 1 manca, oppure da una risposta del fornitore che restringa i «dati principali». In assenza di entrambi, non va presentato alcun limite.

**Fonti del passo 3 (lette integralmente il 2026-12-05):** https://www.openkanino.it/docs/OpenKanino_AccordoTrattamentoDati_v2.1.pdf (§7, §9.2, §11, allegato 1; il recapito personale del DPO non è riportato); https://www.openkanino.it/terms-and-conditions (§2.1, §7.4, allegati A–C); https://www.openkanino.it/ (sezioni «Backup e archivi», «Immagini diagnostiche», «Firma grafometrica», FAQ); https://www.openkanino.it/sitemap.xml (3 URL).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R18). Le evidenze dei passi 2 e 3 restano valide.

- L'account FREE richiede una registrazione: non creato.
- **Serve:** una decisione interna sull'account, poi l'export da `Impostazioni → Account` sul caso fittizio comune (file, formato, entità, collegamenti). Serve anche la risposta del fornitore: «dati principali» o «tutti i dati»; esistenza di uno schema XML; significato di «formato universale» e «archivi personalizzati». **Sospeso:** completezza dell'export dichiarato.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (DPA v2.1 del 24/11/2026 e T&C del 09/10/2026 letti integralmente; nessuna guida operativa pubblica né campione osservato; nessuna prova eseguita, R18). Variante unica: **100% cloud SaaS** (`app.openkanino.it`), piani **FREE**, **PLUS** ed **ENTERPRISE**.

### A. Ottenimento dei dati

- **Percorso contrattuale autonomo documentato:** Open Kanino è l'unico gestionale del censimento in cui il **DPA ex art. 28 GDPR (§11.2)** e i **T&C (§2.1)** prevedono esplicitamente un export self-service dell'intero archivio: dall'**account principale**, menu `Impostazioni → Account`, lo studio può scaricare in autonomia **tabelle in formato XML** + **immagini diagnostiche e documenti in archivio ZIP**, senza costi aggiuntivi indicati [D]. Sono inoltre dichiarati l'export di singole tabelle «in un formato universale» (non specificato) e l'export delle fatture elettroniche in **XML FatturaPA** [D].
- **Condizioni operative e riserve da verificare:**
  - nessuna guida illustrata passo-passo né schermate pubbliche (è una **possibilità contrattuale con percorso di menu indicato**, mai provata operativamente, R18);
  - incoerenza testuale tra «tutti i propri dati» (DPA §11.2) / «backup completo» e «dati principali» (T&C §2.1 nello stesso paragrafo);
  - disponibilità completa del backup sul piano **FREE** non esplicitata nei T&C (la FAQ afferma però che tutti gli utenti possono fare backup e download);
  - **tempistiche di disdetta:** nel piano PLUS la disdetta ha effetto immediato → **esportare prima di disdire** [I]; in caso di insoluto l'accesso può essere bloccato; in caso di cessazione senza richiesta (mancato rinnovo), i dati sono conservati **90 giorni** per consentire l'export (DPA §11.4); nel piano ENTERPRISE preavviso di 60 giorni.

### B. Possibilità di trasferimento

- **Archivio completo (XML + ZIP) — potenzialmente ampio, ma condizionato all'ispezione di un campione reale (R18):**
  - *Potenzialmente trasferibili come dati strutturati (promessa generica `Dg`, schema e tabelle `N`):* le tabelle XML promesse dal DPA §11.2 rispetto ai dati trattati dell'Allegato 1 (anagrafiche, agenda, anamnesi, diario clinico, piani di cura, prestazioni, preventivi, fatture, pagamenti, comunicazioni, inclusi eventuali dati importati da servizi esterni come Fatture in Cloud). Le fatture elettroniche escono anche separatamente come **XML FatturaPA** (**S-std**, download documentato).
  - *Come documenti storici consultabili / allegati (`D`):* «immagini diagnostiche e documenti in archivio ZIP» (DPA §11.2).
  - *Punti critici non verificati:* elenco esatto delle tabelle, schema XML, se XML e ZIP siano uno o più file, codifica e formati date/importi, formato delle immagini (originale/DICOM o convertito), **collegamento fra record XML e file dello ZIP** (in-app le immagini si legano a piani o denti specifici: va verificato se l'export conservi questo riferimento), rappresentazione dell'**odontogramma** (non citato neppure nell'Allegato 1 del DPA) e natura dei documenti con **firma grafometrica** (PDF firmato, dati biometrici cifrati o entrambi).
  - *Esclusioni:* nessuna categoria è esplicitamente esclusa; l'assenza di campione mantiene il contenuto strutturale come **non verificato** oltre la promessa contrattuale (`Dg`).
  - *Condizioni perché funzioni:* acquisire un export reale sul caso fittizio 6.1 (R18) per ricavare schema XML, chiavi di collegamento e struttura dello ZIP e confermare che «dati principali» non restringa la portata di «tutti i propri dati».

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Lavoro iniziale:** **medio (non definitivo prima di R18).** I formati sono aperti (XML + ZIP, senza cifratura proprietaria dichiarata nell'export), eliminando le barriere di motori legacy o chiavi di cifratura; gli ostacoli concreti da affrontare sono la ricostruzione completa dello schema XML non pubblicato, la mappatura dei riferimenti tra record XML e file nello ZIP, l'eventuale decodifica di odontogramma e firme grafometriche e la verifica di eventuali differenze tra piani (FREE/PLUS/ENTERPRISE).
- **Manutenzione:** **media** (SaaS senza schema XML contrattualmente versionato; aggiornamenti della piattaforma potrebbero introdurre o rinominare tag XML).
- **Lavoro ricorrente per studio:** **basso** una volta costruito l'importatore, salvo ZIP molto pesanti o anomalie di dati nei singoli archivi.

### D. Autonomia del dentista

- **Autonomia documentata:** alta sul piano contrattuale (DPA §11.2 e T&C §2.1 prevedono download autonomo dall'account principale in `Impostazioni → Account`), pur senza una guida operativa illustrata.
- **Autonomia verificata operativamente:** **nessuna** (R18).
- **Autonomia plausibile dopo lo sviluppo (ancora da provare):** **molto plausibile per un utente poco esperto (tutorial + esportazione + caricamento).** Azioni reali: accedere con l'account principale prima della disdetta (o entro i 90 giorni di grazia in caso di mancato rinnovo) → `Impostazioni → Account` → scaricare XML e ZIP → caricare i file sul nuovo sistema → controllare il riepilogo e confermare. Punti in cui può servire aiuto: confusione tra account principale e utenti secondari, cancellazione accidentale del piano PLUS prima del download, caricamento di archivi ZIP molto grandi.

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento export | Download ordinario dall'account principale attivo | Studio (non serve il fornitore secondo il contratto) | Non necessaria (documentata contrattualmente) |
| Ottenimento export (eccezioni) | Dati eventualmente mancanti («dati principali» vs «tutti»), account bloccato per insoluto o richieste non soddisfacibili in autonomia (DPA §9.2) | Vecchio fornitore (Lime Time Software, risposta entro 24h lavorative su PLUS) | **Condizionata** al verificarsi dell'eccezione |
| Caricamento e controllo | Archivi ZIP molto pesanti, eventuali cambi di schema XML, riconciliazione di immagini/firme se mancasse un indice esplicito | Assistenza del nuovo sistema | **Condizionata** a questi casi specifici |

### F. Controlli, limiti e prove decisive

- **Controlli di completezza e correttezza:** confronto dell'export con l'elenco delle categorie dell'Allegato 1 del DPA; verifica del collegamento di ogni file nello ZIP al rispettivo paziente/piano/dente; controllo sulla presenza di odontogramma e leggibilità dei documenti con firma grafometrica; quadratura di anagrafiche, appuntamenti, piani, fatture e pagamenti.
- **Prova decisiva che può cambiare la valutazione (R18):** previa decisione interna sull'apertura di un account FREE, popolarlo con il caso fittizio 6.1, eseguire l'export da `Impostazioni → Account` e ispezionare schema XML, struttura ZIP, collegamenti, odontogramma e firme; affiancare una domanda scritta al fornitore su «dati principali» vs «tutti i dati», differenze tra piano FREE e piani a pagamento ed esistenza di una specifica XML.
