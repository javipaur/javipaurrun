import Link from "next/link";
import Logo from "./Logo";
import { getLastSync, timeAgo } from "@/lib/data-quality";

export default async function Footer() {
  const lastSync = await getLastSync();

  return (
    <footer className="bg-background border-t border-border mt-auto text-text-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="mb-4 inline-block">
              <Logo size={38} markOnly />
            </Link>
            <span className="sr-only">RunHub</span>
            <p className="text-sm text-text-tertiary leading-relaxed mt-2">
              Calendario y buscador de carreras en toda España: running, trail, ciclismo, triatlón, natación, híbridos y más, con carreras cerca de ti.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-text-primary text-sm mb-4">Disciplinas</h4>
            <ul className="space-y-2.5">
              <li><Link href="/carreras/tipo/running" className="text-sm text-text-secondary hover:text-primary transition-colors">Running</Link></li>
              <li><Link href="/carreras/tipo/trail" className="text-sm text-text-secondary hover:text-primary transition-colors">Trail</Link></li>
              <li><Link href="/carreras/tipo/ciclismo" className="text-sm text-text-secondary hover:text-primary transition-colors">Ciclismo</Link></li>
              <li><Link href="/carreras/tipo/triatlon" className="text-sm text-text-secondary hover:text-primary transition-colors">Triatlón</Link></li>
              <li><Link href="/carreras/tipo/natacion" className="text-sm text-text-secondary hover:text-primary transition-colors">Natación</Link></li>
              <li><Link href="/carreras/tipo/hibridos" className="text-sm text-text-secondary hover:text-primary transition-colors">Híbridos</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-text-primary text-sm mb-4">Provincias</h4>
            <ul className="space-y-2.5">
              <li><Link href="/carreras/alava" className="text-sm text-text-secondary hover:text-primary transition-colors">Álava/Araba</Link></li>
              <li><Link href="/carreras/bizkaia" className="text-sm text-text-secondary hover:text-primary transition-colors">Bizkaia</Link></li>
              <li><Link href="/carreras/gipuzkoa" className="text-sm text-text-secondary hover:text-primary transition-colors">Gipuzkoa</Link></li>
              <li><Link href="/carreras/cantabria" className="text-sm text-text-secondary hover:text-primary transition-colors">Cantabria</Link></li>
              <li><Link href="/carreras/burgos" className="text-sm text-text-secondary hover:text-primary transition-colors">Burgos</Link></li>
              <li><Link href="/carreras/navarra" className="text-sm text-text-secondary hover:text-primary transition-colors">Navarra</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-text-primary text-sm mb-4">Contenido</h4>
            <ul className="space-y-2.5">
              <li><Link href="/blog" className="text-sm text-text-secondary hover:text-primary transition-colors">Blog</Link></li>
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-primary transition-colors">Sobre mí</Link></li>
              <li><Link href="/calculadora-ritmo" className="text-sm text-text-secondary hover:text-primary transition-colors">Calculadora de ritmo</Link></li>
              <li><Link href="/ranking" className="text-sm text-text-secondary hover:text-primary transition-colors">Ranking</Link></li>
              <li><Link href="/completitud" className="text-sm text-text-secondary hover:text-primary transition-colors">Estado de los datos</Link></li>
              <li><Link href="/auth/register" className="text-sm text-text-secondary hover:text-primary transition-colors">Crear cuenta</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-text-primary text-sm mb-4">Legal</h4>
            <ul className="space-y-2.5">
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-primary transition-colors">Aviso legal</Link></li>
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-primary transition-colors">Privacidad</Link></li>
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-primary transition-colors">Cookies</Link></li>
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-primary transition-colors">Contacto</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-text-tertiary">
            &copy; {new Date().getFullYear()} RunHub. Todos los derechos reservados.
          </p>
          <p className="text-xs text-text-tertiary flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            {lastSync ? (
              <>
                Datos sincronizados {timeAgo(lastSync)} ·{" "}
                <Link href="/completitud" className="hover:text-text-secondary transition-colors">
                  ver cobertura
                </Link>
              </>
            ) : (
              "Calendario actualizado a diario"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
