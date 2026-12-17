// Gerçek hamlelerle önizlemeleri karşılaştır. Her denemede başlangıç durumunu koru.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const kod=['engine','yol','strateji'].map(f=>fs.readFileSync(path.join(__dirname,'../kaynak/'+f+'.js'),'utf8')).join('\n');
const {newGame,CARDS,LM,REG,act,decide,choices,cardCost,lmCost,tahmin,baglar,hedefler,yolKonumlari}=
 new Function(kod+'\nreturn {newGame,CARDS,LM,REG,act,decide,choices,cardCost,lmCost,tahmin,baglar,hedefler,yolKonumlari}')();
const kopya=s=>JSON.parse(JSON.stringify(s));
const sec={i:15};
function masa(id){
 const s=newGame(()=>.45);
 s.lay[15].id=id;s.p.T.coins=20;
 return s;
}
function bak(s,secim=sec){
 const once=kopya(s),a=tahmin(s,secim);
 assert.deepEqual(s,once);
 return a;
}
let bag=0,secenek=0;
for(const id of Object.keys(CARDS)){
 const s=masa(id),a=bak(s);
 assert.equal(a.m.total,cardCost(s,'T',id).total);
 assert.deepEqual(a.satis,act(kopya(s),{t:'sell',i:15}));
 assert.deepEqual(a.sonra,act(kopya(s),{t:'play',i:15}));
 if(['put','move','kill','raze'].includes(a.sonra.q[0]?.k)){
  assert.deepEqual(a.secenek.map(x=>x.kod),choices(a.sonra));
  for(const x of a.secenek){
   assert.deepEqual(x.sonra,decide(kopya(a.sonra),x.kod));
   secenek++;
  }
 }
 const kaynak=baglar(CARDS[id]).once;
 if(kaynak){
  assert.equal(baglar(kaynak).sonra,CARDS[id]);
  s.p.T.cards.push(Object.keys(CARDS).find(k=>CARDS[k]===kaynak));s.p.T.coins=0;
  assert.equal(bak(s).m.tur,'zincir');bag++;
 }
}
assert.equal(bag,17);
for(const k of Object.keys(LM)){
 const s=masa('1-13');s.lmFace=[k];s.reg.TAB.fT=1;
 const a=bak(s,{k});
 assert.equal(a.m.total,lmCost(s,'T',k).total);
 assert.deepEqual(a.sonra,act(kopya(s),{t:'lm',k}));
 s.p.T.toks=['KIR1'];assert.equal(bak(s,{k}).m.total,a.m.total-1);
}
{
 const s=masa('2-11');s.p.T.coins=0;s.p.T.toks=['OGU3','BAS3'];
 const a=bak(s);
 assert.equal(a.m.eksik,2);assert.equal(a.sonra,null);assert.equal(a.satis.p.T.coins,2);
 s.p.T.cards=['1-14'];assert.equal(bak(s).sonra.p.T.coins,3);
 s.lay[14].gone=true;assert.equal(bak(s,{i:14}),null);
 assert.deepEqual(bak(s).acilacak,[9]);assert.equal(bak(s,{i:9}),null);
 assert.equal(bak(s,{i:0}).acik,false);
}
{
 const s=masa('1-22');s.p.T.toks=['OGU2','SOG2'];s.reg.KOG.G=1;
 const a=bak(s),x=a.secenek.find(x=>x.r==='KOG');
 assert.equal(a.secenek.length,7);assert.equal(x.sayi,2);assert.equal(x.savas,1);
 assert.equal(x.sonra.reg.KOG.T,1);assert.equal(bak(a.sonra),null);
 s.p.T.units=0;assert.equal(bak(s).secenek.length,0);
}
{
 const s=masa('1-13');s.p.T.track=13;s.p.G.track=7;
 const n=bak(s).sonra;assert.equal(n.win.by,'yol');assert.equal(yolKonumlari(n).ara,0);
 assert.equal(hedefler(s,'T')[0].kalan,1);
}
{
 const s=masa('3-09');s.p.T.cards=['1-17','1-18','1-19','1-20','3-08'];
 assert.equal(hedefler(s,'T')[1].kalan,1);assert.equal(bak(s).sonra.win.by,'boy');
}
{
 const s=masa('1-22');
 for(const r of REG)if(r!=='KOG')s.reg[r].fT=1;
 assert.equal(hedefler(s,'T')[2].kalan,1);
 assert.equal(bak(s).secenek.find(x=>x.r==='KOG').sonra.win.by,'fetih');
}
console.log(Object.keys(CARDS).length,'kart,',bag,'zincir,',Object.keys(LM).length,'yapı,',secenek,'bölge seçimi ve üç zafer yolu doğrulandı.');
