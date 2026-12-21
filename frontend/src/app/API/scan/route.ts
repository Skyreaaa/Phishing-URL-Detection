import { NextResponse } from "next/server";
import { getMockResultByUrl } from "@/data/mockData";
import { validateUrl } from "@/lib/urlValidator";
import type { ScanResult } from "@/types/phishing";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      url?: unknown;
    } | null;

    if (!body || typeof body.url !== "string") {
      return NextResponse.json(
        { error: "Parameter 'url' wajib berupa teks." },
        { status: 400 }
      );
    }

    const validation = validateUrl(body.url);
    if (!validation.isValid || !validation.normalizedUrl) {
      return NextResponse.json(
        { error: validation.error ?? "Format URL tidak valid." },
        { status: 400 }
      );
    }

    const simulated = getMockResultByUrl(validation.normalizedUrl);
    const result: ScanResult = {
      ...simulated,
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses permintaan." },
      { status: 500 }
    );
  }
}