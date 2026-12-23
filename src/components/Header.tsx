"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Search, MapPin, User, Moon, Sun } from "lucide-react";
import Logo from "./Logo";
import SearchAutocomplete from "./SearchAutocomplete";
import LangSwitcher from "./LangSwitcher";
import { useTheme } from "./ThemeProvider";

const navLinks = [
  { href: "/calendario", label: "Calendario" },
  { href: "/carreras", label: "Carreras" },
  { href: "/ranking", label: "Resultados" },
  { href: "/comparar", label: "Comparador" },
  { href: "/blog", label: "Guías" },
];

export default function Header() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [openMenu, setOpenMenu] = useState<{ kind: "menu" | "search"; path: string } | null>(null);
  const menuOpen = openMenu?.kind === "menu" && openMenu.path === pathname;
  const searchOpen = openMenu?.kind === "search" && openMenu.path === pathname;

  useEffect(() => {
    if (!openMenu) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenu]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 h-[73px] bg-carbon text-chalk border-b border-carbon-line">
      <div className="mx-auto flex h-full max-w-[1288px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="RunHub, inicio">
          <Logo size={34} />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 text-[14px] font-semibold transition-colors rounded-lg ${
                isActive(link.href)
                  ? "text-primary-light"
                  : "text-chalk/85 hover:text-chalk hover:bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setOpenMenu((v) => (v?.kind === "search" && v.path === pathname ? null : { kind: "search", path: pathname }))}
          className="hidden md:inline-flex items-center gap-2 rounded-lg border border-carbon-line bg-white/5 px-3 py-2 text-[13px] font-medium text-chalk/70 hover:text-chalk hover:border-chalk/30 transition-colors"
          aria-label="Buscar carreras"
          aria-expanded={searchOpen}
        >
          <Search size={15} aria-hidden="true" />
          <span>Buscar carreras</span>
        </button>

        <Link
          href="/carreras"
          className="hidden sm:inline-flex items-center gap-1.5 px-2 py-2 text-[13px] font-semibold text-chalk/85 hover:text-primary-light transition-colors"
          title="Carreras por provincia"
        >
          <MapPin size={15} aria-hidden="true" />
          <span>Tu zona</span>
        </Link>

        <div className="hidden sm:flex items-center gap-1 [&_button]:text-chalk/75 [&_button]:hover:text-chalk [&_button]:hover:bg-white/10">
          <LangSwitcher />
          <button
            type="button"
            onClick={toggle}
            className="rounded-lg p-2 transition-colors"
            aria-label="Cambiar modo oscuro/claro"
          >
            {theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
        </div>

        <Link
          href="/admin"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-carbon-line px-3.5 py-2 text-[13px] font-bold text-chalk hover:bg-white/10 transition-colors"
        >
          <User size={15} aria-hidden="true" />
          <span>Entrar</span>
        </Link>

        <button
          type="button"
          onClick={() => setOpenMenu((v) => (v?.kind === "menu" && v.path === pathname ? null : { kind: "menu", path: pathname }))}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-chalk hover:bg-white/10 transition-colors lg:hidden"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {searchOpen && (
        <div className="border-t border-carbon-line bg-carbon px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-[1288px]">
            <SearchAutocomplete />
          </div>
        </div>
      )}

      {menuOpen && (
        <nav
          className="border-t border-carbon-line bg-carbon px-4 py-4 sm:px-6 lg:hidden max-h-[calc(100vh-73px)] overflow-y-auto"
          aria-label="Menú móvil"
        >
          <div className="mx-auto flex max-w-[1288px] flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2.5 text-[15px] font-semibold ${
                  isActive(link.href) ? "text-primary-light bg-white/5" : "text-chalk hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/carreras"
              className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-chalk hover:bg-white/5"
            >
              Tu zona · Provincias
            </Link>
            <Link
              href="/enviar-carrera"
              className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-chalk hover:bg-white/5"
            >
              Enviar una carrera
            </Link>
            <Link
              href="/offline"
              className="rounded-lg px-3 py-2.5 text-[15px] font-semibold text-chalk hover:bg-white/5"
            >
              Modo offline
            </Link>
            <div className="flex items-center gap-3 px-3 py-2 [&_button]:text-chalk/80 [&_button]:hover:text-chalk [&_button]:hover:bg-white/10">
              <LangSwitcher />
              <button
                type="button"
                onClick={toggle}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-[14px] font-semibold transition-colors"
              >
                {theme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                {theme === "dark" ? "Modo claro" : "Modo oscuro"}
              </button>
            </div>
            <Link
              href="/admin"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-display text-[16px] font-extrabold uppercase tracking-[0.03em] text-carbon"
            >
              <User size={16} aria-hidden="true" />
              Entrar
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
