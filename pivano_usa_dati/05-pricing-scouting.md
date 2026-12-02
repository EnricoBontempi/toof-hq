# Step 5 — Pricing Scouting & Scenari

> Ricognizione fattuale e calcolo «input → output». Consultazione di tutte le fonti web: **2026-12-02**. Codici `[S5-…]` in [`fonti.md`](./fonti.md), sezione «Step 5». Importi in euro, IVA esclusa salvo diversa indicazione; cambio **1 € = 1,11 USD** (come `research/07`).
>
> **Regole di neutralità applicate.**
> - Nessun prezzo è indicato come «migliore» e nessuno scenario è raccomandato.
> - **Nessuna probabilità di acquisto o di conversione** è stimata: non esistono sondaggi o dati di vendita di Toof. Ogni effetto del prezzo sulla domanda è marcato `[da validare sul campo]`.
> - Ogni cifra ha una fonte primaria (URL + data) oppure è marcata `[non verificato da fonti pubbliche]` (abbreviato `[nv]`). I valori derivati riportano la formula.
> - I costi di Toof sono quelli di `research/07-costi-decisione` (`model_07.py`, funzioni `pl_regime`, `break_even`, `payback_mesi`), senza modifiche.
>
> **Limiti di questa sessione.**
> - I siti di XDENT (`xdent.it`, HTTP 503), OrisLine (`orisline.com`, risposta vuota), UNO (`unodentalsoftware.it`, HTTP 503; pagina piani di `dentaltrey-uno.it` vuota) e Windent (`windent.it` non risolto) **non pubblicano o non hanno restituito listini**. Per gli incumbent resta solo il prezzo d'ingresso Infodent 8-9/2025 [S5-1].
> - Le tabelle di prezzo di Altroconsumo e gli articoli ISA 2024 di Odontoiatria33 sono dietro login/paywall: **non usati**.
> - Nel PDF Infodent i simboli ✓/✗ usano un font a glifi non affidabile (la legenda stessa risulta invertita all'estrazione): si riportano **solo i testi in chiaro** (come già in `07`, `fonti.md` nota 33).

---

## 1. Economia reale dello studio odontoiatrico italiano (benchmark pubblici)

### 1.1 Fatturato e reddito medi

| Indicatore | Valore | Anno fiscale | Fonte (tipo) |
|---|---:|---|---|
| Fatturato medio odontoiatra (contribuenti ISA) | **234.000 €** | 2023 (dich. 2024) | Odontoiatria33 su dati ISA Agenzia Entrate, 07/10/2025 [S5-4] (stampa di settore su dato fiscale) |
| Reddito medio odontoiatra (contribuenti ISA) | **72.300 €** (= **30,90%** del fatturato) | 2023 | [S5-4] |
| Variazione compensi medi / reddito medio vs 2022 (DK21U) | **≈ +4% / ≈ +8%** | 2023 | ANDI, 23/06/2025 [S5-5]; Infodent, 14/06/2025 [S5-6] (su dati MEF) |
| Peso dei costi sui compensi (titolari persone fisiche) | **56,9%** (58,6% nel 2023) | 2024 | ANDI Centro Studi, Analisi congiunturale 2026, ripubblicata 21/07/2026 [S5-7] |
| Soggetti ISA odontoiatrici (platea totale) | **39.972** (40.085 nel 2023); persone fisiche **30.590**; ~**1.100 STP** odontoiatriche a fine 2024 | 2024 | [S5-7] |
| Studi odontoiatrici attivi | **46.953** | analisi 2024 | ANDI Centro Studi via Infodent, già in `ASSUNZIONI.md` §1 [S5-12] |
| Spesa delle famiglie dal dentista | **~10 mld €/anno** | 2025 | Key-Stone, Italian Dental Journal 8/2025, già in `ASSUNZIONI.md` §1 [S5-12] |
| Ricavo medio per studio (top-down) | **≈ 213.000 €/anno** = 10 mld ÷ 46.953 | derivato | `ASSUNZIONI.md` §1 [S5-12] |
| Riuniti medi per studio | **2,2** (1 riunito 23% · 2 riuniti 51% · 3+ 26%) | ~2015–16 (datato) | Key-Stone via Doctor OS, in `ASSUNZIONI.md` §1 [S5-12] |
| Spesa media annua del paziente per cure | 550 € (2024) → **430 €** (2025) | 2024–25 | Key-Stone OmniSalus per DentalPro, 13/10/2025 [S5-11] (committente di parte) |
| Sell-out del mercato (acquisti di studi e laboratori) | **> 1,7 mld €** | 2024 | Unidi–Key-Stone via Quotidiano Nazionale, 31/03/2025 [S5-10] |

**Fatturato per forma giuridica (fascia piccolo / medio / grande).**

| Forma | Fatturato medio | Reddito medio | N. soggetti | Anno | Fonte |
|---|---:|---:|---:|---|---|
| Persona fisica / monoprofessionale | 127.100 € | 45.800 € | 34.373 | **2009** (dato vecchio) | Odontoiatria33 su dati Ministero Finanze, 07/02/2012 [S5-8] |
| Studio associato | 224.800 € | 67.400 € | 4.870 | 2009 | [S5-8] |
| Società di capitali | 307.000 € | 19.000 € | 1.291 | 2009 | [S5-8] |
| Persona fisica / monoprofessionale | 169.900 € | 65.500 € | — | anno non indicato | Money.it, 17/07/2025 [S5-9] — **fonte originale non dichiarata** `[nv]` |
| Studio associato | 308.000 € | 87.200 € | — | anno non indicato | [S5-9] `[nv]` |
| Società di capitali | 379.000 € | 29.200 € | — | anno non indicato | [S5-9] `[nv]` |

- **Dato per forma giuridica recente (ISA 2023–2024):** `[non verificato da fonti pubbliche]`. Il dettaglio è negli articoli a pagamento di Odontoiatria33 e nelle statistiche ISA DK21U del Dipartimento Finanze (pagina HTTP 403 in questa sessione).
- **Fascia per numero di poltrone** (Piccolo 1,5 · Medio 3,5 · Grande 6): **nessuna fonte pubblica** lega il fatturato al numero di riuniti `[nv]`.

### 1.2 Valore dell'ora-poltrona

Non esiste una fonte pubblica sul ricavo per ora-poltrona in Italia `[nv]`. Si riportano due valori **derivati**, con formula esplicita, usati più avanti come base del ROI:

| Grandezza derivata | Formula | Valore |
|---|---|---:|
| **V1 — ricavo per ora di apertura di un riunito** (media nazionale, ore vuote incluse) | 213.000 € ÷ (2,2 riuniti × 8 h × 220 gg) | **55,01 €/h** |
| **V2 — ricavo per ora lavorativa di un odontoiatra ISA** | 234.000 € ÷ (8 h × 220 gg) | **132,95 €/h** |

- Le 8 h/giorno e i 220 gg/anno sono le costanti di `ASSUNZIONI.md` §2 (stime `[S]`, non dati rilevati).
- Sono **ricavi**, non margini. Se il tempo recuperato si valuta al reddito (30,90% del fatturato [S5-4]), i minuti di ROI del §3 vanno moltiplicati per **3,24**.

### 1.3 Prezzo medio delle prestazioni comuni

Fonte: «Riferimento tariffario odontoiatrico nazionale italiano 2025», prof. E. Nuzzolese (Università di Torino), pubblicato da Infodent (12/2025) [S5-2]. Colonna «Global precise average (€)»; la metodologia di rilevazione non è descritta nella tabella `[nv]`.

| Prestazione | Prezzo medio |
|---|---:|
| Visita odontoiatrica | 60,08 € |
| Detartrasi (igiene orale) | **76,10 €** |
| Conservativa: cavità II classe di Black | 116,35 € |
| Ricostruzione coronale | 166,34 € |
| Endodonzia 1 canale · 3 canali | 158,08 € · 247,53 € |
| Corona / elemento di ponte in metallo-ceramica | 729,43 € |
| Corona in ceramica integrale | **858,35 €** |
| Impianto a vite compreso abutment | **1.057,05 €** |

### 1.4 Spesa per software / IT dello studio

- **Spesa media annua per software, IT o gestionale degli studi italiani:** `[non verificato da fonti pubbliche]`. Nessuna delle fonti consultate (ANDI, Key-Stone, Infodent, ISA) la pubblica.
- Unico riferimento disponibile: i **listini d'ingresso** dei gestionali (§2.1), 29–71,50 €/mese = **348–858 €/anno** [S5-1]. Sono prezzi di partenza, non spesa rilevata.

---

## 2. Scouting prezzi reali (TCO) dei competitor

### 2.1 Listini pubblici e voci di costo

Legenda: «Piccolo / Medio / Grande» = profili di `07` (1,5 · 3,5 · 6 poltrone; utenti Toof 2 · 5 · 12; 1 · 2–3 · 4–8 odontoiatri, da `ASSUNZIONI.md` §0 e §2). Il «TCO per profilo» applica **solo** le regole pubblicate dal fornitore; dove una voce non è pubblica è marcata `[nv]`.

| Prodotto (Paese) | Modello di pricing | Listino pubblico | TCO mensile per profilo (Piccolo · Medio · Grande) | Voci extra / incluse | Fonte |
|---|---|---|---|---|---|
| **XDENT** (CGM, IT) | `[nv]` (cloud e locale) | «A partire da Euro 29,00/mese» | `[nv]` (solo prezzo d'ingresso) | Testo Infodent: «CGM SPEEKY: compilazione vocale schede cliniche, CGM AIDA: assistente telefonica virtuale»; prezzi moduli `[nv]`; sito: solo «Richiedi info» | [S5-1], [S5-C13] |
| **OrisDent Q** (HS One, IT) | `[nv]` | «A partire da Euro 35,50/mese» | `[nv]` | Testo Infodent: «Maia, assistente virtuale per supporto software, normativo, generazione testi, gestione agenda» | [S5-1] |
| **OrisDent Air** (HS One, IT) | `[nv]` (cloud) | «A partire da Euro 71,50/mese» | `[nv]` | Come OrisDent Q | [S5-1] |
| **UNO** (Dental Trey, IT) | `[nv]` | «A partire da Euro 60,00/mese» (Infodent 2024: «da 950,00 €») | `[nv]` | Moduli dichiarati: MyBusiness Cloud, agenda multisede, firma elettronica, app paziente, online booking; prezzi `[nv]` | [S5-1], [S5-C14] |
| **Windent** (Quaderno Elettronico, IT) | `[nv]` | «Euro 750,00» (tipo di prezzo non specificato) | `[nv]` | Sito: fatturazione elettronica, Sistema TS, «Servizio SMS», «Servizio Whatsapp», «Firma Elettronica Wi-Fi», assistente «Mia»: prezzi `[nv]`; Infodent: «Segreteria e prenotazione vocale» | [S5-1], [S5-C15] |
| **AlfaDocs** (DE/IT) | a moduli («Abbina i moduli più adatti») | Infodent: «A partire da Euro 69,00/mese»; sito: «Richiedi un preventivo gratuito» | `[nv]` | Moduli: Agenda, Automazione, Cartelle, Documenti, Analisi; Sistema TS, WhatsApp, firma, FSE 2.0; prezzi `[nv]` | [S5-1], [S5-C12] |
| **Clodia** (IT, beta privata) | **per studio a tier** («per studio, non per poltrona») con limiti di poltrone, operatori e crediti AI | Starter 49 € (1 poltrona, 1 operatore, 1.500 crediti AI) · Pro 99 € (2–3 poltrone, 3–5 operatori, 5.000 crediti) · Pro Plus 199 € (fino a 2 sedi, operatori illimitati, 15.000 crediti, «FatturaPA + SDI») · Enterprise custom | **99 € · 199 € · 199 €**; con SDI anche il Piccolo sale a 199 € | IVA, setup, costo crediti AI oltre soglia: `[nv]`; beta: «3 mesi gratis» | [S5-C1] |
| **Deskvibe** (IT; società indicata in USA) | **per studio a tier**, «Utenti e poltrone illimitati» | Studio 408 €/mese (annuale, 4.900 €/anno; mensile 490 €) · Studio Pro 575 €/mese (annuale, 6.900 €/anno; mensile 690 €) · Multi-sede −40% per sede aggiuntiva | **408 € · 408–575 € · 575 €** (annuale); **anno 1 con setup:** 508,33 € (Studio) · 675,00 € (Studio Pro) = (canone annuo + 1.200 €) ÷ 12 | Setup «Concierge» 1.200 € (0 € per i primi 10 studi); telefonate AI incluse 500 (Studio) / 1.500 (Pro) al mese, poi 0,40 €/conversazione in entrata e 0,10 €/chiamata in uscita; SDI, Sistema TS, firma OTP, WhatsApp inclusi | [S5-C2] |
| **Hydradent** (IT, SRLS in costituzione) | **per studio a tier per numero di utenti** | Starter 20 € (1 utente) · Solo 39 € (2 utenti) · Studio 69 € (6 utenti, 2 sedi) · Clinica 139 € (20 utenti) · Enterprise da 250 € | **39 € · 69 € · 139 €** | Sconto −15% annuale, −25% biennale; «Nessun setup fee»; AI «gratis» con tetto mensile non quantificato; **SDI B2B non attivo** («in arrivo Q3 2026»); FEA/FEQ tramite terzi; IVA `[nv]` | [S5-C3] |
| **GestionaleDentale** (IT) | per studio, 2 piani | Base 49,99 €/mese · Completo 74,99 €/mese; minimo 12 mesi | **49,99–74,99 €** + consumi | «Gli invii di fatture elettroniche, gli SMS e gli altri servizi a consumo si pagano a parte»: tariffe `[nv]` | [S5-C5] |
| **Askara** (FR; solo Scribe/documenti) | **per professionista** | Pro 33,25 €/mese (399 €/anno) · Premium 99 €/mese (1.188 €/anno), **IVA inclusa** · 360 «Prezzo in arrivo» | Premium: **99 € · 198–297 € · 396–792 €** (1 · 2–3 · 4–8 odontoiatri) | Non è un gestionale: niente SDI, TS, agenda; integrazione solo con Julie e Logos (FR); iscrizioni in pausa | [S5-C4] |
| **Aivory** (NL) | **per poltrona** («fisso per poltrona, non per utente») | **150 €/poltrona/mese**, «alles inbegrepen» | **225 € · 525 € · 900 €** + variabili | Variabili non quotate: «AI-compute», WhatsApp per conversazione, modulo AI RX «a parte»; migrazione una tantum «discussa in demo» `[nv]`; contratto annuale | [S5-C6] |
| **Dentally** (UK, HS One) | **per sito, a scaglioni per numero di poltrone** (utenti illimitati) | Starter 134–618 £ · Essentials 238–778 £ · Pro 346–1.021 £ (da 1 a 8 poltrone), IVA esclusa | Starter · Essentials · Pro: Piccolo (1–2 poltrone) 134–210 · 238–324 · 346–448 £; Medio (3–4) 285–360 · 410–497 · 551–653 £; Grande (6) 489 · 637 · 837 £ ¹ | AI notes: Starter «Limited trial», Essentials 45, Pro 90 trascrizioni/poltrona/mese; setup e conversione `[nv]` | [S5-C7] |
| **Archy** (USA) | **per sede**, utenti e provider illimitati | 899 $/mese (809,91 €); nuovi studi 400 $ (360,36 €) fino a 400 pazienti o 1 anno | **809,91 € · 809,91 € · 809,91 €** | AI Scribe e Voice Perio nella «Clinical Suite» (prezzo su richiesta `[nv]`); conversione senza costo dichiarato | [S5-C8] |
| **Open Dental** (USA) | **per sede** (fino a 3 provider) + provider extra + moduli | 199 $/sede (179,28 €), 149 $ dopo 12 mesi; +20 $/provider oltre 3; eServices Bundle 165 $; AI immagini 149 $/sede | Base + eServices: **327,93 €**; Medio con AI immagini: **462,16 €**; Grande (+5 provider, AI): **552,25 €** ² | Conversione dati «not included» (tariffe su pagina esterna `[nv]`); formazione 80 $/h; cloud extra `[nv]` | [S5-C9] |
| **Denti.AI** (USA; solo AI clinica) | **per sede**, utenti illimitati | OneStop Clinical 333 $/mese annuale (300,00 €) / 399 $ mensile · Clinical+ 499 $ (449,55 €) / 599 $ | **300,00–449,55 €** a sede | «No setup fee»; note AI «Fair use» | [S5-C10] |
| **Oryx** (USA, contrasto) | per sede + provider | Pro 650 $ · Automate 899 $ · AI 1.399 $ (2 provider inclusi; +100/+200 $ per provider) | AI: **1.260,36 €** (2 provider) → +180,18 €/provider | Setup, conversione dati e immagini a pagamento, importi `[nv]` | [S5-C11] |

¹ La pagina Dentally dichiara «Prices below are for 3 surgeries» ma elenca 8 prezzi per piano senza etichetta: l'abbinamento prezzo ↔ numero di poltrone è **dedotto dall'ordine** `[nv]`. Importi in sterline, non convertiti (nessun cambio GBP in `07`).
² Open Dental: Piccolo = 199 $ + 165 $; Medio = 199 $ + 165 $ + 149 $; Grande = 199 $ + 5 × 20 $ + 165 $ + 149 $ (ipotesi: 8 provider, il massimo del profilo Grande). Tariffe iniziali, prima della riduzione a 149 $.

### 2.2 Modelli di pricing osservati

| Modello | Chi lo usa (fonte) |
|---|---|
| **Flat per studio, a tier** con limiti di utenti, poltrone o crediti AI | Clodia, Deskvibe, Hydradent, GestionaleDentale [S5-C1]–[S5-C5] |
| **Per poltrona** | Aivory (150 €/poltrona) [S5-C6]; Dentally (scaglioni per numero di poltrone) [S5-C7] |
| **Per professionista** | Askara [S5-C4] |
| **Per sede**, utenti illimitati | Archy, Denti.AI [S5-C8], [S5-C10] |
| **Per sede + provider extra + moduli** | Open Dental, Oryx [S5-C9], [S5-C11] |
| **Canone d'ingresso + moduli non pubblici** | Incumbent IT (XDENT, OrisDent, UNO, Windent, AlfaDocs) [S5-1] |
| **AI come add-on separato o a consumo** | Aivory (AI-compute, AI RX a parte), Clodia (crediti AI), Open Dental (AI immagini 149 $), Archy (Clinical Suite), Dentally (limite trascrizioni per piano) |
| **AI inclusa nel canone** | Deskvibe, Hydradent (con tetto non quantificato) |
| **Setup / migrazione a pagamento** | Deskvibe 1.200 €; Aivory e Oryx (importo `[nv]`); Open Dental (conversione esclusa) |

Rapporto di prezzo osservato tra tier, usato al §3: Clodia 49 / 99 / 199 € ≈ **1 : 2 : 4**.

---

## 3. Matrice dei 4 scenari di pricing per Toof

### 3.1 Metodo

- **Mix Reale IT** (`07`): 74% Piccolo (1,5 poltrone) · 20% Medio (3,5) · 6% Grande (6); media **2,17** poltrone.
- **Pricing a poltrona:** prezzo profilo = €/poltrona × poltrone. ARPA Mix = €/poltrona × 2,17.
- **Pricing a tier:** tre tier Piccolo / Medio / Grande in rapporto **1 : 2 : 4** (rapporto osservato in Clodia, §2.2), tarati in modo da dare **lo stesso ARPA Mix** del pricing a poltrona: prezzo Piccolo = ARPA ÷ 1,38.
  - Effetto: a parità di mix, i ricavi totali, GM, ARR, N\* e payback di Toof **sono identici** tra i due modelli; cambia solo **chi paga quanto**.
- **Scenari:** A = 46,08 €/poltrona (valore di `07`); B = 85 e 92 €/poltrona; C = 130 e 145 €/poltrona; D = ARPA 400 e 450 € (= 184,33 e 207,37 €/poltrona).
- **Costi Toof:** `pl_regime` di `07` in modalità **Team** (AI, infra OVH HDS, connettori, SRE, compliance, team tecnico, migrazione di rimpiazzo del churn 1%). GM% = (Ricavi − COGS diretti) ÷ Ricavi, come in `07`.
- **N\*** = primo N con «spazio residuo» ≥ 0 (esclude Sales, Marketing, Supporto, G&A, come in `07`).
- **Payback CAC** = CAC ÷ (ARPA − costo marginale per studio); costo marginale `07`: **26,39 €** a N=200, **18,01 €** a N=1.000. Il CAC qui è il solo CAC indicato (500 o 1.000 €); il costo di migrazione `05c` non è sommato.
- **Controllo:** lo scenario A riproduce i valori di `07` (GM 61,4% / 75,3%, N\* 266).
- **Non modellato:** l'effetto del prezzo su conversione, churn e velocità di acquisizione `[da validare sul campo]`.

### 3.2 Matrice numerica (prezzi per profilo e conti di Toof)

| Scenario | €/poltrona | ARPA Mix | Piccolo 1,5 (poltrona · tier) | Medio 3,5 (poltrona · tier) | Grande 6 (poltrona · tier) | GM% 200 studi | GM% 1.000 studi | ARR 1.000 studi | ARR 5.000 studi | N* Team | Spazio residuo/mese a 1.000 | Payback CAC 500 € (N=200 · 1.000) | Payback CAC 1.000 € (N=200 · 1.000) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A — Penetrazione | 46,08 € | 99,99 € | 69,12 · 72,46 € | 161,28 · 144,92 € | 276,48 · 289,84 € | 61,4% | 75,3% | 1.199.923 € | 5.999.616 € | 266 | 50.678 € | 6,8 · 6,1 | 13,6 · 12,2 |
| B — Mid-Market (basso) | 85,00 € | 184,45 € | 127,50 · 133,66 € | 297,50 · 267,32 € | 510,00 · 534,64 € | 79,1% | 86,6% | 2.213.400 € | 11.067.000 € | 121 | 135.134 € | 3,2 · 3,0 | 6,3 · 6,0 |
| B — Mid-Market (alto) | 92,00 € | 199,64 € | 138,00 · 144,67 € | 322,00 · 289,33 € | 552,00 · 578,67 € | 80,7% | 87,6% | 2.395.680 € | 11.978.400 € | 110 | 150.324 € | 2,9 · 2,8 | 5,8 · 5,5 |
| C — AI OS Premium (basso) | 130,00 € | 282,10 € | 195,00 · 204,42 € | 455,00 · 408,84 € | 780,00 · 817,68 € | 86,3% | 91,2% | 3.385.200 € | 16.926.000 € | 75 | 232.784 € | 2,0 · 1,9 | 3,9 · 3,8 |
| C — AI OS Premium (alto) | 145,00 € | 314,65 € | 217,50 · 228,01 € | 507,50 · 456,01 € | 870,00 · 912,03 € | 87,7% | 92,1% | 3.775.800 € | 18.879.000 € | 66 | 265.334 € | 1,7 · 1,7 | 3,5 · 3,4 |
| D — High-Ticket (basso) | 184,33 € | 400,00 € | 276,50 · 289,86 € | 645,16 · 579,71 € | 1.105,99 · 1.159,42 € | 90,3% | 93,8% | 4.800.000 € | 24.000.000 € | 51 | 350.684 € | 1,3 · 1,3 | 2,7 · 2,6 |
| D — High-Ticket (alto) | 207,37 € | 450,00 € | 311,06 · 326,09 € | 725,81 · 652,17 € | 1.244,24 · 1.304,35 € | 91,4% | 94,5% | 5.400.000 € | 27.000.000 € | 45 | 400.684 € | 1,2 · 1,2 | 2,4 · 2,3 |

Prezzi profilo in €/mese. «Spazio residuo» = EBITDA tecnico di `07`. Payback in mesi.

**GM pieno per profilo a 1.000 studi** (costo pieno `07`: Piccolo 20,37 €, Medio 40,24 €, Grande 83,75 €/studio/mese; poltrona · tier). Lo scarto di ±0,1 punti rispetto a `07` è dovuto agli arrotondamenti.

| Scenario | Piccolo | Medio | Grande |
|---|---:|---:|---:|
| A — Penetrazione | 70,5% · 71,9% | 75,0% · 72,2% | 69,7% · 71,1% |
| B — Mid-Market (basso) | 84,0% · 84,8% | 86,5% · 84,9% | 83,6% · 84,3% |
| B — Mid-Market (alto) | 85,2% · 85,9% | 87,5% · 86,1% | 84,8% · 85,5% |
| C — AI OS Premium (basso) | 89,6% · 90,0% | 91,2% · 90,2% | 89,3% · 89,8% |
| C — AI OS Premium (alto) | 90,6% · 91,1% | 92,1% · 91,2% | 90,4% · 90,8% |
| D — High-Ticket (basso) | 92,6% · 93,0% | 93,8% · 93,1% | 92,4% · 92,8% |
| D — High-Ticket (alto) | 93,5% · 93,8% | 94,5% · 93,8% | 93,3% · 93,6% |

**Peso del canone sul ricavo medio di uno studio** (ARPA × 12 ÷ 213.000 €, §1.1): A **0,56%** · B **1,04–1,12%** · C **1,59–1,77%** · D **2,25–2,54%**.

### 3.3 Soglia ROI per il dentista

Quanto deve recuperare o aggiungere lo studio **ogni mese** perché il canone si ripaghi (ROI 1x) o renda 5 volte il costo (ROI 5x).
- **Minuti di poltrona** = canone ÷ (V ÷ 60), con V1 = 55,01 €/h e V2 = 132,95 €/h (§1.2). Sono valori di **ricavo**; a margine (reddito 30,90%) moltiplicare per 3,24.
- **Prestazioni equivalenti** = canone ÷ prezzo medio [S5-2]: detartrasi 76,10 €, impianto 1.057,05 €.
- Ogni cella riporta l'intervallo tra pricing a poltrona e pricing a tier (valore più basso – più alto).
- **Quanto tempo Toof faccia davvero risparmiare** non è misurato: `[da validare sul campo]` (telemetria `toof_turni` e design partner, come previsto in `ASSUNZIONI.md`). I risparmi pubblicati dai rivali sono dichiarazioni dei fornitori (es. DentScribe «−1,6 h/giorno di charting», Step 4 [S4-U8]).

| Scenario | Profilo | Prezzo €/mese (poltrona · tier) | ROI 1x: min/mese a 55,01 €/h | ROI 1x: min/mese a 132,95 €/h | ROI 5x: min/mese a 55,01 €/h | ROI 5x: min/mese a 132,95 €/h | ROI 1x in detartrasi (76,10 €) | ROI 5x in detartrasi | ROI 1x in impianti (1.057,05 €) | ROI 5x in impianti |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A — Penetrazione | Piccolo | 69,12 · 72,46 | 75–79 | 31–33 | 377–395 | 156–163 | 0,91–0,95 | 4,54–4,76 | 0,07–0,07 | 0,33–0,34 |
| A — Penetrazione | Medio | 161,28 · 144,92 | 158–176 | 65–73 | 790–880 | 327–364 | 1,90–2,12 | 9,52–10,60 | 0,14–0,15 | 0,69–0,76 |
| A — Penetrazione | Grande | 276,48 · 289,84 | 302–316 | 125–131 | 1.508–1.581 | 624–654 | 3,63–3,81 | 18,17–19,04 | 0,26–0,27 | 1,31–1,37 |
| B — Mid-Market (basso) | Piccolo | 127,50 · 133,66 | 139–146 | 58–60 | 695–729 | 288–302 | 1,68–1,76 | 8,38–8,78 | 0,12–0,13 | 0,60–0,63 |
| B — Mid-Market (basso) | Medio | 297,50 · 267,32 | 292–324 | 121–134 | 1.458–1.622 | 603–671 | 3,51–3,91 | 17,56–19,55 | 0,25–0,28 | 1,26–1,41 |
| B — Mid-Market (basso) | Grande | 510,00 · 534,64 | 556–583 | 230–241 | 2.781–2.916 | 1.151–1.206 | 6,70–7,03 | 33,51–35,13 | 0,48–0,51 | 2,41–2,53 |
| B — Mid-Market (alto) | Piccolo | 138,00 · 144,67 | 151–158 | 62–65 | 753–789 | 311–326 | 1,81–1,90 | 9,07–9,51 | 0,13–0,14 | 0,65–0,68 |
| B — Mid-Market (alto) | Medio | 322,00 · 289,33 | 316–351 | 131–145 | 1.578–1.756 | 653–727 | 3,80–4,23 | 19,01–21,16 | 0,27–0,30 | 1,37–1,52 |
| B — Mid-Market (alto) | Grande | 552,00 · 578,67 | 602–631 | 249–261 | 3.010–3.156 | 1.246–1.306 | 7,25–7,60 | 36,27–38,02 | 0,52–0,55 | 2,61–2,74 |
| C — AI OS Premium (basso) | Piccolo | 195,00 · 204,42 | 213–223 | 88–92 | 1.063–1.115 | 440–461 | 2,56–2,69 | 12,81–13,43 | 0,18–0,19 | 0,92–0,97 |
| C — AI OS Premium (basso) | Medio | 455,00 · 408,84 | 446–496 | 185–205 | 2.230–2.481 | 923–1.027 | 5,37–5,98 | 26,86–29,89 | 0,39–0,43 | 1,93–2,15 |
| C — AI OS Premium (basso) | Grande | 780,00 · 817,68 | 851–892 | 352–369 | 4.254–4.459 | 1.760–1.845 | 10,25–10,74 | 51,25–53,72 | 0,74–0,77 | 3,69–3,87 |
| C — AI OS Premium (alto) | Piccolo | 217,50 · 228,01 | 237–249 | 98–103 | 1.186–1.243 | 491–514 | 2,86–3,00 | 14,29–14,98 | 0,21–0,22 | 1,03–1,08 |
| C — AI OS Premium (alto) | Medio | 507,50 · 456,01 | 497–554 | 206–229 | 2.487–2.768 | 1.029–1.145 | 5,99–6,67 | 29,96–33,34 | 0,43–0,48 | 2,16–2,40 |
| C — AI OS Premium (alto) | Grande | 870,00 · 912,03 | 949–995 | 393–412 | 4.745–4.974 | 1.963–2.058 | 11,43–11,98 | 57,16–59,92 | 0,82–0,86 | 4,12–4,31 |
| D — High-Ticket (basso) | Piccolo | 276,50 · 289,86 | 302–316 | 125–131 | 1.508–1.581 | 624–654 | 3,63–3,81 | 18,17–19,04 | 0,26–0,27 | 1,31–1,37 |
| D — High-Ticket (basso) | Medio | 645,16 · 579,71 | 632–704 | 262–291 | 3.161–3.518 | 1.308–1.456 | 7,62–8,48 | 38,09–42,39 | 0,55–0,61 | 2,74–3,05 |
| D — High-Ticket (basso) | Grande | 1.105,99 · 1.159,42 | 1.206–1.265 | 499–523 | 6.032–6.323 | 2.496–2.616 | 14,53–15,24 | 72,67–76,18 | 1,05–1,10 | 5,23–5,48 |
| D — High-Ticket (alto) | Piccolo | 311,06 · 326,09 | 339–356 | 140–147 | 1.696–1.778 | 702–736 | 4,09–4,28 | 20,44–21,42 | 0,29–0,31 | 1,47–1,54 |
| D — High-Ticket (alto) | Medio | 725,81 · 652,17 | 711–792 | 294–328 | 3.557–3.958 | 1.472–1.638 | 8,57–9,54 | 42,85–47,69 | 0,62–0,69 | 3,08–3,43 |
| D — High-Ticket (alto) | Grande | 1.244,24 · 1.304,35 | 1.357–1.423 | 562–589 | 6.785–7.113 | 2.808–2.943 | 16,35–17,14 | 81,75–85,70 | 1,18–1,23 | 5,89–6,17 |

### 3.4 Posizionamento oggettivo rispetto ai TCO dei competitor, leve e frizioni

Riferimento: profilo **Medio** (3,5 poltrone), TCO del §2.1. Prezzi Toof «poltrona · tier». Le leve e le frizioni sono **fatti verificabili** (prezzo, funzioni presenti o assenti, numeri di `07`), non stime di probabilità. L'effetto di ciascuna sulla vendita è `[da validare sul campo]`.

| Scenario | Toof Medio (€/mese) | Rivali con TCO Medio **inferiore** | Rivali con TCO Medio **comparabile** (±25%) | Rivali con TCO Medio **superiore** | Leve oggettive | Frizioni oggettive |
|---|---:|---|---|---|---|---|
| **A — Penetrazione** | 161,28 · 144,92 | Prezzi d'ingresso incumbent 29–71,50 € (TCO `[nv]`); Hydradent Studio 69 €; GestionaleDentale 49,99–74,99 € | Clodia Pro Plus 199 € (oltre +25%: Clodia Pro 99 € per 2–3 poltrone) | Askara Premium 198–297 € (solo Scribe); Denti.AI 300–450 €; Deskvibe 408–575 €; Open Dental 462 €; Aivory 525 €; Archy 810 € | Piccolo a 69–72 €: sotto Clodia Pro (99 €) e Aivory (225 €); canone = 0,56% del ricavo medio; ROI 1x Piccolo ≈ 1 detartrasi/mese | N\* Team **266** studi; payback CAC 1.000 € = **12,2–13,6 mesi**; spazio residuo a 200 studi **negativo** (−4.517 €/mese); ARPA uguale a quello di Clodia Pro e Askara Premium (99 €) |
| **B — Mid-Market Value** | 297,50–322,00 · 267,32–289,33 | Incumbent (ingresso), Hydradent, GestionaleDentale, Clodia (max 199 €) | Askara Premium per 3 dentisti (297 €); Denti.AI 300 € | Deskvibe 408–575 €; Open Dental 462 €; Aivory 525 €; Archy 810 € | Sotto Deskvibe Studio (408 €) per tutti i profili Piccolo e Medio; N\* Team **110–121**; payback CAC 1.000 € ≤ **6,3 mesi** | Medio sopra il tier più alto di Clodia (199 €); senza SDI, Sistema TS e FEA nel codice attuale (Step 4 §4) il confronto avviene con rivali che li dichiarano inclusi |
| **C — AI OS Premium** | 455,00–507,50 · 408,84–456,01 | Incumbent, Hydradent, GestionaleDentale, Clodia, Askara (≤ 3 dentisti), Denti.AI Clinical | Deskvibe Studio 408 € (anno 1: 508 €) e Studio Pro 575 €; Open Dental 462 €; Aivory 525 €; Denti.AI Clinical+ 450 € | Archy 810 €; Oryx AI 1.260 € | Piccolo 195–228 € ≈ Aivory Piccolo (225 €); N\* Team **66–75**; payback CAC 1.000 € ≤ **3,9 mesi** | Prezzo vicino a Deskvibe, che dichiara inclusi segreteria vocale (500 chiamate/mese), WhatsApp, SDI, TS e firma OTP: funzioni **assenti** nel codice Toof (Step 4 §4); canone = 1,6–1,8% del ricavo medio |
| **D — High-Ticket / All-in** | 645,16–725,81 · 579,71–652,17 | Incumbent, Hydradent, GestionaleDentale, Clodia, Askara (≤ 3 dentisti), Denti.AI Clinical, Deskvibe Studio 408 € | Deskvibe Studio Pro 575 € (anno 1: 675 €); Aivory 525 €; Open Dental 462 €; Denti.AI Clinical+ 450 €; Archy 810 € | Oryx AI 1.260 € | N\* Team **45–51**; GM a 200 studi **90,3–91,4%**; payback CAC 1.000 € ≤ **2,7 mesi** | Grande a 1.106–1.304 €: sopra Deskvibe Studio Pro (575 €, poltrone illimitate), Aivory Grande (900 €) e Archy (810 €); canone = 2,3–2,5% del ricavo medio; ROI 1x Grande ≈ 1 impianto/mese |

**Pricing a poltrona vs a tier — fatti di confronto (a parità di ARPA Mix).**
- **A poltrona:** il Medio paga **2,33×** il Piccolo e il Grande **4×**. Il prezzo cresce in modo lineare con le poltrone, come Aivory (150 €/poltrona) e i piani Dentally.
- **A tier 1 : 2 : 4:** il Medio paga 2× il Piccolo, il Grande 4×. Rispetto al pricing a poltrona, il Piccolo paga **+4,8%** e il Medio **−10,1%**; per il Grande lo scarto dipende solo dal rapporto scelto (+4,8%).
- **Rivali IT con prezzo pubblico:** nessuno fa pagare per poltrona. Clodia, Deskvibe e Hydradent usano tier per studio, con limiti di poltrone, utenti o crediti AI (§2.2).
- **Costi Toof per profilo** (`07`): la quota AI del Grande (69,63 €) è 8,2× quella del Piccolo (8,53 €). Con un tier piatto non legato all'uso, il GM del Grande dipende dal rapporto tra i tier.

---

## 4. Protocollo breve per misurare la disponibilità a pagare (Van Westendorp)

**Obiettivo.** Sostituire le fasce `[da validare sul campo]` con dati empirici raccolti nelle demo con i primi **15–20 dentisti**. Con un campione così piccolo i risultati sono **indicativi**, non statisticamente rappresentativi: si riportano mediana e intervallo, non percentuali di mercato.

**Quando.** Alla fine della demo, prima di mostrare qualsiasi listino (per evitare l'ancoraggio). Unità di prezzo fissa per tutti: **€/mese per l'intero studio, IVA esclusa**.

**Dati di contesto da annotare** (senza domande di prezzo): numero di poltrone, odontoiatri e utenti; gestionale attuale e canone pagato oggi (se noto); funzioni viste nella demo.

**Le 4 domande del Price Sensitivity Meter**, adattate:
1. **Troppo economico:** «A quale prezzo mensile, per tutto lo studio, un software come quello che ha visto le sembrerebbe così economico da dubitare della sua qualità o affidabilità clinica e fiscale?»
2. **Economico / un affare:** «A quale prezzo mensile lo considererebbe un buon affare, un acquisto conveniente?»
3. **Caro ma accettabile:** «A quale prezzo mensile comincerebbe a sembrarle caro, pur continuando a valutarlo?»
4. **Troppo caro:** «A quale prezzo mensile sarebbe così caro da non prenderlo in considerazione, qualunque cosa faccia?»

**Domanda facoltativa di calibrazione (Newton–Miller–Smith):** «Al prezzo che ha indicato come “buon affare”, quanto è probabile che lo adotti nei prossimi 6 mesi? (1–5)». Si riporta la distribuzione grezza delle risposte, **senza convertirla** in tassi di conversione.

**Analisi.**
- Curve cumulate delle quattro risposte; si leggono i punti di incrocio: PMC (troppo economico × caro), PME (economico × troppo caro), OPP (troppo economico × troppo caro), IPP (economico × caro).
- Segmentazione minima per profilo Piccolo / Medio / Grande; con meno di 5 risposte per profilo si riportano solo i valori individuali.
- Confronto dei punti con le fasce A–D del §3 e con il canone attuale dichiarato dal dentista.
- Coerenza: si scartano le risposte non monotone (Q1 < Q2 < Q3 < Q4 non rispettato).

---

*Fine Step 5. Calcoli: `research/07-costi-decisione/model_07.py` (funzioni invariate), richiamate con i prezzi del §3.1. Fonti in [`fonti.md`](./fonti.md), sezione «Step 5».*
