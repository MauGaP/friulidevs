/**
 * Geometría de las líneas del hero (portada del prototipo: line(), sm()).
 * Funciones puras: se usan en el build (SVG inicial) y en el cliente (animación).
 */
export const LINE_COUNT = 22;
export const ACCENT_LINE = 13;
export const VIEWBOX_W = 1440;
export const VIEWBOX_H = 900;

/** smoothstep acotado entre 0 y 1. */
export function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Progreso individual de la línea i: se resuelven con un desfase de arriba abajo. */
export function lineProgress(i: number, t: number): number {
  return smoothstep(0, 1, t * 1.4 - (i / LINE_COUNT) * 0.4);
}

/**
 * Trazado de la línea i.
 * @param t    0 = "problema" (relieve caótico), 1 = "solución" (paralelas rectas)
 * @param time segundos, para la deriva lenta del ruido
 */
export function linePath(i: number, t: number, time: number): string {
  const ti = lineProgress(i, t);
  const k = 1 - ti;
  const yb = 110 + i * 32 + Math.sin(i * 1.31) * 46;
  const amp = 26 + (1 - i / LINE_COUNT) * 92;
  const yo = 142 + i * 29;
  let d = '';
  for (let x = -40; x <= 1480; x += 20) {
    const n =
      Math.sin(x * 0.0042 + i * 1.7 + time * 0.16) * 0.6 +
      Math.sin(x * 0.0108 + i * 0.93 - time * 0.11) * 0.3 +
      Math.sin(x * 0.023 + i * 2.31 + time * 0.07) * 0.15;
    d += (x === -40 ? 'M' : 'L') + x + ' ' + ((yb + amp * n) * k + yo * ti).toFixed(1);
  }
  return d;
}
