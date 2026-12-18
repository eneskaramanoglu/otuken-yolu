// Aynı cihazdaki çift devreli turnuva, maçın kendi kurallarına müdahale etmez.
const ligAnahtar=id=>'otuken-fikstur-'+id;
function ligKaydiSil(id){try{localStorage.removeItem(ligAnahtar(id))}catch{}}
function ligKaydi(id){
 try{return JSON.parse(localStorage.getItem(ligAnahtar(id)))}catch{return null}
}
function ligSkor(i){return arsiv.liste().find(m=>m.eslesme===lig.id+'-'+i)}
function ligSayfasi(){
 if(!lig)return baslik('Yeni turnuva','Aynı cihazda 2–8 oyuncuyla çift devreli lig. Herkes bir kez Göktürk, bir kez Tabgaç olarak her rakibiyle karşılaşır.')+
 '<form id="lig-form"><label>Turnuva adı<input id="lig-ad" maxlength="36" required value="Ötüken Kupası"></label>'+
 '<label>Oyuncular · Her satıra bir ad<textarea id="lig-kisi" rows="5" maxlength="150" required placeholder="Oyuncuları ekle">'+esc(profil.ad)+'\n</textarea></label>'+
 '<p class="soluk">Galibiyet 3, beraberlik 1 puan. Bu puanlar yalnızca sıralama için kullanılır.</p><p id="lig-uyari" role="alert"></p><button class="gold">Fikstürü oluştur</button></form>';
 const maclar=lig.f.map((_,i)=>ligSkor(i)),bitenler=maclar.filter(Boolean);
 const bitti=bitenler.length===maclar.length;
 const tablo=puanTablosu(bitenler,lig.adlar);
 const lider=tablo.filter(x=>x.puan===tablo[0].puan&&x.g===tablo[0].g);
 return '<div class="ozet-ust"><div><h3>'+esc(lig.ad)+'</h3><small>'+bitenler.length+' / '+maclar.length+' maç tamamlandı</small></div>'+tus('lig-bitir',bitti?'Yeni turnuva':'Turnuvayı sonlandır')+'</div>'+
 (bitti?'<div class="sampiyon">'+(lider.length===1?'Şampiyon':'Ortak şampiyonlar')+' · '+lider.map(x=>esc(x.ad)).join(', ')+'</div>':'')+
 puan(bitenler,lig.adlar)+baslik('Fikstür','Soldaki oyuncu Göktürk, sağdaki oyuncu Tabgaç olarak oynar.')+
 lig.f.map((x,i)=>{
  const m=maclar[i],varMi=ligKaydi(lig.id+'-'+i);
  return '<div class="an"><span><b>'+(i+1)+'. '+esc(x.G)+' · '+esc(x.T)+'</b>'+(m?'<small>'+galip(m)+'</small>':'')+'</span>'+
   (m?tus('ozet-'+m.id,'Özet'):tus('esles-'+i,varMi?'Devam et':'Oyna','gold'))+'</div>';
 }).join('')+'<div id="lig-onay" hidden><p>Fikstür ve yarım kalan turnuva oyunları kaldırılacak. Biten maçlar geçmişte kalacak.</p><div class="dg">'+tus('lig-vaz','Vazgeç')+tus('lig-sil','Sonlandır','gold')+'</div></div>';
}
function ligKur(){
 const ad=$('lig-ad').value.trim(),adlar=$('lig-kisi').value.split('\n').map(x=>x.trim()).filter(Boolean);
 if(!ad||adlar.length<2||adlar.length>8||adlar.some(x=>x.length>16)||new Set(adlar.map(isimAnahtari)).size!==adlar.length){
  $('lig-uyari').textContent='Turnuvaya bir ad ver ve her biri en fazla 16 karakter olan 2–8 farklı oyuncu ekle.';return;
 }
 lig={id:kimlikUret(),ad,adlar,f:fikstur(adlar)};
 sakla('lig',lig);sayfa('lig');
}
function esles(i){
 const id=lig.id+'-'+i,kaldigi=ligKaydi(id);
 if(ligSkor(i)||!lig.f[i])return;
 defter.close();
 local(lig.f[i],kaldigi?.S,null,null,kaldigi?.gunluk,id);
}
function ligBitir(){
 for(let i=0;i<lig.f.length;i++)ligKaydiSil(lig.id+'-'+i);
 lig=null;sakla('lig',null);sayfa('lig');
}
