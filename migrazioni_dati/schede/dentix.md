# DENTIX (Quartex Informatica) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** DENTIX desktop/LAN Windows (`Vers. 16.03`); DentixUnikue (estensione con workflow CAD/CAM) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Quartex Informatica S.a.s., Milano, P.IVA 10879250156 — tel. +39 02 4984998, `info@quartex.it` |
| Prodotto | DENTIX `Vers. 16.03`; licenza perpetua senza canone mensile [D] |
| Componenti citati nel changelog | *DentixInterface* (upgrade per fatture elettroniche), funzione **«Info-Connect e storici paziente»**, «Manuale interno di conservazione», statistiche, invio WhatsApp, funzioni UDI [D] — funzione di Info-Connect non descritta [N] |
| Moduli connessi | software gestione immagini (`Vers. 1.32`); Gipsoteca STL in DentixUnikue (archivia i file STL d'impronta) [D] |

## 2. Prerequisiti
Download di aggiornamenti e utilità richiedono **credenziali e servizio di assistenza attivo** («per poter accedere alle aree download è necessario essere in possesso delle credenziali di accesso ed avere attivo il servizio di assistenza») [D]. Altri prerequisiti [N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione o di backup pubblicamente documentata.**
Uscite documentate:
- **Fatture elettroniche XML** prodotte automaticamente; servizio accessorio cloud (Web-Service) che riceve le passive, pubblica le attive e invia allo SDI, con conservazione sostitutiva [D].
- Invio dati 730/Sistema TS [D].
- Statistiche (export [N]).

## 4. Risultato ottenuto
[N] per tutte le categorie salvo XML FatturaPA [D] e file STL nella Gipsoteca (DentixUnikue; struttura [N]).

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** servizio a contratto; tel. +39 02 4984998, `info@quartex.it` [D].
- **(b) Estrazione in uscita:** nessun servizio documentato [N].
- **(c) Necessità:** per scaricare aggiornamenti e utilità dall'area riservata servono **credenziali e servizio di assistenza attivo** [D] (pagina `upgrade-dentix.html`: «PASSWORD RICHIESTA»). Se per esportare o copiare i dati serva un'utilità di quell'area o un intervento del fornitore **non è accertato**: non esiste documentazione pubblica di backup o export [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Senza contratto di assistenza attivo non si scaricano aggiornamenti/utilità [D]; effetti sull'accesso ai dati [N] (licenza perpetua → il programma resta utilizzabile [I]).

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Pagina versioni/utilità (testo integrale) — https://www.quartex.it/assistenza-software.html
- Scheda prodotto — https://www.quartex.it/software-odontoiatria/dentix.html
- Ricerca web «Dentix Quartex manuale/backup/esportazione/Info-Connect»: nessun risultato pertinente.

**Verifiche necessarie:**
1. Domanda a Quartex: «Come può lo studio esportare l'intero archivio DENTIX (anagrafiche, agenda, cartella, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti)? Quale motore di database usa e come si esegue il backup? Che cosa fa la funzione Info-Connect? Costi e tempi di un'estrazione per migrazione?».
2. Sessione osservata su installazione con dati fittizi.
