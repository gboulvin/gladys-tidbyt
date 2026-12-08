// -----------------------------------------------------------------------------
// Client of the Tidbyt cloud API (https://api.tidbyt.com/v0). Cloud only: the
// Tidbyt has no local API. The token is sent as a Bearer header and never
// logged. `fetch` is read at call time so the tests can replace it.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://api.tidbyt.com/v0';
const TIMEOUT_MS = 10_000;

export class TidbytError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'TidbytError';
    this.status = status;
  }
}

async function request(config, method, path, body) {
  const url = `${BASE_URL}/devices/${encodeURIComponent(config.device_id)}${path}`;
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${config.api_token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new TidbytError(`Tidbyt cloud unreachable: ${err.message}`);
  }
  if (!response.ok) {
    throw new TidbytError(`Tidbyt API answered HTTP ${response.status}`, response.status);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

/** Read the device: `{ id, displayName, brightness, autoDim }`. */
export async function getDevice(config) {
  const device = await request(config, 'GET', '');
  return {
    id: device.id ?? config.device_id,
    displayName: device.displayName ?? 'Tidbyt',
    brightness: Number(device.brightness ?? 0),
    autoDim: Boolean(device.autoDim),
  };
}

/** Update the brightness (0-100) and/or the automatic dimming. */
export function updateDevice(config, { brightness, autoDim }) {
  const body = {};
  if (brightness !== undefined)
    body.brightness = Math.max(0, Math.min(100, Math.round(brightness)));
  if (autoDim !== undefined) body.autoDim = Boolean(autoDim);
  return request(config, 'PATCH', '', body);
}

/**
 * Send a base64 WebP image (rendered with Pixlet) to the display. With an
 * `installationId` the image stays in the rotation, without it is shown once.
 */
export function pushImage(config, { image, installationId, background }) {
  const body = { image, background: Boolean(background) };
  if (installationId) body.installationID = installationId;
  return request(config, 'POST', '/push', body);
}

/** Remove an installation (an image kept in the rotation). */
export function removeInstallation(config, installationId) {
  return request(config, 'DELETE', `/installations/${encodeURIComponent(installationId)}`);
}
