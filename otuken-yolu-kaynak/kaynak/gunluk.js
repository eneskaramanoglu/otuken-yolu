// Tekrar verisi sadece başlangıç dizilimi ve onaylanmış kararlardan oluşur.
function macCoz(kayit,kareler=false){
 const kopya=x=>JSON.parse(JSON.stringify(x)),s=kopya(kayit.ilk);
 const bos=()=>({kart:0,satis:0,para:0,yapi:0,birlik:0,ittifak:0,bedava:0,zincir:0,kayip:0});
 const say={G:bos(),T:bos()},anlar={},kare=kareler?[{s:kopya(s),metin:kayit.kismi?'Kaldığın yer':'İlk dağıtım'}]:null;
 const bag={G:{},T:{}};
 let hamle='';
 for(const [i,a] of kayit.adim.entries()){
  const p=s.turn,o=opp(p),P=s.p[p],m=say[p],sec=s.q[0]?.k;
  const eskiPara=P.coins,eskiEr=P.units,eskiRakip=s.p[o].units;
  const id=a.t==='play'||a.t==='sell'?s.lay[a.i].id:sec==='revive'&&a.k!=='skip'?a.k:null;
  let ad='',maliyet=0;
  if(a.t==='sell'){m.satis++;ad=CARDS[id].name+' satıldı'}
  else if(a.t==='lm'){m.yapi++;ad=LM[a.k].name+' kuruldu';maliyet=lmCost(s,p,a.k).total}
  else if(id){
   const c=CARDS[id],u=a.t==='play'?cardCost(s,p,id):{total:0};
   m.kart++;if(!u.total)m.bedava++;if(u.chain)m.zincir++;
   ad=c.name+(u.chain?' · zincir':a.t==='sec'?' · ıskartadan':'');maliyet=u.total;
   if(c.give)bag[p][c.give]=[c.name];
   if(u.chain){
    const yol=[...(bag[p][c.need]||[]),c.name];
    if(c.give)bag[p][c.give]=yol;
    if(yol.length>(anlar.zincir?.n||1))anlar.zincir={p,i:i+1,n:yol.length,ad:yol.join(' → ')};
   }
  }else if(a.k==='skip')ad='Etki geçildi';
  else if(sec==='tok')ad=AL[TOK[a.k][0]]+' · '+TOK[a.k][1];
  else if(sec==='move')ad=a.k.split('>').map(r=>RN[r]).join(' → ');
  else if(sec==='grey')ad=CARDS[a.k].name+' kaldırıldı';
  else if(sec==='race')ad=AL[a.k]+' seçildi';
  else if(sec==='pick')ad=({move:'Hareket',kill:'Birlik kaldırma',rob:'Yarmak eksiltme'})[a.k];
  else ad=RN[a.k]+' · '+({put:'birlik yerleştirme',kill:'birlik kaldırma',raze:'kale yıkma'})[sec];
  if(a.t!=='sec'||id)hamle=ad;
  hamleUygula(s,a);
  const gelir=P.coins-eskiPara+maliyet;
  m.para+=gelir;
  if(gelir>(anlar.gelir?.n||0))anlar.gelir={p,i:i+1,n:gelir,ad:hamle};
  const kayip=sec==='kill'?0:Math.max(0,s.p[o].units-eskiRakip);
  if(kayip){
   const r=a.t==='lm'?LM[a.k].reg:a.k.split('>').at(-1);
   say.G.kayip+=kayip;say.T.kayip+=kayip;
   if(kayip>(anlar.savas?.n||0))anlar.savas={i:i+1,n:kayip,ad:RN[r]};
  }
  m.birlik+=Math.max(0,eskiEr-P.units+kayip);
  if(s.win)anlar.son={i:i+1,p,ad:hamle};
  if(kare)kare.push({s:kopya(s),p,metin:ad+(kayip?' · İki taraf da '+kayip+' birlik kaybetti':'')});
 }
 for(const p of 'GT')Object.assign(say[p],{ittifak:s.p[p].toks.length,yol:s.p[p].track,boy:raceCount(s,p),bolge:present(s,p)});
 return {say,anlar,kare,son:s};
}
const oyunTuru={masa:'Aynı ekran',bot:'Bilgisayar',oda:'Çevrimiçi',kupa:'Turnuva'};
const zaferAdi={yol:'Yol',boy:'Boy',fetih:'Fetih',bolge:'Bölge üstünlüğü'};
const basarimlar=[
 ['Ötüken’in Çağrısı','Göktürk olarak kazan.','i-adim'],
 ['Kara Süvari','Tabgaç olarak ulağı yakala.','c-at'],
 ['Yedi Diyar','Yedi bölgede varlık göstererek kazan.','i-kale'],
 ['Boyların Kağanı','Altı boyla zafer kazan.','a-SOG'],
 ['İpek Yolu Tüccarı','Bir maçta 30 yarmak kazan.','i-yarmak'],
 ['Zincir Ustası','Bir maçta 5 kartı zincirle oyna.','c-kopuz'],
 ['Kale Mimarı','Bir maçta 3 yapı kur.','r-BES'],
 ['Bilge Kağan','Yol, boy ve fetih zaferleri kazan.','c-tulga']
];
const isimAnahtari=x=>x.trim().toLocaleLowerCase('tr');
function oyuncuHesabi(liste,kisi){
 const kazan=new Set(),tur=new Set();
 let mac=0,galip=0,berabere=0;
 for(const m of liste)for(const p of 'GT'){
  if(m.insan&&m.insan!==p||isimAnahtari(m.sahip||m.ad[p])!==isimAnahtari(kisi))continue;
  mac++;
  const s=m.say[p];
  if(!m.win.p)berabere++;
  if(m.win.p===p){
   galip++;tur.add(m.win.by);
   if(p==='G')kazan.add(0);
   if(p==='T'&&m.win.by==='yol')kazan.add(1);
   if(m.win.by==='fetih')kazan.add(2);
   if(m.win.by==='boy')kazan.add(3);
  }
  if(s.para>=30)kazan.add(4);
  if(s.zincir>=5)kazan.add(5);
  if(s.yapi>=3)kazan.add(6);
 }
 if(['yol','boy','fetih'].every(x=>tur.has(x)))kazan.add(7);
 return {mac,galip,berabere,maglup:mac-galip-berabere,kazan};
}
function puanTablosu(liste,oyuncular=[]){
 const satir=new Map();
 function al(ad){
  const id=isimAnahtari(ad);
  if(!satir.has(id))satir.set(id,{ad,mac:0,g:0,b:0,m:0,puan:0});
  return satir.get(id);
 }
 oyuncular.forEach(al);
 for(const x of liste)for(const p of 'GT'){
  if(x.insan&&x.insan!==p)continue;
  const r=al(x.sahip||x.ad[p]);r.mac++;
  if(!x.win.p){r.b++;r.puan++}
  else if(x.win.p===p){r.g++;r.puan+=3}
  else r.m++;
 }
 return [...satir.values()].sort((a,b)=>b.puan-a.puan||b.g-a.g||a.ad.localeCompare(b.ad,'tr'));
}
function fikstur(kisiler){
 const a=kisiler.slice(),ilk=[];
 if(a.length%2)a.push(null);
 for(let j=0;j<a.length-1;j++){
  for(let i=0;i<a.length/2;i++){
   const G=a[i],T=a[a.length-1-i];
   if(G&&T)ilk.push((j+i)%2?{G:T,T:G}:{G,T});
  }
  a.splice(1,0,a.pop());
 }
 return [...ilk,...ilk.map(x=>({G:x.T,T:x.G}))];
}
