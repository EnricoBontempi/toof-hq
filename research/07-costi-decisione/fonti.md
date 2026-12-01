# 07 — Fonti

**Data di consultazione delle fonti esterne:** 2026-12-01.

## Fonti interne (input numerici del modello)

| ID | Documento | Cosa se ne usa in 07 |
|---|---|---|
| [00] | `research/00-coordinamento/ASSUNZIONI.md` v1 (§0, §2, §12), `DECISIONI.md` (D-003, D-004, D-007, D-008), `SCADENZE.md` | Profili Piccolo/Medio/Grande (poltrone, visite, fatture), prezzo di riferimento 1.000/1.200/1.500 €/anno, cambio 1 € = 1,11 USD, 220 gg/anno |
| [01] | `research/01-vincoli-legali/SINTESI.md` e `REPORT.md` §6 (righe 215–218) | Parere MDR/AI Act 4–10 k€; ToS SaaS + responsabilità + informativa IA 3–7 k€; RC Prodotto/Tech E&O 1,5–5 k€/anno; scenario MDR Classe IIa 47–125 k€ + 23–55 k€/anno, 12–24 mesi |
| [02] | `research/02-gdpr-sicurezza/SINTESI.md` e `REPORT.md` §8.1–8.2 | Validazione privacy/lavoro 3–7 k€; kit privacy 3,5–8 k€; pentest iniziale 4–9 k€; ricorrenti DPO + pentest annuale + legale privacy per 10/50/200/1.000 studi |
| [03] | `research/03-fisco-obblighi-clinici/SINTESI.md` e `REPORT.md` §6.1–6.2 | Commercialista 2–5 k€; medico-legale 2–4,5 k€; setup intermediario 0–1,5 k€; manutenzione fiscale ricorrente 1–6 k€/anno |
| [04] | `research/04-ai-openweight-vs-api/SINTESI.md` e `REPORT.md` §1.2, §2.1–2.2 | Mix Reale IT 74/20/6; costo AI A1/A2/B1 per profilo; B2 totale a 1.000/5.000/10.000/20.000 studi; break-even B2<B1 = 660 studi; prezzo Voxtral Mini 3 UE $0,00385/min |
| [05a] | `research/05-architettura-connettori/05a-ARCHITETTURA-SINTESI.md` §3 e `05a-ARCHITETTURA-REPORT.md` §6.3D, riga 523 | Infra OVHcloud HDS Mix e Medio 10→20.000 studi; pilota senza HDS 393 €/mese; AWS Milano; CNPG; FTE SRE 0,15→2,50 a 6.500 €/mese/FTE |
| [05b] | `research/05-architettura-connettori/05b-CONNETTORI-SINTESI.md` §3 | Connettori core Lean (AdE €0, switch WS STS ≥250) Mix e Medio; pilota 52 €/mese; WhatsApp e FEA pass-through (0 € COGS); setup connettori €0 |
| [05c] | `research/05-architettura-connettori/05c-IMPORTATORI-SINTESI.md` §3.2 | Migrazione chiavi in mano: 228–342 €/studio (fase iniziale), 110–165 €/studio (fase matura) |
| [06] | `research/06-gap-stima/SINTESI.md` §5 e `REPORT.md` §4.4, §7.1–7.3 (righe 184–185, 227–235, 276–302) | Effort M1/M2 AI-assisted 145,5–197 e 57–79,5 gg-p; calendario team 4–5 + 2–2,5 mesi; founder solo 1,0–1,2 FTE; tariffe dipendente/freelance; somma lorda legale 17,5–43 k€; FTE M3 |
| [SNAP] | `00-codebase-snapshot.md`, `PLAN.md` v2 §0, §2, §5 (filone 07) | Perimetro e domande del filone |

## Fonti esterne primarie

