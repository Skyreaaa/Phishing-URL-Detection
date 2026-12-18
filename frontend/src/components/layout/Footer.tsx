import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/edukasi", label: "Edukasi" },
  { href: "/tentang", label: "Tentang" },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600" />
          <span className="font-semibold text-slate-700">PhishGuard</span>
          <span aria-hidden="true">•</span>
          <span>Antarmuka simulasi (siap integrasi model AI)</span>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center justify-center gap-5"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
