// Shared test helpers: a configured integration and a fake Tidbyt cloud.
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ api_token: 'secret-token', device_id: 'dev-123' });

/**
 * Replace `fetch` with a fake cloud. `handler(url, init)` returns
 * `{ status?, body? }`. Returns the list of the calls made.
 */
export function mockCloud(t, handler) {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url, ...init });
    const { status = 200, body = {} } = handler(url, init);
    return new Response(JSON.stringify(body), { status });
  });
  return calls;
}
