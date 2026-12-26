const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const writes = [],
  events = [],
  channels = {};
const device = new EventTarget();
device.gatt = {
  connected: true,
  disconnect() {
    this.connected = false;
  },
  connect: async () => ({
    getPrimaryService: async (uuid) => ({
      getCharacteristic: async (id) => {
        const c = new EventTarget();
        channels[id.slice(6, 8)] = c;
        c.properties = { writeWithoutResponse: true };
        c.service = { device };
        c.writeValueWithoutResponse = (data) => writes.push([...data]);
        c.startNotifications = async () => c;
        c.send = (value) => {
          c.value = new DataView(value.buffer);
          c.dispatchEvent(new Event('characteristicvaluechanged'));
        };
        return c;
      },
    }),
  }),
};
const bluetooth = {
  requestDevice: async ({ filters, optionalServices }) => {
    assert.equal(filters[0].namePrefix, 'Kano-Wand');
    assert.equal(optionalServices.length, 2);
    return device;
  },
};
const Wand = vm.runInNewContext(fs.readFileSync('wand.js', 'utf8') + '\nWand', {
  navigator: { bluetooth },
  window: {},
  performance,
  clamp: (n) => Math.min(1, Math.max(0, n)),
});
(async () => {
  const wand = new Wand({ input: (...args) => events.push(args), status() {} });
  await wand.connect();
  assert(wand.ready);
  for (const sample of [
    [0, 0, 1024, 0],
    [0, 250, 993, 0],
    [0, 0, 993, 250],
  ]) {
    channels['02'].send(new Int16Array(sample));
    channels['0d'].send(new Uint8Array([1]));
    channels['0d'].send(new Uint8Array([0]));
  }
  for (let i = 0; i < 9; i++) channels['02'].send(new Int16Array([0, 0, -993, -250]));
  assert(wand.y > 0.13 && wand.y < 0.18 && Math.abs(wand.x - 0.5) < 0.01);
  wand.center();
  assert.equal(wand.y, 0.5);
  channels['02'].send(new Int16Array([0, 2, -993, -250]));
  assert.equal(wand.x, 0.5);
  await wand.writes;
  assert.equal(writes[0].length, 3);
  assert.deepEqual(writes[1], [2]);
  assert.equal(events.at(-1)[0], 'move');
  device.dispatchEvent(new Event('gattserverdisconnected'));
  assert(!wand.ready);
  console.log('Passed simulated Web Bluetooth notification, calibration and output tests.');
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
