import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDevice, pushImage, removeInstallation, updateDevice } from '../src/tidbyt.js';
import { config, mockCloud } from './helpers.js';

test('getDevice reads the display with the bearer token', async (t) => {
  const calls = mockCloud(t, () => ({
    body: { id: 'dev-123', displayName: 'Desk', brightness: 40, autoDim: true },
  }));
  const device = await getDevice(config);
  assert.deepEqual(device, { id: 'dev-123', displayName: 'Desk', brightness: 40, autoDim: true });
  assert.equal(calls[0].url, 'https://api.tidbyt.com/v0/devices/dev-123');
  assert.equal(calls[0].headers.Authorization, 'Bearer secret-token');
});

test('updateDevice clamps the brightness and sends only what changes', async (t) => {
  const calls = mockCloud(t, () => ({}));
  await updateDevice(config, { brightness: 250 });
  assert.equal(calls[0].method, 'PATCH');
  assert.deepEqual(JSON.parse(calls[0].body), { brightness: 100 });
  await updateDevice(config, { autoDim: false });
  assert.deepEqual(JSON.parse(calls[1].body), { autoDim: false });
});

test('pushImage posts the image, with the installation id when given', async (t) => {
  const calls = mockCloud(t, () => ({}));
  await pushImage(config, { image: 'AAAA', installationId: 'news', background: true });
  assert.equal(calls[0].url, 'https://api.tidbyt.com/v0/devices/dev-123/push');
  assert.deepEqual(JSON.parse(calls[0].body), {
    image: 'AAAA',
    background: true,
    installationID: 'news',
  });
  await pushImage(config, { image: 'AAAA' });
  assert.equal('installationID' in JSON.parse(calls[1].body), false);
});

test('removeInstallation deletes the installation', async (t) => {
  const calls = mockCloud(t, () => ({}));
  await removeInstallation(config, 'a b');
  assert.equal(calls[0].method, 'DELETE');
  assert.ok(calls[0].url.endsWith('/installations/a%20b'));
});

test('an HTTP error becomes a TidbytError without leaking the token', async (t) => {
  mockCloud(t, () => ({ status: 401 }));
  await assert.rejects(getDevice(config), (err) => {
    assert.equal(err.status, 401);
    assert.ok(!err.message.includes('secret-token'));
    return true;
  });
});

test('a network failure becomes a TidbytError', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  await assert.rejects(getDevice(config), /unreachable/);
});
