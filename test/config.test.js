import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and empty credentials with no argument', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG, api_token: '', device_id: '' });
});

test('normalizeConfig trims the credentials and coerces the interval', () => {
  const config = normalizeConfig({ api_token: ' tok ', device_id: ' abc ', poll_frequency: '600' });
  assert.equal(config.api_token, 'tok');
  assert.equal(config.device_id, 'abc');
  assert.equal(config.poll_frequency, 600);
});

test('isConfigured needs both the token and the device id', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ api_token: 't' })), false);
  assert.equal(isConfigured(normalizeConfig({ api_token: 't', device_id: 'd' })), true);
});
