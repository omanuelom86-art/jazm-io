// Plantillas de WhatsApp aprobadas por Meta. Solo estas se pueden enviar fuera de la ventana de 24 horas.
// Para agregar una: créala y espera la aprobación en Meta, luego agrégala aquí con el mismo nombre e idioma.
export type PlantillaAprobada = { name: string; language: string; descripcion: string };

export const PLANTILLAS_APROBADAS: PlantillaAprobada[] = [];

export const VENTANA_24H_MS = 24 * 60 * 60 * 1000;

export function dentroDeVentana(ultimoEntranteIso: string | null | undefined, ahora = Date.now()): boolean {
  if (!ultimoEntranteIso) return false;
  return ahora - new Date(ultimoEntranteIso).getTime() < VENTANA_24H_MS;
}
