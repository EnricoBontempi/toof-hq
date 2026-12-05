# Dentus (jErgoSoft) — scheda di esportazione (Passo 2)

**Blocco:** B · **Variante:** applicazione Java installata (Windows, macOS, Linux), monoutenza o LAN; database sul PC, su un NAS o «sul sito… (in cloud)» · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | jErgoSoft S.r.l., Givoletto (TO), P.IVA 09292270015 (dal censimento) |
| Piani (prezzi pubblici) | Facile €41,50/mese, Standard €62,50/mese, Premium €121/mese, Elite €135/mese (mensile); con pagamento annuale €33,20 / €50 / €96,80 / €108 al mese; tutti «Monoutenza» con moduli diversi [D] |
| Tecnologia | «compatibile con tutte le versioni di Windows, Linux e MacOS, grazie all'uso di Java»; «Server e client possono avere differenti sistemi operativi» [D] |
| Database | «lo stesso server SQL utilizzato dalle grandi aziende come Facebook e Google» [D] → probabilmente MySQL/MariaDB [I]; motore esatto [N] |
| Collocazione dei dati | «Sul tuo PC della rete locale, o sul tuo NAS o sul sito per collegarti dove vuoi (in cloud)» [D] |

## 2. Prerequisiti
- Accesso al computer o al NAS che ospita il database (varianti locali) [I].
- I dati di persone che non hanno dato un consenso esplicito «vengono scritti in modo criptato» [D] → una copia grezza del database contiene campi cifrati [I].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata.** Le fonti dicono solo:
- «Una procedura di backup semplice e rapida permetterà di avere sempre una copia dei dati archiviata» [D]. Menu, formato e leggibilità del backup [N].
- «Scheda Riepiloghi»: ricerche filtrate su parcelle, pazienti, preventivi, immagini, appuntamenti, con grafici [D]. Export su file [N].
- Stampa di cartella clinica, schede anagrafiche e anamnestiche e agende [D].
- Invio dei dati al Sistema TS (modulo MEF730) e fatture elettroniche (video «ft-xml») [D]; contenitore e formato dei file in uscita [N].
- Modulo «Sync. Agenda» nei piani Premium ed Elite [D]; destinazione della sincronizzazione [N].

## 4. Risultato ottenuto
[N] per tutte le categorie, salvo stampe e dati TS/fatture XML [D].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** pagina `it/contattaci/`, teleassistenza; formazione in teleassistenza nei piani Premium ed Elite [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano menu e formato del backup dichiarato, export documentati e informazioni sulle chiavi dei campi cifrati [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
- Abbonamento mensile o annuale [D]. Condizioni contrattuali, disdetta e accesso ai dati dopo la fine dell'abbonamento non sono pubblici [N]. Non è documentato se il programma installato smetta di funzionare a fine abbonamento [N].
- Nessun manuale pubblico. Il blog del fornitore raccomanda ai dentisti di scegliere programmi «corredat[i] di un manuale d'uso», ma per Dentus il manuale non è pubblicato online [D/N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Caratteristiche (database SQL, backup, cifratura, piattaforme, collocazione del database) — https://www.dentus.it/it/caratteristiche-software-dentale/
- Funzionalità e moduli — https://www.dentus.it/it/funzionalita-software-dentale/
- Prezzi — https://www.dentus.it/it/prezzi-software-dentale/
- Gestione studio (Scheda Riepiloghi, fatture) — https://www.dentus.it/it/software-gestionale-dentale/gestione-studio/
- Gestione pazienti, Cartella clinica, Agenda — https://www.dentus.it/it/software-gestionale-dentale/gestione-pazienti/ · …/cartella-clinica/ · …/agenda-appuntamenti/
- Articolo «Qual è il miglior gestionale odontoiatrico» — https://www.dentus.it/it/news/5/qual-e-il-miglior-gestionale-odontoiatrico
- `sitemap.xml` assente (404); pagine trovate dai link della home. Ricerca web «Dentus jErgoSoft backup esportazione manuale»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a jErgoSoft: «Quale motore SQL usa Dentus? Come si esegue il backup e in quale formato? Lo studio può esportare anagrafiche, appuntamenti, cartelle/odontogramma, preventivi, parcelle, pagamenti, immagini e documenti in CSV/Excel? Quali campi sono cifrati e con quale chiave? Cosa succede ai dati e al programma a fine abbonamento? Costi e tempi di un'estrazione completa?».
2. Prova con dati fittizi (la pagina «prova-dentus-subito» richiede registrazione: non svolta).
