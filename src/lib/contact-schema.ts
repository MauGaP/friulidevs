import { z } from 'astro/zod';

/**
 * Validación del formulario de contacto. Los mensajes son CLAVES de error
 * (form.error.<clave>) que se traducen al mostrarlos.
 */
const requiredText = (max: number) =>
  z
    .string({ error: 'required' })
    .trim()
    .min(1, { error: 'required' })
    .max(max, { error: 'tooLong' });

// `.optional()` debe ser el envoltorio exterior: Astro convierte los campos vacíos del
// formulario en `undefined` solo en ese caso (si no, llegan como `null` y fallan).
const optionalText = (max: number) => z.string().trim().max(max, { error: 'tooLong' }).optional();

export const contactSchema = z.object({
  nome: requiredText(200),
  email: z
    .string({ error: 'required' })
    .trim()
    .min(1, { error: 'required' })
    .pipe(z.email({ error: 'email' }))
    .pipe(z.string().max(254, { error: 'tooLong' })),
  telefono: optionalText(50),
  azienda: optionalText(200),
  messaggio: requiredText(5000),
  privacy: z.boolean({ error: 'consent' }).refine((v) => v, { error: 'consent' }),
  lang: z.enum(['it', 'en']).default('it'),
  // Antispam: campo trampa (debe llegar vacío) y marca de tiempo puesta por JS al cargar.
  website: z.string().optional(),
  ts: z.coerce.number().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export const contactFields = [
  'nome',
  'email',
  'telefono',
  'azienda',
  'messaggio',
  'privacy',
] as const;
export type ContactField = (typeof contactFields)[number];
