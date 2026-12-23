"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LocateFixed, MapPin, Navigation, ArrowRight } from "lucide-react";
import { provinces } from "@/lib/utils";
import { VISITOR_DISMISSED_KEY, VISITOR_LOCATION_KEY } from "@/lib/visitor-location";

interface NearbyRace {
  id: string;
  name: string;
  slug: string;
  type: string;
  distance?: string | null;
  location: string;
  province: string;
  date: string;
  latitude: number;
  longitude: number;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatKm(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 100) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export default function NearbyRaces({
  races,
  defaultLocation = "Madrid, 40.4168, -3.7038",
}: {
  races: NearbyRace[];
  defaultLocation?: string;
}) {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "granted" | "denied" | "unsupported">("idle");
  const [error, setError] = useState("");

  function requestLocation(opts?: { silent?: boolean }) {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      if (!opts?.silent) {
        setStatus("unsupported");
        setError("Tu navegador no soporta geolocalizaci?n.");
      }
      return;
    }
    setStatus("loading");
    setError("");

    let settled = false;
    const fail = (msg: string) => {
      if (settled) return;
      settled = true;
      setStatus(opts?.silent ? "idle" : "denied");
      setError(opts?.silent ? "" : msg);
    };

    const watchdog = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      setStatus("idle");
      if (!opts?.silent) setError("No se pudo obtener tu ubicaci?n. Permite el acceso a la ubicaci?n (y usa HTTPS) e int?ntalo de nuevo.");
    }, 12000);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(watchdog);
        if (settled) return;
        settled = true;
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(next);
        setStatus("granted");
        try {
          const raw = localStorage.getItem(VISITOR_LOCATION_KEY);
          const prev = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
          localStorage.setItem(VISITOR_LOCATION_KEY, JSON.stringify({ ...prev, ...next }));
          localStorage.removeItem(VISITOR_DISMISSED_KEY);
        } catch { /* ignore */ }
      },
      (err) => {
        window.clearTimeout(watchdog);
        fail(
          err?.code === 1
            ? "Has denegado el acceso a la ubicaci?n. Act?valo en tu navegador para ver carreras cerca de ti."
            : "No se pudo obtener tu ubicaci?n en este momento. Int?ntalo de nuevo."
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  const autoAsked = useRef(false);
  // Al acceder: reutiliza ubicaci?n guardada o pide permiso autom?ticamente.
  useEffect(() => {
    if (autoAsked.current) return;
    autoAsked.current = true;
    try {
      if (localStorage.getItem(VISITOR_DISMISSED_KEY) === "1") return;
      const raw = localStorage.getItem(VISITOR_LOCATION_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { lat?: number; lng?: number };
        if (typeof saved.lat === "number" && typeof saved.lng === "number") {
          const savedCoords = { lat: saved.lat, lng: saved.lng };
          queueMicrotask(() => {
            setCoords(savedCoords);
            setStatus("granted");
          });
          return;
        }
      }
    } catch { /* ignore */ }
    // Pide ubicaci?n al entrar (el navegador muestra el aviso de permiso).
    queueMicrotask(() => requestLocation({ silent: true }));
  }, []);

  let sorted: { race: NearbyRace; km: number }[] = [];
  if (coords) {
    sorted = races
      .map((race) => ({
        race,
        km: haversineKm(coords.lat, coords.lng, race.latitude, race.longitude),
      }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 6);
  }

  const showList = status === "granted" && coords;
  const fallbackCity = defaultLocation.split(",")[0].trim();
  const calendarBase = coords ? `/calendario?lat=${coords.lat.toFixed(5)}&lng=${coords.lng.toFixed(5)}` : "/calendario";

  return (
    <div>
      {!showList && (
        <div className="card-premium p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5 justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-gradient/10 border border-orange-200/60 dark:border-orange-500/20 flex items-center justify-center shrink-0">
              <Navigation size={22} className="text-orange-500" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Carreras cerca de ti</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {error || "Comparte tu ubicación o elige una provincia para encontrar tu próxima carrera."}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              onClick={() => requestLocation()}
              disabled={status === "loading"}
              className="btn-primary disabled:opacity-60"
            >
              <LocateFixed size={16} />
              {status === "loading" ? "Localizando..." : "Usar mi ubicación"}
            </button>
            <form action="/calendario" method="GET" className="flex gap-2">
              <label htmlFor="nearby-province" className="sr-only">Elige una provincia</label>
              <select id="nearby-province" name="provincia" defaultValue="" required className="field min-w-0">
                <option value="" disabled>Elige provincia</option>
                {provinces.map((province) => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
              <button type="submit" className="btn-secondary shrink-0">Ver carreras</button>
            </form>
          </div>
        </div>
      )}

      {showList && sorted.length > 0 && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Navigation size={16} className="text-orange-500" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Más cercana a {formatKm(sorted[0].km)} de ti
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-gray-500">Ver en calendario:</span>
              {[25, 50, 100, 200].map((r) => (
                <Link key={r} href={`${calendarBase}&radio=${r}`} className="rounded-full border border-orange-200 px-2.5 py-1 font-medium text-orange-700 hover:bg-orange-50 dark:border-orange-900 dark:text-orange-300 dark:hover:bg-orange-950/30">
                  {r} km
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sorted.map(({ race, km }) => (
              <Link
                key={race.id}
                href={`/carrera/${race.slug}`}
                className="card-premium group p-4 flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center shrink-0">
                  <MapPin size={18} className="text-orange-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
                    {race.province}
                  </span>
                  <p className="font-semibold text-gray-900 dark:text-white text-[13px] leading-snug line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors mt-0.5">
                    {race.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1">
                    <Navigation size={11} className="text-gray-400" />
                    <span className="font-semibold text-orange-500">{formatKm(km)}</span>
                    <span className="text-gray-300 dark:text-gray-600">·</span>
                    <span className="truncate">{race.location}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-4">
            <Link href={`${calendarBase}&radio=50`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:text-orange-600 transition-colors">
              Ver todas las cercanas en el calendario <ArrowRight size={14} />
            </Link>
            <Link href="/mapa" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors">
              Ver mapa nacional <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}

      {showList && sorted.length === 0 && (
        <div className="card-premium p-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">No hemos encontrado carreras con ubicación cerca de ti ahora mismo.</p>
          <Link href="/calendario" className="mt-3 inline-flex text-sm font-semibold text-orange-500 hover:text-orange-600">Explorar todo el calendario →</Link>
        </div>
      )}

      {status === "unsupported" && (
        <p className="text-xs text-gray-400">Tu navegador no soporta geolocalización. Puedes explorar carreras cerca de <span className="font-semibold">{fallbackCity}</span> desde el calendario por provincia.</p>
      )}
    </div>
  );
}
