// Salt okunur masa bilgileri. Hamle ve seçimler yalnızca geçici kopyalarda yürütülür.
function bedel(s,p,kart,yapi){
 const c=yapi?lmCost(s,p,yapi):cardCost(s,p,kart);
 const eksik=Math.max(0,c.total-s.p[p].coins);
 return {...c,eksik,tur:c.chain?'zincir':eksik?'yetersiz':c.total?'ucret':'bedava'};
}
function baglar(kart){
 const liste=Object.values(CARDS);
 return {
  once:kart.need?liste.find(c=>c.give===kart.need):null,
  sonra:kart.give?liste.find(c=>c.need===kart.give):null
 };
}
function hedefler(s,p){
 const yol=s.p[p].track,boy=raceCount(s,p),bolge=present(s,p);
 return [
  {ad:'Yol',deger:yol,son:GOAL,kalan:GOAL-yol,birim:'adım',kritik:yol>=GOAL-2},
  {ad:'Boy',deger:boy,son:6,kalan:6-boy,birim:'boy',kritik:boy>=5},
  {ad:'Bölge',deger:bolge,son:7,kalan:7-bolge,birim:'bölge',kritik:bolge>=6}
 ];
}
function secimSonucu(s,kod){
 const p=s.turn,o=opp(p),t=s.q[0],r=kod.split('>').at(-1);
 const sonra=decide(JSON.parse(JSON.stringify(s)),kod);
 const A=s.reg[r],B=sonra.reg[r];
 const sayi=t.k==='put'?Math.min(s.p[p].units,t.n):t.k==='move'?1:0;
 const savas=Math.min(sayi,A[o]);
 const kalan=B[p]?SIDE[p]+' · '+B[p]+' birlik':B[o]?SIDE[o]+' · '+B[o]+' birlik':'Birlik kalmaz';
 return {kod,r,sayi,savas,kalan,sonra};
}
function tahmin(s,sec){
 if(!sec||s.win||s.q.length)return null;
 const {i,k}=sec,p=s.turn,kart=k?null:s.lay[i];
 if(k?!s.lmFace.includes(k):!kart?.up||kart.gone)return null;
 const C=k?LM[k]:CARDS[kart.id],m=bedel(s,p,kart?.id,k);
 const acik=!!k||isFree(s,i);
 const a={p,C,k,i,m,acik,baslik:C.name,acilacak:[],yerler:[],secenek:[],sonra:null,satis:null};
 if(!acik)return a;
 if(!k){
  const g={...s,lay:s.lay.slice()};g.lay[i]={...kart,gone:true};
  // Sadece konumlar. Kapalı kartın adı ve resmi gösterilmez.
  a.acilacak=s.lay.flatMap((c,j)=>!c.gone&&!isFree(s,j)&&isFree(g,j)?[j]:[]);
  a.satis=act(JSON.parse(JSON.stringify(s)),{t:'sell',i});
 }
 if(m.eksik)return a;
 const n=a.sonra=act(JSON.parse(JSON.stringify(s)),k?{t:'lm',k}:{t:'play',i});
 const t=n.q[0];
 if(k)a.yerler.push(C.reg);
 if(t&&['move','put','raze','kill'].includes(t.k)){
  a.secenek=choices(n).map(c=>secimSonucu(n,c));
  const bolgeler=t.k==='move'?a.secenek.map(x=>x.kod.split('>')[0]):a.secenek.map(x=>x.r);
  a.yerler=[...new Set([...a.yerler,...bolgeler])];
 }
 a.ekTur=n.again||(!n.win&&!t&&n.turn===p);
 return a;
}
