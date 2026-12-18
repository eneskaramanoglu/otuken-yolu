// Büyük JSON yanıtı için CDN etiketi ve kaynak etiketi farklı olabilir.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
let metin='{"rev":1}',rev=1,cdn='W/"1"',yazim=0;
class Cakisma extends Error{}
const api={BlobPreconditionFailedError:Cakisma,
 async get(k,ayar){
  assert.equal(ayar.headers['accept-encoding'],'identity');
  return {stream:new Response(metin).body,blob:{etag:cdn}};
 },
 async head(){return {etag:String(rev)}},
 async put(k,v,ayar){
  assert(ayar.ifMatch);
  if(ayar.ifMatch!==String(rev))throw new Cakisma();
  metin=v;yazim++;
  return {etag:String(++rev)};
 }};
const depo=new Function('module','require',fs.readFileSync(path.join(__dirname,'../sunucu/depo.js'),'utf8')+'\nreturn module.exports')({},()=>api);
(async()=>{
 const a=await depo.al('masa'),b=await depo.al('masa');
 assert(await depo.yaz('masa',{rev:2},a.tag));
 assert.equal(await depo.yaz('masa',{rev:3},b.tag),false);
 assert.equal(yazim,1);
 cdn='farkli';
 const c=await depo.al('masa');
 assert(await depo.yaz('masa',{rev:3},c.tag));
 assert.equal(yazim,2);
 console.log('Zayıf etiket, koşullu yazma ve eşzamanlı güncelleme koruması geçti.');
})().catch(e=>{console.error(e);process.exitCode=1});
