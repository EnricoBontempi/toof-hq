# Open Kanino (Lime Time Software) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** 100% cloud (browser, `app.openkanino.it`); piani FREE, PLUS, ENTERPRISE · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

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
