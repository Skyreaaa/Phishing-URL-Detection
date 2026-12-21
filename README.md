# UAS AI: Deteksi URL Phishing dengan Random Forest

Kami membuat program klasifikasi URL phishing dengan Python dan scikit-learn. Model menerima **teks URL** lalu memprediksi `phishing` atau `legitimate`. URL tidak dibuka: tidak ada request HTTP, DNS lookup, atau pembacaan HTML saat inference.

## Model multisumber • 21 Desember 2026

Kami menambah variasi URL legitimate dengan halaman dalam, misalnya portal akademik, dokumentasi, dan layanan perbankan. Pada audit PhiUSIIL, kami tidak menemukan path selain `/` di kelompok legitimate. Data dari sumber lain membantu model belajar bahwa URL yang punya path tidak otomatis phishing.

| Sumber | Baris sebelum audit |
|---|---:|
| [PhiUSIIL — UCI](https://archive.ics.uci.edu/dataset/967/phiusil-phishing-url-dataset) | 235.795 |
| [Phishing and Legitimate URLs — Kaggle, harisudhan411](https://www.kaggle.com/datasets/harisudhan411/phishing-and-legitimate-urls) | 822.010 |
| [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) | 666.315 |
| [ISCX-URL2016 — UNB](https://www.unb.ca/cic/datasets/url-2016.html), bagian URL benign dari [mirror daftar URL](https://github.com/gangeshbaskerr/Phishing-Website-Detection/blob/be501e8c55ccc4faf9d8fdfd44e111001a4bfea9/DataFiles/1.Benign_list_big_final.csv) | 35.378 |
| Sampel tambahan dari indeks portal resmi | 250 |
| Sampel tambahan dari indeks dokumentasi resmi | 913 |
| **Total sebelum audit** | **1.760.661** |

Kami memakai teks URL dan menyamakan label menjadi `0 = phishing` dan `1 = legitimate`. Dari PhreshPhish kami mengambil kolom `url` dan `label` dari 77 berkas Parquet, tanpa mengambil HTML. Kami tidak mencampur kategori spam, malware, atau defacement dari ISCX dengan label phishing.

Kami mengecualikan 15.351 baris duplikat, 6 baris dari 3 URL yang labelnya bertentangan, serta 4.834 URL yang tidak valid atau melewati batas input API. Hasilnya **1.740.470 URL**: **1.392.130 train** dan **348.340 test**. Kami melakukan split sekitar 80:20 berdasarkan domain registrable, sehingga tidak ada domain yang muncul di kedua bagian. Baru setelah split, kami menghitung 18 fitur teks URL dengan fungsi yang sama untuk train, test, dan inference.

### Hasil test multisumber

| Metrik | Hasil |
|---|---:|
| Akurasi | **89,36%** |
| Recall phishing | **85,88%** |
| False positive rate pada URL legitimate | **7,92%** |

| Label asli ↓ / Prediksi → | Phishing (`0`) | Legitimate (`1`) |
|---|---:|---:|
| Phishing (`0`) | 131.253 | 21.578 |
| Legitimate (`1`) | 15.475 | 180.034 |

Pada 787 URL dokumentasi resmi dari domain yang kami sisihkan, 43 URL masih salah ditandai phishing. Dalam demo lokal, model memprediksi homepage dan halaman `/gate/login` SIAKAD Widyatama sebagai legitimate. Domain tersebut tidak ikut train. Hasil ini bukan jaminan keamanan. Angka 99,52% pada bagian baseline di bawah memakai dataset dan cara split yang berbeda, jadi tidak bisa dibandingkan langsung.

[Laporan eksperimen](docs/multisource-results.md) · [Metrik JSON](docs/multisource-metrics.json)

### Jalankan model multisumber (Windows / PowerShell)

Dari root repo, gunakan Python 3.13 dan dependensi di `requirements-lock.txt`. Artefak model disimpan lewat Git LFS; jalankan `git lfs pull` setelah clone jika file model belum terunduh. Jangan membuka file `joblib` dari sumber yang tidak dipercaya.

```powershell
git lfs pull
py -3.13 -m venv .venv
& .\.venv\Scripts\python.exe -m pip install -r requirements-lock.txt
& .\.venv\Scripts\python.exe -m src.api --model .\models\random-forest-multisource.joblib
```

Di PowerShell kedua:

```powershell
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3017
```

Buka [localhost:3017](http://127.0.0.1:3017). Status backend bisa dicek di [port 8000](http://127.0.0.1:8000/api/health). Perintah `main.py train` di bagian baseline menjalankan eksperimen PhiUSIIL, bukan training ulang model multisumber.



## Baseline PhiUSIIL (12 Desember 2026)

Dataset, perintah train, laporan, screenshot, dan contoh hitung di bagian berikut merujuk ke baseline PhiUSIIL; 18 atributnya juga dipakai model multisumber.

### Dataset PhiUSIIL

Sumber: [PhiUSIIL Phishing URL (Website), UCI Machine Learning Repository](https://archive.ics.uci.edu/dataset/967/phiusil-phishing-url-dataset), oleh Arvind Prasad dan Shalini Chandra (2024).

| Label asli | Arti | Jumlah |
|---|---|---:|
| `0` | Phishing | 100.945 |
| `1` | Legitimate | 134.850 |
| | **Total** | **235.795** |

Dataset sumber mencantumkan 54 fitur. Kami hanya membaca kolom `URL` sebagai input mentah dan `label` sebagai target, lalu menghitung sendiri 18 fitur dari teks URL. Satu baris mewakili satu contoh URL. Kami menyimpan CSV di `data/raw/uci/PhiUSIIL_Phishing_URL_Dataset.csv` setelah download; data mentah tidak disertakan di Git.

### Kenapa memilih PhiUSIIL?

- Kami memilih PhiUSIIL karena sumbernya bisa diverifikasi, kelasnya sudah diberi label, dan kolom URL mentah tersedia. Ini penting karena input program nantinya cuma teks URL, bukan data HTML atau atribut yang hanya ada di dataset.
- Kami memakai seluruh 235.795 instance, tanpa mengambil subset atau membuang baris diam-diam. Setelah ekstraksi, model memakai 18 fitur; jumlah data dan fitur melampaui minimum rubrik (5.000 instance dan 10 atribut).

## 18 atribut yang dipakai model

| Atribut | Apa yang dihitung |
|---|---|
| `url_length` | Panjang seluruh URL setelah spasi di awal dan akhir dibuang. |
| `hostname_length` | Panjang hostname hasil parsing, tanpa titik penutup. |
| `path_length` | Panjang path, termasuk slash, tanpa query. |
| `query_length` | Panjang isi query, tanpa tanda `?` pembuka. |
| `digit_count` | Jumlah digit ASCII `0`–`9` di seluruh URL. |
| `letter_ratio` | Jumlah karakter yang dianggap huruf oleh Python dibagi panjang URL (pembagi minimal 1). |
| `dot_count` | Jumlah titik `.` di seluruh URL. |
| `hyphen_count` | Jumlah tanda hubung `-`. |
| `underscore_count` | Jumlah underscore `_`. |
| `at_count` | Jumlah tanda `@`. |
| `percent_count` | Jumlah tanda `%`. |
| `equals_count` | Jumlah tanda `=`. |
| `ampersand_count` | Jumlah tanda `&`. |
| `hostname_dot_count` | Jumlah titik khusus pada hostname, bukan jumlah subdomain. |
| `path_segments` | Jumlah bagian path yang tidak kosong setelah dipisah dengan `/`. |
| `has_query` | `1` kalau isi query tidak kosong, selain itu `0`. |
| `explicit_https` | `1` kalau teks diawali `https://` (tidak sensitif kapital), selain itu `0`. |
| `hostname_is_ip` | `1` kalau hostname bisa diparsing sebagai IPv4 atau IPv6, selain itu `0`. |

## Alur training dan evaluasi

1. Kami membaca URL dan label, lalu melakukan **stratified split 80:20** dengan `random_state=42`: **188.636 train** dan **47.159 test**.
2. **Setelah split**, kami menjalankan feature extraction pada train dan test secara terpisah. Kami memakai fungsi yang sama saat prediksi.
3. Kami fit Random Forest hanya pada train. Konfigurasi: 100 pohon, kriteria Gini, `max_depth=20` (maksimum 20 split di satu jalur root ke leaf), `min_samples_leaf=2` (minimal dua sampel train per leaf), `max_features=sqrt`, dan bootstrap aktif.
4. Kami menjalankan prediksi pada test set dan menghitung metrik dengan phishing (`0`) sebagai kelas positif. Random Forest scikit-learn merata-ratakan estimasi probabilitas kelas dari pohon-pohonnya, lalu memilih kelas dengan rata-rata tertinggi. Kami tidak memakai test set untuk memilih hyperparameter.

### Kenapa split 80:20 dan stratified?

Kami memakai rasio 80:20 agar bagian train tetap besar dan 47.159 baris bisa kami sisihkan untuk test. Kami tidak menyimpulkan rasio ini lebih baik daripada rasio lain. `train_test_split(..., test_size=0.20, stratify=data["label"], random_state=42)` memilih baris secara acak, menjaga proporsi kedua kelas, dan membuat split bisa diulang selama data dan urutannya sama. Stratification tidak mengubah kelas menjadi 50:50.

| Set | Legitimate (1) | Phishing (0) | Total |
|---|---:|---:|---:|
| Train | 107.880 | 80.756 | 188.636 |
| Test | 26.970 | 20.189 | 47.159 |

### Kenapa preprocessing-nya seperti ini?

Sebelum split, kami memakai `load_dataset()` untuk membaca kolom yang dibutuhkan dan memvalidasi data: jumlah baris tepat, kedua label sesuai, dan tidak ada URL kosong. Kalau gagal, program berhenti; tidak ada imputasi atau penghapusan baris. **Kami melakukan feature extraction setelah split** lewat `prepare_split()`, secara terpisah untuk train dan test. Tiap URL diproses sendiri, jadi tidak ada statistik dari keseluruhan dataset yang dipakai untuk membentuk fitur.

Kami memilih fitur panjang, hitungan simbol, dan flag biner karena bisa dihitung dengan cara yang sama untuk URL baru. Kami tidak memakai fitur HTML dan statistik berbasis dataset karena tidak tersedia dari satu input URL. Label tidak masuk ke tabel fitur. Tidak ada scaler, imputasi, atau resampling: fitur yang dipakai sudah numerik, validasi menolak URL kosong, dan pohon membandingkan nilai dengan threshold, bukan jarak antarbaris. Kami hanya fit model pada train dan memakai test untuk mengukur hasil.

## Manual penggunaan (Windows / PowerShell)

Jalankan dari folder root repo. Kalau `.venv` dan dataset sudah ada, tidak perlu instal atau download ulang.

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\scripts\get_dataset.ps1
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe main.py train --output outputs/my-run
```

Kalau download manual, ambil CSV resmi dari UCI dan taruh di path dataset di atas. Setelah training, jalankan prediksi berikut. Pakai file `model.joblib` dari training sendiri, bukan dari sumber yang tidak dipercaya.

```powershell
.\.venv\Scripts\python.exe main.py predict --model outputs/my-run/80_20/model.joblib --url "https://example.test/demo?id=12"
```

Untuk menghitung ulang laporan dari prediksi yang sudah disimpan, tanpa fit ulang:

```powershell
.\.venv\Scripts\python.exe -m src.evaluation.report --run-dir outputs/my-run/80_20
```

## Contoh hitung manual

Input: `https://example.test/demo?id=12` (alamat contoh, tidak dibuka).

- Host: `example.test` = 12 karakter; path: `/demo` = 5 karakter; query: `id=12` = 5 karakter. Panjang total = 8 + 12 + 5 + 1 + 5 = **31**.
- Ada **2 digit**, **22 huruf** (rasio **22/31 ~= 0,7097**), **1 titik** di URL sekaligus di hostname, **1 tanda sama dengan**, dan **1 segmen path**. `has_query=1`, `explicit_https=1`, dan `hostname_is_ip=0`; hitungan simbol lain bernilai 0.
- **Gini dari model aktual:** pada root pohon pertama, Gini sebelum split adalah **0,489352**. Setelah split `digit_count <= 0,5`, Gini tertimbang menjadi **0,348075**. Penurunannya **0,141277**. Rincian hitungannya kami taruh di docstring `create_model()` pada `src/model/random_forest.py`.

### Dari fitur ke output: jejak model yang benar-benar dijalankan

Contoh Gini di atas menjelaskan **training**. Saat `predict`, model tidak menghitung Gini ulang; URL mengikuti threshold yang sudah tersimpan. Kami menelusuri jalur pohon pertama pada model 80:20 untuk URL contoh tadi:

| Node | Kondisi yang dicek | Nilai input | Cabang yang diambil |
|---|---|---:|---|
| 0 | `digit_count <= 0,5` | 2 | Kanan |
| 330 | `explicit_https <= 0,5` | 1 | Kanan |
| 332 | `letter_ratio <= 0,786020` | 0,709677 | Kiri |
| 333 | `url_length <= 26,5` | 31 | Kanan |
| 437 | `path_segments <= 0,5` | 1 | Kanan |

Input sampai di **leaf 577**. Proporsi kelas di leaf itu adalah `[1, 0]` dalam urutan kelas `[phishing (0), legitimate (1)]`. Jadi pohon pertama memberi estimasi phishing **1,0**. Dari seluruh 100 pohon, jumlah estimasi phishing yang terukur adalah **100,0**, sehingga skor Random Forest = **100,0 / 100 = 1,0**. Skor legitimate = **0,0**, jadi output akhirnya `label: 0`, `prediction: phishing`. Skor 1,0 bukan jaminan bahwa situsnya benar-benar phishing.

## Screenshot output program

![Windows Terminal menampilkan JSON hasil prediksi dan metrik test 80:20](docs/images/output-program.png)

Kami mengambil screenshot dari Windows Terminal setelah menjalankan `main.py predict` dengan model tersimpan. Di bawah output JSON, terminal menampilkan `metrics_summary.csv` dari run 80:20 yang sama. Tidak ada training ulang untuk mengambil screenshot.

## Hasil test 80:20 (run 12 Desember 2026)

| Metrik | Hasil |
|---|---:|
| Accuracy | **99,52%** |
| Precision phishing | 99,88% |
| Recall phishing | 99,00% |
| F1 phishing | 99,44% |

**Confusion matrix** (baris = label asli, kolom = prediksi):

| Asli / Prediksi | Legitimate (1) | Phishing (0) |
|---|---:|---:|
| Legitimate (1) | 26.945 | 25 |
| Phishing (0) | 201 | 19.988 |

Dari 47.159 URL di test set, kami menemukan **201 phishing yang diprediksi legitimate** dan **25 legitimate yang diprediksi phishing**. Ini hasil split acak per baris, bukan uji khusus terhadap domain baru atau URL masa depan. Domain yang sama bisa muncul pada train dan test, dan model tidak memeriksa isi maupun perilaku halaman. Prediksi bukan jaminan keamanan.

Run lokal: `outputs/visible-80-20-20261212-123625/80_20/`. Folder ini berisi `confusion_matrix.png`, `evaluation_report.md`, `metrics_summary.csv`, `metrics.json`, `test_predictions.csv`, `train.csv`, `test.csv`, dan `model.joblib`. Kami tidak menyertakan folder `outputs/` di Git. Untuk membuat ulang artefaknya, jalankan perintah training di atas.

## Tabel 1. Deskripsi Pekerjaan Anggota

Kami mengikuti format tabel pada halaman 2 **Tugas.AI.2526.pdf** dan menambahkan kolom GitHub. Kami akan mengisi pekerjaan dan rinciannya setelah pembagian tugas dikonfirmasi.

| NPM | Nama | Pekerjaan | Rincian Pekerjaan | GitHub |
|---|---|---|---|---|
| 240611029 | I Putu Gilang Permana Kusuma | | | [Skyreaaa](https://github.com/Skyreaaa) |
| 240611036 | Muhammad Farel Fachrezi Andrie | | | [Farllll](https://github.com/Farllll) |
| 240611013 | Dzaky Omar Murfid | | | |

## Tabel 2. Spesifikasi Program

Kami mengikuti format **Input/Output untuk Training dan Testing** pada halaman 2 `Tugas.AI.2526.pdf`. Dari format yang diperbolehkan, kami memakai **CSV**. Kami tidak mengubah file sumber; pipeline membaca `URL` dan `label`, membagi baris menjadi train dan test, lalu menghitung fitur setelah split.

| | Training | Testing |
|---|---|---|
| **Input** | Bagian train dari CSV PhiUSIIL: **188.636 baris** berisi URL dan label asli. Setelah split, kami menghitung 18 fitur dari URL dan memakai label sebagai target training. Salinan split disimpan di `train.csv`. | Bagian test dari CSV yang sama: **47.159 baris** berisi URL dan label asli. Kami memakai model hasil training untuk memprediksi kelas dari 18 fitur URL. Label asli hanya dipakai untuk evaluasi. Salinan split disimpan di `test.csv`. |
| **Output** | 1. Classifier Random Forest tersimpan di `model.joblib`.<br>2. Output kelas per baris train tersedia di `train_predictions.csv`.<br>3. Akurasi train **99,5998%**; metrik tersimpan di `train_metrics.json`.<br>4. Grafik opsional tersedia sebagai `train_confusion_matrix.png`. | 1. Output kelas per baris test tersimpan di `test_predictions.csv`.<br>2. Akurasi test **99,52%** pada run 80:20 yang kami laporkan; metrik terperinci tersedia di `metrics.json` dan `metrics_summary.csv`.<br>3. Grafik opsional tersedia sebagai `confusion_matrix.png`. |

Kami menjalankan training dan evaluasi test dalam satu perintah, `main.py train`. Perintah `main.py predict` kami gunakan untuk demo prediksi satu URL baru, bukan untuk menghitung akurasi test set.

## Hasil train 80:20 (model tersimpan)

Kami menjalankan prediksi ulang pada **188.636 baris train** dengan model tersimpan dari run 12 Desember 2026, tanpa fit ulang. Model memprediksi **187.881 baris dengan benar**: `187.881 / 188.636 x 100 = 99,5998%`. Ini akurasi pada data yang dipakai untuk fit, bukan ukuran performa pada data baru. Akurasi test pada run yang sama tetap **99,52%**.

![Confusion matrix train: 107843 legitimate benar, 37 false positive, 718 false negative, 80038 phishing benar](docs/images/train-confusion-matrix.png)

Untuk menghasilkan `train_predictions.csv`, `train_metrics.json`, dan `train_confusion_matrix.png` dari run lokal yang sudah ada:

```powershell
.\.venv\Scripts\python.exe -m src.evaluation.train_report --run-dir outputs/visible-80-20-20261212-123625/80_20
```

CSV hasil berisi `source_row`, `actual_label`, dan `predicted_label` untuk setiap baris train, tanpa menyertakan URL mentah. Output disimpan di folder run lokal.

## Fungsi tiap script

Kami menjelaskan input, proses, dan output langsung di fungsi terkait dalam source code.

| File | Fungsi |
|---|---|
| `scripts/get_dataset.ps1` | Download dan cek CSV PhiUSIIL tanpa menjalankan training. |
| `main.py` | Entry point CLI untuk `train` dan `predict`. |
| `src/data/dataset_loader.py` | Baca URL dan label, lalu cek jumlah baris dan nilai label. |
| `src/data/data_splitter.py` | Buat split train/test dengan proporsi kelas yang dijaga. |
| `src/data/feature_extractor.py` | Parse URL dan hitung 18 fitur numerik. |
| `src/data/preprocessing.py` | Jalankan feature extraction sesudah split. |
| `src/model/random_forest.py` | Bangun classifier scikit-learn dari parameter config. |
| `src/model/train.py` | Sambungkan pipeline, jalankan fit dan evaluasi, lalu simpan hasil. |
| `src/evaluation/metrics.py` | Hitung metrik dan confusion matrix dari label asli serta hasil prediksi. |
| `src/evaluation/report.py` | Buat laporan dan gambar confusion matrix dari hasil evaluasi. |
| `src/evaluation/train_report.py` | Buat prediksi, metrik, dan grafik train dari model tersimpan tanpa fit ulang. |
| `src/inference/predict.py` | Pakai model tersimpan untuk prediksi satu URL baru dan tampilkan skor phishing. |
| `tests/test_pipeline.py` | Cek schema fitur, split/train/predict, dan label positif untuk metrik. |
| `config.yaml` | Atur path dataset, split, dan parameter model. |

Feature extraction dan pipeline bisa diubah di repo. `fit()`, `predict()`, dan `predict_proba()` adalah implementasi scikit-learn; ubah setelan model dari `config.yaml`, bukan dari file di `.venv`. Kalau fitur berubah, train ulang. Kalau threshold keputusan berubah, evaluasi ulang metriknya.
