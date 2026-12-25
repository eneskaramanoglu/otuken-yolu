// Bu dosya derlemede masa arayüzünün kapsamına eklenir.
let bot=null,ders=null,dusun=0;
function bilgisayar(){
 clearTimeout(dusun);
 if(!bot||!S||S.win||S.turn===bot.insan||oyunArada())return;
 const durum=S;
 dusun=setTimeout(()=>{
  if(!bot||S!==durum||S.win||S.turn===bot.insan)return;
  if(document.hidden||document.querySelector('dialog[open]'))return bilgisayar();
  const a=rakipHamlesi(S,bot.z,bot.tarz);
  if(a)go(a,true);
 },sunum.hizli?260:S.q.length?720:1050);
}
function tekBaslat(){
 const insan=$('taraf').value,z=+$('zorluk').value,tarz=$('tarz').value;
 const ad=['','Er','Tarkan','Kağan'][z];
 local({[insan]:profil.ad,[opp(insan)]:ad},null,{insan,z,tarz});
}
function derseGit(i){
 if(i>=dersler.length)return $('cik').click();
 const d=alistirma(i);local({G:'Göktürk',T:'Sen'},d.s,null,d);
 if(d3()){V.setView(d.hedef.k?'genel':'kartlar',true);gz()}
 else $(d.hedef.k?'yap':'diz').scrollIntoView({block:'center'});
}
function dersPaneli(b){
 const [ad,aciklama,id,sonuc,r]=dersler[ders.i],num=ders.i+1;
 const h=ders.hedef,metin='<b>'+num+'/10 · '+ad+'</b>';
 if(ders.bitti){
  b.innerHTML='<div class="ders">'+metin+'<p>'+sonuc+'</p><div class="dg"><button class="line" data-ders="tekrar">Tekrarla</button><button class="gold" data-ders="ileri">'+(num===10?'Eğitimi bitir':'Sonraki adım')+'</button></div></div>';
  return;
 }
 if(S.q.length){
  b.insertAdjacentHTML('afterbegin','<div class="ders">'+metin+(r?' · '+RN[r]+' bölgesini seç.':' · Bir jeton seç.')+'</div>');
  for(const btn of b.querySelectorAll('[data-c],[data-a=gec]'))btn.disabled=!dersIzin(ders,S,{t:'sec',k:btn.dataset.c});
 }else if(!plan){
  b.innerHTML='<div class="ders">'+metin+'<p>'+aciklama+'</p><button class="gold" data-ders="bul">'+(h.k?LM[id]:CARDS[id]).name+' · Seç</button></div>';
 }else{
  b.querySelectorAll('[data-a=oyna],[data-a=sat]').forEach(btn=>btn.disabled=btn.dataset.a!==(ders.i===2?'sat':'oyna'));
  b.querySelector('.plan-ad h2').insertAdjacentText('afterbegin',num+'/10 · ');
 }
}
function uygun(i,k){return !ders||!ders.bitti&&(k?ders.hedef.k===k:ders.hedef.i===i)}
$('ogren').onclick=()=>$('ilk').showModal();
$('ders-basla').onclick=()=>{$('ilk').close();derseGit(0)};
$('tek-basla').onclick=tekBaslat;
$('tek-devam').onclick=()=>{const x=stored(true);if(x)local(x.names,x.S,x.bot,null,x.gunluk)};
$('cub').addEventListener('click',e=>{
 const a=e.target.closest('[data-ders]')?.dataset.ders;
 if(!ders||!a)return;
 if(a==='bul'){sel={...ders.hedef};draw()}
 else derseGit(ders.i+(a==='ileri'?1:0));
});
