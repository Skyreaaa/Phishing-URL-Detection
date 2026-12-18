# Jalankan inference untuk satu URL baru menggunakan file model dari run sebelumnya.
# Output berisi label, nama kelas, dan estimasi probabilitas phishing. Script nggak membuka URL dan nggak memberi sertifikasi bahwa situs aman.

import joblib

from src.data.feature_extractor import transform_urls

def predict(model_path, url):
    """Terima path model lokal dan satu URL baru. Balikin label, nama kelas dan estimasi probabilitas phishing; model nggak di-fit ulang."""
    if not url.strip():
        raise ValueError("URL tidak boleh kosong.")
    
    # Pakai file model hasil run sendiri. Jangan me-load file joblib dari sumber yang nggak
    # dipercaya.
    model = joblib.load(model_path)

    # URL diubah ke 18 fitur yang sama dengan training, termasuk nama dan urutan kolomnya.
    features = transform_urls([url])

    # Model merata-ratakan estimasi probabilitas kelas dari pohon-pohon yang ada, lalu memilih kelas
    # dengan rata-rata tertinggi. Skor tinggi tetap bukan jaminan.
    predicted = int(model.predict(features)[0])
    
    # Ambil kolom label 0 dari `classes_` supaya angka yang ditampilkan memang untuk phishing.
    phishing_index = list(model.classes_).index(0)
    return {
        "label": predicted,
        "prediction": "phishing" if predicted == 0 else "legitimate",
        "estimated_phishing_probability": float(model.predict_proba(features)[0, phishing_index]),
        "note": "Prediksi model, bukan jaminan keamanan. URL tidak dibuka.",
    }
