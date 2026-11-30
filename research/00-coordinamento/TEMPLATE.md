# TEMPLATE — file standard di ogni filone

Ogni cartella `research/0X-*/` contiene tre file fissi più i deliverable del PLAN §5.

## SINTESI.md (massimo una pagina)

```markdown
# 0X — <nome filone> · SINTESI
**Versione:** vN · **Data:** AAAA-MM-GG · **Basi:** PLAN.md v2, ASSUNZIONI vN, SINTESI di <filoni a monte>

## Risposte (una riga per domanda chiave del PLAN §5)
1. ...

## Requisiti
| ID | Requisito | Fonte | MUST/SHOULD | Via (codice/infra/contratto/processo) | ⚖️ |
|---|---|---|---|---|---|

## Numeri per ASSUNZIONI.md (proposte di modifica)
| Parametro | Valore attuale | Valore proposto | Fonte |

## Input per i filoni a valle
- 0Y: ...

## Scadenze da aggiungere a SCADENZE.md
```

## REPORT.md
Analisi completa. Ogni affermazione normativa o di prezzo ha una fonte in `fonti.md`. Costi in € IVA esclusa, range minimo–massimo, separati tra una tantum e ricorrente, calcolati per gli scenari 10 / 50 / 200 / 1.000 studi e per i profili Medio (base) e Grande (stress).

## fonti.md
Per ogni fonte: titolo, ente, URL, data di consultazione.

## Regole
- Usare **solo** i numeri di `ASSUNZIONI.md`; proporre modifiche nella SINTESI.
- Non usare il prezzo per studio (solo filone 07) né dati sul capitale del fondatore (non presenti).
- Marcare con ⚖️ i punti che richiedono validazione legale o fiscale.
