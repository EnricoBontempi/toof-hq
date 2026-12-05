#!/usr/bin/env python3
"""Ispezione statica di un file database Firebird/InterBase (.fdb/.gdb).

Legge solo i byte del file: non usa né esegue il motore Firebird.
Uso:  python3 -I fdb_inspect.py FILE.FDB [--strings N]

Che cosa riporta:
  - page size e versione ODS (On-Disk Structure) dalla pagina di header;
  - per ogni relazione (tabella) utente: numero di pagine dati e numero
    approssimativo di record primari (slot non vuoti, esclusi frammenti,
    blob, versioni delta e record cancellati);
  - nome della tabella, ricavato in modo euristico dai record di
    RDB$RELATIONS (relation id 6);
  - con --strings N: le prime N stringhe stampabili (>= 4 caratteri)
    trovate nei record di ogni tabella utente, per capire se il file
    contiene dati dimostrativi.

Limiti: il layout dei record non viene decodificato campo per campo
(richiederebbe RDB$FORMATS); i conteggi sono indicativi; i blob su pagine
separate non sono letti. Testato su ODS 10 (InterBase 6/Firebird 1.x) e
ODS 11 (Firebird 2.x). ODS 12+ non verificato.
"""
import re
import struct
import sys
from collections import defaultdict

PAGE_DATA = 5
RHD_DELETED, RHD_CHAIN, RHD_FRAGMENT, RHD_INCOMPLETE, RHD_BLOB, RHD_DELTA = 1, 2, 4, 8, 16, 32
RELATION_RDB_RELATIONS = 6


def rle_decompress(buf):
    out = bytearray()
    i = 0
    n = len(buf)
    while i < n:
        c = buf[i] if buf[i] < 128 else buf[i] - 256
        i += 1
        if c > 0:
            out += buf[i:i + c]
            i += c
        elif c < 0:
            if i < n:
                out += bytes([buf[i]]) * (-c)
            i += 1
    return bytes(out)


def iter_records(data, page_size):
    for p in range(len(data) // page_size):
        pg = data[p * page_size:(p + 1) * page_size]
        if pg[0] != PAGE_DATA:
            continue
        rel, cnt = struct.unpack_from('<HH', pg, 20)
        for k in range(cnt):
            off, ln = struct.unpack_from('<HH', pg, 24 + 4 * k)
            if not off or not ln or off + ln > page_size:
                continue
            yield p, rel, pg[off:off + ln]


def main():
    path = sys.argv[1]
    nstr = 0
    if '--strings' in sys.argv:
        nstr = int(sys.argv[sys.argv.index('--strings') + 1])
    data = open(path, 'rb').read()
    page_size, ods = struct.unpack_from('<HH', data, 16)
    print(f'file: {path}')
    print(f'size_bytes: {len(data)}  page_size: {page_size}  ods_raw: {ods:#06x}  ods_major: {ods & 0x7fff}')

    pages = defaultdict(set)
    recs = defaultdict(int)
    strings = defaultdict(list)
    names = {}
    for p, rel, raw in iter_records(data, page_size):
        pages[rel].add(p)
        if len(raw) < 13:
            continue
        flags = struct.unpack_from('<H', raw, 10)[0]
        if flags & (RHD_BLOB | RHD_FRAGMENT | RHD_DELTA | RHD_DELETED):
            continue
        hdr = 22 if flags & RHD_INCOMPLETE else 13
        body = rle_decompress(raw[hdr:])
        recs[rel] += 1
        if rel == RELATION_RDB_RELATIONS:
            m = re.search(rb'([A-Z][A-Z0-9_$]{1,30}) {2,}', body)
            if m:
                name = m.group(1).decode()
                # Nel layout osservato (ODS 10/11) il nome è preceduto da cinque
                # smallint: RELATION_ID, SYSTEM_FLAG, DBKEY_LENGTH, FORMAT, FIELD_ID.
                off = m.start() - 10
                if off >= 0 and not name.startswith(('RDB$', 'MON$')):
                    v = struct.unpack_from('<h', body, off)[0]
                    if 128 <= v < 32768:
                        names[v] = name
        elif rel >= 128 and len(strings[rel]) < nstr:
            for s in re.findall(rb'[\x20-\x7e\xc0-\xff]{4,}', body):
                s = s.decode('latin-1').strip()
                if len(s) >= 4 and len(strings[rel]) < nstr:
                    strings[rel].append(s)

    user = sorted(r for r in pages if r >= 128)
    print(f'user_relations_with_data_pages: {len(user)}')
    print('relation_id\tname(euristico)\tdata_pages\tprimary_records~')
    for r in user:
        print(f'{r}\t{names.get(r, "?")}\t{len(pages[r])}\t{recs[r]}')
    empty = sorted(set(names) - set(user))
    print(f'user_relations_without_data_pages: {len(empty)}')
    print('  ' + ', '.join(names[r] for r in empty))
    if nstr:
        for r in user:
            if strings[r]:
                print(f'--- strings {r} {names.get(r, "?")}: ' + ' | '.join(strings[r]))


if __name__ == '__main__':
    main()
