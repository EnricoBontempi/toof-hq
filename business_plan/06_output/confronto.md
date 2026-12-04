# Passo 6 — Confronto fra il workbook e il modello Python (generato da 06_verifica.py)

Workbook ricalcolato con LibreOffice in modalità headless; Python: 05_modello.py con le stesse ipotesi. Tolleranze e motivazioni in 06_excel.md §6. Data: 2026-12-04.

## Sintesi

Esiti: OK = entro la tolleranza; SPIEGATO = fuori dalla tolleranza diretta ma entro il controllo di componente indicato (stesso mese del minimo di cassa; payback vicino alla soglia del CAC); N.C. = coorte con meno di 5 studi, esito di poche estrazioni casuali in Python; FUORI = scostamento non spiegato.

| Caso | Confronti | OK | Spiegati | N.C. | Fuori | Errori di formula | Capitale K Excel | K Python | Controlli del workbook (non OK) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Base | 77 | 77 | 0 | 0 | 0 | 0 | 1.503.076 | 1.501.552 | tutti OK/INFO |
| Prudente | 77 | 71 | 2 | 4 | 0 | 0 | 2.043.164 | 2.046.186 | Fabbisogno limitato all'orizzonte: ATTENZIONE |
| Espansivo | 77 | 77 | 0 | 0 | 0 | 0 | 1.178.406 | 1.176.382 | tutti OK/INFO |
| Caso deterministico (mix 100% 2 poltrone, rinnovo 100%, nessuna cessazione, recesso o referral) | 77 | 77 | 0 | 0 | 0 | 0 | 1.364.943 | 1.364.943 | tutti OK/INFO |
| Prezzo 70 €/poltrona | 77 | 76 | 1 | 0 | 0 | 0 | 2.112.376 | 2.111.964 | tutti OK/INFO |
| Impegno annuale fatturato mensilmente | 77 | 76 | 1 | 0 | 0 | 0 | 2.300.876 | 2.334.379 | tutti OK/INFO |
| Provider AWS Milano + stack A3 (cfg B) | 77 | 77 | 0 | 0 | 0 | 0 | 1.864.902 | 1.866.656 | tutti OK/INFO |
| Cambio da OVH ad AWS Milano al mese 36 | 77 | 77 | 0 | 0 | 0 | 0 | 1.458.200 | 1.455.557 | tutti OK/INFO |
| Stack B2 (trascrizione su GPU impegnate) dal mese 49 | 77 | 77 | 0 | 0 | 0 | 0 | 1.503.076 | 1.501.552 | tutti OK/INFO |
| WS TS diretto e FEA wholesale dal mese 37 | 77 | 75 | 2 | 0 | 0 | 0 | 1.454.536 | 1.485.880 | FEA wholesale solo dopo il WS TS diretto (E-31): ATTENZIONE |
| Volumi d'uso AI ×1,5 | 77 | 77 | 0 | 0 | 0 | 0 | 1.613.298 | 1.612.467 | tutti OK/INFO |
| Compensi founder 5.000 €/mese | 77 | 77 | 0 | 0 | 0 | 0 | 2.019.399 | 2.019.836 | tutti OK/INFO |
| Sviluppo interamente esterno | 77 | 77 | 0 | 0 | 0 | 0 | 1.880.589 | 1.878.307 | tutti OK/INFO |
| Referral disattivato | 77 | 74 | 3 | 0 | 0 | 0 | 1.509.307 | 1.475.616 | tutti OK/INFO |
| Referral fino alla gratuità (premio = 12 mesi di canone al 100%, quota referral 30%) | 77 | 68 | 3 | 0 | 6 | 0 | 1.793.430 | 1.576.829 | Premi referral maturati per presentatore in 12 m: ATTENZIONE, Intensità dei premi referral: quota del canone d: ATTENZIONE |
| Capitale disponibile insufficiente (750.000 € al mese 1) | 79 | 79 | 0 | 0 | 0 | 0 | 1.503.076 | 1.501.552 | Capitale disponibile sufficiente: cassa mai nega: ERRORE, Capitale disponibile: cassa sopra la riserva: ATTENZIONE |

Avvisi di realizzabilità di 05_modello.py: nessuno.

