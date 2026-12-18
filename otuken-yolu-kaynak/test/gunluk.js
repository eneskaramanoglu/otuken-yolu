const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const kod=['engine','strateji','rakip','gunluk'].map(k=>fs.readFileSync(path.join(__dirname,'../kaynak/'+k+'.js'),'utf8')).join('\n');
const {newGame,hamleUygula,rakipHamlesi,macCoz,fikstur,puanTablosu,oyuncuHesabi}=
 new Function(kod+'\nreturn {newGame,hamleUygula,rakipHamlesi,macCoz,fikstur,puanTablosu,oyuncuHesabi}')();
let seed=682,n=0;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let j=0;j<25;j++){
 const s=newGame(rng),ilk=structuredClone(s),adim=[];
 while(!s.win&&adim.length<200){
  const a=rakipHamlesi(s,1,'denge',rng);
  adim.push(a);hamleUygula(s,a);
 }
 assert(s.win);
 const kayit=JSON.parse(JSON.stringify({ilk,adim})),x=macCoz(kayit,true);
 assert.deepEqual(x.kare.at(-1).s,JSON.parse(JSON.stringify(s)));
 assert.deepEqual(x.kare[0].s,JSON.parse(JSON.stringify(ilk)));
 assert.equal(x.kare.length,adim.length+1);
 assert.equal(x.anlar.son.i,adim.length);
 assert.equal(x.say.G.satis+x.say.T.satis,adim.filter(a=>a.t==='sell').length);
 assert.equal(x.say.G.yapi+x.say.T.yapi,adim.filter(a=>a.t==='lm').length);
 assert.equal(x.say.G.kayip,x.say.T.kayip);
 assert(!x.kare.some(k=>/undefined/.test(k.metin)));
 assert.deepEqual(macCoz(kayit).say,x.say);
 kayit.adim.pop();
 assert.deepEqual(JSON.parse(JSON.stringify(macCoz(kayit).son)),x.kare.at(-2).s);
 n+=adim.length;
}
for(let i=2;i<=8;i++){
 const ad=Array.from({length:i},(_,j)=>'Alp '+j),f=fikstur(ad);
 assert.equal(f.length,i*(i-1));
 for(const G of ad)for(const T of ad)assert.equal(f.filter(x=>x.G===G&&x.T===T).length,G===T?0:1);
}
const mac=(p,by)=>({win:{p,by},ad:{G:'Elif',T:'Bora'},say:{G:{para:30,zincir:5,yapi:3},T:{}}});
const liste=[mac('G','fetih'),mac('G','boy'),mac('G','yol'),mac('T','yol'),mac(null,'bolge')];
assert.equal(oyuncuHesabi(liste,'ELİF').kazan.size,7);
assert(oyuncuHesabi(liste,'Bora').kazan.has(1));
assert.deepEqual(puanTablosu(liste).map(x=>x.puan),[10,4]);
assert.deepEqual(puanTablosu([{...liste[0],insan:'T',sahip:'Ata'}]),[{ad:'Ata',mac:1,g:0,b:0,m:1,puan:0}]);
console.log('Tekrar, geri alma, istatistik, unvan, puan ve fikstür geçti.',n,'adım');
