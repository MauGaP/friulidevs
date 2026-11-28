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
