# DrawDent Desktop / DrawDent Cloud (Il-Software.it) — scheda di esportazione (Passo 2)

**Blocco:** B · **Varianti (tenute separate):** **Desktop** (Windows, licenza perpetua, dati in locale) e **Cloud** (browser, Aruba Italia) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | DrawDent Desktop | DrawDent Cloud |
|---|---|---|
| Fornitore | il-software di Selenia Farruggia, Gravina di Catania (CT), P.IVA 05975660878 | idem |
| Prezzo | Licenza perpetua: Base €79, Intermedia €99, Avanzata €119, Premium €129; firma consensi opzionale €5,90/mese [D] | €15/mese per studio, senza applicazione IVA (regime forfettario); prova 30 giorni [D] |
| Dati | «Archivio sul PC dello studio o sulla rete locale» [D] | «Database ospitato in Italia con backup giornalieri» su infrastruttura Aruba S.p.A. [D] |
| Sistema | Windows (dalla 2000 alla 11, 32/64 bit) [D] | Browser [D] |
| Motore database | [N] | [N] |

La pagina «confronta-versioni-drawdent.html», non accessibile nel censimento (HTTP 999), è stata letta con il browser.

## 2. Prerequisiti
- **Desktop:** accesso al PC o alla cartella condivisa che contiene l'archivio [D].
- **Cloud:** account; gli accessi sono distinti per amministratore, collaboratore e segreteria [D]. Quale ruolo possa esportare non è documentato [N].

## 3. Procedura autonoma

### 3a. DrawDent Desktop
- **Backup:** «DrawDent permette di creare copie di backup degli archivi del gestionale. Le copie possono essere conservate su dischi esterni, unità di rete o cartelle sincronizzate con un servizio cloud scelto dallo studio» [D]. Menu e formato del backup [N]. Lo studio «è responsabile dell'organizzazione dei backup» [D].
- **Export parziali documentati** (menu esatti [N]):
  - Fatture elettroniche: file XML, da caricare poi su un portale esterno; DrawDent non invia allo SdI [D].
  - Sistema TS: «file Excel compatibile con la piattaforma ANDI "Brain Servizi"» [D].
  - Registro UDI: «Export automatico Excel», «esportazione dei dati» [D].
  - Stampa o salvataggio PDF di cartelle cliniche, odontogrammi, piani di cura, preventivi, consensi, ricevute e fatture [D].
- Nessuna esportazione dell'intero archivio in formato aperto è documentata [N].

### 3b. DrawDent Cloud
Nessuna esportazione completa è documentata. Export **parziali** dichiarati nella pagina prodotto (menu esatti [N]):

| Area | Uscita dichiarata |
|---|---|
| Agenda | «gli elenchi filtrati possono inoltre essere esportati in formato CSV» (filtri per paziente, periodo, operatore, sala, stato) [D] |
| Statistiche prestazioni | «esportare i risultati in formato CSV» (per categoria, paziente, operatore, stato, periodo) [D] |
| Prima Nota (movimenti) | «ricercati, filtrati, stampati ed esportati in formato compatibile con Excel» [D] |
| Registro UDI | singolo record o lista filtrata in CSV [D] |
| Preventivi, ricette, diario/timeline, note | stampa o salvataggio PDF [D] |
| Sistema TS | trasmissione diretta, con ricevute dei protocolli scaricabili [D] |

## 4. Risultato ottenuto
| Categoria | Desktop | Cloud |
|---|---|---|
| Anagrafiche | Dentro il backup (formato [N]) | Export dedicato [N] |
| Agenda | Backup [N] | CSV degli elenchi filtrati [D] |
| Cartella, odontogramma, piani di cura | PDF per stampa [D] | PDF (diario, preventivi) [D]; dati strutturati [N] |
| Preventivi | PDF [D] | PDF; prestazioni in CSV tramite statistiche [D] |
| Fatture | XML [D]; Excel per il TS [D] | Ricevute TS [D]; export fatture [N] |
| Pagamenti | [N] | Prima Nota in formato Excel [D] |
| Immagini, documenti, consensi firmati | Archiviati nella scheda paziente (PDF, Word, JPEG, radiografie) [D]; estrazione in blocco [N] | Allegati caricati manualmente [D]; estrazione [N] |

Il backup Desktop è una copia degli archivi del programma: non è documentato che un altro software possa leggerlo [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** e-mail, WhatsApp, teleassistenza (Desktop: «gratuita a vita»; Cloud: inclusa nel canone) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N]. In ingresso, per il Cloud l'assistenza «importa senza costi le anagrafiche dei pazienti da formati compatibili, come Excel o CSV. Non è previsto il trasferimento dello storico clinico, degli appuntamenti, dei documenti o delle fatture». Per il Desktop il fornitore valuta l'import «in base al formato disponibile» [D]. Riguarda l'importazione in DrawDent, non l'export.
- **(c) Necessità:** **non accertata** per entrambe le varianti. Desktop: il backup degli archivi è dichiarato come funzione dello studio [D], ma menu, formato e leggibilità esterna non sono documentati [N]. Cloud: sono documentati solo export parziali; non è noto se un export completo sia possibile da sé o tramite il fornitore [N].

## 6. Costi e tempi
Non noti per l'estrazione.

## 7. Condizioni pratiche
- **Desktop:** licenza perpetua senza costi annuali; «Il software e i dati rimangono residenti sul tuo computer» [D] → il programma resta utilizzabile [I].
- **Cloud:** «può essere disdetto in qualsiasi momento, senza vincoli contrattuali o penali» [D]. Il fornitore è responsabile del trattamento ex art. 28 [D]. Contratto/DPA e sorte dei dati dopo la disdetta non sono pubblici [N].
- Le «Condizioni generali di vendita e reso» riguardano solo i software scaricabili (licenza, consegna, niente recesso) e non parlano di dati in uscita [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Confronto versioni (letto con il browser) — https://www.il-software.it/confronta-versioni-drawdent.html
- DrawDent Cloud (pagina prodotto e FAQ completa) — https://www.il-software.it/gestionale-studio-dentistico-DrawDent-Cloud.html
- DrawDent Desktop (pagina prodotto e FAQ: backup, export, import) — https://www.il-software.it/software_dentisti.htm
- Condizioni di vendita e reso — https://www.il-software.it/condizioni-vendita-reso.html

**Verifiche necessarie:**
1. Domanda a Il-Software: «Per Desktop: quale motore di database e in quale formato è il backup? Esiste un export completo in CSV/Excel? Per Cloud: lo studio può scaricare l'intero archivio (pazienti, agenda, diario, odontogramma, piani, preventivi, fatture, incassi, allegati, consensi firmati)? Cosa accade ai dati dopo la disdetta e con quali tempi e costi li consegnate?».
2. Prova gratuita Cloud di 30 giorni con dati fittizi, per verificare gli export CSV (richiede registrazione: non svolta).
3. Copia del contratto Cloud e del DPA.
