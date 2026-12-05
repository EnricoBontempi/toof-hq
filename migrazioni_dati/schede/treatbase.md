# Treatbase (Treatbase S.r.l.) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud con AI vocale («Delphi») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | **Treatbase S.r.l.**, Roma, P.IVA/C.F. 18041701006, PEC treatbase@legalmail.it [D]. Risolve la lacuna del censimento sulla ragione sociale |
| Prezzo | Non pubblicato (solo «Prenota la DEMO») [N] |
| Contratto | Non pubblico; sul sito ci sono solo privacy e cookie policy (iubenda) [N] |

## 2. Prerequisiti
[N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata.**
- Il blog del fornitore sulle API tratta in generale FHIR R4, OAuth2 e webhook, ma dichiara: «Le informazioni su disponibilità e dettagli tecnici delle integrazioni API **non sono pubblicamente elencate** sul nostro sito» [D].
- L'articolo sul backup cita come buona pratica che l'igienista non veda «l'export completo del database» [D]. Non descrive una funzione del prodotto [I].
- Migrazione in ingresso «Gratis e in poche ore» [D]. Riguarda l'ingresso, non l'uscita.

## 4. Risultato ottenuto
[N] per tutte le categorie.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** contatti info@treatbase.com e PEC [D]; livelli di servizio [N].
- **(b) Estrazione in uscita:** nessun servizio documentato [N]. La migrazione «gratis e in poche ore» riguarda l'ingresso [D].
- **(c) Necessità:** **non accertata**. Contratto, funzioni di export e API (il fornitore dichiara che i dettagli API non sono pubblici) non sono documentati [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
[N]. Contratto, DPA e condizioni di uscita non pubblici.

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Home (ragione sociale, funzioni) — https://www.treatbase.com/
- Blog «API gestionale odontoiatrico» (04/10/2026) — https://www.treatbase.com/blog/api-gestionale-odontoiatrico
- Blog «Backup dei dati nello studio dentistico» — https://www.treatbase.com/blog/backup-dati-studio-dentistico
- Indice del blog (articoli su migrazione e import, solo in ingresso) — https://www.treatbase.com/blog

**Verifiche necessarie:**
1. Domanda a Treatbase S.r.l.: «Lo studio può esportare da sé l'intero archivio (anagrafiche, agenda, cartella e charting parodontale, piani, preventivi, fatture, incassi, consensi, documenti, registrazioni o trascrizioni vocali)? In quale formato? Esistono API (FHIR?) accessibili al cliente? Cosa prevede il contratto alla cessazione?».
2. Copia del contratto e del DPA.
3. Demo con dati fittizi.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Treatbase (cloud con AI vocale), Italia · **Nessuna prova svolta**: solo demo su prenotazione. Host `www.treatbase.com` aggiunto all'ambiente di ricerca il 2026-12-05. Riletti: home, sitemap italiana e sei articoli del blog.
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

Nessun percorso di export di Treatbase è documentato: niente backup scaricabile, export, API pubblica o contratto. Il fornitore dichiara: «Le informazioni su disponibilità e dettagli tecnici delle integrazioni API **non sono pubblicamente elencate** sul nostro sito» (articolo «API gestionale odontoiatrico»).

**Il blog non descrive il prodotto.** Gli articoli raccontano come esportare **dagli altri** gestionali e come valutare un'API in generale:
- l'articolo su AlfaDocs (10/11/2026) attribuisce formati «tipici» di esportazione (CSV, Excel, PDF, XML, file originali) per famiglia di dati;
- l'articolo sulle API elenca requisiti generali (FHIR R4, SMART-on-FHIR, OAuth2, webhook HMAC, specifica OpenAPI, sandbox);
- l'articolo sul backup (14/11/2026) cita come buona pratica che «l'igienista vede le cartelle, non l'export completo del database».

Nessuna di queste frasi dice che Treatbase offra quei formati o quelle interfacce: non sono contate come evidenze. Quanto ai formati attribuiti ad AlfaDocs, si tratta di indicazioni generiche di un concorrente, meno precise di quanto documentato nella [scheda AlfaDocs](alfadocs.md#passo-3--formati-e-contenuti). Non correggono quella scheda.

### P3.2 Struttura interna documentata

Nessuna. Dal sito emergono solo le aree funzionali: cartella clinica, charting parodontale dettato a voce (con BOP e soglie), calendario, fatturazione, promemoria, consensi archiviati «in forma digitale insieme alla cartella del paziente».

### P3.3 Contenuto per categoria

Tutte le categorie: **N**.

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Domanda scritta a Treatbase S.r.l.: export disponibili allo studio (formati, entità), API accessibili al cliente e loro specifica, clausole contrattuali di uscita.
2. Demo con dati fittizi (passo 4).
3. Contratto e DPA.

**Per dimostrare un limite effettivo:** nessun elemento disponibile.

**Fonti del passo 3 (lette integralmente il 2026-12-05):** https://www.treatbase.com/ ; https://www.treatbase.com/sitemap_it.xml ; https://www.treatbase.com/blog/api-gestionale-odontoiatrico ; https://www.treatbase.com/blog/backup-dati-studio-dentistico ; https://www.treatbase.com/blog/migrazione-dati-gestionale-dentistico ; https://www.treatbase.com/blog/importare-dati-da-alfadocs ; https://www.treatbase.com/blog/parodontogramma-digitale ; https://www.treatbase.com/blog/sicurezza-dati-studio-dentistico.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R24). Le evidenze dei passi 2 e 3 restano valide.

- La demo richiede un account: non creato.
- **Serve:** una risposta scritta di Treatbase S.r.l. su export disponibili allo studio (formati, entità), API accessibili al cliente con la loro specifica e clausole contrattuali di uscita. Poi una demo con il caso fittizio comune e il testo di contratto e DPA. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (home e articoli blog letti integralmente; prezzi, contratto SaaS, DPA e dettagli API non pubblici; nessuna demo o prova eseguita, R24). Variante unica: **100% cloud SaaS** con AI vocale («Delphi»).

### A. Ottenimento dei dati

- **Percorso autonomo:** nessuna procedura di esportazione, backup scaricabile o API è pubblicamente documentata. Il fornitore dichiara esplicitamente che «Le informazioni su disponibilità e dettagli tecnici delle integrazioni API **non sono pubblicamente elencate** sul nostro sito» [D]. (Gli articoli del blog su FHIR R4, backup e importazione da altri gestionali espongono buone pratiche generali o migrazioni in ingresso, non funzioni di uscita da Treatbase.)
- **Condizioni contrattuali:** contratto SaaS, DPA, prezzi e clausole di uscita non sono pubblici [N].
- **Stato verifica:** nessuna prova eseguita (accesso solo su prenotazione demo, R24).

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le categorie (anagrafiche, agenda, cartella clinica, charting parodontale vocale, piani/preventivi, fatture/pagamenti, consensi, eventuali registrazioni/trascrizioni vocali: tutto **N**).
- **Esclusioni vs non verificati:** nessuna categoria è provata esclusa; tutte restano **non verificate** [N].
- **Condizioni perché funzioni:** ottenere risposta da Treatbase S.r.l. e ispezionare una demo con dati fittizi (R24) per sapere se esistano export strutturati o API accessibili allo studio.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) in assenza di qualsiasi evidenza tecnica su formati, export o API.

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna.
- **Autonomia verificata operativamente:** **nessuna** (R24).
- **Percorso plausibile:** **percorso ancora non valutabile.**

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Assenza di documentazione pubblica su export, API e condizioni di uscita | Vecchio fornitore (Treatbase S.r.l.) | **Non accertata** (mancanza di documentazione ≠ obbligo) |
| Interpretazione e caricamento | Dipende integralmente dagli esiti di R24 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** non definibili finché non è noto il formato; andranno verificati sull'intero caso fittizio 6.1, includendo il charting parodontale vocale (BOP e soglie), i consensi digitali e le eventuali trascrizioni/registrazioni AI.
- **Prova decisiva che può cambiare la valutazione (R24):** risposta scritta di Treatbase S.r.l. su export disponibili allo studio (formati ed entità), eventuali API accessibili al cliente con relativa specifica e copia di contratto/DPA, seguita da una demo sul caso fittizio 6.1.
