'use strict';
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const random = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const runeShapes = [
  [
    [-1, -0.8],
    [0, 0.85],
    [1, -0.8],
  ],
  [
    [-1, -0.8],
    [1, -0.8],
    [-1, 0.8],
    [1, 0.8],
  ],
  [
    [0, -1],
    [0.9, 0],
    [0, 1],
    [-0.9, 0],
    [0, -1],
  ],
  [
    [-1, 0.8],
    [-0.5, -0.85],
    [0, 0.1],
    [0.5, -0.85],
    [1, 0.8],
  ],
  [
    [0.45, -1],
    [-0.7, 0.1],
    [0.6, -0.1],
    [-0.4, 1],
  ],
  [
    [-0.92, 0.2],
    [0, -1],
    [0.92, 0.2],
    [0, 1],
    [-0.45, 0.1],
    [0.3, 0.1],
  ],
  [
    [-1, -0.8],
    [-0.55, 0.8],
    [0, -0.12],
    [0.55, 0.8],
    [1, -0.8],
  ],
  [
    [-0.85, 0.95],
    [-0.85, -0.95],
    [0.85, -0.95],
    [0.85, 0.85],
    [-0.2, 0.85],
    [-0.2, -0.12],
    [0.33, -0.12],
  ],
  [
    [-0.95, -0.22],
    [0.95, -0.22],
    [-0.57, 0.96],
    [0, -1],
    [0.57, 0.96],
    [-0.95, -0.22],
  ],
];
const monsterPaint = {
  red: { P: '#ff5f54', w: '#ff908a', i: '#ed4544', m: '#ff6556' },
  gold: { P: '#ff9d22', w: '#fff287', i: '#ffcf43' },
};

