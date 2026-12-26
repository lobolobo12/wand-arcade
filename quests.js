'use strict';
// Extra missions share the Playfield clock, input, particles and score handling.
const missions = [
  [
    'Ember Break',
    'Action',
    'Move the paddle to shatter all the bricks. Keep the fireball in play.',
    'Slide left and right.',
    'Point left and right.',
  ],
  [
    'Sky Rider',
    'Flight',
    'Fly your enchanted hat through each gap. Pass the towers for points.',
    'Tap to flap.',
    'Press the wand button to flap.',
  ],
  [
    'Twin Charms',
    'Puzzle',
    'Turn over two cards at a time. Find every matching pair to deal a fresh hand.',
    'Tap two cards.',
  ],
  [
    'Gem Chain',
    'Puzzle',
    'Clear connected groups of two or more matching gems. Big groups score more.',
    'Tap a group of matching gems.',
  ],
  [
    'Potion Panic',
    'Puzzle',
    'Brew the recipe shown at the top. Add the ingredients in order before the next potion appears.',
    'Tap the matching bottles from left to right.',
  ],
  [
    'Echo Stones',
    'Puzzle',
    'Watch the stones flash. Repeat the pattern from memory. Each success adds another flash.',
    'Watch first, then tap the same sequence.',
  ],
  [
    'Vault Hunt',
    'Puzzle',
    'Follow the star as the three treasure chests shuffle. Find it to collect the gold.',
    'Choose a chest after the shuffle.',
  ],
  [
    'Time Lock',
    'Timing',
    'Stop the clock hand inside the glowing arc. Each unlocked dial spins faster.',
    'Tap when the hand enters the green zone.',
  ],
  [
    'Meteor Veil',
    'Flight',
    'Steer your crystal through the meteor storm. Each escaped meteor scores a point. A hit costs three.',
    'Move to dodge the meteors.',
    'Point to steer clear of meteors.',
  ],
  [
    'Spire Stack',
    'Timing',
    'Stack the moving floors of the tower. Overhanging blocks break off, so line them up.',
    'Tap to drop a floor.',
  ],
  [
    'Light Switch',
    'Puzzle',
    'Light all nine lanterns. Tapping one flips it and its neighbors above, below, left and right.',
    'Tap a tile to switch it and its neighbors.',
  ],
  [
    'Frost Run',
    'Flight',
    'Steer the sliding ice crystal through the flags. Momentum carries it sideways.',
    'Slide left and right to steer.',
    'Aim left or right to steer.',
  ],
  [
    'Apple Slice',
    'Action',
    'Slice the flying apples with a swipe. Avoid the fiery rocks.',
    'Drag across the fruit.',
    'Hold the button and sweep through apples.',
  ],
  [
    'Dragon Dash',
    'Action',
    'Your dragon breathes fire automatically. Move across the sky and destroy the invaders.',
    'Slide up and down to steer.',
    'Aim up and down to steer.',
  ],
  [
    'Moon Putt',
    'Timing',
    'Sink the ball through the sparkling portal. Aim straight at the hole or bank off the walls.',
    'Pull back from the ball and release.',
    'Hold the button near the ball, pull back and release.',
  ],
  [
    'Glow Jar',
    'Action',
    'Draw a loop around fireflies and release to catch them. Keep red embers outside the loop.',
    'Drag a circle around the green lights.',
    'Hold the button, draw a loop and release.',
  ],
  [
    'Star Steps',
    'Timing',
    'Climb the floating staircase. Follow the glowing tiles in numerical order, starting at one.',
    'Tap the numbers in order.',
  ],
  [
    'Sun Garden',
    'Timing',
    'Grow magical flowers. Water each pot until it blooms, then harvest it before it wilts.',
    'Hold to water. Release at full bloom.',
    'Hold on a pot to water. Release when it blooms.',
  ],
  [
    'Aegis',
    'Action',
    'Protect the castle from all sides. Rotate your shield toward the incoming fireballs.',
    'Move around the castle to aim your shield.',
    'Point around the castle to rotate your shield.',
  ],
  [
    'Owl Post',
    'Flight',
    'Carry letters to matching mailboxes. Collect a letter, then fly to the box with the same symbol.',
    'Guide your owl between letters and boxes.',
    'Point to guide your owl.',
  ],
  [
    'Peg Plunge',
    'Timing',
    'Drop a ball through the pegs and land in the highest scoring bin. Aim for gold.',
    'Tap anywhere to drop a ball there.',
  ],
  [
    'Math Mage',
    'Puzzle',
    'Solve the enchanted equations. Correct answers score two points and mistakes cost one.',
    'Tap the correct answer.',
  ],
].map(([name, group, goal, input, wand], tile) => ({
  name,
  group,
  goal,
  input,
  wand: wand || 'Aim and press. ' + input.replace(/^Tap/, 'Select'),
  tile,
  style: ['gold', 'mint', 'purple'][tile % 3],
  secs: 35,
}));

