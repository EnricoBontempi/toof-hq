# ASSUNZIONI — parametri comuni a tutti i filoni

**Stato:** v1, da validare dal fondatore prima dell'Ondata 1 · **Data:** 2026-11-30 · **Owner:** 00-coordinamento

> **Regola ferrea.** Questo file contiene **solo parametri tecnici e di carico oggettivi**. Non contiene dati sul capitale o sul budget del fondatore né vincoli di cassa: i filoni 01–06 devono restare imparziali. Il capitale disponibile entra solo nel filone 07, al gate G3, fornito direttamente dal fondatore (vedi `DECISIONI.md`, D-004).
>
> Tutti i filoni usano **questi** valori. Se un filone trova un dato migliore, lo propone in `SINTESI.md` → il coordinamento aggiorna questo file e incrementa la versione. Nessun filone usa numeri propri senza passare da qui.

Legenda affidabilità: **[F]** dato da fonte citata · **[S]** stima con formula esplicita · **[V]** da validare con telemetria `toof_turni` / design partner.

---

## 0. Tabella riassuntiva

| Parametro | Piccolo (1–2 poltrone) | **Medio (3–4) — BASE** | Grande (5+) | Grande — STRESS |
|---|---|---|---|---|
| Poltrone (valore di calcolo) | 1,5 | 3,5 | 6 | 8 |
| Utenti Toof attivi | 2 | 5 | 12 | 16 |
| Saturazione agenda | 50% | 60% | 70% | 80% |
| **Visite (appuntamenti) / giorno** | **8** | **22** | **45** | **68** |
| Visite / mese (20 gg) | 160 | 440 | 900 | 1.360 |
| Quota visite registrate con Scribe | 60% | 70% | 80% | 100% |
| **Audio Scribe / visita registrata** | **12 min** | **15 min** | **18 min** | **30 min** |
| Audio Scribe / mese | 1.152 min (19 h) | 4.620 min (77 h) | 12.960 min (216 h) | 40.800 min (680 h) |
| **Turni agente Toof / giorno** | **28** | **73** | **164** | **230** |
| Token LLM / mese (input · output) | 20,2 M · 0,82 M | 52,9 M · 2,21 M | 119,1 M · 5,02 M | 169,2 M · 7,56 M |
| **Fatture / mese** (≈ invii Sistema TS) | **80** | **220** | **450** | **680** |
| **WhatsApp/SMS in uscita / mese** (utility + recall) | **216** | **594** | **1.215** | **1.836** |
| Messaggi in entrata (service) / mese | 128 | 352 | 720 | 1.088 |
| **Allegati e documenti / anno** | **1,1 GB** | **3,1 GB** | **6,4 GB** | **23 GB** (con RX caricate a mano) |

| Scenario di scala (tutti i filoni) | 10 studi | 50 studi | 200 studi | 1.000 studi |
|---|---|---|---|---|
| Audio / mese — base Medio · stress Grande | 770 h · 2.160 h | 3.850 h · 10.800 h | 15.400 h · 43.200 h | 77.000 h · 216.000 h |
| Turni agente / mese — Medio · Grande | 14.600 · 32.800 | 73.000 · 164.000 | 292.000 · 656.000 | 1,46 M · 3,28 M |
| Token input / mese — Medio · Grande | 0,53 B · 1,19 B | 2,6 B · 6,0 B | 10,6 B · 23,8 B | 52,9 B · 119 B |
| Fatture / mese — Medio · Grande | 2.200 · 4.500 | 11.000 · 22.500 | 44.000 · 90.000 | 220.000 · 450.000 |
| Messaggi in uscita / mese — Medio · Grande | 5.940 · 12.150 | 29.700 · 60.750 | 118.800 · 243.000 | 594.000 · 1,2 M |
| Storage documenti nuovi / anno — Medio · Grande | 31 GB · 64 GB | 155 GB · 320 GB | 620 GB · 1,3 TB | 3,1 TB · 6,4 TB |
| Picco orario upload Scribe (Medio) | 31 / h | 154 / h | 616 / h | 3.080 / h (~0,9 / s) |
| Picco orario turni agente (Medio) | 110 / h | 548 / h | 2.190 / h | 10.950 / h (~3 / s) |

