// -----------------------------------------------------------------------------
// Device type: TIDBYT display. One device per configured Tidbyt, identified by
// the device ID the cloud gives it (never a label): the external ids are forever.
// Features: brightness (read/write) and automatic dimming (read/write).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { isConfigured } from '../config.js';
import { getDevice, updateDevice } from '../tidbyt.js';

const DEVICE_TYPE = 'tidbyt';
const logger = createLogger({ name: DEVICE_TYPE });

export const FEATURE = { BRIGHTNESS: 'brightness', AUTO_DIM: 'auto-dim' };

// Scene trigger keys, as declared in the manifest `scene_triggers` field.
export const BRIGHTNESS_CHANGED_TRIGGER = 'brightness_changed';
export const DEVICE_OFFLINE_TRIGGER = 'device_offline';

// Last state seen by onPoll, to fire an event on a change only.
let lastBrightness;
let online;

/** Forget the last seen state (tests, configuration change). */
export function resetState() {
  lastBrightness = undefined;
  online = undefined;
}

export const tidbyt = {
  key: DEVICE_TYPE,

  sceneTriggers: [BRIGHTNESS_CHANGED_TRIGGER, DEVICE_OFFLINE_TRIGGER],

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, config.device_id).device;
  },

  buildDevice(gladys, config, name = 'Tidbyt') {
    const ids = gladys.externalIds(DEVICE_TYPE, config.device_id);
    return {
      name,
      external_id: ids.device,
      // Gladys polls once a minute at most: the slower interval of the config
      // is applied by createPoller.
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Brightness',
          external_id: ids.feature(FEATURE.BRIGHTNESS),
          category: DEVICE_FEATURE_CATEGORIES.LIGHT,
          type: DEVICE_FEATURE_TYPES.LIGHT.BRIGHTNESS,
          unit: DEVICE_FEATURE_UNITS.PERCENT,
          min: 0,
          max: 100,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
        {
          name: 'Automatic dimming',
          external_id: ids.feature(FEATURE.AUTO_DIM),
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: false,
        },
      ],
    };
  },

  /** Read the display in the cloud and publish its state. */
  async onPoll(gladys, config) {
    if (!isConfigured(config)) return;
    const ids = gladys.externalIds(DEVICE_TYPE, config.device_id);
    let state;
    try {
      state = await getDevice(config);
    } catch (err) {
      logger.warn(`Poll failed: ${err.message}`);
      // One event per transition online -> offline, not one per failed poll.
      if (online !== false) {
        online = false;
        await gladys.publishSceneEvent(DEVICE_OFFLINE_TRIGGER, { device: ids.device });
      }
      throw err;
    }
    online = true;
    await gladys.publishState(ids.feature(FEATURE.BRIGHTNESS), state.brightness);
    await gladys.publishState(ids.feature(FEATURE.AUTO_DIM), state.autoDim ? 1 : 0);
    if (lastBrightness !== undefined && lastBrightness !== state.brightness) {
      await gladys.publishSceneEvent(BRIGHTNESS_CHANGED_TRIGGER, {
        device: ids.device,
        brightness: state.brightness,
        previous_brightness: lastBrightness,
      });
    }
    lastBrightness = state.brightness;
  },

  /** Apply a command of the user, then publish the new state. */
  async onSetValue(gladys, { feature, value, config }) {
    const ids = gladys.externalIds(DEVICE_TYPE, config.device_id);
    if (feature.external_id === ids.feature(FEATURE.BRIGHTNESS)) {
      await updateDevice(config, { brightness: value });
      // Our own change is not an external one: no brightness_changed event.
      lastBrightness = Math.max(0, Math.min(100, Math.round(value)));
      await gladys.publishState(feature.external_id, lastBrightness);
      return;
    }
    if (feature.external_id === ids.feature(FEATURE.AUTO_DIM)) {
      await updateDevice(config, { autoDim: value === 1 });
      await gladys.publishState(feature.external_id, value === 1 ? 1 : 0);
      return;
    }
    logger.warn(`Unknown feature: ${feature.external_id}`);
  },
};
