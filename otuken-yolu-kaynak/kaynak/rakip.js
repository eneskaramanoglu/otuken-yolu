// Aynı seçenek kümesi hem değerlendirme hem sunucudaki hamle doğrulaması için kullanılır.
function yasalHamleler(s){
 if(s.win)return [];
 if(s.q.length){
  const c=choices(s);
  return (canSkip(s)?[...c,'skip']:c).map(k=>({t:'sec',k}));
 }
 const h=[],p=s.turn;
 s.lay.forEach((c,i)=>{
  if(!c.gone&&c.up&&c.id&&isFree(s,i)){
   if(cardCost(s,p,c.id).total<=s.p[p].coins)h.push({t:'play',i});
   h.push({t:'sell',i});
  }
 });
 for(const k of s.lmFace)if(k&&lmCost(s,p,k).total<=s.p[p].coins)h.push({t:'lm',k});
 return h;
}
function hamleUygula(s,a){return a.t==='sec'?decide(s,a.k):act(s,a)}
function gorunenMasa(s){
 const bos=n=>Array(n).fill(null);
 const goz={...s,log:[],lay:s.lay.map(c=>({x:c.x,r:c.r,up:c.up,gone:c.gone,id:c.up?c.id:null})),
  decks:{1:bos(23),2:bos(23),3:bos(23)},lmDeck:[],stacks:{}};
 // Henüz açılmamış ittifak seçeneklerinin yalnızca sayıları bilinir.
 for(const k of Object.keys(s.stacks))goz.stacks[k]=bos(s.stacks[k].length).fill('?');
 return JSON.parse(JSON.stringify(goz));
}
function rakipHamlesi(s,seviye=2,tarz='denge',rng=Math.random){
 const klon=x=>JSON.parse(JSON.stringify(x)),ilk=gorunenMasa(s),p=ilk.turn;
 const z=+seviye,kat=k=>tarz===k?1.36:1;
 const ilerle=(n,h)=>hamleUygula(klon(n),h);
 function puan(n,a){
  const P=n.p[a],b=raceCount(n,a),r=present(n,a),y=P.track;
  let deger=y*3.1*kat('yol')+b*7.6*kat('boy')+r*(n.ch===3?10:5.6)*kat('kale');
  deger+=Math.min(8,P.coins)*1.16*kat('elci')+Math.min(14,P.coins)*.14;
  deger+=P.toks.length*5.7+fortsOn(n,a)*4.5+(13-P.units)*1.22;
  if(z>1)deger+=Math.max(0,y-10)**2*1.43+(b===5?18:0)+(r===6?18:0);
  for(const id of P.cards){
   const c=CARDS[id];
   if(c.col==='g')deger+=(c.eff.includes('/')?1.52:c.eff.length)*(4-n.ch)*1.48;
   if(z>1&&c.give&&c.ch===n.ch)deger+=1.25*kat('elci');
  }
  return deger;
 }
 function hesap(n){
  if(n.win)return !n.win.p?0:n.win.p===p?10000:-10000;
  const siradaki=n.turn===p?1:-1;
  return puan(n,p)-puan(n,opp(p))+siradaki*(n.q.length?1.8:2.75);
 }
 function sirala(n){
  if(n.win||n.ch!==ilk.ch||n.q[0]?.k==='tok'&&n.q[0].c.includes('?'))return [];
  const yon=n.turn===p?1:-1;
  return yasalHamleler(n).map(h=>{
   const v=ilerle(n,h);
   let puan=hesap(v);
   if(h.t==='play'&&CARDS[n.lay[h.i].id].col==='k'&&v.q[0]?.k==='put')puan+=yon*4;
   if(h.t==='sec'&&h.k==='skip')puan-=yon*.35;
   if(z===1)puan+=rng()*6;
   return {h,v,puan};
  }).sort((a,b)=>yon*(b.puan-a.puan));
 }
 // Tarkan ilk kararın etkisini, Kağan rakibin cevabını ve devam seçeneklerini karşılaştırır.
 function sonuc(x,derinlik,karar){
  const n=x.v;
  if(n.win||n.ch!==ilk.ch)return hesap(n);
  if(n.q.length?karar<=0:derinlik<=0)return x.puan;
  const aday=sirala(n);
  if(!aday.length)return x.puan;
  const puanlar=aday.slice(0,n.q.length?2:3).map(y=>sonuc(y,n.q.length?derinlik:derinlik-1,karar-1));
  return n.turn===p?Math.max(...puanlar):Math.min(...puanlar);
 }
 const hamleler=sirala(ilk);
 if(!hamleler.length)return null;
 if(z===1)return hamleler[rng()<.24?Math.floor(rng()*hamleler.length):0].h;
 for(const x of hamleler){
  if(x.v.win)continue;
  const deger=sonuc(x,z===3?2:0,z===3?3:1);
  x.puan=Math.abs(deger)>9000?deger:.21*x.puan+.79*deger;
  if(z===2&&!x.v.q.length&&x.v.turn!==p&&x.v.ch===ilk.ch){
   const risk=hedefler(x.v,x.v.turn).some(h=>h.kritik);
   if(risk&&sirala(x.v).some(y=>y.v.win?.p===x.v.turn))x.puan-=200;
  }
 }
 return hamleler.sort((a,b)=>b.puan-a.puan)[0].h;
}
