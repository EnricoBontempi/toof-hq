# odontia.cloud (INGENIA S.r.l.) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (browser) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | **INGENIA S.r.l.**, Avellino, P.IVA 02883500643 [D] |
| Prezzo | €49/mese (fino a 3 operatori) + moduli da €9 a €19/mese (cartella clinica €19, fatturazione e Sistema TS €19, consensi e firme €9…) [D] |
| Hosting | Server nell'UE (in Italia secondo la home), cifratura, backup giornaliero [D] |
| Contratto | **Condizioni generali del servizio, Versione 1.0**, pubbliche (pagina e PDF), con accordo sul trattamento dei dati incorporato; data [N] |

## 2. Prerequisiti
Account attivo. L'export autonomo vale «finché il contratto è attivo» [D]. Ruoli abilitati [N].

## 3. Procedura autonoma
**Possibilità contrattuale, non procedura documentata:** le Condizioni prevedono l'export autonomo, ma nessuna guida pubblica ne descrive menu e passaggi [N]; non provato.

- Condizioni art. 17: «Prima della cessazione il Cliente può esportare in autonomia i dati per cui il Servizio prevede l'esportazione, **ad esempio i documenti e i PDF dei Pazienti, le fatture e i report**» [D]. Quindi l'export autonomo è documentato **solo per alcune categorie**; menu e formati [N].
- Art. 8(j): lo studio deve «esportare periodicamente e conservare per proprio conto una copia dei dati… in particolare della documentazione clinica, con le funzioni del Servizio **o chiedendone l'esportazione a Ingenia**» [D].
- Art. 21-bis: «Il Cliente può consultare ed esportare in autonomia i dati disponibili nel Servizio finché il contratto è attivo» [D].
- Home: «I dati restano scaricabili in formato standard: sono tuoi e te li porti via» [D]. Il formato non è specificato.
- Fatture elettroniche XML inviate allo SdI [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Documenti e PDF dei pazienti | Export autonomo previsto dal contratto [D]; menu e formato [N] |
| Fatture | Export autonomo previsto dal contratto [D]; XML SdI [D] |
| Report | Export autonomo previsto dal contratto [D]; menu e formato [N] |
| Anagrafiche, agenda, cartella, odontogramma, piani, preventivi, pagamenti, immagini | Autonomo [N]; dopo la cessazione, export «in un formato elettronico di uso comune» su richiesta [D] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** da remoto, tel. 0825 1620027, e-mail di assistenza indicata nelle condizioni (art. 11), nei giorni e orari lavorativi [D].
- **(b) Estrazione tramite fornitore**, prevista dal contratto:
  - **A fine contratto** (art. 17): l'accesso cessa; i dati restano conservati **90 giorni** «per consentire una riattivazione oppure, su richiesta del Cliente, l'esportazione dei dati in un formato elettronico di uso comune». Dopo i 90 giorni Ingenia può cancellarli [D].
  - **Durante una sospensione per mancato pagamento** (art. 14): su richiesta scritta, Ingenia fornisce «entro un tempo ragionevole l'esportazione dei dati necessari alla continuità delle cure dei Pazienti» [D].
  - Supporto oltre l'export autonomo (per esempio estrazioni a fini di prova): «a discrezione, a pagamento secondo preventivo» (art. 21-bis) [D].
- **(c) Necessità:** per documenti e PDF dei pazienti, fatture e report le Condizioni prevedono l'export autonomo [D, possibilità contrattuale; menu e formati non documentati]. Per le altre categorie (anagrafiche, agenda, cartella, odontogramma, piani, pagamenti, immagini) **non è accertato** se esista un export autonomo durante il contratto. Dopo la cessazione l'unica via descritta è la richiesta a Ingenia [D].

## 6. Costi e tempi
- L'export a fine contratto su richiesta non ha un costo indicato [N]. Il supporto extra è a preventivo [D].
- Tempi: «entro un tempo ragionevole» solo per la sospensione [D]; per la cessazione, una finestra di 90 giorni [D].

## 7. Condizioni pratiche
- Abbonamento mensile senza durata minima; disdetta in qualsiasi momento dall'Area Abbonamento o via e-mail, con effetto a fine mese pagato (art. 5, 15) [D].
- Insoluto oltre 30 giorni: possibile risoluzione (art. 14) [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Condizioni generali v1.0 (testo integrale; art. 5, 8, 11, 14, 15, 17, 21-bis, 23) — https://www.odontia.cloud/condizioni
- Home, prezzi e FAQ — https://www.odontia.cloud/ · https://www.odontia.cloud/faq
- Privacy — https://www.odontia.cloud/privacy

**Verifiche necessarie:**
1. Prova di 7 giorni con dati fittizi: elencare le funzioni di export (menu, formati: PDF, CSV, XML?) per pazienti, agenda, cartella, odontogramma, preventivi, fatture e report (richiede registrazione e carta: non svolta).
2. Domanda a INGENIA: «Qual è il "formato elettronico di uso comune" dell'export a fine contratto e quali categorie include (odontogramma, immagini, firme)? Ha un costo?».

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** odontia.cloud (cloud), Italia · **Nessuna prova svolta**: la prova di 7 giorni richiede registrazione e carta.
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
| Export autonomo durante il contratto (Condizioni art. 17, 21-bis) | Funzioni del servizio, «ad esempio i documenti e i PDF dei Pazienti, le fatture e i report» | **PDF** per i documenti dei pazienti; formati di fatture e report non indicati | Condizioni v1.0 |
| Modulo Sistema TS → «Export XML» | Copia dei file inviati | «Scarica i file **XML** inviati per archiviazione» → tracciato di spesa sanitaria del Sistema TS (vedi [nota](../formati/fatture_xml_e_sistema_ts.md) §2) | Pagina modulo Sistema TS |
| Modulo fatturazione elettronica | Documenti fiscali | «file XML in formato **FatturaPA**», con ricevute SdI, notifiche di consegna e scarti conservati | Pagina modulo fatturazione |
| Export su richiesta dopo la cessazione (art. 17) | Servizio del fornitore entro 90 giorni | «un formato elettronico di uso comune», non nominato | Condizioni v1.0 |
| Export durante una sospensione per insoluto (art. 14) | Servizio del fornitore | «dati necessari alla continuità delle cure», formato non indicato | Condizioni v1.0 |
| Home | Dichiarazione commerciale | «I dati restano scaricabili in formato standard», formato non nominato | Home (passo 2) |
| Backup giornaliero | Copia di continuità del fornitore | Non consegnata | Passo 2 |

### P3.2 Struttura interna documentata

- **S-std** solo per i file normati: FatturaPA e tracciato TS, quest'ultimo letto dopo la consegna (vedi la [nota](../formati/fatture_xml_e_sistema_ts.md) §2). È l'unico prodotto del censimento che documenta il **download** degli XML inviati al Sistema TS. Quali campi facoltativi valorizzi resta N.
- Nessuno schema dei dati clinici. Le pagine dei moduli descrivono il modello a video:
  - odontogramma «Schema dentale **SVG** con ogni dente cliccabile», annotazioni «per superficie (mesiale, distale, vestibolare...)», «storico per dente con date e note», denti decidui;
  - scheda parodontale «6 punti per dente»;
  - cartella con anagrafica, anamnesi, fotografie, documenti, piani di trattamento e fatture in un «fascicolo», allegati illimitati (radiografie, foto, referti, documenti firmati);
  - amministrazione con scadenziario, prima nota, cashflow, pratiche assicurative con allegati.

  La notazione dei denti (FDI o altra) non è nominata [N]. Che l'odontogramma sia disegnato in SVG riguarda la visualizzazione e non dice come il dato è conservato [I].

### P3.3 Contenuto per categoria

| Categoria | Durante il contratto, in autonomia | Dopo la cessazione, su richiesta |
|---|---|---|
| Anagrafiche | **N** | **Dg** («i dati», formato di uso comune) |
| Agenda | **N** | **Dg** |
| Anamnesi, diario, odontogramma | **D** come PDF dei documenti dei pazienti (quali documenti: N); dati strutturati **N** | **Dg** (rappresentazione dell'odontogramma N) |
| Prestazioni, listini, piani, preventivi | **N** | **Dg** |
| Fatture, pagamenti, scadenze | **D** fatture (formato N); XML FatturaPA **S-std**, generati e conservati dal modulo (download dell'XML non nominato); XML TS scaricabili **S-std**; pagamenti e scadenze N; «report» **D** (contenuto N) | **Dg** |
| Immagini | **N** | **Dg** (formato N) |
| Consensi e allegati | **D** («documenti e i PDF dei Pazienti») | **Dg** |

Il codice **Dg** della colonna «dopo la cessazione» poggia sull'art. 17, che parla di «esportazione dei dati» senza elencare categorie: il contratto non garantisce espressamente ogni categoria.

### P3.4 Collegamenti fra dati

Non documentati negli export. Nel modello interno: paziente → fascicolo (anamnesi, documenti, piani, fatture) → odontogramma (dente, superficie, storico) collegato al piano di cura («il dente si aggiorna da solo»). Nei PDF esportati questi collegamenti sopravvivono solo come testo [I].

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Prova di 7 giorni con dati fittizi (passo 4): elenco reale delle funzioni di export, formati di «report» e «fatture», contenuto dell'XML TS scaricato.
2. Risposta scritta di INGENIA: qual è il «formato elettronico di uso comune» dell'export a fine contratto e quali categorie include (odontogramma, immagini, firme)? Esiste un export strutturato di anagrafiche, agenda e piani **durante** il contratto?

**Per dimostrare un limite effettivo:** il contratto stesso delimita l'export autonomo ai dati «per cui il Servizio prevede l'esportazione» e porta esempi documentali (PDF, fatture, report). Per affermare che anagrafiche, agenda e cartella strutturata **non** sono esportabili in autonomia serve la verifica 1. Oggi sono non accertate, non escluse.

**Fonti del passo 3 (lette integralmente il 2026-12-05):** https://www.odontia.cloud/condizioni ; https://www.odontia.cloud/ ; https://www.odontia.cloud/faq ; https://www.odontia.cloud/funzionalita ; https://www.odontia.cloud/moduli/odontogramma ; …/moduli/cartella-clinica ; …/moduli/fatturazione-elettronica ; …/moduli/sistema-tessera-sanitaria ; …/moduli/agenda ; articoli del blog su firma grafometrica, consenso informato e sicurezza dei dati (contenuto generale, nessun dettaglio sull'export); `sitemap.xml` (191 URL).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R20). Le evidenze dei passi 2 e 3 restano valide.

- La prova di 7 giorni richiede un account: non creato.
- **Serve:** una decisione interna sull'account, poi sul caso fittizio comune: elenco reale delle funzioni di export, formati di «report» e «fatture» e contenuto dell'XML TS scaricato. Serve anche una risposta scritta di INGENIA sul «formato elettronico di uso comune» dell'export a fine contratto e sulle categorie incluse (odontogramma, immagini, firme). **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (Condizioni generali v1.0 con DPA incorporato e pagine moduli lette integralmente; nessuna guida operativa sui menu né prova pratica eseguita perché la prova di 7 giorni richiede account e carta, R20). Variante unica: **100% cloud SaaS** (server UE/Italia), a moduli opzionali.

### A. Ottenimento dei dati

Le Condizioni generali v1.0 separano nettamente **due percorsi**:
- **Durante il contratto attivo (autonomo, art. 17, 21-bis, 8j):** possibilità contrattuale di esportare i dati «per cui il Servizio prevede l'esportazione, ad esempio i **documenti e i PDF dei Pazienti, le fatture e i report**» [D], più **download degli XML inviati al Sistema TS** (unico gestionale del censimento che lo documenta [D]) e generazione/conservazione XML FatturaPA (download XML non nominato esplicitamente). Mancano guide operative, menu e formati di «fatture» e «report»; non è accertato se anagrafiche, agenda, cartella clinica strutturata, odontogramma, piani e immagini siano esportabili in autonomia [N].
- **Dopo la cessazione (tramite fornitore, art. 17):** l'accesso si chiude; i dati restano conservati **90 giorni** e, su richiesta del Cliente, INGENIA fornisce l'esportazione «**in un formato elettronico di uso comune**» (formato esatto, elenco categorie e eventuale costo non specificati; il supporto extra oltre l'export autonomo è «a pagamento secondo preventivo», art. 21-bis) [D]. In caso di sospensione per insoluto (art. 14), su richiesta scritta INGENIA consegna i dati necessari alla continuità delle cure. Disdetta libera con effetto a fine mese pagato.
- **Condizioni sconosciute:** ruoli abilitati, menu effettivi in-app, formato reale dell'export art. 17, costi eventuali e inclusione di odontogramma, parodontale, immagini e firme.

### B. Possibilità di trasferimento

- **Percorso autonomo durante il contratto:** allo stato documentato risulta **parziale e prevalentemente documentale**:
  - *Documenti storici consultabili:* «documenti e PDF dei Pazienti» (nei PDF i collegamenti tra paziente, odontogramma e piano sopravvivono solo come testo [I]).
  - *Dati fiscali parziali:* **XML Sistema TS** scaricabili (**S-std**, ma con codici fiscali cifrati con `SanitelCF.cer` e nessun dato clinico — vedi [`fatture_xml_e_sistema_ts.md`](../formati/fatture_xml_e_sistema_ts.md) — quindi non utilizzabili come anagrafica!), più fatture e report di formato ignoto [N].
  - *Non verificati in autonomia [N]:* anagrafiche, agenda, cartella strutturata, odontogramma (SVG a video), parodontale 6 punti, piani/preventivi, pagamenti/scadenze, immagini originali e metadati firma grafometrica.
- **Percorso a fine contratto su richiesta (art. 17):** **non valutabile** oltre la promessa contrattuale generica (`Dg`: «formato elettronico di uso comune» senza elenco categorie né schema).
- **Esclusioni vs non verificati:** nessuna categoria è esplicitamente esclusa; la verifica R20 serve a chiarire che cosa sia strutturato e che cosa resti solo PDF.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** per l'archivio completo prima di R20 (non essendo noti né i formati di report/fatture né il formato consegnato a fine contratto).
- **Ostacoli concreti già emersi:** struttura a moduli opzionali a pagamento (cartella clinica, fatturazione/TS, consensi/firme possono differire da studio a studio); odontogramma visualizzato in SVG con modello dati sottostante non pubblico; scheda parodontale a 6 punti; firme grafometriche con metadati non descritti; dipendenza dal fornitore per l'export post-cessazione (con possibili costi a preventivo per richieste extra).

### D. Autonomia del dentista

- **Autonomia documentata:** prevista contrattualmente (senza guida operativa) solo per documenti/PDF dei pazienti, fatture, report e XML TS mentre il contratto è attivo.
- **Autonomia verificata operativamente:** **nessuna** (R20).
- **Percorso plausibile:** per il recupero dell'**intero archivio**, oggi l'unico percorso contrattualmente delineato a copertura potenziale completa è **richiesta al vecchio fornitore (art. 17, entro 90 giorni dalla cessazione)** + eventuale caricamento, la cui automatizzabilità resta **non valutabile** finché non si conosce il «formato elettronico di uso comune» (R20). L'export autonomo durante il contratto appare oggi utile al più come integrazione documentale (PDF) e riscontro fiscale (XML TS).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati dopo cessazione | Accesso chiuso; richiesta export art. 17 entro 90 giorni in «formato elettronico di uso comune» | Vecchio fornitore (INGENIA S.r.l.) | **Necessaria per evidenza** dopo la cessazione (secondo art. 17 [D]) |
| Ottenimento dati clinici strutturati durante il contratto | Non documentato se siano esportabili in autonomia (supporto extra a preventivo ex art. 21-bis) | Vecchio fornitore (INGENIA S.r.l.) | **Non accertata** (dipende dalle funzioni reali osservate in R20) |
| Caricamento e controllo | Dipende dal formato reale consegnato da INGENIA | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verificare che l'export consegnato contenga dati strutturati (non solo PDF dei fascicoli), controllare la presenza di odontogramma, parodontale 6 punti, immagini originali e documenti firmati; usare gli XML TS solo per riscontro contabile/fiscale (ricordando che il codice fiscale è cifrato).
- **Prova decisiva che può cambiare la valutazione (R20):** attivare la prova di 7 giorni (previa decisione interna) con il caso fittizio 6.1 per inventariare tutte le funzioni di export self-service (menu, formati, contenuto di XML TS, fatture e report) e ottenere risposta scritta da INGENIA sul «formato elettronico di uso comune» dell'art. 17, sulle categorie incluse e su eventuali costi.
