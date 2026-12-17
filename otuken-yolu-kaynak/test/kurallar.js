// Kural motoru testi: kart verisini karşılaştırır, özel durumları dener, rastgele oyunlar oynatır.
const fs=require('fs'),path=require('path'),mod={exports:{}};new Function('module',fs.readFileSync(path.join(__dirname,'../kaynak/engine.js'),'utf8')+'\n'+'module.exports={SK,RN,ADJ,REG,AL,CARDS,LM,TOK,ROWS,newGame,act,decide,choices,canSkip,cardCost,lmCost,isFree,missing,raceCount,present,races,fortsOn,sellValue,run}')(mod);const E=mod.exports;const assert=require('assert');const ref=require('../veri/kartlar.json');
// 1) veri, referans tabloyla birebir mi
const R={Lindon:'YED',Arnor:'ALT'},RM={LIN:'YED',ARN:'ALT',RHO:'KOG',ENE:'BES',ROH:'ORK',GON:'KAN',MOR:'TAB'},AM={Elfler:'SOG',Cüceler:'KIR',Hobbitler:'BAS',İnsanlar:'OGU',Entler:'KAR',Büyücüler:'KAM'},CM={Gri:'g',Sarı:'s',Mavi:'m',Yeşil:'y',Kırmızı:'k',Mor:'p'};
const ch={};let n=0;const S=x=>[...x].sort().join('');
for(const k of ref.kartlar){const c=E.CARDS[k.id];assert(c,k.id);assert.equal(c.col,CM[k.renk],k.id);assert.equal(S(c.sk),S(k.yetenek),k.id);assert.equal(c.coin,k.para,k.id);
 const e=k.etki;if(e.tip=='yetenek')assert.equal(c.eff,e.mod=='veya'?e.semboller.join('/'):e.semboller.join(''),k.id);if(e.tip=='para')assert.equal(c.eff,e.miktar);if(e.tip=='yol')assert.equal(c.eff,e.adim,k.id);if(e.tip=='irk')assert.equal(c.eff,AM[e.irk],k.id);
 if(e.tip=='birlik')assert.deepEqual(c.eff,[e.adet,...e.bolgeler.map(b=>RM[b])],k.id);if(e.tip=='manevra')assert.equal(S(c.eff),S('h'.repeat(e.hareket)+'b'.repeat(e.birlik_sil)+'p'.repeat(e.rakip_para)),k.id);
 for(const[a,b]of[[k.zincir_ister,c.need],[k.zincir_verir,c.give]]){assert.equal(!!a,!!b,k.id);if(a){if(ch[a])assert.equal(ch[a],b,k.id);ch[a]=b}}n++}
