import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import handler from './webhook.js';

const SECRET = 'test-secret';
const TOKEN = 'test-verify-token';

function fakeRes() {
  const res = { statusCode: 200, headers: {}, body: '' };
  res.status = (c) => { res.statusCode = c; return res; };
  res.send = (b) => { res.body = b; return res; };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  return res;
}
function fakeReq(method, body = '', headers = {}, query = {}) {
  const buf = Buffer.from(body);
  const req = Readable.from(buf.length ? [buf] : []);
  req.method = method; req.headers = headers; req.query = query;
  return req;
}
const sign = (body) => 'sha256=' + crypto.createHmac('sha256', SECRET).update(body).digest('hex');

test('GET con token correcto devuelve el challenge', async () => {
  process.env.WHATSAPP_VERIFY_TOKEN = TOKEN;
  const res = fakeRes();
  await handler(fakeReq('GET', '', {}, { 'hub.mode': 'subscribe', 'hub.verify_token': TOKEN, 'hub.challenge': '123' }), res);
  assert.equal(res.statusCode, 200); assert.equal(res.body, '123');
});

test('GET con token incorrecto devuelve 403', async () => {
  process.env.WHATSAPP_VERIFY_TOKEN = TOKEN;
  const res = fakeRes();
  await handler(fakeReq('GET', '', {}, { 'hub.mode': 'subscribe', 'hub.verify_token': 'x', 'hub.challenge': '1' }), res);
  assert.equal(res.statusCode, 403);
});

test('POST con firma válida responde 200', async () => {
  process.env.WHATSAPP_APP_SECRET = SECRET;
  const body = JSON.stringify({ object: 'whatsapp_business_account', entry: [] });
  const res = fakeRes();
  await handler(fakeReq('POST', body, { 'x-hub-signature-256': sign(body) }), res);
  assert.equal(res.statusCode, 200);
});

test('POST sin firma o con firma incorrecta responde 401', async () => {
  process.env.WHATSAPP_APP_SECRET = SECRET;
  const body = JSON.stringify({ object: 'x', entry: [] });
  const r1 = fakeRes(); await handler(fakeReq('POST', body, {}), r1);
  const r2 = fakeRes(); await handler(fakeReq('POST', body, { 'x-hub-signature-256': 'sha256=00' }), r2);
  assert.equal(r1.statusCode, 401); assert.equal(r2.statusCode, 401);
});

test('POST con cuerpo mayor a 1 MB responde 413', async () => {
  process.env.WHATSAPP_APP_SECRET = SECRET;
  const big = 'a'.repeat(1024 * 1024 + 10);
  const res = fakeRes();
  await handler(fakeReq('POST', big, { 'x-hub-signature-256': sign(big) }), res);
  assert.equal(res.statusCode, 413);
});

test('Método no permitido responde 405', async () => {
  const res = fakeRes();
  await handler(fakeReq('PUT'), res);
  assert.equal(res.statusCode, 405);
});
