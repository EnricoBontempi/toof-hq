# OrisDent (OrisLine) — scheda di esportazione (Passo 2)

**Blocco:** A · **Varianti:** OrisDent Q (desktop/LAN), OrisDent Air (cloud), OrisDent Evo (legacy) · **Consultazione fonti:** 2026-12-05 · **Stato scheda:** passo 2 completato con lacune ampie, da discutere

> Legenda: **[D]** documentato da fonte del fornitore, non provato; **[P]** provato (nessuna prova in questo passo); **[I]** inferenza motivata; **[N]** non noto.

## 1. Identificazione
| Voce | Valore |
|---|---|
| Fornitore | Henry Schein One Italia S.r.l., Cernusco sul Naviglio (MI), P.IVA IT11654690152 (footer `orisline.com`) |
| Varianti | **OrisDent Q**: desktop, «si installa sui computer dello studio» (brochure 2026); **OrisDent Air**: cloud; **OrisDent Evo**: nessuna pagina attuale su orisline.com (sitemap di 232 URL letta il 2026-12-05) → legacy, esistenza sul campo da verificare |
| Accesso alle fonti | `orisline.com` **ora leggibile via browser** (Playwright) il 2026-12-05; area clienti `customersarea.orisline.com` con login (Aggiornamenti, Supporto, «Useful Documents») [D: riservata] |

## 2. Prerequisiti
[N] per tutte le varianti: nessun documento pubblico descrive utenti, permessi o moduli necessari per esportare. Per Q, accesso al computer/server dello studio plausibilmente necessario per qualsiasi copia del database [I].

## 3. Procedura autonoma
**Nessuna procedura di esportazione pubblicamente documentata** per Q, Air o Evo.
Ricerche svolte il 2026-12-05:
- Pagine prodotto `software-per-dentisti-orisdent-q/`, `gestionale-studio-dentistico-cloud/`, `protezione-e-sicurezza-dei-dati/`, `orissafe-cyber-security-studio-dentistico/`, `supporto-tecnico-orisline-e-formazione/`, blog `cambiare-software-gestionale-studio-dentistico-estate/` e `proteggi-i-dati-dello-studio-dentistico/`: parlano di «backup automatico remoto», «backup automatico e ripristino rapido», OrisSafe (MDR/cyber security), migrazione **in ingresso**; nessun export.
- Brochure `OrisDentQ_brochure.pdf` e `OrisDentAir_brochure.pdf` (Infodent, 2026-07): solo «Remote Backup».
- Ricerche web su «OrisDent esportare / export / Excel / Data Act»: nessun risultato pertinente.
- Scheda MedicalExpo (snippet «DB SQL crittografato», «portabilità GDPR»): ancora HTTP 403 Cloudflare anche via browser → **non verificata**.

Funzioni da cui potrebbero derivare export parziali (non documentati come tali): fatturazione elettronica XML e invio Sistema TS [D: esistono], *Business Monitor* (analisi), OrisPaperless (conservazione documenti firmati) [D: esistono]; formati di uscita [N].

## 4. Risultato ottenuto
[N] per tutte le categorie. Unico output plausibile documentato indirettamente: XML delle fatture elettroniche [I].

## 5. Procedura tramite fornitore
> Tre fatti distinti: **(a)** esiste un servizio di assistenza; **(b)** esiste un servizio di estrazione dei dati in uscita; **(c)** è necessario usarlo per ottenere i dati. L'assenza di documentazione pubblica non dimostra né (b) né (c).

- **(a) Assistenza:** canali: pagina contatti orisline.com; area clienti; tel. +39 02 89617547 (brochure); `support@orisline.com` e +39 02 36740690 (snippet, non verificati).
- **(b) Estrazione:** la pagina supporto elenca tra i servizi «**backup da remoto, installazione, trasferimento dati** e aggiornamenti» [D]. Non specifica se «trasferimento dati» includa la consegna di un export a terzi [N].
- **(c) Necessità:** **non accertata** per tutte le varianti. Manca documentazione pubblica di backup o export (la documentazione è nell'area clienti riservata) e non sono pubblici contratto di licenza/SaaS e DPA [N].

## 6. Costi e tempi
Non noti.

## 7. Condizioni pratiche
Non documentate (password, cifratura del DB, scadenze dopo disdetta). La cifratura del database SQL è citata solo in snippet di terzi non verificati.

## 8. Evidenze e lacune
**Fonti consultate integralmente (2026-12-05):**
- https://orisline.com/it/software-per-dentisti-orisdent-q/
- https://orisline.com/it/gestionale-studio-dentistico-cloud/
- https://orisline.com/it/protezione-e-sicurezza-dei-dati/
- https://orisline.com/it/supporto-tecnico-orisline-e-formazione/
- https://orisline.com/it/cambiare-software-gestionale-studio-dentistico-estate/ (09.07.2026)
- https://customersarea.orisline.com/ (pagina di login)
- Sitemap `https://orisline.com/post-sitemap.xml`, `page-sitemap.xml`, `news-sitemap.xml`
- Brochure: https://www.infodent.it/sites/default/files/2026-07/OrisDentQ_brochure.pdf, https://www.infodent.it/sites/default/files/2026-07/OrisDentAir_brochure.pdf

**Non accessibile:** https://www.medicalexpo.com/prod/orisline/product-118207-925437.html (403 anche via browser headless); https://infodent.it/sites/default/files/approfondimenti/2024-07/OrisDent-brochure-exe.pdf (403).

**Verifiche necessarie:**
1. Domande a Henry Schein One Italia, separate per Q e Air: «Quali dati può esportare lo studio da solo e da quali menu? Su richiesta, consegnate l'archivio completo (anagrafiche, agenda, diario, odontogramma, piani/preventivi, fatture, pagamenti, immagini, documenti firmati)? In quale formato, con quale costo e attesa? Il database di OrisDent Q è cifrato e con quale motore?».
2. Contratto di licenza Q, contratto SaaS Air e DPA (clausole di restituzione/Data Act) → richiesta documentale o copia da studio cliente.
3. Sessione osservata su OrisDent Q/Air con archivio di prova per cercare export da elenchi/report.
4. Accertare se OrisDent Evo sia ancora installato negli studi e se esistano percorsi diversi.
