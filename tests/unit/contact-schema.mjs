import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactSchema } from '../../src/lib/contact-schema.ts';

const enquiry = {
  nome: 'Test',
  email: 'test@example.com',
  messaggio: 'Vorrei parlare del mio progetto.',
};

test('accepts a contact enquiry without a privacy checkbox', () => {
  const result = contactSchema.safeParse(enquiry);
  assert.equal(result.success, true);
});

test('still requires a name, valid email and message', () => {
  for (const field of ['nome', 'email', 'messaggio']) {
    assert.equal(contactSchema.safeParse({ ...enquiry, [field]: '' }).success, false);
  }
  assert.equal(contactSchema.safeParse({ ...enquiry, email: 'invalid' }).success, false);
});

test('validates national and international numbers and keeps Italian landline zeros', () => {
  for (const [telefono, telefonoPaese, expected] of [
    ['347 123 4567', 'IT', '+393471234567'],
    ['02 3661 8300', 'IT', '+390236618300'],
    ['030 901820', 'DE', '+4930901820'],
    ['+49 30 901820', 'IT', '+4930901820'],
    ['0049 30 901820', 'IT', '+4930901820'],
    ['2025550123', 'US', '+12025550123'],
  ]) {
    const result = contactSchema.parse({ ...enquiry, telefono, telefonoPaese });
    assert.equal(result.telefono, expected);
  }
  for (const telefono of ['123', '+9991234567', 'call 3471234567', '3471234567 ext 2']) {
    const result = contactSchema.safeParse({ ...enquiry, telefono });
    assert.equal(result.success, false);
    assert.deepEqual(result.error.issues[0].path, ['telefono']);
  }
  assert.equal(
    contactSchema.safeParse({ ...enquiry, telefono: '2025550123', telefonoPaese: 'IT' }).success,
    false,
  );
  assert.equal(
    contactSchema.safeParse({ ...enquiry, telefono: '3471234567', telefonoPaese: 'XX' }).success,
    false,
  );
  assert.equal(contactSchema.parse({ ...enquiry, telefono: '' }).telefono, undefined);
});
