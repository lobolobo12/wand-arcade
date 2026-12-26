// Bundle the game into one file for offline use without a web server.
const fs = require('node:fs');
const read = (f) => fs.readFileSync(f, 'utf8');
let html = read('index.html');
let css = read('style.css').replace(/url\((assets\/[^)]+)\)/g, (_, name) => {
  const type = name.endsWith('.woff2') ? 'font/woff2' : 'image/webp';
  return 'url(data:' + type + ';base64,' + fs.readFileSync(name, 'base64') + ')';
});
const licenses = ['Jersey10', 'Nunito'].map((font) => read('assets/' + font + '-OFL.txt')).join('\n');
html = html.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>');
const tracks = Array.from(
  { length: 25 },
  (_, i) => 'data:audio/mpeg;base64,' + fs.readFileSync('assets/music/' + i + '.mp3').toString('base64'),
);
const scripts = ['<script>window.offlineTracks=' + JSON.stringify(tracks) + '</script>'];
html = html.replace(/<script defer src="(.+?)"><\/script>/g, (_, name) => {
  scripts.push('<script>' + read(name) + '</script>');
  return '';
});
html = html.replace('</body>', () => scripts.join('\n') + '\n<!--\n' + licenses + '\n-->\n</body>');
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/WandArcade.html', html);
