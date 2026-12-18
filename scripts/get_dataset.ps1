# Kami menyiapkan CSV PhiUSIIL dari sumber resmi UCI sebelum training.
# Kalau CSV belum ada, kami unduh ZIP dan hentikan proses bila unduhan gagal.
# Setelah ekstraksi, validasi memastikan 134.850 legitimate + 100.945 phishing
# = 235.795 baris. Output script ini adalah CSV siap pakai, bukan model.
# Kalau CSV sudah ada, download dilewati dan file tetap divalidasi. Script ini nggak memulai training.

$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $dir = 'data\raw\uci'
    $csv = Join-Path $dir 'PhiUSIIL_Phishing_URL_Dataset.csv'
    # Cek file yang dipakai config, bukan cuma keberadaan file ZIP.
    if (!(Test-Path -LiteralPath $csv -PathType Leaf)) {
        New-Item -ItemType Directory -Path 'data\raw' -Force | Out-Null
        $zip = 'data\raw\dataset-download.zip'
        # Timeout membatasi waktu tunggu. ZIP parsial nggak diekstrak kalau download gagal.
        curl.exe -4 -fLsS --connect-timeout 15 --max-time 600 'https://archive.ics.uci.edu/static/public/967/phiusiil%2Bphishing%2Burl%2Bdataset.zip' -o $zip
        if ($LASTEXITCODE -ne 0) { throw 'Unduhan resmi UCI belum selesai. Jangan pakai file parsial.' }
        Expand-Archive -LiteralPath $zip -DestinationPath $dir
    }
    # Pakai Python project agar validasi memakai loader yang sama dengan training.
    & .\.venv\Scripts\python.exe -c "from src.data.dataset_loader import load_dataset; d=load_dataset('data/raw/uci/PhiUSIIL_Phishing_URL_Dataset.csv',235795); assert d.label.value_counts().to_dict()=={1:134850,0:100945}; print('Data UCI terverifikasi: 235795 baris, label 0/1 sesuai.')"
    if ($LASTEXITCODE -ne 0) { throw 'Validasi dataset gagal.' }
} finally {
    Pop-Location
}
