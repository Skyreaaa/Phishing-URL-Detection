# Orkestrasi satu run: load dataset -> split -> ekstrak fitur -> fit -> predict -> simpan hasil.
# Dengan config sekarang, cuma ada split 80:20. Metrik dihitung dari test set; file ini nggak memilih hyperparameter berdasarkan skor test.

import hashlib
import json

import joblib
import pandas as pd
import sklearn

from src.data.dataset_loader import load_dataset
from src.data.data_splitter import split_data
from src.data.preprocessing import prepare_split
from src.evaluation.metrics import summarize
from src.evaluation.report import make_report
from .random_forest import create_model

def run(config, output):
    """Kami menerima konfigurasi dan path folder hasil yang belum ada.
    Urutannya: buka dan validasi CSV, catat hash SHA-256 untuk mengenali data sumber,
    split per baris, lalu hitung fitur train dan test secara terpisah. Kami cek
    jumlah baris tetap sama dan tidak ada source_row yang masuk kedua set.
    fit() hanya menerima X_train dan label train. Setelah fit selesai, predict()
    menghasilkan kelas setiap baris test. Label asli test baru dipakai untuk
    menghitung metrik. Kolom probabilitas phishing dicari lewat classes_, bukan
    dengan mengasumsikan letak kolomnya.
    Kami menyimpan split, model, prediksi test, dan metrik, lalu membuat laporannya.
    Evaluasi train dari model tersimpan dijalankan lewat modul train_report.
    """
    # Ambil lokasi CSV dan jumlah baris dari config agar file yang dipakai jelas dan file parsial
    # nggak lolos.
    path = config["dataset"]["path"]
    data = load_dataset(path, config["dataset"]["expected_rows"])
    # Hash SHA-256 mengidentifikasi versi file CSV yang dipakai, tanpa perlu menyalin URL mentah ke
    # laporan.
    with open(path, "rb") as source:
        source_hash = hashlib.file_digest(source, "sha256").hexdigest()
    # Setiap run punya folder output sendiri. `exist_ok=False` mencegah hasil run sebelumnya
    # ketimpa.
    output.mkdir(parents=True, exist_ok=False)
    print(f"Dataset siap: {len(data):,} baris. | Folder hasil: {output.resolve()}".replace(chr(10), " | "), flush=True)
    # Loop mengikuti daftar rasio dari config. Nilai 0.20 artinya 20% test, sisanya train.
    for test_size in config["splitting"]["test_sizes"]:
        percentage = round(100 * test_size)
        folder = output / f"{100-percentage}_{percentage}"
        folder.mkdir()
        train, test = split_data(data, test_size, config["splitting"]["random_state"])
        # Cek index baris: nggak ada baris yang hilang atau berada di kedua set. Ini belum menjamin
        # satu domain nggak muncul di kedua set.
        if len(train) + len(test) != len(data) or not train.index.intersection(test.index).empty:
            raise RuntimeError("Split kehilangan baris atau indeks train dan test tumpang tindih.")
        # URL baru diubah jadi fitur setelah split. Train dan test memakai fungsi yang sama, tapi
        # nggak saling berbagi label atau statistik.
        x_train, x_test = prepare_split(train, test)
        print(f"[{folder.name}] Data siap: {len(train):,} train, {len(test):,} test, {x_train.shape[1]} fitur.", flush=True)
        # Buat classifier dari config. Pada titik ini belum ada pohon yang belajar dari data.
        classifier = create_model(config["model"])
        print(f"[{folder.name}] Melatih {config['model']['n_estimators']} pohon Random Forest...", flush=True)
        # `fit()` membangun semua pohon dari fitur train dan label train. Test set nggak masuk ke
        # fungsi ini.
        classifier.fit(x_train, train["label"])
        print(f"[{folder.name}] Training selesai. Menguji model dan menyimpan hasil...", flush=True)
        # `predict()` menghasilkan satu label per baris test tanpa melihat label aslinya. Label asli
        # dibandingkan nanti saat hitung metrik.
        predicted = classifier.predict(x_test)
        # `predict_proba()` punya satu kolom per kelas. Cari posisi label 0 lewat `classes_`, jangan
        # anggap urutan kolom selalu sama.
        phishing_index = list(classifier.classes_).index(0)
        # Simpan nomor baris sumber, label asli, label prediksi, dan perkiraan probabilitas phishing
        # untuk analisis error.
        pd.DataFrame({
            "source_row": test.index.to_numpy(), "actual_label": test["label"].to_numpy(),
            "predicted_label": predicted, "estimated_phishing_probability": classifier.predict_proba(x_test)[:, phishing_index],
        }).to_csv(folder / "test_predictions.csv", index=False)
        # Simpan data split buat reproduksi dan lampiran tugas. File ini berisi teks URL; jangan
        # buka tautannya.
        train.to_csv(folder / "train.csv")
        test.to_csv(folder / "test.csv")
        # Joblib menyimpan model yang udah jadi supaya mode `predict` bisa langsung dipakai tanpa
        # fit ulang.
        joblib.dump(classifier, folder / "model.joblib", compress=3)
        # Gabungkan ukuran split, daftar fitur, config, dan metrik test ke JSON. Pakai file ini saat
        # memasukkan angka ke slide atau poster.
        report = {
            "dataset_sha256": source_hash, "rows": len(data),
            "train_rows": len(train), "test_rows": len(test),
            "feature_count": x_train.shape[1], "features": list(x_train.columns),
            "labels": {"0": "phishing", "1": "legitimate"},
            "sklearn_version": sklearn.__version__, "config": config,
            **summarize(test["label"], predicted),
        }
        (folder / "metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        # Bikin gambar dan ringkasan dari prediksi test yang barusan disimpan.
        make_report(folder)
        print(f"{folder.name}: train={len(train)}, test={len(test)}, accuracy={report['accuracy']:.4f}, F1 phishing={report['f1_phishing']:.4f}", flush=True)
