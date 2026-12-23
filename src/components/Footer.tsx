import Link from "next/link";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import { getLastSync, timeAgo } from "@/lib/data-quality";
import { ArrowUpRight } from "lucide-react";

export default async function Footer({ lastSync }: { lastSync?: Date | null }) {
  const sync = lastSync !== undefined ? lastSync : await getLastSync();

  return (
    <footer className="bg-carbon text-chalk border-t border-carbon-line mt-auto">
      <div className="mx-auto max-w-[1288px] px-4 py-12 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Link href="/" aria-label="RunHub, inicio" className="inline-block">
              <Logo size={38} />
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-chalk/65">
              Calendario y buscador de carreras populares en toda España: asfalto, trail, medias maratones, maratones y más, con carreras cerca de ti.
            </p>
            <div className="mt-5 max-w-sm rounded-xl border border-carbon-line bg-white/5 p-2.5">
              <NewsletterForm />
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-light">Disciplinas</p>
            <ul className="mt-4 space-y-2.5 text-[13px] font-medium text-chalk/80">
              <li><Link href="/carreras/tipo/running" className="hover:text-primary-light transition-colors">Running</Link></li>
              <li><Link href="/carreras/tipo/trail" className="hover:text-primary-light transition-colors">Trail</Link></li>
              <li><Link href="/carreras/tipo/media-maraton" className="hover:text-primary-light transition-colors">Media maratón</Link></li>
              <li><Link href="/carreras/tipo/maraton" className="hover:text-primary-light transition-colors">Maratón</Link></li>
              <li><Link href="/carreras/tipo/ciclismo" className="hover:text-primary-light transition-colors">Ciclismo</Link></li>
              <li><Link href="/carreras/tipo/triatlon" className="hover:text-primary-light transition-colors">Triatlón</Link></li>
              <li><Link href="/carreras/tipo/natacion" className="hover:text-primary-light transition-colors">Natación</Link></li>
              <li><Link href="/carreras/tipo/hibridos" className="hover:text-primary-light transition-colors">Híbridos</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-light">Provincias</p>
            <ul className="mt-4 space-y-2.5 text-[13px] font-medium text-chalk/80">
              <li><Link href="/carreras/alava" className="hover:text-primary-light transition-colors">Álava/Araba</Link></li>
              <li><Link href="/carreras/bizkaia" className="hover:text-primary-light transition-colors">Bizkaia</Link></li>
              <li><Link href="/carreras/gipuzkoa" className="hover:text-primary-light transition-colors">Gipuzkoa</Link></li>
              <li><Link href="/carreras/cantabria" className="hover:text-primary-light transition-colors">Cantabria</Link></li>
              <li><Link href="/carreras/burgos" className="hover:text-primary-light transition-colors">Burgos</Link></li>
              <li><Link href="/carreras/navarra" className="hover:text-primary-light transition-colors">Navarra</Link></li>
              <li><Link href="/carreras" className="hover:text-primary-light transition-colors">Todas las provincias</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-light">Explorar</p>
            <ul className="mt-4 space-y-2.5 text-[13px] font-medium text-chalk/80">
              <li><Link href="/calendario" className="hover:text-primary-light transition-colors">Calendario</Link></li>
              <li><Link href="/blog" className="hover:text-primary-light transition-colors">Blog</Link></li>
              <li><Link href="/about" className="hover:text-primary-light transition-colors">Sobre RunHub</Link></li>
              <li><Link href="/calculadora-ritmo" className="hover:text-primary-light transition-colors">Calculadora de ritmo</Link></li>
              <li><Link href="/ranking" className="hover:text-primary-light transition-colors">Ranking</Link></li>
              <li><Link href="/comparar" className="hover:text-primary-light transition-colors">Comparador</Link></li>
              <li><Link href="/completitud" className="hover:text-primary-light transition-colors">Completitud de datos</Link></li>
              <li><Link href="/enviar-carrera" className="hover:text-primary-light transition-colors">Enviar una carrera</Link></li>
              <li><Link href="/auth/register" className="hover:text-primary-light transition-colors">Crear cuenta</Link></li>
              <li><Link href="/admin" className="hover:text-primary-light transition-colors">Panel admin</Link></li>
              <li>
                <Link
                  href="https://github.com/javipaur/javipaurrun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-primary-light transition-colors"
                >
                  Código fuente <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-carbon-line pt-6 text-[12px] text-chalk/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} RunHub · Carreras populares en España</span>
          {sync ? (
            <span className="tabular">
              Datos sincronizados {timeAgo(sync)} ·{" "}
              <Link href="/completitud" className="hover:text-chalk transition-colors">
                ver cobertura
              </Link>
            </span>
          ) : (
            <span>Calendario actualizado a diario</span>
          )}
        </div>
      </div>
    </footer>
  );
}
