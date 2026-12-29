// Hamle günlüğü, karar çubuğu ve masa aynı boy, yapı ve yol ödülü işaretlerini kullanır.
function ittifakMetni({k,n,is}){
 switch(k){
  case 'SOG1':case 'KIR2':case 'KAR1':return 'Ek tur';
  case 'SOG2':return 'Serbest yerleşim';
  case 'SOG3':return 'Eksik yetenek karşılandı';
  case 'KIR1':return n+' yarmak tasarruf';
  case 'KIR3':return '+1 hareket';
  case 'BAS1':return 'Kartal tamgası · +1 boy';
  case 'BAS2':case 'OGU2':case 'KAM2':return '+1 birlik';
  case 'BAS3':case 'OGU3':return '+'+n+' yarmak';
  case 'OGU1':case 'KAM1':return 'Yolda +'+n+' adım';
  case 'KAR2':return 'Düşman kalesi yıkıldı';
  case 'KAR3':return is==='rob'?'Rakip −1 yarmak':is==='kill'?'Rakip −1 birlik':'+1 hareket';
  case 'KAM3':return 'Iskartadan bedava kart';
 }
}
function ittifakAdi(k){
 const a=TOK[k][0];
 return ic('a-'+a)+AL[a];
}
function ittifakSecimi(boy){
 return ittifakKodlari(boy).map(k=>` <span class="boy-rozet" title="${esc(TOK[k][1])}">${ittifakAdi(k)}</span>`).join('');
}
function ittifakRozetleri(etkiler){
 return etkiler.map(e=>` <span class="boy-rozet ${e.p}" title="${esc(TOK[e.k][1])}">${ittifakAdi(e.k)} · ${ittifakMetni(e)}</span>`).join('');
}
function yapiMetni({k,n,is,hedef}){
 switch(is){
  case 'fort':return RN[LM[k].reg]+' · +1 kale';
  case 'put':return '+'+n+' birlik';
  case 'coin':return '+'+n+' yarmak';
  case 'track':return 'Yolda +'+n+' adım';
  case 'move':return '1 hareket → '+RN[hedef];
  case 'tok':return AL[TOK[hedef][0]]+' jetonu alındı';
  case 'grey':return 'Rakip '+CARDS[hedef].name+' kartını attı';
  case 'revive':return CARDS[hedef].name+' bedava oynandı';
 }
}
function yapiRozeti(k,metin=''){
 if(!gecerliYapi(k))return '';
 return ` <span class="boy-rozet yapi-rozet">${ic('i-kale')}${LM[k].name}${metin?' · '+metin:''}</span>`;
}
function odulMetni({adim,hedef}){
 switch(BONUS[adim]){
  case 'coin':return '+1 yarmak';
  case 'unit':return RN[hedef]+' · +1 birlik';
  case 'again':return 'Ek tur';
  case 'fort':return RN[hedef]+' · Düşman kalesi yıkıldı';
 }
}
function odulRozeti(adim,metin=''){
 if(!odulAdimi(adim))return '';
 return ` <span class="boy-rozet yol-rozet">${ic(ODUL_SIMGE[BONUS[adim]])}Yol ödülü · ${adim}. adım${metin?' · '+metin:''}</span>`;
}
function odulIsareti(e){
 $('yol-pulu')?.remove();
 if(!e){V?.odulGoster();return}
 const n=odulTasi(S,e);
 if(d3()){V.odulGoster(n,e);yolVurgusu(n,e);return}
 $('hat').insertAdjacentHTML('beforeend',`<span id="yol-pulu" class="${e.p}" style="left:${100*n/(2*GOAL)}%" aria-hidden="true">${ic(ODUL_SIMGE[BONUS[e.adim]])}</span>`);
}
function etkiRozetleri(boylar,yapilar,oduller){
 const anahtarlar=new Set(yapilar.map(e=>e.k));
 return [...anahtarlar].map(k=>yapiRozeti(k,yapilar.filter(e=>e.k===k).map(yapiMetni).join(' · '))).join('')+ittifakRozetleri(boylar)+
  oduller.map(e=>odulRozeti(e.adim,odulMetni(e))).join('');
}
let boyZaman,sonEtkiler='',yapiResmi;
function etkiTemizle(){
 clearTimeout(boyZaman);sonEtkiler='';
 $('boy-duyuru').replaceChildren();odulIsareti();
}
function yapiSimge(k){
 const i=Object.keys(LM).indexOf(k);
 if(!yapiResmi)yapiResmi=loadImage('susleme','yapilar').then(im=>{
  const d=$('boy-duyuru');
  d.style.setProperty('--yapi-resmi','url('+im.src+')');
  d.classList.add('resimli');
 }).catch(()=>{yapiResmi=null});
 return `<span class="yapi-simge" style="--x:${(i%4)*100/3}%;--y:${Math.floor(i/4)*100}%" aria-hidden="true">${ic('i-kale')}</span>`;
}
function etkiGoster({ittifak=[],yapi=[],odul=[]}){
 if(!ittifak.length&&!yapi.length&&!odul.length)return;
 if(S.win)sonEtkiler=etkiRozetleri(ittifak.filter(e=>e.p===S.win.p),yapi.filter(e=>e.p===S.win.p),odul.filter(e=>e.p===S.win.p));
 const d=$('boy-duyuru'),gruplar=new Map();
 clearTimeout(boyZaman);
 // Aynı yapının eşzamanlı kazanımları tek habere sığar. Günlükte her biri ayrı kalır.
 function ekle(p,k,ad,simge,metin,kale=false){
  const anahtar=p+'-'+k;
  if(!gruplar.has(anahtar))gruplar.set(anahtar,{p,ad,simge,satir:[],kale:''});
  const grup=gruplar.get(anahtar);
  if(kale)grup.kale=metin;
  else grup.satir.push(metin);
 }
 for(const e of yapi){
  const {p,k}=e;
  $('o'+p).querySelector('[data-kurulu="'+k+'"]')?.classList.add('boy-parla');
  if(e.is==='fort')$('m'+p).querySelector('.m2 .ilerleme:last-child')?.classList.add('boy-parla');
  ekle(p,k,LM[k].name,yapiSimge(k),yapiMetni(e),e.is==='fort');
 }
 for(const e of ittifak){
  const {p,k}=e,a=TOK[k][0];
  for(const panel of [$('m'+p),$('o'+p)]){
   panel.querySelector('[data-boy="'+a+'"]')?.classList.add('boy-parla');
   panel.querySelector('[data-jeton="'+k+'"]')?.classList.add('boy-parla');
  }
  ekle(p,a,AL[a],'<span>'+ic('a-'+a)+'</span>',ittifakMetni(e));
 }
 for(const e of odul){
  const {p,adim}=e;
  for(const panel of [$('m'+p),$('o'+p)])panel.querySelector('.ilerleme')?.classList.add('boy-parla');
  const simge='<span class="odul-simge">'+ic(ODUL_SIMGE[BONUS[adim]])+'</span>';
  ekle(p,'yol-'+adim,'Yol ödülü · '+adim+'. adım',simge,odulMetni(e));
 }
 odulIsareti(odul.at(-1));
 const son=[...gruplar.values()].slice(-4);
 d.innerHTML=son.map(({p,ad,simge,satir,kale})=>
  `<div class="boy-haber ${p}">${simge}<div><small><b>${esc(names[p])}</b> · ${ad}</small><strong>${[kale,satir.join(' · ')].filter(Boolean).join('<br>')}</strong></div></div>`
 ).join('');
 boyZaman=setTimeout(()=>{d.replaceChildren();odulIsareti()},(sunum.hizli?1550:2700)+450*(son.length-1));
}
