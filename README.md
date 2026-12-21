# UAS AI: Deteksi URL Phishing dengan Random Forest

Kami membuat program yang menerima **teks URL** lalu memprediksi dua kelas: `0 = phishing` atau `1 = legitimate`. Model tidak membuka alamat tersebut, melakukan DNS lookup, atau memeriksa HTML. Hasil prediksi bukan jaminan keamanan situs.

README ini membahas **model Random Forest multisumber**. Eksperimen PhiUSIIL lama tetap tersedia di [arsip baseline](https://github.com/Skyreaaa/Phishing-URL-Detection/blob/8bed05c/README.md). Eksperimen tersebut memakai data dan cara split yang berbeda.

## Dataset dan alasan pemilihan

Kami memilih data yang punya URL mentah dan label, supaya fitur yang dipakai saat train juga bisa dihitung dari satu input baru. Pada audit PhiUSIIL, URL legitimate hanya punya path kosong atau `/`. Kami menambahkan data dari beberapa sumber yang mencakup lebih banyak halaman dalam, termasuk portal resmi dan dokumentasi, agar keberadaan path tidak terlalu dominan saat model membedakan kelas.

| Sumber | Baris sebelum audit | Baris setelah audit |
|---|---:|---:|
| [PhiUSIIL — UCI](https://archive.ics.uci.edu/dataset/967/phiusil-phishing-url-dataset) | 235.795 | 235.363 |
| [Phishing and Legitimate URLs — Kaggle, harisudhan411](https://www.kaggle.com/datasets/harisudhan411/phishing-and-legitimate-urls) | 822.010 | 802.554 |
| [PhreshPhish](https://huggingface.co/datasets/phreshphish/phreshphish) | 666.315 | 666.015 |
| [ISCX-URL2016 — UNB](https://www.unb.ca/cic/datasets/url-2016.html), bagian URL benign dari [mirror daftar URL](https://github.com/gangeshbaskerr/Phishing-Website-Detection/blob/be501e8c55ccc4faf9d8fdfd44e111001a4bfea9/DataFiles/1.Benign_list_big_final.csv) | 35.378 | 35.378 |
| Sampel tambahan dari indeks portal resmi | 250 | 250 |
| Sampel tambahan dari indeks dokumentasi resmi | 913 | 910 |
| **Total sebelum audit** | **1.760.661** | **1.740.470** |

Kami menyamakan label menjadi `0 = phishing` dan `1 = legitimate`. Dari 77 berkas Parquet PhreshPhish, kami hanya mengambil kolom URL dan label. Dari ISCX-URL2016, kami memakai daftar URL benign, bukan kategori malware, spam, atau defacement.

## Audit, split, dan preprocessing

1. **Audit sebelum split.** Kami merapikan spasi di awal dan akhir URL, lalu mengecualikan 15.351 baris duplikat URL/label, 6 baris dari 3 URL yang labelnya bertentangan, dan 4.834 URL invalid atau melewati batas input 4.096 karakter. Dari **1.760.661** baris sumber, tersisa **1.740.470** URL.
2. **Split sekitar 80:20 berdasarkan domain.** Kami mengelompokkan URL berdasarkan domain yang bisa didaftarkan. Misalnya, `docs.example.test` dikelompokkan ke `example.test`. Hasilnya **1.392.130 train** dan **348.340 test**, dengan **0 domain tumpang tindih**. Seed split yang terpilih adalah `51`.
3. **Feature extraction setelah split.** Kami menghitung 18 fitur untuk train dan test secara terpisah dengan fungsi yang sama seperti saat prediksi. Label menjadi target, bukan fitur. Kami tidak memakai scaler atau imputasi; fitur berupa angka dan nilai seperti `query_length=0` berarti URL memang tidak punya query.
4. **Training dan evaluasi.** Kami fit Random Forest hanya pada train: 100 pohon, `criterion=gini`, `max_depth=20` (maksimum 20 split di satu jalur), `min_samples_leaf=2`, `max_features=sqrt`, `bootstrap=True`, dan `random_state=42`. Saat fit, bobot sampel portal resmi adalah 16, dokumentasi resmi 8, dan sumber utama 1. Metrik dihitung tanpa bobot dengan phishing sebagai kelas positif.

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

## Manual penggunaan (Windows / PowerShell)

Jalankan dari root repo. Pakai Python 3.13. Artefak disimpan lewat Git LFS. Hanya load file `joblib` dari sumber yang dipercaya.

```powershell
git lfs pull
py -3.13 -m venv .venv
& .\.venv\Scripts\python.exe -m pip install -r requirements-lock.txt
```

Untuk prediksi satu URL dari terminal:

```powershell
& .\.venv\Scripts\python.exe main.py predict --model .\models\random-forest-multisource.joblib --url "https://example.test/demo?id=12"
```

Untuk demo web, jalankan backend di terminal pertama:

```powershell
& .\.venv\Scripts\python.exe -m src.api --model .\models\random-forest-multisource.joblib
```

Di terminal kedua:

```powershell
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3017
```

Buka [web lokal di port 3017](http://127.0.0.1:3017). [Health check API](http://127.0.0.1:8000/api/health) hanya memeriksa kesiapan backend, bukan versi model. Kami selalu menuliskan `--model` agar backend tidak memakai baseline. Perintah `main.py train` di repo ini masih untuk baseline PhiUSIIL, bukan untuk train ulang model multisumber.

## Contoh hitung manual: pilih split dengan Gini

Kami memakai **6 baris contoh buatan** dengan 2 atribut: panjang URL dan jumlah angka. **L** = legitimate, **P** = phishing. Ini contoh perhitungan, bukan data train model asli.

| Panjang URL | Jumlah angka | Label |
|---:|---:|:---|
| 20 | 1 | L |
| 30 | 1 | L |
| 40 | 1 | P |
| 70 | 1 | P |
| 80 | 0 | L |
| 100 | 1 | P |

### 1. Bandingkan dua calon split di root

Awalnya ada **3 L dan 3 P**, jadi Gini awal = `1 − (3/6)² − (3/6)² = 0,50`.

| Calon split | Cabang kiri | Cabang kanan | Gini tertimbang setelah split |
|---|---|---|---|
| **Panjang URL ≤ 35**. Titik tengah dari `(30 + 40) / 2`. | **2 L, 0 P**. Gini = **0** karena hanya ada satu kelas. | **1 L, 3 P**. Gini = `1 − (1/4)² − (3/4)² = 0,375`. | **`(2/6 × 0) + (4/6 × 0,375) = 0,25`** |
| **Jumlah angka ≤ 0,5**. Titik tengah dari `(0 + 1) / 2`. | **1 L, 0 P**. Gini = **0**. | **2 L, 3 P**. Gini = `1 − (2/5)² − (3/5)² = 0,48`. | **`(1/6 × 0) + (5/6 × 0,48) = 0,40`** |

**Panjang URL ≤ 35** menang karena Gini tertimbangnya paling kecil. Kalau kami cek semua titik tengah untuk panjang URL, hasilnya: **25 → 0,40**, **35 → 0,25**, **55 → sekitar 0,44**, **75 → 0,50**, dan **90 → 0,40**.

Setelah split di **35**, cabang kiri bisa berhenti karena datanya sudah satu kelas. Cabang kanan masih bercampur, jadi pohon bisa mencoba split lagi jika ada kandidat yang valid. Dengan aturan model asli `min_samples_leaf=2`, kandidat yang menyisakan satu baris di salah satu cabang tidak boleh dipilih. Kami tetap menghitungnya di tabel untuk menunjukkan cara membandingkan Gini.

### 2. Ikuti split dari input sampai output

Input `https://example.test/demo?id=12` panjangnya **31 karakter** dan punya **2 digit**. Pada pohon contoh, **31 ≤ 35** jadi input masuk ke kiri. Di ujung kiri ada **2 L dan 0 P**, sehingga pohon itu memberi skor **100% legitimate** dan **0% phishing**. Gini tidak dihitung ulang saat prediksi.

Random Forest menggabungkan skor dari beberapa pohon. Misalnya skor phishing dari empat pohon simulasi adalah **0%, 50%, 25%, dan 25%**. Rata-ratanya **`(0% + 50% + 25% + 25%) / 4 = 25%`**. Skor legitimate **75%**, jadi output simulasi adalah **legitimate (label 1)**.

### Output aktual model multisumber

Model asli memakai **18 fitur dan 100 pohon**, bukan tabel simulasi di atas. Untuk URL contoh yang sama, output aktualnya adalah **phishing (label 0)** dengan skor **91,44%**. Itu prediksi dari teks URL, bukan bukti bahwa alamat contoh ini phishing.

```json
{
  "label": 0,
  "prediction": "phishing",
  "estimated_phishing_probability": 0.9143514062065975,
  "note": "Prediksi model, bukan jaminan keamanan. URL tidak dibuka."
}
```

## Hasil evaluasi multisumber

Dari **348.340 URL test**, ada **152.831 phishing** dan **195.509 legitimate**. Baris menunjukkan label asli, kolom menunjukkan prediksi.

| Asli / Prediksi | Phishing (`0`) | Legitimate (`1`) |
|---|---:|---:|
| Phishing (`0`) | 131.253 | 21.578 |
| Legitimate (`1`) | 15.475 | 180.034 |

| Metrik test | Perhitungan | Hasil |
|---|---|---:|
| Akurasi | `(131.253 + 180.034) / 348.340` | **89,36%** |
| Precision phishing | `131.253 / (131.253 + 15.475)` | 89,45% |
| Recall phishing | `131.253 / (131.253 + 21.578)` | 85,88% |
| F1 phishing | `2 × 131.253 / (2 × 131.253 + 15.475 + 21.578)` | 87,63% |
| False positive rate legitimate | `15.475 / (15.475 + 180.034)` | 7,92% |

Pada **787 URL dokumentasi resmi yang sama**, baseline menandai semua **787** sebagai phishing, sedangkan model multisumber menandai **43**. Itu perbandingan false positive pada kumpulan URL legitimate tersebut, bukan perbandingan akurasi pada test set yang sama. Pada test multisumber, **21.578** URL phishing masih diprediksi legitimate.

[Laporan eksperimen](docs/multisource-results.md) · [Metrik test dan rincian per sumber (JSON)](docs/multisource-metrics.json)

### Hasil train dari model tersimpan

Kami menjalankan ulang **prediksi**, bukan training, pada **1.392.130 URL train**. Model memprediksi **1.275.829** URL dengan benar: `1.275.829 / 1.392.130 = 91,65%`. Ini akurasi pada data train dan bukan ukuran performa pada domain baru.

| Asli / Prediksi | Phishing (`0`) | Legitimate (`1`) |
|---|---:|---:|
| Phishing (`0`) | 543.582 | 78.234 |
| Legitimate (`1`) | 38.067 | 732.247 |

## Tabel 1. Deskripsi Pekerjaan Anggota

Kami mengikuti format tabel pada halaman 2 **Tugas.AI.2526.pdf** dan menambahkan kolom GitHub. Kami akan mengisi pekerjaan dan rinciannya setelah pembagian tugas dikonfirmasi.

| NPM | Nama | Pekerjaan | Rincian Pekerjaan | GitHub |
|---|---|---|---|---|
| 240611029 | I Putu Gilang Permana Kusuma | | | [Skyreaaa](https://github.com/Skyreaaa) |
| 240611036 | Muhammad Farel Fachrezi Andrie | | | [Farllll](https://github.com/Farllll) |
| 240611013 | Dzaky Omar Murfid | | | |

## Tabel 2. Spesifikasi Program

Kami mengikuti format Training dan Testing di **Tugas.AI.2526.pdf**. Data sumber berupa CSV dan Parquet; kami menyatukan pasangan URL dan label sebelum split.

| | Training | Testing |
|---|---|---|
| **Input** | **1.392.130 URL** hasil audit. Setelah split, kami ekstrak 18 fitur dan memakai label sebagai target. | **348.340 URL** dari domain yang tidak dipakai untuk train. Kami ekstrak 18 fitur dengan cara yang sama; label asli hanya untuk evaluasi. |
| **Output** | Model `models/random-forest-multisource.joblib` (Git LFS). Kelas hasil prediksi untuk setiap URL train dipakai untuk menghitung **akurasi train 91,65%** dan confusion matrix di atas. CSV prediksi per URL tidak disertakan di Git. | Kelas hasil prediksi untuk setiap URL dievaluasi dengan label asli. **Akurasi 89,36%**. Confusion matrix dan metrik agregat tersedia di README dan JSON. CSV prediksi per URL tidak disertakan di Git. |

## File terkait

| File | Fungsi |
|---|---|
| `src/data/feature_extractor.py` | Menghitung 18 fitur numerik dari teks URL. |
| `src/inference/predict.py` | Memakai model tersimpan dan mengembalikan kelas serta skor phishing. |
| `src/api.py` | Menyediakan `POST /api/predict` dan `GET /api/health`. |
| `main.py` | Entry point untuk prediksi CLI dan training baseline. |
| `docs/multisource-results.md` | Rangkuman data, audit, dan evaluasi model multisumber. |
| `docs/multisource-metrics.json` | Confusion matrix dan metrik test per sumber. |
