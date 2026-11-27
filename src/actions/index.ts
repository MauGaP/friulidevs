import { ActionError, defineAction } from 'astro:actions';
import { BREVO_API_KEY, CONTACT_FROM, CONTACT_TO } from 'astro:env/server';
import { contactSchema, type ContactInput } from '../lib/contact-schema';

/** Tiempo mínimo (ms) entre la carga de la página y el envío: más rápido suele ser un bot. */
const MIN_FILL_TIME = 3000;

/**
 * Hueco preparado para Friendly Captcha o Cloudflare Turnstile (desactivado).
 * Al activarlo: añadir el widget al formulario, verificar aquí el token contra la API
 * del proveedor y ampliar la CSP de server.mjs con su dominio.
 */
const CAPTCHA_ENABLED = false;
async function verifyCaptcha(_token: string | undefined): Promise<boolean> {
  return true;
}

function looksLikeSpam(input: ContactInput): boolean {
  if (input.website) return true;
  if (input.ts && Date.now() - input.ts < MIN_FILL_TIME) return true;
  return false;
}

async function sendWithBrevo(input: ContactInput): Promise<void> {
  if (!BREVO_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error(
      '[contact] Brevo no configurado: faltan BREVO_API_KEY, CONTACT_TO o CONTACT_FROM',
    );
    throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'not-configured' });
  }

  const lines = [
    `Nome: ${input.nome}`,
    `Email: ${input.email}`,
    `Telefono: ${input.telefono || '—'}`,
    `Azienda: ${input.azienda || '—'}`,
    `Lingua: ${input.lang}`,
    '',
    input.messaggio,
  ];

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: CONTACT_FROM, name: 'FriuliDevs — sito web' },
      to: [{ email: CONTACT_TO }],
      replyTo: { email: input.email, name: input.nome },
      subject: `Nuovo messaggio dal sito — ${input.nome}`,
      textContent: lines.join('\n'),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // Solo el código de estado: nunca el contenido del mensaje.
    console.error(`[contact] Brevo respondió ${response.status}`);
    throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'send-failed' });
  }
}

export const server = {
  contact: defineAction({
    accept: 'form',
    input: contactSchema,
    handler: async (input) => {
      // A los bots se les responde como si todo hubiera ido bien, sin enviar nada.
      if (looksLikeSpam(input)) return { ok: true };
      if (CAPTCHA_ENABLED && !(await verifyCaptcha(undefined))) return { ok: true };
      await sendWithBrevo(input);
      return { ok: true };
    },
  }),
};
