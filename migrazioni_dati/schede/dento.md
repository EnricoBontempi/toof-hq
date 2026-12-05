# Dento (progetto di Germano Usoni) — scheda di esportazione (Passo 2)

**Blocco:** B · **Varianti:** runtime FileMaker monoutente (Mac e Windows); multiutenza in LAN con FileMaker Pro / FileMaker Server · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dall'autore (sito, blog, forum), non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Titolare | Germano Usoni (autore, odontoiatra); sviluppo con programmatori FileMaker esterni [D] |
| Prodotto | Dento (storicamente Dent-One); ultima versione in download: **6.9.8** per Mac e Windows (runtime) [D] |
| Piattaforma | FileMaker; «La versione di FileMaker con cui è fatto Dento è la 17» (risposta dell'autore, 11/09/2025) [D]; file `.fmp12` |
| Licenza | «Condizioni generali di contratto di licenza d'uso del software DentO»: concessione **gratuita** (§3.1), consegna tramite link dopo registrazione (§3.2), **nessun servizio di manutenzione o personalizzazione** (§3.4) [D] |
| Assistenza | Forum/blog pubblico e consulenti/programmatori terzi indicati sul sito, a pagamento [D] |

## 2. Prerequisiti
- Accesso alla cartella di Dento sul computer (o sul server FileMaker in multiutenza) [D].
- Password «dati studio»: generata all'attivazione e inviata nella mail di attivazione; «Dopo la prima modifica dati la password cambia» [D]. Non è documentato se serva anche per esportare [N].
- Per leggere i file esportati fuori da Dento serve un'applicazione FileMaker; il runtime gratuito non offre il comando «recupera» né l'accesso alla struttura [D/I] (l'autore: il comando «recupera» c'è «solo se si ha una licenza di FileMakerPro»).

## 3. Procedura autonoma
**Esportazione dati (per passaggio di versione), documentata nel forum dall'autore:**
1. In Dento: `Impostazioni > Dati studio > Esporta dati` (citata anche come `Impostazioni->Dati studio->Esportazione dati`) [D].
2. Il programma crea «diversi file temporanei che contengono i dati», chiamati «temp (più un numero identificativo).fmp12», nella cartella **Documenti** del computer [D]. Numero riportato: «mi pare 29» (2015); un utente ne trova 34 (2016) [D].
3. Al termine il programma si chiude da solo [D].
4. All'apertura di un Dento nuovo, il programma chiede se importare i vecchi dati [D].

Problemi documentati:
- Errore «L'account e la password inseriti non possono essere utilizzati per accedere a questo file»: per l'autore va ignorato e l'export ripetuto [D].
- Il «MANUALE STUDIO» personalizzato non viene esportato (segnalazione utente, 2017) [D].
- Dalle versioni 1.0/2.0 la migrazione richiede interventi manuali (struttura del tariffario cambiata) [D].
- Esportazione da Mac a Windows: «questi file si possono copiare da Mac a Windows per reimportarli. Problema: 1) non l'ho mai fatto» [D].

**Backup:** nessuna funzione dedicata è documentata. Gli utenti copiano a mano l'intera cartella Dento su chiavetta o disco; con FileMaker Server si possono programmare backup automatici [D].

