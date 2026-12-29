const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const assets = path.join(__dirname,'android/app/src/main/assets');
const site = path.join(assets,'public');
const sayfa = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
const config = JSON.parse(fs.readFileSync(path.join(assets, 'capacitor.config.json')));
assert.equal(config.plugins.SystemBars.insetsHandling,'disable');
assert(sayfa.includes('viewport-fit=contain') && !sayfa.includes('viewport-fit=cover'));
assert(sayfa.includes('id="yon"') && sayfa.includes('id="yon-bilgi"'));
assert(sayfa.includes('id="kart-gezi"') && sayfa.includes('yapi-sirasi') && sayfa.includes('yerelEkran.tamEkran'),
  'Android masası veya yerel tam ekran bağlantısı eksik');
for (const ad of ['gizlilik','kullanim-kosullari','hesap-silme','talep']) assert(sayfa.includes('data-sayfa="'+ad+'"'));
assert(sayfa.includes('data-islem="sil"') && sayfa.includes('data-islem="talep"'));
assert(!config.server.url && config.server.hostname === 'otuken-yolu.vercel.app');
assert(sayfa.includes(fs.readFileSync(path.join(__dirname,'../otuken-yolu-kaynak/kaynak/engine.js'),'utf8')), 'Kural motoru kaynakla eşleşmiyor');
assert(!fs.existsSync(path.join(site,'api')));
assert(!sayfa.includes('fonts.googleapis.com'));
assert(!fs.existsSync(path.join(site,'oyun-sw.js')));
for (const dosya of ['three.min.js','masa/qr.js','masa/tugun-pesinde.mp3','masa/harita.js','masa/yol.js','masa/susleme.js','font/yerel.css']) {
  assert(fs.statSync(path.join(site,dosya)).size > 0, dosya);
}
for (const bolum of [1,2,3]) {
  const js = fs.readFileSync(path.join(site,'masa/bolum-'+bolum+'.js'),'utf8');
  const kartlar = JSON.parse(js.slice(js.indexOf('{'),js.lastIndexOf('}')+1));
  assert.equal(Object.keys(kartlar).length,23);
}
console.log('Android paketi kontrol edildi. Kural motoru, 69 kart, masa ve çevrimdışı kaynaklar hazır.');
