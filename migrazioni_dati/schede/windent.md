# Windent (Quaderno Elettronico / Zucchetti) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** Desktop/LAN Windows; servizio **«Quaderno Online»** (lo stesso programma su server remoti del fornitore — non emerso nel censimento) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Quaderno Elettronico S.r.l., Montevarchi (AR), P.IVA 02072670512 — Gruppo Zucchetti |
| Prodotto | Windent («Quaderno Elettronico» gestione studio odontoiatrico) |
| Versioni | Release `settembre 2026.08`; aggiornabile da `Gennaio 2017.01`; la tabella degli aggiornamenti risale ad `Aprile 2002` e distingue per il 2003 build **«VFP6»** e **«VFP3»** [D] |
| Tecnologia | Le sigle VFP indicano con alta probabilità **Visual FoxPro** per le versioni storiche [I]; motore attuale degli archivi [N] |
| Quaderno Online | «Potrai utilizzare Quaderno sfruttando i nostri server remoti… Quaderno si occupa di salvare i dati… e di installare gli ultimi aggiornamenti» [D] — hosting del programma, non un cloud SaaS distinto [I] |
| Manuali | Nessuno pubblico; menu «Riservato» e richiesta dimostrativo |

## 2. Prerequisiti
- Abbonamento in regola per aggiornamenti e consulenza telefonica (abbonamento valido fino al 31 marzo dell'anno successivo) [D].
- Gli export sotto elencati sono **add-on/servizi** («addon») da attivare [D]; prezzi [N].
- Accesso al PC/server dello studio per qualsiasi copia degli archivi [I].

## 3. Procedura autonoma
Nessun menu di esportazione completo è documentato pubblicamente. Funzioni di uscita **documentate come prodotti/servizi** (pagine `quadernoelettronico.it/servizi/…`):

| Funzione | Cosa esporta (dichiarato) | Formato / destinazione |
|---|---|---|
| **Export RX su USB o DVD** (`/servizi/esportazione-usb-dvd`) | «immagini RX, appuntamenti e dati clinici del paziente»; «un semplice menù attraverso il quale potrete decidere quali dati del paziente esportare»; layout grafici selezionabili | Supporto per il **singolo paziente** (smart card, USB, CD/DVD) — formato dei file [N]; destinato alla consegna al paziente, non alla migrazione [I] |
| **Esportazione Calendar / Smartphone** (`/servizi/esportazione-google-smartphone`) | Appuntamenti → Google Calendar o calendario dello smartphone; «contatti dei pazienti… nella rubrica» | Sincronizzazione calendario/rubrica (formato [N]) |
| **Export Commercialista** (`/servizi/esportazione-programma-contabilita`) | Flussi contabili verso il programma del commercialista | Tracciati per Buffetti, Evolution, Magix, Passepartout, Puzzle, SqlEuropa, Zucchetti, Dylog, Ipsoa, Osra, Profis, Sigla, TeamSystem; **«Altri personalizzati con file CSV e XLS»**; attivazione **tramite l'assistenza** |
| **Fatturazione elettronica** (incluso nell'acquisto) | «Creazione file XML di fatture attive e passive per invio al commercialista» | XML FatturaPA |
| **Backup Immagini e Documenti** (`/servizi/backup-documenti`) | Copia di documenti e immagini dei pazienti, incrementale | Copia di file (destinazione e struttura [N]) |
| **Sistema Documentale** (`/servizi/archiviazione-documentale`) | Archivia nella cartella del paziente tutto ciò che Quaderno stampa (preventivi, consensi, ricette…) e documenti importati | Documenti archiviati (formato [N]) |
| **Programma di Manutenzione** (scheda prodotto) | «Backup, Riparazione e Ripristino» degli archivi | Backup ripristinabile; formato [N] |

## 4. Risultato ottenuto
| Categoria | Ottenibile autonomamente (documentato) |
|---|---|
| Anagrafiche | Solo contatti verso rubrica smartphone/Google [D] |
| Agenda | Sincronizzazione con Google Calendar/smartphone [D] |
| Cartella clinica, odontogramma, piani | Per singolo paziente su supporto (Export RX) [D]; massivo [N] |
| Preventivi, consensi | Come documenti archiviati (Sistema Documentale) [D] |
| Fatture | XML FatturaPA [D]; flussi contabili CSV/XLS tramite servizio [D] |
| Pagamenti | Flussi contabili (contenuto [N]) |
| Immagini | Backup Immagini e Documenti; Export RX per paziente [D] |

Nessuna combinazione delle funzioni pubbliche costituisce un export strutturato completo dell'archivio [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** consulenza telefonica (da 6 ore, inclusa nell'abbonamento) «fruibile per… Riparazione Archivi e Garanzia Ripristino Ultimo Backup… Assistenza Remota… Personalizzazioni varie… stampe realizzate ad hoc» [D]. Canali: assistenza 055 985 0486, `assistenza@quadernoelettronico.it`; commerciale 055 982 476; PEC societaria `gino@pec.quadernoelettronico.it`.
- **(b) Estrazione:** l'Export Commercialista è configurato contattando l'assistenza [D]. Se la consulenza includa estrazioni dell'archivio per migrazione verso terzi non è documentato [N].
- **(c) Necessità:** per l'Export Commercialista sì, per la configurazione [D]. Per un'estrazione completa **non accertata**: mancano documentazione di un export massivo e il formato di archivi e backup [N].
- Nota: Windent dichiara di **importare** da ~21 gestionali (Class, Equipe, FirstClass, Horizon, Facile, Gold Medical Suite, JDentist, LightingGest, Method 3/4, Orisdent, MACH 3, OdontoLab, PcDental, OdontoMed, Sorriso, SWMain, Tomko, Uno, X-DENT). Questo non prova nulla sull'export da Windent.

## 6. Costi e tempi
Non noti (add-on e servizi senza prezzo pubblico).

## 7. Condizioni pratiche
- Programma Windows locale; per Quaderno Online i dati risiedono sui server del fornitore → la consegna dipende dal fornitore [I].
- Catena di aggiornamento obbligata: ogni aggiornamento richiede una versione minima precisa [D] — rilevante per archivi molto vecchi (pre-2017) [I].
- Condizioni contrattuali di licenza/Quaderno Online non pubbliche [N].

## 8. Evidenze e lacune
**Fonti (browser Playwright, 2026-12-05; il sito rifiuta a intermittenza `curl` con HTTP 999/502):**
- https://www.quadernoelettronico.it/prodotti/windent/
- https://www.quadernoelettronico.it/Prodotti/Windent/Aggiornamenti/
- https://www.quadernoelettronico.it/Servizi/quaderno-online
- https://www.quadernoelettronico.it/servizi/esportazione-usb-dvd
- https://www.quadernoelettronico.it/servizi/esportazione-google-smartphone
- https://www.quadernoelettronico.it/servizi/esportazione-programma-contabilita
- https://www.quadernoelettronico.it/servizi/backup-documenti
- https://www.quadernoelettronico.it/servizi/archiviazione-documentale

Ricerche web su export/manuale/backup Windent: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda al fornitore: «Esiste una funzione o un servizio per esportare l'intero archivio Windent (anagrafiche, agenda, diario clinico, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti) in formati aperti? Il programma di Manutenzione produce un backup leggibile (es. tabelle DBF) o un formato proprietario? Costi e tempi?».
2. Ispezione di un'installazione dimostrativa (`Info/Dimostrativo/?link=windent`) con dati fittizi: cartella dati, formato tabelle, menu di stampa/esportazione.
3. Per Quaderno Online: modalità di consegna dei dati alla cessazione.
