import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proximaAccion, siguienteFechaCadencia, validarResultadoLlamada, CADENCIA_DIAS } from '../cadencia.ts';

const d = (s) => new Date(s);
const DIA = 24 * 60 * 60 * 1000;

test('sin historial: primer contacto hoy', () => {
  const ahora = d('2027-01-05T09:00:00Z');
  assert.deepEqual(proximaAccion([], ahora), { accion: 'primer_contacto', fecha: ahora });
});

test('no interesado y número incorrecto: no se insiste', () => {
  assert.equal(proximaAccion([{ result: 'contesto_no_interesado', created_at: '2027-01-05T10:00:00Z' }]), null);
  assert.equal(proximaAccion([{ result: 'numero_incorrecto', created_at: '2027-01-05T10:00:00Z' }]), null);
});

test('pide cita: confirmar al día siguiente', () => {
  const r = proximaAccion([{ result: 'contesto_pide_cita', created_at: '2027-01-05T10:00:00Z' }]);
  assert.equal(r.accion, 'confirmar_cita');
  assert.equal(r.fecha.getTime() - d('2027-01-05T10:00:00Z').getTime(), DIA);
});

test('más adelante: volver a contactar en 30 días', () => {
  const r = proximaAccion([{ result: 'contesto_mas_adelante', created_at: '2027-01-05T10:00:00Z' }]);
  assert.equal(r.accion, 'volver_a_contactar');
  assert.equal(r.fecha.getTime() - d('2027-01-05T10:00:00Z').getTime(), 30 * DIA);
});

test('no contestó: sigue la cadencia 0,1,3,10,30 desde el primer intento', () => {
  const historial = [
    { result: 'no_contesto', created_at: '2027-01-05T10:00:00Z' },
    { result: 'no_contesto', created_at: '2027-01-06T10:00:00Z' },
  ];
  const r = proximaAccion(historial);
  assert.equal(r.accion, 'reintentar');
  // Dos intentos hechos: el siguiente paso es el día 3 desde el primer intento.
  assert.equal(r.fecha.getTime(), d('2027-01-05T10:00:00Z').getTime() + 3 * DIA);
});

test('cadencia agotada: deja de insistir después del último paso', () => {
  const intentos = Array.from({ length: CADENCIA_DIAS.length }, (_, i) => ({
    result: 'no_contesto',
    created_at: new Date(d('2027-01-05T10:00:00Z').getTime() + i * DIA).toISOString(),
  }));
  assert.equal(proximaAccion(intentos), null);
  assert.equal(siguienteFechaCadencia(d('2027-01-05'), CADENCIA_DIAS.length), null);
});

test('validación: canal y resultado permitidos', () => {
  assert.deepEqual(validarResultadoLlamada({ channel: 'llamada', result: 'no_contesto', notes: 'ok' }), []);
  assert.equal(validarResultadoLlamada({ channel: 'email', result: 'no_contesto' }).length, 1);
  assert.equal(validarResultadoLlamada({ channel: 'llamada', result: 'otra_cosa' }).length, 1);
  assert.equal(validarResultadoLlamada({ channel: 'llamada', result: 'no_contesto', notes: 'x'.repeat(501) }).length, 1);
});
