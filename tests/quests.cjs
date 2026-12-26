// Drive each mini-game with inputs in both portrait and landscape.
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
let seed = 478;
const testRand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const { Quest, missions } = vm.runInNewContext(
  fs.readFileSync('games.js', 'utf8') +
    '\n' +
    fs.readFileSync('quests.js', 'utf8') +
    '\n Math.random=testRand;({Quest,missions})',
  { testRand },
);
assert.equal(missions.length, 22);
const ctx = new Proxy({}, { get: (target, k) => target[k] || (() => {}) });
for (const [width, height] of [
  [400, 640],
  [850, 400],
]) {
  for (const [index, m] of missions.entries()) {
    const f = {
      ctx,
      width,
      height,
      clock: 0,
      down: false,
      pointer: { x: 0.5, y: 0.5 },
      score: 0,
      hooks: { sound() {} },
      draw() {},
      label() {},
      award(x, y, n) {
        assert(Number.isFinite(x + y + n));
        this.score = Math.max(0, this.score + n);
      },
    };
    const q = new Quest(f, index);
    function frame(n = 1) {
      while (n--) {
        f.clock += 1 / 30;
        q.draw(1 / 30);
      }
    }
    const input = (event, x, y) => {
      if (event === 'press') f.down = true;
      if (event === 'release') f.down = false;
      f.pointer = { x: x / width, y: y / height };
      q.input(event, x / width, y / height);
    };
    function tap(x, y) {
      input('press', x, y);
      input('release', x, y);
      frame();
    }
    const aim = (x, y) => {
      input('move', x, y);
      frame();
    };
    const pick = (c) => tap(c.x, c.y);
    frame();
    const s = q.s,
      w = q.w,
      h = q.h,
      cards = q.grid(w < h ? 3 : 4, w < h ? 4 : 3);
    switch (q.names[index]) {
      case 'ember':
        frame(h > 500 ? 64 : 31);
        break;
      case 'fly':
        for (let i = 0; i < 180 && !f.score; i++) {
          const a = s.gates.find((g) => !g.passed);
          if (s.waiting || (s.y > (a ? a.y : h / 2) + h * 0.055 && s.v > 0)) tap(70, 80);
          else frame();
        }
        break;
      case 'twins':
        pick(cards[0]);
        pick(cards[s.deck.indexOf(s.deck[0], 1)]);
        frame(22);
        break;
      case 'chain': {
        const i = s.a.findIndex((a, k) => a === s.a[k + 6] || (k % 6 < 5 && a === s.a[k + 1]));
        pick(q.grid(6, 5)[i]);
        break;
      }
      case 'potion':
        for (const v of s.order) tap(w * (0.2 + v * 0.2), h * 0.67);
        break;
      case 'echo':
        frame(60);
        for (const v of s.list.slice()) pick(q.grid(2, 2, 1.22)[v]);
        break;
      case 'vault':
        frame(95);
        tap(w / 2 + (s.slots[s.prize] - 1) * Math.min(w * 0.28, 180), h * 0.55);
        break;
      case 'time':
        frame(30);
        tap(1, 1);
        break;
      case 'dodge':
        for (let i = 0; i < 380 && !f.score; i++) aim(w * 0.36 + 0.2 * w * Math.sin(i / 10), h / 2);
        break;
      case 'stack':
        frame(20);
        tap(0, 0);
        break;
      case 'lights': {
        for (let mask = 1; mask < 512; mask++) {
          const lamps = s.lamps.slice();
          const moves = [];
          for (let pos = 0; pos < 9; pos++)
            if (mask & (1 << pos)) {
              moves.push(pos);
              lamps.forEach((v, i) => {
                if (Math.abs((pos % 3) - (i % 3)) + Math.abs(Math.floor(pos / 3) - Math.floor(i / 3)) <= 1)
                  lamps[i] = !v;
              });
            }
          if (lamps.every(Boolean)) {
            for (const j of moves) pick(q.grid(3, 3)[j]);
            break;
          }
        }
        break;
      }
      case 'frost':
        aim(s.flags[0].x, 0);
        frame(70);
        break;
      case 'slice': {
        frame(10);
        const a = s.fruit[0];
        input('press', a.x - 50, a.y);
        aim(a.x + 50, a.y);
        break;
      }
      case 'dragon':
        aim(30, s.targets[0].y);
        frame(41);
        break;
      case 'putt':
        input('press', s.x, s.y);
        input('release', s.x - (s.a - s.x) * 0.42, s.y - (s.b - s.y) * 0.42);
        frame(35);
        break;
      case 'jar': {
        const green = s.bugs.find(
          (a) => !a.bad && s.bugs.every((b) => !b.bad || Math.hypot(a.x - b.x, a.y - b.y) > 20),
        );
        for (let i = 0; i <= 12; i++)
          input(
            i === 0 ? 'press' : i === 12 ? 'release' : 'move',
            green.x + 12 * Math.cos((i * Math.PI) / 6),
            green.y + 12 * Math.sin((i * Math.PI) / 6),
          );
        frame();
        break;
      }
      case 'steps':
        pick(cards[s.order.indexOf(1)]);
        break;
      case 'garden':
        input('press', w / 4, h * 0.7);
        frame(42);
        input('release', w / 4, h * 0.7);
        frame();
        break;
      case 'shield':
        aim(w / 2 + 100 * Math.cos(s.shots[0].a), h / 2 + 100 * Math.sin(s.shots[0].a));
        frame(52);
        break;
      case 'post':
        aim(s.mail.x, s.mail.y);
        aim((w * (s.mail.id + 1)) / 4, h * 0.84);
        break;
      case 'pegs':
        tap(w / 2, 80);
        frame(210);
        break;
      case 'math':
        tap((w * (s.choices.indexOf(s.answer) + 1)) / 4, h * 0.72);
        break;
    }
    assert(f.score > 0, m.name + ' no points on ' + width);
    for (let i = 0; i < 1050; i++) {
      const x = testRand() * w,
        y = testRand() * h;
      if (i % 20 === 0) input('press', x, y);
      else if (i % 20 === 10) input('release', x, y);
      aim(x, y);
    }
    console.log(width, m.name, 'ok');
  }
}
