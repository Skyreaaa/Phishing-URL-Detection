# Bikin file evaluasi dari prediksi test yang udah tersimpan. Tidak ada fit ulang.
import argparse
import csv
import json
import math
from pathlib import Path

import pandas as pd
from matplotlib.backends.backend_agg import FigureCanvasAgg
from matplotlib.figure import Figure
from matplotlib.patches import Rectangle

from .metrics import summarize

LABELS = ("Legitimate (1)", "Phishing (0)")
METRICS = (
    ("accuracy", "Accuracy"),
    ("precision_phishing", "Precision phishing"),
    ("recall_phishing", "Recall phishing"),
    ("f1_phishing", "F1 phishing"),
)


def render_matrix(matrix, destination, train_rows, test_rows, *, split="test"):
    """Kami menerima matriks 2 x 2, lokasi PNG, ukuran tiap split, dan nama split.
    Kami menggambar empat jumlah yang sudah dihitung: label asli pada baris,
    prediksi pada kolom. Urutannya legitimate (1) dulu, lalu phishing (0).
    Fungsi ini hanya menggambar hasil, tidak menjalankan predict atau fit.
    """
    fig = Figure(figsize=(9, 6), dpi=200, facecolor="#f7f9fc")
    FigureCanvasAgg(fig)
    ax = fig.add_axes([.28, .19, .55, .61])
    for row in range(2):
        for col in range(2):
            correct = row == col
            ax.add_patch(Rectangle(
                (col-.49, row-.49), .98, .98,
                facecolor="#d6eef1" if correct else "#fee5dc", linewidth=0,
            ))
            count = f"{matrix[row][col]:,}".replace(",", ".")
            ax.text(col, row-.07, count, ha="center", va="center", fontsize=24,
                    color="#122635", fontweight="bold")
            ax.text(col, row+.18, "Benar" if correct else "Salah", ha="center",
                    va="center", fontsize=10, color="#344858")
    ax.set_xlim(-.5, 1.5)
    ax.set_ylim(1.5, -.5)
    ax.set_xticks([0, 1], LABELS)
    ax.set_yticks([0, 1], LABELS)
    ax.set_xlabel("Prediksi model", labelpad=10, color="#233847")
    ax.set_ylabel("Label asli", labelpad=14, color="#233847")
    ax.tick_params(length=0, labelsize=11, colors="#233847")
    for spine in ax.spines.values():
        spine.set_visible(False)
    fig.text(.09, .92, "Confusion matrix", fontsize=27, color="#122635", fontweight="bold")
    fig.text(.09, .857, f"Random Forest | PhiUSIIL | {train_rows:,} train / {test_rows:,} test".replace(",", "."),
             fontsize=12, color="#344858")
    fig.text(.09, .055, f"Angka di tiap kotak adalah jumlah URL pada {split} set.", fontsize=10, color="#344858")
    fig.savefig(destination, dpi=200)


def make_report(run_dir):
    """Kami membaca metrics.json dan test_predictions.csv dari satu folder split.
    Kami cek jumlah baris, keunikan source_row, serta label asli dan prediksi.
    Metrik dan matriks dihitung ulang dari CSV lalu dicocokkan dengan metadata.
    Kalau hasilnya beda, kami hentikan proses sebelum membuat laporan.
    Kalau cocok, kami simpan PNG, ringkasan metrik CSV, dan laporan Markdown.
    """
    folder = Path(run_dir)
    saved = json.loads((folder / "metrics.json").read_text(encoding="utf-8"))
    predictions = pd.read_csv(folder / "test_predictions.csv",
                              usecols=["source_row", "actual_label", "predicted_label"])
    # Jangan ekspor apa pun saat prediksi tidak cocok dengan metadata hasil training.
    if len(predictions) != saved["test_rows"] or not predictions["source_row"].is_unique:
        raise ValueError("Jumlah atau index baris prediksi test nggak cocok.")
    for column in ("actual_label", "predicted_label"):
        if not predictions[column].isin([0, 1]).all():
            raise ValueError(f"Label test di {column} harus 0 atau 1.")
    actual = summarize(predictions["actual_label"], predictions["predicted_label"])
    matrix_key = "confusion_matrix_order_legitimate_then_phishing"
    if actual[matrix_key] != saved[matrix_key] or any(
        not math.isclose(actual[key], saved[key], rel_tol=1e-10, abs_tol=1e-12) for key, _ in METRICS
    ):
        raise ValueError("Metrik hasil hitung ulang nggak cocok dengan metrics.json.")
    matrix = actual[matrix_key]
    tn, fp = matrix[0]
    fn, tp = matrix[1]
    render_matrix(matrix, folder / "confusion_matrix.png", saved["train_rows"], saved["test_rows"])
    with (folder / "metrics_summary.csv").open("w", encoding="utf-8-sig", newline="") as fd:
        writer = csv.writer(fd)
        writer.writerow(["metric", "value"])
        writer.writerows((key, actual[key]) for key, _ in METRICS)
        writer.writerows([("true_negative", tn), ("false_positive", fp), ("false_negative", fn), ("true_positive", tp)])
    lines = [
        "# Hasil evaluasi Random Forest",
        "",
        f"- Dataset: PhiUSIIL, {saved['rows']:,} baris.",
        f"- Split train:test: {folder.name.replace('_', ':')} ({saved['train_rows']:,} train dan {saved['test_rows']:,} test).",
        f"- Fitur: {saved['feature_count']} angka dari teks URL.",
        f"- Jumlah pohon: {saved['config']['model']['n_estimators']}.",
        "",
        "## Metrik test",
        "",
        "| Metrik | Nilai |",
        "|---|---:|",
        *(f"| {name} | {actual[key]:.2%} |" for key, name in METRICS),
        "",
        "## Confusion matrix",
        "",
        "| Label asli / prediksi | Legitimate (1) | Phishing (0) |",
        "|---|---:|---:|",
        f"| Legitimate (1) | {tn} | {fp} |",
        f"| Phishing (0) | {fn} | {tp} |",
        "",
        f"Model meloloskan {fn} phishing (false negative) dan menandai {fp} legitimate sebagai phishing (false positive).",
        "Hasil ini berasal dari split acak per baris, bukan pengujian khusus pada domain yang belum pernah muncul di train set.",
        "",
        "Gambar: [confusion_matrix.png](confusion_matrix.png). Angka mentah: [metrics_summary.csv](metrics_summary.csv).",
    ]
    (folder / "evaluation_report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    """Kami membaca --run-dir dari terminal dan meneruskannya ke make_report().
    Perintah ini membuat ulang laporan test dari data yang sudah tersimpan.
    Kami tidak memuat model, mengulangi predict, atau menjalankan fit.
    """
    parser = argparse.ArgumentParser(description="Buat laporan dari prediksi test yang sudah ada.")
    parser.add_argument("--run-dir", type=Path, required=True)
    args = parser.parse_args()
    make_report(args.run_dir)
    print(f"Laporan test siap: {args.run_dir.resolve()}")


if __name__ == "__main__":
    main()
