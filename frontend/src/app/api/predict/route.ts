import { NextResponse } from "next/server";

const BACKEND_PREDICT_URL = "http://127.0.0.1:8000/api/predict";
const MAX_BODY_BYTES = 16_384;
const REQUEST_TIMEOUT_MS = 10_000;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type harus application/json." },
      { status: 415 }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Gagal membaca body permintaan." },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Ukuran body melebihi batas maksimal 16.384 byte." },
      { status: 413 }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid." },
      { status: 400 }
    );
  }

  const url =
    parsed && typeof parsed === "object" && "url" in parsed
      ? (parsed as { url?: unknown }).url
      : undefined;

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json(
      { error: "Parameter 'url' wajib berupa teks dan tidak boleh kosong." },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(BACKEND_PREDICT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const data = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const message =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : `Backend mengembalikan error (HTTP ${upstream.status}).`;
      return NextResponse.json({ error: message }, { status: upstream.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      return NextResponse.json(
        { error: "Permintaan ke backend melebihi batas waktu (timeout)." },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Backend API belum berjalan di http://127.0.0.1:8000. Jalankan server backend dengan: .\\.venv\\Scripts\\python.exe -m src.api",
      },
      { status: 503 }
    );
  }
}