## Base

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 929.579 | -316 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -363.779 | -361.150 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -268.407 | -267.943 | -464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 107.165 | 107.610 | -445 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.307 | -361.683 | -2.624 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -268.676 | -268.219 | -457 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 98.773 | 99.201 | -427 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -384.832 | -387.142 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -707.184 | -705.270 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -909.776 | -905.272 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -920.624 | -916.870 | -3.754 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -417.118 | -409.654 | -7.464 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.503.076 | 1.501.552 | 1.524 | ± 30.031 | OK |
| Riserva | 540.945 | 542.191 | -1.246 | ± 10.844 | OK |
| Deficit massimo | 962.131 | 959.361 | 2.770 | ± 19.187 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 41,00 | 41,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 54,00 | -1,00 | ± 2 mesi | OK |
| Pareggio di cassa | 49,00 | 50,00 | -1,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.366 | 3.488 | -122 | ± 378.31 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.984 | 2.904 | 80,90 | ± 290.35 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.904 | 1.886 | 18,17 | ± 188.55 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 711 | 714 | -3,34 | ± 71.42 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Prudente

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 7,96 | 8,00 | -0,04 | ± max(17.7% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 37,20 | 39,00 | -1,80 | ± max(8.0% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 82,85 | 86,00 | -3,15 | ± max(5.4% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 161 | 161 | -0,03 | ± max(3.9% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 297 | 299 | -1,87 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 1.339 | 1.246 | 92,84 | ± max(17.7% × valore; 500) | OK |
| MRR (fine anno) A2 | 6.224 | 6.408 | -184 | ± max(8.0% × valore; 500) | OK |
| MRR (fine anno) A3 | 13.843 | 14.329 | -486 | ± max(5.4% × valore; 500) | OK |
| MRR (fine anno) A4 | 26.893 | 26.700 | 193 | ± max(3.9% × valore; 500) | OK |
| MRR (fine anno) A5 | 49.673 | 49.573 | 99,51 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 6.325 | 6.166 | 160 | ± max(17.7% × valore; 3.000) | OK |
| Ricavi A2 | 63.272 | 61.756 | 1.516 | ± max(8.0% × valore; 3.000) | OK |
| Ricavi A3 | 164.977 | 168.535 | -3.558 | ± max(5.4% × valore; 3.000) | OK |
| Ricavi A4 | 332.427 | 338.773 | -6.346 | ± max(3.9% × valore; 3.000) | OK |
| Ricavi A5 | 624.992 | 623.986 | 1.006 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 20.627 | 20.715 | -88,23 | ± max(17.7% × valore; 3.000) | OK |
| COGS A2 | 64.667 | 64.731 | -64,13 | ± max(8.0% × valore; 3.000) | OK |
| COGS A3 | 133.080 | 137.207 | -4.127 | ± max(5.4% × valore; 3.000) | OK |
| COGS A4 | 214.481 | 215.953 | -1.472 | ± max(3.9% × valore; 3.000) | OK |
| COGS A5 | 370.612 | 370.941 | -330 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -421.461 | -421.709 | 248 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -389.519 | -391.382 | 1.863 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -411.846 | -416.625 | 4.779 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -358.932 | -354.200 | -4.732 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | -313.199 | -314.584 | 1.385 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -421.461 | -421.709 | 248 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -389.519 | -391.382 | 1.863 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -411.846 | -416.625 | 4.779 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -359.154 | -354.432 | -4.722 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | -313.987 | -315.377 | 1.390 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 17.572 | 17.252 | 320 | ± max(17.7% × valore; 3.000) | OK |
| Incassi A2 | 100.882 | 102.105 | -1.223 | ± max(8.0% × valore; 3.000) | OK |
| Incassi A3 | 241.017 | 246.221 | -5.204 | ± max(5.4% × valore; 3.000) | OK |
| Incassi A4 | 471.288 | 473.069 | -1.780 | ± max(3.9% × valore; 3.000) | OK |
| Incassi A5 | 879.241 | 879.761 | -521 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -392.526 | -393.007 | 481 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -750.764 | -750.253 | -511 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -1.097.014 | -1.098.014 | 1.000 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.355.086 | -1.357.520 | 2.434 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -1.520.724 | -1.523.377 | 2.653 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 2.043.164 | 2.046.186 | -3.022 | ± 40.924 | OK |
| Riserva | 522.440 | 522.809 | -370 | ± 10.456 | OK |
| Deficit massimo | 1.520.724 | 1.523.377 | -2.653 | ± 30.468 | OK |
| Mese di lancio | 10,00 | 10,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 60,00 | 60,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 999 | 999 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 999 | 999 | 0,00 | ± 2 mesi | OK |
| A1: CAC B | 5.500 | 5.500 | 0,00 | coorte di 2 studi: esito di poche estrazioni | N.C. |
| A1: LTV B | 3.083 | 1.595 | 1.487 | coorte di 2 studi: esito di poche estrazioni | N.C. |
| A1: payback economico | non raggiunto | non raggiunto | — | coorte di 2 studi: esito di poche estrazioni | N.C. |
| A1: payback di cassa | non raggiunto | non raggiunto | — | coorte di 2 studi: esito di poche estrazioni | N.C. |
| A1: studi iniziali | 2,00 | 2,00 | 0,00 | esatto | OK |
| A2: studi iniziali | 33,00 | 33,00 | 0,00 | ± 1.65 | OK |
| A2: CAC B | 3.012 | 3.012 | 0,00 | ± 524.30 | OK |
| A2: LTV B | 2.925 | 2.951 | -25,79 | ± 513.63 | OK |
| A2: payback economico | 39,00 | 38,00 | 1,00 | ± 4 mesi | OK |
| A2: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 60,00 | 60,00 | 0,00 | ± 3.00 | OK |
| A3: CAC B | 2.401 | 2.460 | -59,55 | ± 317.65 | OK |
| A3: LTV B | 2.473 | 2.449 | 23,65 | ± 316.21 | OK |
| A3: payback economico | 31,00 | non raggiunto | — | ± 4 mesi; Excel all'età 31.0: 101% del CAC (età 30.0: 99%) | SPIEGATO |
| A3: payback di cassa | 14,00 | 26,00 | -12,00 | ± 4 mesi; Excel all'età 14.0: 100% del CAC (età 13.0: 45%) | SPIEGATO |
| A4: studi iniziali | 108 | 108 | 0,00 | ± 5.40 | OK |
| A4: CAC B | 1.552 | 1.552 | 0,00 | ± 155.22 | OK |
| A4: LTV B | 1.698 | 1.718 | -20,80 | ± 171.83 | OK |
| A4: payback economico | 18,00 | 18,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 193 | 193 | 0,00 | ± 9.65 | OK |
| A5: CAC B | 1.287 | 1.287 | -0,00 | ± 128.69 | OK |
| A5: LTV B | 634 | 634 | 0,02 | ± 63.38 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 1.593 | 1.884 | -291 | ± 595.73 | OK |
| ex piloti: payback economico | 17,00 | 17,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Espansivo

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 42,91 | 43,00 | -0,09 | ± max(7.6% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 197 | 200 | -2,52 | ± max(3.5% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 580 | 583 | -2,58 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 1.526 | 1.528 | -1,96 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 2.752 | 2.754 | -1,83 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 7.218 | 7.120 | 97,84 | ± max(7.6% × valore; 500) | OK |
| MRR (fine anno) A2 | 32.100 | 31.773 | 327 | ± max(3.5% × valore; 500) | OK |
| MRR (fine anno) A3 | 95.070 | 96.031 | -961 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A4 | 250.392 | 250.090 | 302 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 452.068 | 450.874 | 1.194 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 32.005 | 31.738 | 267 | ± max(7.6% × valore; 3.000) | OK |
| Ricavi A2 | 275.812 | 275.752 | 59,28 | ± max(3.5% × valore; 3.000) | OK |
| Ricavi A3 | 902.717 | 907.784 | -5.067 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A4 | 2.462.193 | 2.461.835 | 358 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 5.285.274 | 5.278.091 | 7.183 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 39.621 | 39.710 | -88,89 | ± max(7.6% × valore; 3.000) | OK |
| COGS A2 | 179.955 | 181.735 | -1.780 | ± max(3.5% × valore; 3.000) | OK |
| COGS A3 | 452.963 | 458.368 | -5.404 | ± max(3.0% × valore; 3.000) | OK |
| COGS A4 | 1.063.182 | 1.063.483 | -301 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 2.080.887 | 2.080.868 | 18,66 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -455.000 | -455.357 | 357 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -435.283 | -437.206 | 1.923 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -373.038 | -373.489 | 451 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -73.667 | -74.348 | 682 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 1.416.661 | 1.409.582 | 7.079 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -455.000 | -455.357 | 357 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -435.510 | -437.439 | 1.930 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -374.527 | -374.985 | 458 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -75.742 | -76.390 | 648 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 1.338.666 | 1.334.383 | 4.283 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 91.322 | 91.225 | 97,28 | ± max(7.6% × valore; 3.000) | OK |
| Incassi A2 | 478.156 | 479.742 | -1.586 | ± max(3.5% × valore; 3.000) | OK |
| Incassi A3 | 1.455.319 | 1.461.251 | -5.932 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A4 | 3.884.837 | 3.883.486 | 1.351 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 7.436.192 | 7.420.967 | 15.225 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -377.304 | -377.540 | 236 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -637.674 | -637.996 | 322 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -614.797 | -615.168 | 371 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | 162.981 | 160.788 | 2.193 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | 2.573.738 | 2.558.912 | 14.826 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.178.406 | 1.176.382 | 2.024 | ± 23.528 | OK |
| Riserva | 483.422 | 484.182 | -760 | ± 9.684 | OK |
| Deficit massimo | 694.984 | 692.200 | 2.784 | ± 13.844 | OK |
| Mese di lancio | 7,00 | 7,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 29,00 | 29,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 45,00 | 45,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 36,00 | 36,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 35,00 | 35,00 | 0,00 | ± 1.75 | OK |
| A1: CAC B | 2.089 | 2.089 | -0,00 | ± 353.16 | OK |
| A1: LTV B | 3.705 | 3.575 | 130 | ± 604.35 | OK |
| A1: payback economico | 21,00 | 22,00 | -1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 167 | 167 | 0,00 | ± 8.35 | OK |
| A2: CAC B | 1.296 | 1.296 | 0,00 | ± 129.63 | OK |
| A2: LTV B | 3.759 | 3.740 | 19,23 | ± 374.00 | OK |
| A2: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 421 | 421 | 0,00 | ± 21.05 | OK |
| A3: CAC B | 1.110 | 1.110 | 0,00 | ± 111.02 | OK |
| A3: LTV B | 3.227 | 3.217 | 10,24 | ± 321.71 | OK |
| A3: payback economico | 10,00 | 10,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 1.050 | 1.050 | 0,00 | ± 52.50 | OK |
| A4: CAC B | 1.015 | 1.015 | 0,00 | ± 101.50 | OK |
| A4: LTV B | 1.994 | 1.982 | 12,73 | ± 198.15 | OK |
| A4: payback economico | 9,00 | 9,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 1.440 | 1.440 | 0,00 | ± 72.00 | OK |
| A5: CAC B | 975 | 975 | -0,00 | ± 97.49 | OK |
| A5: LTV B | 756 | 757 | -1,05 | ± 75.73 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 1.131 | 1.131 | -0,00 | ± 357.80 | OK |
| ex piloti: LTV B | 2.945 | 3.236 | -291 | ± 1.023.36 | OK |
| ex piloti: payback economico | 16,00 | 15,00 | 1,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Caso deterministico (mix 100% 2 poltrone, rinnovo 100%, nessuna cessazione, recesso o referral)

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 25,00 | 25,00 | 0,00 | ± 1e-06 | OK |
| Studi serviti (fine anno) A2 | 110 | 110 | 0,00 | ± 1e-06 | OK |
| Studi serviti (fine anno) A3 | 282 | 282 | 0,00 | ± 1e-06 | OK |
| Studi serviti (fine anno) A4 | 627 | 627 | 0,00 | ± 1e-06 | OK |
| Studi serviti (fine anno) A5 | 1.207 | 1.207 | 0,00 | ± 1e-06 | OK |
| MRR (fine anno) A1 | 4.450 | 4.450 | 0,00 | ± 0.01 | OK |
| MRR (fine anno) A2 | 19.580 | 19.580 | 0,00 | ± 0.01 | OK |
| MRR (fine anno) A3 | 50.196 | 50.196 | 0,00 | ± 0.01 | OK |
| MRR (fine anno) A4 | 111.606 | 111.606 | 0,00 | ± 0.01 | OK |
| MRR (fine anno) A5 | 214.846 | 214.846 | 0,00 | ± 0.01 | OK |
| Ricavi A1 | 19.615 | 19.615 | -0,00 | ± 0.01 | OK |
| Ricavi A2 | 178.504 | 178.504 | 0,00 | ± 0.01 | OK |
| Ricavi A3 | 521.123 | 521.123 | 0,00 | ± 0.01 | OK |
| Ricavi A4 | 1.210.634 | 1.210.634 | 0,00 | ± 0.01 | OK |
| Ricavi A5 | 2.517.939 | 2.517.939 | 0,00 | ± 0.01 | OK |
| COGS A1 | 31.624 | 31.624 | 0,00 | ± 0.01 | OK |
| COGS A2 | 128.730 | 128.730 | 0,00 | ± 0.01 | OK |
| COGS A3 | 285.781 | 285.781 | -0,00 | ± 0.01 | OK |
| COGS A4 | 591.958 | 591.958 | -0,00 | ± 0.01 | OK |
| COGS A5 | 1.105.132 | 1.105.132 | -0,00 | ± 0.01 | OK |
| EBITDA A1 | -437.921 | -437.921 | 0,00 | ± 0.01 | OK |
| EBITDA A2 | -408.286 | -408.286 | 0,00 | ± 0.01 | OK |
| EBITDA A3 | -314.419 | -314.419 | 0,00 | ± 0.01 | OK |
| EBITDA A4 | -142.135 | -142.135 | 0,00 | ± 0.01 | OK |
| EBITDA A5 | 449.192 | 449.192 | 0,00 | ± 0.01 | OK |
| Risultato netto A1 | -437.921 | -437.921 | 0,00 | ± 0.01 | OK |
| Risultato netto A2 | -408.286 | -408.286 | 0,00 | ± 0.01 | OK |
| Risultato netto A3 | -315.156 | -315.156 | 0,00 | ± 0.01 | OK |
| Risultato netto A4 | -142.480 | -142.480 | 0,00 | ± 0.01 | OK |
| Risultato netto A5 | 427.462 | 427.462 | 0,00 | ± 0.01 | OK |
| Incassi A1 | 56.460 | 56.460 | 0,00 | ± 0.01 | OK |
| Incassi A2 | 300.656 | 300.656 | 0,00 | ± 0.01 | OK |
| Incassi A3 | 797.268 | 797.268 | 0,00 | ± 0.01 | OK |
| Incassi A4 | 1.801.942 | 1.801.942 | 0,00 | ± 0.01 | OK |
| Incassi A5 | 3.585.400 | 3.585.400 | 0,00 | ± 0.01 | OK |
| Cassa senza capitale (fine anno) A1 | -382.793 | -382.793 | -0,00 | ± 0.01 | OK |
| Cassa senza capitale (fine anno) A2 | -677.029 | -677.029 | 0,00 | ± 0.01 | OK |
| Cassa senza capitale (fine anno) A3 | -800.122 | -800.122 | 0,00 | ± 0.01 | OK |
| Cassa senza capitale (fine anno) A4 | -623.402 | -623.402 | 0,00 | ± 0.01 | OK |
| Cassa senza capitale (fine anno) A5 | 349.351 | 349.351 | 0,00 | ± 0.01 | OK |
| Capitale necessario K | 1.364.943 | 1.364.943 | 0,00 | ± 0 | OK |
| Riserva | 540.950 | 540.950 | -0,00 | ± 0 | OK |
| Deficit massimo | 823.993 | 823.993 | 0,00 | ± 0 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 39,00 | 39,00 | 0,00 | ± 0 mesi | OK |
| Pareggio EBITDA | 49,00 | 49,00 | 0,00 | ± 0 mesi | OK |
| Pareggio di cassa | 43,00 | 43,00 | 0,00 | ± 0 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 0.00 | OK |
| A1: CAC B | 2.797 | 2.797 | 0,00 | ± 0.01 | OK |
| A1: LTV B | 4.676 | 4.676 | -0,00 | ± 0.01 | OK |
| A1: payback economico | 23,00 | 23,00 | 0,00 | ± 0 mesi | OK |
| A1: payback di cassa | 14,00 | 14,00 | 0,00 | ± 0 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 0.00 | OK |
| A2: CAC B | 1.857 | 1.857 | -0,00 | ± 0.01 | OK |
| A2: LTV B | 4.758 | 4.758 | 0,00 | ± 0.01 | OK |
| A2: payback economico | 16,00 | 16,00 | 0,00 | ± 0 mesi | OK |
| A2: payback di cassa | 2,00 | 2,00 | 0,00 | ± 0 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 0.00 | OK |
| A3: CAC B | 1.300 | 1.300 | 0,00 | ± 0.01 | OK |
| A3: LTV B | 3.982 | 3.982 | 0,00 | ± 0.01 | OK |
| A3: payback economico | 11,00 | 11,00 | 0,00 | ± 0 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 0 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 0.00 | OK |
| A4: CAC B | 1.176 | 1.176 | -0,00 | ± 0.01 | OK |
| A4: LTV B | 2.326 | 2.326 | 0,00 | ± 0.01 | OK |
| A4: payback economico | 10,00 | 10,00 | 0,00 | ± 0 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 0 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 0.00 | OK |
| A5: CAC B | 1.101 | 1.101 | -0,00 | ± 0.01 | OK |
| A5: LTV B | 803 | 803 | -0,00 | ± 0.01 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 0 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 0.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 0.01 | OK |
| ex piloti: LTV B | 3.337 | 3.337 | 0,00 | ± 0.01 | OK |
| ex piloti: payback economico | 12,00 | 12,00 | 0,00 | ± 0 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 0 mesi | OK |

## Prezzo 70 €/poltrona

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 3.295 | 3.220 | 75,06 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 13.071 | 13.440 | -369 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 32.163 | 32.690 | -527 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 69.249 | 69.300 | -50,78 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 129.046 | 130.060 | -1.014 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 15.761 | 15.169 | 592 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 131.910 | 132.534 | -624 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 362.884 | 367.204 | -4.320 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 812.512 | 814.063 | -1.552 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.643.813 | 1.644.430 | -617 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 929.579 | -316 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -440.545 | -441.049 | 504 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -443.954 | -444.037 | 82,93 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -436.434 | -434.584 | -1.850 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -431.130 | -430.886 | -244 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | -221.981 | -221.672 | -310 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -440.545 | -441.049 | 504 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -443.954 | -444.037 | 82,93 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -436.688 | -434.842 | -1.847 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -432.194 | -431.955 | -239 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | -222.425 | -222.109 | -316 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 42.984 | 41.111 | 1.873 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 214.025 | 217.874 | -3.848 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 540.969 | 545.901 | -4.932 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.184.184 | 1.185.677 | -1.494 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.295.293 | 2.299.190 | -3.897 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -395.241 | -397.056 | 1.815 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -765.803 | -764.384 | -1.419 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -1.059.465 | -1.056.213 | -3.252 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.248.394 | -1.245.898 | -2.495 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -1.176.890 | -1.171.472 | -5.418 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 2.112.376 | 2.111.964 | 411 | ± 42.239 | OK |
| Riserva | 802.724 | 802.928 | -205 | ± 16.059 | OK |
| Deficit massimo | 1.309.652 | 1.309.036 | 616 | ± 26.181 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 51,00 | 51,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 999 | 999 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 59,00 | 59,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 2.449 | 2.539 | -89,47 | ± 615.76 | OK |
| A1: payback economico | 43,00 | 41,00 | 2,00 | ± 4 mesi | OK |
| A1: payback di cassa | 38,00 | 26,00 | 12,00 | ± 4 mesi; Excel all'età 26: 97% del CAC | SPIEGATO |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 2.375 | 2.467 | -91,86 | ± 267.57 | OK |
| A2: payback economico | 28,00 | 27,00 | 1,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.120 | 2.060 | 59,89 | ± 205.98 | OK |
| A3: payback economico | 18,00 | 18,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.342 | 1.329 | 13,55 | ± 132.86 | OK |
| A4: payback economico | 16,00 | 16,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 496 | 498 | -2,56 | ± 50.00 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 1.716 | 1.707 | 9,30 | ± 539.77 | OK |
| ex piloti: payback economico | 18,00 | 18,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Impegno annuale fatturato mensilmente

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.540 | 17.962 | 578 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 157.314 | 159.324 | -2.010 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 432.879 | 438.233 | -5.355 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 969.383 | 973.275 | -3.892 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.961.371 | 1.961.709 | -338 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.310 | 31.221 | 89,28 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.676 | 122.312 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 258.571 | 260.850 | -2.279 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 502.382 | 503.630 | -1.248 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 932.211 | 932.483 | -273 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.781 | -438.271 | 490 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -418.356 | -417.049 | -1.307 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -366.582 | -363.690 | -2.892 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -274.992 | -272.422 | -2.569 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 93.757 | 93.807 | -49,62 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.781 | -438.271 | 490 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -418.356 | -417.049 | -1.307 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -366.629 | -363.745 | -2.884 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -275.904 | -273.339 | -2.565 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 85.495 | 85.540 | -44,74 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 15.989 | 15.444 | 545 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 170.882 | 172.480 | -1.598 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 485.638 | 491.797 | -6.158 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.098.534 | 1.104.132 | -5.598 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.252.383 | 2.251.248 | 1.135 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -422.250 | -422.737 | 487 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -836.179 | -835.682 | -497 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -1.164.805 | -1.161.725 | -3.080 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.425.499 | -1.419.024 | -6.475 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -1.388.521 | -1.383.513 | -5.008 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 2.300.876 | 2.334.379 | -33.503 | ± 46.688 | OK |
| Riserva | 793.502 | 830.433 | -36.930 | ± 16.609; al minimo di Python (m52. Excel m51) Excel dà 830.016 | SPIEGATO |
| Deficit massimo | 1.507.373 | 1.503.946 | 3.427 | ± 30.079 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 51,00 | 52,00 | -1,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 53,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 60,00 | 60,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.448 | 3.571 | -123 | ± 866.10 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 30,00 | 30,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.322 | 3.433 | -111 | ± 372.38 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 21,00 | 20,00 | 1,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.945 | 2.883 | 62,13 | ± 288.29 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.882 | 1.867 | 14,59 | ± 186.73 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 705 | 708 | -3,09 | ± 70.84 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.456 | 2.493 | -37,15 | ± 788.39 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |

## Provider AWS Milano + stack A3 (cfg B)

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 28.157 | 28.044 | 113 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 129.445 | 130.227 | -782 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 292.120 | 295.030 | -2.910 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 587.871 | 589.507 | -1.636 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 1.142.533 | 1.143.011 | -478 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -435.765 | -436.387 | 622 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -426.081 | -426.217 | 136 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -398.527 | -396.525 | -2.002 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -355.889 | -355.802 | -86,99 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | -106.672 | -106.389 | -283 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -435.765 | -436.387 | 622 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -426.081 | -426.217 | 136 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -399.103 | -397.106 | -1.997 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -356.166 | -356.086 | -80,17 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | -106.724 | -106.452 | -272 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -382.158 | -384.456 | 2.298 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -709.770 | -707.928 | -1.841 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -946.319 | -942.496 | -3.823 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.039.286 | -1.036.647 | -2.639 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -737.089 | -730.884 | -6.205 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.864.902 | 1.866.656 | -1.753 | ± 37.333 | OK |
| Riserva | 811.559 | 812.412 | -853 | ± 16.248 | OK |
| Deficit massimo | 1.053.343 | 1.054.244 | -900 | ± 21.085 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 49,00 | 49,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 57,00 | 58,00 | -1,00 | ± 2 mesi | OK |
| Pareggio di cassa | 52,00 | 52,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 2.812 | 2.921 | -109 | ± 708.50 | OK |
| A1: payback economico | 36,00 | 35,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 2.723 | 2.830 | -108 | ± 307.00 | OK |
| A2: payback economico | 24,00 | 23,00 | 1,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.425 | 2.353 | 71,58 | ± 235.32 | OK |
| A3: payback economico | 16,00 | 16,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.542 | 1.526 | 16,05 | ± 152.64 | OK |
| A4: payback economico | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 574 | 577 | -2,93 | ± 57.70 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 1.909 | 1.876 | 32,73 | ± 593.30 | OK |
| ex piloti: payback economico | 17,00 | 17,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Cambio da OVH ad AWS Milano al mese 36

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 258.120 | 260.405 | -2.284 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 482.948 | 484.156 | -1.208 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 930.413 | 930.730 | -317 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -363.960 | -361.332 | -2.627 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -250.399 | -249.884 | -515 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 106.015 | 106.459 | -443 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.488 | -361.865 | -2.623 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -250.671 | -250.162 | -508 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 97.669 | 98.095 | -426 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -384.832 | -387.142 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -707.184 | -705.270 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -909.776 | -905.272 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -904.574 | -900.775 | -3.798 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -400.099 | -392.586 | -7.513 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.458.200 | 1.455.557 | 2.643 | ± 29.111 | OK |
| Riserva | 499.229 | 501.080 | -1.850 | ± 10.022 | OK |
| Deficit massimo | 958.971 | 954.477 | 4.494 | ± 19.090 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 39,00 | 39,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 54,00 | -1,00 | ± 2 mesi | OK |
| Pareggio di cassa | 48,00 | 48,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.366 | 3.488 | -122 | ± 378.31 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.984 | 2.904 | 80,90 | ± 290.35 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.904 | 1.886 | 18,17 | ± 188.55 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 711 | 714 | -3,34 | ± 71.42 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Stack B2 (trascrizione su GPU impegnate) dal mese 49

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 920.525 | 920.828 | -303 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -363.779 | -361.150 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -268.407 | -267.943 | -464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 115.903 | 116.361 | -457 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.307 | -361.683 | -2.624 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -268.676 | -268.219 | -457 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 107.171 | 107.610 | -439 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -384.832 | -387.142 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -707.184 | -705.270 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -909.776 | -905.272 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -920.624 | -916.870 | -3.754 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -410.373 | -402.909 | -7.464 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.503.076 | 1.501.552 | 1.524 | ± 30.031 | OK |
| Riserva | 540.945 | 542.191 | -1.246 | ± 10.844 | OK |
| Deficit massimo | 962.131 | 959.361 | 2.770 | ± 19.187 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 41,00 | 41,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 53,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 49,00 | 50,00 | -1,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.367 | 3.487 | -120 | ± 378.20 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.992 | 2.911 | 80,65 | ± 291.12 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.913 | 1.894 | 18,45 | ± 189.42 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 720 | 724 | -3,56 | ± 72.40 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## WS TS diretto e FEA wholesale dal mese 37

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 901.961 | 903.461 | -1.501 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.824.969 | 1.825.655 | -686 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 416.117 | 417.071 | -954 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 757.745 | 757.997 | -252 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -363.779 | -361.150 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -258.281 | -257.780 | -501 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 128.232 | 128.685 | -453 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.307 | -361.683 | -2.624 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -258.550 | -258.056 | -494 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 119.019 | 119.454 | -435 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.361.860 | 1.363.148 | -1.287 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.613.915 | 2.618.792 | -4.876 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -384.832 | -387.142 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -707.184 | -705.270 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -909.776 | -905.272 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -911.116 | -907.324 | -3.792 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -387.004 | -379.497 | -7.507 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.454.536 | 1.485.880 | -31.344 | ± 29.718; al minimo di Python (m41. Excel m39) Excel dà 1.487.537 | SPIEGATO |
| Riserva | 494.439 | 529.262 | -34.823 | ± 10.585; al minimo di Python (m41. Excel m39) Excel dà 528.125 | SPIEGATO |
| Deficit massimo | 960.098 | 956.619 | 3.479 | ± 19.132 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 39,00 | 41,00 | -2,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 53,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 49,00 | 49,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.508 | 3.628 | -119 | ± 879.83 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.393 | 3.516 | -122 | ± 381.35 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 3.026 | 2.945 | 81,78 | ± 294.47 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.939 | 1.921 | 18,40 | ± 192.08 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 724 | 728 | -3,39 | ± 72.79 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.493 | 2.495 | -2,29 | ± 789.07 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Volumi d'uso AI ×1,5

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 21.170 | 20.401 | 769 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 175.382 | 176.242 | -859 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 482.482 | 488.294 | -5.813 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 1.080.232 | 1.082.375 | -2.143 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 2.185.377 | 2.186.197 | -820 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 34.725 | 34.585 | 140 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 144.433 | 145.258 | -825 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 320.519 | 323.739 | -3.220 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 640.520 | 642.289 | -1.768 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 1.211.418 | 1.211.852 | -434 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -438.568 | -439.199 | 630 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -423.809 | -423.843 | 34,04 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -380.528 | -378.142 | -2.386 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -305.559 | -305.240 | -319 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 31.947 | 32.350 | -403 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -438.568 | -439.199 | 630 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -423.809 | -423.843 | 34,04 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -381.049 | -378.668 | -2.381 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -305.826 | -305.514 | -312 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 26.489 | 26.876 | -387 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 55.710 | 53.318 | 2.392 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 280.440 | 285.378 | -4.938 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 711.489 | 718.131 | -6.642 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.559.085 | 1.561.228 | -2.142 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 3.027.855 | 3.032.837 | -4.983 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -385.635 | -387.936 | 2.301 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -714.003 | -712.104 | -1.899 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -932.252 | -928.000 | -4.252 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -978.282 | -974.945 | -3.337 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -547.087 | -540.071 | -7.016 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.613.298 | 1.612.467 | 831 | ± 32.249 | OK |
| Riserva | 615.842 | 617.499 | -1.657 | ± 12.350 | OK |
| Deficit massimo | 997.456 | 994.968 | 2.488 | ± 19.899 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 42,00 | 42,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 57,00 | 57,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 51,00 | 51,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.246 | 3.362 | -116 | ± 815.43 | OK |
| A1: payback economico | 31,00 | 30,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.136 | 3.254 | -118 | ± 352.90 | OK |
| A2: payback economico | 21,00 | 20,00 | 1,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.786 | 2.708 | 77,89 | ± 270.81 | OK |
| A3: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.776 | 1.758 | 17,33 | ± 175.83 | OK |
| A4: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 662 | 666 | -3,15 | ± 66.55 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.276 | 2.266 | 10,51 | ± 716.52 | OK |
| ex piloti: payback economico | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Compensi founder 5.000 €/mese

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 929.579 | -316 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -509.611 | -510.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -489.524 | -489.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -435.779 | -433.150 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -340.407 | -339.943 | -464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 35.165 | 35.610 | -445 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -509.611 | -510.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -489.524 | -489.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -436.307 | -433.683 | -2.624 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -340.676 | -340.219 | -457 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 26.773 | 27.201 | -427 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -454.490 | -456.801 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -848.842 | -846.928 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -1.123.435 | -1.118.931 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.206.282 | -1.202.529 | -3.754 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -774.777 | -767.313 | -7.464 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 2.019.399 | 2.019.836 | -437 | ± 40.397 | OK |
| Riserva | 803.395 | 804.058 | -663 | ± 16.081 | OK |
| Deficit massimo | 1.216.004 | 1.215.778 | 226 | ± 24.316 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 49,00 | 49,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 57,00 | 57,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 51,00 | 51,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.366 | 3.488 | -122 | ± 378.31 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.984 | 2.904 | 80,90 | ± 290.35 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.904 | 1.886 | 18,17 | ± 188.55 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 711 | 714 | -3,34 | ± 71.42 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Sviluppo interamente esterno

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 929.579 | -316 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -528.297 | -528.942 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -496.805 | -496.795 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -443.061 | -440.432 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -347.688 | -347.224 | -464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 27.883 | 28.328 | -445 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -528.297 | -528.942 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -496.805 | -496.795 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -443.061 | -440.432 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -347.688 | -347.224 | -464 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 22.584 | 23.011 | -427 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -532.636 | -534.947 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -995.387 | -993.473 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -1.285.051 | -1.280.051 | -5.000 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.275.175 | -1.271.409 | -3.765 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -859.469 | -851.994 | -7.476 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.880.589 | 1.878.307 | 2.282 | ± 37.566 | OK |
| Riserva | 557.074 | 558.438 | -1.364 | ± 11.169 | OK |
| Deficit massimo | 1.323.515 | 1.319.869 | 3.646 | ± 26.397 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 41,00 | 41,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 57,00 | 57,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 48,00 | 48,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.366 | 3.488 | -122 | ± 378.31 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.984 | 2.904 | 80,90 | ± 290.35 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.904 | 1.886 | 18,17 | ± 188.55 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 711 | 714 | -3,34 | ± 71.42 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Referral disattivato

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 249 | -1,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 533 | -1,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 992 | -2,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 17.006 | 17.088 | -81,57 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 41.559 | 41.207 | 352 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 89.377 | 89.178 | 199 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 166.505 | 167.053 | -548 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 160.520 | 157.871 | 2.649 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 442.094 | 438.809 | 3.285 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 988.620 | 985.820 | 2.800 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.999.653 | 2.003.900 | -4.247 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 121.187 | 268 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 257.618 | 322 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 500.116 | 841 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 930.019 | -756 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -438.511 | -439.156 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -418.612 | -421.021 | 2.409 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -364.061 | -367.158 | 3.097 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -269.512 | -271.489 | 1.977 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 115.190 | 118.600 | -3.410 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -438.511 | -439.156 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -418.612 | -421.021 | 2.409 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.586 | -367.668 | 3.082 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -269.781 | -271.750 | 1.969 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 106.486 | 109.763 | -3.277 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 264.749 | 264.235 | 514 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 666.840 | 660.416 | 6.424 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.456.470 | 1.453.256 | 3.213 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.816.575 | 2.823.455 | -6.881 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -385.564 | -387.874 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -709.062 | -711.573 | 2.511 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -911.133 | -918.564 | 7.430 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -921.952 | -931.030 | 9.078 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -411.444 | -415.180 | 3.736 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.509.307 | 1.475.616 | 33.691 | ± 29.512; al minimo di Python (m39. Excel m41) Excel dà 1.467.399 | SPIEGATO |
| Riserva | 545.729 | 503.572 | 42.157 | ± 10.071; al minimo di Python (m39. Excel m41) Excel dà 504.658 | SPIEGATO |
| Deficit massimo | 963.578 | 972.044 | -8.466 | ± 19.441 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 41,00 | 39,00 | 2,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 53,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 49,00 | 50,00 | -1,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.797 | 2.797 | 0,00 | ± 678.26 | OK |
| A1: LTV B | 3.639 | 3.595 | 44,06 | ± 871.89 | OK |
| A1: payback economico | 27,00 | 28,00 | -1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 14,00 | 26,00 | -12,00 | ± 4 mesi; Excel all'età 14.0: 102% del CAC (età 13.0: 44%) | SPIEGATO |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.857 | 1.857 | -0,00 | ± 201.46 | OK |
| A2: LTV B | 3.466 | 3.363 | 103 | ± 364.80 | OK |
| A2: payback economico | 19,00 | 20,00 | -1,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.300 | 1.300 | 0,00 | ± 129.99 | OK |
| A3: LTV B | 3.064 | 3.029 | 34,61 | ± 302.95 | OK |
| A3: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.176 | 1.176 | -0,00 | ± 117.55 | OK |
| A4: LTV B | 1.938 | 1.950 | -12,32 | ± 195.03 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.101 | 1.101 | -0,00 | ± 110.11 | OK |
| A5: LTV B | 711 | 718 | -7,21 | ± 71.81 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.626 | 3.023 | -397 | ± 955.91 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Referral fino alla gratuità (premio = 12 mesi di canone al 100%, quota referral 30%)

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 533 | -1,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 992 | -2,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 14.921 | 15.753 | -832 | ± max(4.9% × valore; 500) | FUORI |
| MRR (fine anno) A3 | 36.956 | 37.380 | -424 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 79.922 | 82.325 | -2.403 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 148.131 | 151.122 | -2.991 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 152.918 | 154.942 | -2.024 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 398.835 | 406.357 | -7.522 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 903.668 | 920.768 | -17.100 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.830.487 | 1.865.198 | -34.710 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 121.945 | -489 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 259.748 | -1.808 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 503.216 | -2.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 933.561 | -4.298 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -435.811 | -436.456 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -416.914 | -415.436 | -1.478 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -388.519 | -383.055 | -5.464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -316.332 | -301.582 | -14.750 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | -7.405 | 22.571 | -29.976 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -435.811 | -436.456 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -416.914 | -415.436 | -1.478 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -388.961 | -383.511 | -5.450 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -316.573 | -301.839 | -14.735 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | -11.329 | 17.479 | -28.807 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 238.865 | 248.048 | -9.183 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 602.683 | 609.169 | -6.485 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.326.340 | 1.365.738 | -39.399 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.560.707 | 2.610.036 | -49.329 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -382.636 | -384.946 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -721.771 | -715.372 | -6.399 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -958.389 | -949.113 | -9.276 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -1.038.908 | -1.000.099 | -38.809 | ± max(2.0% × valore; 5.000) | FUORI |
| Cassa senza capitale (fine anno) A5 | -688.462 | -613.484 | -74.977 | ± max(2.0% × valore; 5.000) | FUORI |
| Capitale necessario K | 1.793.430 | 1.576.829 | 216.601 | ± 31.537; al minimo di Python (m42. Excel m49) Excel dà 1.583.939 | SPIEGATO |
| Riserva | 742.510 | 549.651 | 192.859 | ± 10.993; al minimo di Python (m42. Excel m49) Excel dà 548.257 | SPIEGATO |
| Deficit massimo | 1.050.920 | 1.027.179 | 23.741 | ± 20.544 | FUORI |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 49,00 | 42,00 | 7,00 | ± 2 mesi | FUORI |
| Pareggio EBITDA | 57,00 | 57,00 | 0,00 | ± 2 mesi | OK |
| Pareggio di cassa | 51,00 | 51,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.708 | 2.708 | 0,00 | ± 656.86 | OK |
| A1: LTV B | 2.315 | 2.650 | -335 | ± 642.65 | OK |
| A1: payback economico | 45,00 | 38,00 | 7,00 | ± 4 mesi; Excel all'età 38: 89% del CAC | FUORI |
| A1: payback di cassa | 38,00 | 26,00 | 12,00 | ± 4 mesi; Excel all'età 26: 95% del CAC | SPIEGATO |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.769 | 1.769 | -0,00 | ± 191.89 | OK |
| A2: LTV B | 2.561 | 2.724 | -164 | ± 295.51 | OK |
| A2: payback economico | 22,00 | 22,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.209 | 1.209 | -0,00 | ± 120.92 | OK |
| A3: LTV B | 2.475 | 2.493 | -18,11 | ± 249.28 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.086 | 1.086 | -0,00 | ± 108.60 | OK |
| A4: LTV B | 1.756 | 1.802 | -45,28 | ± 180.17 | OK |
| A4: payback economico | 10,00 | 10,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.011 | 1.011 | -0,00 | ± 101.11 | OK |
| A5: LTV B | 711 | 715 | -4,39 | ± 71.53 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 1.248 | 1.681 | -433 | ± 531.73 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |

## Capitale disponibile insufficiente (750.000 € al mese 1)

| Grandezza | Excel | Python | Differenza | Tolleranza | Esito |
|---|---:|---:|---:|---|---|
| Studi serviti (fine anno) A1 | 24,91 | 25,00 | -0,09 | ± max(10.0% × valore; 2) | OK |
| Studi serviti (fine anno) A2 | 101 | 103 | -1,90 | ± max(4.9% × valore; 2) | OK |
| Studi serviti (fine anno) A3 | 247 | 250 | -2,94 | ± max(3.2% × valore; 2) | OK |
| Studi serviti (fine anno) A4 | 531 | 534 | -2,66 | ± max(3.0% × valore; 2) | OK |
| Studi serviti (fine anno) A5 | 990 | 991 | -1,14 | ± max(3.0% × valore; 2) | OK |
| MRR (fine anno) A1 | 4.189 | 4.094 | 95,44 | ± max(10.0% × valore; 500) | OK |
| MRR (fine anno) A2 | 16.618 | 17.088 | -470 | ± max(4.9% × valore; 500) | OK |
| MRR (fine anno) A3 | 40.893 | 41.563 | -670 | ± max(3.2% × valore; 500) | OK |
| MRR (fine anno) A4 | 88.045 | 88.110 | -64,56 | ± max(3.0% × valore; 500) | OK |
| MRR (fine anno) A5 | 164.072 | 165.362 | -1.290 | ± max(3.0% × valore; 500) | OK |
| Ricavi A1 | 18.696 | 17.962 | 734 | ± max(10.0% × valore; 3.000) | OK |
| Ricavi A2 | 158.608 | 159.324 | -716 | ± max(4.9% × valore; 3.000) | OK |
| Ricavi A3 | 436.324 | 441.437 | -5.113 | ± max(3.2% × valore; 3.000) | OK |
| Ricavi A4 | 977.022 | 978.793 | -1.771 | ± max(3.0% × valore; 3.000) | OK |
| Ricavi A5 | 1.976.720 | 1.977.462 | -742 | ± max(3.0% × valore; 3.000) | OK |
| COGS A1 | 31.296 | 31.206 | 89,33 | ± max(10.0% × valore; 3.000) | OK |
| COGS A2 | 121.455 | 122.092 | -636 | ± max(4.9% × valore; 3.000) | OK |
| COGS A3 | 257.940 | 260.223 | -2.283 | ± max(3.2% × valore; 3.000) | OK |
| COGS A4 | 500.956 | 502.216 | -1.260 | ± max(3.0% × valore; 3.000) | OK |
| COGS A5 | 929.263 | 929.579 | -316 | ± max(3.0% × valore; 3.000) | OK |
| EBITDA A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A3 | -363.779 | -361.150 | -2.629 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A4 | -268.407 | -267.943 | -464 | ± max(6.0% × costi; 3.000) | OK |
| EBITDA A5 | 107.165 | 107.610 | -445 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A1 | -437.611 | -438.256 | 645 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A2 | -417.524 | -417.514 | -10,00 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A3 | -364.307 | -361.683 | -2.624 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A4 | -268.676 | -268.219 | -457 | ± max(6.0% × costi; 3.000) | OK |
| Risultato netto A5 | 98.773 | 99.201 | -427 | ± max(6.0% × costi; 3.000) | OK |
| Incassi A1 | 53.393 | 51.024 | 2.369 | ± max(10.0% × valore; 3.000) | OK |
| Incassi A2 | 262.236 | 267.075 | -4.839 | ± max(4.9% × valore; 3.000) | OK |
| Incassi A3 | 659.677 | 665.507 | -5.830 | ± max(3.2% × valore; 3.000) | OK |
| Incassi A4 | 1.442.096 | 1.443.707 | -1.610 | ± max(3.0% × valore; 3.000) | OK |
| Incassi A5 | 2.788.206 | 2.793.127 | -4.921 | ± max(3.0% × valore; 3.000) | OK |
| Cassa senza capitale (fine anno) A1 | -384.832 | -387.142 | 2.310 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A2 | -707.184 | -705.270 | -1.914 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A3 | -909.776 | -905.272 | -4.504 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A4 | -920.624 | -916.870 | -3.754 | ± max(2.0% × valore; 5.000) | OK |
| Cassa senza capitale (fine anno) A5 | -417.118 | -409.654 | -7.464 | ± max(2.0% × valore; 5.000) | OK |
| Capitale necessario K | 1.503.076 | 1.501.552 | 1.524 | ± 30.031 | OK |
| Riserva | 540.945 | 542.191 | -1.246 | ± 10.844 | OK |
| Deficit massimo | 962.131 | 959.361 | 2.770 | ± 19.187 | OK |
| Capitale aggiuntivo (modalità B) | 753.076 | 751.552 | 1.524 | ± 15.031 | OK |
| Mese di lancio | 8,00 | 8,00 | 0,00 | ± 0 mesi | OK |
| Mese del minimo di cassa | 41,00 | 41,00 | 0,00 | ± 2 mesi | OK |
| Pareggio EBITDA | 53,00 | 54,00 | -1,00 | ± 2 mesi | OK |
| Pareggio di cassa | 49,00 | 50,00 | -1,00 | ± 2 mesi | OK |
| Primo mese di cassa negativa (modalità B) | 26,00 | 26,00 | 0,00 | ± 2 mesi | OK |
| A1: studi iniziali | 17,00 | 17,00 | 0,00 | ± 1.00 | OK |
| A1: CAC B | 2.779 | 2.779 | 0,00 | ± 673.98 | OK |
| A1: LTV B | 3.494 | 3.612 | -118 | ± 876.02 | OK |
| A1: payback economico | 29,00 | 28,00 | 1,00 | ± 4 mesi | OK |
| A1: payback di cassa | 26,00 | 26,00 | 0,00 | ± 4 mesi | OK |
| A2: studi iniziali | 85,00 | 85,00 | 0,00 | ± 4.25 | OK |
| A2: CAC B | 1.826 | 1.826 | 0,00 | ± 198.01 | OK |
| A2: LTV B | 3.366 | 3.488 | -122 | ± 378.31 | OK |
| A2: payback economico | 19,00 | 19,00 | 0,00 | ± 4 mesi | OK |
| A2: payback di cassa | 14,00 | 14,00 | 0,00 | ± 4 mesi | OK |
| A3: studi iniziali | 172 | 172 | 0,00 | ± 8.60 | OK |
| A3: CAC B | 1.270 | 1.270 | 0,00 | ± 127.02 | OK |
| A3: LTV B | 2.984 | 2.904 | 80,90 | ± 290.35 | OK |
| A3: payback economico | 12,00 | 12,00 | 0,00 | ± 4 mesi | OK |
| A3: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A4: studi iniziali | 345 | 345 | 0,00 | ± 17.25 | OK |
| A4: CAC B | 1.146 | 1.146 | -0,00 | ± 114.60 | OK |
| A4: LTV B | 1.904 | 1.886 | 18,17 | ± 188.55 | OK |
| A4: payback economico | 11,00 | 11,00 | 0,00 | ± 4 mesi | OK |
| A4: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| A5: studi iniziali | 580 | 580 | 0,00 | ± 29.00 | OK |
| A5: CAC B | 1.071 | 1.071 | -0,00 | ± 107.11 | OK |
| A5: LTV B | 711 | 714 | -3,34 | ± 71.42 | OK |
| A5: payback economico | non raggiunto | non raggiunto | — | entrambi non raggiunti | OK |
| A5: payback di cassa | 2,00 | 2,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: studi iniziali | 10,00 | 10,00 | 0,00 | ± 1.00 | OK |
| ex piloti: CAC B | 718 | 718 | 0,00 | ± 226.99 | OK |
| ex piloti: LTV B | 2.488 | 2.491 | -2,42 | ± 787.64 | OK |
| ex piloti: payback economico | 13,00 | 13,00 | 0,00 | ± 4 mesi | OK |
| ex piloti: payback di cassa | 5,00 | 5,00 | 0,00 | ± 4 mesi | OK |
