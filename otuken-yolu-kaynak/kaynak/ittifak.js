// Hamle günlüğü, karar çubuğu ve masa aynı boy işaretlerini kullanır.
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
let boyZaman,sonEtkiler=[];
function ittifakTemizle(){
 clearTimeout(boyZaman);sonEtkiler=[];
 $('boy-duyuru').replaceChildren();
}
function ittifakSonucu(){
 return ittifakRozetleri(sonEtkiler.filter(e=>e.p===S.win.p));
}
function ittifakGoster(etkiler){
 if(!etkiler?.length)return;
 if(S.win)sonEtkiler=etkiler;
 const d=$('boy-duyuru');
 clearTimeout(boyZaman);
 // Toplu gelen hamlelerin tamamı günlükte kalır. Masada son üç etkiyi göster.
 const son=etkiler.slice(-3);
 d.innerHTML=son.map(e=>{
  const {p,k}=e,a=TOK[k][0];
  for(const panel of [$('m'+p),$('o'+p)]){
   panel.querySelector('[data-boy="'+a+'"]')?.classList.add('boy-parla');
   panel.querySelector('[data-jeton="'+k+'"]')?.classList.add('boy-parla');
  }
  return `<div class="boy-haber ${p}"><span>${ic('a-'+a)}</span><div><small><b>${esc(names[p])}</b> · ${AL[a]}</small><strong>${ittifakMetni(e)}</strong></div></div>`;
 }).join('');
 boyZaman=setTimeout(()=>d.replaceChildren(),(sunum.hizli?1550:2700)+450*(son.length-1));
}
