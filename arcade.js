'use strict';
const $ = (id) => document.getElementById(id);
const { icon } = Pixels;
const games = [
  {
    name: 'Starfall',
    style: 'gold',
    desc: 'Catch the falling stars.',
    secs: 40,
    goal: 'Catch stars in your wizard hat. Red meteors cost 2 points. Get 5 stars in a row for double points!',
    input: 'Move your mouse, slide a finger or use the arrow keys.',
    wand: 'Point left and right to move the hat.',
  },
  {
    name: 'Rune Rush',
    style: 'mint',
    desc: 'Trace the glowing runes.',
    secs: 45,
    goal: 'Light up each rune by following the lines from the gold dot. Connect every point in order.',
    input: 'Drag from the gold dot to each glowing ring in one stroke.',
    wand: 'Hold the wand button and trace from the gold dot.',
  },
  {
    name: 'Ghost Pop',
    style: 'purple',
    desc: 'Pop the playful ghosts.',
    secs: 30,
    goal: 'Pop the purple ghosts before they vanish. Gold ghosts give 3 points. Red ghosts take 2 away!',
    input: 'Click or tap the ghosts to pop them.',
    wand: 'Aim at a ghost and press the wand button.',
  },
];
for (const el of document.querySelectorAll('[data-pixel]')) el.innerHTML = icon(el.dataset.pixel);
$('logo').append(Pixels.logo());
for (const [x, y, size] of [
  [-7, 35, 28],
  [-2, 5, 12],
  [-4, 70, 12],
  [103, 22, 32],
  [101, 65, 13],
  [108, 58, 8],
  [21, -4, 17],
  [83, 55, 18],
]) {
  const sparkle = document.createElement('i');
  sparkle.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size * 1.22}px;animation-delay:-${(x * x) % 5}s`;
  $('logo').append(sparkle);
}
for (let i = 0; i < 60; i++) {
  const sky = i < 28,
    item = document.createElement(sky ? 'i' : 'b');
  const size = sky ? 3 + Math.random() * 6 : 2 + Math.random() * 2;
  item.style.cssText = `top:${sky ? Math.random() * 60 : 77 + Math.random() * 23}%;left:${Math.random() * 100}%;width:${size}px;height:${size}px;--glow:${i % 2 ? '#ffcd49' : '#ffbaff'};animation-delay:-${i / 7}s;animation-duration:${2 + Math.random() * 3}s`;
  $('sky').append(item);
}
games.forEach(({ name, style, desc }, index) => {
  const card = document.createElement('button');
  card.className = 'card ' + style;
  card.setAttribute('aria-label', 'Play ' + name);
  card.innerHTML = `<span class="card-inner"><span class="art"></span><span class="divider"></span>
    <span class="name">${name}</span><span class="desc">${desc}</span>
    <span class="cta">${icon('play')}Play</span></span>`;
  card.onclick = () => openGame(index);
  $('games').append(card);
});

games.forEach((g, i) => (g.group = ['Flight', 'Puzzle', 'Action'][i]));
games.push(...missions);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('wand.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
function save(key, value) {
  try {
    localStorage.setItem('wand.' + key, JSON.stringify(value));
  } catch {}
}
let sounds = read('sounds', true),
  audio;
function sound(type) {
  if (!sounds || !window.AudioContext) return;
  audio ||= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const [a, b, d, wave] = {
    tap: [460, 730, 0.065, 'sine'],
    win: [750, 1450, 0.19, 'sine'],
    tick: [600, 920, 0.09, 'triangle'],
    ouch: [175, 61, 0.19, 'triangle'],
    finish: [295, 1190, 0.38, 'sine'],
    cast: [410, 1100, 0.22, 'triangle'],
  }[type];
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.type = wave;
  osc.frequency.setValueAtTime(a, t);
  osc.frequency.exponentialRampToValueAtTime(b, t + d);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.095, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + d);
}
function showSound() {
  $('sound').innerHTML = icon(sounds ? 'sound' : 'mute');
  $('sound').title = sounds ? 'Mute sounds' : 'Enable sounds';
  $('sound').setAttribute('aria-label', $('sound').title);
}
showSound();
$('sound').onclick = () => {
  sounds = !sounds;
  save('sounds', sounds);
  showSound();
};
document.addEventListener('click', (e) => {
  if (e.target.closest('button')) sound('tap');
});
let noticeTimer;
function notify(msg) {
  $('notice').textContent = msg;
  $('notice').classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('notice').classList.remove('visible'), 2800);
}
const best = read('scores', []);
while (best.length < games.length) best.push(0);
let filter = 'All',
  returnTo = 'lobby',
  scrollBack = 0;
function art(g, thumb = false) {
  if (g.tile === undefined) return '<span class="' + (thumb ? 'thumb' : 'art intro') + '"></span>';
  return `<span class="tile ${thumb ? 'mini' : ''}" style="--column:${((g.tile % 4) * 100) / 3}%;--row:${Math.floor(g.tile / 4) * 20}%"></span>`;
}
function catalog() {
  $('categories').innerHTML = '';
  for (const category of ['All', 'Action', 'Puzzle', 'Flight', 'Timing']) {
    const b = document.createElement('button');
    b.textContent = category;
    b.setAttribute('aria-pressed', category === filter);
    b.onclick = () => {
      filter = category;
      catalog();
    };
    $('categories').append(b);
  }
  $('shelf').innerHTML = '';
  games.forEach((g, i) => {
    if (filter !== 'All' && g.group !== filter) return;
    const b = document.createElement('button');
    b.className = 'cover ' + g.style;
    b.setAttribute('aria-label', 'Play ' + g.name);
    b.innerHTML =
      art(g) +
      `<span class="coverName">${g.name}</span><span class="coverBest">${best[i] ? 'Best ' + best[i] : g.group} ${icon('play')}</span>`;
    b.onclick = () => openGame(i);
    $('shelf').append(b);
  });
}
$('library').onclick = () => {
  screen('collection');
  catalog();
};
let musicEnabled = read('music', true);
const soundtrack = new Audio();
soundtrack.volume = 0.52;
function showMusic() {
  $('music').classList.toggle('silent', !musicEnabled);
  $('music').title = musicEnabled ? 'Mute music' : 'Enable music';
  $('music').setAttribute('aria-label', $('music').title);
  $('music').setAttribute('aria-pressed', String(musicEnabled));
}
function startMusic() {
  if (musicEnabled && view === 'stage')
    soundtrack.play().catch((error) => {
      if (error.name !== 'AbortError' && view === 'stage')
        notify('Music unavailable. Tap the music note to retry.');
    });
}
function cue(i) {
  soundtrack.pause();
  soundtrack.src = window.offlineTracks?.[i] || 'assets/music/' + i + '.mp3';
  soundtrack.loop = [11, 21].includes(i);
  startMusic();
}
$('music').onclick = () => {
  musicEnabled = !musicEnabled;
  save('music', musicEnabled);
  showMusic();
  if (musicEnabled) startMusic();
  else soundtrack.pause();
};
showMusic();
let view = 'lobby',
  field = null,
  game = -1,
  closeAction = null,
  dialogName = '';
const modal = $('modal');
function hide() {
  modal.close();
  dialogName = '';
  closeAction = null;
}
function dismiss() {
  const action = closeAction;
  hide();
  action?.();
}
function popup(id, title, html, actions = {}, onClose = null, style = 'gold') {
  closeAction = onClose;
  dialogName = id;
  $('window').className = 'panel ' + style;
  $('window').innerHTML =
    `<button class="dismiss" aria-label="Close">${icon('close')}</button><h2 id="dialogTitle">${title}</h2>${html}`;
  $('window').querySelector('.dismiss').onclick = dismiss;
  Object.entries(actions).forEach(([key, fn]) => ($(key).onclick = fn));
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  ($('window').querySelector('.cta:not(:disabled)') || $('window').querySelector('.dismiss')).focus({
    preventScroll: true,
  });
}
modal.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
modal.onclick = (e) => {
  if (e.target === modal) dismiss();
};
function screen(id) {
  hide();
  if (view === 'studio') clearSky();
  field?.pause();
  field = null;
  view = id;
  soundtrack.pause();
  $('music').hidden = id !== 'stage';
  for (const name of ['lobby', 'stage', 'studio', 'collection']) $(name).hidden = name !== id;
  $('scores').hidden = id !== 'lobby';
  $('home').hidden = id === 'lobby';
  document.body.dataset.view = id;
  window.scrollTo(0, 0);
}
function home() {
  const destination = view === 'stage' ? returnTo : 'lobby';
  screen(destination);
  if (destination === 'collection') {
    catalog();
    window.scrollTo(0, scrollBack);
  }
}
$('home').onclick = () => (field && game >= 0 && field.running ? pause() : home());
$('scores').onclick = () => {
  const rows = games
    .map(
      (g, i) =>
        `<button id="open${i}" class="row ${g.style}">${art(g, true)}<span>${g.name}</span><strong>${best[i]}</strong>${icon('next')}</button>`,
    )
    .join('');
  popup('scores', icon('trophy') + ' High Scores', rows + '<p class="fine">Best scores on this device</p>');
  games.forEach((g, i) => ($('open' + i).onclick = () => openGame(i)));
};
function openGame(i) {
  returnTo = view === 'collection' ? 'collection' : 'lobby';
  scrollBack = window.scrollY;
  game = i;
  const g = games[i];
  popup(
    'intro',
    g.name,
    `${art(g)}<p>${g.goal}</p>
    <p class="instruct">${wand.ready ? g.wand : g.input}</p><div class="meta">${g.secs} seconds <span>Best &nbsp;${best[i]}</span></div>
    <button class="cta" id="start">${icon('play')} Start game</button>`,
    { start: () => play(i) },
    () => {
      game = -1;
    },
    g.style,
  );
}
function updateHints() {
  if (game >= 0) $('controls').textContent = wand.ready ? games[game].wand : games[game].input;
  document.body.classList.toggle('linked', wand.ready);
  document.querySelectorAll('.recenter').forEach((el) => (el.hidden = !wand.ready));
}
const hooks = {
  sound,
  feedback: (c, win) => wand.feedback(c, win),
  cast,
  assist: () => wand.ready && wand.assist,
  update: (value, t) => {
    if (game === -1) return;
    const secs = Math.max(0, Math.ceil(games[game].secs - t));
    if ($('points').textContent !== 'Score ' + value) $('points').textContent = 'Score ' + value;
    const stamp = '0:' + String(secs).padStart(2, '0');
    if ($('time').textContent !== stamp) $('time').textContent = stamp;
    $('time').classList.toggle('low', secs <= 5);
    if (!secs) {
      finish(value);
      return false;
    }
  },
};
function play(i) {
  screen('stage');
  game = i;
  const g = games[game];
  $('stage').className = g.style;
  $('gameName').textContent = g.name;
  updateHints();
  field = new Playfield($('board'), game < 3 ? game : game + 1, hooks);
  cue(game);
  if (wand.ready) field.input('move', wand.x, wand.y, 'wand');
  $('board').focus({ preventScroll: true });
}
function resume() {
  hide();
  field?.resume();
  startMusic();
}
function pause() {
  if (!field || !field.running || game < 0) return;
  field.pause();
  soundtrack.pause();
  popup(
    'pause',
    'Paused',
    `<p>${games[game].goal}</p>
    <button class="cta" id="resume">${icon('play')} Resume</button>
    <div class="actions"><button id="again" class="subtle">Restart</button><button class="subtle" id="leave">Back to arcade</button></div>`,
    { resume, again: () => play(game), leave: home },
    resume,
    games[game].style,
  );
}
$('pause').onclick = pause;
function finish(value) {
  soundtrack.pause();
  const record = value > best[game];
  if (record) {
    best[game] = value;
    save('scores', best);
  }
  sound('finish');
  popup(
    'finish',
    record ? 'New high score!' : "Time's up!",
    `<div class="result">${icon('trophy')}${value}</div>
    <p>${games[game].name} &nbsp; · &nbsp; Best ${best[game]}</p>
    <button class="cta" id="again">${icon('play')} Play again</button>
    <button class="subtle" id="leave">Back to arcade</button>`,
    { again: () => play(game), leave: home },
    home,
    games[game].style,
  );
}
function appBack() {
  if (modal.open) dismiss();
  else if (view === 'stage') pause();
  else if (view === 'studio' || view === 'collection') home();
  else return false;
  return true;
}
window.arcadeBack = appBack;
document.onvisibilitychange = () => {
  if (document.hidden && !modal.open) pause();
};
document.addEventListener('keydown', (e) => {
  if (modal.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    appBack();
    return;
  }
  if (e.key.toLowerCase() === 'c' && wand.ready) center();
  if (!field?.running || e.target.matches('select')) return;
  if (game === 0 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    field[e.key === 'ArrowLeft' ? 'left' : 'right'] = true;
  }
});
document.addEventListener('keyup', (e) => {
  if (field && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    field[e.key === 'ArrowLeft' ? 'left' : 'right'] = false;
});
for (const surface of [$('board'), $('canvas')]) {
  function pointer(e, what) {
    if (!field || modal.open || surface !== field.canvas || !e.isPrimary) return;
    if (wand.ready && what === 'move' && !surface.hasPointerCapture(e.pointerId)) return;
    if (what === 'press') field.touching = true;
    if (what === 'cancel' || what === 'release') field.touching = false;
    const rect = surface.getBoundingClientRect();
    field.input(what, (e.clientX - rect.x) / rect.width, (e.clientY - rect.y) / rect.height);
  }
  surface.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    surface.setPointerCapture(e.pointerId);
    surface.focus({ preventScroll: true });
    pointer(e, 'press');
  };
  surface.onpointermove = (e) => pointer(e, 'move');
  surface.onpointerup = (e) => pointer(e, 'release');
  surface.onpointercancel = (e) => pointer(e, 'cancel');
  surface.oncontextmenu = (e) => e.preventDefault();
}
const wand = new Wand({
  status(msg) {
    $('connectText').textContent = wand.ready ? 'Wand linked' : 'Connect Wand';
    $('connect').classList.toggle('paired', wand.ready);
    updateHints();
    if (dialogName === 'wand') pairing(msg);
    else if (msg) {
      pause();
      notify(msg);
    }
  },
  input(event, x, y) {
    if (dialogName === 'wand' && $('probe')) {
      $('probe').style.left = x * 100 + '%';
      $('probe').style.top = y * 100 + '%';
      $('probe').classList.toggle('held', wand.pressed);
    } else if (!modal.open && !field?.touching) {
      field?.input(event, x, y, 'wand');
    }
  },
});
wand.sensitivity = clamp(Number(read('sensitivity', 70)), 30, 150);
wand.assist = read('assist', true);
window.wandEvent = (message, data) => {
  if (!wand.native) return;
  if (message === 'connected') wand.connected();
  if (message === 'motion') wand.motion(data);
  if (message === 'button') wand.button(data);
  if (message === 'lost') wand.lost('Wand disconnected. Check Bluetooth and try again.');
  if (message === 'denied') wand.lost('Allow nearby devices and turn Bluetooth on to pair your wand.');
  if (message === 'cancel') wand.lost('Pairing canceled.');
};
function center() {
  wand.center();
  if (!modal.open) notify('Wand centered');
  else if ($('centerNow')) {
    $('centerNow').textContent = 'Centered!';
    setTimeout(() => {
      if ($('centerNow')) $('centerNow').textContent = 'Center now';
    }, 1100);
  }
}
document.querySelectorAll('.recenter').forEach((el) => (el.onclick = center));
$('connect').onclick = () => {
  field?.pause();
  soundtrack.pause();
  pairing();
};
function pairing(msg = '') {
  const close = () => {
    if (wand.busy || wand.step >= 0) wand.disconnect();
    field?.resume();
    startMusic();
  };
  let body = '',
    actions = {};
  if (!wand.supported) {
    body =
      '<p>This browser can’t pair with a wand. Use the Android app or open the game in Chrome with Bluetooth enabled.</p><p class="instruct">Mouse and touch play are always available.</p><button class="cta" id="noWand">Keep playing</button>';
    actions.noWand = dismiss;
  } else if (wand.busy) {
    body =
      '<p>Choose your Kano wand in the device list. Keep the wand nearby until it connects.</p><button class="subtle" id="noWand">Cancel</button>';
    actions.noWand = dismiss;
  } else if (!wand.ready) {
    body = `<p>Turn on Bluetooth, wake your Kano coding wand and keep it nearby.</p>
    <p class="instruct">Select the device starting with <b>Kano-Wand</b> when prompted.</p>
    <button class="cta" id="pair">Find my wand</button><button class="subtle" id="noWand">Play without a wand</button>`;
    actions = {
      pair: () => {
        wand.connect();
        pairing();
      },
      noWand: dismiss,
    };
  } else if (wand.step >= 0) {
    const steps = ['Point at the center', 'Aim to the right', 'Aim above the center'];
    const target = ['50%,50%', '89%,50%', '50%,15%'][wand.step].split(',');
    body = `<p>Step ${wand.step + 1} of 3 &nbsp; · &nbsp; ${steps[wand.step]}</p>
      <div class="tracking"><span id="probe" style="left:${target[0]};top:${target[1]}"></span></div>
      <p>Point at the dot and press the wand button, or tap below.</p>
      <button class="cta" id="capture">Set position</button>`;
    actions.capture = () => wand.capture();
  } else {
    body = `<p>Point straight ahead and tap Center now. Test your reach on the stars.</p>
      <div class="tracking rangeTest"><span class="sampleStar">${icon('star')}</span><span class="sampleStar">${icon('star')}</span><span id="probe"></span></div>
      <label class="sensitivity" for="sensitivity">Sensitivity <b id="gain">${wand.sensitivity}%</b></label>
      <input type="range" min="30" max="150" step="5" id="sensitivity" value="${wand.sensitivity}">
      <div class="rangeLabel"><span>Bigger movements</span><span>Smaller movements</span></div>
      <label class="assist"><input type="checkbox" id="assist" ${wand.assist ? 'checked' : ''}> Smooth aim &amp; easier targets</label>
      <div class="actions"><button id="centerNow" class="subtle">Center now</button><button id="defaults" class="subtle">Reset to 70%</button></div>
      <button id="done" class="cta">Done</button>
      <div class="actions"><button class="subtle" id="calibrate">Calibrate</button><button id="disconnect" class="subtle">Disconnect</button></div>`;
    actions = {
      centerNow: center,
      defaults: () => {
        $('sensitivity').value = 70;
        $('sensitivity').oninput();
      },
      done: dismiss,
      calibrate: () => {
        wand.calibrate();
        pairing();
      },
      disconnect: () => {
        hide();
        wand.disconnect();
        close();
      },
    };
  }
  popup(
    'wand',
    icon('wand') + (wand.ready ? 'Wand linked' : 'Connect Wand'),
    (msg ? '<p class="warning">' + msg + '</p>' : '') + body,
    actions,
    close,
    'mint',
  );
  if ($('sensitivity')) {
    $('sensitivity').oninput = () => {
      wand.sensitivity = Number($('sensitivity').value);
      $('gain').textContent = wand.sensitivity + '%';
      save('sensitivity', wand.sensitivity);
      if (wand.sample) wand.motion(wand.sample);
    };
    $('assist').onchange = () => {
      wand.assist = $('assist').checked;
      save('assist', wand.assist);
    };
  }
}

// A small visual language. The same ordered instructions drive the renderer and code view.
const colors = { Gold: '#ffd343', Mint: '#50ffce', Violet: '#ce8bff', Rose: '#ff75ae', Ice: '#66cdff' };
const blocks = {
  color: { name: 'Set color', values: Object.keys(colors) },
  emit: { name: 'Make', values: ['Stars', 'Sparks', 'Ring'] },
  wait: { name: 'Wait', values: ['0.1 s', '0.3 s', '0.5 s', '1 s'] },
  sound: { name: 'Play', values: ['Chirp', 'Pop', 'Zap'] },
};
const defaultProgram = () => ({
  trigger: 'press',
  repeat: 2,
  steps: [
    ['color', 'Gold'],
    ['emit', 'Stars'],
    ['wait', '0.3 s'],
    ['color', 'Violet'],
    ['emit', 'Ring'],
  ],
});
let spell = read('spell', defaultProgram()),
  done = read('tasks', []),
  lastCast = -1,
  lastSound = -1;
const tasks = [
  [
    'Golden hour',
    'Make gold stars when you press.',
    (s) => s.some((e) => e === 'Gold Stars') && spell.trigger === 'press',
  ],
  [
    'Firefly trail',
    'Drag to leave a trail of mint sparks.',
    (s) => s.includes('Mint Sparks') && spell.trigger === 'drag',
  ],
  [
    'Echo',
    'Make a ring and repeat at least 3 times.',
    (s) => s.some((v) => v.endsWith('Ring')) && spell.repeat >= 3,
  ],
  [
    'Afterglow',
    'Make rose sparks, wait, then make ice stars.',
    (s) => /Rose Sparks.*Wait.*Ice Stars/.test(s.join(' ')),
  ],
  [
    'Sound wave',
    'On release, play a sound and make a violet ring.',
    (s) => spell.trigger === 'release' && s.includes('Sound') && s.includes('Violet Ring'),
  ],
];
function completion() {
  $('completed').textContent = done.length + '/' + tasks.length;
}
$('lab').onclick = () => {
  screen('studio');
  game = -1;
  lastCast = lastSound = -1;
  completion();
  renderSpell();
  updateHints();
  field = new Playfield($('canvas'), 3, hooks);
  if (wand.ready) field.input('move', wand.x, wand.y, 'wand');
};
function renderSpell() {
  $('trigger').value = spell.trigger;
  $('repeat').value = spell.repeat;
  $('stack').innerHTML = '';
  spell.steps.forEach(([key, value], i) => {
    const row = document.createElement('div'),
      b = blocks[key];
    row.className = 'block ' + key;
    row.innerHTML = `<span>${b.name}</span><select aria-label="${b.name} ${i + 1}">${b.values.map((v) => `<option>${v}</option>`).join('')}</select>
      <button title="Move up" aria-label="Move block ${i + 1} up" ${!i ? 'disabled' : ''}>↑</button>
      <button title="Move down" aria-label="Move block ${i + 1} down" ${i === spell.steps.length - 1 ? 'disabled' : ''}>↓</button>
      <button title="Remove" aria-label="Remove block ${i + 1}">×</button>`;
    const select = row.querySelector('select');
    select.value = value;
    select.onchange = () => {
      spell.steps[i][1] = select.value;
      changed();
    };
    row.querySelectorAll('button').forEach(
      (btn, action) =>
        (btn.onclick = () => {
          const [moved] = spell.steps.splice(i, 1);
          if (action !== 2) spell.steps.splice(i + (action === 0 ? -1 : 1), 0, moved);
          renderSpell();
        }),
    );
    $('stack').append(row);
  });
  $('add').disabled = spell.steps.length >= 8;
  $('add').options[0].textContent = $('add').disabled ? '8 blocks used' : '+ Choose a block';
  changed();
}
function changed() {
  save('spell', spell);
  const makes = spell.steps.some(([k]) => k === 'emit' || k === 'sound');
  $('labHint').textContent = makes
    ? {
        press: 'Tap the sky to cast.',
        drag: 'Drag across the sky to cast.',
        release: 'Press and release to cast.',
      }[spell.trigger]
    : 'Add a Make or Play block.';
}
for (const [k, b] of Object.entries(blocks)) $('add').add(new Option(b.name, k));
$('add').onchange = () => {
  const key = $('add').value;
  if (!key) return;
  spell.steps.push([key, blocks[key].values[0]]);
  $('add').value = '';
  renderSpell();
};
$('trigger').onchange = () => {
  spell.trigger = $('trigger').value;
  changed();
};
$('repeat').onchange = () => {
  spell.repeat = Number($('repeat').value);
  changed();
};
const pending = new Set();
function clearSky() {
  if (field) field.effects = [];
  pending.forEach(clearTimeout);
  pending.clear();
}
$('clear').onclick = clearSky;
$('reset').onclick = () => {
  spell = defaultProgram();
  renderSpell();
  clearSky();
};
function cast(event, x, y) {
  if (event !== spell.trigger || field.clock - lastCast < (event === 'drag' ? 0.075 : 0.03)) return;
  lastCast = field.clock;
  const sequence = [],
    source = field;
  let color = 'Gold',
    delay = 0;
  for (let i = 0; i < spell.repeat; i++) {
    for (const [key, value] of spell.steps) {
      if (key === 'color') color = value;
      if (key === 'wait') {
        delay += parseFloat(value);
        sequence.push('Wait');
      }
      if (key === 'emit') {
        const hue = colors[color];
        sequence.push(color + ' ' + value);
        const fire = () => {
          if (field !== source || !field.running) return;
          field.burst(x, y, hue, value.toLowerCase(), event === 'drag' ? 10 : 34);
          wand.feedback(hue, true);
        };
        if (!delay) fire();
        else schedule(fire, delay);
      }
      if (key === 'sound') {
        sequence.push('Sound');
        schedule(() => {
          if (field === source && field.running && field.clock - lastSound > 0.08) {
            sound({ Chirp: 'win', Pop: 'tick', Zap: 'cast' }[value]);
            lastSound = field.clock;
          }
        }, delay);
      }
    }
    delay += 0.12;
  }
  const wins = [];
  tasks.forEach(([name, , test], i) => {
    if (!done.includes(i) && test(sequence)) {
      done.push(i);
      wins.push(name);
    }
  });
  if (wins.length) {
    save('tasks', done);
    completion();
    notify('Completed · ' + wins.join(' + '));
    sound('finish');
  }
}
function schedule(fn, delay) {
  const timer = setTimeout(() => {
    pending.delete(timer);
    fn();
  }, delay * 1000);
  pending.add(timer);
}
$('missions').onclick = () => {
  const rows = tasks.map(
    ([name, desc], i) =>
      `<li class="${done.includes(i) ? 'done' : ''}">${icon('star')}<div><b>${name}</b><br>${desc}</div></li>`,
  );
  popup(
    'quests',
    'Challenges',
    `<p>Build and cast each spell to earn a star.</p><ul>${rows.join('')}</ul><button class="cta" id="ok">Back to lab</button>`,
    { ok: dismiss },
    null,
    'purple',
  );
};
$('code').onclick = () => {
  const lines = spell.steps.map(([k, v]) =>
    k === 'wait'
      ? `    await wait(${parseFloat(v)})`
      : `    ${{ color: 'setColor', emit: 'make', sound: 'play' }[k]}("${v}")`,
  );
  popup(
    'code',
    'Your spell',
    `<p>Here’s how your blocks run, one line at a time.</p><pre>on("${spell.trigger}", async () => {
  for (let i = 0; i &lt; ${spell.repeat}; i++) {
${lines.join('\n')}
    await wait(0.12)
  }
})</pre><button class="cta" id="ok">Back to lab</button>`,
    { ok: dismiss },
    null,
    'purple',
  );
};
