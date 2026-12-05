# Dentina (CompuNet & Partner) — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante:** desktop/LAN Windows (dati solo in locale), con moduli opzionali · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere · passo 3 aggiunto in fondo (2026-12-05), da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | CompuNet & Partner s.r.l.s., Merano (BZ), P.IVA IT02892380219, PEC `compunet.partner@pec.it` |
| Tecnologia | FAQ: «Dentina è un'applicazione **.NET 4.8** che utilizza come database il **Microsoft SQL Server Express**»; solo **Windows** (consigliato Windows 11), niente macOS/Linux [D] — risolve la lacuna del censimento su SO/DB |
| Architettura | «I vostri dati sono memorizzati solo localmente nel vostro studio» (database condiviso in LAN) [D] |
| Moduli | Gestione studio (base), Agenda, Smartphone/Tablet, **Collegamenti**, Appuntamenti online, Firma digitale, Magazzino, Multi studio/sede, Fattura elettronica/Sistema TS/GDPR [D] |

## 2. Prerequisiti
- Il modulo **Collegamenti** («Passa ad altri programmi premendo un tasto singolo o importa/esporta dati pazienti») è un modulo distinto dal base [D] → potrebbe dover essere acquistato [I].
- Accesso al PC/server con SQL Server Express per qualsiasi copia del database [I].

