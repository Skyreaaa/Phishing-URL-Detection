# Bikin instance `RandomForestClassifier` dari setting di `config.yaml`. File ini belum menjalankan training.
# Implementasi pembentukan pohonnya ada di scikit-learn. Model baru belajar ketika `train.py` memanggil `fit()` dengan X_train dan label train.

from sklearn.ensemble import RandomForestClassifier

def create_model(config):
    """Terima dictionary parameter model. Balikin RandomForestClassifier yang belum di-fit."""
    
    # Contoh ini pakai nilai yang ada di config.yaml sekarang.
    # n_estimators=100: bikin 100 decision tree dan gabungkan prediksinya.
    #
    # max_depth=20: satu jalur dari root sampai leaf boleh melewati maksimal 20 split. Root
    # mulai di depth 0. Ini bukan batas total 20 split untuk satu pohon.
    #
    # min_samples_leaf=2: satu split tidak boleh bikin anak node berisi kurang dari 2 baris
    # train dalam pohon itu. Pembagian 1+9 ditolak; 2+8 boleh dipertimbangkan. Leaf adalah node
    # akhir, dan boleh berisi lebih dari 2 baris.
    #
    # max_features="sqrt": dari 18 fitur, jatah awal kandidat tiap node adalah 4 (akar 18
    # dibulatkan ke bawah). Kandidat dipilih acak per node. Ini bukan batas 4 fitur untuk
    # seluruh model.
    #
    # criterion="gini": bandingkan kandidat split berdasarkan campuran kelas di kedua sisi,
    # dengan bobot sesuai jumlah baris di tiap sisi.
    #
    # bootstrap=True: tiap pohon dapat sampel acak dari train set. Satu baris bisa terambil
    # berulang dan baris lain bisa tidak terambil.
    #
    # random_state=42: pakai angka ini untuk mengulang pengacakan dengan seed yang sama. Angka
    # 42 bukan skor atau ambang.
    #
    # n_jobs=2: minta scikit-learn mengerjakan pohon dengan 2 worker. Ini bukan batas 2% CPU.
    #
    # **config meneruskan dictionary jadi argumen bernama, misalnya max_depth=20.
    #
    return RandomForestClassifier(**config)
