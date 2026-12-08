import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { TIDBYT_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, mockCloud } from './helpers.js';

const widget = WIDGETS[TIDBYT_STATUS_WIDGET];
const getContent = (gladys, cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

test('the content is rendered exactly as sent, online or offline', async (t) => {
  const gladys = createFakeGladys();
  mockCloud(t, () => ({ body: { displayName: 'Desk', brightness: 40 } }));
  assert.deepEqual(validateWidgetContent(await getContent(gladys)), []);
  mockCloud(t, () => ({ status: 500 }));
  const content = await getContent(gladys);
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('the content before configuration is a valid hint', async () => {
  const content = await getContent(createFakeGladys(), normalizeConfig());
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the live tile references the published brightness feature', async (t) => {
  const gladys = createFakeGladys();
  mockCloud(t, () => ({ body: { displayName: 'Desk', brightness: 40 } }));
  const tile = (await getContent(gladys)).components.find((c) => c.device_feature);
  assert.equal(tile.device_feature, gladys.externalIds('tidbyt', 'dev-123').feature('brightness'));
});

test('every button is handled, sets the brightness and answers a short toast', async (t) => {
  const gladys = createFakeGladys();
  mockCloud(t, () => ({ body: { displayName: 'Desk', brightness: 40 } }));
  const buttons = (await getContent(gladys)).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 2);
  const calls = mockCloud(t, () => ({}));
  for (const { action } of buttons) {
    const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
    assert.ok(message.en && message.en.length <= 200);
  }
  assert.deepEqual(
    calls.map((c) => JSON.parse(c.body).brightness),
    [10, 100],
  );
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'nope', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
