import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/edukasi", label: "Edukasi" },
  { href: "/tentang", label: "Tentang" },
];

export default function Footer() {
  return (
    <footer className="border-t border-outline-variant/50 bg-surface-lowest">
      <div className="mx-auto flex max-w-280 flex-col items-center justify-between gap-4 px-4 py-5 text-xs text-on-surface-variant sm:flex-row sm:px-8">
        <p>
          <span className="font-semibold text-on-surface">PhishGuard</span>
          {" — "}Antarmuka simulasi siap integrasi model AI.
        </p>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center justify-center gap-6"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-medium transition-colors duration-120 ease-out hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}