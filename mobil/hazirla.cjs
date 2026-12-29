// APK'ya yalnız istemci dosyalarını al. site/api ve sunucu ayarları pakete girmez.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const site = path.resolve(__dirname, '../otuken-yolu-kaynak/site');
const hedef = path.join(__dirname, 'www');
const oku = file => fs.readFileSync(file, 'utf8');

if (fs.existsSync(hedef)) {
  assert(!fs.lstatSync(hedef).isSymbolicLink(), 'www bağlantı olamaz');
  fs.rmSync(hedef, {recursive: true});
}
fs.mkdirSync(path.join(hedef, 'font'), {recursive: true});
for (const ad of ['masa', 'three.min.js']) {
  fs.cpSync(path.join(site, ad), path.join(hedef, ad), {recursive: true});
}

const kaynak = path.resolve(__dirname, '../otuken-yolu-kaynak');
fs.copyFileSync(path.join(kaynak, 'yayin/favicon.svg'), path.join(hedef, 'favicon.svg'));
for (const ad of ['tug-192.png','tug-512.png']) {
  fs.copyFileSync(path.join(kaynak,'kaynak',ad),path.join(hedef,'masa',ad));
}

// Her dosyanın unicode-range tanımını koru. Türkçe ve eski Türkçe harfler çevrimdışı da çalışır.
const fontlar = {'alegreya-sans': [400, 500, 700, 800], 'faculty-glyphic': [400], 'noto-sans-old-turkic': [400]};
let css = '';
for (const [ad, agirliklar] of Object.entries(fontlar)) {
  const klasor = path.join(__dirname, 'node_modules/@fontsource', ad);
  fs.copyFileSync(path.join(klasor, 'LICENSE'), path.join(hedef, 'font', ad+'-LICENSE.txt'));
  for (const w of agirliklar) {
    const metin = oku(path.join(klasor, w+'.css'));
    for (const blok of metin.match(/@font-face\s*\{[^}]+\}/g)) {
      const dosya = blok.match(/files\/([\w-]+\.woff2)/)[1];
      if (!/-(latin|latin-ext|old-turkic)-\d+-normal/.test(dosya)) continue;
      fs.copyFileSync(path.join(klasor, 'files', dosya), path.join(hedef, 'font', dosya));
      css += blok.replace(/src:[^;]+;/, "src:url('./"+dosya+"') format('woff2');")+'\n';
    }
  }
}
assert(css.includes('old-turkic') && css.includes('latin-ext'));
fs.writeFileSync(path.join(hedef, 'font/yerel.css'), css);

let sayfa = oku(path.join(site, 'android.html'));
const sw = "if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))";
assert(sayfa.includes(sw), 'Web önbellek başlangıcı değişti');
sayfa = sayfa.replace(/<link rel="stylesheet" href="https:\/\/fonts.googleapis.com\/[^"]+">/, '<link rel="stylesheet" href="font/yerel.css">')
  .replace('viewport-fit=cover', 'viewport-fit=contain') // Android kenarlarını MainActivity ayırır.
  .replace('<link rel="manifest" href="oyun.webmanifest">', '')
  .replace(sw, "if(!window.Capacitor?.isNativePlatform?.() && 'serviceWorker' in navigator)"); // Yerel dosyalar APK ile güncellenir.
assert(!sayfa.includes('fonts.googleapis.com'));
fs.writeFileSync(path.join(hedef, 'index.html'), sayfa);
