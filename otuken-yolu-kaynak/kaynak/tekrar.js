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
function filmKapat(){
 if(!film)return;
 const m=film.m;clearTimeout(film.saat);film=null;
 $('oyun').classList.remove('film');$('cik').textContent='Çık';
 sayfa('maclar',m);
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
 if(film&&document.hidden){film.oyna=false;clearTimeout(film.saat);izleyici($('cub'))}
});
