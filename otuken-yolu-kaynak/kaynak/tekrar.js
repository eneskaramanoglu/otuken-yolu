// Salt okunur izleyici, masanın normal çizim yolunu kullanır.
function filmAc(m,i=0){
 if(!m||net)return;
 let kare;
 try{kare=macCoz(m.kayit,true).kare}catch{duyuru('Tekrar kaydı açılamadı.');return}
 defter.close();$('son').close();
 if(S)$('cik').click();
 film={m,kare,i,hiz:1,oyna:false};
 net=bot=ders=gunluk=biten=sel=from=me=null;hist=[];names=m.ad;izle(null);
 $('oyun').classList.add('film');$('cik').textContent='İzlemeyi bitir';
 kareyeGit(i);scrollTo(0,0);
}
// Canlı seyirde tek kare tutulur. Sesli sohbet isteğe bağlıdır.
async function seyirAc(kod,i){
 const x=await istek('seyir',{kod,i});
 if(!defter.open||S||sekme!=='lig'||seciliLig!==kod)return;
 if(!okS(x.S)||!x.ad)throw Error('Canlı masa açılamadı.');
 film={canli:true,kod,i,rev:x.rev,top:$('defter-ic').scrollTop,durum:''};
 defter.close();
 net=bot=ders=gunluk=biten=sel=from=me=null;hist=[];names=x.ad;izle(null);
 $('oyun').classList.add('film','seyir');$('cik').textContent='Çık';
 S=x.S;draw();scrollTo(0,0);
 seyirBekle(film);
}
function seyirBekle(f){
 clearTimeout(f.saat);
 if(film===f&&!document.hidden&&!f.son&&!S.win)f.saat=setTimeout(()=>seyirYenile(f),f.durum?4000:1800);
}
async function seyirYenile(f){
 if(film!==f||f.son||S.win||f.mesgul||document.hidden)return;
 clearTimeout(f.saat);f.mesgul=true;
 try{
  const x=await istek('seyir',{kod:f.kod,i:f.i,rev:f.rev});
  if(film!==f)return;
  if(x.son){sohbet.oda(null);f.son=x.son;f.durum='';return seyirCubugu($('cub'))}
  if(x.rev>f.rev){
   if(!okS(x.S))throw Error('Masa okunamadı.');
   S=x.S;f.rev=x.rev;f.durum='';draw();
  }else if(f.durum){f.durum='';seyirCubugu($('cub'))}
 }catch(e){
  if(film!==f)return;
  if([401,403,409].includes(e.durum)){
   $('cik').click();agHatasi(e);return;
  }
  f.durum='Bağlantı bekleniyor…';seyirCubugu($('cub'));
 }finally{
  f.mesgul=false;
  if(film===f)seyirBekle(f);
 }
}
function seyirCubugu(b){
 const f=film,son=f.son||S.win;
 const satir=son?(son.p?names[son.p]+' kazandı':'Berabere'):f.durum||'Sırada @'+names[S.turn];
 const [p,metin]=S.log.at(-1)||[];
 const sonHamle=f.son?'Son görüntü':(p?'@'+names[p]+' · ':'')+(metin||'');
 const etiket=son?'Bitti':f.durum?'Kesildi':'Canlı';
 b.className=son?.p||S.turn;
 if(!$('seyir-don')){
  b.innerHTML='<div class="seyir-ic"><div role="status"></div><button type="button" class="line" id="seyir-don">Fikstüre dön</button></div>';
  $('seyir-don').onclick=()=>$('cik').click();
 }
 b.querySelector('[role=status]').innerHTML='<b class="'+(son||f.durum?'':'yayin-isik')+'">'+etiket+'</b> · '+(f.i+1)+'. maç'+
  '<strong>'+esc(satir)+'</strong><span>'+esc(sonHamle)+'</span>';
}
addEventListener('online',()=>{if(film?.canli)seyirYenile(film)});
function filmKapat(){
 if(!film)return;
 const f=film;clearTimeout(f.saat);film=null;
 $('oyun').classList.remove('film','seyir');$('cik').textContent='Çık';
 if(f.canli){
  seciliLig=f.kod;sayfa('lig');$('defter-ic').scrollTop=f.top;defterYenile();return;
 }
 sayfa('maclar',f.m);
}
function kareyeGit(i){
 if(!film)return;
 const f=film,son=f.kare.length-1;
 clearTimeout(f.saat);
 i=Math.max(0,Math.min(son,i));
 const atla=i!==f.i+1;
 if(atla){izle(null);if(V)V.reset()}
 f.i=i;if(i===son)f.oyna=false;
 S=f.kare[i].s;sel=from=null;draw();
 if(f.oyna)f.saat=setTimeout(()=>kareyeGit(i+1),(olay.savas?2250:1550)/f.hiz);
}
function izleyici(b){
 if(film.canli)return seyirCubugu(b);
 const f=film,n=f.kare.length-1,x=f.kare[f.i];
 b.className=x.p||S.turn;
 const etiket=(x.p?esc(names[x.p])+' · ':'')+esc(x.metin);
 b.innerHTML='<div class="film-ic"><div class="film-ad"><b>Tekrar · '+f.i+'/'+n+'</b><span>'+etiket+'</span></div>'+
  '<input type="range" id="zaman" min="0" max="'+n+'" value="'+f.i+'" aria-label="Hamle numarası">'+
  '<div class="film-tus"><button class="line" data-film="geri" '+(!f.i?'disabled':'')+'>Önceki</button>'+
  '<button class="gold" data-film="oyna">'+(f.oyna?'Duraklat':f.i===n?'Başa dön':'Oynat')+'</button>'+
  '<button class="line" data-film="ileri" '+(f.i===n?'disabled':'')+'>Sonraki</button>'+
  '<button class="line" data-film="hiz" aria-label="Oynatma hızı">'+f.hiz+'×</button></div></div>';
 $('zaman').onpointerdown=()=>{clearTimeout(f.saat);f.oyna=false;b.querySelector('[data-film=oyna]').textContent='Oynat'};
 $('zaman').onchange=e=>{f.oyna=false;kareyeGit(+e.target.value)};
}
$('cub').addEventListener('click',e=>{
 const k=e.target.closest('[data-film]')?.dataset.film;
 if(!film||!k)return;
 const f=film;
 if(k==='hiz'){f.hiz=f.hiz===1?2:f.hiz===2?.5:1;izleyici($('cub'));return}
 if(k==='oyna'){
  if(f.i===f.kare.length-1){f.oyna=true;return kareyeGit(0)}
  f.oyna=!f.oyna;
  if(f.oyna)kareyeGit(f.i+1);else{clearTimeout(f.saat);izleyici($('cub'))}
 }else{f.oyna=false;kareyeGit(f.i+(k==='ileri'?1:-1))}
});
document.addEventListener('visibilitychange',()=>{
 if(film?.canli){
  if(document.hidden)clearTimeout(film.saat);else seyirYenile(film);
  return;
 }
 if(film&&document.hidden){film.oyna=false;clearTimeout(film.saat);izleyici($('cub'))}
});
