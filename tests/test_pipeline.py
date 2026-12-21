# Tes kecil untuk ngecek kontrak antarbagian pipeline tanpa download atau train di seluruh PhiUSIIL.
# Data fiktif di sini cuma buat tes kode. Metrik eksperimen untuk laporan diambil dari run yang memakai dataset asli.

import unittest

import pandas as pd

from src.data.data_splitter import split_data
from src.data.feature_extractor import extract_url_features, transform_urls
from src.data.preprocessing import prepare_split
from src.evaluation.metrics import summarize
from src.model.random_forest import create_model

class PipelineTests(unittest.TestCase):
    # Cek fitur angka, input dengan IP, dan fallback waktu parser ketemu URL yang formatnya rusak.
    def test_feature_schema(self):
        """Kami memeriksa schema fitur, hitungan digit, query, dan hostname yang berupa IP.
        Kami juga cek bahwa input dengan alamat yang gagal diparsing tetap menghasilkan
        fitur teks. Nilai tes kecil ini bukan hasil eksperimen pada dataset PhiUSIIL.
        """
        values = extract_url_features("https://example.test/a42?a=1")
        self.assertGreaterEqual(len(values), 10)
        self.assertEqual(values["digit_count"], 3)
        self.assertEqual(values["has_query"], 1)
        self.assertEqual(extract_url_features("https://[::1]/")["hostname_is_ip"], 1)
        self.assertGreaterEqual(transform_urls(["https://[invalid"]).shape[1], 10)

    # Cek baris train/test nggak tumpang tindih, kolom fitur cocok, dan model kecil bisa bikin satu
    # prediksi per baris test.
    def test_split_train_and_predict(self):
        """Kami menggunakan 20 baris khusus unit test untuk memeriksa pipeline.
        Kami pastikan source_row train/test tidak tumpang tindih, urutan fitur sama,
        dan model kecil menghasilkan satu prediksi per baris test.
        """
        data = pd.DataFrame({"URL": [f"https://example.test/{i}" for i in range(20)], "label": [0,1]*10})
        a, b = split_data(data, .2, 42)
        self.assertTrue(a.index.intersection(b.index).empty)
        x, y = prepare_split(a, b)
        self.assertListEqual(list(x), list(y))
        model = create_model({"n_estimators": 2, "random_state": 42}).fit(x, a["label"])
        self.assertEqual(len(model.predict(y)), len(b))

    # Pakai label yang jawabannya kita tahu untuk memastikan precision dan recall benar-benar
    # dihitung untuk phishing.
    def test_phishing_is_positive_class(self):
        """Kami mengecek bahwa label 0 dianggap kelas positif.
        Pada input unit test ada dua phishing dan satu yang terdeteksi, jadi recall=1/2.
        Satu prediksi phishing itu benar, jadi precision=1/1. Ini bukan metrik run asli.
        """
        stats = summarize([0, 0, 1], [0, 1, 1])
        self.assertEqual(stats["recall_phishing"], .5)
        self.assertEqual(stats["precision_phishing"], 1)

if __name__ == "__main__":
    unittest.main()
