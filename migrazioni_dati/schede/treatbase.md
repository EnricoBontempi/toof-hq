# Treatbase (Treatbase S.r.l.) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud con AI vocale («Delphi») · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | **Treatbase S.r.l.**, Roma, P.IVA/C.F. 18041701006, PEC treatbase@legalmail.it [D]. Risolve la lacuna del censimento sulla ragione sociale |
| Prezzo | Non pubblicato (solo «Prenota la DEMO») [N] |
| Contratto | Non pubblico; sul sito ci sono solo privacy e cookie policy (iubenda) [N] |

## 2. Prerequisiti
[N].

## 3. Procedura autonoma
**Nessuna procedura di esportazione documentata.**
- Il blog del fornitore sulle API tratta in generale FHIR R4, OAuth2 e webhook, ma dichiara: «Le informazioni su disponibilità e dettagli tecnici delle integrazioni API **non sono pubblicamente elencate** sul nostro sito» [D].
- L'articolo sul backup cita come buona pratica che l'igienista non veda «l'export completo del database» [D]. Non descrive una funzione del prodotto [I].
- Migrazione in ingresso «Gratis e in poche ore» [D]. Riguarda l'ingresso, non l'uscita.

## 4. Risultato ottenuto
[N] per tutte le categorie.

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** contatti info@treatbase.com e PEC [D]; livelli di servizio [N].
- **(b) Estrazione in uscita:** nessun servizio documentato [N]. La migrazione «gratis e in poche ore» riguarda l'ingresso [D].
- **(c) Necessità:** **non accertata**. Contratto, funzioni di export e API (il fornitore dichiara che i dettagli API non sono pubblici) non sono documentati [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
[N]. Contratto, DPA e condizioni di uscita non pubblici.

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Home (ragione sociale, funzioni) — https://www.treatbase.com/
- Blog «API gestionale odontoiatrico» (04/10/2026) — https://www.treatbase.com/blog/api-gestionale-odontoiatrico
- Blog «Backup dei dati nello studio dentistico» — https://www.treatbase.com/blog/backup-dati-studio-dentistico
- Indice del blog (articoli su migrazione e import, solo in ingresso) — https://www.treatbase.com/blog

**Verifiche necessarie:**
1. Domanda a Treatbase S.r.l.: «Lo studio può esportare da sé l'intero archivio (anagrafiche, agenda, cartella e charting parodontale, piani, preventivi, fatture, incassi, consensi, documenti, registrazioni o trascrizioni vocali)? In quale formato? Esistono API (FHIR?) accessibili al cliente? Cosa prevede il contratto alla cessazione?».
2. Copia del contratto e del DPA.
3. Demo con dati fittizi.
