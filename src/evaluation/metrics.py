# Bandingin `truth` (label asli) dengan `predicted` (output model). File ini cuma evaluasi, nggak mengubah model atau data.

from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score

def summarize(truth, predicted):
    """Terima label asli dan label prediksi. Balikin accuracy, precision/recall/F1 untuk phishing, dan confusion matrix berurutan legitimate lalu phishing."""
    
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
