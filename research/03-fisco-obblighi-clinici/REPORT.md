# 03 — Fisco e obblighi clinici dello studio · REPORT

**Versione:** v1 · **Data:** 2026-11-30 · **Perimetro:** esclusivamente **studi odontoiatrici privati NON accreditati con il SSN** in Italia (le strutture accreditate SSN/PA sono fuori perimetro).
**Basi:** `PLAN.md` v2, `ASSUNZIONI.md` v1, `00-codebase-snapshot.md` (2026-11-29), `01-vincoli-legali/SINTESI.md` v1, `02-gdpr-sicurezza/SINTESI.md` v1.

> **Nota metodologica.** Tutte le norme e scadenze sono verificate al **30 novembre 2026** su fonti primarie (Gazzetta Ufficiale, Agenzia delle Entrate, MEF / Sistema TS, Ministero della Salute, AgID, EUR-Lex). I costi sono espressi in **euro IVA esclusa**, senza assunzioni sul budget del fondatore. Il simbolo `⚖️` indica i punti che richiedono validazione da parte di un commercialista o di un avvocato/medico-legale prima dello sviluppo definitivo o del rilascio commerciale.

---

## 1. Stato della codebase Toof (mappatura iniziale)

Dall'analisi di `00-codebase-snapshot.md`:
- **Amministrazione (`amm_*`):** esistono `amm_voci_listino`, `amm_preventivi`, `amm_versioni_preventivo`, `amm_righe_preventivo`, `amm_scadenze_rate`, `amm_pagamenti`, `amm_assegnazioni`, `amm_rimborsi`, `amm_imputazioni_rimborso`, `amm_idempotenza`, `amm_registro`, `amm_proposte_visita`, `amm_intestazione`, `amm_contatori_preventivi`, più `services/amm_stampa.py` e `amm_riepilogo.py`. **Mancano completamente:** entità fiscali vere e proprie (fatture, note di credito, sezionali numerazione), calcolo imposta di bollo, connettori SDI e Sistema TS, conservazione a norma, export contabile per il commercialista e motore compensi collaboratori.
- **Segreteria e Assicurazioni (`den_*`):** esistono `den_ass_fondi`, `den_ass_voci`, `den_ass_coperture`, `den_ass_abbinamenti`, `den_ass_pratiche`, `den_ass_righe_pratica` (utili per fatturazione verso fondi/assicurazioni) e `den_consensi` (da estendere a consenso informato L. 219/2017, firma FEA e informativa IA `R-08`).
- **Cartella clinica e Piani di cura (`visits`, `stati_dentali`, `pc_*`, `documents`):** `visits` traccia `approvata_il/da` ma **non** impone immodificabilità crittografica/WORM post-approvazione né firma elettronica qualificata; `documents` archivia file generici collegabili a `cura_id` ma non gestisce campi strutturati per tracciabilità UDI/dispositivi su misura (MDR) né parametri dosimetrici (D.Lgs. 101/2020).
- **Vincolo architetturale `D-002`:** nessun agente locale in studio (solo browser web, import manuale di file/immagini, firma via browser/OTP senza periferiche USB grafometriche proprietarie).

---

## 2. Area Fiscale (2026–2027)

### 2.1 Fatturazione sanitaria, SDI e Bollo

