# Jalan setelah split. Fungsi ini menerima tabel train dan test, lalu mengembalikan X_train dan X_test.
# Di baseline ini preprocessing cuma feature extraction dari teks URL; nggak ada scaler, imputasi, atau statistik yang dihitung dari gabungan train dan test.

from .feature_extractor import transform_urls

def prepare_split(train, test):
    """Kami menerima dua tabel yang sudah dipisahkan: train dan test.
    Kami mengubah teks di kolom URL menjadi angka secara terpisah untuk masing-masing
    set. Label tidak ikut diubah menjadi fitur. Kami tidak memasang scaler, mengisi
    nilai kosong, atau menghitung statistik gabungan dari train dan test.
    Outputnya X_train dan X_test dengan nama serta urutan 18 fitur yang sama.
    """
    # Ekstrak fitur per URL secara terpisah. Kolom `label` nggak masuk ke fitur; train.py
    # meneruskannya secara terpisah saat `fit()` dan evaluasi.
    return transform_urls(train["URL"]), transform_urls(test["URL"])
