# Bagi baris menjadi train set dan test set. File ini belum mengubah URL jadi fitur.
# Output-nya dua tabel yang tetap punya index sumber. Rasio saat ini 80:20, ditentukan di config.

from sklearn.model_selection import train_test_split

def split_data(data, test_size, seed):
    """Terima tabel, test_size, dan seed. Balikin tabel train dan test dengan proporsi label yang mirip pada kedua set."""
    # `stratify` menjaga proporsi kedua label tetap mirip, bukan bikin jumlah kelas jadi 50:50. Seed
    # tetap bikin hasil split bisa diulang pada data dan urutan baris yang sama. Split ini acak per
    # baris, bukan per domain.
    return train_test_split(data, test_size=test_size, stratify=data["label"], random_state=seed)
