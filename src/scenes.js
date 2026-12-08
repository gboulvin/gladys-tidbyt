// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. Fields arrive resolved; the
// returned object holds the declared `outputs`. A throw fails this action only.
// Never fire a scene event as a consequence of an action (scene loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { pushImage, removeInstallation, updateDevice } from './tidbyt.js';

const logger = createLogger({ name: 'scenes' });

function requireConfigured(config) {
  if (!isConfigured(config)) {
    throw new Error('The API token and the device ID are not configured');
  }
}

export const SCENE_ACTIONS = {
  async push_image(gladys, { fields, config }) {
    requireConfigured(config);
    logger.info('Scene action push_image');
    // Strip a data URL prefix and the whitespace a template may leave around.
    const image = String(fields.image)
      .replace(/^data:[^,]*,/, '')
      .replace(/\s+/g, '');
    await pushImage(config, {
      image,
      installationId: fields.installation_id ? String(fields.installation_id).trim() : undefined,
      background: fields.background === true,
    });
    return { pushed: true };
  },

  async remove_installation(gladys, { fields, config }) {
    requireConfigured(config);
    logger.info('Scene action remove_installation');
    await removeInstallation(config, String(fields.installation_id).trim());
    return { removed: true };
  },

  async set_brightness(gladys, { fields, config }) {
    requireConfigured(config);
    const brightness = Number(fields.brightness);
    logger.info(`Scene action set_brightness <- ${brightness}`);
    await updateDevice(config, { brightness });
    return { brightness: Math.max(0, Math.min(100, Math.round(brightness))) };
  },
};
