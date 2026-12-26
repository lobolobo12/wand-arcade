'use strict';
// A single input stream for Web Bluetooth and the Android app.
// Kano reports four little-endian rotation components in Y, X, W, Z order.
class Wand {
  constructor(callbacks) {
    this.cb = callbacks;
    this.sensitivity = 70;
    this.assist = true;
    this.native = window.ArcadeBluetooth;
    this.supported = !!(this.native || navigator.bluetooth?.requestDevice);
    this.ready = false;
    this.busy = false;
    this.x = this.y = 0.5;
    this.pressed = false;
    this.writes = Promise.resolve();
    this.cancelID = 0;
    this.step = -1;
    this.onDrop = () => this.lost('Wand disconnected.');
  }
  async connect() {
    if (this.ready || this.busy) return;
    this.busy = true;
    const id = ++this.cancelID;
    if (this.native) {
      this.native.connect();
      return;
    }
    const uuid = (s) => '64a700' + s + '-f691-4b93-a6f4-0968f5b648f8';
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'Kano-Wand' }, { namePrefix: 'Kano Wand' }],
        optionalServices: [uuid('11'), uuid('12')],
      });
      if (id !== this.cancelID) return;
      this.device = device;
      device.addEventListener('gattserverdisconnected', this.onDrop);
      const server = await device.gatt.connect();
      if (id !== this.cancelID) {
        server.disconnect();
        return;
      }
      const sensors = await server.getPrimaryService(uuid('11'));
      const io = await server.getPrimaryService(uuid('12'));
      const listen = async (s, field, callback) => {
        const c = await s.getCharacteristic(uuid(field));
        c.addEventListener('characteristicvaluechanged', (e) => {
          if (id === this.cancelID) callback(e.target.value);
        });
        await c.startNotifications();
      };
      await listen(sensors, '02', (v) => {
        if (v.byteLength >= 8)
          this.motion([v.getInt16(0, true), v.getInt16(2, true), v.getInt16(4, true), v.getInt16(6, true)]);
      });
      await listen(io, '0d', (v) => this.button(v.getUint8(0) === 1));
      this.led = await io.getCharacteristic(uuid('09')).catch(() => null);
      this.motor = await io.getCharacteristic(uuid('08')).catch(() => null);
      if (id === this.cancelID) this.connected();
    } catch (error) {
      if (id !== this.cancelID) return;
      const msg =
        error.name === 'NotFoundError'
          ? 'No wand selected. Wake the wand and try again.'
          : error.name === 'SecurityError'
            ? 'Bluetooth is blocked here. Try opening the game in its own Chrome window.'
            : 'Could not pair. Check Bluetooth and disconnect the wand from other apps, then try again.';
      this.lost(msg);
    }
  }
  connected() {
    this.ready = true;
    this.busy = false;
    this.calibrate();
    this.cb.status();
  }
  lost(message = '') {
    ++this.cancelID;
    this.busy = this.ready = this.pressed = false;
    this.step = -1;
    this.zero = this.sample = this.basis = null;
    this.device?.removeEventListener('gattserverdisconnected', this.onDrop);
    if (this.device?.gatt.connected) this.device.gatt.disconnect();
    this.device = this.led = this.motor = null;
    this.cb.status(message);
  }
  disconnect() {
    this.native?.disconnect();
    this.lost();
  }
  calibrate() {
    this.step = 0;
    this.pressed = false;
    this.zero = this.basis = null;
    this.x = this.y = 0.5;
  }
  // Project quaternion changes onto two directions measured from the player's grip.
  // Align signs first because q and -q represent the same orientation.
  dot(a, b) {
    return a.reduce((n, x, i) => n + x * b[i], 0);
  }
  delta() {
    const sign = this.dot(this.zero, this.sample) < 0 ? -1 : 1;
    return this.sample.map((v, i) => v * sign - this.zero[i]);
  }
  motion(values) {
    const len = Math.hypot(...values);
    if (!len) return;
    this.sample = values.map((v) => v / len);
    if (!this.ready || this.step !== -1 || !this.basis || !this.zero) return;
    const d = this.delta(),
      [right, up] = this.basis;
    // Increase the travel needed for a full sweep. A small dead zone absorbs hand tremor.
    const project = (n) => (Math.sign(n) * Math.max(0, Math.abs(n) - 0.036) * this.sensitivity) / 192.8;
    const x = clamp(0.5 + project(this.dot(d, right)));
    const y = clamp(0.5 - project(this.dot(d, up)));
    const blend = this.assist ? 0.34 : 0.54;
    this.x += blend * (x - this.x);
    this.y += blend * (y - this.y);
    if (Math.abs(this.x - 0.5) < 0.004 && x === 0.5) this.x = 0.5;
    if (Math.abs(this.y - 0.5) < 0.004 && y === 0.5) this.y = 0.5;
    this.cb.input('move', this.x, this.y);
  }
  center() {
    if (this.sample) this.zero = this.sample.slice();
    this.x = this.y = 0.5;
    if (this.ready && this.step === -1) this.cb.input('move', 0.5, 0.5);
  }
  capture() {
    if (!this.sample) return this.cb.status('Waiting for motion. Move the wand a little.');
    if (this.step === 0) this.center();
    if (this.step > 0) {
      const d = this.delta();
      if (Math.hypot(...d) < 0.055)
        return this.cb.status('Aim a little farther from the center and try again.');
      if (this.step === 1) this.right = d;
      else {
        const r = this.right,
          a = this.dot(r, r),
          b = this.dot(r, d),
          c = this.dot(d, d);
        const det = a * c - b * b;
        if (det < a * c * 0.17) return this.cb.status('Point straight up from the center and try again.');
        this.basis = [r.map((v, i) => (v * c - b * d[i]) / det), d.map((v, i) => (v * a - b * r[i]) / det)];
      }
    }
    if (++this.step === 3) this.step = -1;
    this.feedback('#42efd1', true);
    this.cb.status();
  }
  button(down) {
    if (!this.ready || this.pressed === down) return;
    this.pressed = down;
    if (this.step >= 0) {
      if (down) this.capture();
    } else this.cb.input(down ? 'press' : 'release', this.x, this.y);
  }
  feedback(color, good) {
    if (!this.ready || performance.now() - (this.sent || -1000) < 230) return;
    this.sent = performance.now();
    const rgb = parseInt(color.slice(1), 16);
    const packed = ((rgb >> 8) & 0xf800) | ((rgb >> 5) & 0x07e0) | ((rgb >> 3) & 31);
    if (this.native) return this.native.feedback(packed, good ? 2 : 1);
    const send = (ch, data) => {
      if (!ch) return;
      this.writes = this.writes
        .then(() => {
          if (!ch.service.device.gatt.connected) return;
          return ch.properties.writeWithoutResponse
            ? ch.writeValueWithoutResponse(new Uint8Array(data))
            : ch.writeValueWithResponse(new Uint8Array(data));
        })
        .catch(() => {});
    };
    send(this.led, [1, packed >> 8, packed & 255]);
    send(this.motor, [good ? 2 : 1]);
  }
}
