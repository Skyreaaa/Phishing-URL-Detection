# Jalankan inference untuk satu URL baru menggunakan file model dari run sebelumnya.
# Output berisi label, nama kelas, dan estimasi probabilitas phishing. Script nggak membuka URL dan nggak memberi sertifikasi bahwa situs aman.

import joblib

from src.data.feature_extractor import transform_urls

def predict(model_path, url):
    """Kami menerima path model lokal yang dipercaya dan satu URL baru.
    Kami tolak URL kosong, load model tanpa fit ulang, dan ubah URL ke 18 fitur.
    predict() memilih kelas dengan rata-rata probabilitas tertinggi dari 100 pohon.
    predict_proba() mengembalikan skor per kelas; kami cari posisi phishing lewat
    classes_, sebab angka 0 adalah label phishing, bukan nomor kolom tetap.

    Pada run 80:20, untuk https://example.test/demo?id=12, pohon pertama melewati
    digit_count > 0,5, explicit_https > 0,5, letter_ratio <= 0,786020,
    url_length > 26,5, dan path_segments > 0,5. Pohon itu berhenti di leaf 577:
    6.378 sampel berbobot phishing dari 6.378 total, jadi skor pohon tersebut 1,0.
    Jumlah skor phishing dari 100 pohon untuk URL ini adalah 100,0; rata-ratanya
    100,0/100 = 1,0, dan skor legitimate 0,0. Output aktualnya label 0 atau
    phishing, bukan jaminan bahwa situs tersebut phishing. Kami tidak membuka URL.
    """
    if not url.strip():
        raise ValueError("URL tidak boleh kosong.")
    
    # Pakai file model hasil run sendiri. Jangan me-load file joblib dari sumber yang nggak
    # dipercaya.
    model = joblib.load(model_path)

    return predict_loaded(model, url)


def predict_loaded(model, url, *, include_features=False):
    """Kami memakai model yang sudah ada di memori untuk satu teks URL.

    CLI tetap mengembalikan empat field lama. API juga meminta 18 nilai fitur
    dari tabel yang benar-benar masuk ke model, tanpa menghitung ulang di frontend.
    """
    if not url.strip():
        raise ValueError("URL tidak boleh kosong.")

    # URL diubah ke 18 fitur yang sama dengan training, termasuk nama dan urutan kolomnya.
    features = transform_urls([url])

    # Model merata-ratakan estimasi probabilitas kelas dari pohon-pohon yang ada, lalu memilih kelas
    # dengan rata-rata tertinggi. Skor tinggi tetap bukan jaminan.
    predicted = int(model.predict(features)[0])
    
    # Ambil kolom label 0 dari `classes_` supaya angka yang ditampilkan memang untuk phishing.
    phishing_index = list(model.classes_).index(0)
    result = {
        "label": predicted,
        "prediction": "phishing" if predicted == 0 else "legitimate",
        "estimated_phishing_probability": float(model.predict_proba(features)[0, phishing_index]),
        "note": "Prediksi model, bukan jaminan keamanan. URL tidak dibuka.",
    }
    if include_features:
        result["features"] = features.to_dict(orient="records")[0]
    return result
