# Baca CSV PhiUSIIL sebelum masuk ke split. Output-nya tabel dua kolom: `URL` dan `label`.
# Kolom lain nggak dibawa karena demo kita cuma punya teks URL, bukan source page atau statistik dataset.

import pandas as pd

def load_dataset(path, expected_rows):
    """Terima path CSV dan jumlah baris yang diharapkan. Balikin DataFrame URL dan label dengan source_row sebagai index, atau stop kalau datanya nggak cocok."""
    
    # `usecols` membatasi data yang dibaca. `keep_default_na=False` bikin URL kosong tetap kelihatan
    # sebagai string kosong, jadi bisa ditolak eksplisit.
    data = pd.read_csv(path, usecols=["URL", "label"], keep_default_na=False)

    # Cegah file yang baru terunduh sebagian dipakai sebagai dataset lengkap. Eksperimen ini
    # mengharapkan 235.795 baris.
    if len(data) != expected_rows:
        raise ValueError(f"Jumlah baris {len(data)}; seharusnya {expected_rows}.")
    
    # Label dari UCI: 0 = phishing, 1 = legitimate. Kalau salah satu kelas hilang atau ada URL
    # kosong, hentikan run daripada ngubah data diam-diam.
    if set(data["label"]) != {0, 1} or data["URL"].str.strip().eq("").any():
        raise ValueError("Label atau URL tidak sesuai kontrak dataset.")
    
    # `source_row` adalah index baris data (mulai dari 0, header nggak dihitung). Angka ini ikut ke
    # file prediksi supaya contoh salah klasifikasi bisa dilacak.
    data.index.name = "source_row"
    return data
