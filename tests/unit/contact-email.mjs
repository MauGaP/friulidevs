import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactEmail } from '../../src/lib/contact-email.ts';

test('Spanish notification distinguishes page language and preserves original message', () => {
  const email = contactEmail({
    nome: 'Ada',
    email: 'ada@example.com',
    telefono: '+4930901820',
    lang: 'it',
    messaggio: 'Guten Tag!\nEine Frage.',
  });
  assert.equal(email.subject, 'Nueva consulta web — Ada');
  assert.match(email.textContent, /Idioma de la página: Italiano/);
  assert.match(email.textContent, /MENSAJE\nGuten Tag!\nEine Frage\./);
  assert.match(email.textContent, /Teléfono: \+4930901820/);
  assert.match(email.textContent, /Empresa: No indicada/);
});
