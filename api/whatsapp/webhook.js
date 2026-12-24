import crypto from 'node:crypto';

// Necesitamos el cuerpo sin parsear para verificar la firma de Meta.
export const config = { api: { bodyParser: false } };

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

class BodyTooLarge extends Error {}

async function readRawBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) throw new BodyTooLarge();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function signatureValid(rawBody, header, appSecret) {
  if (typeof header !== 'string' || !header.startsWith('sha256=')) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function tokenValid(given, expected) {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  // 1. Verificación GET de Meta (handshake). Sin valor por defecto.
  if (req.method === 'GET') {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    if (!verifyToken) {
      console.error('Configuración incompleta del webhook');
      return res.status(500).send('Error de configuración');
    }

    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && tokenValid(token, verifyToken)) {
      res.setHeader('Content-Type', 'text/plain');
      return res.status(200).send(String(challenge));
    }
    return res.status(403).send('Token inválido');
  }

  // 2. Recepción POST: valida tamaño y firma X-Hub-Signature-256 antes de aceptar nada.
  if (req.method === 'POST') {
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (!appSecret) {
      console.error('Configuración incompleta del webhook');
      return res.status(500).send('Error de configuración');
    }

    let raw;
    try {
      raw = await readRawBody(req);
    } catch (err) {
      if (err instanceof BodyTooLarge) return res.status(413).send('Cuerpo demasiado grande');
      throw err;
    }

    if (!signatureValid(raw, req.headers['x-hub-signature-256'], appSecret)) {
      console.warn('Webhook rechazado: firma inválida');
      return res.status(401).send('Firma inválida');
    }

    let payload;
    try {
      payload = JSON.parse(raw.toString('utf8'));
    } catch {
      return res.status(400).send('JSON inválido');
    }

    // No registramos el contenido de los mensajes (datos de clientes), solo el tipo de evento.
    const entries = Array.isArray(payload.entry) ? payload.entry.length : 0;
    console.log('Evento WhatsApp recibido', { object: payload.object, entries });
    return res.status(200).send('EVENT_RECEIVED');
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).send('Method Not Allowed');
}