1. **Divieto definitivo di fatturazione elettronica via SDI verso persone fisiche (B2C):**
   - L'**art. 2 del D.Lgs. 12 giugno 2025, n. 81** (GU n. 134 del 12/06/2025, decreto correttivo della riforma fiscale) ha modificato strutturalmente l'**art. 10-bis, c. 1, D.L. 119/2018**, eliminando il riferimento agli anni transitori ("Per i periodi d'imposta 2019...2025") e sostituendolo con «I soggetti».
   - **Effetto reale 2026–2027:** non esistono più proroghe annuali da inseguire. Il divieto di emettere fattura elettronica tramite SDI per prestazioni sanitarie rese a **persone fisiche** è **permanente e strutturale** (valido sia per i soggetti tenuti all'invio al Sistema TS sia per quelli non tenuti, ex art. 9-bis D.L. 135/2018). Le fatture ai pazienti devono essere emesse in formato **cartaceo o elettronico extra-SDI (es. PDF)**, con numerazione progressiva, indicazione dell'esenzione IVA (**Art. 10, c. 1, n. 18, DPR 633/1972**), gestione di acconti, saldi e note di credito (art. 26 DPR 633/1972).
2. **Quando lo SDI resta OBBLIGATORIO:**
   - **Fatture verso soggetti diversi dalle persone fisiche (B2B/enti):** fondi sanitari integrativi (es. MetaSalute, Previmedical, UniSalute, Faschim — già mappati in `den_ass_fondi`), compagnie assicurative, aziende/datori di lavoro (es. convenzioni aziendali), altri studi/professionisti (collaborazioni, consulenze).
   - **Prestazioni NON sanitarie** rese anche a persone fisiche (es. perizie medico-legali non finalizzate alla tutela della salute, corsi, cessione di prodotti/beni non esenti).
   - Per questi casi è obbligatorio il formato **XML FatturaPA** trasmesso via SDI (con codice natura **N4** se esente IVA o aliquota IVA ordinaria se imponibile) e la relativa conservazione a norma.
3. **Imposta di bollo (2,00 € su fatture esenti > 77,47 €):**
   - Ai sensi dell'**art. 13, Tariffa Allegato A, Parte I, DPR 642/1972**, le fatture esenti IVA di importo superiore a **77,47 €** scontano l'imposta di bollo di **2,00 €** (con facoltà di rivalsa sul paziente; se addebitata in fattura concorre alla spesa sanitaria detraibile al 19% ex prassi AdE).
   - **Su fatture B2C (cartacee/PDF extra-SDI):** due modalità legittime:
     1. *Contrassegno telematico fisico (marca da bollo cartacea)* da 2,00 € con data pari o antecedente alla fattura, applicato sull'originale cartaceo consegnato al paziente (sul duplicato/PDF si riporta l'ID identificativo della marca e la dicitura «Imposta di bollo assolta sull'originale»).
     2. *Bollo virtuale ex art. 15 DPR 642/1972:* richiede **preventiva autorizzazione** della Direzione Provinciale AdE, dicitura obbligatoria in fattura («Imposta di bollo assolta in modo virtuale – Autorizzazione n. ... del ...»), acconti bimestrali/F24 e **dichiarazione consuntiva annuale entro gennaio** dell'anno successivo. Toof deve supportare entrambe le modalità e generare il conteggio annuale per la dichiarazione.
   - **Su fatture elettroniche SDI (B2B/fondi/assicurazioni):** il bollo si assolve esclusivamente in **modalità virtuale automatica** valorizzando `<DatiBollo>` (`<BolloVirtuale>SI</BolloVirtuale>`, `<ImportoBollo>2.00</ImportoBollo>`) nell'XML; l'AdE liquida trimestralmente gli elenchi A/B su *Fatture e Corrispettivi* con versamento via F24.

### 2.2 Conservazione a norma (AgID / DM 17 giugno 2014)

- **Quadro normativo:** CAD (D.Lgs. 82/2005 artt. 43–44), **DM MEF 17 giugno 2014** e **Linee Guida AgID** sulla formazione, gestione e conservazione dei documenti informatici. Salvare XML/PDF su Supabase Storage o S3 **non** costituisce conservazione a norma.
- **Obbligo per le fatture elettroniche SDI:** conservazione obbligatoria per **10 anni** (art. 2220 c.c.), da completare entro **3 mesi dal termine di presentazione della dichiarazione dei redditi** dell'anno di riferimento (versamento PdV → controllo Responsabile della Conservazione → Pacchetto di Archiviazione con firma digitale/sigillo e marca temporale).
- **Opzioni per lo studio:**
  1. Conservatore qualificato/accreditato AgID integrato tramite API dell'intermediario SDI scelto da Toof (es. A-Cube, OpenAPI/FattureWeb, Aruba, Namirial) — soluzione trasparente e automatica.
  2. Servizio gratuito dell'Agenzia delle Entrate su *Fatture e Corrispettivi* (richiede adesione esplicita dello studio, durata triennale rinnovabile) — opzione a costo zero ma limitata alle sole fatture transitate da SDI (non copre documenti clinici o consensi).
- **Fatture B2C in PDF/cartaceo:** se emesse e consegnate in originale cartaceo, lo studio può conservare le copie cartacee (10 anni); se completamente dematerializzate (PDF nativi con bollo virtuale art. 15), rientrano nella conservazione informatica DM 17/6/2014 (`⚖️`).

### 2.3 Compensi collaboratori, ritenute e POS (obbligo vs comodità)

- **Compensi collaboratori e ritenute d'acconto (art. 25 DPR 600/1973):** lo studio (sostituto d'imposta) deve operare la ritenuta d'acconto del 20% sui compensi pagati a collaboratori odontoiatri/igienisti in regime ordinario (esclusi forfettari), versarla con F24 entro il 16 del mese successivo e trasmettere la Certificazione Unica (CU) — adempimenti di norma svolti dal **commercialista**. **Non è un obbligo di legge del gestionale clinico**, ma nei gestionali tradizionali (XDent, OrisDent, AlfaDocs) il calcolo delle percentuali dei collaboratori sull'eseguito/incassato è una comodità amministrativa molto richiesta dagli studi medi/grandi (≥ 2 poltrone). In v1 è sufficiente garantire l'attribuzione dell'operatore esecutore su `pc_cure` e l'export dei dati; il motore provvigioni/compensi può andare in **v2** (`F-10`).
- **Collegamento POS – Registratore Telematico (RT) dal 2026 (L. 207/2024 e Provv. AdE):** l'obbligo di abbinamento logico su *Fatture e Corrispettivi* tra matricola RT e Terminal ID dei POS riguarda esclusivamente i soggetti che emettono **scontrini/documenti commerciali (corrispettivi telematici)**. Gli studi odontoiatrici che certificano **tutti** i ricavi esclusivamente tramite **fattura** (B2C + B2B) e non possiedono un RT sono **totalmente esonerati** dal collegamento POS-RT. L'obbligo scatta solo se lo studio vende al banco beni/prodotti (es. spazzolini, collutori) emettendo documento commerciale con RT. Ai fini STS, invece, è **obbligatorio** tracciare in Toof il mezzo di pagamento (tracciabile vs contanti, `F-05`), ma **non** è obbligatorio per legge integrare fisicamente il terminale POS con il gestionale (`F-11`).

### 2.4 Sistema Tessera Sanitaria (STS)

