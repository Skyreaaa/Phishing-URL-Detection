# API backend PhishGuard

Kami memakai model Random Forest 80:20 yang sudah disimpan. API hanya membaca teks URL. Kami tidak membuka situs, melakukan DNS lookup, membaca isi halaman, atau memeriksa sertifikat HTTPS. API ini untuk penggunaan lokal dan tidak menyimpan riwayat scan.

## Jalankan dari root project

```powershell
.\.venv\Scripts\python.exe -m src.api
```

API berjalan di `http://127.0.0.1:8000`. Tidak perlu dependensi HTTP baru. Model bawaan ada di `outputs/visible-80-20-20261212-123625/80_20/model.joblib`. Karena `outputs/` tidak masuk Git, gunakan `--model` untuk menunjuk artefak 80:20 lain yang dibuat sendiri dan dipercaya, misalnya:

```powershell
.\.venv\Scripts\python.exe -m src.api --model outputs/my-run/80_20/model.joblib --port 8000
```

Jangan gunakan model `.joblib` dari sumber tak dikenal. Cek model siap lewat `GET /api/health`: status HTTP 200 dengan `{"status":"ready"}`, atau 503 dengan `{"status":"unavailable"}`.

## Prediksi

`POST /api/predict`, dengan `Content-Type: application/json`:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/predict -Method Post `
  -ContentType 'application/json' -Body '{"url":"https://example.test/demo?id=12"}' |
  ConvertTo-Json -Depth 4
```

| Field respons HTTP 200 | Arti |
| --- | --- |
| `label` | `0` phishing, `1` legitimate. |
| `prediction` | `"phishing"` atau `"legitimate"`, sesuai label. |
| `estimated_phishing_probability` | Angka 0–1. Frontend mengalikan 100 jika mau menampilkan persen. Skor bukan ukuran kepastian bahwa situs aman atau berbahaya. |
| `note` | Keterangan bahwa ini prediksi model dan URL tidak dibuka. |
| `features` | Objek berisi 18 angka yang benar-benar masuk ke model untuk URL itu. Nama dan rumusnya ada di [README](../README.md#18-atribut-yang-dipakai-model). |

Spasi di awal/akhir dibuang. Spasi di tengah ditolak. URL tanpa skema tetap tanpa skema saat feature extraction; jangan menambah `https://` di frontend. Body maksimal 16.384 byte dan input URL maksimal 4.096 karakter.

Error prediction berbentuk `{"error":"..."}`: 400 untuk input tidak valid, 408 untuk body yang terlalu lama diterima, 413 untuk body terlalu besar, 415 untuk content type selain JSON, 503 jika model belum tersedia, dan 500 jika inference gagal. Jangan mengganti error dengan angka simulasi.

## Checklist untuk developer frontend (belum diimplementasikan)

1. **Penghubung:** buat `frontend/src/app/api/predict/route.ts` yang meneruskan JSON ke `http://127.0.0.1:8000/api/predict` dari server Next.js. Teruskan status error, gunakan timeout, dan jangan menerima alamat backend dari request. Backend lokal tidak membuka CORS untuk panggilan browser langsung.
2. **Scanner:** ubah `src/components/scanner/UrlScannerForm.tsx` dan `src/lib/urlValidator.ts` di frontend. Kirim teks asli ke endpoint dengan body JSON, jangan tambahkan skema atau taruh input di query string, serta siapkan tampilan loading/error.
3. **Hasil:** sesuaikan `src/types/phishing.ts` dan komponen di `src/components/result/`. Pakai label dan probabilitas backend, tampilkan 18 nilai dari `features`, dan hapus kelas ketiga serta angka keyakinan simulasi.
4. **Riwayat:** sesuaikan `src/components/history/HistoryView.tsx`. Simpan hasil nyata hanya jika ditentukan oleh tim frontend. Pertimbangkan bahwa URL dapat berisi token atau data pribadi. Jangan campur data contoh dari `src/data/mockData.ts`.
5. **Tentang/Edukasi:** perbarui `src/app/tentang/page.tsx` dan `src/app/edukasi/page.tsx` supaya kontrak, keterbatasan model, dan panduan manual dibedakan dengan jelas.

