// -----------------------------------------------------------------------------
// Device registry: dispatch helpers between the SDK callbacks and the device
// modules (src/devices/<type>.js). A blueprint exposes `key`,
// `deviceExternalId(gladys, config)`, `buildDevice(gladys, config, name)`,
// and optionally `onPoll`, `onSetValue`, `sceneTriggers`.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { isConfigured } from '../config.js';
import { tidbyt } from './tidbyt.js';

export const DEVICE_BLUEPRINTS = [tidbyt];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

/**
 * Build the discovery payload for Gladys. Nothing until the token and the
 * device ID are filled in. `names` maps a device_id to the name the cloud gave.
 */
export function buildDiscoveredDevices(gladys, config, name) {
  if (!isConfigured(config)) return [];
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config, name));
}

/** Find the blueprint that owns a device, from its external_id. */
export function findBlueprintByDevice(gladys, device, config) {
  if (!isConfigured(config)) return undefined;
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys, config) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher, at the refresh interval the user chose
 * (`poll_frequency`, in seconds). Resolves `true` when the device was read,
 * `false` when skipped. A read that throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device, config);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}
