/**
 * Vocabulario de la "guía del corredor": códigos de disciplina y piezas de fecha.
 *
 * Es presentación pura: no inventa datos. Si una carrera no trae distancia o
 * lugar, la interfaz lo dice («por confirmar») en lugar de rellenarlo.
 */

export interface RaceTypeCode {
  code: string;
  label: string;
  /** Clase Tailwind de fondo del cuadrado de código. */
  tone: string;
}

const TYPE_CODES: Record<string, RaceTypeCode> = {
  ASFALTO: { code: "ASF", label: "Asfalto", tone: "bg-primary" },
  MEDIA_MARATON: { code: "MED", label: "Media maratón", tone: "bg-mediamaraton" },
  MARATON: { code: "MAR", label: "Maratón", tone: "bg-maraton" },
  TRAIL: { code: "TRL", label: "Trail", tone: "bg-trail" },
  MARCHA: { code: "MCH", label: "Marcha", tone: "bg-marcha" },
  ORIENTACION: { code: "ORI", label: "Orientación", tone: "bg-orientacion" },
  CICLISMO: { code: "CIC", label: "Ciclismo", tone: "bg-ciclismo" },
  TRIATLON: { code: "TRI", label: "Triatlón", tone: "bg-triatlon" },
  NATACION: { code: "NAT", label: "Natación", tone: "bg-natacion" },
  HIBRIDO: { code: "HIB", label: "Híbrido", tone: "bg-hibido" },
};

const FALLBACK: RaceTypeCode = { code: "EV", label: "Evento", tone: "bg-text-primary" };

export function raceTypeCode(type: string): RaceTypeCode {
  return TYPE_CODES[type] ?? FALLBACK;
}

export interface DateParts {
  day: string;
  month: string;
  full: string;
}

export function dateParts(date: Date | string): DateParts {
  const d = new Date(date);
  return {
    day: new Intl.DateTimeFormat("es-ES", { day: "2-digit" }).format(d),
    month: new Intl.DateTimeFormat("es-ES", { month: "short" })
      .format(d)
      .replace(".", "")
      .toUpperCase(),
    full: new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" }).format(d),
  };
}

const UNKNOWN_LOCATIONS = new Set(["", "por determinar", "desconocido", "-"]);

const UNKNOWN_PROVINCES = new Set(["", "otra", "otra provincia", "desconocido", "-"]);

/** Ciudad conocida, provincia como respaldo, o «por confirmar» sin inventar lugar. */
export function placeLabel(location: string | null | undefined, province: string | null | undefined): string {
  const loc = (location || "").trim();
  const prov = (province || "").trim();
  if (!UNKNOWN_LOCATIONS.has(loc.toLowerCase())) return loc;
  if (!UNKNOWN_PROVINCES.has(prov.toLowerCase())) return prov;
  return "Por confirmar";
}