## 3. Procedura autonoma
Nessun menu di esportazione dell'archivio è documentato. Funzioni di uscita documentate (pagina modulo Collegamenti, `it/moduls/interfaces.html`):
- **Interfacce verso apparecchi e software clinici**: sistemi radiografici (Sidexis, Romexis, VixWin, DBSWIN/VistaSoft, Carestream, …), Dolphin Imaging, OnyxCeph, Dental Explorer, Diagnocat, Segosoft; «scambio dei dati con tutti i programmi e apparecchi che accettano l'interfaccia standardizzata **DICOM, HL7, GDT o VDDS**» [D]. Sono interfacce per passare paziente e prescrizione radiografica ad altri programmi, **non un export dell'archivio** [I].
- **Programmi di contabilità**: «scambio automatico dei dati di fatture e pagamenti» con Datev, Seac, Sistemi, TeamSystem, Wolters Kluwer, Zucchetti, «o attraverso le fatture XML standardizzate» [D].
- Modulo Gestione studio: «backup dei dati crittografati», «archiviazione criptata» [D] → il backup è cifrato; leggibilità esterna [N].
- Pagina GDPR (articolo informativo): «Il paziente può richiedere una copia dei suoi dati in un formato elettronico scambiabile, ad esempio XML» [D] — dichiarazione generale sul diritto, non procedura del programma.

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Fatture, pagamenti | Flussi verso software contabili; XML FatturaPA [D] |
| Dati paziente verso apparecchi | Anagrafica via GDT/VDDS/HL7/DICOM [D] |
| Anagrafiche, agenda, cartella, odontogramma, piani, immagini, documenti firmati | Export massivo [N]; database SQL Server Express (cifratura dei dati [D: «archiviazione criptata»]) |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** contatti dalla pagina `it/contact.html` e PEC [D]; livelli di servizio [N].
- **(b) Estrazione in uscita:** nessun servizio documentato. La FAQ sul trasferimento riguarda solo l'importazione **in** Dentina («In quasi tutti i casi siamo stati in grado di trasferire i dati anagrafici, i documenti, le immagini e gli appuntamenti…») [D].
- **(c) Necessità:** **non accertata**. Mancano documentazione sull'export dell'archivio (l'ambito di «importa/esporta dati pazienti» del modulo Collegamenti non è dettagliato) e informazioni su cifratura e chiavi del database (backup e archiviazione dichiarati «crittografati») [D/N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Database locale cifrato [D]; contratti non pubblici [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- FAQ — https://www.dental-software.it/it/faq.html (tecnologia .NET 4.8 / SQL Server Express, Windows, dati locali)
- Modulo Collegamenti — https://dental-software.it/it/moduls/interfaces.html (e versione DE `de/moduls/interfaces.html`)
- Modulo Gestione studio — https://dental-software.it/it/moduls/management.html (backup cifrati)
- Elenco moduli — https://dental-software.it/it/moduls.html
- Articolo GDPR — https://dental-software.it/it/news/gdpr.html
- Sitemap — https://www.dental-software.it/sitemap.xml (la pagina «Collegamenti» corretta è `moduls/interfaces.html`, non `it/collegamenti.html`)

**Verifiche necessarie:**
1. Domanda a CompuNet & Partner: «Il modulo Collegamenti consente di esportare in blocco l'archivio pazienti? In quali formati? Il database SQL Server Express è cifrato a livello di campo o di file? Fornite un'estrazione completa (anagrafiche, agenda, trattamenti, odontogramma, preventivi, fatture, pagamenti, immagini, documenti firmati) e con quali costi/tempi?».
2. Sessione osservata con dati fittizi.

---

## Passo 3 — Formati e contenuti

> **Consultazione:** 2026-12-05 · **Ambito:** Dentina desktop/LAN Windows (.NET 4.8, SQL Server Express), Italia · **Nessuna prova svolta.**
> **Codici (legenda rivista il 2026-12-05, vedi [`03_formati.md` §2](../03_formati.md#2-metodo)):** ogni codice vale **per il percorso di estrazione** della riga o della colonna, non per l'applicazione.
> - **S-p**: campi documentati dal prodotto per quel percorso.
> - **S-std**: file dichiarato conforme a uno standard pubblico (FatturaPA, Sistema TS). Lo standard dice quali campi sono obbligatori o facoltativi, non quali il prodotto valorizza né se lo studio possa scaricare il file.
> - **C**: campione pubblico (fonte e versione indicate).
> - **D**: categoria dichiarata inclusa in quel percorso.
> - **Dg**: percorso dichiarato «completo» o «con tutti i dati» senza elenco; l'inclusione della categoria non è verificata.
> - **N·app**: dato presente nell'applicazione o nel database interno, contenuto dell'export non accertato.
> - **A**: assente da una specifica pubblicata.
> - **E**: esplicitamente esclusa.
> - **N**: non accertata.

### P3.1 Pacchetto e formato effettivo

| Percorso | Natura | File e struttura | Evidenza |
|---|---|---|---|
| Database | Archiviazione interna (database relazionale), **non** di per sé un percorso di estrazione | **Microsoft SQL Server Express** (FAQ); «Installazione in rete… (MS SQL-Server)» (brochure) [D]; «archiviazione criptata», «backup dei dati crittografati» [D]. Livello della cifratura (file, backup o singoli campi), chiavi, schema [N] | FAQ (passo 2); brochure `Gestione_Studio_Dentina.pdf` (letta) |
| Modulo Collegamenti — sistemi radiografici e imaging | Interfacce di scambio | Invio di «dati del paziente» e «prescrizione radiografica» ai sistemi radiografici; interfacce **DICOM, HL7, GDT, VDDS** [D]. Sono canali verso altri programmi per singolo paziente, non un export dell'archivio [I, passo 2] | Pagina Collegamenti (riletta) |
| Modulo Collegamenti — contabilità | Flussi contabili | «scambio automatico dei dati di fatture e pagamenti» con Datev, Seac, Sistemi, TeamSystem, Wolters Kluwer, Zucchetti, o tramite FatturaPA [D]; tracciati [N] | Pagina Collegamenti |
| Documenti firmati (modulo Firma) | Archiviazione interna di documenti | Firma su signature pad «direttamente nel documento digitale… di solito sotto forma di file PDF»; documenti archiviati nel software [D]. Un'uscita dei PDF firmati, singola o in blocco, non è documentata [N] | Pagina modulo Firma (letta) |
| Fatture XML | Documenti fiscali | FatturaPA come canale verso la contabilità [D]; struttura **S-std** (vedi [nota FatturaPA](../formati/fatture_xml_e_sistema_ts.md)); salvataggio dei file per lo studio e campi facoltativi valorizzati [N] | Pagina Collegamenti |

### P3.2 Struttura interna documentata

Nessuna. La presenza di SQL Server non dice nulla dello schema: tabelle e campi non sono pubblicati, e la cifratura dichiarata può rendere illeggibili i dati anche con accesso al database.

### P3.3 Contenuto per categoria

Per il database vanno tenuti separati quattro livelli. Le fonti ne coprono solo il primo:

| Livello | Evidenza |
|---|---|
| 1. Contenuto interno dichiarato | Il programma gestisce anagrafiche, agenda, anamnesi, scheda parodontale, prestazioni, piani, fatture, pagamenti, «archiviazione di immagini e documenti», documenti firmati [D, come funzioni] |
| 2. Possibilità documentata di ottenere file o backup | «backup dei dati crittografati» dichiarato [D]. Chi lo esegua, dove finisca il file e se lo studio possa ottenerlo e conservarlo da sé: **N**. Il modulo Collegamenti dichiara anche «importa/esporta dati pazienti» [D], senza ambito (singolo paziente o archivio) né formato [N] |
| 3. Contenuto dichiarato o osservato dei file | **N**: nessuna fonte dice che cosa contenga il backup |
| 4. Lettura fuori da Dentina | **N**: schema non pubblicato, cifratura di livello e chiavi non documentati. Non è una prova di impossibilità: manca solo l'evidenza |

| Categoria | Backup del database | Collegamenti radiografici (per paziente) | Collegamenti contabili / XML | Contesto: dato nel programma |
|---|---|---|---|---|
| Anagrafiche | **N** | Dati del paziente verso il sistema esterno **D** | Cessionario **S-std** (XML) | **N·app** |
| Agenda | **N** | — | — | **N·app** |
| Anamnesi, diario, odontogramma | **N** | — | — | Anamnesi, scheda parodontale **N·app**; anamnesi firmata in PDF **N·app**; odontogramma **N** |
| Prestazioni, piani, preventivi | **N** | Prescrizione radiografica **D** | Righe XML **S-std** | Preventivi firmati **N·app** |
| Fatture, pagamenti | **N** | — | «dati di fatture e pagamenti» verso i programmi contabili **D** (tracciati N); XML **S-std** | **N·app** |
| Immagini | **N** | — | — | «archiviazione di immagini e documenti» **N·app**; radiografie plausibilmente nei sistemi radiografici collegati [I] |
| Consensi, documenti | **N** | — | — | PDF firmati **N·app** (metadati di firma N) |

### P3.4 Collegamenti fra dati

Non documentati. Le interfacce GDT/VDDS/DICOM servono a passare l'identità del paziente al software radiografico: le immagini acquisite tramite queste interfacce sono custodite dall'applicativo radiografico (Sidexis, Romexis, VixWin…), non necessariamente nel database Dentina [I]. Da verificare.

### P3.5 Limiti e verifiche residue

**Per conoscere il formato:**
1. Risposta scritta di CompuNet & Partner: livello della cifratura, possibilità di export decifrato, ambito di «importa/esporta dati pazienti».
2. Sessione osservata con dati fittizi: export del modulo Collegamenti, dove vengono salvati immagini e PDF firmati.

**Per dimostrare un limite effettivo:**
3. Se le radiografie stanno solo nei software radiografici collegati, vanno estratte da quelli: verificabile su un'installazione di prova.

**Fonti del passo 3:** `www.dental-software.it/it/moduls/interfaces.html`, `…/moduls/management.html`, `…/moduls/signature.html`, `…/news/signature.html`, brochure `www.dental-software.it/images/Gestione_Studio_Dentina.pdf` (lette il 2026-12-05; FAQ non raggiungibile in questo passo, contenuto del passo 2).

## Passo 4 — Verifiche

> **Data:** 2026-12-05 · **Esito:** **non eseguibile** · Dettaglio in [`04_verifiche.md`](../04_verifiche.md) (R10). Le evidenze dei passi 2 e 3 restano valide.

- Il `robots.txt` di `www.dental-software.it` esclude `/dentina/` e `/downloads/`. La regola è stata rispettata e nessun installer è stato scaricato.
- **Serve:** un installer di prova fornito direttamente da CompuNet & Partner, da usare in una macchina virtuale isolata, e una risposta scritta su livello della cifratura, export decifrato, ambito di «importa/esporta dati pazienti» e posizione di immagini e PDF firmati. **Controllo:** cartella dati, cifratura, export del modulo Collegamenti, caso fittizio comune. Se le radiografie stanno nei software radiografici collegati, vanno verificate là. **Sospeso:** leggibilità fuori dal programma.
