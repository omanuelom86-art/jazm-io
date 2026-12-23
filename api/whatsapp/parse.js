// Funciones puras del webhook de WhatsApp (sin red, fáciles de probar).
import crypto from 'node:crypto';

// Meta firma el cuerpo crudo con el App Secret: header X-Hub-Signature-256 = "sha256=<hex>".
export function verifySignature(rawBody, header, appSecret) {
  if (!appSecret || !header || !header.startsWith('sha256=')) return false;
  const expected = crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  const received = header.slice('sha256='.length);
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
}

// Extrae solo los mensajes entrantes. Los "statuses" (entregado, leído) se ignoran por ahora.
export function parseMessages(payload) {
  const out = [];
  if (!payload || payload.object !== 'whatsapp_business_account') return out;
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const phoneNumberId = value.metadata?.phone_number_id || null;
      const names = {};
      for (const c of value.contacts || []) names[c.wa_id] = c.profile?.name || null;
      for (const m of value.messages || []) {
        out.push({
          wa_message_id: m.id,
          phone_number_id: phoneNumberId,
          from_phone: m.from,
          from_name: names[m.from] || null,
          msg_type: m.type,
          body: m.type === 'text' ? m.text?.body ?? null : null,
          sent_at: new Date(Number(m.timestamp) * 1000).toISOString(),
          raw: m,
        });
      }
    }
  }
  return out;
}
