import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparConversaciones, filtrarConversaciones } from '../bandeja.ts';

const m = (o) => ({ id: o.id, wa_message_id: o.id, from_phone: '50688887777', from_name: null, msg_type: 'text', body: 'hola', sent_at: '2027-01-05T10:00:00Z', assigned_to: null, read_at: null, ...o });

test('agrupa por teléfono y ordena por último mensaje', () => {
  const lista = agruparConversaciones([
    m({ id: '1', from_phone: '111', sent_at: '2027-01-05T09:00:00Z', from_name: 'Ana' }),
    m({ id: '2', from_phone: '222', sent_at: '2027-01-05T12:00:00Z', from_name: 'Luis' }),
    m({ id: '3', from_phone: '111', sent_at: '2027-01-05T11:00:00Z', body: 'nuevo' }),
  ]);
  assert.deepEqual(lista.map((c) => c.telefono), ['222', '111']);
  assert.equal(lista[1].ultimoTexto, 'nuevo');
  assert.equal(lista[1].nombre, 'Ana');
});

test('cuenta mensajes sin leer', () => {
  const lista = agruparConversaciones([
    m({ id: '1', read_at: null }),
    m({ id: '2', read_at: '2027-01-05T10:30:00Z' }),
    m({ id: '3', read_at: null }),
  ]);
  assert.equal(lista[0].sinLeer, 2);
});

test('mensaje sin texto muestra el tipo', () => {
  const lista = agruparConversaciones([m({ id: '1', body: null, msg_type: 'image' })]);
  assert.equal(lista[0].ultimoTexto, '[image]');
});

test('nombre cae al teléfono si no hay nombre', () => {
  const lista = agruparConversaciones([m({ id: '1', from_name: null })]);
  assert.equal(lista[0].nombre, '50688887777');
});

test('filtra por nombre o teléfono', () => {
  const lista = agruparConversaciones([
    m({ id: '1', from_phone: '111', from_name: 'Ana Rojas' }),
    m({ id: '2', from_phone: '222', from_name: 'Luis' }),
  ]);
  assert.equal(filtrarConversaciones(lista, 'ana').length, 1);
  assert.equal(filtrarConversaciones(lista, '222')[0].nombre, 'Luis');
  assert.equal(filtrarConversaciones(lista, '').length, 2);
});
