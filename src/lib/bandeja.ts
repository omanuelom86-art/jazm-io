// Lógica pura de la bandeja de WhatsApp: agrupar mensajes por conversación.
// Sin dependencias de React ni de Supabase, para poder probarla.

export interface MensajeWA {
  id: string;
  wa_message_id: string;
  from_phone: string;
  from_name: string | null;
  msg_type: string;
  body: string | null;
  sent_at: string;
  assigned_to: string | null;
  read_at: string | null;
  direccion?: 'entrante' | 'saliente';
}

export interface Conversacion {
  telefono: string;
  nombre: string;
  ultimoTexto: string;
  ultimaFecha: string;
  sinLeer: number;
  asignadoA: string | null;
  mensajes: MensajeWA[];
}

// Agrupa por número de teléfono. Las conversaciones quedan de la más reciente a la más antigua.
export function agruparConversaciones(mensajes: MensajeWA[]): Conversacion[] {
  const mapa = new Map<string, MensajeWA[]>();
  for (const m of mensajes) {
    const lista = mapa.get(m.from_phone) ?? [];
    lista.push(m);
    mapa.set(m.from_phone, lista);
  }

  const conversaciones: Conversacion[] = [];
  for (const [telefono, lista] of mapa) {
    const ordenados = [...lista].sort((a, b) => a.sent_at.localeCompare(b.sent_at));
    const ultimo = ordenados[ordenados.length - 1];
    const nombre = [...ordenados].reverse().find((m) => m.from_name)?.from_name ?? telefono;
    conversaciones.push({
      telefono,
      nombre,
      ultimoTexto: textoDeMensaje(ultimo),
      ultimaFecha: ultimo.sent_at,
      sinLeer: ordenados.filter((m) => m.read_at === null).length,
      asignadoA: ultimo.assigned_to,
      mensajes: ordenados,
    });
  }

  return conversaciones.sort((a, b) => b.ultimaFecha.localeCompare(a.ultimaFecha));
}

// Texto corto para la lista: si el mensaje no es de texto, se describe el tipo.
export function textoDeMensaje(m: MensajeWA): string {
  if (m.body && m.body.trim().length > 0) return m.body;
  return `[${m.msg_type}]`;
}

// Filtra conversaciones por nombre o teléfono (sin distinguir mayúsculas).
export function filtrarConversaciones(lista: Conversacion[], texto: string): Conversacion[] {
  const q = texto.trim().toLowerCase();
  if (!q) return lista;
  return lista.filter((c) => c.nombre.toLowerCase().includes(q) || c.telefono.includes(q));
}