// The game and spell editor share input coordinates, particles and a render loop.
class Playfield {
  constructor(canvas, mode, hooks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = mode;
    if (mode >= 4) this.quest = new Quest(this, mode - 4);
    this.hooks = hooks;
    this.pointer = { x: 0.5, y: 0.5 };
    this.effects = [];
    this.items = [];
    this.score = 0;
    this.clock = 0;
    this.next = 0;
    this.streak = 0;
    this.target = 0;
    this.hat = 0.5;
    this.running = true;
    this.last = performance.now();
    this.fit();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }
  fit() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h || (this.width === w && this.height === h)) return;
    const dpr = Math.min(devicePixelRatio, 2);
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.width = w;
    this.height = h;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.unit = clamp(Math.min(w, h) / 530, 0.68, 1.3);
    this.hatSize = 114 * this.unit;
    this.radius = 38 * this.unit;
  }
  pause() {
    this.touching = false;
    if (this.quest) this.quest.events = [];
    this.running = false;
    this.down = false;
    this.left = this.right = false;
    cancelAnimationFrame(this.frame);
  }
  resume() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }
  input(event, x, y, device = 'pointer') {
    if (!this.running) return;
    x = clamp(x);
    y = clamp(y);
    const old = this.pointer;
    this.pointer = { x, y };
    this.device = device;
    this.quest?.input(event, x, y);
    if (event === 'press') {
      this.down = true;
      if (this.mode === 1) this.target = 0;
    }
    if (event === 'release' || event === 'cancel') this.down = false;
    if (this.mode === 0) this.hat = x;
    if (this.mode === 2 && event === 'press') this.pop(x, y);
    if (this.mode === 1 && this.down && this.clock >= this.next) {
      // Interpolate sparse mouse and Bluetooth readings to avoid skipping a checkpoint.
      const steps =
        event === 'press'
          ? 1
          : Math.max(1, Math.ceil(Math.hypot((x - old.x) * this.width, (y - old.y) * this.height) / 8));
      for (let i = 1; i <= steps && this.next <= this.clock; i++) {
        this.trace(
          (old.x + ((x - old.x) * i) / steps) * this.width,
          (old.y + ((y - old.y) * i) / steps) * this.height,
        );
      }
    }
    if (this.mode === 3 && event !== 'cancel' && (event !== 'move' || this.down)) {
      this.hooks.cast(event === 'move' ? 'drag' : event, x, y);
    }
  }
  tick(time) {
    if (!this.running) return;
    const dt = Math.max(0, Math.min(0.1, (time - this.last) / 1000));
    this.clock += dt;
    this.last = time;
    this.fit();
    const g = this.ctx;
    g.clearRect(0, 0, this.width, this.height);
    if (this.mode === 0) this.fall(dt);
    if (this.mode === 1) this.runes();
    if (this.mode === 2) this.ghosts(dt);
    this.quest?.draw(dt);
    this.particles(dt);
    if (this.device === 'wand' || this.device === 'keyboard' || (this.mode === 1 && this.down)) this.aim();
    if (this.hooks.update(this.score, this.clock) === false) return this.pause();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }
  draw(id, x, y, width, glow, colors) {
    const g = this.ctx,
      img = Pixels.sprite(id, colors);
    const h = (width / img.width) * img.height;
    if (glow) {
      g.shadowColor = glow;
      g.shadowBlur = 15 * this.unit;
    }
    g.drawImage(img, Math.round(x - width / 2), Math.round(y - h / 2), Math.round(width), Math.round(h));
    g.shadowBlur = 0;
  }
  get assisted() {
    return this.device === 'wand' && this.hooks.assist?.();
  }
  aim() {
    const g = this.ctx,
      x = this.pointer.x * this.width,
      y = this.pointer.y * this.height;
    g.save();
    g.beginPath();
    g.arc(x, y, 13, 0, TAU);
    g.strokeStyle = '#191030';
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = this.down ? '#ffcd46' : 'white';
    g.lineWidth = 2;
    g.stroke();
    this.draw('gleam', x, y, 13, '#fff686');
    g.restore();
  }
  label(str, x, y, size, color) {
    const g = this.ctx;
    g.font = `${size}px Jersey, monospace`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 5;
    g.strokeStyle = '#10102e';
    g.lineJoin = 'round';
    g.strokeText(str, x, y);
    g.fillStyle = color;
    g.fillText(str, x, y);
  }
  // Particle speeds are measured in CSS pixels per second.
  burst(x, y, color, shape = 'sparks', count = 18, delay = 0) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU,
        ring = shape === 'ring';
      const speed = (ring ? 142 : random(45, 235)) * this.unit;
      this.effects.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        size: (ring ? 8 : random(5, 16)) * this.unit,
        life: random(0.6, 0.95),
        age: -delay,
        color,
        shape,
      });
    }
    if (this.effects.length > 1200) this.effects.splice(0, this.effects.length - 1200);
  }
  particles(dt) {
    const g = this.ctx;
    for (const p of this.effects) {
      p.age += dt;
      if (p.age < 0) continue;
      const t = p.age / p.life;
      if (t >= 1) continue;
      p.x += (dt * p.vx) / this.width;
      p.y += (dt * p.vy) / this.height;
      if (p.shape === 'sparks') p.vy += 250 * dt;
      const x = p.x * this.width,
        y = p.y * this.height;
      g.globalAlpha = clamp((1 - t) * 2);
      if (p.text) this.label(p.text, x, y, p.size, p.color);
      else if (p.shape === 'sparks') {
        const s = Math.ceil(p.size * (1 - t) * 0.65);
        g.fillStyle = p.color;
        g.fillRect(x, y, s, s);
      } else
        this.draw(p.shape === 'stars' ? 'star' : 'gleam', x, y, p.size * (1 - t * 0.5), null, {
          w: p.color,
          l: '#ffffff',
          y: p.color,
          o: p.color,
        });
    }
    g.globalAlpha = 1;
    this.effects = this.effects.filter((p) => p.age < p.life);
  }
  award(x, y, n, color, text) {
    const actual = Math.max(n, -this.score);
    this.score += actual;
    this.burst(x, y, color, 'sparks', 22);
    this.burst(x, y, '#ffffff', 'shine', 7);
    this.effects.push({
      x: clamp(x, 0.09, 0.91),
      y: Math.max(y, 0.16),
      vx: 0,
      vy: -66,
      age: 0,
      life: 0.86,
      size: 40 * this.unit,
      color,
      text: text || (n > 0 ? '+' + n : String(actual)),
    });
    this.hooks.sound(n > 0 ? 'win' : 'ouch');
    this.hooks.feedback(color, n > 0);
  }
  fall(dt) {
    const w = this.width,
      h = this.height,
      u = this.unit;
    const difficulty = this.clock / 40;
    const hw = this.hatSize;
    if (this.left || this.right) this.hat += ((this.right ? 1 : 0) - (this.left ? 1 : 0)) * dt * 1.04;
    this.hat = clamp(this.hat, (hw * 0.48) / w, 1 - (hw * 0.48) / w);
    const hy = h - 61 * u;
    if (this.clock >= this.next) {
      const rock = this.clock > 3 && Math.random() < 0.24;
      const x = this.clock < 1 ? 0.5 : random(0.09, 0.91);
      this.items.push({ rock, x, y: -0.04, dy: 0.32 + difficulty * 0.25 + random(0, 0.06) });
      this.next = this.clock + random(0.64, 0.9) - difficulty * 0.4;
    }
    for (const p of this.items) {
      p.y += p.dy * dt;
      const x = p.x * w,
        y = p.y * h;
      if (y > hy - 33 * u && y < hy + 30 * u && Math.abs(x - this.hat * w) < hw * 0.54) {
        this.streak = p.rock ? 0 : this.streak + 1;
        this.award(p.x, p.y, p.rock ? -2 : this.streak >= 5 ? 2 : 1, p.rock ? '#ff6355' : '#ffd444');
        p.remove = true;
        continue;
      }
      if (y > h + 23 * u) {
        p.remove = true;
        if (!p.rock) this.streak = 0;
        continue;
      }
      for (let i = 1; i <= 5; i++) {
        this.ctx.globalAlpha = 0.9 - i * 0.15;
        this.ctx.fillStyle = p.rock ? '#ff4612' : '#ffce42';
        this.ctx.fillRect(
          x + Math.cos(i * 3 + this.clock * 4) * 7 * u,
          y - i * 10 * u,
          (8 - i) * u,
          (11 - i) * u,
        );
      }
      this.ctx.globalAlpha = 1;
      this.draw(
        p.rock ? 'rock' : 'star',
        x,
        y,
        46 * u,
        p.rock ? '#ff1d1d' : '#ffb314',
        p.rock ? { o: '#ff4937', r: '#bd1326', y: '#ff926f' } : undefined,
      );
    }
    this.draw('hat', this.hat * w, hy, hw, '#e1a3ff');
    if (this.streak >= 2)
      this.label(
        this.streak + ' streak' + (this.streak >= 5 ? '  x2' : ''),
        w / 2,
        36 * u,
        32 * u,
        '#ffec8c',
      );
    this.items = this.items.filter((p) => !p.remove);
  }
  runePoints() {
    const size = Math.min(this.width * 0.36, this.height * 0.365);
    return runeShapes[this.score % runeShapes.length].map(([x, y]) => [
      this.width / 2 + x * size,
      this.height / 2 + y * size,
    ]);
  }
  trace(x, y) {
    const pts = this.runePoints();
    const b = pts[this.target],
      a = pts[this.target - 1],
      r = this.radius * (this.assisted ? 1.52 : 1);
    const dist = Math.hypot(b[0] - x, b[1] - y);
    if (dist < r * 1.16) {
      this.target++;
      const nx = b[0] / this.width,
        ny = b[1] / this.height;
      if (this.target === pts.length) {
        this.award(nx, ny, 1, '#70ffdd');
        for (const [px, py] of pts) this.burst(px / this.width, py / this.height, '#74ffec', 'shine', 14);
        this.next = this.clock + 0.53;
        this.target = 0;
      } else {
        this.hooks.sound('tick');
        this.burst(nx, ny, '#53ffce', 'sparks', 8);
      }
    } else if (a) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1];
      const k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
      if (Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy) > 1.85 * r) {
        this.target = 0;
        this.hooks.sound('ouch');
      }
    }
  }
  runes() {
    const g = this.ctx;
    if (this.next > this.clock) {
      this.label('Rune complete!', this.width / 2, this.height / 2, 60 * this.unit, '#afffe6');
      return;
    }
    const pts = this.runePoints(),
      r = this.radius * (this.assisted ? 0.6 : 0.44);
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const line = (i, color, width, dots = []) => {
      g.beginPath();
      g.moveTo(...pts[i - 1]);
      g.lineTo(...pts[i]);
      g.setLineDash(dots);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    };
    for (let i = 1; i < pts.length; i++) line(i, '#011e30', 16);
    for (let i = 1; i < pts.length; i++) {
      const done = i < this.target;
      g.shadowColor = '#36ffca';
      g.shadowBlur = done ? 19 : 3;
      line(i, done ? '#69ffdb' : '#55b6ab', done ? 8 : 5, done ? [] : [4, 11]);
    }
    g.setLineDash([]);
    for (let i = pts.length - 1; i >= 0; i--) {
      if (i === this.target) continue;
      const [x, y] = pts[i];
      g.fillStyle = i < this.target ? '#85ffdc' : '#174d50';
      g.strokeStyle = '#87efd7';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, r * 0.76, 0, TAU);
      g.fill();
      g.stroke();
    }
    const [x, y] = pts[this.target],
      color = this.target ? '#8effdc' : '#ffdd52';
    g.shadowColor = color;
    g.shadowBlur = 18;
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, r * (1.68 + 0.21 * Math.sin(this.clock * 6)), 0, TAU);
    g.stroke();
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.restore();
    this.draw('gleam', x, y, r * 1.65);
  }
  pop(x, y) {
    const w = this.width,
      h = this.height;
    let p,
      nearest = Infinity;
    for (const v of this.items) {
      const d = Math.hypot((x - v.x) * w, (y - v.y) * h);
      const margin = this.assisted && v.value > 0 ? 1.78 : 1.26;
      if (d < nearest && d < this.radius * margin) {
        nearest = d;
        p = v;
      }
    }
    if (!p) {
      this.hooks.sound('tap');
      return;
    }
    this.items.splice(this.items.indexOf(p), 1);
    this.award(p.x, p.y, p.value, p.color);
  }
  ghosts(dt) {
    const w = this.width,
      h = this.height,
      r = this.radius;
    if (this.clock >= this.next) {
      let x,
        y,
        tries = 0;
      do {
        x = random((r * 1.5) / w, 1 - (r * 1.5) / w);
        y = random((r * 2) / h, 1 - (r * 1.8) / h);
      } while (++tries < 30 && this.items.some((p) => Math.hypot((p.x - x) * w, (p.y - y) * h) < r * 2.7));
      const roll = this.clock > 1 ? Math.random() : 0.5;
      const kind = roll < 0.2 ? 'red' : roll > 0.87 ? 'gold' : 'plain';
      this.items.push({
        x,
        y,
        base: y,
        age: 0,
        kind,
        life: (kind === 'gold' ? 1.9 : 3.1) - this.clock / 35 + (this.assisted ? 0.45 : 0),
        value: kind === 'red' ? -2 : kind === 'gold' ? 3 : 1,
        color: kind === 'red' ? '#ff3831' : kind === 'gold' ? '#ffda36' : '#d99cff',
      });
      this.next = this.clock + random(0.48, 0.75) - this.clock * 0.009;
    }
    for (const p of this.items) {
      p.age += dt;
      p.y = p.base + (Math.sin(p.age * 4) * r * 0.35) / h;
      const s = clamp(Math.min(p.age, p.life - p.age) * 6, 0, 1);
      const x = w * p.x,
        y = h * p.y;
      this.draw('ghost', x, y, r * 2.12 * s, p.color, monsterPaint[p.kind]);
      if (p.kind === 'red') this.label('!', x, y - r * 1.15, 30 * this.unit, '#ff796a');
      if (p.kind === 'gold') this.draw('star', x, y - r * 1.12, 24 * this.unit, '#ffdc62');
    }
    this.items = this.items.filter((p) => p.age < p.life);
  }
}
