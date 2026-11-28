import type { ContactInput } from './contact-schema';

export function contactEmail(input: ContactInput) {
  return {
    subject: `Nueva consulta web — ${input.nome}`,
    textContent: [
      'NUEVA CONSULTA · FRIULIDEVS',
      '',
      'DATOS DE CONTACTO',
      `Nombre: ${input.nome}`,
      `Correo: ${input.email}`,
      `Teléfono: ${input.telefono || 'No indicado'}`,
      `Empresa: ${input.azienda || 'No indicada'}`,
      '',
      'MENSAJE',
      input.messaggio,
      '',
      'CONTEXTO DEL FORMULARIO',
      `Idioma de la página: ${input.lang === 'it' ? 'Italiano' : 'Inglés'}`,
      'El idioma de la página no indica el idioma en que se escribió el mensaje.',
      '',
      'Para contactar a esta persona, respondé a este correo.',
    ].join('\n'),
  };
}
