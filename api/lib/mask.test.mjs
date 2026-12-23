import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maskText, maskPayload, prepareOutbound, generateAlias, ALIAS_POOL } from './mask.js';

const contact = { full_name: 'Juan Carlos Pérez Rojas', alias: 'Luis' };

test('oculta cédula con y sin guiones', () => {
  assert.equal(maskText('Su cédula es 1-2345-6789.', contact), 'Su cédula es [CEDULA].');
  assert.equal(maskText('cedula 123456789', contact), 'cedula [CEDULA]');
});

test('oculta teléfono con y sin código de país', () => {
  assert.equal(maskText('Llamar al 8888-7777', contact), 'Llamar al [TELEFONO]');
  assert.equal(maskText('WhatsApp +506 8888 7777', contact), 'WhatsApp [TELEFONO]');
});

test('oculta correos', () => {
  assert.equal(maskText('escribe a juan.perez@gmail.com hoy', contact), 'escribe a [CORREO] hoy');
});

test('reemplaza nombre completo y apellidos por el alias', () => {
  const out = maskText('Juan Carlos Pérez Rojas pidió cita. Pérez confirmó.', contact);
  assert.equal(out, 'Luis pidió cita. Luis confirmó.');
});

test('no toca palabras que solo contienen parte del nombre', () => {
  // "Juan" aparece dentro de "Juanita"; no debe reemplazarse.
  assert.equal(maskText('Juanita llamó', contact), 'Juanita llamó');
});

test('payload: elimina claves directas y enmascara textos', () => {
  const payload = {
    full_name: 'Juan Carlos Pérez Rojas',
    cedula: '123456789',
    mensajes: [{ body: 'Mi cédula 1-2345-6789 y tel 8888-7777', from: 'Juan Carlos' }],
  };
  const out = prepareOutbound(payload, { full_name: contact.full_name, alias: 'Luis' });
  assert.equal(out.full_name, undefined);
  assert.equal(out.cedula, undefined);
  assert.equal(out.mensajes[0].body, 'Mi cédula [CEDULA] y tel [TELEFONO]');
  assert.equal(out.mensajes[0].from, 'Luis');
  assert.equal(JSON.stringify(out).includes('2345'), false);
  assert.equal(JSON.stringify(out).includes('Pérez'), false);
});

test('la salida nunca contiene el dato real de cédula, teléfono ni correo', () => {
  const body = 'Soy Juan, cédula 1 2345 6789, cel 8888 7777, correo juan@correo.cr';
  const out = prepareOutbound({ body }, { full_name: 'Juan Pérez', alias: 'Ana' });
  assert.equal(out.body.includes('6789'), false);
  assert.equal(out.body.includes('7777'), false);
  assert.equal(out.body.includes('juan@'), false);
});

test('generateAlias da nombres distintos de los ya usados', () => {
  const used = new Set(ALIAS_POOL.slice(0, 15));
  const alias = generateAlias(used);
  assert.equal(used.has(alias), false);
});

test('generateAlias sigue funcionando cuando el pool se agota', () => {
  const used = new Set(ALIAS_POOL);
  const alias = generateAlias(used);
  assert.equal(used.has(alias), false);
});

test('maskPayload no modifica números que no son identificadores', () => {
  assert.deepEqual(maskPayload({ n: 3, activo: true }), { n: 3, activo: true });
});

import { generateInternalCode } from './mask.js';
test('generateInternalCode tiene el formato CLI-XXXXXXXX', () => {
  for (let i = 0; i < 50; i++) assert.match(generateInternalCode(), /^CLI-[0-9A-F]{8}$/);
});
