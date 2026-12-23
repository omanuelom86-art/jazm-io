import type { ResultadoContacto } from '../types/crm';

// Cadencia de seguimiento y próxima acción según el resultado de la última llamada.
// Días desde el primer contacto: 0, 1, 3, 10 y 30. Después no se insiste.

export const CADENCIA_DIAS = [0, 1, 3, 10, 30];

const DIA_MS = 24 * 60 * 60 * 1000;

export interface EventoHistorial {
  result: ResultadoContacto;
  created_at: string;
}

export interface AccionPendiente {
  accion: 'primer_contacto' | 'confirmar_cita' | 'volver_a_contactar' | 'seguimiento' | 'reintentar';
  fecha: Date;
}

function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * DIA_MS);
}

// Fecha del siguiente paso de la cadencia, dado el número de intentos ya hechos (0 = ninguno).
// Devuelve null cuando ya se llegó al último paso.
export function siguienteFechaCadencia(primerContacto: Date, intentosHechos: number): Date | null {
  if (intentosHechos >= CADENCIA_DIAS.length) return null;
  return sumarDias(primerContacto, CADENCIA_DIAS[intentosHechos]);
}

// Próxima acción de un contacto según su último resultado.
// historial: lista de { result, created_at } ordenada del más antiguo al más reciente.
// Devuelve { accion, fecha } o null si no debe volver a contactarse.
export function proximaAccion(historial: EventoHistorial[] | null | undefined, ahora: Date = new Date()): AccionPendiente | null {
  if (!historial || historial.length === 0) {
    return { accion: 'primer_contacto', fecha: ahora };
  }
  const ultimo = historial[historial.length - 1];
  const fechaUltimo = new Date(ultimo.created_at);

  switch (ultimo.result) {
    case 'contesto_no_interesado':
    case 'numero_incorrecto':
      // No se insiste: dato de cierre.
      return null;

    case 'contesto_pide_cita':
      // La cita se agenda ya; el seguimiento es confirmarla al día siguiente.
      return { accion: 'confirmar_cita', fecha: sumarDias(fechaUltimo, 1) };

    case 'contesto_mas_adelante':
      // Pidió esperar: volver a contactar en 30 días, una sola vez.
      return { accion: 'volver_a_contactar', fecha: sumarDias(fechaUltimo, 30) };

    case 'contesto_interesado':
      // Interesado sin cita: seguir la cadencia desde el último contacto.
      return { accion: 'seguimiento', fecha: sumarDias(fechaUltimo, 1) };

    case 'no_contesto': {
      // Intentos sin respuesta: cadencia completa desde el primer intento.
      const intentos = historial.filter((h: EventoHistorial) => h.result === 'no_contesto').length;
      const primero = new Date(historial.find((h: EventoHistorial) => h.result === 'no_contesto')!.created_at);
      const fecha = siguienteFechaCadencia(primero, intentos);
      return fecha ? { accion: 'reintentar', fecha } : null;
    }

    default:
      return null;
  }
}

// Valida que un resultado de llamada sea de los permitidos antes de guardarlo.
const RESULTADOS = new Set<string>([
  'contesto_interesado', 'contesto_pide_cita', 'contesto_mas_adelante',
  'contesto_no_interesado', 'no_contesto', 'numero_incorrecto',
]);
const CANALES = new Set<string>(['llamada', 'whatsapp', 'presencial']);

export function validarResultadoLlamada({ channel, result, notes }: { channel: string; result: string; notes?: string | null }): string[] {
  const errores: string[] = [];
  if (!CANALES.has(channel)) errores.push('Canal no válido.');
  if (!RESULTADOS.has(result)) errores.push('Resultado no válido.');
  if (notes && notes.length > 500) errores.push('Las notas pueden tener hasta 500 caracteres.');
  return errores;
}
