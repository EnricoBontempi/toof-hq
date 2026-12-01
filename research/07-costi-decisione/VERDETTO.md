# 07 — Quadro numerico per il G3

**Data:** 2026-12-01 · **Numeri:** `model_07.py` → `MODELLO-COSTI.md` · **Dettaglio:** `SINTESI.md`, `REPORT.md` · € IVA esclusa

> Il file mantiene il nome previsto da `PLAN.md` §5, ma **non contiene un verdetto**. Riassume solo grandezze e relazioni input → output. La decisione al G3 resta al di fuori di questo filone.
> - Non contiene raccomandazioni né classifiche.
> - Non fa ipotesi su chi finanzia il progetto.
> - S1, S2 e S3 sono modalità di esecuzione, non di finanziamento.

1. **Una tantum de-duplicato fino a M2 (50 studi):**

   | Modalità | Importo |
   |---|---:|
   | Lean (founder + agenti AI) | 29.407,57 – 53.590,37 € |
   | Team (2,5–2,75 FTE) | 126.417,45 – 216.981,19 € |

   Voci esterne incomprimibili incluse: 19.458,33–37.645,83 € (Lean) · 22.416,67–54.166,67 € (Team).

2. **Ricorrenti a regime, Mix 74/20/6:**

   | Studi | Costo ricorrente €/studio/mese | Margine lordo |
   |---:|---:|---:|
   | 10 | 261,73 € | −90,9% |
   | 50 | 95,02 € | 34,6% |
   | 200 | 49,44 € | 61,4% |
   | 1.000 | 28,15 € | 75,3% |
   | 5.000 | 19,24 € | 81,8% |
   | 10.000 | 17,45 € | 83,2% |
   | 20.000 | 16,30 € | 84,1% |

   Il margine lordo è calcolato a 100 €/mese.

3. **Spazio residuo per Sales, Marketing, Supporto e G&A** (a 100 €/mese): −17.419 € (10 studi) · −15.312 € (50) · −4.515 € (200) · 50.684 € (1.000) · 370.611 € (5.000) · 777.304 € (10.000) · 1.595.798 € al mese (20.000).

4. **Break-even operativo N\*** (a 100 €/mese):

   | Struttura dei costi | N* |
   |---|---:|
   | Lean, founder non retribuito | 26 |
   | Lean, founder a 355 €/gg | 123 |
   | Team | 266 |

5. **Picco del fabbisogno di cassa a 48 mesi**, CAC commerciale 0 / 500 / 1.000 €, senza promo:

   | Modalità | Ritmo post-M2 | CAC 0 € | CAC 500 € | CAC 1.000 € |
   |---|---|---:|---:|---:|
   | S1 | 10 studi/mese | 40.989 € | 77.133 € | 152.867 € |
   | S1 | 40 studi/mese | 43.621 € | 163.702 € | 437.715 € |
   | S2 | 10 studi/mese | 466.820 € | 644.505 € | 844.505 € |
   | S2 | 40 studi/mese | 274.807 € | 514.597 € | 923.160 € |
   | S3 | 10 studi/mese | 371.117 € | 545.641 € | 730.641 € |
   | S3 | 40 studi/mese | 179.103 € | 419.907 € | 829.004 € |

   Griglia completa (10/20/40 studi/mese × CAC × promo): `SINTESI.md` §4 e `MODELLO-COSTI.md` §11.

6. **Input con l'effetto maggiore sul picco a 48 mesi** (variazione rispetto al caso base):

   | Input | S1 | S2 | S3 |
   |---|---:|---:|---:|
   | Esito MDR Classe IIa | +117.393 € | +123.472 € | +123.472 € |
   | Promo −50% anno 1 | +21.555 € | +178.026 € | +178.026 € |
   | Costo AI +30% | +935 € | +8.281 € | +8.282 € |
   | Churn 3% | +213 € | +5.417 € | +5.417 € |
