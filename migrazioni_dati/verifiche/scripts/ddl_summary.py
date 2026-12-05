#!/usr/bin/env python3
"""Riassunto di uno script DDL SQL (tabelle, numero di colonne, chiavi esterne).

Uso:  python3 -I ddl_summary.py SCRIPT.sql [--cols]
Con --cols elenca anche i nomi delle colonne. Funziona su DDL in stile
Firebird/InterBase (CREATE TABLE ...; ALTER TABLE ... FOREIGN KEY ... REFERENCES).
"""
import re
import sys


def main():
    s = open(sys.argv[1], encoding='latin-1').read().replace('\r', '')
    show = '--cols' in sys.argv
    tables = {}
    for m in re.finditer(r'CREATE TABLE (\w+)\s*\((.*?)\);', s, re.S):
        cols = []
        for line in m.group(2).split('\n'):
            line = line.strip()
            if line and not line.startswith(('PRIMARY', 'CONSTRAINT', '/*', 'UNIQUE', 'FOREIGN')):
                cols.append(line.split()[0].rstrip(','))
        tables[m.group(1)] = cols
    print(f'tabelle: {len(tables)}')
    for t, cols in tables.items():
        print(f'{t}\t{len(cols)}' + (f'\t{" ".join(cols)}' if show else ''))
    fks = re.findall(r'ALTER TABLE (\w+) ADD\s+(?:CONSTRAINT\s+\w+\s+)?FOREIGN\s+KEY\s*\(([^)]*)\)\s*REFERENCES\s*(\w+)', s, re.S)
    print(f'chiavi esterne: {len(fks)}')
    for t, c, r in fks:
        flag = '' if r in tables else '  <-- tabella riferita assente nello script'
        print(f'{t}({c.replace(" ", "")}) -> {r}{flag}')
    for kw in ('CREATE VIEW', 'CREATE PROCEDURE', 'CREATE TRIGGER', 'CREATE GENERATOR'):
        print(f'{kw.lower()}: {len(re.findall(kw, s))}')


if __name__ == '__main__':
    main()
