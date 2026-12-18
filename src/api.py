"""API HTTP lokal untuk prediksi PhishGuard. Jalankan dari root dengan python -m src.api."""

import argparse
import json
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import joblib

from src.data.feature_extractor import extract_url_features
from src.inference.predict import predict_loaded

_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MODEL = _ROOT / "outputs/visible-80-20-20261212-123625/80_20/model.joblib"
BODY_LIMIT = 16_384
URL_LIMIT = 4_096


def validate_url(url):
    """Kami validasi format, tapi tidak menambah skema ke teks yang dikirim ke model."""
    if not isinstance(url, str):
        raise ValueError("Field url harus berupa teks.")
    url = url.strip()
    if not url or len(url) > URL_LIMIT or any(c.isspace() for c in url):
        raise ValueError("URL harus berisi 1–4096 karakter tanpa spasi.")
    try:
        # Awalan // hanya untuk parsing URL tanpa skema. Nilai yang dikembalikan tidak berubah.
        for_parser = url if re.match(r"^[a-z][a-z0-9+.-]*://", url, re.I) or url.startswith("//") else "//" + url
        parsed = urlsplit(for_parser)
        host = parsed.hostname
        port = parsed.port  # Memastikan port, bila dicantumkan, bisa diparsing.
    except ValueError:
        raise ValueError("Format URL tidak valid.") from None
    if parsed.scheme.lower() not in {"", "http", "https"} or not host:
        raise ValueError("Gunakan URL HTTP/HTTPS atau hostname tanpa skema.")
    if port == 0:
        raise ValueError("Port URL tidak valid.")
    return url


class PredictionServer(ThreadingHTTPServer):
    """Server lokal menggunakan model yang sama untuk tiap request, tanpa fit ulang."""

    def __init__(self, address, model):
        self.model = model
        super().__init__(address, PredictionHandler)


class PredictionHandler(BaseHTTPRequestHandler):
    """Kami terima JSON, kembalikan JSON, dan tidak mencatat URL milik pengguna."""

    def setup(self):
        self.request.settimeout(5)
        super().setup()

    def log_message(self, format, *args):
        # Log bawaan menyimpan baris request, termasuk query string. Tidak diperlukan di sini.
        return

    def _json(self, status, payload):
        raw = json.dumps(payload, ensure_ascii=False, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == "/api/health":
            ready = self.server.model is not None
            self._json(200 if ready else 503, {"status": "ready" if ready else "unavailable"})
        elif self.path == "/api/predict":
            self._json(405, {"error": "Gunakan POST untuk prediksi."})
        else:
            self._json(404, {"error": "Endpoint tidak ditemukan."})

    def do_POST(self):
        if self.path != "/api/predict":
            self._json(404, {"error": "Endpoint tidak ditemukan."})
            return
        if self.headers.get_content_type() != "application/json":
            self._json(415, {"error": "Kirim Content-Type application/json."})
            return
        try:
            length = int(self.headers.get("Content-Length", ""))
            if length <= 0:
                raise ValueError
        except ValueError:
            self._json(400, {"error": "Body JSON diperlukan."})
            return
        if length > BODY_LIMIT:
            self._json(413, {"error": "Body request terlalu besar."})
            return
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(body, dict):
                raise ValueError("Body harus berupa objek JSON dengan field url.")
            url = validate_url(body.get("url"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._json(400, {"error": "Body JSON tidak valid."})
            return
        except TimeoutError:
            self._json(408, {"error": "Body request tidak diterima tepat waktu."})
            return
        except ValueError as exc:
            self._json(400, {"error": str(exc)})
            return

        if self.server.model is None:
            self._json(503, {"error": "Model belum tersedia. Hubungi pengelola backend lokal."})
            return
        try:
            result = predict_loaded(self.server.model, url, include_features=True)
        except Exception as exc:
            print(f"Prediksi gagal: {type(exc).__name__}", flush=True)
            self._json(500, {"error": "Prediksi tidak berhasil diproses."})
            return
        self._json(200, result)


def main():
    """Kami load artefak lokal tepercaya sekali dan listen hanya di 127.0.0.1."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, default=DEFAULT_MODEL)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    try:
        model = joblib.load(args.model)
        expected = list(extract_url_features("https://example.test/"))
        if list(model.feature_names_in_) != expected or set(model.classes_) != {0, 1}:
            raise ValueError("Schema model tidak sesuai dengan 18 fitur dan dua label proyek.")
    except Exception as exc:
        model = None
        print(f"Model tidak tersedia: {type(exc).__name__}: {exc}", flush=True)

    with PredictionServer(("127.0.0.1", args.port), model) as server:
        print(f"PhishGuard API: http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