| Baseline AI | Valore |
|---|---|
| LLM target produzione | **`gpt-6.1-terra`** — $1,00 input · $0,05 input in cache · $5,00 output per 1M token (Standard, ≤272K token); Batch/Flex −50%; >272K: input ×2, output ×1,5 |
| Endpoint UE | `eu.api.openai.com` (Europa = SEE + Svizzera): **storage e processing in regione**; Terra ammesso in Standard, Flex, Batch e Fast; **+10%** sui modelli usciti dal 5/3/2026 → $1,10 · $0,055 · $5,50 |
| STT riferimento | **`gpt-transcribe`** — ~$0,0045/min (stima OpenAI), ammesso su endpoint UE; riserva `gpt-4o-mini-transcribe` ~$0,003/min, `gpt-4o-transcribe` ~$0,006/min |
| LLM attuale (confronto) | `gpt-4.1-mini` — $0,40 · $0,10 · $1,60 per 1M token |
| Cambio | 1 € = 1,11 USD (BCE, 11–12/11/2026) |

| Mercato e connettori | Valore |
|---|---|
| Gestionali da importare (v1) | XDENT (CGM) · OrisDent (Henry Schein One) · Windent (Zucchetti) · AlfaDocs · UNO (Dental Trey) — riserva: GipoNext, ConfiDent, MIND (ANDI) |
| Provider email | Gmail/Google Workspace · Microsoft 365/Outlook · IMAP/SMTP (Aruba, Register, provider locali) · **PEC (obbligatoria per ogni odontoiatra iscritto all'albo)** |
| Prezzo per studio (solo benchmark per 07) | 1.000 € · 1.200 € · 1.500 € / anno |

---

## 1. Base statistica del mercato (contesto dei profili)

| Dato | Valore | Anno | Fonte |
|---|---|---|---|
| Studi odontoiatrici attivi in Italia | **46.953** | analisi 2024 | ANDI Centro Studi, via Infodent (21/5/2024) [F] |
| Struttura dei titolari | 53% titolari puri · 21% titolari in collaborazione · 25,4% solo collaboratori | 2024 | ANDI [F] |
| Forma dello studio (per dentista) | 51% monoprofessionale · 8,2% associato · 5,9% Srl · 1,6% StP · 34% altro | 2024 | ANDI [F] |
| Iscritti all'albo odontoiatri | ~64.700–65.000 | gen. 2024 | FNOMCeO (memoria alla Camera, nov. 2024; Quotidiano Sanità) [F] |
| Distribuzione per riuniti | 1 riunito 23% · 2 riuniti 51% · 3+ riuniti 26%; media **2,2 riuniti/studio** | ~2015–16 | Key-Stone OmniVision, via Doctor OS (12/10/2016) [F, datato] |
| Studi con saturazione soddisfacente | "poco più del 30%" | ~2019 | Key-Stone, via Odontoiatria33 (27/9/2019) [F] |
| Spesa delle famiglie dal dentista | ~10 mld €/anno; la maggior parte dei pazienti spende < 300 €/anno | 2025 | Key-Stone, Italian Dental Journal n. 8/2025 [F] |
| Italiani con un controllo nell'ultimo anno | 60% | 2025 | Key-Stone OmniSalus per DentalPro [F, committente di parte] |
| Ricorso al dentista nell'anno (ISTAT) | 37,9% della popolazione | 2013 | ISTAT, "Il ricorso alle cure odontoiatriche" [F, ultimo dato ISTAT dedicato] |

**Limite dichiarato.** Non esiste una fonte pubblica recente su visite/giorno per poltrona o durata media degli appuntamenti in Italia. Per questo i volumi dei profili sono **stime con formula** (§2), tarate per essere **conservative sul carico** (cioè più alte della media nazionale), e vanno sostituite con i dati del design partner e con la telemetria `toof_turni` appena disponibili [V].

**Controllo top-down.** 10 mld €/anno ÷ 46.953 studi ≈ **213.000 €/studio/anno**. Con un incasso medio ipotetico di 130 € per appuntamento e 220 giorni lavorativi: ≈ 7,5 appuntamenti/giorno per lo studio medio nazionale (2,2 riuniti → ~3,4 per riunito). I profili sotto usano 5,3–7,5 appuntamenti per poltrona: sovrastimano volutamente il carico rispetto alla media, coerente con un target di studi ben saturi (il ~30% più performante) e con lo scopo di stress-test.

## 2. Profili di studio — formule

Costanti comuni [S]:
- **Giorni operativi:** 20 al mese, 220 all'anno (chiusura estiva e festività).
- **Ore di apertura poltrona:** 8 al giorno.
- **Durata media appuntamento (slot):** 45 min (mix di igiene 30–45', conservativa/endo 45–60', chirurgia/implantologia 60–90', controlli 15–20').

**Visite/giorno** = `poltrone × (8 h × 60 / 45 min) × saturazione`

| Profilo | Calcolo | Visite/giorno |
|---|---|---|
| Piccolo | 1,5 × 10,67 × 0,50 | 8 |
| Medio | 3,5 × 10,67 × 0,60 | 22 |
| Grande | 6 × 10,67 × 0,70 | 45 |
| Grande stress | 8 × 10,67 × 0,80 | 68 |

Profili qualitativi:
- **Piccolo / monoprofessionale** — 1 odontoiatra titolare, 1 ASO con funzione di segreteria; spesso collaboratori a giornata. È la maggioranza numerica del mercato (74% degli studi ha 1–2 riuniti).
- **Medio (BASE)** — 2–3 odontoiatri o igienisti, 1–2 segreteria; il profilo su cui si calcola il "costo per studio" di riferimento.
- **Grande / associato o clinica** — 4–8 professionisti, segreteria dedicata, direttore sanitario; worst case per carico, concorrenza e storage.

## 3. AI Scribe (audio)

**Audio/mese** = `visite/giorno × quota registrata × minuti per visita × 20`

- La registrazione attuale è **post-visita, upload a fine registrazione** (`RecordBar.tsx` → `POST /recordings`), non streaming. Il costo STT è a minuto di audio, silenzi inclusi.
- Minuti per visita registrata: 12 / 15 / 18 min (stress 30). Sono minuti di audio effettivamente registrati, inferiori alla durata dello slot (preparazione, sterilizzazione, anestesia non registrate) [S, V].
- Dimensione file: ~0,24 MB/min con Opus 32 kbps (MediaRecorder WebM) → Medio ≈ 1,1 GB/mese **in transito**; l'audio è cancellato dopo la trascrizione (default `KEEP_AUDIO=false`), quindi non entra nello storage permanente.
- Bozze di visita: 1 chiamata LLM per visita registrata, ~6.000 token in input (trascrizione 15' ≈ 3.000 token + modello e istruzioni ~3.000) e ~1.500 in output [S, V].
- Endpoint `/stt` per la dettatura in chat: trascurabile rispetto allo Scribe (<5%), non conteggiato.

## 4. Agente Toof (turni)

**Turni/giorno** = `utenti × 8 + visite/giorno × 1,5` [S, V]

- 8 turni/utente/giorno di base: ricerca pazienti, posta, agenda, promemoria.
- 1,5 turni per visita: apertura scheda (`scheda_paziente`, `visite`), proposte di sezione (`proponi_sezione`), appuntamento successivo (`crea_appuntamento`/`sposta_appuntamento`), mail o messaggio (`prepara_mail`).
- Strumenti disponibili: **28** (14 lettura + 14 scrittura, `00-codebase-snapshot.md` §3). Limite di 5 giri per turno.

Token per turno (stima da sostituire con `toof_turni`) [S, V]:
- Prefisso fisso per giro ≈ 11.000 token: system prompt + 28 schemi di tool (~8.000) + memoria, riassunto (≤1.200 caratteri) e finestra breve (~3.000). È **cacheabile**.
- Media 2,5 giri per turno e ~2 chiamate a tool, ~1.500 token per risultato di tool.
- **≈ 35.000 token input/turno (di cui ~75% in cache) e ≈ 1.200 token output/turno** (inclusi eventuali token di ragionamento).
- Riassunti della chat (`toof_riassunto.py`): inclusi forfettariamente nella stima.

Picco: il 15% dei turni giornalieri cade nell'ora di punta; il 20% degli upload Scribe nell'ora di punta (fine mattina e fine giornata).

## 5. Documenti fiscali

**Fatture/mese** = `visite/mese × 0,5` [S, V]
- Non ogni appuntamento genera una fattura: piani di cura pagati a rate o a fine terapia, controlli e sedute successive non fatturate singolarmente. Coefficiente 0,5 da validare con il design partner.
- Invii al Sistema TS ≈ numero di fatture a persone fisiche (≈ tutte, meno le opposizioni del paziente). Il filone 03 verifica periodicità e tracciati.
- Preventivi ≈ 0,1 × visite/mese (Medio ≈ 44/mese) [S].

## 6. Messaggistica (WhatsApp / SMS)

- **Utility (template in uscita)** = 1,2 × visite/mese: promemoria appuntamento + conferme e spostamenti.
- **Recall / richiami igiene (marketing o utility, da classificare in 05)** = 0,15 × visite/mese.
- **Service (risposte dei pazienti, in entrata e risposte nella finestra 24h)** = 0,8 × visite/mese.
- Fatti di prezzo verificati (Meta, pagina sviluppatori, consultata 2026-11-30): fatturazione **per messaggio**; dal **1/10/2026** anche i messaggi utility nella finestra di servizio e i messaggi service sono a pagamento, con **1.000 messaggi service gratuiti al mese per numero**; sconti a scaglioni solo su utility e autenticazione; variazioni solo a inizio trimestre (prossima finestra: 1/1/2027). L'Italia è un mercato a tariffa propria.
- **Tariffe Italia per categoria: non verificate su fonte Meta primaria** (rate card CSV/PDF non leggibile). Riferimento non ufficiale (partner Meta, 2026): marketing ~0,057 €, utility e autenticazione ~0,025 €. Il filone 05 deve verificarle sul rate card ufficiale [V].
- SMS come canale di riserva: volumi = utility non consegnati su WhatsApp, ipotesi 10% [S].

## 7. Storage (allegati e documenti)

**GB/anno** = `visite/anno × 0,6 MB + fatture/anno × 0,1 MB` [S]
- 0,6 MB per visita: consensi e preventivi PDF, foto intraorali compresse, documenti caricati in chat, allegati email archiviati.
- **Imaging:** nessun agente locale (D-002). Lo stress considera radiografie caricate a mano (JPEG/PDF, ~3 MB, 0,3 per visita) → 1,5 MB/visita.
- Database: righe testuali (trascrizioni, visite, chat) stimate < 0,5 GB/anno per studio Medio; trascurabile rispetto ai file [S].
- Conservazione: i volumi sono **cumulativi** (nessuna cancellazione della cartella clinica). Il filone 02/03 fissa i tempi di conservazione.

## 8. Scenari di scala

Fissi per tutti i filoni: **10, 50, 200, 1.000 studi** (D-003). Ogni calcolo si fa due volte:
- **base:** tutti gli studi = profilo Medio;
- **stress:** tutti gli studi = profilo Grande (e, per l'infrastruttura, picchi del profilo Grande stress).

Le tabelle in §0 sono semplici moltiplicazioni del profilo per N. I filoni 04 e 05 aggiungono i propri fattori (sconti, cache, scaglioni).

## 9. Baseline AI (verificata 2026-11-30)

Fonti: pagina prezzi OpenAI e guida "Data residency" (developers.openai.com).

| Modello | Uso | Prezzo Standard (USD) | Note |
|---|---|---|---|
| `gpt-6.1-terra` | **LLM target** (agente, bozze, riassunti) | $1,00 in · $0,05 in-cache · $5,00 out / 1M token | >272K input: $2,00 · $0,10 · $7,50. Batch e Flex −50%. Fast ×2. Richieste "background": −30% (finestra 2 h), −40% (8 h). |
| `gpt-5.6-terra` | Predecessore | $2,00 · $0,20 · $12,00 | Solo come confronto. |
| `gpt-4.1-mini` | Attuale in produzione | $0,40 · $0,10 · $1,60 | I prezzi in `config.py` sono già questi. |
| `gpt-transcribe` | **STT target**, italiano | ~$0,0045/min (stima OpenAI) | Ammesso in UE. |
| `gpt-4o-mini-transcribe` | STT economico | ~$0,003/min | Ammesso in UE. |
| `gpt-4o-transcribe` / `-diarize` | STT alternativo, con speaker | ~$0,006/min | Ammesso in UE. |
| `whisper-1` | Default del codice | $0,006/min | Ammesso in UE. |

**Residenza UE:**
- Endpoint `https://eu.api.openai.com/v1`, regione "Europe (EEA + Switzerland)", **storage e processing in regione**.
- La guida dice testualmente che GPT-6.1 Terra supporta la residenza UE con Standard, Flex e Batch, e che il Fast mode supporta la residenza UE per GPT-6.1 Terra.
- L'endpoint `/v1/audio/transcriptions` è ammesso in UE per `gpt-transcribe`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `whisper-1`.
- **Sovrapprezzo +10%** per i modelli usciti dal 5/3/2026 (si applica a `gpt-6.1-terra`, uscito il 26/10/2026; da confermare per `gpt-transcribe`). Prezzo di calcolo prudenziale: Terra UE **$1,10 · $0,055 · $5,50**; STT UE **$0,005/min**.
- Abilitazione: per progetto, alla creazione, irreversibile; "contattare sales per diventare idonei". ZDR e condizioni contrattuali → filone 02.
- **Nomenclatura:** il nome "GPT Terra" usato nel piano corrisponde all'ID `gpt-6.1-terra`. Un aggregatore elenca anche un "GPT Terra" del 11/9/2026 allo stesso prezzo; il filone 04 conferma l'ID esatto da usare.

## 10. Gestionali da importare (target importatori, filone 05)

Non esiste una fonte indipendente di quote di mercato in Italia. La selezione combina diffusione dichiarata e presenza nei confronti di settore.

| Gestionale | Produttore | Diffusione dichiarata | Tipo | Note per l'import |
|---|---|---|---|---|
| **XDENT** | CompuGroup Medical | n.d. (sito non raggiungibile il 30/11) | desktop/cloud | Tra i più citati nei confronti di settore |
| **OrisDent** (Q, Air) | Henry Schein One Italia | n.d. ("20 anni" di clienti) | desktop (Q) / cloud (Air) | Fatturazione elettronica a catalogo |
| **Windent** | Zucchetti | "oltre 5.000 studi" (fonte terza) | desktop | Integra suite contabili Zucchetti |
| **AlfaDocs** | AlfaDocs | "11.000+ studi medici e dentistici" | cloud | Import anagrafiche/storico dichiarato; modulo Sistema TS e SDI; portale sviluppatori |
| **UNO** | Dental Trey (gruppo Henry Schein) | "8mila professionisti" | n.d. | Servizio "migrazione dati" |
| Riserva: GipoNext/GipoDental, ConfiDent, MIND (ANDI) | Docplanner · Media Lab · ANDILAB | n.d. | cloud / misto | MIND è il gestionale dell'associazione ANDI |

`STATE.md` citava anche Swident: non confermato da nessuna fonte consultata → escluso dalla v1, da ri-verificare con il design partner.

## 11. Provider email

| Provider | Perché | Connettore |
|---|---|---|
| **PEC** (Aruba, Poste, Register, Legalmail…) | Obbligatoria per i professionisti iscritti agli albi (art. 16 c. 7 D.L. 185/2008); 16,2 M caselle attive a dic. 2024 (AgID) | IMAP/SMTP su PEC |
| **Gmail / Google Workspace** | Connettore già esistente nel codice | Gmail API (scope restricted → CASA) |
| **Microsoft 365 / Outlook.com** | Diffuso negli studi più strutturati | Microsoft Graph |
| **IMAP/SMTP generico** (Aruba, Register, Libero, provider locali) | Domini propri dello studio su hosting italiano | IMAP/SMTP |

La quota di ciascun provider tra gli studi non ha fonte pubblica: da validare con il design partner [V].

## 12. Prezzo di riferimento (solo per il filone 07)

Range di sensibilità: **1.000 € · 1.200 € · 1.500 € per studio all'anno** (IVA esclusa).
- Non va usato per scegliere tecnologie, fornitori o architettura nei filoni 01–06.
- Ricavi annui teorici: 10 studi 10–15 k€ · 50 studi 50–75 k€ · 200 studi 200–300 k€ · 1.000 studi 1,0–1,5 M€.

## 13. Parametri ancora aperti

| Parametro | Chi lo fissa | Quando |
|---|---|---|
| Tariffa giornaliera di sviluppo e consulenza (range di mercato) | 06/07 | Ondata 3 |
| Token reali per turno e giri medi | Telemetria `toof_turni` del design partner | Prima della chiusura di 04 |
| Visite/giorno, quota Scribe, fatture/mese del design partner | Fondatore | Prima di G1 |
| Tariffe WhatsApp Italia ufficiali | 05 | Ondata 2 |

## Fonti

Vedi `fonti.md` in questa cartella.
