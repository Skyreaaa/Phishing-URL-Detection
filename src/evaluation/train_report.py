"""Evaluasi train set dari model lokal yang sudah disimpan, tanpa fit ulang."""
import argparse
import json
from pathlib import Path

import joblib
import pandas as pd

from src.data.feature_extractor import transform_urls
from .metrics import summarize
from .report import render_matrix


def evaluate_train(run_dir):
    """Cek input satu run, prediksi tiap baris train, lalu simpan CSV, metrik, dan grafik."""
    folder = Path(run_dir)
    saved = json.loads((folder / "metrics.json").read_text(encoding="utf-8"))
    train = pd.read_csv(folder / "train.csv", usecols=["source_row", "URL", "label"],
                        keep_default_na=False)
    # source_row menghubungkan prediksi ke CSV sumber tanpa menyalin URL ke file hasil.
    if (len(train) != saved["train_rows"] or not train["source_row"].is_unique
            or not train["label"].isin([0, 1]).all()
            or train["URL"].str.strip().eq("").any()):
        raise ValueError("Train set tidak cocok dengan metadata run.")
    features = transform_urls(train["URL"])
    if list(features.columns) != saved["features"]:
        raise ValueError("Schema fitur train tidak cocok dengan metadata run.")

    # Hanya buka model lokal dari run sendiri. joblib tidak aman untuk model yang tidak dipercaya.
    model = joblib.load(folder / "model.joblib")
    if list(model.feature_names_in_) != saved["features"] or set(model.classes_) != {0, 1}:
        raise ValueError("Model tidak cocok dengan schema fitur atau label run.")
    predicted = model.predict(features)
    result = summarize(train["label"], predicted)
    result.update({"split": "train", "train_rows": len(train), "evaluation": "in_sample"})
    pd.DataFrame({
        "source_row": train["source_row"],
        "actual_label": train["label"],
        "predicted_label": predicted,
    }).to_csv(folder / "train_predictions.csv", index=False)
    (folder / "train_metrics.json").write_text(
        json.dumps(result, indent=2) + "\n", encoding="utf-8")
    render_matrix(result["confusion_matrix_order_legitimate_then_phishing"],
                  folder / "train_confusion_matrix.png", saved["train_rows"],
                  saved["test_rows"], split="train")
    return result


def main():
    """Terima folder split dari CLI dan tampilkan ringkasan akurasi train."""
    parser = argparse.ArgumentParser(description="Evaluasi train tanpa fit ulang.")
    parser.add_argument("--run-dir", type=Path, required=True)
    metrics = evaluate_train(parser.parse_args().run_dir)
    print(f"Train rows: {metrics['train_rows']:,} | Train accuracy: {metrics['accuracy']:.4%}")


if __name__ == "__main__":
    main()
