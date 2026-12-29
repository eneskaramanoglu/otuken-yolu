function temaSayfasi(){
 return baslik('Masa teması','Seçimin 3B ve sade masalara uygulanır.')+
  '<div class="tema-liste">'+temalar.map(([a,b],i)=>'<button data-def="tema-'+i+'" aria-pressed="'+(temaNo===i)+'">'+temaResmi(i)+'<b>'+(temaNo===i?'✓ ':'')+a+'</b><small>'+b+'</small></button>').join('')+'</div>'+
  baslik('Kart arka yüzü')+'<div class="arka-sec">'+['Kızıl Sancak','Bozkır Atı','Altın Tulga'].map((ad,i)=>
  '<button data-def="sirt-'+i+'" aria-pressed="'+(sirtNo===i)+'">'+ic(['c-yay','c-at','c-tulga'][i])+ad+'</button>').join('')+'</div>';
}
let seciliMac=null;
function sayfa(s='profil',mac=null){
 sekme=s;seciliMac=mac;
 const sayfalar={profil:profilSayfasi,dost:arkadasSayfasi,maclar:maclarSayfasi,masa:temaSayfasi,puan:genelPuan,lig:internetLigi};
 $('defter-nav').innerHTML=Object.entries(basliklar).map(([a,b])=>'<button type="button" data-def="'+a+'" aria-pressed="'+(a===s)+'">'+b+'</button>').join('');
 const icerik=$('defter-ic');
 icerik.innerHTML='<p id="ag-uyari" role="alert" '+(uyari?'':'hidden')+'>'+esc(uyari)+'</p>'+(arsiv.kalici?'':'<p class="soluk">Maçlar bu oturumda kullanılabilir. Tarayıcı depolaması açılamadı.</p>')+
  (mac?ozet(mac):sayfalar[s]());
 if(net&&mac){
  icerik.querySelectorAll('[data-def^="izle-"],[data-def^="an-"]').forEach(b=>b.remove());
  icerik.insertAdjacentHTML('afterbegin','<p class="soluk">Odayı kapattıktan sonra Maçlar bölümünden tekrar izleyebilirsin.</p>');
 }
 $('defter-nav').hidden=!!S;
 if(!defter.open)defter.showModal();
 icerik.scrollTop=0;defter.scrollTop=0;
 dostRozeti();
 if((s==='dost'||s==='lig')&&!mac&&uye)dostYokla(true);
 if(!mac)$('defter-nav').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
$('defter-ac').onclick=async()=>{
 await Promise.all([misafir.arsiv.hazir,hesapHazir]);
 if(S)return;
 if(uye)try{await hesapYenile()}catch(e){agHatasi(e)}
 if(!S)sayfa();
};
$('son').addEventListener('click',e=>{
 if(e.target.closest('[data-ozet]')&&biten)sayfa('maclar',biten);
 if(e.target.closest('[data-lige]'))ligeDon()
});
defter.addEventListener('click',e=>{
 const a=e.target.closest('[data-def]')?.dataset.def;if(!a)return;
 if(Object.hasOwn(basliklar,a))return sayfa(a);
 if(a==='duzen'){$('profil-form').hidden=!$('profil-form').hidden;$('profil-ad').focus();return}
 if(a.startsWith('ozet-'))return sayfa(sekme,arsiv.tum.get(a.slice(5)));
 if(a.startsWith('izle-'))return tekrarGetir(arsiv.tum.get(a.slice(5))||seciliMac);
 if(a.startsWith('an-'))return tekrarGetir(seciliMac,+a.slice(3));
 if(a.startsWith('tema-')||a.startsWith('sirt-')){
  const [k,v]=a.split('-');profil[k]=+v;profilKaydet();
  const pos=$('defter-ic').scrollTop;
  masaSec(profil.tema,profil.sirt);sayfa('masa');
  $('defter-ic').scrollTop=pos;
  defter.querySelector('[data-def="'+a+'"]').focus({preventScroll:true});return;
 }
 if(a.startsWith('esles-'))return esles(+a.slice(6));
 if(a==='lig-bitir'){$('lig-onay').hidden=false;$('lig-onay').scrollIntoView({block:'center'})}
 if(a==='lig-vaz')$('lig-onay').hidden=true;
 if(a==='lig-sil')ligBitir();
});
defter.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='lig-form')return ligKur();
 const ad=$('profil-ad').value.trim();if(!ad)return $('profil-ad').focus();
 profil={...profil,ad,arma:$('profil-arma').value,unvan:$('profil-unvan').value,cerceve:+$('profil-cerceve').value,sancak:+$('profil-sancak').value};
 if(uye)for(const m of arsiv.tum.values())m.sahip=ad;
 profilKaydet();profilGuncelle();sayfa();
});
defter.addEventListener('change',e=>{
 if(e.target.id!=='mac-filtre')return;
 for(const b of defter.querySelectorAll('[data-tur]'))b.hidden=!!e.target.value&&b.dataset.tur!==e.target.value;
 $('filtre-bos').hidden=!!defter.querySelector('[data-tur]:not([hidden])');
});
profilGuncelle();
