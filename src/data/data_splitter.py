# Bagi baris menjadi train set dan test set. File ini belum mengubah URL jadi fitur.
# Output-nya dua tabel yang tetap punya index sumber. Rasio saat ini 80:20, ditentukan di config.

from sklearn.model_selection import train_test_split

def split_data(data, test_size, seed):
    """Kami membagi tabel URL dan label sebelum menghitung fitur.
    test_size=0.20 membuat 235.795 x 0,20 = 47.159 baris test; 188.636 sisanya train.
    stratify memakai label agar proporsi kelas pada kedua bagian mendekati data awal,
    bukan untuk membuat jumlah phishing dan legitimate sama. Pada run ini, train
    berisi 107.880 legitimate dan 80.756 phishing; test 26.970 dan 20.189.
    seed=42 membuat pembagian bisa diulang jika data dan urutannya sama.
    Outputnya dua tabel yang tetap menyimpan source_row dari dataset sumber.
    """
    # `stratify` menjaga proporsi kedua label tetap mirip, bukan bikin jumlah kelas jadi 50:50. Seed
    # tetap bikin hasil split bisa diulang pada data dan urutan baris yang sama. Split ini acak per
    # baris, bukan per domain.
    return train_test_split(data, test_size=test_size, stratify=data["label"], random_state=seed)
