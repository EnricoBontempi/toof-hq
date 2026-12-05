# Dentina (CompuNet & Partner) — scheda di esportazione (Passo 2)

**Blocco:** A · **Variante:** desktop/LAN Windows (dati solo in locale), con moduli opzionali · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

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
