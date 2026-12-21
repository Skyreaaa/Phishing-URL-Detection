# Bandingin `truth` (label asli) dengan `predicted` (output model). File ini cuma evaluasi, nggak mengubah model atau data.

from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score

def summarize(truth, predicted):
    """Kami menerima label asli dan prediksi dengan urutan baris yang sama.
    Matriks kami susun dengan baris label asli, kolom prediksi, urutan 1 lalu 0.
    Phishing (0) kami jadikan kelas positif. Dari test run 80:20: TP=19.988
    (phishing terdeteksi), TN=26.945 (legitimate benar), FP=25 (legitimate
    salah ditandai), FN=201 (phishing terlewat).
    - Accuracy: (19.988 + 26.945) / 47.159 = 99,52%.
    - Precision: 19.988 / (19.988 + 25) = 99,88%.
    - Recall: 19.988 / (19.988 + 201) = 99,00%.
    - F1: (2 x 19.988) / (2 x 19.988 + 25 + 201) = 99,44%.
    Outputnya dictionary berisi metrik dalam skala 0 sampai 1 dan matriks hitungan.
    Fungsi ini hanya mengevaluasi hasil. Model dan data tidak diubah.
    """
    
    # Accuracy = bagian dari semua prediksi yang benar. Precision phishing = dari URL yang ditandai,
    # berapa yang benar phishing. Recall phishing = dari phishing yang ada, berapa yang ketemu. F1
    # menyeimbangkan precision dan recall. Confusion matrix: baris label asli, kolom prediksi,
    # urutannya legitimate lalu phishing.
    return {
        "accuracy": accuracy_score(truth, predicted),
        "precision_phishing": precision_score(truth, predicted, pos_label=0, zero_division=0),
        "recall_phishing": recall_score(truth, predicted, pos_label=0, zero_division=0),
        "f1_phishing": f1_score(truth, predicted, pos_label=0, zero_division=0),
        "confusion_matrix_order_legitimate_then_phishing": confusion_matrix(truth, predicted, labels=[1, 0]).tolist(),
    }
