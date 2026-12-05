# DentalManager (THINKATIVE) — scheda di esportazione (Passo 2)

**Blocco:** C · **Variante:** 100% cloud (web `manager.dental`) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato, da discutere

> Legenda: **[D]** documentato dal fornitore, non provato · **[P]** provato (nessuna prova) · **[I]** inferenza motivata · **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | THINKATIVE di Tartaglia Vincenzo, Apricena (FG), P.IVA IT02768660694 [D] |
| Prezzo | Unico piano annuale **€360 + IVA** (pagamento anticipato); prova di 30 giorni [D] |
| Hosting | Server europei (Francoforte), ISO 27001; backup automatici giornalieri [D] |
| Contratto | «Termini e Condizioni — Contratto di Prestazione dei Servizi DentalManager», **ultimo aggiornamento dicembre 2024**, pubblico [D] |

## 2. Prerequisiti
Abbonamento attivo («durante tutta la durata del contratto») [D]. Ruoli previsti: admin, dentista, assistente, receptionist [D]; chi possa esportare [N].

## 3. Procedura autonoma
- Termini §2.1: «Il FORNITORE offre al CLIENTE la possibilità di esportare i propri dati durante tutta la durata del contratto. Tali export vengono forniti in **formati file universali**» [D]. Menu, formati e categorie non sono specificati [N].
- FAQ: «Prima della cancellazione, potrai esportare tutti i tuoi dati in formati standard» [D].
- Export specifici: preventivi/piani di cura in **PDF**; fatture in **XML FatturaPA** [D].

## 4. Risultato ottenuto
| Categoria | Documentato |
|---|---|
| Piani di cura, preventivi | PDF [D] |
| Fatture | XML FatturaPA [D] |
| Altre categorie (anagrafiche, agenda, cartella, odontogramma 2D/3D, pagamenti, immagini DICOM, consensi) | Export «in formati universali/standard» dichiarato [D]; dettaglio [N] |

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** e-mail, telefono e WhatsApp (info@dentalmanager.it, +39 345 239 4557) [D].
- **(b) Estrazione in uscita:** nessun servizio documentato. L'import in ingresso dal vecchio gestionale è incluso nell'abbonamento (non nella prova) [D].
- **(c) Necessità:** **non accertata**. I Termini §2.1 prevedono la *possibilità contrattuale* di esportare («Tali export vengono forniti in formati file universali») [D]. Non dicono se sia una funzione self-service o un export fornito dal fornitore. La FAQ («potrai esportare tutti i tuoi dati») suggerisce un'operazione dell'utente, ma non c'è una procedura documentata [N].

## 6. Costi e tempi
Export incluso nel servizio secondo i Termini [D]; tempi [N].

## 7. Condizioni pratiche
- Contratto annuale con rinnovo automatico; disdetta **con almeno 30 giorni di preavviso** rispetto alla scadenza (Termini §4.3). La FAQ della home dice invece «puoi disdire l'abbonamento in qualsiasi momento», con il servizio attivo fino a scadenza e senza rimborso [D] → **le due fonti non coincidono**.
- Insoluto: l'accesso può essere sospeso fino al pagamento (§3.3) [D].
- Dopo la prova senza abbonamento: dati conservati 30 giorni, poi eliminati (All. B) [D]. Sorte dei dati dopo la cessazione di un abbonamento pagato [N].

## 8. Evidenze e lacune
**Fonti (2026-12-05):**
- Termini e Condizioni (dicembre 2024; §2.1, §3, §4.3, §7.3, All. A–B) — https://www.dentalmanager.it/terms.html
- Home, prezzi e FAQ — https://www.dentalmanager.it/

**Verifiche necessarie:**
1. Prova di 30 giorni con i dati di prova precaricati: verificare menu, formati e completezza degli export (non svolta, richiede registrazione).
2. Domanda a THINKATIVE: «Quali "formati universali" usa l'export e quali entità copre (odontogramma, immagini DICOM, consensi firmati)? Per quanto tempo restano accessibili i dati dopo la cessazione?».
