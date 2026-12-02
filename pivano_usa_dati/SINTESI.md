# SINTESI — cartella `pivano_usa_dati/` (Step 1–4)

> Cruscotto fattuale. Fonti consultate il **2026-12-02**. Nessun giudizio, consiglio o verdetto.
> Dettagli e codici fonte: [`01-pivano-agora.md`](./01-pivano-agora.md), [`02-monetizzazione-dati.md`](./02-monetizzazione-dati.md), [`03-mercato-usa.md`](./03-mercato-usa.md), [`04-confronto-prodotto-it-eu-usa.md`](./04-confronto-prodotto-it-eu-usa.md), [`fonti.md`](./fonti.md).
> Le cifre dei fornitori sono autodichiarate. `[nv]` = `[non verificato da fonti pubbliche]`.

## 1. Profilo verificato: Pivano, Infinite Five, Agora Labs

| Soggetto | Fatti verificati | Non verificato |
|---|---|---|
| **Avv. Giorgio Pivano** (Torino) | Avvocato a Torino, Via Bagetti 14 (stesso indirizzo e telefono dello studio dell'Avv. **Mario** Pivano). Anteprima LinkedIn: "Avvocato d'affari… diritto societario, commerciale"; esperienza Retailor Media; post sull'assistenza alla famiglia Mussetto/Infinite Five nell'operazione Agora Labs | Ruoli "Owner dal 2011", I3P (2021), Infinite Five (2023), Presidente Retailor Media (2026); privacy/DPO, MDR, healthcare, ranking `[nv]` |
| **Infinite Five** | Holding torinese della famiglia Mussetto (2023): 52% di The Newco (apr. 2025). The Newco controlla Retailor Media (retail media, "Retailor ID"). Co-investitore di Agora Labs | Quota indiretta in Retailor Media `[nv]` |
| **Agora Labs** | Agora Labs S.r.l. (fondata 2022, Collevecchio/Roma). Round di **4,3 M€** (27/10/2026, lead P101, con la famiglia Mussetto). Nodo on-premise con GPU NVIDIA, federated AI, anonimizzazione dichiarata. Dati clinici **ospedalieri** per RWE; 50 strutture (stampa) / 26 installazioni (sito); San Raffaele, Harvard Medical School | Clienti pharma paganti, ricavi assoluti, tecnica di anonimizzazione, ISO 27001 certificata, EHDS/AI Act `[nv]` |
| **Fact-check USA** | Dropbox: fondatori statunitensi, ex Evenflow Inc., IPO 2018, mai acquisita, nessun legame con Torino. Caso Politecnico di Torino → USA: Loris Degioanni (CACE → Riverbed 2010; Sysdig 2013) | Altri casi torinesi con exit USA `[nv]` |

## 2. Monetizzazione dei dati: UE vs USA

| Tema | UE / Italia | USA |
|---|---|---|
| Qualificazione | Dati clinici, estetici (foto lifting, Garante 2024), prescrizioni anche OTC (CGUE C-21/23) = dati sanitari art. 9 | PHI se identificabile e detenuta da covered entity o business associate |
| Anonimizzazione | È un trattamento con base art. 6 + 9(2) (EDPB 02/2026, par. 38). Tre criteri: nessun isolamento, collegamento o inferenza. Nessuna soglia numerica di k | Safe Harbor (18 identificatori, ZIP > 20.000 abitanti) o Expert Determination. I dati de-identificati sono fuori dal Privacy Rule |
| Vendita | EHDS (Reg. 2025/327): uso secondario via HDAB dal 26/3/2029; vietati marketing e decisioni su premi assicurativi (art. 54); microimprese esentate (art. 50) | Vendita di PHI vietata senza autorizzazione (§164.502(a)(5)(ii)). Il BA de-identifica solo se il BAA lo autorizza. Leggi statali: WA MHMDA, CA §1798.148 |
| Precedente | **Cegedim Santé**: CNIL, 800.000 € (2024). Panel di circa 2.000 medici; dati ritenuti pseudonimi, non anonimi | **Sikka**: prodotti dati da circa 17.000 studi (11.000 "opt-in consent-based"). Practice Fusion: 145 M$ al DOJ (2020, kickback CDS). Flatiron → Roche 1,9 mld $ |
| Scala dei panel | Cegedim circa 2.000 medici; Health Search 800–1.000 MMG; Agora 50 strutture | HS One oltre 2.500 studi (benchmark); Sikka 11.000–17.000 studi |
| Prezzi e ricavi di mercato | `[nv]` | `[nv]` |

## 3. Mercato Dental USA

**Competitor (dati dichiarati).**
- **PMS:** Dentrix "35,000+" studi (HS One: 48.000 studi USA); Eaglesoft circa 30.000 utenti (G2); Open Dental 149–199 $/mese/sede, API 0–35 $/sede; Curve 6.000+ sedi; Denticon orientato alle DSO; CareStack 3.000+ studi (66–74 M$ raccolti); Archy 35.000+ utenti (Serie B 20 M$, Serie C 50 M$); tab32 su Google Cloud. **Quote di mercato percentuali `[nv]`.**
- **AI con clearance FDA (RX):** Overjet (circa 133 M$ a marzo 2024; ADA tra gli investitori); Pearl (primo 510(k) nel 2022; 58 M$ di Serie B; "29,000 practices"); Videa (40 M$ di Serie B nel 2025; "90,000+ clinicians"); Denti.AI Auto-Chart.
- **Voice, Scribe, front-office e analytics:** Denti.AI (333–499 $/mese), Bola (prezzi su richiesta; Dentrix, Eaglesoft, Open Dental, Curve), Arini (seed circa 0,5 M$), Dental Intelligence (10.000+ studi), Sikka (47.000+ studi connessi, API 35–175 $ + 350 $/mese). DeepCura, Freed e Heidi: nessuna integrazione PMS dentale o menzione del dentale trovata.

**Barriere documentate.**

| Area | Fatto |
|---|---|
| HIPAA | BAA a cascata con i sub-fornitori; breach entro 60 giorni; documentazione 6 anni; audit controls. Revisione della Security Rule rinviata a luglio 2027 (agenda) |
| BAA fornitori | Firmano un BAA: AWS (Bedrock e Transcribe eleggibili), Google Cloud, Microsoft, OpenAI API (self-serve), Anthropic (retention 30 giorni sui Covered Models) |
| SOC 2 | Non previsto dal testo HIPAA. Audit 10–50 k$; primo report complessivo 10–80+ k$; osservazione 3–12 mesi (Vanta). Grado di richiesta da DSO `[nv]` |
| FDA | Software amministrativo (billing, agenda, eleggibilità) escluso dalla definizione di device (§520(o)(1)(A)). CDS escluso solo se non analizza immagini o segnali (§520(o)(1)(E)). Analisi RX = Classe II, 21 CFR 892.2070, codice MYN |
| Struttura | Circa 200.000 dentisti; DSO 16% (2024), oltre 25% tra i dentisti a inizio carriera; spesa dentale 189 mld $ (2024); ripartizione per pagatore `[nv]` |
| Assicurazioni / EDI | CDT (ADA) obbligatorio per HIPAA; X12 837D, 835, 270/271; clearinghouse (DentalXChange: circa 1.400 pagatori). Change Healthcare 2024: circa 190 milioni di persone coinvolte |
| Costi di ingresso | Delaware C-Corp 427–819 $ + 175–400 $ e 50 $/anno; Tech E&O circa 1,5 k$/anno e cyber circa 1,6 k$/anno di media (broker). Licenza CDT, partnership Dentrix/Eaglesoft, consulenza HIPAA e 510(k) `[nv]` |

**Scostamenti rispetto a `01–07`.**

| Asse | USA-1 — AI layer sopra PMS | USA-2 — PMS sostitutivo |
|---|---|---|
| Legale | BAA; HIPAA (breach, 6 anni); FDA §520(o); leggi statali | + transazioni HIPAA (837D/835/270-271); CDT; contratti con clearinghouse |
| Infra | Stack USA con BAA; LLM/STT coperti da BAA; API PMS (Open Dental, Sikka, Dentrix) | + moduli EDI e clearinghouse; migrazione dati da PMS legacy |
| Prodotto | Voice perio/charting, note, write-back, receptionist, verifica assicurativa | + billing assicurativo, ERA, claim status, codifica CDT |
| GTM | Base dei PMS ospitanti (35–48 k studi); concorrenti AI già presenti; costi API per sede | Concorrenza con incumbent e PMS cloud finanziati; segmento DSO |

## 4. Domande aperte (non risolte da fonti pubbliche)

1. Ruoli effettivi di Giorgio Pivano in I3P, Infinite Five e Retailor Media (visura camerale, albo).
2. Clienti paganti, ricavi e tecnica di anonimizzazione di Agora Labs; esito del ricorso Cegedim al Conseil d'État (n. 498628).
3. Contenuto dell'emendamento HIPAA del 19/11/2026 (91 FR 74962–74963) e versione finale delle EDPB Guidelines 02/2026.
4. Quote percentuali di mercato dei PMS dentali USA; base installata di Eaglesoft e Open Dental.
5. Ripartizione 2024 della spesa dentale USA per pagatore; percentuale di americani con copertura dentale; confronto con la spesa dentale italiana per pagatore.
6. Quanto studi e DSO richiedono di fatto il SOC 2 Type II ai fornitori; condizioni dei programmi partner Dentrix ed Eaglesoft.
7. Costi e condizioni della licenza CDT per i software; prezzi delle clearinghouse.
8. Trattamento degli AI Scribe dentali nella guidance FDA CDS di gennaio 2026 (testo FDA non letto); costi e tempi di un 510(k).
9. Prezzi e ricavi di mercato dei dati dentali (UE e USA); numero minimo di studi per un dataset commercialmente rilevante.
10. Numero ufficiale di studi dentali USA (Census CBP, NAICS 621210).

## 5. Confronto codice Toof e competitività (Italia · Europa · USA)

Base: snapshot del codice al 2026-11-29 (repo del codice non accessibile in questa sessione) e siti dei competitor al 2026-12-02. Dettagli in [`04-confronto-prodotto-it-eu-usa.md`](./04-confronto-prodotto-it-eu-usa.md).

| | Italia | Europa (FR, DE, UK, ES, NL, BE) | USA |
|---|---|---|---|
| Cosa ha Toof oggi rispetto ai rivali | Agente con 28 tool e scritture confermate/annullabili (perimetro non documentato dai rivali); Scribe con bozza a sezioni e approvazione; Gmail integrata; moduli preventivi, rate e fondi; tutto in italiano | Motore agentico, Scribe e moduli core portabili; odontogramma FDI | Architettura agentica e HITL riutilizzabili; provider LLM selezionabile (OpenAI o Anthropic, entrambi con BAA) |
| Cosa manca | SDI, Sistema TS, FEA (dichiarati da quasi tutti i PMS rivali); voice charting, segreteria vocale, messaggi automatici; multi-tenant; nessun cliente | Localizzazione (prompt, STT, formati fissi su IT); integrazione SESAM-Vitale/CCAM (FR), TI e certificazione PVS (DE), NHS (UK); nessun connettore verso PMS locali | Scribe live/ambient, voice perio, write-back su Dentrix/Eaglesoft/Open Dental, CDT, X12, clearinghouse, telefono AI; HIPAA/BAA, stack USA |
| Densità e capitale dei rivali | ≥10 sfidanti (2 in beta o pre-lancio, 2 solo vocali) + CGM e Henry Schein One. Capitale documentato: AlfaDocs 5,7 M€. Prezzi pubblici 20–408 €/mese; fascia ~100 € già occupata (Clodia 99 €, Askara 99 €) | Incumbent nazionali (Dampsoft 12.500 clienti; Gesden ~14.000 cliniche secondo un concorrente) e HS One in UK, ES, IT. Startup AI monopaese: Allisone 10 M€, Linda 2,6 M€, Aivory (EDG), Vocca 25 M$. Nessuna dichiara l'Italia come mercato | Archy ~95 M$ (899 $/mese con Scribe incluso), CareStack 145 M$, NexHealth 176 M$, Lassie 47 M$ (700+ studi), HeyDonto 20 M$, Vocca 25 M$, più seed YC (Newton, Patientdesk, Avora, Toothy, Denta) |

**Fatti di sintesi.** Il codice di Toof oggi non contiene né i connettori fiscali italiani né quelli assicurativi USA: in nessuno dei tre mercati ha già i requisiti di accesso che i rivali dichiarano. L'elemento senza equivalente documentato nei siti letti è l'agente interno con scritture confermate; Scribe e dettatura sono dichiarati anche da 4–5 rivali italiani e inclusi nei PMS USA. Le lamentele trovate sui PMS cloud USA (curva di apprendimento, billing confuso, dipendenza dalla connessione) vengono da estratti di recensioni con campioni piccoli o datati.

