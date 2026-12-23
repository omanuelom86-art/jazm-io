// Webhook de WhatsApp Cloud API: verificación (GET) y recepción de mensajes (POST).
// Cada mensaje se guarda en la tabla mensajes_whatsapp (esquema vivo) antes de responder.
// Si el guardado falla, responde 500 para que Meta reintente; el identificador único evita duplicados.
import { verifySignature, parseMessages } from './parse.js';

// Necesitamos el cuerpo crudo para verificar la firma.
export const config = { api: { bodyParser: false } };

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

// Convierte el mensaje normalizado al esquema de la tabla viva mensajes_whatsapp.
export function aFilaMensaje(m) {
  return {
    wamid: m.wa_message_id,
    telefono: m.from_phone,
    nombre_perfil: m.from_name,
    tipo: m.msg_type,
    texto: m.body,
    direccion: 'entrante',
    fecha: m.sent_at,
    phone_number_id: m.phone_number_id,
    raw: m.raw,
  };
}

async function saveMessages(messages) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  const filas = messages.map(aFilaMensaje);
  const res = await fetch(`${url}/rest/v1/mensajes_whatsapp?on_conflict=wamid`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=ignore-duplicates,return=minimal',
    },
    body: JSON.stringify(filas),
  });
  if (!res.ok) throw new Error(`Supabase respondió ${res.status}`);
  await actualizarConversaciones(messages, url, key);
}

// Mantiene whatsapp_conversaciones al día: último mensaje y contador de no leídos.
// El contador se lee y se suma: con poco volumen es suficiente; un lote simultáneo del mismo número podría contar de menos.
async function actualizarConversaciones(messages, url, key) {
  const cabeceras = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  const ultimoPorTelefono = new Map();
  for (const m of messages) {
    const previo = ultimoPorTelefono.get(m.from_phone);
    if (!previo || new Date(m.sent_at) >= new Date(previo.sent_at)) ultimoPorTelefono.set(m.from_phone, m);
  }
  for (const [telefono, m] of ultimoPorTelefono) {
    const actual = await fetch(`${url}/rest/v1/whatsapp_conversaciones?telefono=eq.${encodeURIComponent(telefono)}&select=no_leidos`, { headers: cabeceras });
    if (!actual.ok) throw new Error(`No se leyó la conversación (${actual.status})`);
    const [fila] = await actual.json();
    const noLeidos = (fila?.no_leidos ?? 0) + messages.filter((x) => x.from_phone === telefono).length;
    const res = await fetch(`${url}/rest/v1/whatsapp_conversaciones?on_conflict=telefono`, {
      method: 'POST',
      headers: { ...cabeceras, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        telefono,
        nombre: m.from_name,
        phone_number_id: m.phone_number_id || 'unknown',
        ultimo_texto: m.body,
        ultimo_mensaje_at: m.sent_at,
        ultima_direccion: 'entrante',
        no_leidos: noLeidos,
        actualizado_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) throw new Error(`No se actualizó la conversación (${res.status})`);
  }
}

export default async function handler(req, res) {
  // 1. Verificación GET de Meta (handshake). Sin valor por defecto: el token debe venir del entorno.
  if (req.method === 'GET') {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    if (verifyToken && mode === 'subscribe' && token === verifyToken) {
      res.setHeader('Content-Type', 'text/plain');
      return res.status(200).send(String(challenge));
    }
    return res.status(403).send('Token inválido');
  }

  // 2. Recepción POST de mensajes
  if (req.method === 'POST') {
    const raw = await readRawBody(req);
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (!verifySignature(raw, req.headers['x-hub-signature-256'], appSecret)) {
      return res.status(401).send('Firma inválida');
    }
    let payload;
    try {
      payload = JSON.parse(raw.toString('utf8'));
    } catch {
      return res.status(400).send('JSON inválido');
    }
    const messages = parseMessages(payload);
    try {
      if (messages.length) await saveMessages(messages);
    } catch (err) {
      console.error('No se pudo guardar el mensaje de WhatsApp:', err.message);
      return res.status(500).send('Error al guardar');
    }
    return res.status(200).send('EVENT_RECEIVED');
  }

  return res.status(405).send('Method Not Allowed');
}
