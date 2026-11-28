import { isMetric, type Metric } from './ux-metrics';
let enabled = false;
const counted = new Set<Metric>();

/** One count per metric per page load; no storage, visitor IDs, retries or event queues. */
export function countMetric(metric: Metric) {
  if (!enabled || counted.has(metric)) return;
  counted.add(metric);
  void fetch('/api/metrics', {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metric }),
    keepalive: true,
  }).catch(() => {});
}

export async function startMetrics() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const home = path === '/' || path === '/en';
  const contact = path === '/contatti' || path === '/en/contatti';
  if (!home && !contact) return;
  // Honour browser privacy preferences without setting a preference cookie ourselves.
  if (
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
  )
    return;
  try {
    const response = await fetch('/api/metrics', {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
    });
    if (response.status !== 204) return;
  } catch {
    return;
  }
  enabled = true;
  countMetric(home ? 'home_view' : 'contact_view');
  // Count visible time, excluding background tabs; only transmit a coarse time bucket.
  let visibleMs = 0;
  let visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  document.addEventListener('visibilitychange', () => {
    if (visibleSince !== null) visibleMs += performance.now() - visibleSince;
    visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
  });
  if (home && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (document.visibilityState !== 'visible') return;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.closest('section')?.id;
          const metric = `section_${id}`;
          if (!isMetric(metric)) continue;
          countMetric(metric);
          if (id === 'contatti') {
            const elapsed =
              visibleMs + (visibleSince === null ? 0 : performance.now() - visibleSince);
            countMetric(
              elapsed < 10_000
                ? 'contact_under_10s'
                : elapsed < 30_000
                  ? 'contact_10_to_30s'
                  : 'contact_over_30s',
            );
          }
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.5 },
    );
    for (const id of ['servizi', 'metodo', 'contatti']) {
      const heading = document.querySelector(`#${id} h2`);
      if (heading) observer.observe(heading);
    }
  }
  document.addEventListener('click', (event) => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    if (event.target.closest('a,button,input,textarea,select,[role="button"]')) return;
    const card = event.target.closest<HTMLElement>('[data-ux-card]');
    const metric = `card_${card?.dataset.uxCard}_click`;
    if (isMetric(metric)) countMetric(metric);
  });
  document.querySelector('[data-contact-form]')?.addEventListener('input', (event) => {
    if (
      !event.isTrusted ||
      !(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
    )
      return;
    const metric = `field_${event.target.name}`;
    if (!isMetric(metric)) return;
    countMetric('form_start');
    countMetric(metric);
  });
}