| ID | Titolo | Ente / editore | URL | Consultazione | Dato usato |
|---|---|---|---|---|---|
| EXT-1 | «A confronto: software gestionali da studio», INFODENT n. 8-9/2025, pp. 11–13 (tabelle «Prezzo di listino*», «*I prezzi si intendono al netto di IVA»; PDF creato 07/08/2025) | Infodent (rivista di settore; dati forniti dai produttori, campo «Fornitore dati tecnici») | https://dev.infodent.it/sites/default/files/2025-09/confronti/ID_N8-9_2025_Confronti%20gestionale%20studio.pdf | 2026-12-01 | AlfaDocs «a partire da 69,00 €/mese»; OrisDent Air «a partire da 71,50 €/mese»; OrisDent Q «a partire da 35,50 €/mese»; UNO (Dental Trey) «a partire da 60,00 €/mese»; XDENT (CGM Italia) «a partire da 29,00 €/mese, soluzioni in Cloud e in locale»; Quaderno Elettronico WINDENT «750,00 €» (tipo di prezzo non specificato) |
| EXT-2 | «Software gestionali da studio — confronto», INFODENT 2024 (PDF creato 02/08/2024) | Infodent | https://infodent.it/sites/default/files/2024-09/confronti/INFO_gest_dastudio.pdf | 2026-12-01 | Serie storica: AlfaDocs «da 59,00»; OrisDent Air in Cloud «da 69,00 €/mese»; OrisDent Q «da 34,00 €/mese»; UNO «da 950,00 €»; XDENT «da 29,00 €/mese» |
| EXT-3 | Pagina «Prezzi» AlfaDocs (piani Light / Smart / Elite) | AlfaDocs | https://www.alfadocs.com/prezzi | 2026-12-01 | Nessun importo pubblicato («preventivo personalizzato» dopo demo); «Nessun costo di onboarding da remoto»; migrazione assistita; AI Scribe tra i moduli a parte |
| EXT-4 | Confronto «Software gestionali da studio» (scheda prodotti XDENT, OrisDent EVO) | Infodent | https://infodent.it/confronti/software-gestionali-da-studio-6 | 2026-12-01 | Nessun prezzo pubblicato (solo descrizioni) |
| EXT-5 | PDF confronto gestionali (archivio 2015, metadati PDF 26/10/2015) | Infodent | https://infodent.it/sites/default/files/2023-01/confronti/software_confronto_0.pdf | 2026-12-01 | **Non usato**: dati 2015 superati |
| EXT-6 | Pagina prezzi Claude (Individual: Pro $20/mese, Max $100/mese, Ultra $200/mese; Team Premium $100/posto/mese annuale; «Prices shown don't include applicable tax»; Claude Code incluso) | Anthropic | https://claude.com/pricing | 2026-12-01 | Costo strumenti di sviluppo multi-agente: Lean 90,09–180,18 €/mese (Max→Ultra); Team 3 posti Premium = 270,27 €/mese |

**Limiti dichiarati delle fonti esterne.**
- EXT-1/EXT-2 riportano prezzi d'ingresso «a partire da», dichiarati dai produttori: non sono il prezzo di uno studio Medio con tutti i moduli. Non esistono listini pubblici completi di XDENT, OrisDent, UNO, Windent; AlfaDocs pubblica solo «su preventivo» (EXT-3). Il confronto di prezzo in 07 è quindi un confronto **sul prezzo d'ingresso pubblicato**, non sul costo totale.
- Il simbolo ✓/✗ nelle tabelle Infodent non è estraibile in modo affidabile dal PDF (font a glifi): le funzioni AI dei competitor citate in 07 sono solo quelle scritte in chiaro (es. XDENT «CGM SPEEKY: compilazione vocale schede cliniche»; AlfaDocs «trascrizione conversazioni»).
- Nessuna fonte primaria pubblica esiste per: CAC commerciale, tasso di acquisizione mensile, churn degli studi dentistici italiani, premio RC Prodotto oltre 200 studi. In 07 sono **parametri di scenario** marcati `[P-x]` o estrapolazioni `[S-07]` con sensitività.