const tones = ['#ffcc4a', '#5effce', '#d3a1ff', '#ff7374', '#70caff', '#ff93d6'];
const choose = (n) => Math.floor(Math.random() * n);
function scramble(list) {
  for (let j = list.length - 1; j > 0; j--) {
    const i = choose(j + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const distance = (x, y, a, b) => Math.hypot(x - a, y - b);
class Quest {
  constructor(field, index) {
    this.f = field;
    this.index = index;
    this.s = {};
    this.events = [];
    this.names = [
      'ember',
      'fly',
      'twins',
      'chain',
      'potion',
      'echo',
      'vault',
      'time',
      'dodge',
      'stack',
      'lights',
      'frost',
      'slice',
      'dragon',
      'putt',
      'jar',
      'steps',
      'garden',
      'shield',
      'post',
      'pegs',
      'math',
    ];
  }
  input(event, x, y) {
    if (event === 'move' && !this.f.down) return;
    this.events.push({ event, x, y });
  }
  award(x, y, n = 1, color = tones[0]) {
    this.f.award(x / this.w, y / this.h, n, n < 0 ? tones[3] : color);
  }
  box(x, y, w, h, edge, fill = '#141438', border = 3) {
    const g = this.g;
    g.fillStyle = '#090920be';
    g.fillRect(x - 2, y - 2, w + 4, h + 7);
    g.fillStyle = edge;
    g.fillRect(x, y, w, h);
    g.fillStyle = fill;
    g.fillRect(x + border, y + border, w - border * 2, h - border * 2);
  }
  ball(x, y, r, c, glow = 0) {
    const g = this.g;
    g.fillStyle = c;
    g.shadowColor = c;
    g.shadowBlur = glow;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.shadowBlur = 0;
  }
  line(x, y, a, b, c, w = 3) {
    const g = this.g;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(a, b);
    g.stroke();
  }
  text(label, x, y, size = 28, c = '#fff6d8') {
    this.f.label(String(label), x, y, size, c);
  }
  pic(id, x, y, w, c) {
    this.f.draw(id, x, y, w, c);
  }
  gem(x, y, v, r = 20) {
    const g = this.g;
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    const d = r * 1.35;
    this.box(-d / 2, -d / 2, d, d, tones[v], '#222151', 3);
    g.restore();
    this.text(['+', 'o', 'X', '=', '!', '~'][v], x, y, r * 1.35, tones[v]);
  }
  grid(cols, rows, scale = 1) {
    const d = Math.min((this.w * 0.89) / cols, (this.h * 0.76) / rows, 108) * scale;
    return Array.from({ length: cols * rows }, (_, i) => ({
      x: this.w / 2 + ((i % cols) - (cols - 1) / 2) * d,
      y: this.h * 0.55 + (Math.floor(i / cols) - (rows - 1) / 2) * d,
      d,
    }));
  }
  hit(x, y, w, h = w) {
    return this.events.some(
      (p) => p.event === 'press' && Math.abs(p.x - x) < w / 2 && Math.abs(p.y - y) < h / 2,
    );
  }
  draw(dt) {
    const f = this.f,
      g = (this.g = f.ctx),
      k = Math.min(f.width, f.height) / 400;
    const w = (this.w = f.width / k),
      h = (this.h = f.height / k);
    if (this.ratio && Math.abs(w / h - this.ratio) > 0.18) {
      this.s = {};
      this.events = [];
    }
    this.ratio = w / h;
    this.x = w * f.pointer.x;
    this.y = h * f.pointer.y;
    this.t = f.clock;
    this.events = this.events.map((p) => ({ event: p.event, x: p.x * w, y: p.y * h }));
    this.tap = this.events.find((p) => p.event === 'press');
    this.up = this.events.find((p) => p.event === 'release');
    g.save();
    g.scale(k, k);
    g.fillStyle = '#0a092d42';
    g.fillRect(0, 0, w, h);
    this[this.names[this.index]](this.s, dt, w, h);
    g.restore();
    this.events = [];
  }
  ember(s, dt, w, h) {
    const pad = 112,
      py = h - 36,
      px = clamp(this.x, pad / 2, w - pad / 2),
      cols = Math.max(5, Math.round(w / 85)),
      bw = (w - 32) / cols;
    if (!s.bricks || !s.bricks.length) {
      s.bricks = Array.from({ length: cols * 4 }, (_, i) => ({
        x: 16 + (i % cols) * bw,
        y: 34 + Math.floor(i / cols) * 25,
        c: Math.floor(i / cols),
      }));
    }
    if (!s.b) s.b = { x: px, y: py - 18, vx: 128, vy: -250 };
    const b = s.b;
    for (let i = 0; i < 4; i++) {
      b.x += (b.vx * dt) / 4;
      b.y += (b.vy * dt) / 4;
      if (b.x < 10 || b.x > w - 10) {
        b.x = clamp(b.x, 10, w - 10);
        b.vx *= -1;
      }
      if (b.y < 9) b.vy = Math.abs(b.vy);
      if (b.vy > 0 && b.y >= py - 10 && b.y < py + 6 && Math.abs(b.x - px) < pad * 0.58) {
        b.vx = (b.x - px) * 4.7;
        b.vy = -270;
        this.f.hooks.sound('tick');
      }
      const hit = s.bricks.find(
        (a) => b.x >= a.x - 6 && b.x <= a.x + bw + 6 && b.y >= a.y - 8 && b.y <= a.y + 29,
      );
      if (hit) {
        s.bricks.splice(s.bricks.indexOf(hit), 1);
        b.vy *= -1;
        this.award(b.x, b.y, 1, tones[hit.c]);
      }
      if (b.y > h + 8) {
        this.award(px, py, -1);
        s.b = null;
        break;
      }
    }
    s.bricks.forEach(({ x, y, c }) => this.box(x, y, bw - 4, 20, '#ffffffaa', tones[c], 2));
    this.box(px - pad / 2, py, pad, 14, tones[0], '#c553ea');
    this.ball(b.x, b.y, 11, '#ffb439', 19);
    this.ball(b.x - 2, b.y - 3, 6, '#fffada');
  }
  fly(s, dt, w, h) {
    if (!s.gates) Object.assign(s, { gates: [], y: h / 2, v: 0, waiting: true, next: 0 });
    if (this.tap) {
      s.v = -h * 0.63;
      s.waiting = false;
      this.f.hooks.sound('tick');
    }
    if (!s.waiting) {
      s.v += h * 1.47 * dt;
      s.y += s.v * dt;
      if (this.t > s.next) {
        s.gates.push({ x: w + 36, y: h * random(0.32, 0.68) });
        s.next = this.t + 1.6;
      }
      for (const a of s.gates) a.x -= w * 0.34 * dt;
      for (const a of s.gates) {
        const gap = h * 0.19;
        this.box(a.x - 24, -5, 48, a.y - gap + 5, tones[1], '#366078');
        this.box(a.x - 24, a.y + gap, 48, h - a.y - gap + 5, tones[1], '#366078');
        if (!a.passed && a.x < w * 0.22 && a.x > w * 0.22 - 70) {
          a.passed = true;
          this.award(w * 0.22, s.y, 2);
        }
        if (!a.hit && Math.abs(a.x - w * 0.22) < 39 && Math.abs(a.y - s.y) > gap - 10) {
          a.hit = true;
          a.passed = true;
          s.y = a.y;
          s.v = 0;
          this.award(w * 0.22, s.y, -1);
        }
      }
      s.gates = s.gates.filter((a) => a.x > -32);
      if (s.y > h - 15 || s.y < 15) {
        this.award(w * 0.22, h / 2, -1);
        s.gates = null;
        s.y = h / 2;
      }
    } else this.text('Tap to fly', w / 2, h / 2);
    this.pic('hat', w * 0.22, s.y, 52, tones[2]);
    this.pic('gleam', w * 0.22 - 29, s.y + 5 * Math.sin(this.t * 14), 18);
  }
  twins(s, dt, w, h) {
    if (!s.deck || s.won === 6)
      Object.assign(s, { deck: scramble([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]), open: [], won: 0 });
    if (s.open.length === 2 && this.t > s.until) {
      const [a, b] = s.open;
      if (s.deck[a] === s.deck[b]) {
        s.deck[a] = s.deck[b] = -1;
        s.won++;
        this.award(w / 2, h * 0.2, 2);
      }
      s.open = [];
    }
    this.text('Pairs   ' + s.won + ' / 6', w / 2, h * 0.085, 31);
    this.grid(w < h ? 3 : 4, w < h ? 4 : 3).forEach(({ x, y, d }, i) => {
      if (s.deck[i] === -1) return;
      if (this.hit(x, y, d, d) && s.open.length < 2 && !s.open.includes(i)) {
        s.open.push(i);
        s.until = this.t + 0.62;
        this.f.hooks.sound('tap');
      }
      const up = s.open.includes(i);
      this.box(
        x - d * 0.43,
        y - d * 0.43,
        d * 0.86,
        d * 0.86,
        up ? tones[s.deck[i]] : '#a791ff',
        up ? '#19123e' : '#54298b',
      );
      if (up) this.gem(x, y, s.deck[i], d * 0.32);
      else this.pic('star', x, y, d * 0.39);
    });
  }
  chain(s, dt, w, h) {
    const cells = this.grid(6, 5),
      neighbors = (i) =>
        [i - 6, i + 6, ...(i % 6 ? [i - 1] : []), ...(i % 6 < 5 ? [i + 1] : [])].filter(
          (n) => n >= 0 && n < 30,
        );
    if (!s.a || !s.a.some((v, i) => neighbors(i).some((n) => s.a[n] === v))) s.a = cells.map(() => choose(4));
    this.text('Link matching gems', w / 2, h * 0.085);
    const i = cells.findIndex((c) => this.hit(c.x, c.y, c.d));
    if (i >= 0) {
      const match = new Set([i]);
      for (const n of match) for (const j of neighbors(n)) if (s.a[n] === s.a[j]) match.add(j);
      if (match.size > 1) {
        this.award(cells[i].x, cells[i].y, match.size - 1, tones[s.a[i]]);
        for (const n of match) s.a[n] = null;
        for (let x = 0; x < 6; x++) {
          const col = s.a.filter((v, j) => j % 6 === x && v !== null);
          while (col.length < 5) col.unshift(choose(4));
          col.forEach((v, j) => (s.a[x + j * 6] = v));
        }
      } else this.f.hooks.sound('ouch');
    }
    cells.forEach(({ x, y, d }, i) => {
      this.box(x - d * 0.48, y - d * 0.48, d * 0.96, d * 0.96, '#413e72', '#151336', 2);
      this.gem(x, y, s.a[i], d * 0.4);
    });
  }
  potion(s, dt, w, h) {
    if (!s.order || s.n === s.order.length) {
      s.n = 0;
      s.order = Array.from({ length: 3 + Math.min(3, Math.floor(this.f.score / 8)) }, () => choose(4));
    }
    this.text('Brew in order', w / 2, h * 0.12, 34);
    const gap = Math.min(62, w * 0.135);
    s.order.forEach((v, i) => {
      const x = w / 2 + (i - (s.order.length - 1) / 2) * gap;
      this.gem(x, h * 0.31, v, 22);
      if (i < s.n) this.line(x - 18, h * 0.31, x + 18, h * 0.31, 'white', 5);
      if (i === s.n) this.pic('gleam', x, h * 0.31 + 40, 16, tones[v]);
    });
    for (let i = 0; i < 4; i++) {
      const x = w * (0.2 + i * 0.2),
        y = h * 0.67;
      this.box(x - 13, y - 48, 26, 38, '#fffbd9', '#76508a');
      this.ball(x, y, 34, tones[i], 18);
      this.gem(x, y, i, 22);
      if (this.hit(x, y, 80, 113)) {
        if (s.order[s.n] === i) {
          s.n++;
          this.f.hooks.sound('tick');
          if (s.n === s.order.length) this.award(x, y, 3);
        } else {
          this.award(x, y, -1);
          s.n = 0;
        }
      }
    }
  }
  echo(s, dt, w, h) {
    const restart = () => {
      s.n = 0;
      s.start = this.t + 0.42;
    };
    if (!s.list) {
      s.list = [choose(4), choose(4)];
      restart();
    }
    const step = (this.t - s.start) / 0.67,
      turn = step >= s.list.length;
    this.text(turn ? 'Your turn  ' + s.n + ' / ' + s.list.length : 'Watch the stones', w / 2, h * 0.12, 34);
    this.grid(2, 2, 1.22).forEach(({ x, y, d }, i) => {
      if (turn && this.hit(x, y, d)) {
        s.flash = i;
        s.until = this.t + 0.2;
        if (s.list[s.n++] !== i) {
          this.award(x, y, -1);
          restart();
        } else if (s.n === s.list.length) {
          this.award(x, y, s.list.length);
          s.list.push(choose(4));
          restart();
        } else this.f.hooks.sound('tick');
      }
      const on =
        (!turn && s.list[Math.floor(step)] === i && step % 1 < 0.76) || (s.flash === i && this.t < s.until);
      if (on && s.last !== Math.floor(step) && !turn) {
        this.f.hooks.sound('tick');
        s.last = Math.floor(step);
      }
      this.ball(x, y, d * 0.43, on ? '#ffffff' : '#25214c', on ? 30 : 0);
      this.gem(x, y, i, d * (on ? 0.4 : 0.29));
    });
  }
  vault(s, dt, w, h) {
    const gap = Math.min(w * 0.28, 180),
      y = h * 0.55;
    if (!s.slots)
      Object.assign(s, {
        slots: [0, 1, 2],
        prize: choose(3),
        until: this.t + 1,
        swaps: 3 + Math.min(4, Math.floor(this.f.score / 6)),
        phase: 0,
      });
    if (this.t >= s.until) {
      if (s.phase === 2) {
        s.slots = null;
        return;
      }
      if (s.swaps > 0) {
        if (s.pair) {
          const [a, b] = s.pair;
          [s.slots[a], s.slots[b]] = [s.slots[b], s.slots[a]];
        }
        s.phase = 1;
        s.pair = scramble([0, 1, 2]);
        s.swaps--;
        s.until = this.t + 0.55;
      } else if (s.phase === 1) {
        const [a, b] = s.pair;
        [s.slots[a], s.slots[b]] = [s.slots[b], s.slots[a]];
        s.pair = null;
        s.phase = 3;
      }
    }
    this.text(
      ['Watch the star', 'Follow the chest', 'There it is!', 'Pick a chest'][s.phase],
      w / 2,
      h * 0.14,
      34,
    );
    for (let i = 0; i < 3; i++) {
      let pos = s.slots[i],
        yy = y;
      if (s.phase === 1 && s.pair.slice(0, 2).includes(i)) {
        const end = s.slots[s.pair[0] === i ? s.pair[1] : s.pair[0]],
          p = clamp(1 - (s.until - this.t) / 0.55);
        yy += Math.sign(end - pos) * 65 * Math.sin(Math.PI * p);
        pos += (end - pos) * p;
      }
      const x = w / 2 + (pos - 1) * gap;
      this.box(x - 48, yy - 38, 96, 76, '#ffc853', '#8b4329', 5);
      this.line(x - 48, yy - 4, x + 48, yy - 4, '#ffcd56', 6);
      this.box(x - 12, yy - 13, 24, 28, '#ffc54d', '#371e27', 7);
      if (i === s.prize && (s.phase === 0 || s.phase === 2)) this.pic('star', x, yy - 71, 50, tones[0]);
      if (s.phase === 3 && this.hit(x, yy, 108, 100)) {
        s.phase = 2;
        s.until = this.t + 0.75;
        this.award(x, yy, i === s.prize ? 3 : -1);
      }
    }
  }
  time(s, dt, w, h) {
    if (s.angle === undefined) Object.assign(s, { angle: 0, goal: 2, dir: 1 });
    const x = w / 2,
      y = h / 2,
      r = 132,
      g = this.g;
    s.angle += s.dir * (1.9 + Math.min(3, this.f.score * 0.1)) * dt;
    const arc = this.f.assisted ? 0.55 : 0.39;
    this.ball(x, y, r + 12, tones[0]);
    this.ball(x, y, r + 6, '#13183b');
    for (let i = 0; i < 24; i++)
      this.ball(
        x + r * 0.86 * Math.cos((i * TAU) / 24),
        y + r * 0.86 * Math.sin((i * TAU) / 24),
        3,
        tones[0],
      );
    g.beginPath();
    g.strokeStyle = tones[1];
    g.lineWidth = 19;
    g.arc(x, y, r, s.goal - arc, s.goal + arc);
    g.stroke();
    this.line(x, y, x + r * Math.cos(s.angle), y + r * Math.sin(s.angle), 'white', 6);
    this.pic('star', x, y, 37);
    if (this.tap) {
      const win = Math.cos(s.angle - s.goal) > Math.cos(arc);
      this.award(x, y, win ? 2 : -1);
      if (win) {
        s.goal = s.angle + random(1.3, 4.7);
        s.dir *= -1;
      }
    }
  }
  dodge(s, dt, w, h) {
    if (!s.rocks) Object.assign(s, { rocks: [], next: 0, immune: 0 });
    const px = clamp(this.x, 20, w - 20),
      py = clamp(this.y, 20, h - 20);
    if (this.t >= s.next) {
      const a = random(0, TAU),
        v = 128 + this.t * 3;
      const x = w / 2 + Math.cos(a) * (w * 0.75),
        y = h / 2 + Math.sin(a) * (h * 0.75);
      const dir = Math.atan2(py - y, px - x) + random(-0.28, 0.28);
      s.rocks.push({ x, y, vx: Math.cos(dir) * v, vy: Math.sin(dir) * v, inside: false });
      s.next = this.t + random(0.32, 0.54) - this.t * 0.005;
    }
    s.rocks = s.rocks.filter((p) => {
      p.x += dt * p.vx;
      p.y += dt * p.vy;
      if (p.x > 0 && p.x < w && p.y > 0 && p.y < h) p.inside = true;
      if (p.inside && (p.x < -12 || p.x > w + 12 || p.y < -12 || p.y > h + 12)) {
        this.award(clamp(p.x, 30, w - 30), clamp(p.y, 30, h - 30), 1, tones[4]);
        return false;
      }
      if (p.x < -w || p.x > w * 2 || p.y < -h || p.y > h * 2) return false;
      if (s.immune < this.t && distance(px, py, p.x, p.y) < 27) {
        this.award(px, py, -3);
        s.immune = this.t + 1;
        return false;
      }
      this.line(p.x, p.y, p.x - p.vx * 0.12, p.y - p.vy * 0.12, '#ff9b50', 6);
      this.pic('rock', p.x, p.y, 38, '#ff4e28');
      return true;
    });
    this.gem(px, py, 4, 22);
    if (s.immune > this.t) this.ball(px, py, 30, '#9cebff66', 25);
  }
  stack(s, dt, w, h) {
    if (!s.tower) Object.assign(s, { tower: [{ x: w * 0.3, l: w * 0.4 }], dir: 1, x: 0 });
    const b = s.tower[s.tower.length - 1],
      len = b.l,
      base = h * 0.88;
    s.x += s.dir * (w * 0.39 + Math.min(s.tower.length, 10) * w * 0.028) * dt;
    if (s.x < 0 || s.x + len > w) {
      s.x = clamp(s.x, 0, w - len);
      s.dir *= -1;
    }
    const y = base - s.tower.length * 28;
    s.tower.forEach((v, i) => this.box(v.x, base - i * 28, v.l, 26, '#fff2bd', tones[i % 6]));
    this.box(s.x, y, len, 26, 'white', '#8870e8');
    this.line(s.x + len / 2, y - 2, s.x + len / 2, y - 25, tones[0], 3);
    if (this.tap) {
      const start = Math.max(b.x, s.x),
        overlap = Math.min(b.x + len, s.x + len) - start;
      if (overlap < 10) {
        this.award(w / 2, y, -1);
        s.tower = null;
        return;
      }
      const exact = overlap > len - 11;
      s.tower.push(exact ? { ...b } : { x: start, l: overlap });
      this.award(start + overlap / 2, y, exact ? 3 : 1);
      if (s.tower.length >= 12) {
        this.award(w / 2, h / 2, 10);
        s.tower = null;
      }
      s.x = s.dir > 0 ? 0 : w - overlap;
    }
  }
  lights(s, dt, w, h) {
    function flip(i) {
      for (const j of [i, i - 3, i + 3, ...(i % 3 ? [i - 1] : []), ...(i % 3 !== 2 ? [i + 1] : [])])
        if (j >= 0 && j < 9) s.lamps[j] = !s.lamps[j];
    }
    if (!s.lamps) {
      s.lamps = Array(9).fill(true);
      scramble([0, 1, 2, 3, 4, 5, 6, 7, 8])
        .slice(0, Math.min(5, 2 + Math.floor(this.f.score / 5)))
        .forEach(flip);
    }
    this.text('Light all nine', w / 2, h * 0.085, 31);
    const cells = this.grid(3, 3);
    const i = cells.findIndex((c) => this.hit(c.x, c.y, c.d));
    if (i !== -1) {
      flip(i);
      this.f.hooks.sound('tick');
    }
    cells.forEach(({ x, y, d }, j) => {
      const on = s.lamps[j];
      this.box(
        x - d * 0.46,
        y - d * 0.46,
        d * 0.92,
        d * 0.92,
        on ? tones[0] : '#595990',
        on ? '#85491f' : '#16143c',
      );
      if (on) this.pic('gleam', x, y, d * 0.48, tones[0]);
      else this.ball(x, y, 10, '#575981');
    });
    if (s.lamps.every(Boolean)) {
      this.award(w / 2, h / 2, 5);
      s.lamps = null;
    }
  }
  frost(s, dt, w, h) {
    if (!s.flags) Object.assign(s, { px: w / 2, v: 0, flags: [], next: 0 });
    s.v += ((this.x - s.px) * 24 - s.v * 6.4) * dt;
    s.px = clamp(s.px + s.v * dt, 15, w - 15);
    if (this.t >= s.next) {
      s.flags.push({ x: w * random(0.22, 0.78), y: -28 });
      s.next = this.t + 1.23 - this.t * 0.015;
    }
    const y = h * 0.78,
      d = Math.max(60, w * 0.135);
    this.gem(s.px, y, 4, 24);
    for (const a of s.flags) {
      a.y += h * (0.37 + this.t * 0.005) * dt;
      for (const x of [a.x - d, a.x + d]) {
        this.line(x, a.y, x, a.y - 46, '#fff', 5);
        this.box(x - 15, a.y - 48, 30, 20, '#fff', tones[3]);
      }
      if (!a.judged && a.y >= y) {
        a.judged = true;
        this.award(s.px, y, Math.abs(a.x - s.px) < d ? 2 : -1);
      }
    }
    s.flags = s.flags.filter((v) => v.y < h + 50);
  }
  slice(s, dt, w, h) {
    if (!s.fruit) Object.assign(s, { fruit: [], next: 0, path: [] });
    if (this.t >= s.next) {
      const x = w * random(0.15, 0.85);
      s.fruit.push({
        x,
        y: h + 24,
        vx: (w / 2 - x) * 0.44,
        vy: -h * random(1.05, 1.42),
        bad: this.t > 2 && choose(5) === 0,
      });
      s.next = this.t + random(0.45, 0.87) - this.t * 0.005;
    }
    for (const a of s.fruit) {
      a.vy += h * dt * 1.35;
      a.y += a.vy * dt;
      a.x += a.vx * dt;
      if (a.bad) this.pic('rock', a.x, a.y, 49, '#ff6829');
      else {
        this.ball(a.x - 9, a.y, 19, '#ff385b', 8);
        this.ball(a.x + 9, a.y, 19, '#eb274c');
        this.line(a.x - 3, a.y - 14, a.x + 9, a.y - 34, '#70eb7b', 6);
        this.ball(a.x - 13, a.y - 7, 4, '#fff1c9');
      }
    }
    for (const e of this.events) {
      if (e.event === 'press') s.path = [];
      const p = s.path.at(-1);
      if (p) {
        const dx = e.x - p.x,
          dy = e.y - p.y;
        for (const a of s.fruit) {
          const u = clamp(((a.x - p.x) * dx + (a.y - p.y) * dy) / (dx * dx + dy * dy || 1));
          if (
            !a.cut &&
            Math.hypot(dx, dy) > 1 &&
            distance(p.x + u * dx, p.y + u * dy, a.x, a.y) < (this.f.assisted ? 48 : 32)
          ) {
            a.cut = true;
            this.award(a.x, a.y, a.bad ? -2 : 1, tones[3]);
          }
        }
      }
      s.path.push({ ...e, t: this.t });
    }
    s.fruit = s.fruit.filter((a) => !a.cut && a.y < h + 32);
    s.path = s.path.filter((p) => p.t > this.t - 0.18);
    s.path.slice(1).forEach((a, i) => this.line(a.x, a.y, s.path[i].x, s.path[i].y, '#ffeb99', 6));
  }
  dragon(s, dt, w, h) {
    if (!s.targets) Object.assign(s, { targets: [], shots: [], fire: 0, next: 0 });
    const py = clamp(this.y, 30, h - 30);
    this.pic('dragon', 45, py, 74, tones[3]);
    this.pic('gleam', 74, py, 22, tones[0]);
    if (this.t >= s.fire) {
      s.shots.push({ x: 70, y: py });
      s.fire = this.t + 0.21;
    }
    if (this.t >= s.next) {
      s.targets.push({ x: w + 27, y: random(38, h - 38), v: w * random(0.17, 0.3) });
      s.next = this.t + 0.68 - this.t * 0.008;
    }
    for (const a of s.targets) {
      a.x -= dt * a.v;
      this.pic('ghost', a.x, a.y, 54, tones[2]);
      if (a.x < 16) {
        a.dead = true;
        this.award(45, a.y, -1);
      }
    }
    for (const b of s.shots) {
      b.x += w * dt * 0.94;
      this.ball(b.x, b.y, 8, tones[0], 12);
      const hit = s.targets.find((a) => !a.dead && distance(a.x, a.y, b.x, b.y) < 36);
      if (hit) {
        hit.dead = b.dead = true;
        this.award(hit.x, hit.y, 1, tones[2]);
      }
    }
    s.targets = s.targets.filter((a) => !a.dead);
    s.shots = s.shots.filter((a) => !a.dead && a.x < w);
  }
  putt(s, dt, w, h) {
    if (s.x === undefined)
      Object.assign(s, {
        x: w * 0.24,
        y: h * 0.62,
        vx: 0,
        vy: 0,
        a: w * random(0.58, 0.85),
        b: h * random(0.18, 0.73),
      });
    this.box(10, 10, w - 20, h - 20, tones[1], '#115550', 6);
    for (let i = 0; i < 8; i++) {
      this.line((w * i) / 8 + 20, 26, (w * i) / 8 + 20, h - 26, '#bee8ff14', w / 20);
    }
    this.ball(s.a, s.b, 25, tones[0], 23);
    this.ball(s.a, s.b, 20, '#130e33');
    this.pic('gleam', s.a, s.b, 12);
    if (this.tap && distance(this.tap.x, this.tap.y, s.x, s.y) < 85) {
      s.aim = true;
      s.vx = s.vy = 0;
    }
    if (s.aim && this.f.down) this.line(s.x, s.y, this.x, this.y, '#eee8a4', 5);
    if (s.aim && this.up) {
      s.vx = (s.x - this.up.x) * 6;
      s.vy = (s.y - this.up.y) * 6;
      s.aim = false;
    }
    if (!this.f.down && !this.up) s.aim = false;
    for (let i = 0; i < 6; i++) {
      s.vx *= Math.exp(-dt * 0.27);
      s.vy *= Math.exp(-dt * 0.27);
      s.x += (s.vx * dt) / 6;
      s.y += (s.vy * dt) / 6;
      if (s.x < 27 || s.x > w - 27) {
        s.vx *= -0.92;
        s.x = clamp(s.x, 27, w - 27);
      }
      if (s.y < 27 || s.y > h - 27) {
        s.vy *= -0.92;
        s.y = clamp(s.y, 27, h - 27);
      }
      if (distance(s.x, s.y, s.a, s.b) < 26) {
        this.award(s.a, s.b, 4);
        s.x = undefined;
        return;
      }
    }
    this.ball(s.x, s.y, 13, '#fffdeb', 12);
  }
  jar(s, dt, w, h) {
    if (!s.bugs) Object.assign(s, { bugs: [], trail: [] });
    while (s.bugs.length < 12)
      s.bugs.push({
        x: random(42, w - 42),
        y: random(42, h - 42),
        angle: random(0, TAU),
        bad: s.bugs.filter((v) => v.bad).length < 3,
      });
    s.bugs.forEach((a) => {
      a.x = clamp(a.x + dt * 34 * Math.cos(a.angle + this.t), 24, w - 24);
      a.y = clamp(a.y + dt * 26 * Math.sin(a.angle - this.t), 24, h - 24);
      const c = tones[a.bad ? 3 : 1];
      this.ball(a.x, a.y, 10, c, 27);
      this.pic('gleam', a.x, a.y, 12);
    });
    for (const e of this.events) {
      if (e.event === 'press') s.trail = [];
      if (!s.trail.length || distance(e.x, e.y, s.trail.at(-1).x, s.trail.at(-1).y) > 2) s.trail.push(e);
    }
    for (let i = 1; i < s.trail.length; i++) {
      const a = s.trail[i - 1],
        b = s.trail[i];
      this.line(a.x, a.y, b.x, b.y, tones[1], 4);
    }
    if (this.up && s.trail.length > 2) {
      const inside = (p) => {
        let result = false;
        for (let i = 0, j = s.trail.length - 1; i < s.trail.length; j = i++) {
          const a = s.trail[i],
            b = s.trail[j];
          if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
            result = !result;
        }
        return result;
      };
      const caught = s.bugs.filter(inside);
      if (caught.length) this.award(this.x, this.y, caught.some((a) => a.bad) ? -2 : caught.length, tones[1]);
      s.bugs = s.bugs.filter((a) => !caught.includes(a));
    }
    if (!this.f.down) s.trail = [];
  }
  steps(s, dt, w, h) {
    if (!s.order || s.n > 12)
      Object.assign(s, { order: scramble(Array.from({ length: 12 }, (_, i) => i + 1)), n: 1 });
    this.text('Next step   ' + s.n, w / 2, h * 0.085, 32, tones[0]);
    this.grid(w < h ? 3 : 4, w < h ? 4 : 3).forEach(({ x, y, d }, i) => {
      const v = s.order[i];
      if (v < s.n) return;
      this.box(x - d * 0.42, y - d * 0.42, d * 0.84, d * 0.84, tones[0], '#533b88');
      this.text(v, x, y, d * 0.52);
      if (this.hit(x, y, d)) {
        if (s.n === v) {
          s.n++;
          this.award(x, y, v === 12 ? 4 : 1);
        } else this.award(x, y, -1);
      }
    });
  }
  garden(s, dt, w, h) {
    if (!s.pots) s.pots = [0, 0, 0];
    const y = h * 0.77;
    this.text('Release at full bloom', w / 2, h * 0.1, 31);
    for (let i = 0; i < 3; i++) {
      const x = (w * (i + 1)) / 4;
      if (this.tap && Math.abs(this.tap.x - x) < w / 8) s.active = i;
      if (s.active === i) {
        s.pots[i] += dt * (0.8 + i * 0.18);
        if (this.up || s.pots[i] > 1.65 || !this.f.down) {
          this.award(x, y - 86, s.pots[i] >= 1 && s.pots[i] <= 1.65 ? 2 : -1);
          s.pots[i] = 0;
          s.active = null;
        }
      }
      const top = y - 26 - Math.min(s.pots[i], 1) * h * 0.34;
      this.line(x, y, x, top, '#36c577', 9);
      if (s.pots[i] >= 1) {
        for (let j = 0; j < 8; j++)
          this.ball(x + 24 * Math.cos((j * TAU) / 8), top + 24 * Math.sin((j * TAU) / 8), 13, tones[0], 8);
        this.ball(x, top, 21, '#b95727');
        this.text('Go!', x, top, 24);
      } else this.ball(x, top, 12, '#70df60');
      this.box(x - 39, y, 78, 59, '#ffbd68', '#bd563c');
      this.pic('star', x, y + 28, 28);
      this.line(x - 32, y + 71, x + 32, y + 71, '#563982', 7);
      this.line(x - 32, y + 71, x - 32 + 64 * clamp(s.pots[i]), y + 71, tones[1], 7);
    }
  }
  shield(s, dt, w, h) {
    if (!s.shots) Object.assign(s, { shots: [], next: 0 });
    const x = w / 2,
      y = h / 2,
      g = this.g,
      angle = Math.atan2(this.y - y, this.x - x);
    this.pic('castle', x, y, 88, tones[2]);
    g.strokeStyle = tones[1];
    g.lineWidth = 12;
    g.beginPath();
    g.arc(x, y, 91, angle - 0.66, angle + 0.66);
    g.stroke();
    if (this.t >= s.next) {
      s.shots.push({ a: random(0, TAU), r: 210 });
      s.next = this.t + 1.38 - this.t * 0.022;
    }
    for (const p of s.shots) {
      p.r -= dt * (68 + this.t * 2.7);
      const a = x + Math.cos(p.a) * p.r,
        b = y + Math.sin(p.a) * p.r;
      this.pic('rock', a, b, 40, tones[3]);
      if (p.r <= 107 && p.r > 67 && Math.cos(p.a - angle) > 0.76) {
        p.hit = true;
        this.award(a, b, 1, tones[1]);
      } else if (p.r <= 42) {
        p.hit = true;
        this.award(x, y, -1);
      }
    }
    s.shots = s.shots.filter((a) => !a.hit);
  }
  post(s, dt, w, h) {
    if (!s.mail) s.mail = { x: random(65, w - 65), y: random(h * 0.19, h * 0.5), id: choose(3) };
    const { x, y, id } = s.mail;
    this.text(s.carry ? 'Find the matching box' : 'Pick up the letter', w / 2, h * 0.08, 30);
    if (!s.carry) {
      this.box(x - 38, y - 24, 76, 48, tones[id], '#fff4cf');
      this.gem(x, y, id, 18);
      if (distance(this.x, this.y, x, y) < 50) {
        s.carry = true;
        this.f.hooks.sound('tick');
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = (w * (i + 1)) / 4,
        b = h * 0.84;
      this.box(a - 40, b - 40, 80, 80, tones[i]);
      this.gem(a, b, i, 25);
      if (s.carry && distance(this.x, this.y, a, b) < 55) {
        this.award(a, b, id === i ? 2 : -1);
        s.carry = false;
        s.mail = null;
      }
    }
    this.pic('owl', this.x, this.y, 48, tones[0]);
    if (s.carry) this.gem(this.x, this.y + 22, id, 14);
  }
  pegs(s, dt, w, h) {
    if (!s.balls) Object.assign(s, { balls: [], next: 0 });
    const gap = Math.min(67, w / 8),
      mid = w / 2,
      n = Math.floor(w / gap);
    if (this.tap && this.t > s.next) {
      s.balls.push({ x: clamp(this.tap.x, 15, w - 15), y: 14, vx: random(-24, 24), vy: 0 });
      s.next = this.t + 0.42;
    }
    const pegs = [];
    for (let j = 0; j < 6; j++)
      for (let i = -1; i <= n; i++) {
        const x = mid + (i - n / 2 + (j % 2) * 0.5) * gap,
          y = h * (0.17 + 0.115 * j);
        this.ball(x, y, 7, tones[4], 9);
        pegs.push({ x, y });
      }
    for (let i = 0; i < 5; i++) {
      this.box((i * w) / 5, h - 53, w / 5, 53, tones[i], i === 2 ? '#864a12' : '#1c1635');
      this.text([1, 2, 5, 2, 1][i], ((i + 0.5) * w) / 5, h - 27, 32);
    }
    s.balls = s.balls.filter((p) => {
      for (let j = 0; j < 4; j++) {
        p.vy += (440 * dt) / 4;
        p.x += (p.vx * dt) / 4;
        p.y += (p.vy * dt) / 4;
        if (p.x < 12 || p.x > w - 12) {
          p.x = clamp(p.x, 12, w - 12);
          p.vx *= -0.83;
        }
        for (const a of pegs) {
          const d = distance(p.x, p.y, a.x, a.y);
          if (d < 18 && d > 0) {
            const u = (p.x - a.x) / d,
              v = (p.y - a.y) / d,
              normal = p.vx * u + p.vy * v;
            p.x = a.x + 18 * u;
            p.y = a.y + 18 * v;
            if (normal < 0) {
              p.vx -= 1.57 * normal * u;
              p.vy -= 1.57 * normal * v;
              p.vx += random(-8, 8);
            }
          }
        }
      }
      this.ball(p.x, p.y, 11, tones[3], 12);
      if (p.y > h - 53) {
        this.award(p.x, p.y, [1, 2, 5, 2, 1][Math.floor((p.x / w) * 5)]);
        return false;
      }
      return true;
    });
  }
  math(s, dt, w, h) {
    if (!s.choices) {
      const a = choose(12) + 2,
        b = choose(10) + 1,
        op = choose(3);
      s.question = [a + ' + ' + b, Math.max(a, b) + ' - ' + Math.min(a, b), a + ' x ' + b][op];
      s.answer = [a + b, Math.abs(a - b), a * b][op];
      s.choices = scramble([
        s.answer,
        s.answer + 1 + choose(3),
        s.answer > 5 ? s.answer - 1 - choose(4) : s.answer + 5,
      ]);
    }
    this.pic('book', w / 2, h * 0.22, 115);
    this.text(s.question + ' = ?', w / 2, h * 0.45, 65, tones[0]);
    s.choices.forEach((n, i) => {
      const x = (w * (i + 1)) / 4,
        y = h * 0.72;
      this.box(x - 44, y - 40, 88, 80, tones[i]);
      this.text(n, x, y, 44);
      if (this.hit(x, y, 88, 84)) {
        this.award(x, y, n === s.answer ? 2 : -1);
        s.choices = null;
      }
    });
  }
}