ref.yapilar.forEach(y=>{const l=Object.values(E.LM).find(l=>l.reg==RM[y.bolge]);assert.equal(S(l.sk),S(y.yetenek));assert.equal(l.u,y.birlik)});
console.log('veri eşleşti',n,'zincir',Object.keys(ch).length,new Set(Object.values(ch)).size);
for(const a in E.ADJ)for(const b of E.ADJ[a])assert(E.ADJ[b].includes(a));
assert.equal(Object.values(E.ADJ).flat().length,20);
// 2) özel durumlar
const fr=()=>{const s=E.newGame();return s};
{const s=fr();s.p.G.cards=['2-04','2-07'];assert.equal(E.missing(s,'G','HO'),0);assert.equal(E.missing(s,'G','HG'),1);s.p.G.toks=['SOG3'];assert.equal(E.missing(s,'G','HGB'),0);assert.equal(E.missing(s,'G','OOB'),1)}
{const s=fr();assert.equal(s.turn,'T');assert.equal(s.p.G.coins,3);assert.equal(s.p.T.coins,2);assert.equal(s.lay.filter(c=>c.up).length,12);assert.equal(s.disc.length,3);assert.equal(s.lay.filter((c,i)=>E.isFree(s,i)).length,6)}
const konum=new Function('GOAL',fs.readFileSync(path.join(__dirname,'../kaynak/yol.js'),'utf8')+'\nreturn yolKonumlari;')(14);
// Her oynanabilir konumdan bir adımlık hamle ve 14'ü aşan bir takip kartı.
for(let u=0;u<14;u++)for(let t=0;t<14;t++){
 for(const p of ['G','T']){
  const s=fr();s.p.G.track=u;s.p.T.track=t;s.turn=p;
  const ilk=konum(s);assert.deepEqual(ilk,{ulak:14+u,kara:u+t,ara:14-t});
  s.q=[{k:'track',n:1}];E.run(s);const son=konum(s);
  assert.equal(son.ulak-ilk.ulak,p==='G'?1:0);
  assert.equal(son.kara-ilk.kara,1);
  assert.equal(son.ara,ilk.ara-(p==='T'?1:0));
  assert.equal(son.ara===0,p==='T'&&t===13);
  if(son.ara===0){assert.equal(son.ulak,son.kara);assert.deepEqual(s.win,{p:'T',by:'yol'})}
  if(p==='G'&&u===13)assert.deepEqual(s.win,{p:'G',by:'yol'});
 }
}
for(let u=0;u<14;u++){
 const s=fr();s.p.G.track=u;s.p.T.track=13;s.turn='T';
 s.q=[{k:'track',n:3}];E.run(s);
 assert.equal(s.p.T.track,14);assert.equal(konum(s).kara,14+u);assert.deepEqual(s.win,{p:'T',by:'yol'});
}
console.log('392 yol hamlesi ve 14 çok adımlı yakalama geçti');
const force=(s,id)=>{const i=s.lay.findIndex((c,i)=>E.isFree(s,i));s.lay[i].id=id;return i};
{const s=fr();s.p.T.coins=20;s.p.T.track=1;const i=force(s,'3-04');E.act(s,{t:'play',i});assert.equal(s.p.T.track,4);assert.equal(s.p.T.coins,18);assert.equal(s.turn,'G')} // 20-3+1
{const s=fr();s.p.T.track=8;s.p.T.coins=9;E.act(s,{t:'play',i:force(s,'1-13')});assert.equal(s.turn,'T');assert.equal(s.again,false)} // ek tur
{const s=fr();s.p.T.track=13;E.act(s,{t:'play',i:force(s,'1-13')});assert.deepEqual(s.win,{p:'T',by:'yol'})}
{const s=fr();s.p.T.cards=['1-21'];s.p.T.coins=0;const i=force(s,'2-21');assert(E.cardCost(s,'T','2-21').chain);E.act(s,{t:'play',i});assert.equal(s.q[0].k,'put');s.reg.ORK.G=3;s.p.G.units=10;E.decide(s,'ORK');assert.equal(s.reg.ORK.G,1);assert.equal(s.reg.ORK.T,0);assert.equal(s.p.T.units,13);assert.equal(s.p.G.units,12)}
{const s=fr();s.p.T.cards=['1-17','1-18'];s.p.T.coins=9;E.act(s,{t:'play',i:force(s,'1-19')});assert.equal(s.q[0].k,'tok');assert.equal(s.q[0].c.length,3);assert(!E.canSkip(s));const c=s.q[0].c[0];E.decide(s,c);assert(s.p.T.toks.includes(c));assert.equal(s.stacks[E.TOK[c][0]].length,2)}
{const s=fr();s.p.T.cards=['1-17','1-18','1-19','1-20','3-08'];s.p.T.tri=true;s.p.T.coins=9;E.act(s,{t:'play',i:force(s,'3-09')});assert.deepEqual(s.win,{p:'T',by:'boy'})}
{const s=fr();s.p.T.cards=['1-17','1-18','1-19','1-20'];s.p.T.tri=true;s.p.T.toks=['BAS1'];s.p.T.coins=9;E.act(s,{t:'play',i:force(s,'3-09')});assert.equal(s.win.by,'boy')}
{const s=fr();for(const r of E.REG)if(r!='YED')s.reg[r].T=1;s.reg.ALT.G=0;s.p.T.coins=9;E.act(s,{t:'play',i:force(s,'1-21')});E.decide(s,'YED');assert.deepEqual(s.win,{p:'T',by:'fetih'})}
{const s=fr();s.lmFace=['ERG','DEM','OTA'];s.p.T.coins=30;s.reg.KAN.fT=1;s.p.T.forts=6;assert.equal(E.lmCost(s,'T','ERG').total,7);E.act(s,{t:'lm',k:'ERG'});assert.equal(s.reg.ALT.fT,1);assert.equal(s.reg.ALT.T,0);assert.equal(s.reg.ALT.G,0);assert.equal(s.q[0].k,'move');assert.equal(s.lmFace.length,2);E.decide(s,'TAB>KAN');E.decide(s,'skip');assert.equal(s.turn,'G')}
{const s=fr();s.ch=2;s.p.T.toks=['OGU3'];const i=force(s,'1-01');E.act(s,{t:'sell',i});assert.equal(s.p.T.coins,6)}
// 3) rastgele maçlar
const W={};let tot=0,turns=0;const N=+process.argv[2]||20000;
for(let g=0;g<N;g++){let s=E.newGame(),k=0;
 while(!s.win){if(++k>2000)throw Error('sonsuz');
  if(s.q.length){const c=E.choices(s);if(!c.length&&!E.canSkip(s))throw Error('kilit '+JSON.stringify(s.q[0]));E.decide(s,c.length&&(Math.random()>.05||!E.canSkip(s))?c[Math.random()*c.length|0]:'skip')}
  else{turns++;const P=s.turn,o=[],sell=[];s.lay.forEach((c,i)=>{if(E.isFree(s,i)){assert(c.up);sell.push({t:'sell',i});if(E.cardCost(s,P,c.id).total<=s.p[P].coins)o.push({t:'play',i})}});for(const l of s.lmFace)if(E.lmCost(s,P,l).total<=s.p[P].coins)o.push({t:'lm',k:l});
   const a=o.length&&Math.random()>.15?o:sell;assert(a.length);E.act(s,a[Math.random()*a.length|0])}
  // değişmezler
  for(const p of'GT'){const q=s.p[p];assert(q.coins>=0&&q.units>=0);assert.equal(q.units+E.REG.reduce((a,r)=>a+s.reg[r][p],0),15);assert.equal(q.forts+E.fortsOn(s,p),7)}
  for(const r of E.REG)assert(!(s.reg[r].G&&s.reg[r].T));
  const all=[...s.disc,...s.p.G.cards,...s.p.T.cards,...s.lay.filter(c=>!c.gone).map(c=>c.id),...s.decks[1],...s.decks[2],...s.decks[3]];assert.equal(all.length,69);assert.equal(new Set(all).size,69);
  assert.equal(s.p.G.toks.length+s.p.T.toks.length+Object.values(s.stacks).flat().length,18)}
 const w=(s.win.p||'=')+' '+s.win.by;W[w]=(W[w]||0)+1}
console.log(N,'maç',W,'ort. tur',(turns/N).toFixed(1));
