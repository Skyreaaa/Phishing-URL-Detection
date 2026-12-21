# Random Forest multisumber

Kami menyimpan artefak multisumber di Git LFS. Untuk menjalankannya, pilih model ini lewat opsi --model saat membuka API.

## Input

| Sumber | Baris sebelum audit |
|---|---:|
| PhiUSIIL | 235,795 |
| Kaggle | 822,010 |
| PhreshPhish | 666,315 |
| ISCX-URL2016 benign mirror | 35,378 |
| official portal augmentation | 250 |
| official docs augmentation | 913 |

- PhreshPhish: 77 berkas Parquet pada revisi eca603e0ecd4f698f8d4d226c088659e72681239; hanya kolom URL dan label.
- Kaggle: harisudhan411, new_data_urls.csv. Menurut metadata sumber, 0 phishing dan 1 legit.
- ISCX-URL2016: daftar URL benign dari mirror akademik, bukan versi fitur tanpa teks URL.
- URL di dataset diproses sebagai teks, tanpa membuka situsnya.
- Dikecualikan: 15,351 baris duplikat identik, 3 URL dengan konflik label, dan 4,834 URL invalid/melebihi batas API.
- 1,392,130 train dan 348,340 test, tanpa domain tumpang tindih. Feature extraction dijalankan setelah split.

## Hasil

- Akurasi test 89.36%, recall phishing 85.88%, false positive legit 7.92%.
- Confusion matrix (label 0 lalu 1): [[131253, 21578], [15475, 180034]].
- False positive pada sampel dokumentasi eksternal: 43 dari 787.
- Skor Widyatama homepage 15.58% dan /gate/login 11.62% untuk kelas phishing. Domain tidak masuk train.
- Akurasi split gabungan tidak langsung sebanding dengan akurasi split PhiUSIIL lama karena data tesnya berbeda. Metrik per sumber tersedia di multisource-metrics.json.
