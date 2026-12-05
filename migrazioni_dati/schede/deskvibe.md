# Deskvibe Dental AI Suite (Proactive Lab AI) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web + App Studio + App Pazienti) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | **PROACTIVE LAB AI LLC**, Albuquerque, New Mexico (USA), EIN 41-3610949, con un rappresentante UE ex art. 27 GDPR [D]. Risolve la lacuna del censimento sulla ragione sociale |
| Prezzo | Piano Studio €408/mese con fatturazione annuale (€490 mensile); Studio Pro €575/mese annuale (€690 mensile), IVA esclusa [D] |
| Hosting | Data center in Germania (Francoforte); cifratura AES-256 a riposo; backup automatici [D] |
| Contratto | I «Termini di Servizio completi relativi all'utilizzo della piattaforma SaaS… sono forniti separatamente… all'interno della dashboard o in fase di onboarding» [D] → **non pubblici**. Sul sito ci sono solo i termini e la privacy del sito web (31/07/2026) |

## 2. Prerequisiti
[N]. Non c'è documentazione pubblica su ruoli e permessi per l'export.

## 3. Procedura autonoma
Nessuna esportazione completa self-service è documentata. Export **parziali** dichiarati (menu esatti [N]):
- Contabilità: «Export in partita doppia per il commercialista» e «export per Profis, TeamSystem e Wolters Kluwer» [D].
- «Export radiologico per gli Enti» (registro radiografico) [D].
- Provvigioni: export per il consulente del lavoro [D].
- Privacy: «Export tracciato flussi dati» per il registro dei trattamenti. Riguarda la mappa dei flussi, non i dati dei pazienti [I].
- Integrazioni «via API, Google Sheets e Google Calendar» compaiono in una tabella comparativa della piattaforma [D]; portata e documentazione delle API [N].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Contabilità, provvigioni | Export per software contabili [D]; formato [N] |
| Registro radiologico | Export per gli enti [D]; formato [N] |
| Anagrafiche, agenda, cartella, odontogramma, piani, preventivi, documenti firmati, immagini | [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** `hello@deskvibe.ai`; assistenza specialistica e prioritaria nel piano Studio Pro [D].
- **(b) Estrazione in uscita:** documentata solo nella **garanzia dei 90 giorni**: in caso di recesso nei primi 3 mesi, rimborso e «assistenza specialistica per ri-esportare tutti i tuoi dati in formato aperto e strutturato» [D]; formato [N]. Dopo i 90 giorni non è descritta [N]. «Piano mensile senza vincoli e dati sempre tuoi» è una dichiarazione commerciale senza procedura [D].
- **(c) Necessità:** **non accertata**. Mancano i ToS SaaS e la documentazione di un eventuale export clinico self-service [N]. La migrazione in ingresso gestita dal team («Non ti chiediamo di esportare nulla da solo») riguarda l'ingresso, non l'uscita [D].

## 6. Costi e tempi
- Riesportazione inclusa nella garanzia dei 90 giorni [D]; tempi [N].
- Fuori garanzia: [N].

## 7. Condizioni pratiche
- Piano mensile «senza vincoli»; annuale con garanzia 90 giorni (rimborso dei mesi non goduti + riesportazione assistita) [D].
- Fornitore extra-UE (USA). Il dato è in Germania [D]. ToS e DPA non pubblici [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Home (funzioni, migrazione, garanzia) — https://www.deskvibe.ai/
- Prezzi (garanzia e riesportazione) — https://www.deskvibe.ai/prezzi
- Piattaforma (integrazioni, conformità) — https://www.deskvibe.ai/piattaforma
- Termini del sito (31/07/2026) — https://www.deskvibe.ai/terms
- Privacy del sito (31/07/2026) — https://www.deskvibe.ai/privacy

**Verifiche necessarie:**
1. Copia dei Termini di Servizio SaaS e del DPA (clausole su export, cessazione, cancellazione).
2. Domanda a Proactive Lab AI: «Esiste un export self-service completo (anagrafiche, agenda, cartella/odontogramma, piani/preventivi, fatture, incassi, documenti firmati, immagini)? Quale "formato aperto e strutturato" usate per la riesportazione? Vale anche dopo i 90 giorni? Le API sono documentate e quali entità espongono?».
3. Prova di 7 giorni (attivata «previa verifica del nostro team»): non svolta.
