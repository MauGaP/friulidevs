/**
 * Animación de las líneas del hero.
 * - Mientras la sección es visible (IntersectionObserver), un bucle rAF recalcula
 *   las 22 polilíneas: deriva lenta del ruido + resolución "problema → solución"
 *   ligada al progreso del tramo anclado.
 * - Lupa (solo puntero fino): copia de las líneas enmascarada alrededor del cursor.
 * - prefers-reduced-motion: se dibuja una vez el estado ordenado y no se anima.
 */
import { ACCENT_LINE, LINE_COUNT, lineProgress, linePath, smoothstep } from './hero-lines-geometry';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function initHeroLines(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-hero-stage]');
  const lens = root.querySelector<SVGSVGElement>('[data-hero-lens]');
  const accent = root.querySelector<SVGPathElement>('[data-hero-accent]');
  if (!stage) return;

  const base = Array.from(stage.querySelectorAll<SVGPathElement>('.hero__contour path'));
  const lensPaths: SVGPathElement[] = [];

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const draw = (t: number, time: number) => {
    for (let i = 0; i < LINE_COUNT; i++) {
      const d = linePath(i, t, time);
      base[i]?.setAttribute('d', d);
      lensPaths[i]?.setAttribute('d', d);
    }
    if (accent) {
      accent.setAttribute('d', linePath(ACCENT_LINE, t, time));
      accent.style.opacity = smoothstep(0.7, 1, lineProgress(ACCENT_LINE, t)).toFixed(3);
    }
  };

  /** Progreso del tramo anclado (0–1) → t de la resolución. */
  const progress = () => {
    const rect = root.getBoundingClientRect();
    const span = rect.height - stage.offsetHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
    return smoothstep(0, 0.8, p);
  };

  if (reduce.matches) {
    draw(1, 0);
    return;
  }

  // Lupa: complemento opcional, solo con puntero fino.
  if (lens && finePointer.matches) {
    for (let i = 0; i < LINE_COUNT; i++) {
      const path = document.createElementNS(SVG_NS, 'path');
      lensPaths.push(path);
      lens.appendChild(path);
    }
    root.addEventListener(
      'pointermove',
      (event) => {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--mx', `${event.clientX - r.left}px`);
        stage.style.setProperty('--my', `${event.clientY - r.top}px`);
      },
      { passive: true },
    );
  }

  let raf = 0;
  const loop = (now: number) => {
    draw(progress(), now / 1000);
    raf = requestAnimationFrame(loop);
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      if (!raf) raf = requestAnimationFrame(loop);
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  observer.observe(root);

  // Si el usuario activa "reducir movimiento" con la página abierta.
  reduce.addEventListener('change', (mq) => {
    if (!mq.matches) return;
    observer.disconnect();
    cancelAnimationFrame(raf);
    raf = 0;
    draw(1, 0);
  });
}