1. **Obblighi vigenti 2026–2027 (svolta del D.Lgs. 81/2025):**
   - L'**art. 5 del D.Lgs. 81/2025** (modificando l'art. 12 D.Lgs. 1/2024) e il **DM MEF 29 ottobre 2025** (GU n. 261 del 10/11/2025) hanno **abolito definitivamente la cadenza semestrale e la mai attivata cadenza mensile**, introducendo a regime la **cadenza unica ANNUALE** a partire dalle spese 2025.
   - **Scadenze verificate:**
     - Spese 2025 → scadenza 2 febbraio 2026 (chiusa).
     - **Spese 2026 → scadenza 1° febbraio 2027** (poiché il 31/1/2027 è domenica); opposizione cittadino sul portale TS dal 9 febbraio all'8 marzo 2027.
     - **Spese 2027 → scadenza 31 gennaio 2028**.
   - **Invii frazionati:** pur essendo la scadenza legale unica annuale, il Sistema TS consente (e la best practice gestionale raccomanda) invii periodici (mensili o contestuali all'emissione) per evitare accumuli e intercettare errori con largo anticipo.
2. **Dati obbligatori nel tracciato XML STS:**
   - Identificativi proprietario/struttura (P.IVA, CF, codice regione/ASL/SSA se struttura autorizzata), CF paziente (cifrato con chiave pubblica SanitelCF), numero e data documento, data pagamento (principio di cassa!), flag pagamento anticipato, tipo spesa (`SR` prestazioni sanitarie odontoiatriche, `SP` altre prestazioni, ecc.), importo, natura IVA (`N4` esente / aliquota), flag `pagamentoTracciato` (`SI` per POS/carte/bonifico/assegno; `NO` per contanti o pagamenti misti contanti+tracciato, salva eccezione bollo), flag `flagOpposizione` (`1` se il paziente si oppone all'atto della prestazione: il documento viene trasmesso **senza** CF del paziente o marcato secondo l'XSD vigente e reca in fattura la dicitura di opposizione).
3. **Sanzioni (art. 3, c. 5-bis, D.Lgs. 175/2014):**
   - **100 € per ogni singolo documento** omesso, tardivo o errato, fino a un massimo di **50.000 €/anno**, senza cumulo giuridico.
   - Nessuna sanzione se corretto entro **5 giorni** dalla scadenza o dalla segnalazione di errore del Sistema TS; riduzione a 1/3 (**33,33 €/doc**, max 20.000 €) se regolarizzato entro **60 giorni**.
4. **Architettura di integrazione: Diretta (Web Service STS) vs Intermediario API:**

| Criterio | Invio diretto Web Service STS (SOAP/mTLS) | API Intermediario (es. A-Cube, OpenAPI, TS Digital, Aruba) |
|---|---|---|
| **Autenticazione / Delega** | Lo studio fornisce credenziali STS + PIN cifrato (da cifrare con KMS per tenant `P-05`) oppure delega formale a Toof come terzo inviante; richiede gestione certificati X.509/SanitelCF e mTLS | REST/JSON moderno; l'intermediario gestisce certificati, cifratura SanitelCF, code SOAP/XML, aggiornamenti XSD e spesso unifica SDI + STS + Conservazione |
| **Manutenzione normativa** | 100% a carico Toof (ogni cambio XSD/DM MEF richiede deploy e test su ambiente di collaudo Sogei) | Gestita dal provider API |
| **Costo ricorrente** | ~0 € per invio (solo infra + effort manutenzione) | ~0,013–0,05 €/documento (include spesso SDI + conservazione su bundle) |
| **Time-to-market v1** | Medio-alto (SOAP, XML, cifratura RSA SanitelCF, gestione ricevute asincrone ZIP/CSV) | Rapido (pochi giorni di integrazione REST + webhook) |
| **Raccomandazione per filone 05** | Valutare il **passaggio a invio diretto STS in v2/M3 (≥ 200 studi)** per azzerare l'80–90% dei costi variabili a scala | **Fortemente raccomandato per v1 (M1–M2)** con provider API-first multi-tenant (es. A-Cube API, che copre SDI + STS + Conservazione a consumo) `⚖️` |

---

## 3. Obblighi clinico-documentali dello studio odontoiatrico privato

### 3.1 Cartella clinica elettronica: contenuto minimo, immodificabilità e firma

- **Contenuto minimo (Codice Deontologico FNOMCeO art. 26; L. 24/2017; prassi medico-legale):** anagrafica completa, anamnesi medica/farmacologica/allergologica, stato dentale iniziale (odontogramma `stati_dentali`), piano di cura (`pc_piani`/`pc_cure`), diario clinico cronologico delle singole sedute (`visits`), consensi informati (`den_consensi`), prescrizioni farmacologiche e dispositivi su misura/impianti, referti/immagini e dosi radiologiche.
- **Immodificabilità progressiva (errore del "PDF unico finale"):** ai sensi del **CAD (D.Lgs. 82/2005 artt. 20, 21, 71)** e delle **Linee Guida AgID**, firmare un unico PDF riepilogativo a fine terapia ha valore probatorio debole perché non prova l'immodificabilità delle singole annotazioni nel tempo. Ogni visita approvata (`visits.approvata_il/da`, coordinata con `R-04` e `R-05`) deve diventare **read-only (append-only)**; eventuali rettifiche creano una nuova versione con diff, autore, timestamp e motivazione, conservate in archivio **WORM per 10 anni** (`P-14`).
- **Quale firma serve davvero? (Distinzione operativa `⚖️`):**
  - *Nota clinica giornaliera in cartella:* l'approvazione autenticata dell'odontoiatra con credenziali forti + MFA (`P-06`), audit log WORM (`P-08`) e hash/timestamp immutabile (`R-05`) costituisce una **FES rafforzata / registrazione informatica certificata** sufficiente sul piano operativo quotidiano e probatorio di base (valutabile dal giudice ex art. 20 c. 1-bis CAD).
  - *Referti formali, chiusura cartella/piano e piena efficacia probatoria ex art. 2702 c.c.:* richiede **Firma Elettronica Qualificata (FEQ / firma digitale remota)** dell'odontoiatra + **marca temporale (TSA)** + **conservazione a norma AgID**. Per il Giorno 1 è obbligatoria l'immodificabilità progressiva WORM (`C-01`); la FEQ remota integrata e la conservazione sostitutiva AgID della cartella possono essere introdotte come modulo **v2 / paperless avanzato** (`C-02`), garantendo nel frattempo l'export PDF/A firmabile dallo studio.

### 3.2 Consenso informato clinico (L. 219/2017)

- **Requisiti normativi:** l'**art. 1 della L. 219/2017** impone che il consenso informato sia acquisito nei modi e con gli strumenti più consoni e documentato in **forma scritta** (o videoregistrazione/dispositivi per disabili) e inserito nella cartella clinica. Va coordinato con l'**informativa preventiva IA** obbligatoria ex **L. 132/2025 art. 7 c. 3 e art. 13 c. 2** (`R-08`) e i consensi privacy granulari (`P-12`).
- **Firma e vincolo `D-002` (niente hardware locale):**
  - Una semplice spunta o firma col dito senza garanzie biometriche/crittografiche è una **FES** con valore probatorio debole in caso di contenzioso su interventi invasivi (chirurgia, implantologia, endodonzia).
  - Per il consenso nativo digitale con piena tenuta medico-legale occorre una **FEA (Firma Elettronica Avanzata)** conforme al **DPCM 22 febbraio 2013** e al Reg. eIDAS. Poiché `D-002` esclude periferiche locali/tavolette grafometriche USB, la via architetturale pulita in Toof è la **FEA via OTP (SMS/email + identificazione de visu del paziente in segreteria + documento d'identità)** tramite API di un trust service provider (Aruba, Namirial, InfoCert, Yousign), seguita da conservazione a norma AgID (`C-04`).
  - **Strategia v1 pragmàtica:** Toof genera e gestisce in `den_consensi` tutti i moduli personalizzati (clinici L. 219/2017 + informativa IA `R-08` + privacy `P-12`) con **doppio binario**: (a) stampa PDF + firma autografa su carta + upload scansione in `documents` (costo zero, 100% valido per legge se lo studio archivia il cartaceo); (b) **FEA OTP via browser + conservazione AgID** come modulo paperless (opzionale/add-on per contenere i costi per transazione) `⚖️`.

### 3.3 FSE 2.0 (Fascicolo Sanitario Elettronico) — Verifica rigorosa per privati non accreditati

- **Quadro normativo verificato al 30/11/2026:** Art. 12 D.L. 179/2012, **DM Salute 7 settembre 2023** (GU n. 249/2023), **DM 30 dicembre 2024** (GU n. 33/2025) e **DM correttivo 11 novembre 2025** (GU n. 286 del 10/12/2025).
- **La discriminante NON è l'accreditamento SSN, ma l'autorizzazione sanitaria:**
  - **Strutture e studi odontoiatrici privati AUTORIZZATI** (ambulatori, Srl odontoiatriche, StP o studi con autorizzazione regionale all'esercizio, anche se 100% privati/solventi): rientrano formalmente nell'obbligo di alimentazione del FSE 2.0. La Fase 3 si è chiusa il **31 marzo 2026** (obbligo a regime dal **1° aprile 2026**, target PNRR giugno 2026): invio di referti/documenti clinici in formato strutturato **HL7 CDA R2** firmato digitalmente (FEQ) entro **5 giorni lavorativi**.
  - **Studi monoprofessionali / liberi professionisti "puri" NON soggetti ad autorizzazione sanitaria** (ove previsti dalle norme regionali, soggetti a sola comunicazione/SCIA): secondo FNOMCeO/ANDI/AIO restano ad oggi fuori dall'esigibilità operativa immediata, mancando canali di accreditamento tecnico dedicati.
  - **Stato reale sul campo (novembre 2026):** forte **disomogeneità regionale** nell'attivazione dei gateway FSE 2.0 per i privati; in assenza del gateway regionale operativo l'obbligo non è concretamente esigibile né sanzionabile in automatico.
- **Impatto su Toof (`C-08`):** NON è bloccante per il Giorno 1 (M1) sui piccoli/medi studi monoprofessionali e non giustifica costruire 21 connettori regionali in v1; va pianificato in **v2 (M2–M3)** tramite **middleware/intermediario FSE 2.0** per servire Srl/poliambulatori autorizzati nelle Regioni con gateway attivo `⚖️`.

### 3.4 Ricetta elettronica "bianca" (dematerializzata non a carico SSN)

- **Obbligo normativo:** la **Legge di Bilancio 2025 (L. 30 dicembre 2024, n. 207, art. 1, cc. 317–318)** ha reso obbligatoria la dematerializzazione di tutte le prescrizioni mediche, comprese le **ricette bianche** a carico del cittadino emesse da medici privati e **odontoiatri** (generazione di **NRBE** e **PIN-NRBE** sul Sistema TS). Dal **23 novembre 2026** l'obbligo è stato esteso anche ai farmaci stupefacenti/psicotropi non SSN delle sezioni B, C, D, E del DPR 309/1990 (restano cartacei sezione A a ricalco e preparazioni magistrali).
- **Stato applicativo e sanzioni:** la norma non introduce sanzioni amministrative dirette per il medico che usa ancora la carta, e per continuità assistenziale le farmacie continuano ad accettare le ricette cartacee nel periodo di transizione. Inoltre, il dentista privato può già emettere NRBE gratuitamente dal **portale web Sistema TS** (accesso con SPID/CIE, profilo ambito "K" censito tramite Ordine).
- **Impatto su Toof (`C-07`):** **Rimandabile a v2**. In v1 l'odontoiatra può registrare la prescrizione in cartella/stampa e, se necessario, generare l'NRBE sul portale TS; in v2 Toof integra i **Web Service SAC/SAR Sistema TS** (stesso stack credenziali/mTLS di `F-04`) per emettere NRBE direttamente dalla scheda paziente `⚖️`.

### 3.5 Dispositivi medici su misura e tracciabilità UDI impianti (MDR)

- **Dispositivi su misura (protesi, corone, ponti, ortodonzia):** ai sensi dell'**MDR (Reg. UE 2017/745) Art. 2 e Allegato XIII** (e D.Lgs. 137/2022 + DM Salute 9/6/2023), l'odontoiatra emette una **prescrizione scritta** dettagliata al laboratorio odontotecnico (registrato al Ministero della Salute), il quale consegna il manufatto con la **Dichiarazione di conformità Allegato XIII** nominativa per il paziente. La documentazione dei dispositivi su misura va conservata per **10 anni**, che salgono a **15 anni per i dispositivi impiantabili**.
- **Impianti dentali (Art. 18 e Art. 27 MDR):** per ogni impianto (dispositivo impiantabile marcato CE), il dentista deve registrare il codice **UDI (UDI-DI + UDI-PI / lotto-serie)** e i dati del fabbricante in cartella clinica e compilare/consegnare al paziente la **Tessera per il portatore di impianto** (*Implant Card*, Art. 18).
- **Impatto su Toof (`C-05`):** **Bloccante Giorno 1** (sforzo minimo ma essenziale per qualsiasi studio che fa protesi/implantologia): aggiungere campi strutturati (laboratorio, codice UDI/lotto, fabbricante, allegato Dichiarazione di conformità in `documents` collegato a `pc_cure`), stampa prescrizione laboratorio, stampa Tessera Impianto e **retention estesa a 15 anni** per i record impiantabili (da coordinare con `P-14`).

### 3.6 Radioprotezione (D.Lgs. 101/2020 e DM Salute 3 novembre 2023)

- **Obblighi in cartella clinica:** l'**art. 161, cc. 5–6** e l'**art. 168 del D.Lgs. 101/2020** impongono agli odontoiatri (attività radiologica complementare) di **registrare su supporto informatico in cartella clinica** i dati di esposizione e gli indicatori/classi di dose per ogni esame radiografico eseguito (endorali, OPT/2D, CBCT).
- **Trasmissione regionale aggregata (DM Salute 3 novembre 2023, GU n. 295/2023):**
  - **Radiografie endorali:** espressamente **esonerate dall'invio regionale** (art. 3 c. 2), ma resta obbligatoria la registrazione informatica interna in studio.
  - **CBCT (Cone Beam):** obbligo di trasmissione aggregata anonimizzata (DLP/DAP) alle Regioni entro il **31 dicembre 2027**.
  - **Extraorali 2D (OPT/teleradiografie):** obbligo di trasmissione aggregata (DAP) entro il **31 dicembre 2031**.
- **Impatto su Toof (`C-06`) nel perimetro `D-002` (no agente locale):** **Bloccante Giorno 1** per la registrazione strutturata in cartella (form rapido su `documents`/`visits`: data, apparecchiatura, tipo esame endorale/OPT/CBCT, classe di dose / DAP / DLP, inseribili a mano o estratti lato server dai tag DICOM se lo studio carica il file); export statistico aggregato per l'Esperto in Radioprotezione entro il **Q3 2027** (in tempo per la scadenza CBCT del 31/12/2027).

---

## 4. Elenco completo dei requisiti (`F-xx` e `C-xx`)

### Requisiti Fiscali (`F-01` – `F-11`)

| ID | Requisito | Fonte primaria | Priorità / Natura | Stato attuale in Toof | Via di implementazione | ⚖️ |
|---|---|---|---|---|---|---|
| **F-01** | **Fatturazione sanitaria B2C extra-SDI** (PDF/stampa): numerazione progressiva/sezionali, esenzione IVA Art. 10 n. 18 DPR 633/72, acconti, saldi, note di credito | Art. 10-bis D.L. 119/2018 mod. Art. 2 D.Lgs. 81/2025; DPR 633/72 artt. 10, 21, 26 | **Bloccante G1** (`MUST`) | Parziale/Assente (`amm_preventivi`, `amm_pagamenti`, `amm_rimborsi` presenti; mancano tabelle fatture/NC e numerazione fiscale) | **Codice diretto** (estensione `amm_*` e `amm_stampa.py`) | |
| **F-02** | **Fatturazione elettronica attiva via SDI (XML FatturaPA)** per B2B, fondi sanitari, assicurazioni, aziende e prestazioni non sanitarie | D.Lgs. 127/2015 art. 1; Art. 10-bis D.L. 119/2018 | **Bloccante G1** (`MUST`) | Assente (`den_ass_fondi`/`pratiche` presenti; nessuna integrazione SDI) | **API intermediario** (es. A-Cube / OpenAPI / FattureWeb) | |
| **F-03** | **Imposta di bollo (2,00 € > 77,47 €):** gestione contrassegno fisico, bollo virtuale autorizzato Art. 15 DPR 642/72 (dicitura + riepilogo annuale) per B2C e `<DatiBollo>` XML per SDI | Art. 13 Tariffa All. A Parte I e Art. 15 DPR 642/1972; DM 17/6/2014 | **Bloccante G1** (`MUST`) | Assente in `amm_*` | **Codice diretto** (+ XML via intermediario SDI) | |
| **F-04** | **Invio telematico Sistema Tessera Sanitaria (STS):** tracciato 730, invii periodici/on-demand e chiusura annuale (entro 31 gennaio anno successivo) | Art. 3 D.Lgs. 175/2014; Art. 5 D.Lgs. 81/2025; DM MEF 29/10/2025 | **Bloccante G1** (`MUST`) | Assente (`amm_pagamenti` privo di campi STS) | **API intermediario** in v1 (es. A-Cube); valutare build diretto Web Service SOAP in v2/M3 | ⚖️ |
| **F-05** | **Tracciabilità pagamenti (`SI`/`NO`) e Opposizione paziente:** registrazione metodo pagamento, regola pagamento misto, flag opposizione + dicitura obbligatoria in fattura e flusso STS | L. 160/2019 art. 1 cc. 679-680; DM MEF 19/10/2020; Specifiche XSD STS | **Bloccante G1** (`MUST`) | Parziale (`amm_pagamenti` non gestisce flag tracciabilità né opposizione) | **Codice diretto** (estensione `amm_pagamenti` e `amm_fatture`) | |
| **F-06** | **Gestione deleghe/credenziali STS, ricevute, scarti e finestra 5 gg:** cifratura credenziali/delega, archiviazione protocolli/esiti, alert scarti (sanzione 100 €/doc, max 50k €) | Art. 3 c. 5-bis D.Lgs. 175/2014; Specifiche WS STS 730 | **Bloccante G1** (`MUST`) | Assente | **Codice + API intermediario / infra** (coda asincrona idempotente) | |
| **F-07** | **Conservazione a norma AgID (10 anni)** per fatture elettroniche SDI (e PDF B2C nativi con bollo virtuale art. 15) entro 3 mesi da termine dichiarazione redditi | CAD artt. 43–44; DM MEF 17/6/2014; Linee Guida AgID; Art. 2220 c.c. | **Bloccante G1** (`MUST`) | Assente (Supabase Storage non è conservazione a norma) | **API Conservatore Qualificato AgID** (incluso in intermediario SDI) o guida adesione gratuita AdE | ⚖️ |
| **F-08** | **Export contabile per commercialista:** prima nota incassi, registro fatture/NC, riepilogo bolli virtuali/fisici, export CSV/XML standard | DPR 633/1972 artt. 23–24; DPR 600/1973 | **Bloccante G1** (`MUST` operativo) | Parziale (`amm_registro`, `amm_riepilogo.py` privi di fatture/export contabile) | **Codice diretto** | |
| **F-09** | **Ciclo passivo SDI:** ricezione, visualizzazione e conservazione fatture fornitori/laboratori/collaboratori | D.Lgs. 127/2015 | **v2 / Rimandabile** (`SHOULD`) | Assente | **API intermediario** (webhook/polling passivo SDI) | |
| **F-10** | **Compensi collaboratori e supporto ritenute:** calcolo percentuali su eseguito/incassato e prospetto dati ritenuta d'acconto 20% (Art. 25 DPR 600/73) per commercialista | DPR 600/1973 art. 25 (obbligo sostituto d'imposta, non del gestionale) | **v2 / Rimandabile** (`SHOULD`) | Assente (`pc_cure` non ha motore compensi) | **Codice diretto** | ⚖️ |
| **F-11** | **POS e collegamento POS–RT 2026:** studi che emettono solo fatture sono **esonerati** dal collegamento POS-RT; in v1 solo tracciamento metodo pagamento (`F-05`) e avviso vendita beni | L. 207/2024; Provv. AdE collegamento POS–RT 2026 | **v2 / Rimandabile** (`SHOULD`) | Assente | **Processo** in v1 (avviso esonero/RT); link pagamento/POS in v2 | ⚖️ |

### Requisiti Clinici (`C-01` – `C-08`)

| ID | Requisito | Fonte primaria | Priorità / Natura | Stato attuale in Toof | Via di implementazione | ⚖️ |
|---|---|---|---|---|---|---|
| **C-01** | **Cartella clinica elettronica immodificabile per seduta:** blocco read-only post-approvazione (`R-04`), versioning append-only (`R-05`), audit trail (`P-08`), archivio WORM 10 anni (`P-14`) | CAD artt. 20, 21, 71; Linee Guida AgID; L. 24/2017; Cod. Deont. FNOMCeO art. 26 | **Bloccante G1** (`MUST`) | Parziale (`visits` ha `approvata_il/da`, manca immutabilità append-only/WORM) | **Codice diretto + infra** (hash/timestamp + WORM 10 anni) | |
| **C-02** | **FEQ (Firma Digitale remota) del clinico + Marca Temporale (TSA) + Conservazione AgID della cartella/referti** per piena efficacia ex art. 2702 c.c. | CAD artt. 20, 21, 43, 44; Reg. eIDAS 910/2014; Linee Guida AgID | **v2 / Rimandabile** (`SHOULD` in v1 se export PDF/A; `MUST` per 100% paperless) | Assente | **API Provider Qualificato** (Aruba / Namirial / InfoCert) | ⚖️ |
| **C-03** | **Consenso informato clinico (L. 219/2017) + Informativa IA (`R-08`) + Privacy (`P-12`):** modulistica in `den_consensi`, doppio binario (stampa+upload scansione in v1; **FEA OTP browser** no-hardware `D-002`) | L. 219/2017 art. 1; DPCM 22/2/2013 (FEA); L. 132/2025 artt. 7, 13; GDPR | **Bloccante G1** (`MUST`) | Parziale (`den_consensi` presente; manca FEA OTP e PDF/A bloccato) | **Codice diretto** (v1 base carta+upload) + **API FEA OTP** (add-on paperless) | ⚖️ |
| **C-04** | **Conservazione a norma AgID dei consensi digitali FEA** (se acquisiti nativamente in digitale senza originale cartaceo) | L. 219/2017; CAD artt. 43–44; Linee Guida AgID | **Bloccante G1 se FEA attiva** (`MUST` condizionato) | Assente | **API Conservatore Qualificato AgID** (stesso provider di `F-07`) | |
| **C-05** | **Tracciabilità dispositivi su misura (Allegato XIII MDR) e Impianti (Art. 18 Tessera Impianto, Art. 27 UDI):** prescrizione laboratorio, allegato Dichiarazione conformità, UDI/lotto, stampa Tessera Impianto, **retention 15 anni** per impiantabili | Reg. (UE) 2017/745 Artt. 18, 27, All. XIII; D.Lgs. 137/2022; DM Salute 9/6/2023 | **Bloccante G1** (`MUST`) | Assente (`documents` generico su `cura_id`, mancano campi UDI/lotto e stampe) | **Codice diretto** (estensione `pc_cure` + `documents`, retention 15 anni) | |
| **C-06** | **Radioprotezione — registrazione dati esposizione/dose in cartella** (inserimento manuale o estrazione metadati DICOM su file caricati, nel vincolo `D-002`) + export aggregato CBCT entro Q3 2027 | D.Lgs. 101/2020 artt. 161 cc. 5–6, 168; DM Salute 3/11/2023 (GU 295/2023) | **Bloccante G1** (`MUST` registrazione; export CBCT entro 31/12/2027) | Assente (`documents` privo di campi dosimetrici) | **Codice diretto** (form dose/DAP/DLP + parser DICOM server-side opzionale) | |
| **C-07** | **Ricetta elettronica "bianca" dematerializzata (NRBE)** per farmaci non SSN (incl. stupefacenti tab. B–E dal 23/11/2026) tramite Web Service Sistema TS | L. 207/2024 art. 1 cc. 317–318; DM MEF/Salute; Specifiche WS SAC/SAR TS | **v2 / Rimandabile** (`SHOULD` in v1; dentista usa portale TS web gratuito) | Assente | **Web Service Sistema TS** (o intermediario) | ⚖️ |
| **C-08** | **Alimentazione FSE 2.0 (HL7 CDA R2 entro 5 gg lavorativi)** per studi odontoiatrici privati **autorizzati** (esclusi liberi professionisti puri non autorizzati; disomogeneità gateway regionali) | Art. 12 D.L. 179/2012; DM 7/9/2023; DM 30/12/2024; DM 11/11/2025 | **v2 / Rimandabile** (`MUST` normativo per studi autorizzati; modulo v2/M2–M3) | Assente | **API middleware/gateway FSE 2.0** (evitare 21 connettori regionali in casa) | ⚖️ |

---

## 5. Proposta netta: «Gestionale Minimo Sostituibile» (v1)

Per consentire a uno studio odontoiatrico privato italiano (1–4 poltrone) di **abbandonare davvero XDent / OrisDent / Windent / AlfaDocs** al Giorno 1 senza violare la legge e senza gonfiare il perimetro v1:

### Dentro la v1 (Bloccanti Giorno 1)
1. **Motore Fatturazione completa (`F-01`, `F-02`, `F-03`, `F-05`):** fatture B2C PDF/stampa con esenzione IVA Art. 10 n. 18, bollo fisico o virtuale art. 15, acconti/note di credito, flag tracciabilità pagamento e opposizione paziente + fatture B2B/fondi/assicurazioni via **API intermediario SDI** (es. A-Cube).
2. **Invio Sistema TS integrato (`F-04`, `F-06`):** via **API intermediario** (stesso provider SDI), con invio singolo/periodico, gestione scarti entro 5 gg e chiusura annuale 31 gennaio.
3. **Conservazione a norma SDI (`F-07`) + Export commercialista (`F-08`):** conservazione automatica 10 anni inclusa nel provider SDI + export CSV/XML prima nota, fatture e riepilogo bolli.
4. **Cartella clinica immodificabile (`C-01`):** approvazione visita read-only, versioning append-only (`R-05`), audit log WORM (`P-08`) e retention 10 anni (`P-14`).
5. **Consensi unificati (`C-03`):** gestione in `den_consensi` di Consenso L. 219/2017 + Informativa IA (`R-08`) + Privacy (`P-12`) con flusso **stampa → firma autografa → upload scansione** incluso di serie, e **FEA OTP + conservazione AgID (`C-04`)** come add-on paperless opzionale.
6. **Schede normative leggere in cartella (`C-05`, `C-06`):** tracciabilità UDI/impianti + prescrizione laboratorio + allegato Dichiarazione conformità + Tessera Impianto (retention 15 anni) e registro manuale/DICOM dosi radiologiche (D.Lgs. 101/2020).

### Fuori dalla v1 (Rimandabili a v2 / M2–M3 senza bloccare il cambio gestionale)
- **Ciclo passivo SDI (`F-09`)** e **Compensi collaboratori (`F-10`)** (gestibili dal commercialista / export v1).
- **Integrazione POS hardware / link pagamento (`F-11`)** (nessun obbligo POS-RT per studi a sola fattura).
- **FEQ remota medico e conservazione sostitutiva AgID dell'intera cartella (`C-02`)** (export PDF/A in v1).
- **Ricetta bianca dematerializzata NRBE (`C-07`)** (coperta dal portale TS gratuito del medico in v1).
- **Alimentazione FSE 2.0 (`C-08`)** (da affrontare in v2/M2–M3 via middleware per studi privati autorizzati / Srl man mano che i gateway regionali si stabilizzano).

---

## 6. Stima oggettiva dei costi (input per filone 07)

Calcolata sui parametri di `ASSUNZIONI.md` v1 (**Medio**: 220 fatture/mese = 2.640/anno; **Grande**: 450 fatture/mese = 5.400/anno; consensi FEA stimati prudenzialmente a 1.000/anno Medio e 2.000/anno Grande). Valori in **€ IVA esclusa**.

### 6.1 Costi una tantum (consulenze e setup)

| Voce | Range (€ IVA escl.) | Note |
|---|---|---|
| Validazione commercialista `⚖️` (flussi B2C/B2B, bollo art. 15, deleghe STS, export contabile) | **2.000 – 5.000 €** | Una tantum pre-M1/M2 |
| Validazione medico-legale `⚖️` (immodificabilità cartella, consenso FEA OTP, perimetro FSE 2.0) | **2.000 – 4.500 €** | Coordinabile con validazione filone 01 |
| Setup/onboarding API intermediario SDI+STS e conservazione | **0 – 1.500 €** | Spesso 0 € su provider API-first (A-Cube/OpenAPI), fino a 1.500 € su accordi enterprise |
| **Totale una tantum filone 03** | **4.000 – 11.000 €** | Escluso effort di sviluppo (stimato in filone 06) |

### 6.2 Costi ricorrenti annui per scenario di scala (€/anno IVA esclusa)

| Voce di costo ricorrente | 10 studi (Medio · Grande) | 50 studi (Medio · Grande) | 200 studi (Medio · Grande) | 1.000 studi (Medio · Grande) |
|---|---|---|---|---|
| **Intermediario API SDI + STS + Conservazione SDI** (`F-02`, `F-04`, `F-07`) *(0,013–0,05 €/doc + canone)* | **600–2.000 €** · 1.100–3.200 € | **2.500–6.000 €** · 4.600–11.500 € | **8.500–18.000 €** · 16.200–34.000 € | **36.000–70.000 €** · 70.000–140.000 € |
| *Nota ottimizzazione v2:* con **invio diretto WS STS** (solo ~10% fatture via intermediario SDI) | *300–800 € · 500–1.200 €* | *800–2.000 € · 1.500–3.500 €* | *2.000–4.500 € · 3.500–8.000 €* | *6.000–14.000 € · 12.000–25.000 €* |
| **Conservazione AgID extra-SDI** (consensi FEA / documenti clinici, se attivata) | **500–1.500 €** · 800–2.000 € | **1.500–4.000 €** · 2.500–6.000 € | **4.000–10.000 €** · 7.000–16.000 € | **12.000–30.000 €** · 20.000–50.000 € |
| **Manutenzione normativa fiscale/commercialista** | **1.000–2.500 €** | **1.500–3.000 €** | **2.000–4.000 €** | **3.000–6.000 €** |
| **Subtotale CORE v1 (senza FEA OTP inclusa)** | **1.600–4.500 €** · 2.100–5.700 € | **4.000–9.000 €** · 6.100–14.500 € | **10.500–22.000 €** · 18.200–38.000 € | **39.000–76.000 €** · 73.000–146.000 € |
| **Add-on API FEA OTP** (`C-03`, 0,25–1,20 €/firma; 1k Medio / 2k Grande) *(raccomandato pass-through allo studio)* | **5.000–12.000 €** · 10.000–24.000 € | **20.000–45.000 €** · 35.000–80.000 € | **50.000–120.000 €** · 100.000–220.000 € | **200.000–450.000 €** · 350.000–800.000 € |

> **Evidenza chiave sui costi per filoni 05 e 07:**
> 1. L'**API intermediario SDI+STS** costa pochissimo a 10–50 studi (**~5–10 €/studio/mese**), ma a 200–1.000 studi conviene passare al **Web Service STS diretto** (azzerando l'80–90% dei volumi a pagamento).
> 2. La **FEA OTP** costa **~40–100 €/studio/mese** se assorbita da Toof: **non va inclusa nel canone base**, ma offerta come add-on a consumo/pass-through accanto al flusso gratuito stampa + upload scansione.
