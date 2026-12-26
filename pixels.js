// Pixel sprites shared by the interface and game boards.
const Pixels = (() => {
  const palette = {
    k: '#170d39',
    w: '#fffcef',
    i: '#d8e6ff',
    b: '#8398e1',
    p: '#9a66ee',
    P: '#d1a5ff',
    v: '#5f3dbe',
    y: '#ffd34c',
    l: '#fff797',
    o: '#f38b22',
    r: '#c84e29',
    a: '#883c42',
    m: '#ff8bc0',
    t: '#60ffe8',
    d: '#443275',
  };
  const sprites = {
    owl: [
      '.aa.........aa.',
      '.aoaa.....aaoa.',
      '.arooooooooora.',
      'aaoooooyoooooaa',
      'aoywwwyoywwwyoa',
      'aowwkwwywwkwwoa',
      'aywkkkwywkkkwya',
      'aowwkwwywwkwwoa',
      'aaoywiyoyiwyoaa',
      'aoaoyyrrryyoaoa',
      'aroalllolllaora',
      'aaroalylylaoraa',
      '.aaralllllaraa.',
      '...aaaaaaaaa...',
      '....oo...oo....',
    ],
    dragon: [
      '.......yo....yo.....',
      '...a...yoa..yoa.....',
      '..ara..arrorrra.....',
      '.aroraarrorrrrra....',
      '.aroorrrrrawkkra....',
      'arrrorrrrrawkkraaaa.',
      'aaaaorrorrraaorrorra',
      '...arrrorrrrrooorroa',
      'ra.arrrrrooyyyyaaaa.',
      'araarrrrroyllla.....',
      '.arrroorrroylla.....',
      '..aarrrrooyyyaa.....',
      '....aaooaaaooa......',
      '.....ayyyaayya......',
    ],
    castle: [
      '.......rrrr.....',
      '.......o........',
      '...p..pPp...p...',
      '..pPppPPvpppPp..',
      '.pPPvppvvvpPPvp.',
      '.viiivwiiiviiiv.',
      '.ibyibiyyiibyib.',
      '.ibiibiyyiiibib.',
      '.ibiiibbbbiibib.',
      '.ibbiiiiiiiiibb.',
      '.iiyibbaabbiyib.',
      '.iiyibaookbiyib.',
      '.bbibbaookbbibb.',
      'bbbbbbkkkkbbbbbb',
    ],
    trophy: [
      '..lllllllllll..',
      '..lwwlyyyyyyo..',
      'yylyyyyyyyyyooy',
      'y.lylyyyyyyoo.o',
      'y.lylyyyyyyoo.o',
      'oylyyyyyyyyooyo',
      '.oolyyyyyyooo..',
      '...olyyyyyoo...',
      '....ooyyyoa....',
      '......lyo......',
      '......lyo......',
      '....llyyyoo....',
      '...yyyyyyyyy...',
      '...oaaaaaaao...',
    ],
    wand: [
      '.......y.....w....',
      '......lyl....l....',
      '.......y....lyl...',
      '...........lwwwl..',
      '....P....llwwwwwll',
      '...PwP.....lwwwl..',
      '....P.....kwlyl...',
      '.........kwwkl....',
      '........kwiko..y..',
      '.......kwik...lyl.',
      '......kwik.....y..',
      '.....kwik.........',
      '....kyyk..........',
      '...kook...........',
      '..kPpk............',
      '.kPpvk............',
      'kPpvk.............',
      'kypk..............',
      '.kk...............',
    ],
    sound: [
      '.......w.....w..',
      '......ww......w.',
      '.....www...w..w.',
      '....wwww....w..w',
      'wwwwwwww.w..w..w',
      'wwwwwwww..w.w..w',
      'wwwwwwww..w.w..w',
      'wwwwwwww.w..w..w',
      '....wwww....w..w',
      '.....www...w..w.',
      '......ww......w.',
      '.......w.....w..',
    ],
    mute: [
      '.......w........',
      '......ww........',
      '.....www........',
      '....wwww..w....w',
      'wwwwwwww...w..w.',
      'wwwwwwww....ww..',
      'wwwwwwww....ww..',
      'wwwwwwww...w..w.',
      '....wwww..w....w',
      '.....www........',
      '......ww........',
      '.......w........',
    ],
    pause: [
      'www..www',
      'www..www',
      'www..www',
      'www..www',
      'www..www',
      'www..www',
      'www..www',
      'www..www',
      'www..www',
    ],
    next: [
      'ww....',
      'www...',
      '.www..',
      '..www.',
      '...www',
      '...www',
      '..www.',
      '.www..',
      'www...',
      'ww....',
    ],
    back: [
      '....ww......',
      '...ww.......',
      '..ww........',
      '.ww.........',
      'wwwwwwwwwwww',
      'wwwwwwwwwwww',
      '.ww.........',
      '..ww........',
      '...ww.......',
      '....ww......',
    ],
    play: [
      'cc......',
      'cccc....',
      'cccccc..',
      'ccccccc.',
      'cccccccc',
      'ccccccc.',
      'cccccc..',
      'cccc....',
      'cc......',
    ],
    close: [
      'ww......ww',
      'www....www',
      '.www..www.',
      '..wwwwww..',
      '...wwww...',
      '...wwww...',
      '..wwwwww..',
      '.www..www.',
      'www....www',
      'ww......ww',
    ],
    book: [
      '.......y...........t......',
      '......lyl....w........y...',
      '.......y....Pwp......lyl..',
      '...t.......Pwwwp......y...',
      '.........PPwwwwwpp........',
      '.......w...Pwwwp....w.....',
      '...kwwwww...Pwp...wwwwwk..',
      '..kwiwwwwww..w..wwwwwiiwk.',
      '..kiiiibwwwwi.iwwwbbiiiwk.',
      '.kpiwiiiiibwi.iwbiiiiwwipk',
      '.kpiiibwwwiii.iiwwwwbiiipk',
      '.kvbiibiiiiibibiiiiiwiibvk',
      '.kvbwiiwwwiibibiwwwwiiwbvk',
      'kppbiwwwwwiibibiiwwwwwibppk',
      'kvvbiiiiiwwibibwwwiiiiibvvk',
      'kvppbbiiiiiwbibwiiiiibbppvk',
      'kyypvvbbiiiiibiibibbbvvpyyk',
      'koyypppppbbbbbbppppppyyook',
      '.kkkvvvvppppyyypppvvvkkkk.',
      '....kkkkkkkvoyovkkkkk.....',
      '...........kkkkk..........',
    ],
    star: [
      '.......o.......',
      '......olo......',
      '......owo......',
      '.....olwyo.....',
      '.....olwyo.....',
      'ooooooylyoooooo',
      'olwwwwlyyyyyyyo',
      '.olyyyyyyyyyoo.',
      '..olyyyyyyyoo..',
      '...olyyyyyoo...',
      '...oyyyyyyoo...',
      '..olyyoooyyoo..',
      '..oyoo...oooo..',
      '..oo.......oo..',
    ],
    ghost: [
      '.......PPPPP.......',
      '.....PPwwwwwPP.....',
      '....PwwwwwwwwwP....',
      '...PwwwiiwwwwwwP...',
      '...PwwiiwwwwwwwP...',
      '..PwwwdwwwwwdwwwP..',
      '..PwwkkwwwwwkkwwP..',
      'PPPwwkkwwwwwkkwwPPP',
      'PwwwwkkwwwwwkkwwwwP',
      'PwwwmmwwdkdwwmmwwwP',
      '.PwwwwwwkmkwwwwiwP.',
      '..PiiwwwwmwwwiiiP..',
      '...PiwwwwwwwiiiP...',
      '...PiiwwwwwiiiiP...',
      '...PiiiiiiiiiPPP...',
      '..PiiiPPiiiPPiiP...',
      '..PiPP..PiP..PP....',
      '..PP.....P.........',
    ],
    rock: [
      '.....rrrr.....',
      '...rroooorr...',
      '..rooyyyyoor..',
      '.royrrrroyyor.',
      '.oyraaaaaryor.',
      'roraakkkaaryor',
      'ryrakrrakkayor',
      'ryraakkkkaroar',
      'rorraaaaaarorr',
      '.roorrrrrooor.',
      '..rroooooorr..',
      '....rrrrrr....',
    ],
    hat: [
      '............kkkkk.......',
      '..........kkPPvdk.......',
      '.........kPPpvdkk.......',
      '........kPPpvdkk........',
      '.......kPPppvdk.........',
      '......kPPpppvvdk........',
      '......kPppppvvdk........',
      '.....kPpppppvvvdk.......',
      '....kPPpppppvvvvdk......',
      '....kPpppypppvvvdk......',
      '...kPppplylppvvvvdk.....',
      '...kpppppyppppvvvdk.....',
      '..kkyyyyyyyyyyooookk....',
      '.kPPppppppppppppvvvdkk..',
      'kPPpppppppppppppvvvvvdk.',
      '.kkppvvvvvvvvvvvvdddddkk',
      '...kkkkkkkkkkkkkkkkkkk..',
    ],
    gleam: [
      '....w....',
      '....w....',
      '...www...',
      '..wwwww..',
      'wwwwwwwww',
      '..wwwww..',
      '...www...',
      '....w....',
      '....w....',
    ],
  };
  const cache = {};
  function sprite(id, colors = {}) {
    const key = id + JSON.stringify(colors);
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    const rows = sprites[id];
    c.width = Math.max(...rows.map((r) => r.length));
    c.height = rows.length;
    rows.forEach((s, y) =>
      [...s].forEach((ch, x) => {
        if (ch === '.') return;
        g.fillStyle = colors[ch] || palette[ch];
        g.fillRect(x, y, 1, 1);
      }),
    );
    return (cache[key] = c);
  }
  function icon(id) {
    if (id === 'play')
      return '<svg class="icon play" viewBox="0 0 8 9" aria-hidden="true"><path fill="currentColor" d="M0 0h2v1h2v1h2v1h1v1h1v1H7v1H6v1H4v1H2v1H0z"/></svg>';
    return '<img class="icon ' + id + '" alt="" draggable="false" src="' + sprite(id).toDataURL() + '">';
  }

  // Each letter is built from a 9-row grid with separate bevel and shadow layers.
  function logo() {
    const alphabet = {
      W: ['1100011', '1100011', '1100011', '1100011', '1101011', '1101011', '1111111', '1111111', '0110110'],
      A: ['011110', '111111', '110011', '110011', '111111', '111111', '110011', '110011', '110011'],
      N: ['110011', '111011', '111011', '111111', '111111', '110111', '110111', '110011', '110011'],
      D: ['111110', '111111', '110011', '110011', '110011', '110011', '110011', '111111', '111110'],
      R: ['111110', '111111', '110011', '110011', '111111', '111110', '110111', '110011', '110011'],
      C: ['011110', '111111', '110011', '110000', '110000', '110000', '110011', '111111', '011110'],
      E: ['111111', '111111', '110000', '110000', '111110', '110000', '110000', '111111', '111111'],
    };
    const cells = new Set();
    let left = 0;
    for (const letter of 'WAND ARCADE') {
      if (letter === ' ') {
        left += 12;
        continue;
      }
      const rows = alphabet[letter];
      rows.forEach((s, y) =>
        [...s].forEach((v, x) => {
          if (v === '1')
            for (let a = 0; a < 4; a++)
              for (let b = 0; b < 4; b++) cells.add(left + 4 * x + a + (4 * y + b) * 1000);
        }),
      );
      left += rows[0].length * 4 + 5;
    }
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = left + 5;
    c.height = 51;
    g.translate(5, 4);
    const paint = (color, yOff, pad = 0) => {
      g.fillStyle = color;
      cells.forEach((n) =>
        g.fillRect((n % 1000) - pad, Math.floor(n / 1000) - pad + yOff, pad * 2 + 1, pad * 2 + 1),
      );
    };
    paint('#080522', 6, 4);
    paint('#080522', 0, 4);
    paint('#3c1640', 4, 3);
    paint('#2b102d', 0, 3);
    paint('#92342b', 5, 1);
    paint('#dc6122', 3, 1);
    paint('#ff992c', 1, 1);
    paint('#fff087', 0, 1);
    const gold = [
      '#fffed9',
      '#fff8b6',
      '#ffed95',
      '#ffe477',
      '#ffdc5d',
      '#ffd047',
      '#ffbf32',
      '#ffb332',
      '#ff9f31',
    ];
    cells.forEach((n) => {
      const y = Math.floor(n / 1000);
      g.fillStyle = !cells.has(n - 2000)
        ? '#fffde2'
        : !cells.has(n - 1)
          ? '#fff6a6'
          : !cells.has(n + 1000)
            ? '#ff9620'
            : !cells.has(n + 1)
              ? '#ffb42c'
              : gold[Math.floor(y / 4)];
      g.fillRect(n % 1000, y, 1, 1);
    });
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  return { icon, logo, sprite };
})();
