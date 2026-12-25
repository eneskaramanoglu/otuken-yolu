const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {version} = require('./package.json');
require('./kontrol.cjs');
const android = path.join(__dirname, 'android');
const win = process.platform === 'win32';
const env = {...process.env};
// Windows'ta proje için ayrıca kurulan araçlar bulunursa yalnızca bu işlemde kullan.
if (win && env.LOCALAPPDATA) {
  const d = path.join(env.LOCALAPPDATA,'OtukenBuild');
  if (fs.existsSync(path.join(d, 'jdk/bin/java.exe'))) env.JAVA_HOME = path.join(d,'jdk');
  if (!env.ANDROID_HOME && fs.existsSync(path.join(d,'sdk/platforms'))) env.ANDROID_HOME = path.join(d,'sdk');
}
const args = ['--max-workers=3', ':app:assembleDebug'];
if (win) execFileSync('cmd.exe', ['/d','/c','gradlew.bat', ...args], {env,cwd:android,stdio:'inherit'});
else execFileSync('./gradlew',args,{env,cwd:android,stdio:'inherit'});
const dizin = path.join(__dirname,'cikti');
fs.mkdirSync(dizin, {recursive:true});
const ad = 'Otuken-Yolu-'+version+'-debug.apk';
const hedef = path.join(dizin,ad);
fs.copyFileSync(path.join(android,'app/build/outputs/apk/debug/app-debug.apk'),hedef);
const hash = createHash('sha256').update(fs.readFileSync(hedef)).digest('hex');
fs.writeFileSync(hedef+'.sha256',hash+'  '+ad+'\n');
console.log(hedef,hash);
