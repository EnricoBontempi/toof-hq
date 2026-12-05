# FACILE.net (Infomedica) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti/ambienti:** on-premise (rete dello studio), ibrida (Remote App con dati nello studio), «cloud» su **Windows 365** (PC Windows ospitato) — lo stesso programma Windows in tre infrastrutture · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Infomedica S.r.l. (Lissone MB / Milano) |
| Prodotto | FACILE.net (storicamente FACILE, DOS → Windows); moduli IMAGES.net (immagini, registro radiografico), IMCEPH.net |
| Edizioni (listino 2026) | Quattro colonne di licenza da €1.980 a €4.980 (nomi delle colonne non estratti dal PDF) + postazione aggiuntiva €420; manutenzione dal 2° anno: monoutenza €376,64 / multiutenza €677,97 (IVA esclusa) [D]. «Formula All Inclusive»: 3 postazioni, 60 mesi, poi €65,29/mese per sola manutenzione [D] |
| Requisiti | PC Windows Core i3/4 GB minimo [D] |
| Motore dati | [N] |

## 2. Prerequisiti
- Licenza e contratto di manutenzione (assistenza telefonica, telematica, aggiornamenti) [D].
- Profili utente con password e permessi configurabili per ruolo [D] → gli export potrebbero richiedere un profilo abilitato [I].
- «Assistenza Sistemistica… e configurazione dei Backup» compresa nella formula All Inclusive [D] → i backup sono configurati dal fornitore [D].

## 3. Procedura autonoma
Nessuna procedura di export dell'archivio completo documentata. Export **parziali** documentati sulla scheda prodotto (menu esatti [N]):
| Area | Export dichiarato |
|---|---|
| Contabilità | «Bilanci, stampe dei registri e movimenti raggruppati per fornitore, cliente o sottoconto, possono essere **esportati in Excel**» (registri vendite, acquisti, cronologico, scadenzari) |
| Magazzino | «report esportabili in Excel» |
| Controllo di gestione | aree di analisi: Pazienti (anagrafiche e situazioni contabili), Attività clinica, Produzione operatori, Pagamenti e scadenze, Richiami, Immagini (ricerca); **«analisi personalizzate»** create dall'utente — export [N] |
| Fatture | XML FatturaPA; «Invio Fatture Emesse al proprio Consulente Fiscale in formato XML» |
| Documenti | Modulistica generata in **Microsoft Word** (preventivi, estratti conto, fatture, lettere, consensi) |
| Archivio documenti **MEMORIA ISO** | Archivia nella scheda paziente documenti generati (preventivi, consensi, anamnesi, anche firmati con firma grafometrica) e file importati: `.doc .docx .rtf .pdf .xls .xlsx .bmp .jpg .png .mp3 .avi .stl`. Come siano salvati su disco e se siano esportabili in blocco [N] |

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Anagrafiche | Area di analisi «Pazienti» (export [N]) |
| Agenda | [N] |
| Cartella, odontogramma, parodontale, piani | [N] |
| Fatture, pagamenti, contabilità | Excel (registri, scadenzari), XML [D] |
| Documenti, consensi firmati | MEMORIA ISO (file nei formati sopra) [D]; estrazione in blocco [N] |
| Immagini | IMAGES.net (formato/archivio [N]) |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** teleassistenza su ogni PC (connessione cifrata) e assistenza telefonica lun–ven 9–13 / 14–19, sab 9–13 [D]. Servizi IT di backup, server on-premise/Remote App, «criptazione e wiping» offerti dalla divisione informatica [D].
- **(b) Estrazione in uscita** per migrazione verso terzi: nessun servizio documentato [N].
- **(c) Necessità:** **non accertata**. Mancano documentazione su export dell'archivio clinico, motore del database e accesso dello studio ai backup. Nella formula All Inclusive la configurazione dei backup è del fornitore [D], ma non è noto se lo studio possa usarli da sé [N].

## 6. Costi e tempi
Non noti per l'estrazione. Listino documentato solo per licenze e manutenzione (sopra).

## 7. Condizioni pratiche
- Nella variante Windows 365 «la gestione… dei backup e della protezione dei dati è definita in base alle esigenze dello Studio» [D].
- Contratti di licenza d'uso e manutenzione citati ma non pubblici («I servizi di Manutenzione sono dettagliati nei contratti di LICENZA D'USO e MANUTENZIONE SOFTWARE») [D].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Scheda prodotto (testo integrale) — https://imedica.it/software-dentisti/software-gestionale-dentisti/
- Listino prezzi 2026 (PDF, letto) — https://imedica.it/download/listino_prezzi.pdf
- Formula All Inclusive (PDF, letto) — https://imedica.it/download/all_inclusive.pdf
- Brochure (PDF, letta: nessun riferimento a export; cita «Sistemi di backup», «Criptazione e wiping») — https://imedica.it/download/brochure.pdf
- Ricerca web «FACILE.net backup/database/esportazione»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Infomedica: «Lo studio può esportare l'intero archivio (anagrafiche, agenda, diario, odontogramma, parodontale, piani/preventivi, fatture, pagamenti, documenti MEMORIA ISO, immagini IMAGES.net)? Da quali menu e in quali formati? In alternativa fornite database o tracciati su richiesta, con quali costi e tempi? Quale motore di database usa FACILE.net?».
2. Copia dei contratti di licenza e manutenzione (clausole su restituzione e cessazione).
3. Sessione osservata con dati fittizi: export Excel delle analisi «Pazienti» e «Attività clinica»; struttura delle cartelle MEMORIA ISO.
