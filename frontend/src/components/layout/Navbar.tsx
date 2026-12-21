"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, ShieldCheck, Sun, X } from "lucide-react";
import Image from "next/image";

const THEME_STORAGE_KEY = "phishguard_theme_v1";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/edukasi", label: "Edukasi" },
  { href: "/tentang", label: "Tentang" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const handleToggleTheme = () => {
    const root = document.documentElement;
    const nextIsDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextIsDark);
    setIsDark(nextIsDark);

    try {
      window.localStorage.setItem(
        THEME_STORAGE_KEY,
        nextIsDark ? "dark" : "light"
      );
    } catch {
      // Abaikan jika penyimpanan browser dibatasi
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/50 bg-surface-lowest/95 backdrop-blur-sm transition-colors duration-150 ease-out">
      <div className="mx-auto flex h-16 max-w-280 items-center justify-between px-4 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* Brand */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:justify-self-start"
          onClick={() => setMobileOpen(false)}
        >
          <Image
            src="/logo_phishguard.png"
            alt="Logo PhishGuard"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg object-contain"
            priority
          />
          {/* <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant/40 bg-surface-variant text-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span> */}
          <span className="font-display text-lg font-bold tracking-tight">
            <span className="text-primary">Phish</span>
            <span className="text-secondary">Guard</span>
          </span>
        </Link>

        {/* Navigasi Desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-outline-variant/60 bg-surface-lowest px-1.5 py-1 md:flex md:justify-self-center"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-1.5 text-sm transition-colors duration-120 ease-out ${
                  active
                    ? "bg-surface-low/80 font-semibold text-primary"
                    : "font-medium text-on-surface-variant hover:bg-surface-low/60 hover:text-on-surface"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute right-3.5 bottom-1 left-3.5 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Kontrol Kanan: Toggle Tema + Hamburger Mobile */}
        <div className="flex items-center gap-2 md:justify-self-end">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
            }
            aria-pressed={isDark}
            title={isDark ? "Mode terang" : "Mode gelap"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-low/80 text-on-surface-variant transition-colors duration-120 ease-out hover:border-primary/50 hover:bg-surface-variant hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
            <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-lowest text-on-surface-variant transition-colors duration-120 ease-out hover:bg-surface-low md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Dropdown Mobile */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi mobile"
          className="border-t border-outline-variant/50 bg-surface-lowest px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-120 ease-out ${
                    active
                      ? "bg-surface-variant/70 font-semibold text-primary"
                      : "font-medium text-on-surface-variant hover:bg-surface-low"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}