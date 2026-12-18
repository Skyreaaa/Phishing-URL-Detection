# UAS AI — Deteksi URL Phishing dengan Random Forest

Project klasifikasi URL phishing menggunakan Python dan scikit-learn. Dataset tabular [PhiUSIIL dari UCI](https://archive.ics.uci.edu/dataset/967/phiusil-phishing-url-dataset), dengan label 0 = phishing, 1 = legitimate. Dataset digunakan sebagai teks, tanpa membuka URL.

## Jalankan dari terminal VS Code (PowerShell)

    py -3.13 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    .\.venv\Scripts\python.exe -m unittest discover -s tests -v
    .\scripts\get_dataset.ps1
    .\.venv\Scripts\python.exe main.py train
    .\.venv\Scripts\python.exe main.py predict --model outputs/<run>/80_20/model.joblib --url "https://example.test/demo"

Jika venv sudah tersedia, cukup jalankan tes atau prediksi. Dataset resmi harus diekstrak ke jalur yang ditentukan di config.yaml. Jangan membuka URL di dataset. Catat versi paket, konfigurasi, dan file keluaran untuk reproduksibilitas.

## Alur dan pembagian tim

1. Data: baca URL dan label, split 80:20 dengan proporsi kelas yang dijaga, baru ekstraksi fitur.
2. Model: Random Forest dengan Gini, parameter di config.yaml.
3. Evaluasi/demo: akurasi, precision/recall/F1 untuk phishing, confusion matrix, dan prediksi URL contoh.

Fitur hanya berasal dari teks URL, tidak dari HTML, identitas domain mentah, atau statistik label dataset. Skrip evaluasi menyimpan model, prediksi, metrik, serta data split. Hasil random split bukan bukti generalisasi ke domain baru: domain yang sama bisa muncul di train dan test. Jangan pilih hyperparameter berdasarkan test set; gunakan validasi dari train. GUI opsional dan belum dibuat. Bagian poster/PPT harus pakai hasil aktual dan screenshot program.

## Fungsi tiap script

| File | Fungsinya |
|---|---|
| `scripts/get_dataset.ps1` | Download dan cek CSV PhiUSIIL; tidak start training. |
| `main.py` | Entry point CLI: pilih train atau predict. |
| `src/data/dataset_loader.py` | Baca URL dan label, lalu cek jumlah baris dan nilai label. |
| `src/data/data_splitter.py` | Bagi train/test 80:20, dengan proporsi kelas yang tetap mirip. |
| `src/data/feature_extractor.py` | Ubah teks URL jadi 18 fitur angka, tanpa buka situs. |
| `src/data/preprocessing.py` | Jalankan feature extraction setelah split. |
| `src/model/random_forest.py` | Buat classifier dari config; implementasi pohon ada di scikit-learn. |
| `src/model/train.py` | Sambungkan semua tahap, jalankan fit dan predict, simpan output. |
| `src/evaluation/metrics.py` | Hitung accuracy, precision, recall, F1, dan confusion matrix. |
| `src/inference/predict.py` | Pakai model tersimpan untuk prediksi satu URL baru. |
| `tests/test_pipeline.py` | Tes fitur, split, training kecil, dan pemetaan metrik. |
| `config.yaml` | Atur path dataset, split 80:20, dan parameter model. |

| `src/evaluation/report.py` | Cek ulang hasil test, lalu simpan gambar confusion matrix dan ringkasan. |

Kalau mau ngikutin alur utama, mulai dari `main.py` → `src/model/train.py`. Cari `fit()` untuk training dan `predict()` untuk evaluasi test.

## Output evaluasi

Setiap training menyimpan `confusion_matrix.png`, `evaluation_report.md`, dan `metrics_summary.csv` di folder split, bersama `metrics.json` dan `test_predictions.csv`. Gambar mengikuti urutan kelas [legitimate, phishing].

Untuk bikin laporan dari hasil training yang udah ada tanpa fit ulang:

    .\.venv\Scripts\python.exe -m src.evaluation.report --run-dir outputs/visible-80-20-20261212-123625/80_20

## Mana kode project, mana bawaan scikit-learn?

| Bagian | Punya siapa? | Kalau mau ubah |
|---|---|---|
| `create_model()` | Project | Di `src/model/random_forest.py`, fungsi ini nerusin parameter, bukan menulis algoritma pohon. |
| Jumlah pohon, depth, dan minimal sampel di leaf | Parameter scikit-learn | Ubah bagian `model` di `config.yaml`, lalu train ulang. |
| `classifier.fit()`, `classifier.predict()`, `classifier.predict_proba()` | scikit-learn | Kita mengatur input dan cara memakai outputnya. Kalau mau mengubah cara internal tree memilih split di luar opsi library, pakai implementasi lain atau bikin sendiri. Jangan edit `.venv`. |
| `extract_url_features()` | Project | Edit `src/data/feature_extractor.py`. Kalau daftar fitur berubah, train ulang. |
| `split_data()` dan `summarize()` | Project, memanggil fungsi library | Di sini project menentukan rasio split, label positif, dan metrik yang dilaporkan. |
| `predict()` di `src/inference/predict.py` | Project | Fungsi pembungkus untuk menerima URL dan merapikan output. Di dalamnya ada `model.predict()` dari library. |

Kalau cuma mau ubah threshold phishing, atur keputusan dari output `predict_proba()` di kode project. Modelnya bisa tetap sama, tapi evaluasi dan metrik harus dihitung lagi dengan threshold yang baru.
