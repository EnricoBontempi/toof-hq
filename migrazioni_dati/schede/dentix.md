# DENTIX (Quartex Informatica) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** DENTIX desktop/LAN Windows (`Vers. 16.03`); DentixUnikue (estensione con workflow CAD/CAM) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Quartex Informatica S.a.s., Milano, P.IVA 10879250156 — tel. +39 02 4984998, `info@quartex.it` |
| Prodotto | DENTIX `Vers. 16.03`; licenza perpetua senza canone mensile [D] |
| Componenti citati nel changelog | *DentixInterface* (upgrade per fatture elettroniche), funzione **«Info-Connect e storici paziente»**, «Manuale interno di conservazione», statistiche, invio WhatsApp, funzioni UDI [D] — funzione di Info-Connect non descritta [N] |
| Moduli connessi | software gestione immagini (`Vers. 1.32`); Gipsoteca STL in DentixUnikue (archivia i file STL d'impronta) [D] |

## 2. Prerequisiti
Download di aggiornamenti e utilità richiedono **credenziali e servizio di assistenza attivo** («per poter accedere alle aree download è necessario essere in possesso delle credenziali di accesso ed avere attivo il servizio di assistenza») [D]. Altri prerequisiti [N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione o di backup pubblicamente documentata.**
Uscite documentate:
- **Fatture elettroniche XML** prodotte automaticamente; servizio accessorio cloud (Web-Service) che riceve le passive, pubblica le attive e invia allo SDI, con conservazione sostitutiva [D].
- Invio dati 730/Sistema TS [D].
- Statistiche (export [N]).

## 4. Risultato ottenuto
[N] per tutte le categorie salvo XML FatturaPA [D] e file STL nella Gipsoteca (DentixUnikue; struttura [N]).

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** servizio a contratto; tel. +39 02 4984998, `info@quartex.it` [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** per scaricare aggiornamenti e utilità dall'area riservata servono **credenziali e servizio di assistenza attivo** [D] (pagina `upgrade-dentix.html`: «PASSWORD RICHIESTA»). Se per esportare o copiare i dati serva un'utilità di quell'area o un intervento del fornitore **non è accertato**: non esiste documentazione pubblica di backup o export [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Senza contratto di assistenza attivo non si scaricano aggiornamenti/utilità [D]; effetti sull'accesso ai dati [N] (licenza perpetua → il programma resta utilizzabile [I]).

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Pagina versioni/utilità (testo integrale) — https://www.quartex.it/assistenza-software.html
- Scheda prodotto — https://www.quartex.it/software-odontoiatria/dentix.html
- Ricerca web «Dentix Quartex manuale/backup/esportazione/Info-Connect»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Quartex: «Come può lo studio esportare l'intero archivio DENTIX (anagrafiche, agenda, cartella, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti)? Quale motore di database usa e come si esegue il backup? Che cosa fa la funzione Info-Connect? Costi e tempi di un'estrazione per migrazione?».
2. Sessione osservata su installazione con dati fittizi.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** DENTIX `Vers. 16.03` (desktop/LAN), DentixUnikue, Italia · **Nessuna prova svolta.**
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

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| Fatture elettroniche | Documenti fiscali | «le fatture elettroniche in formato XML vengono prodotte automaticamente» [D]; ricezione, invio e conservazione tramite il servizio web accessorio, dal quale il commercialista può «scaricare tutte le fatture emesse» [D]. Struttura: **S-std** (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); campi facoltativi valorizzati [N]; download da parte dello studio, invece che del commercialista, non descritto [N] | Pagina versioni (passo 2); scheda DENTIX e pagine Web-Service (lette dopo la consegna) |
| Invio 730 / Sistema TS | Dati fiscali di spesa | Servizio accessorio «Cloud WEB SERVICE» a canone annuo: invio «asincrono» al Sistema TS e all'SDI «a partire dal 01/04/2025»; il commercialista può «scaricare tutte le fatture emesse dallo Studio» via web [D]. Il file inviato al Sistema TS deve seguire il [tracciato ufficiale](../formati/fatture_xml_e_sistema_ts.md#2-dati-di-spesa-sanitaria-per-il-sistema-tessera-sanitaria-730-precompilato) (**S-std**), ma l'invio passa dal servizio: **una copia XML dei dati TS a disposizione dello studio non è documentata** [N]. Il formato con cui DENTIX passa i dati al Web-Service («con un semplice click») [N] | Pagine `webservice-730-precompilato` e scheda DENTIX (lette dopo la consegna) |
| Gipsoteca STL (DentixUnikue) | File di impronte | File STL archiviati [D]; organizzazione [N] | Scheda prodotto |
| Immagini | Modulo separato | Gestione immagini «attraverso modulo **Imagex**» [D, confronto Infodent 2025, dichiarazione del fornitore]; software immagini `Vers. 1.32` (passo 2). Se le immagini stiano nel database DENTIX o nell'archivio del modulo [N] | Infodent 8-9/2025; pagina versioni |
| Database, backup, «Info-Connect» | — | [N]. Il registro versioni cita «Nuova funzione Info-Connect e storici paziente», «Manuale interno di conservazione», «Upgrade DentixInterface per fatture elettroniche» [D], senza descriverli. Programma Windows, in rete con una chiavetta USB di licenza per postazione [D] | Pagine `assistenza-software` e scheda DENTIX |

### P3.2 Struttura interna documentata

Nessuna.

### P3.3 Contenuto per categoria

Tutte le categorie: **N**, salvo le fatture: XML FatturaPA **S-std**, scaricabili dal servizio web da parte del commercialista [D]. I dati di spesa TS sono **S-std** solo come messaggio inviato al Sistema TS: un file per lo studio è **N**. Le immagini sono gestite da un modulo distinto (Imagex): **N·app**, export e collocazione N.

### P3.4 Collegamenti fra dati

Non documentati. Il collegamento fra DENTIX e il modulo immagini (Imagex / software immagini 1.32) non è descritto: un export dal solo gestionale potrebbe non contenere le immagini [I], da verificare.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Risposta scritta di Quartex: motore del database, backup, funzione «Info-Connect», export completo o tracciato, archiviazione delle immagini del modulo Imagex.
2. Sessione osservata con dati fittizi.

**Per dimostrare un limite effettivo:** nessuna fonte esclude categorie; servono gli elementi 1–2.

**Aggiornamento dopo la consegna (2026-12-05):**
- Dopo l'aggiunta di `www.quartex.it` all'ambiente sono state lette la scheda DENTIX, le pagine del Web-Service 730, la pagina di assistenza (registro versioni), IMAGEX e la pagina cloud (che riguarda ODIX, il prodotto per laboratori).
- Le pagine «Upgrade Dentix» e «Assistenza Quartex 4d» sono protette da password: non sono state lette né aggirate. Il titolo «Quartex 4d» non basta a stabilire su quale piattaforma sia costruito DENTIX.
- Nessuna pagina descrive database, backup o export. I codici N restano. Per i dati TS lo standard ufficiale è ora noto (**S-std**), ma un file per lo studio non è documentato: l'invio passa dal servizio.

**Fonti del passo 3:** https://www.quartex.it/software-odontoiatria/dentix.html, https://www.quartex.it/software-odontoiatria/webservice-730-precompilato.html, https://www.quartex.it/software-odontoiatria/webservice-730-precompilato-info.html, https://www.quartex.it/assistenza-software.html, https://www.quartex.it/software-odontoiatria/imagex.html (lette il 2026-12-05 dopo la consegna); confronto Infodent 8-9/2025 (letto); fonti del passo 2; ricerca web del 2026-12-05 (nessuna fonte su backup o export).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R9). Le evidenze dei passi 2 e 3 restano valide.

- Le pagine riservate di `quartex.it` sono protette da password e non sono state aperte. Non risultano demo pubbliche.
- **Serve:** una risposta scritta di Quartex su motore, backup, funzione «Info-Connect», export completo o tracciato e immagini del modulo Imagex, poi una sessione osservata con il caso fittizio comune. **Sospeso:** tutte le categorie.
