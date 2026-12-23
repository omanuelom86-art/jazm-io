// Envío de un mensaje de WhatsApp desde la bandeja.
// Reglas: solo usuarios aprobados (acceso_aprobado con su propio token), confirmación la hace la pantalla,
// texto libre solo dentro de 24 horas desde el último mensaje recibido; fuera de ese plazo solo plantillas aprobadas.
const VENTANA_MS = 24 * 60 * 60 * 1000;

async function leerCuerpo(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return null; }
}

async function usuarioAprobado(token, url, anon) {
  const res = await fetch(`${url}/rest/v1/rpc/acceso_aprobado`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!res.ok) return false;
  return (await res.json()) === true;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const waToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
  if (!url || !anon || !key || !waToken) return res.status(500).send('Configuración incompleta');

  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!bearer) return res.status(401).send('Sin sesión');
  if (!(await usuarioAprobado(bearer, url, anon))) return res.status(403).send('Cuenta no aprobada');

  const cuerpo = await leerCuerpo(req);
  if (!cuerpo) return res.status(400).send('JSON inválido');
  const { telefono, texto, plantilla, phone_number_id } = cuerpo;
  if (!telefono || !/^\+?\d{8,15}$/.test(String(telefono).replace(/\s/g, ''))) return res.status(400).send('Teléfono inválido');
  const destino = String(telefono).replace(/\D/g, '');

  const cabeceras = { apikey: key, Authorization: `Bearer ${key}` };
  const ultimo = await fetch(
    `${url}/rest/v1/mensajes_whatsapp?telefono=eq.${destino}&direccion=eq.entrante&select=fecha,phone_number_id&order=fecha.desc&limit=1`,
    { headers: cabeceras },
  ).then((r) => r.json());
  const dentroVentana = ultimo[0] && Date.now() - new Date(ultimo[0].fecha).getTime() < VENTANA_MS;
  // El número de WhatsApp sale de la propia conversación; si no hay, se usa el que indique la pantalla.
  const numeroId = phone_number_id || ultimo[0]?.phone_number_id;
  if (!numeroId || numeroId === 'unknown') return res.status(400).send('No se conoce el número de WhatsApp de esta conversación');

  let payload;
  if (plantilla?.name) {
    payload = { messaging_product: 'whatsapp', to: destino, type: 'template',
      template: { name: plantilla.name, language: { code: plantilla.language || 'es' } } };
  } else {
    if (!texto || !String(texto).trim()) return res.status(400).send('Mensaje vacío');
    if (!dentroVentana) return res.status(409).send('Fuera de 24 horas: solo se puede enviar una plantilla aprobada');
    payload = { messaging_product: 'whatsapp', to: destino, type: 'text', text: { body: String(texto).slice(0, 4096) } };
  }

  const envio = await fetch(`https://graph.facebook.com/v21.0/${numeroId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${waToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const datos = await envio.json().catch(() => ({}));
  if (!envio.ok) return res.status(502).send(`WhatsApp rechazó el envío: ${datos?.error?.message || envio.status}`);

  const ahora = new Date().toISOString();
  const textoGuardado = plantilla?.name ? `[Plantilla: ${plantilla.name}]` : String(texto).slice(0, 4096);
  await fetch(`${url}/rest/v1/mensajes_whatsapp`, {
    method: 'POST',
    headers: { ...cabeceras, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify([{ wamid: datos.messages?.[0]?.id ?? `local-${Date.now()}`, telefono: destino, tipo: 'text',
      texto: textoGuardado, direccion: 'saliente', fecha: ahora, phone_number_id: numeroId }]),
  });
  await fetch(`${url}/rest/v1/whatsapp_conversaciones?on_conflict=telefono`, {
    method: 'POST',
    headers: { ...cabeceras, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ telefono: destino, ultimo_texto: textoGuardado, ultimo_mensaje_at: ahora, ultima_direccion: 'saliente', actualizado_at: ahora }]),
  });
  return res.status(200).json({ ok: true, wamid: datos.messages?.[0]?.id ?? null });
}
