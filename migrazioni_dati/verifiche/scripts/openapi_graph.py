#!/usr/bin/env python3
"""Grafo delle entità di una specifica OpenAPI 3 (usato per l'API pubblica AlfaDocs).

Uso:  python3 -I openapi_graph.py SPEC.json [--key patient]

Riporta:
  - versione della specifica, numero di path e di schemi;
  - endpoint GET (lettura) e, per ciascuno, parametri di paginazione/filtro;
  - per ogni schema: campi che rimandano ad altri schemi ($ref) e campi il cui
    nome contiene la chiave indicata (default «patient»), cioè i collegamenti
    possibili verso il paziente;
  - campi di tipo file/binario o URL (indizio di allegati scaricabili).

Il risultato descrive l'API, non il backup né il contenuto reale dei dati.
"""
import json
import re
import sys


def ref_name(node):
    if isinstance(node, dict):
        if '$ref' in node:
            return node['$ref'].split('/')[-1]
        if node.get('type') == 'array':
            return ref_name(node.get('items', {}))
        for k in ('allOf', 'oneOf', 'anyOf'):
            if k in node:
                names = [ref_name(x) for x in node[k]]
                names = [n for n in names if n]
                if names:
                    return '|'.join(names)
    return None


def all_props(schemas, name, seen=None):
    """Campi di uno schema, compresi quelli ereditati via allOf/$ref."""
    seen = seen or set()
    if name in seen or name not in schemas:
        return {}
    seen.add(name)
    sch = schemas[name]
    out = dict(sch.get('properties', {}))
    for sub in sch.get('allOf', []):
        if '$ref' in sub:
            out.update(all_props(schemas, sub['$ref'].split('/')[-1], seen))
        out.update(sub.get('properties', {}))
    return out


def main():
    spec = json.load(open(sys.argv[1]))
    key = 'patient'
    if '--key' in sys.argv:
        key = sys.argv[sys.argv.index('--key') + 1].lower()
    schemas = spec.get('components', {}).get('schemas', {})
    paths = spec.get('paths', {})
    print(f"openapi: {spec.get('openapi')}  info.version: {spec.get('info', {}).get('version')}")
    print(f"paths: {len(paths)}  schemas: {len(schemas)}")

    print('\n## Endpoint GET')
    for p, ops in sorted(paths.items()):
        op = ops.get('get') if isinstance(ops, dict) else None
        if not op:
            continue
        params = [x.get('name', ref_name(x) or '?') for x in op.get('parameters', []) + ops.get('parameters', [])]
        print(f"GET {p}  params: {', '.join(params) or '-'}")

    print(f'\n## Schemi: riferimenti e campi «{key}»')
    for name, sch in sorted(schemas.items()):
        props = all_props(schemas, name)
        refs, keyed, files = [], [], []
        for f, d in props.items():
            r = ref_name(d)
            if r:
                refs.append(f'{f}->{r}')
            if key in f.lower():
                keyed.append(f)
            if isinstance(d, dict) and (d.get('format') in ('binary', 'byte', 'uri') or re.search(r'url|file|path', f, re.I)):
                files.append(f)
        if refs or keyed or files or name.endswith('Item'):
            print(f"{name} ({len(props)} campi): refs[{', '.join(refs)}] {key}[{', '.join(keyed)}] file/url[{', '.join(files)}]")


if __name__ == '__main__':
    main()
