# Ubah satu teks URL menjadi 18 fitur angka yang bisa dipakai model.
# Fungsi yang sama dipakai saat train, test, dan predict supaya arti dan urutan kolom nggak berubah. File ini nggak membuat request ke URL yang diperiksa.

import ipaddress
from urllib.parse import urlsplit

import pandas as pd

def extract_url_features(raw):
    """Kami menerima satu URL sebagai teks dan mengembalikan satu baris berisi 18 angka.
    Kami buang spasi di ujung, lalu pisahkan hostname, path, dan query. Dari
    https://example.test/demo?id=12, panjang URL = 8 + 12 + 5 + 1 + 5 = 31.
    Digitnya 2 (1 dan 2); ada 22 huruf, jadi letter_ratio = 22/31 = 0,709677.
    Path /demo punya satu segmen. Query id=12 panjangnya 5, maka has_query=1.
    Awalan HTTPS eksplisit memberi 1; hostname example.test bukan IP, jadi 0.
    Kalau parsing gagal, hostname/path/query kosong, tapi hitungan teks tetap jalan.
    Kami tidak membuka URL, menjalankan DNS lookup, atau membaca isi halaman.
    """
    url = raw.strip()

    # Kalau URL nggak punya skema, tambahin `//` hanya untuk parsing host. Panjang dan hitungan
    # karakter tetap menggunakan teks asli setelah spasi ujung dibuang.
    parseable = url if "://" in url or url.startswith("//") else "//" + url
    try:
        parts = urlsplit(parseable)
        host = (parts.hostname or "").rstrip(".")
        path, query = parts.path, parts.query

    # Kalau parser gagal, panjang URL dan fitur karakter masih bisa dihitung. Host, path, dan query
    # diisi kosong; ini bukan berarti URL tersebut aman atau valid.
    except ValueError:
        host, path, query = "", "", ""

    # Cek bentuk host dengan parser alamat IP. Nggak ada DNS lookup, request HTTP, atau pembukaan
    # halaman.
    try:
        ipaddress.ip_address(host)
        uses_ip = 1
    except ValueError:
        uses_ip = 0

    # Kelompok fitur: ukuran URL/host/path/query, jumlah atau rasio karakter, bentuk path/query,
    # HTTPS eksplisit, dan apakah host berupa IP. HTTPS hanya satu sinyal, bukan bukti URL aman.
    return {
        "url_length": len(url), "hostname_length": len(host),
        "path_length": len(path), "query_length": len(query),
        "digit_count": sum(c in "0123456789" for c in url),
        "letter_ratio": sum(c.isalpha() for c in url) / max(1, len(url)),
        "dot_count": url.count("."), "hyphen_count": url.count("-"),
        "underscore_count": url.count("_"), "at_count": url.count("@"),
        "percent_count": url.count("%"), "equals_count": url.count("="),
        "ampersand_count": url.count("&"), "hostname_dot_count": host.count("."),
        "path_segments": sum(bool(p) for p in path.split("/")),
        "has_query": int(bool(query)), "explicit_https": int(url.lower().startswith("https://")),
        "hostname_is_ip": uses_ip,
    }

def transform_urls(urls):
    """Kami menerima kumpulan teks URL dan memakai extract_url_features() per URL.
    Kami menyusun hasilnya menjadi tabel: satu baris untuk satu URL dan satu kolom
    untuk setiap fitur. Train, test, dan predict memakai kolom dalam urutan yang sama.
    Fungsi ini tidak memakai label dan tidak mengubah model.
    """
    
    # Setiap dictionary jadi satu baris. Nama fitur jadi kolom; urutannya konsisten karena semua
    # baris dibuat dari `extract_url_features()`.
    return pd.DataFrame.from_records(extract_url_features(url) for url in urls)
