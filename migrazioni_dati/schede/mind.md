# MIND (ANDILAB / ANDI) — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante:** 100% cloud (web `mind.andi.it` + app iOS/Android) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | ANDILAB S.r.l., P.IVA 01619590290 (collegata ad ANDI) |
| Prodotto | MIND, abbonamento **€1.800/anno** IVA esclusa, rinnovo automatico; sconto soci ANDI [D] |
| Hosting | Amazon AWS, Spazio Economico Europeo; backup giornaliero dell'intera banca dati da parte di ANDILAB (T&C §2.3) [D] |
| Contratto | **«Termini e Condizioni di utilizzo del servizio MIND», ultimo aggiornamento 09/09/2025** — PDF pubblico, linkato dalla pagina prezzi (non individuato nel censimento) |

## 2. Prerequisiti
Abbonamento attivo; profili utente con permessi configurabili [D]. Permessi necessari per eventuali export [N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata pubblicamente** (sito, FAQ, pagina funzionalità, T&C). Funzioni con uscita documentata: fatture elettroniche e invio Sistema TS con report di esito [D]; «Statistiche e reportistica di studio» [D] (export [N]).

**Vincolo rilevante per percorsi alternativi:** T&C §8 vieta di «Accedere, monitorare o copiare i Servizi o i contenuti mediante strumenti automatizzati (es. robot, spider, scraper, data mining, ecc.)» e di «Accedere o manomettere aree non pubbliche» [D] → l'estrazione automatizzata dall'interfaccia web non è un percorso contrattualmente ammesso. Nessuna API pubblica documentata [N].

## 4. Risultato ottenuto
[N] per tutte le categorie, salvo fatture XML/STS [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** inclusa nell'abbonamento (telefono, chat, e-mail); per problemi «non imputabili ad ANDILab» costi aggiuntivi **fino a €100/ora** (T&C §2.2) [D], senza indicare se un'estrazione per migrazione rientri in questa voce [N]. Canali: `mind@andilabsrl.it`, PEC `andilabsrl@pec.it`, tel. 0425 1600105, WhatsApp 377 5927906.
- **(b) Estrazione in uscita:** nessun servizio documentato. Alla risoluzione: «ANDILab srl **non ha l'obbligo di mantenere, memorizzare o trasferire alcun dato relativo agli account** dell'Utente. I dati memorizzati all'interno di MIND… seguono… la disciplina… stabilita nell'atto di **Nomina a responsabile esterno ex articolo 28 GDPR** (modello standard fornito alla sottoscrizione)» (§13.3) [D]. La restituzione dipende quindi dal DPA, che non è pubblico [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione di funzioni di export e il testo del DPA [N]. Il divieto di estrazione automatizzata (§8) esclude lo scraping come alternativa contrattualmente ammessa [D].

## 6. Costi e tempi
Non documentati per l'estrazione (eventuale tariffa oraria massima €100 se considerata assistenza non imputabile).

## 7. Condizioni pratiche
- Disdetta in qualsiasi momento con **preavviso di 14 giorni** via e-mail/PEC (§10.2, §13.2); cancellazione account anche «tramite le funzioni dei Servizi» (§13.2) [D].
- A fine contratto ANDILAB non può più usare i dati; cancellazione allo scadere del periodo di custodia previsto per legge (§11.5) [D].
- Per l'ingresso in MIND, il cliente deve fornire i dati del vecchio gestionale «in un formato idoneo all'acquisizione automatizzata» (§11.4): clausola speculare che mostra l'aspettativa che sia il vecchio fornitore a consegnare il database [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- T&C MIND 09/09/2025 (letti integralmente) — https://mindresources.andi.it/documenti/legal/MIND_TERMINI_E_CONDIZIONI_09_09_25.pdf (§2.2, §2.3, §8, §10.2, §11.4–11.5, §13.2–13.3)
- Prezzi — https://mindgestionaleodontoiatrico.andi.it/piani-e-prezzi/
- FAQ (testo completo degli accordion) — https://mindgestionaleodontoiatrico.andi.it/faq/
- Funzionalità — https://mindgestionaleodontoiatrico.andi.it/funzionalita/
- Login applicazione — https://mind.andi.it/

**Verifiche necessarie:**
1. Domanda ad ANDILAB: «Esiste in MIND una funzione di esportazione (pazienti, agenda, cartelle e schede dentali, piani/preventivi, fatture, pagamenti, documenti FEA, immagini)? Su richiesta consegnate l'intero archivio, in quale formato, con quali costi e tempi, e fino a quando dopo la disdetta?».
2. Copia del modello di nomina a responsabile ex art. 28 (clausole di restituzione).
3. Sessione osservata su account di prova (demo prenotabile) con dati fittizi.
