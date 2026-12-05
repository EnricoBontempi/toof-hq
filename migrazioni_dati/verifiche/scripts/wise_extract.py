#!/usr/bin/env python3
"""Estrazione statica dei file contenuti in un installer Wise (Windows).

Non esegue l'installer. Scorre l'overlay del file PE e cerca stream deflate
seguiti dal CRC32 del contenuto: ogni stream con CRC corretto viene salvato
come fXXXXX_<offset>.bin. I nomi originali non vengono ricostruiti: si
identificano dal contenuto (file magic) e dallo script Wise, che compare tra
i primi file estratti e contiene i percorsi di installazione in chiaro.

Uso:  python3 -I wise_extract.py INSTALLER.EXE CARTELLA_VUOTA
"""
import struct
import sys
import zlib


def overlay_start(data):
    pe = struct.unpack_from('<I', data, 0x3c)[0]
    nsec = struct.unpack_from('<H', data, pe + 6)[0]
    optsz = struct.unpack_from('<H', data, pe + 20)[0]
    sec = pe + 24 + optsz
    return max(sum(struct.unpack_from('<II', data, sec + 40 * i + 16)) for i in range(nsec))


def try_inflate(mv, p, n):
    d = zlib.decompressobj(-15)
    out, q = [], p
    try:
        while q < n:
            chunk = mv[q:q + 65536]
            out.append(d.decompress(chunk))
            if d.eof:
                return b''.join(out), q + len(chunk) - len(d.unused_data)
            q += len(chunk)
            if q - p > 65536 and not any(out):
                return None
    except zlib.error:
        return None
    return None


def main():
    data = open(sys.argv[1], 'rb').read()
    mv, n = memoryview(data), len(data)
    pos, count = overlay_start(data), 0
    while pos < n - 8:
        r = try_inflate(mv, pos, n)
        if r:
            out, q = r
            if out and q + 4 <= n and struct.unpack_from('<I', data, q)[0] == (zlib.crc32(out) & 0xffffffff):
                with open(f'{sys.argv[2]}/f{count:05d}_{pos}.bin', 'wb') as fh:
                    fh.write(out)
                count += 1
                pos = q + 4
                continue
        pos += 1
    print('file estratti (CRC verificato):', count)


if __name__ == '__main__':
    main()