**Altri export:**
- Fatture elettroniche: dall'elenco fatture, pallino grigio → «Genera XML» crea sul desktop la cartella «XML Fatture», con sottocartelle per data (Dento 6.9.x, 2018) [D].
- Fatture per il Sistema TS: export in `.txt` (per XDent), `.csv` (per AlfaDocs) e `.xlsx` (Excel) (Dento 6.9.1, 2019) [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Archivio complessivo (anagrafiche, piani di lavoro, fatture, prima nota, agenda…) | File `temp*.fmp12` (circa 29–34) prodotti da «Esporta dati» [D]. Contenuto tabella per tabella e categorie escluse [N], tranne il manuale studio personalizzato (escluso) [D] |
| Fatture | XML FatturaPA [D]; tracciati TS in txt/csv/xlsx [D] |
| Immagini, documenti, consensi | [N] (se sono contenitori nei file FileMaker o file esterni) |

**Leggibilità da terzi:** i `.fmp12` sono file FileMaker. Si leggono con FileMaker Pro, se l'account e la password lo consentono. Il messaggio di errore su «account e password» fa pensare che i file siano protetti [I]. L'esportazione è pensata per essere reimportata **in Dento**, non per un altro programma [D].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** non c'è un fornitore commerciale: la licenza esclude manutenzione e personalizzazioni (§3.4) [D]. C'è un forum pubblico con risposte dell'autore [D].
- **(b) Estrazione:** l'autore indica un programmatore disponibile per i trasferimenti di dati «per chi lo richiede» (2012) e check-up dei dati durante i corsi (2019) [D]. Contatti sul sito; tariffe [N].
- **(c) Necessità:** la funzione `Esporta dati` è eseguita dall'utente [D, forum]. Per **leggere** i file `.fmp12` fuori da Dento servono FileMaker e, forse, credenziali. Se queste siano ottenibili senza l'autore o un programmatore **non è accertato** [N].

## 6. Costi e tempi
- Programma: gratuito [D].
- Intervento di un programmatore: non noto. L'autore scrive solo che il corso costa «molto meno di quello che paghereste per un intervento dei programmatori» (2019) [D].
- Durata di esportazione e importazione: [N] (l'autore invita solo ad «aspettare» durante l'importazione).

## 7. Condizioni pratiche
- Licenza §8.3: vieta di registrare o esportare «dell'accesso e di tutte le azioni conseguenti l'accesso stesso» (clausola di riservatezza sull'accesso al software). Non riguarda i dati clinici dello studio [I]. Licenza §4.4: consentita una copia di backup del software [D].
- Licenza §11.6: il licenziatario è l'unico responsabile dei dati [D].
- La licenza non parla di esportazione dei dati né di formati [D].
- Programma ancora scaricabile e forum attivo nel 2025 [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Licenza d'uso (PDF, letta integralmente; contiene dati personali dell'autore non riportati qui) — https://dento.it/wp-content/uploads/2018/11/licenza.pdf
- Assistenza Dento (forum: procedura di esportazione, file temp*.fmp12, errori) — https://dento.it/assistenza-dento/
- Download (versione 6.9.8, runtime, registrazione obbligatoria) — https://dento.it/download-dento/
- Backup (discussione, 2013) — https://dento.it/backup/
- Modifica dati studio (password) — https://dento.it/modifica-dati-studio/
- Trasferimento dati da vecchie versioni (2012) — https://dento.it/trasferimento-dati-da-vecchie-versioni/
- Esportazione dati da Dento 1.0 a 2.1 (2010) — https://dento.it/esportazione-dati-da-dento-1-0-a-2-1/
- File XML fatture (2018) — https://dento.it/creazione-del-file-xml-da-elenco-fatture-dento-6-9/
- Export TS (2019) — https://dento.it/esportazione-al-formato-ts-con-alfadocs/
- Check-up dati ai corsi (2019) — https://dento.it/unoccasione-da-non-perdere-per-i-vostri-dati/
- Sitemap (588 URL; ricerca per parole chiave su esportazione, backup, XML, import) — https://dento.it/wp-sitemap.xml

**Verifiche necessarie:**
1. Su un'installazione con dati fittizi: eseguire `Esporta dati` ed elencare i `temp*.fmp12` (tabelle, campi, eventuale password). Verificare se FileMaker Pro li apre e li esporta in CSV/XLSX.
2. Dove sono salvate immagini e documenti del paziente (contenitori interni o file esterni).
3. Domanda all'autore o al programmatore di riferimento: «È possibile ottenere un'esportazione in formato aperto (CSV/XLSX) di tutte le tabelle, e con quali credenziali FileMaker?».
