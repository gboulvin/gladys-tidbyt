import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import {
  BRIGHTNESS_CHANGED_TRIGGER,
  DEVICE_OFFLINE_TRIGGER,
  resetState,
  tidbyt,
} from '../src/devices/tidbyt.js';
import { config, mockCloud } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const gladys = createFakeGladys();
const declaration = (key) => manifest.scene_actions.find((a) => a.key === key);
const keysOf = (list) => (list ?? []).map((e) => e.key);

function assertOutputsDeclared(key, outputs) {
  const declared = keysOf(declaration(key).outputs);
  for (const name of Object.keys(outputs)) {
    assert.ok(declared.includes(name), `output "${name}" is not declared`);
  }
}

test('push_image strips a data URL prefix and posts to the cloud', async (t) => {
  const calls = mockCloud(t, () => ({}));
  const outputs = await SCENE_ACTIONS.push_image(gladys, {
    fields: {
      image: 'data:image/webp;base64,AA AA\n',
      installation_id: ' news ',
      background: true,
    },
    config,
  });
  assert.deepEqual(outputs, { pushed: true });
  assertOutputsDeclared('push_image', outputs);
  assert.deepEqual(JSON.parse(calls[0].body), {
    image: 'AAAA',
    background: true,
    installationID: 'news',
  });
});

test('remove_installation deletes the installation', async (t) => {
  const calls = mockCloud(t, () => ({}));
  const outputs = await SCENE_ACTIONS.remove_installation(gladys, {
    fields: { installation_id: 'news' },
    config,
  });
  assert.deepEqual(outputs, { removed: true });
  assertOutputsDeclared('remove_installation', outputs);
  assert.equal(calls[0].method, 'DELETE');
});

test('set_brightness applies the value and returns it clamped', async (t) => {
  const calls = mockCloud(t, () => ({}));
  const outputs = await SCENE_ACTIONS.set_brightness(gladys, {
    fields: { brightness: 140 },
    config,
  });
  assert.deepEqual(outputs, { brightness: 100 });
  assertOutputsDeclared('set_brightness', outputs);
  assert.deepEqual(JSON.parse(calls[0].body), { brightness: 100 });
});

test('a failing cloud fails the action, so the scene logs it', async (t) => {
  mockCloud(t, () => ({ status: 500 }));
  await assert.rejects(SCENE_ACTIONS.set_brightness(gladys, { fields: { brightness: 1 }, config }));
});

test('actions refuse to run before the integration is configured', async () => {
  await assert.rejects(
    SCENE_ACTIONS.set_brightness(gladys, { fields: { brightness: 1 }, config: normalizeConfig() }),
    /not configured/,
  );
});

test('scene trigger data only carries declared keys, as primitives', async (t) => {
  resetState();
  let brightness = 50;
  let up = true;
  mockCloud(t, () =>
    up ? { body: { displayName: 'Desk', brightness, autoDim: false } } : { status: 500 },
  );
  const fake = createFakeGladys();
  await tidbyt.onPoll(fake, config);
  brightness = 10;
  await tidbyt.onPoll(fake, config);
  up = false;
  await assert.rejects(tidbyt.onPoll(fake, config));
  assert.deepEqual(
    fake.fake.sceneEvents.map((e) => e.key),
    [BRIGHTNESS_CHANGED_TRIGGER, DEVICE_OFFLINE_TRIGGER],
  );
  for (const { key, data } of fake.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((tr) => tr.key === key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [name, value] of Object.entries(data)) {
      assert.ok(declared.includes(name), `data.${name} is not declared`);
      assert.notEqual(typeof value, 'object');
    }
    assert.equal(data.device, fake.externalIds('tidbyt', 'dev-123').device);
  }
});
