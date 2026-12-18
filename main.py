# Entry point project. File ini yang jalan waktu lo ketik `python main.py train` atau `python main.py predict`.
# Isinya cuma baca argumen CLI dan nerusin kerja ke modul yang sesuai. Algoritma dan feature extraction ada di file lain.

import argparse
from datetime import datetime
import json
from pathlib import Path

def main():
    """Kami menerima perintah dari terminal dan menentukan proses yang dijalankan.
    Mode train membaca config.yaml, lalu memberi konfigurasi dan folder hasil ke run().
    Mode predict mengirim path model dan satu URL ke predict(), lalu mencetak label dan
    skornya sebagai JSON. Fungsi ini tidak membuka situs dan tidak menghitung fitur sendiri.
    """
    # Daftarin dua subcommand. `train` perlu config dan folder output; `predict` perlu path model
    # dan satu URL sebagai teks.
    cli = argparse.ArgumentParser(description="Klasifikasi defensif URL, tanpa membuka situs.")
    subs = cli.add_subparsers(dest="mode", required=True)
    train = subs.add_parser("train")
    train.add_argument("--config", default="config.yaml")
    train.add_argument("--output", type=Path, default=Path("outputs") / datetime.now().strftime("%Y%m%d-%H%M%S"))
    pred = subs.add_parser("predict")
    pred.add_argument("--model", type=Path, required=True)
    pred.add_argument("--url", required=True)
    args = cli.parse_args()
    # Mode train baca `config.yaml`, lalu `run()` yang urus dataset, split, fitting, evaluasi, dan
    # penyimpanan hasil.
    if args.mode == "train":
        import yaml
        from src.model.train import run
        with open(args.config, encoding="utf-8") as fd:
            run(yaml.safe_load(fd), args.output)
    # Mode predict pakai model yang udah tersimpan. Output JSON gampang dibaca di terminal atau
    # dipakai lagi di app.
    else:
        from src.inference.predict import predict
        print(json.dumps(predict(args.model, args.url), indent=2))

if __name__ == "__main__":
    main()
