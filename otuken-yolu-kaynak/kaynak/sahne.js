// Yalnızca gerçekleşmiş hamlelerden sunum olayları üret. Önizlemeler buraya gelmez.
const sunum={hizli:false};
try{sunum.hizli=window.localStorage.getItem('otuken-hizli')==='1'}catch{}
function ittifakKodlari(boy){
 return (Array.isArray(boy)?boy:[boy]).filter(k=>typeof k==='string'&&Object.hasOwn(TOK,k));
}
function ittifakEtkileri([,,bilgi]){
 if(!bilgi||!['G','T'].includes(bilgi.p))return [];
 const {p,n,is}=bilgi;
 return ittifakKodlari(bilgi.k).map(k=>({p,k,n:Number.isSafeInteger(n)&&n>0?n:1,is}));
}
function gecerliYapi(k){return typeof k==='string'&&Object.hasOwn(LM,k)}
function yapiEtkileri([,,bilgi]){
 if(!bilgi?.yapi||!['G','T'].includes(bilgi.p))return [];
 const {k,is,hedef}=bilgi.yapi,{n,p}=bilgi;
 if(!gecerliYapi(k)||!Number.isSafeInteger(n)||n<1)return [];
 if(!['fort','put','coin','track','move','tok','grey','revive'].includes(is))return [];
 const hedefler={move:RN,tok:TOK,grey:CARDS,revive:CARDS}[is];
 if(hedefler&&(typeof hedef!=='string'||!Object.hasOwn(hedefler,hedef)))return [];
 return [{p,k,n,is,hedef}];
}
function odulAdimi(adim){return Number.isInteger(adim)&&Object.hasOwn(BONUS,adim)}
function yolOdulleri([,,bilgi]){
 if(!bilgi?.odul||!['G','T'].includes(bilgi.p))return [];
 const {adim,hedef}=bilgi.odul;
 if(!odulAdimi(adim))return [];
 if(['unit','fort'].includes(BONUS[adim])&&!REG.includes(hedef))return [];
 return [{p:bilgi.p,adim,hedef}];
}
function masaIzleyici(){
 let once=null;
 return function izle(s,sec){
  if(!s){once=null;return {}}
  const a=once,b=once={turn:s.turn,ch:s.ch,win:s.win,sec:sec?.k??sec?.i,
   reg:Object.fromEntries(REG.map(r=>[r,{...s.reg[r]}])),
   log:s.log.map(x=>x[1]),acik:s.lay.map(c=>c.up),eksilen:s.lay.filter(c=>c.gone).length,
   G:{...s.p.G,ittifak:s.p.G.toks.length},T:{...s.p.T,ittifak:s.p.T.toks.length}};
  if(!a||a.win||b.ch<a.ch)return {};
  const e={sec:b.sec!=null&&a.sec!==b.sec};
  // Günlük en fazla 60 kayıt tutar. Ortak son kısmı atla.
  let n=Math.min(a.log.length,b.log.length);
  while(n&&!a.log.slice(-n).every((v,i)=>b.log[i]===v))n--;
  if(!n||n===b.log.length||n<a.log.length&&b.log.length<60)return e;
  const yeni=b.log.slice(n),p=a.turn,o=opp(p);
  const satirlar=s.log.slice(n),etkiler=satirlar.flatMap(ittifakEtkileri),yapilar=satirlar.flatMap(yapiEtkileri);
  const oduller=satirlar.flatMap(yolOdulleri);
  if(oduller.length)e.odul=oduller;
  if(yapilar.length)e.yapi=yapilar;
  if(etkiler.length)e.ittifak=etkiler;
  e.sira=a.turn!==b.turn;e.kart=a.ch!==b.ch||a.eksilen<b.eksilen;
  e.ac=a.ch!==b.ch||b.acik.some((v,i)=>v&&!a.acik[i]);
  e.para=a.G.coins!==b.G.coins||a.T.coins!==b.T.coins;
  e.at=a[p].track!==b[p].track||yeni.some(x=>x.includes('yürüdü.'));
  e.boy=b[p].ittifak>a[p].ittifak;
  for(const r of REG){
   const x=a.reg[r],y=b.reg[r];
   if(y['f'+p]>x['f'+p])e.kale=r;
   if(y['f'+o]<x['f'+o])e.yik=r;
   if(!x[p]&&!x['f'+p]&&(y[p]||y['f'+p]))e.fetih=r;
   if(x[o]>y[o]&&yeni.some(v=>v.startsWith(RN[r]+': çarpışma,')))
    e.savas={r,p,kayip:x[o]-y[o],kalan:y[p]||y[o],taraf:y[p]?p:y[o]?o:''};
  }
  return e;
 };
}
function varlik(q){
 return (q.G||q.fG?'G':'')+(q.T||q.fT?'T':'');
}
function savasBilgisi(e,ucBoyut){
 document.querySelector('.savas-bilgi')?.remove();
 if(!e.savas)return;
 const {r,kayip,kalan,taraf}=e.savas;
 const el=document.createElement('div');
 el.className='savas-bilgi';el.setAttribute('role','status');
 el.textContent=RN[r]+' · Her iki taraf '+kayip+' birlik kaybetti. '+(taraf?SIDE[taraf]+' · '+kalan+' birlik':'Birlik kalmadı.');
 document.getElementById(ucBoyut?'sahne':'har').append(el);
 if(!sunum.hizli&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&el.animate){
  el.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],{delay:ucBoyut?580:140,duration:200,fill:'backwards'});
 }
 setTimeout(()=>el.remove(),sunum.hizli?1350:3000);
}
function sadeSahne(e){
 const r=e.savas?.r||e.fetih||e.yik;
 if(!r||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const g=document.querySelector('#har [data-r="'+r+'"]');
 if(g&&e.savas&&!sunum.hizli&&g.animate){
  // Küçük kılıçlar yalnızca çarpışma sırasında görünür.
  for(const yon of [-1,1]){
   const kilic=document.createElementNS('http://www.w3.org/2000/svg','g');
   kilic.setAttribute('pointer-events','none');
   kilic.innerHTML='<path d="M-7 -46L0 -59L7 -46V9H-7Z" fill="#f9f4d6" stroke="#452317" stroke-width="3"/>'+
    '<path d="M0 -54V8H5V-46Z" fill="#91adbf"/><path d="M0 10V34" stroke="#452317" stroke-width="10"/>'+
    '<path d="M-18 16L-13 8H13L18 16ZM-6 31H6V39H-6Z" fill="'+(yon<0?'#19bfd1':'#f34831')+'" stroke="#49260f" stroke-width="3"/>';
   g.append(kilic);
   const poz=(x,aci,opacity)=>({transform:'translate('+(88+x*yon)+'px,50px) rotate('+(-aci*yon)+'deg)',opacity});
   const a=kilic.animate([poz(96,8,0),poz(48,15,1),poz(0,49,1),poz(7,37,1),poz(0,44,1),poz(14,21,0)],
    {duration:1170,fill:'both',easing:'ease-in-out'});
   a.onfinish=a.oncancel=()=>kilic.remove();
   // Görüş alanı dışındaki SVG animasyonu tarayıcı tarafından duraklatılabilir.
   setTimeout(()=>kilic.remove(),1250);
  }
 }
 if(g&&g.animate)g.animate([{filter:'brightness(1)'},{filter:'brightness(1.65) drop-shadow(0 0 9px #ffc757)'},{filter:'brightness(1)'}],
  {duration:sunum.hizli?210:e.savas?570:760,iterations:e.savas&&!sunum.hizli?2:1});
}
