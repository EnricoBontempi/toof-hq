# Hydradent (MindBitLabs) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | MindBitLabs, «in corso di formalizzazione come SRLS», «P.IVA in registrazione» [D] |
| Piani | Starter €20/mese, Solo €39, Studio €69, Clinica €139 (IVA esclusa); prova di 30 giorni senza carta [D] |
| Hosting | Database Convex su AWS in Irlanda (UE); file cifrati su Backblaze B2 Frankfurt [D] |
| Contratto | «Termini di Servizio», ultimo aggiornamento **29/09/2026**, pubblici. Nota in calce del fornitore: «Queste informative sono un template iniziale. Verranno aggiornate prima del primo cliente pagante con consulenza legale specializzata» [D] → **testo provvisorio** |

## 2. Prerequisiti
Account dello studio. L'export vale anche su piano scaduto (vedi sotto) [D]. Ruoli [N].

## 3. Procedura autonoma
> **Sintesi:** export JSON e file dichiarato dal fornitore. Se l'export sia autonomo o su richiesta non è accertato. Nessuna procedura self-service (menu, passaggi) è documentata e i Termini sono un «template iniziale» provvisorio.

- Termini §6: «Il Cliente può richiedere in qualsiasi momento, gratuitamente, l'esportazione completa dei dati in formato strutturato (**JSON**); i file (radiografie, audio, PDF) si scaricano a parte» [D]. Il verbo «richiedere» lascia aperto se l'export sia self-service o a richiesta [N].
- FAQ: «Export dei dati in JSON in qualsiasi momento (art. 20 GDPR)» [D]. Nella tabella comparativa: «GDPR export totale studio» [D].
- Pagina sicurezza: «Esportazione completa dei dati del paziente (JSON, file a parte)» — ✓ Attivo [D]. Riguarda il singolo paziente.
- «API & webhook pubblici» dichiarati (piano Studio: «API + webhook») [D]; documentazione [N].
- Fatture B2B in XML FatturaPA 1.2.2 [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Tutte le entità dello studio (anagrafiche, cartelle, fatture «ecc.») | JSON strutturato dichiarato [D]; modalità (autonoma o su richiesta) [N]; schema e completezza per categoria [N] |
| Radiografie, CBCT, STL, foto, audio, PDF | Scaricabili a parte [D]; struttura dell'archivio [N] |
| Fatture B2B | XML FatturaPA [D] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** supporto via e-mail (support@hydradent.com) nei giorni lavorativi [D]. Per i piani Enterprise: «Repository codice cliente disponibile come escrow» [D].
- **(b) Estrazione:** i Termini §6 prevedono che il Cliente possa «**richiedere**» gratuitamente l'esportazione completa in JSON [D]. Il testo non chiarisce se la richiesta si soddisfi con una funzione dell'applicazione o con un'esportazione eseguita dal fornitore [N].
- **(c) Necessità:** **non accertata**. Non c'è una procedura self-service documentata (menu, passaggi) per l'export dell'intero studio. La FAQ («Export dei dati in JSON in qualsiasi momento») non indica chi lo esegua [D/N]. Non si può quindi considerare superflua l'assistenza. I termini sono dichiarati dal fornitore stesso «template iniziale» provvisorio [D].

## 6. Costi e tempi
Export «gratuitamente» [D]; tempi [N].

## 7. Condizioni pratiche
- Recesso in qualsiasi momento da `Impostazioni → Abbonamento` o via e-mail (Termini §8) [D].
- «Dalla cessazione i dati restano disponibili per l'export per **90 giorni**, poi vengono cancellati definitivamente e in automatico, file compresi»; avvisi via e-mail 30 e 7 giorni prima [D].
- A scadenza della prova l'app va «in modalità sola lettura» (FAQ) [D].
- FAQ: «Export totale dei dati garantito gratis sempre, anche su piano scaduto» [D] (dichiarazione commerciale; i Termini fissano il limite dei 90 giorni).
- Fornitore in fase di avvio, con termini dichiaratamente provvisori → stabilità delle garanzie [I: da riverificare].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Termini di Servizio (29/09/2026; §3, §5, §6, §8) — https://hydradent.com/termini
- Home, prezzi, FAQ, confronto — https://hydradent.com/
- Sicurezza (tabella delle misure GDPR) — https://hydradent.com/sicurezza

**Verifiche necessarie:**
1. Prova di 30 giorni con dati fittizi: eseguire l'export JSON e documentare schema, entità (agenda, odontogramma, piani, preventivi, pagamenti, consensi) e modalità di download dei file (non svolta).
2. Testo definitivo dei Termini e DPA, quando pubblicati.
3. Documentazione delle API pubbliche.
