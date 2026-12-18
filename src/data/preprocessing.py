# Jalan setelah split. Fungsi ini menerima tabel train dan test, lalu mengembalikan X_train dan X_test.
# Di baseline ini preprocessing cuma feature extraction dari teks URL; nggak ada scaler, imputasi, atau statistik yang dihitung dari gabungan train dan test.

from .feature_extractor import transform_urls

def prepare_split(train, test):
    """Terima train/test yang sudah dipisah. Balikin X_train dan X_test berupa tabel fitur numerik; kolom label tidak ikut masuk."""
    # Ekstrak fitur per URL secara terpisah. Kolom `label` nggak masuk ke fitur; train.py
    # meneruskannya secara terpisah saat `fit()` dan evaluasi.
    return transform_urls(train["URL"]), transform_urls(test["URL"])
