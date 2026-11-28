import type { APIRoute } from 'astro';
import { parseMetric } from '../../lib/ux-metrics.ts';
import { metricsEnabled, recordMetric } from '../../lib/ux-metrics-store.ts';
export const prerender = false;
const reply = (status: number) =>
  new Response(null, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
export const GET: APIRoute = () => reply(metricsEnabled() ? 204 : 404);
export const POST: APIRoute = async ({ request, url }) => {
  if (!metricsEnabled()) return reply(404);
  if (request.headers.get('origin') !== url.origin) return reply(403);
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') return reply(403);
  if (request.headers.get('content-type') !== 'application/json') return reply(415);
  // Enforce a streaming limit, including clients that omit or lie about Content-Length.
  const reader = request.body?.getReader();
  if (!reader) return reply(400);
  let raw = '';
  let length = 0;
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > 128) {
        await reader.cancel();
        return reply(413);
      }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
    const metric = parseMetric(JSON.parse(raw));
    if (!metric) return reply(400);
    return reply(recordMetric(metric) ? 204 : 503);
  } catch {
    return reply(400);
  }
};
