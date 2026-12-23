// Enmascarado de datos personales antes de salir del servidor.
// Se aplica a cualquier carga que vaya hacia afuera (por ejemplo, a un proveedor de IA).
// Los datos reales se quedan en la base; lo que sale lleva marcadores o un alias al azar.

import { randomInt } from 'node:crypto';

// Nombres de pila comunes para generar alias al azar (no son del cliente).
export const ALIAS_POOL = [
  'Juan', 'María', 'Carlos', 'Ana', 'José', 'Laura', 'Luis', 'Sofía',
  'Diego', 'Lucía', 'Andrés', 'Valeria', 'Pablo', 'Gabriela', 'Mario', 'Elena',
];

// Código interno del contacto (columna alias). Formato CLI-XXXXXXXX, igual que la migración.
const CODE_CHARS = '0123456789ABCDEF';
export function generateInternalCode() {
  let code = 'CLI-';
  for (let i = 0; i < 8; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return code;
}

// Genera un alias que no esté en uso. Si el pool se agota, añade un número.
export function generateAlias(usedAliases = new Set()) {
  const free = ALIAS_POOL.filter((n) => !usedAliases.has(n));
  if (free.length > 0) return free[randomInt(free.length)];
  let n = 2;
  while (true) {
    const candidate = `${ALIAS_POOL[randomInt(ALIAS_POOL.length)]} ${n}`;
    if (!usedAliases.has(candidate)) return candidate;
    n += 1;
  }
}

// Patrones. El orden importa: primero correos, luego cédula (9 dígitos), luego teléfono (8 dígitos).
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CEDULA_RE = /(?<![\d])\d[\s-]?\d{4}[\s-]?\d{4}(?![\d])/g;
const TELEFONO_RE = /(?:\+?506[\s-]?)?(?<![\d])[2-8]\d{3}[\s-]?\d{4}(?![\d])/g;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Enmascara un texto libre.
// contact: { full_name, alias }. Reemplaza el nombre completo, cada parte del nombre (apellidos incluidos) y el alias real.
export function maskText(text, contact = {}) {
  if (typeof text !== 'string' || text.length === 0) return text;
  let out = text;

  out = out.replace(EMAIL_RE, '[CORREO]');
  out = out.replace(CEDULA_RE, '[CEDULA]');
  out = out.replace(TELEFONO_RE, '[TELEFONO]');

  const alias = contact.alias || 'Cliente';
  const parts = [contact.full_name, ...splitName(contact.full_name), ...(contact.name_parts || [])]
    .filter((p) => typeof p === 'string' && p.trim().length > 0)
    .map((p) => p.trim())
    // Ordena de más larga a más corta para reemplazar el nombre completo antes que sus partes.
    .sort((a, b) => b.length - a.length);

  for (const part of [...new Set(parts)]) {
    if (part.length < 3) continue; // evita reemplazar palabras cortas comunes
    out = out.replace(new RegExp(`(?<![\\p{L}])${escapeRe(part)}(?![\\p{L}])`, 'giu'), alias);
  }
  // Colapsa "Luis Luis" (nombre completo partido en varias partes) en un solo alias.
  const aliasRe = escapeRe(alias);
  out = out.replace(new RegExp(`(?:${aliasRe})(?:\\s+${aliasRe})+`, 'gu'), alias);
  return out;
}

// Enmascara cualquier carga (objeto o arreglo) recorriendo sus textos.
// Las claves de identificación directa se eliminan del todo.
const DROP_KEYS = new Set(['cedula', 'telefono', 'phone', 'email', 'correo', 'full_name', 'apellidos', 'last_name', 'surname']);

export function maskPayload(value, contact = {}) {
  if (Array.isArray(value)) return value.map((v) => maskPayload(v, contact));
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (DROP_KEYS.has(k.toLowerCase())) continue;
      clean[k] = maskPayload(v, contact);
    }
    return clean;
  }
  return maskText(value, contact);
}

// Versión segura para cualquier salida externa: la carga queda sin datos reales.
// Úsese siempre antes de un fetch hacia fuera del servidor.
export function prepareOutbound(payload, contact) {
  return maskPayload(payload, { alias: contact?.alias, full_name: contact?.full_name, name_parts: splitName(contact?.full_name) });
}

// Separa el nombre en partes (nombre y apellidos) para reemplazarlas por separado.
export function splitName(fullName) {
  if (typeof fullName !== 'string') return [];
  return fullName.split(/\s+/).filter((p) => p.length >= 3);
}
