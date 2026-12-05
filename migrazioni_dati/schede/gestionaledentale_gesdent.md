# GestionaleDentale.it / GesDent (AVSOF) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (browser). **GesDent** è l'app mobile per pazienti e studi collegata alla piattaforma (APK Android di prova, accesso web per iOS), non un gestionale separato · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Avsof di Enrico Bisco, Saonara (PD), P.IVA 05793440289 [D] |
| Piani | Base €49,99/mese; Completo €74,99/mese (aggiunge odontogramma, radiografie, firme, comandi vocali, magazzino); **durata minima 12 mesi** con pagamento mensile; prova di 14 giorni [D] |
| Documenti | «Termini e condizioni» del sito (ultimo aggiornamento 30/07/2026) e informativa privacy. Le condizioni del SaaS «sono definite nei documenti presentati in fase di onboarding o sottoscrizione» [D] → **non pubbliche** |

## 2. Prerequisiti
[N]. Il fornitore distingue tra le azioni «creazione, esportazione, firma, rimborso e cancellazione» nei permessi per ruolo (testo sui ruoli pubblicato sul sito) [D]. Questo fa pensare che l'export sia un permesso specifico [I].

## 3. Procedura autonoma
**Nessuna procedura di esportazione pubblicamente documentata.** Le fonti dicono:
- Home: «Durante la demo puoi verificare anche quali dati esportare e in quali formati» [D] → il fornitore stesso rimanda la verifica alla demo.
- Il blog del fornitore raccomanda di chiedere «come si esportano pazienti, documenti e dati economici» e afferma che «Uno studio deve poter estrarre dati e documenti in formati comprensibili» [D]. Sono raccomandazioni generali, non descrizioni del prodotto.
- Fatture elettroniche in entrata e in uscita [D]; export XML [N].

