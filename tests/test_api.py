"""Tes kontrak API lokal; model kecil di sini hanya fixture unit test."""

import http.client
import json
import threading
import unittest

from src.api import PredictionServer
from src.data.feature_extractor import transform_urls
from src.inference.predict import predict_loaded
from src.model.random_forest import create_model


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        urls = ["https://example.test/", "example.test/page", "http://example.test/a", "https://example.test/abc"]
        cls.model = create_model({"n_estimators": 2, "random_state": 42}).fit(transform_urls(urls), [0, 1, 0, 1])

    def setUp(self):
        self.server = PredictionServer(("127.0.0.1", 0), self.model)
        self.worker = threading.Thread(target=self.server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True)
        self.worker.start()
        self.addCleanup(self.worker.join, 2)
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def request(self, method, path, data=None, media_type="application/json"):
        conn = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=3)
        try:
            conn.request(method, path, body=data, headers={"Content-Type": media_type})
            res = conn.getresponse()
            return res.status, json.loads(res.read())
        finally:
            conn.close()

    def test_prediction_matches_inference_and_features(self):
        url = "example.test/demo?ref=https://example.test/"
        status, result = self.request("POST", "/api/predict", json.dumps({"url": url}))
        self.assertEqual(status, 200)
        features = result.pop("features")
        self.assertEqual(result, predict_loaded(self.model, url))
        self.assertEqual(features, transform_urls([url]).to_dict(orient="records")[0])
        self.assertEqual(len(features), 18)
        self.assertEqual(features["explicit_https"], 0)

    def test_health_and_unavailable_model(self):
        self.assertEqual(self.request("GET", "/api/health"), (200, {"status": "ready"}))
        self.server.model = None
        self.assertEqual(self.request("GET", "/api/health"), (503, {"status": "unavailable"}))
        status, _ = self.request("POST", "/api/predict", '{"url":"https://example.test/"}')
        self.assertEqual(status, 503)

    def test_invalid_body_and_url(self):
        for data in ("{", "[]", "{}", '{"url":42}', '{"url":" "}', '{"url":"ftp://example.test"}', '{"url":"https://[broken"}'):
            with self.subTest(data=data):
                self.assertEqual(self.request("POST", "/api/predict", data)[0], 400)

    def test_request_limits_and_routes(self):
        self.assertEqual(self.request("POST", "/api/predict", "x" * 16_385)[0], 413)
        self.assertEqual(self.request("POST", "/api/predict", "test", "text/plain")[0], 415)
        self.assertEqual(self.request("GET", "/api/predict")[0], 405)
        self.assertEqual(self.request("POST", "/missing", "{}")[0], 404)


if __name__ == "__main__":
    unittest.main()
