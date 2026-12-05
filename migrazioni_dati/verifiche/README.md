# Verifiche del passo 4: materiale riproducibile

Riferimento: [`../04_verifiche.md`](../04_verifiche.md).
Qui ci sono **solo** script di ispezione e output sintetici (struttura e conteggi). Mancano di proposito:
- gli installer e gli archivi, che si riscaricano dalle fonti sotto;
- i dati dimostrativi dei fornitori: nomi, telefoni, codici;
- gli script DDL integrali di terzi.

## Regole di esecuzione

- Nessun programma dei fornitori va eseguito. Gli installer si **estraggono**, non si avviano.
- Ogni download va in una cartella nuova e vuota, separata dagli script.
- Gli script Python si lanciano con `python3 -I` e ricevono i percorsi come argomenti.
- Nessuna dipendenza esterna, salvo `innoextract` e `mdbtools`, dai repository della distribuzione.

## Script

| Script | Che cosa fa | Limiti |
|---|---|---|
| [`scripts/fdb_inspect.py`](scripts/fdb_inspect.py) | Legge i byte di un file Firebird/InterBase. Riporta page size, ODS, tabelle utente con pagine dati e conteggio approssimativo dei record. Con `--strings N`, stampa le stringhe dei record | Non decodifica i campi; conteggi indicativi; testato su ODS 10 e 11 |
| [`scripts/ddl_summary.py`](scripts/ddl_summary.py) | Riassume uno script DDL: tabelle, colonne, chiavi esterne (con segnalazione delle tabelle riferite assenti), viste, procedure, trigger | Sintassi Firebird/InterBase |
| [`scripts/wise_extract.py`](scripts/wise_extract.py) | Estrae i file di un installer Wise cercando gli stream deflate con CRC32 corretto | Non ricostruisce i nomi: si identificano dal contenuto e dallo script Wise |
| [`scripts/openapi_graph.py`](scripts/openapi_graph.py) | Grafo di una specifica OpenAPI 3: endpoint GET, riferimenti fra schemi, campi «patient», campi file/URL | Descrive l'API, non i dati né il backup |

## Riproduzione

### V1 — Studio D (CAES)

```bash
mkdir -p dl/studiod x/studiod
curl -L -o dl/studiod/StudioD_Setup_locale.exe https://www.caes.it/ftp_caes/StudioD/StudioD_Setup_locale.exe
sha256sum dl/studiod/StudioD_Setup_locale.exe   # d8f6d059a496f2a65fb98ae15dd3db2f6f9469fbb3f4bf94baa5eb6afa8a1960 (2026-12-05)
innoextract -l dl/studiod/StudioD_Setup_locale.exe
innoextract -q -d x/studiod -I app/database -I app/file.fdb -I app/newGdbFile.txt -I app/newGdbAgenda.txt dl/studiod/StudioD_Setup_locale.exe
python3 -I scripts/fdb_inspect.py x/studiod/app/database/PAZIENTI.FDB
python3 -I scripts/ddl_summary.py x/studiod/app/newGdbFile.txt --cols
```

Output: [`output/caes_studiod_fdb_inspect.txt`](output/caes_studiod_fdb_inspect.txt), [`output/caes_studiod_ddl_newGdbFile.txt`](output/caes_studiod_ddl_newGdbFile.txt), [`output/caes_studiod_ddl_newGdbAgenda.txt`](output/caes_studiod_ddl_newGdbAgenda.txt).

### V2 — Horizon Blue (CAES)

`https://www.caes.it/ftp_caes/HorizonBlue/HOSetup2.exe` (2026-12-05: 212.839.104 byte, sha256 `241f95d52abbcf3e377cd769d3b9ffb30ac29426bce7b40f561b2c9110858e6f`). Il formato Inno Setup 6.7.0 non è supportato da `innoextract` 1.9. Serve una versione più recente dello strumento, oppure una macchina virtuale isolata.

### V3 — ConfiDent Full 9

Il link si trova nella pagina `https://mlsw.com/confident/download-confident-link/`, menu «Scegli la versione» → «ConfiDent Full», un file su Google Drive. Il download diretto passa da `drive.usercontent.google.com/download?id=<id>&export=download&confirm=t`.

```bash
sha256sum CONFIDENT-FULL-9.EXE   # 039320cf8bfe5f46bcca883b7effa1715a02d609890c009dabc49c639aa9e18c (2026-12-05)
mkdir -p x/confident && python3 -I scripts/wise_extract.py CONFIDENT-FULL-9.EXE x/confident
# database Access: magic "Standard Jet DB" ai byte 4-19
for f in x/confident/*.bin; do head -c 19 "$f" | tail -c 15 | grep -q 'Standard Jet DB' && echo "$f"; done
mdb-tables -1 <file.bin>; mdb-count <file.bin> <tabella>; mdb-schema --no-indexes <file.bin>
```

Output: [`output/confident_full9_mdb.txt`](output/confident_full9_mdb.txt).

### V4 — AlfaDocs API

La specifica OpenAPI è incorporata nella pagina `https://app.alfadocs.com/api.html`, come oggetto JSON che contiene `"openapi"`. Va estratta in `spec.json`, poi:

```bash
python3 -I scripts/openapi_graph.py spec.json
```

Output: [`output/alfadocs_openapi_graph.txt`](output/alfadocs_openapi_graph.txt).
