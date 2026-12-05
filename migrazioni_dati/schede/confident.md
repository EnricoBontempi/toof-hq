# ConfiDent (Media Lab S.p.A.) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Desktop *Basic*, *Pro*, *Full* (Windows) · Cloud *ConfiDent X* (= «ConfiDent Cloud») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Media Lab S.p.A., sede legale Milano, sede operativa Follo (SP), P.IVA 01228050116 |
| Edizioni | FAQ: «quattro: tre installabili localmente sui PC e una in versione Cloud» [D]. La pagina `confident/` chiama la versione cloud **«Confident X Cloud»** e scrive «PRO e FULL versione desktop e **Confident X per la versione in Cloud**» → **ConfiDent X e ConfiDent Cloud sono la stessa edizione** [D] (chiarisce la lacuna del censimento) |
| Requisiti desktop | Full: Windows 7 o successivo (consigliato 10), 2 GB RAM [D] |
| Licenza | Basic/Pro/Full una tantum (Full €1950); Cloud a canone mensile [D] |
| Fonti | `mlsw.com` **ora leggibile via browser** (2026-12-05) |

## 2. Prerequisiti
- Supporto e aggiornamenti per Basic/Pro/Full solo con **contratto di assistenza annuale** (livelli BASE: chat in-app, e-mail, aggiornamenti; UNIVERSAL: anche telefono illimitato e connessione remota); nel Cloud l'assistenza è inclusa nel canone [D].

## 3. Procedura autonoma
**Nessuna procedura di esportazione o di backup dell'archivio è pubblicamente documentata.**
Elementi documentati:
- FAQ GDPR: «database criptato»; «Per il paziente… diritto alla portabilità dei dati» [D] — riguarda il singolo interessato, senza formato né procedura.
- Fatture elettroniche XML generate dal gestionale (servizio MiaFatturaElettronica per invio/conservazione) [D].
- «Statistiche» (Full): su pazienti, fatturato, prestazioni, incassi e acquisti [D]; export [N].
- Funzione «Storicizzazione dei dati» nell'elenco funzioni [D]; significato [N].

## 4. Risultato ottenuto
[N] per tutte le categorie salvo fatture XML [D]. Desktop: il database è dichiarato **cifrato** → la copia dei file del database da parte dello studio non garantirebbe dati leggibili [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** per Basic/Pro/Full solo con contratto di assistenza annuale; canali: pagina contatti `mlsw.com/confident/contatti/`, chat in-app, e-mail supporto; `info@mlsw.com`, +39 0187 517775 (da censimento, snippet) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione pubblica su export o backup e il contratto Cloud. Il database è dichiarato cifrato [D], ma non è noto se lo studio possa ottenerne da sé una copia o un export leggibile [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Cloud: dati su server cifrati UE, una copia in Francia e una in Germania [D]. Contratto SaaS, DPA e clausole di uscita non pubblici [N].
- «Il titolare dei dati è sempre e comunque il Proprietario della Licenza in tutte le versioni» [D] (dichiarazione di principio, non procedura).

## 8. Evidenze e lacune
**Fonti (browser, 2026-12-05):**
- https://mlsw.com/confident/faq/
- https://mlsw.com/confident/ (edizioni, prezzi, «Confident X Cloud»)
- https://mlsw.com/confident/confident-cloud/
- https://mlsw.com/confident/confident-full/ (requisiti, statistiche)
- https://mlsw.com/confident/miafatturaelettronica/
- https://mlsw.com/page-sitemap.xml (nessuna pagina manuale/condizioni)
- Ricerca web «ConfiDent backup/esportare»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Media Lab, distinta per desktop e ConfiDent X: «Come può lo studio esportare l'archivio completo (anagrafiche, agenda, scheda dentale, schede parodontale/ortodontica/gnatologica, piani/preventivi, fatture, pagamenti, immagini, documenti)? Il database cifrato può essere consegnato decifrato o in tracciati aperti? Con quali costi e tempi? Cosa prevede il contratto Cloud alla cessazione?».
2. Prova sulla demo desktop di 30 giorni (download pubblico) con dati fittizi: menu di stampa/esportazione, file del database.
