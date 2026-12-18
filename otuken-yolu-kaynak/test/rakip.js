const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const kod=['engine','strateji','rakip','ders'].map(k=>fs.readFileSync(path.join(__dirname,'../kaynak/'+k+'.js'),'utf8')).join('\n');
const {newGame,hamleUygula,yasalHamleler,rakipHamlesi,gorunenMasa,dersler,alistirma,dersIzin}=
 new Function(kod+'\nreturn {newGame,hamleUygula,yasalHamleler,rakipHamlesi,gorunenMasa,dersler,alistirma,dersIzin}')();
let seed=682,say=0;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let z=1;z<=3;z++)for(const tarz of ['denge','yol','boy','kale','elci']){
 const s=newGame(rng);
 for(let i=0;!s.win&&i<180;i++){
  const once=JSON.stringify(s),a=rakipHamlesi(s,z,tarz,rng);
  assert.equal(JSON.stringify(s),once);
  assert(yasalHamleler(s).some(h=>JSON.stringify(h)===JSON.stringify(a)));
  hamleUygula(s,a);say++;
 }
 assert(s.win);
}
const s=newGame(rng),k=structuredClone(s);
k.lay.forEach(c=>{if(!c.up)c.id='1-10'});k.decks[2].reverse();k.lmDeck.reverse();
for(const d of Object.values(k.stacks))d.reverse();
assert.deepEqual(gorunenMasa(s),gorunenMasa(k));
assert.deepEqual(rakipHamlesi(s,3),rakipHamlesi(k,3));
s.p.T.track=13;s.lay[18].id='1-13';
for(const z of [2,3])assert.equal(hamleUygula(structuredClone(s),rakipHamlesi(s,z)).win.by,'yol');
for(let i=0;i<dersler.length;i++){
 const d=alistirma(i);
 do{
  const a=yasalHamleler(d.s).find(a=>dersIzin(d,d.s,a));
  assert(a,'Adım '+(i+1));hamleUygula(d.s,a);
 }while(d.s.q.length);
 if(i===4)assert.equal(d.s.reg.ALT.G,1);
 if(i===5)assert.equal(d.s.p.T.toks.length,1);
 if(i===8)assert.equal(d.s.reg.ORK.fT,1);
 if(i===9)assert.equal(d.s.win.by,'yol');
}
console.log('3 zorluk, 5 oyun tarzı, '+say+' yasal hamle, kapalı bilgi ve 10 alıştırma geçti.');
