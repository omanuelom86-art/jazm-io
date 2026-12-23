// Prueba con un hash conocido: SHA-1("password") = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sha1Hex } from '../passwordFiltrada.ts';

test('sha1 de password coincide con el valor conocido', async () => {
  assert.equal(await sha1Hex('password'), '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8');
});