## 4. Risultato ottenuto
[N] per tutte le categorie.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** info@gestionaledentale.it, tel. 049 6747089 [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. I Termini §8 rinviano, per «esportazione, conservazione e richieste sui dati», all'informativa privacy e ai documenti del contratto, che non sono pubblici [D/N].
- **(c) Necessità:** **non accertata**. Il fornitore rimanda alla demo la verifica di «quali dati esportare e in quali formati» [D].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Contratto di 12 mesi [D]. La disdetta del rinnovo si fa dalla funzione «Disdici abbonamento» con conferma via PIN all'e-mail dell'account [D].
- La disdetta non comporta la cancellazione dei documenti clinici o fiscali [D]. Per quanto tempo restino accessibili o esportabili [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Home (funzioni, GesDent, demo ed export) — https://gestionaledentale.it/
- Prezzi — https://gestionaledentale.it/prezzi
- FAQ (prezzi, durata, prova; aggiornata il 23/11/2026) — https://gestionaledentale.it/faq
- Termini e condizioni (30/07/2026; §8 abbonamento e disdetta) — https://gestionaledentale.it/software-gestionale-dentale/termini-condizioni
- Privacy — https://gestionaledentale.it/software-gestionale-dentale/privacy-policy
- Blog «Migrazione dati verso un nuovo gestionale dentale» (consigli generali) — https://gestionaledentale.it/software-gestionale-dentale/blog/migrazione-dati-nuovo-gestionale-dentale

**Verifiche necessarie:**
1. Documenti contrattuali SaaS e DPA (consegnati all'onboarding).
2. Demo o prova di 14 giorni con dati fittizi per verificare menu e formati di export (il fornitore indica la demo come sede della verifica): non svolta.
3. Domanda ad AVSOF: «Quali dati può esportare da sé lo studio e in quali formati? Cosa ricevo alla cessazione e entro quando?».

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** GestionaleDentale.it (cloud) e app GesDent, Italia · **Nessuna prova svolta.** Host `gestionaledentale.it` aggiunto all'ambiente di ricerca il 2026-12-05. Riletti: home (che contiene anche il testo integrale degli articoli), FAQ, prezzi, termini, sitemap (40 URL) e quattro articoli del blog.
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

Nessun percorso di export è documentato per il prodotto. Il fornitore rimanda espressamente la verifica alla demo: «Durante la demo puoi verificare anche quali dati esportare e in quali formati» (home, sezione prezzi).

| Percorso | Natura | Formato | Evidenza |
|---|---|---|---|
| Export dallo studio | — | [N] | Home (rinvio alla demo) |
| Fatturazione elettronica e Sistema TS | Documenti fiscali | FatturaPA [I]. Il blog richiede che ogni documento conservi «numero, data, versione XML, invio, ricevute ed eventuali scarti»; export dei file [N] | Home, blog |
| Documenti firmati con OTP | Documenti | Il blog indica che «Il PDF finale deve essere archiviato insieme agli elementi del processo previsti» e che il firmatario «può ricevere o scaricare una copia». È un principio editoriale, non una descrizione dell'export | Articolo «Firma OTP per consensi e contratti» |

**Il blog non descrive il prodotto.** Gli articoli elencano ciò che *un* gestionale dovrebbe permettere: «Uno studio deve poter estrarre dati e documenti in formati comprensibili»; dati da esportare: «Dati identificativi, anamnesi, diario, diagnosi, odontogramma, piani, prestazioni, immagini, documenti e tracciabilità delle revisioni». Sono raccomandazioni generali del fornitore, non dichiarazioni su GestionaleDentale.it, e qui **non** vengono contate come evidenze di contenuto.

### P3.2 Struttura interna documentata

Nessuna. Il sito descrive solo le aree funzionali:
- cartella con anamnesi, diario clinico, odontogramma;
- piani di cura, preventivi, consensi e firme OTP;
- incassi con metodo, data, importo e riferimento;
- radiografie con «supporto all'analisi» tramite AI;
- permessi per ruolo che distinguono «Creazione, esportazione, firma, rimborso e cancellazione»;
- log delle esportazioni («chi ha aperto, modificato, esportato o firmato un elemento e quando»).

L'esportazione esiste quindi come azione soggetta a permesso e a registrazione [D], ma oggetto e formato non sono descritti [N].

### P3.3 Contenuto per categoria

Tutte le categorie: **N**. Fatture: FatturaPA plausibile [I]. Documenti firmati: PDF plausibile [I].

### P3.4 Collegamenti fra dati

Non documentati.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Demo con dati fittizi, indicata dal fornitore stesso come sede della verifica (passo 4): menu di export, formati, categorie.
2. Documenti contrattuali SaaS e DPA (consegnati all'onboarding): clausole su export e cessazione.

**Per dimostrare un limite effettivo:** nessun elemento disponibile. Servono i punti 1 e 2.

**Fonti del passo 3 (lette integralmente il 2026-12-05):** https://gestionaledentale.it/ ; https://gestionaledentale.it/faq ; https://gestionaledentale.it/prezzi ; https://gestionaledentale.it/software-gestionale-dentale/termini-condizioni ; https://gestionaledentale.it/software-gestionale-dentale/blog/migrazione-dati-nuovo-gestionale-dentale ; …/blog/odontogramma-digitale-interattivo ; …/blog/firma-otp-consensi-contratti-studio-dentistico ; …/blog/anamnesi-consenso-informato-digitale-dentista ; https://gestionaledentale.it/sitemap.xml.

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R21). Le evidenze dei passi 2 e 3 restano valide.

- La demo indicata dal fornitore come sede della verifica richiede un account: non creato.
- **Serve:** una decisione interna sull'account, poi menu di export, formati e categorie sul caso fittizio comune. Servono anche contratto SaaS e DPA, per le clausole su export e cessazione. **Sospeso:** tutte le categorie.

---

## Passo 5 — Fattibilità e autonomia

> **Valutazione:** 2026-12-05 · **Sintesi comparativa:** [`05_fattibilita.md`](../05_fattibilita.md). Basata sulle evidenze dei passi 2–4 (sito, FAQ, prezzi, termini del sito e articoli blog letti integralmente; contratto SaaS e DPA non pubblici; nessuna prova pratica eseguita, R21). Variante unica: **100% cloud SaaS** (con app mobile companion *GesDent*), piani **Base** e **Completo** (durata minima 12 mesi).

### A. Ottenimento dei dati

- **Percorso autonomo:** nessuna procedura di esportazione è documentata pubblicamente. Il fornitore stesso rimanda esplicitamente la verifica alla demo («Durante la demo puoi verificare anche quali dati esportare e in quali formati») [D].
- **Indizi di piattaforma:** il sistema prevede l'azione `esportazione` nei permessi per ruolo e registra i log delle esportazioni [D], ma non documenta quali entità si esportino né in quale formato [N]. (Gli articoli del blog elencano raccomandazioni generali su cosa *un* gestionale dovrebbe esportare e non descrivono il prodotto.)
- **Condizioni contrattuali:** contratto SaaS e DPA sono consegnati solo all'onboarding e non sono pubblici [D]. Durata minima 12 mesi; disdetta online con PIN; la disdetta non comporta la cancellazione dei documenti clinici o fiscali, ma finestre di accesso ed estrazione post-disdetta non sono note [N].
- **Stato verifica:** nessuna prova eseguita (la demo/prova di 14 giorni richiede account, R21).

### B. Possibilità di trasferimento

- **Stato attuale:** **non valutabile** per tutte le categorie (tutto **N** al passo 3; fatture XML FatturaPA e PDF firmati con OTP sono solo ipotesi [I]).
- **Differenza tra piani:** odontogramma, radiografie, firme OTP e magazzino sono presenti solo nel piano **Completo** (€74,99/mese vs Base €49,99/mese) [D].
- **Esclusioni vs non verificati:** nessuna categoria è provata esplicitamente esclusa; tutte restano **non verificate** [N].
- **Condizioni perché funzioni:** osservare la demo/prova su caso fittizio 6.1 (R21) per verificare cosa produca la funzione di esportazione e acquisire contratto SaaS e DPA.

### C. Difficoltà di costruzione, manutenzione e lavoro ricorrente

- **Valutazione complessiva:** **non valutabile** (lavoro iniziale, manutenzione e lavoro ricorrente) in assenza di qualsiasi evidenza su formati, tracciati o API.

### D. Autonomia del dentista

- **Autonomia documentata:** nessuna (esiste solo un permesso di ruolo `esportazione`, senza oggetto né formato documentati).
- **Autonomia verificata operativamente:** **nessuna** (R21).
- **Percorso plausibile:** **percorso ancora non valutabile** fino alla verifica in demo (R21).

### E. Assistenza

| Fase | Problema concreto | Chi interviene | Natura della necessità |
|---|---|---|---|
| Ottenimento dati | Chiarimento di formati, categorie esportabili e condizioni contrattuali di uscita (non pubblici) | Vecchio fornitore (AVSOF) | **Non accertata** (mancanza di documentazione ≠ obbligo) |
| Interpretazione e caricamento | Dipende integralmente dagli esiti di R21 | Assistenza del nuovo sistema | **Non valutabile** |

### F. Controlli, limiti e prove decisive

- **Controlli necessari:** verificare in demo se il permesso `esportazione` copra l'intero archivio (inclusi odontogramma, radiografie e firme OTP del piano Completo) o solo singoli elenchi/documenti, e controllare la coerenza sul caso fittizio 6.1.
- **Prova decisiva che può cambiare la valutazione (R21):** attivare la demo/prova gratuita di 14 giorni (previa decisione interna) con il caso fittizio 6.1 per ispezionare menu, formati e categorie di export, acquisendo contratto SaaS e DPA consegnati all'onboarding.
