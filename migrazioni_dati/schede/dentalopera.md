# DentalOpera NEXT (MedicalOpera) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** cloud (web), unica variante commercializzata («DentalOpera NEXT») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | MEDICALOPERA S.r.l. s.u., P.IVA IT 03196810307 (dal censimento) |
| Prodotto | DentalOpera NEXT, gestionale cloud; hosting nello Spazio Economico Europeo (dal censimento) |
| Prezzo | Pagina prezzi: **€88/mese** [D] |
| Documentazione | «Guida all'utilizzo» pubblica, organizzata per aree; guide operative sul blog con date **2019** (versione precedente a «NEXT»?) e articoli 2025 [D] |

**Avvertenza sulla versione:** le guide che descrivono pulsanti di download risalgono a luglio 2019. Non è documentato se l'interfaccia di DentalOpera NEXT conservi gli stessi pulsanti [N].

## 2. Prerequisiti
- Account attivo con accesso alle sezioni interessate. La gestione dei «permessi differenziati» per ruolo è dichiarata [D]; quali ruoli possano scaricare i dati non è documentato [N].

## 3. Procedura autonoma
Nessuna procedura di esportazione **dell'intero archivio** è documentata. Sono documentati download **parziali** (guide 2019, menu come riportati):

| Area | Procedura documentata | Uscita |
|---|---|---|
| Richiami | Sezione `RICHIAMI` → tasto verde in alto a destra «⇓»: «il download del file XLS partirà in automatico» (2019) [D] | XLS dei richiami visualizzati |
| Statistiche | Quattro sezioni: `PAZIENTI`, `APPUNTAMENTI`, `PIANI DI CURA`, `ANALISI REDDITUALE`. Tabelle scaricabili con «⇓ SCARICA» in Appuntamenti, Piani di cura e Analisi reddituale (2019) [D]. Per la sezione Pazienti non è citato alcun download | Tabelle aggregate (formato [N]) |
| Fatture | Sezione `FATTURE`: «è possibile scaricare il file con le specifiche delle fatture… tasto verde SCARICA» (2019) [D] | File elenco fatture (formato [N]) |
| Fatture elettroniche **ricevute** | `AMMINISTRAZIONE – FATTURE ELETTRONICHE RICEVUTE` → «SCARICA TUTTE»: «un file formato .ZIP… al suo interno ci saranno i file XML» (2019) [D] | ZIP di XML (solo passive) |
| Fatture elettroniche emesse | `AMMINISTRAZIONE – INVIO FATTURA ELETTRONICA`: invio al destinatario; download massivo non citato [N] | — |
| Magazzino | «scaricare in formato XLS la tua Lista Prodotti con i relativi movimenti di carico e scarico» (2019) [D] | XLS |
| Agenda governata (pagina prodotto attuale) | Voce «Export analitico pazienti — Dati esportabili per analisi e reportistica» [D]; menu e campi [N] | [N] |

Dichiarazione generica (blog, 11/09/2025): «Export dei dati su richiesta, come previsto dal diritto alla portabilità del GDPR… La funzione di export dati è semplice, veloce e completa» [D]. È un'affermazione commerciale: non indica menu, formato né categorie, e riguarda il diritto del singolo paziente, non necessariamente l'archivio dello studio.

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | «Export analitico pazienti» dichiarato [D]; contenuto [N] |
| Agenda | Solo tabelle statistiche sugli appuntamenti [D]; elenco appuntamenti [N] |
| Cartella clinica, odontogramma | [N] |
| Piani di cura, preventivi | Tabelle statistiche dei piani di cura [D]; dettaglio [N] |
| Fatture | File elenco fatture [D]; XML solo per le fatture **ricevute** [D] |
| Pagamenti | Analisi reddituale (aggregata) [D]; movimenti [N] |
| Immagini, consensi, documenti firmati, allegati | [N] |
| Altro | Richiami (XLS), magazzino (XLS) [D] |

Nessuno di questi download costituisce un archivio completo e ricaricabile [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** canali e livelli di assistenza non descritti nelle fonti lette, salvo la demo guidata [N].
- **(b) Estrazione in uscita:** nessun servizio documentato per chi lascia DentalOpera [N]. La pagina prezzi parla di migrazione solo **in ingresso** e indica che «tempi, modalità e gestione dati» della disdetta sono spiegati prima dell'attivazione [D]; il contenuto di queste condizioni non è pubblico [N].
- **(c) Necessità:** **non accertata**. Sono documentati solo download parziali (guide 2019). L'export «completo» è solo una dichiarazione del blog, senza procedura. Non è noto se in NEXT esista un export completo self-service [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- «Puoi disdire in qualsiasi momento senza necessità di preavviso» (FAQ prezzi) [D].
- Termini contrattuali / DPA non pubblici: non trovati nella sitemap del sito (201 URL esaminati) [N].
- Cosa accade ai dati e per quanto restano accessibili dopo la disdetta [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Prezzi e FAQ — https://www.dentalopera.it/prezzi/
- Richiami (18/07/2019) — https://www.dentalopera.it/come-gestire-i-richiami/
- Statistiche (22/07/2019) — https://www.dentalopera.it/come-gestire-le-statistiche-del-tuo-studio-dentistico/
- Amministrazione, fatture (19/07/2019) — https://www.dentalopera.it/lamministrazione-dello-studio-dentistico-incassi-fatture-e-proforma/
- Fatturazione elettronica (19/07/2019) — https://www.dentalopera.it/fatturazione-elettronica-nello-studio-dentistico/
- Magazzino (19/07/2019) — https://www.dentalopera.it/la-gestione-del-magazzino/
- Agenda governata — https://www.dentalopera.it/agenda-governata/
- Blog dati sensibili (11/09/2025) — https://www.dentalopera.it/proteggere-i-dati-sensibili-dei-pazienti-una-priorita-per-ogni-studio-dentistico/
- Guida all'utilizzo (indice delle sezioni) — https://www.dentalopera.it/guida-allutilizzo/
- Articolo sul cambio gestionale (solo consigli generali, nessuna procedura) — https://www.dentalopera.it/cambiare-gestionale-odontoiatrico-e-organizzare-il-passaggio/

**Verifiche necessarie:**
1. Domanda a MedicalOpera: «In DentalOpera NEXT esiste un'esportazione completa dell'archivio (anagrafiche, agenda, diario/cartella, odontogramma, piani e preventivi, fatture emesse, incassi, consensi firmati, immagini/allegati)? In quale formato? Alla disdetta, entro quanto tempo e a quale costo consegnate i dati?».
2. Verifica che i pulsanti documentati nel 2019 esistano ancora in NEXT (sessione osservata su demo con dati fittizi).
3. Copia di condizioni contrattuali e DPA.
