// -----------------------------------------------------------------------------
// Dashboard widget: the Tidbyt at a glance. The brightness tile is live (bound
// to the device feature); the status rows and the buttons are computed here.
// Registered by index.js with onWidgetGet / onWidgetAction.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { tidbyt, FEATURE } from './devices/tidbyt.js';
import { format, TEXTS } from './i18n.js';
import { getDevice, updateDevice } from './tidbyt.js';

const logger = createLogger({ name: 'widgets' });

export const TIDBYT_STATUS_WIDGET = 'tidbyt_status';

const ACTIONS = { NIGHT: 'brightness_night', DAY: 'brightness_day' };
const BRIGHTNESS_PRESETS = { [ACTIONS.NIGHT]: 10, [ACTIONS.DAY]: 100 };

export const WIDGETS = {
  [TIDBYT_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${TIDBYT_STATUS_WIDGET}`);
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [{ type: 'text', text: TEXTS.notConfigured }],
        };
      }
      let item;
      try {
        const device = await getDevice(config);
        item = {
          label: { en: 'Display', fr: 'Afficheur', de: 'Display', es: 'Pantalla' },
          icon: 'monitor',
          value: device.displayName,
          color: WIDGET_COLORS.SUCCESS,
        };
      } catch {
        item = {
          label: { en: 'Display', fr: 'Afficheur', de: 'Display', es: 'Pantalla' },
          icon: 'monitor',
          value: {
            en: 'Unreachable',
            fr: 'Injoignable',
            de: 'Nicht erreichbar',
            es: 'Inaccesible',
          },
          color: WIDGET_COLORS.DANGER,
        };
      }
      const ids = gladys.externalIds(tidbyt.key, config.device_id);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'Brightness', fr: 'Luminosité', de: 'Helligkeit', es: 'Brillo' },
            icon: 'sun',
            device_feature: ids.feature(FEATURE.BRIGHTNESS),
          },
          { type: 'status', items: [item] },
          {
            type: 'button',
            label: { en: 'Night (10%)', fr: 'Nuit (10 %)', de: 'Nacht (10 %)', es: 'Noche (10 %)' },
            icon: 'moon',
            style: 'secondary',
            action: { key: ACTIONS.NIGHT },
          },
          {
            type: 'button',
            label: { en: 'Day (100%)', fr: 'Jour (100 %)', de: 'Tag (100 %)', es: 'Día (100 %)' },
            icon: 'sun',
            style: 'secondary',
            action: { key: ACTIONS.DAY },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${TIDBYT_STATUS_WIDGET}.${actionKey}`);
      const value = BRIGHTNESS_PRESETS[actionKey];
      if (value === undefined) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!isConfigured(config)) throw new Error(TEXTS.notConfigured.en);
      await updateDevice(config, { brightness: value });
      const ids = gladys.externalIds(tidbyt.key, config.device_id);
      await gladys.publishState(ids.feature(FEATURE.BRIGHTNESS), value);
      return format(TEXTS.brightnessSet, { value });
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
