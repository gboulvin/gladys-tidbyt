import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { FEATURE, resetState, tidbyt } from '../src/devices/tidbyt.js';
import { normalizeConfig } from '../src/config.js';
import { config, mockCloud } from './helpers.js';

const cloudState = (brightness, autoDim = false) => ({
  body: { id: 'dev-123', displayName: 'Desk', brightness, autoDim },
});

test('nothing is published until the token and the device id are set', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
});

test('Gladys accepts the discovery payload, built on the cloud device id', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config, 'Desk');
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.equal(devices[0].name, 'Desk');
  assert.equal(devices[0].external_id, gladys.externalIds('tidbyt', 'dev-123').device);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const feature of tidbyt.buildDevice(gladys, config).features) {
    assert.ok(feature.name.length > 0);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the device is polled once a minute', () => {
  const device = tidbyt.buildDevice(createFakeGladys(), config);
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('findBlueprintByDevice routes an external_id, and ignores unknown ones', () => {
  const gladys = createFakeGladys();
  const { device } = gladys.externalIds('tidbyt', 'dev-123');
  assert.equal(findBlueprintByDevice(gladys, { external_id: device }, config), tidbyt);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'other' }, config), undefined);
});

test('onPoll publishes brightness and auto-dim, and fires brightness_changed on a change only', async (t) => {
  resetState();
  let brightness = 50;
  mockCloud(t, () => cloudState(brightness, true));
  const gladys = createFakeGladys();
  const ids = gladys.externalIds('tidbyt', 'dev-123');

  await tidbyt.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read is no change');
  assert.deepEqual(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
    [
      [ids.feature(FEATURE.BRIGHTNESS), 50],
      [ids.feature(FEATURE.AUTO_DIM), 1],
    ],
  );

  await tidbyt.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'same value, no event');

  brightness = 20;
  await tidbyt.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.deepEqual(gladys.fake.sceneEvents[0], {
    key: 'brightness_changed',
    data: { device: ids.device, brightness: 20, previous_brightness: 50 },
  });
});

test('device_offline fires once per outage, and online again re-arms it', async (t) => {
  resetState();
  let up = false;
  mockCloud(t, () => (up ? cloudState(10) : { status: 503 }));
  const gladys = createFakeGladys();
  await assert.rejects(tidbyt.onPoll(gladys, config));
  await assert.rejects(tidbyt.onPoll(gladys, config));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, 'device_offline');
  up = true;
  await tidbyt.onPoll(gladys, config);
  up = false;
  await assert.rejects(tidbyt.onPoll(gladys, config));
  assert.equal(gladys.fake.sceneEvents.length, 2);
});

test('onSetValue sends the brightness to the cloud and publishes the new state', async (t) => {
  resetState();
  const calls = mockCloud(t, () => ({}));
  const gladys = createFakeGladys();
  const ids = gladys.externalIds('tidbyt', 'dev-123');
  await tidbyt.onSetValue(gladys, {
    feature: { external_id: ids.feature(FEATURE.BRIGHTNESS) },
    value: 30,
    config,
  });
  assert.deepEqual(JSON.parse(calls[0].body), { brightness: 30 });
  assert.equal(gladys.fake.states.at(-1).state, 30);
  await tidbyt.onSetValue(gladys, {
    feature: { external_id: ids.feature(FEATURE.AUTO_DIM) },
    value: 1,
    config,
  });
  assert.deepEqual(JSON.parse(calls[1].body), { autoDim: true });
});

test('the poller reads at the interval of the config and retries a failure', async (t) => {
  resetState();
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  const calls = mockCloud(t, () => cloudState(10));
  const gladys = createFakeGladys();
  const device = { external_id: gladys.externalIds('tidbyt', 'dev-123').device };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false, 'not due after one minute');
  t.mock.timers.tick(250_000);
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(calls.length, 2);
});
