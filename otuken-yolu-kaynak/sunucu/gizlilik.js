// Yalnız işlem sahibinin kimliği ve sabit önekler kullanılır.
// Tarayıcıdan gelen dosya yolu, oda kodu veya rakip adı kabul edilmez.
async function gizlilikTalebi(b,q){
 gerekli(typeof b.eposta==='string'&&b.eposta.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.eposta),'Geçerli bir yanıt adresi yaz.');
 gerekli(typeof b.metin==='string'&&b.metin.trim().length>=10&&b.metin.length<=1600,'Talebini 10–1600 karakterle anlat.');
 await sinir(q,'gizlilik',5);
 const no=rastgele(10);
 gerekli(await depo.yaz('gizlilik/'+no,{t:Date.now(),eposta:b.eposta,metin:b.metin.trim()}),'Talep kaydedilemedi.',503);
 return {no};
}
async function toplu(isler,fn){
 // Silme sırasında aynı anda az sayıda özel dosya aç.
 for(let i=0;i<isler.length;i+=6)await Promise.all(isler.slice(i,i+6).map(fn));
}
async function dosyaKaldir(k){
 const x=await depo.al(k);
 if(x)await depo.sil(k,x.tag);
}
async function ligdenAyir(k,id){
 const x=await depo.al(k);
 if(!x?.veri.adlar.includes(id))return;
 const lig=x.veri;
 // Lig izleme ve ses bağlantıları kısa ömürlüdür. Önce erişimi kes.
 await toplu(lig.f.map((_,i)=>i),async i=>{
  if(!lig.f[i].oda)return;
  const alan='ligses:'+lig.kod+':'+i+':';
  for(const key of [alan+'-mac',alan+id,'seyir:'+id+':'+lig.kod+':'+i])
   await c().set(key,null,{ttl:1,name:'ligses'});
 });
 if(lig.adlar.every(ad=>ad===id||!adGecerli(ad))){
  await depo.sil(k,x.tag);return;
 }
 await guncelle(k,l=>{
  if(!l?.adlar.includes(id))return;
  const etiket='Ayrıldı '+(l.adlar.indexOf(id)+1);
  if(l.kurucu===id){
   l.kurucu=l.adlar.find(ad=>ad!==id&&adGecerli(ad));
   l.ad='Ötüken Kupası';
  }
  if(!l.f.length)l.adlar=l.adlar.filter(ad=>ad!==id);
  else{
   l.adlar=l.adlar.map(ad=>ad===id?etiket:ad);
   for(const f of l.f)for(const p of ['G','T'])if(f[p]===id){
    f[p]=etiket;delete f.oda;
    if(!f.win)f.iptal=true;
   }
  }
  return l;
 });
}
async function odayiKaldir(k,id){
 const kod=k.slice('odalar/'.length);
 await sira(kod,async()=>{
  const x=await depo.al(k);
  if(!x||!koltuk(x.veri,'@'+id))return;
  const d=x.veri;
  // Sunucuda kalıcı odayı kaldırmadan önce diğer oyuncunun dönüş bağlantısını temizle.
  for(const t of Object.values(d.seats)){
   if(!uyeMi(t)||t==='@'+id)continue;
   const ad=t.slice(1),u=await getir(anahtar(ad));
   if(u&&!u.siliniyor&&u.odalar.includes(kod))await guncelle(anahtar(ad),v=>{
    v.odalar=v.odalar.filter(oda=>oda!==kod);return v;
   });
  }
  for(const key of ['o:'+kod,'r:'+kod])await c().set(key,null,{ttl:1,name:'oda'});
  await depo.sil(k,x.tag);
 });
}
async function ortakArsiv(k,id){
 if(k==='arsiv/'+id)return;
 await guncelle(k,x=>{
  if(!x)return;
  let degisti=false;
  for(const m of x.maclar){
   if(!m.dogrulandi)continue;
   const rakip=opp(m.insan);
   if(m.ad[rakip]===id){m.ad[rakip]='Ayrılan oyuncu';degisti=true}
  }
  if(degisti)return x;
 });
}
async function hesapSil(b,q,s){
 const id=yazi(b.id,40).toLowerCase();
 gerekli(adGecerli(id)&&b.onay==='SİL'&&typeof b.parola==='string'&&b.parola.length>=12&&b.parola.length<=128,
  'Kullanıcı adı, parola ve kalıcı silme onayı gerekiyor.');
 if(b.sahip!==undefined)gerekli(b.sahip===id,'Yalnızca kendi hesabını silebilirsin.',403);
 await sinir(q,'sil',8);
 return sira('sil:'+id,async()=>{
  const k=anahtar(id),x=await depo.al(k),u=x?.veri;
  const hash=await parola(b.parola,u?.tuz||rastgele(16));
  gerekli(u&&timingSafeEqual(hash,Buffer.from(u.ozet,'hex')),'Kullanıcı adı veya parola hatalı.',403);
  // Parola doğrulaması web sayfasında oturum açmadan da yapılabilir.
  // Kesintide yalnız doğrulama bilgisi ve geçersiz kılınacak oturum özetleri kalır.
  if(!u.siliniyor){
   const kilit={siliniyor:true,tuz:u.tuz,ozet:u.ozet,izin:[],eski:u.izin.map(a=>a.h)};
   gerekli(await depo.yaz(k,kilit,x.tag),'Hesap güncellendi. Yeniden dene.',409);
  }
  const kilit=await depo.al(k);
  gerekli(kilit?.veri.siliniyor&&kilit.veri.ozet===u.ozet,'Hesap işlemi sona erdi.',409);
  try{
   for(const h of kilit.veri.eski)await c().set('oturum:'+h,'',{ttl:30,name:'oturum'});
   await c().set(canliAnahtar(id),[],{ttl:1,name:'oyuncu'});
   await c().set('cagri:'+id,false,{ttl:1,name:'cagri'});
   await bagDegistir(l=>{
    let degisti=false;
    for(let i=l.length-1;i>=0;i--)if(karsi(l[i],id)){l.splice(i,1);degisti=true}
    return degisti;
   });
   await guncelle('derece',d=>{
    if(!d?.liste.some(e=>e.ad===id))return;
    d.liste=d.liste.filter(e=>e.ad!==id);return d;
   });
   // Üyede yalnız son 12 oda ve 30 lig tutulduğundan tüm dizini tara.
   for(const [prefix,fn] of [['odalar/',odayiKaldir],['lig/',ligdenAyir],['arsiv/',ortakArsiv],['tekrar/'+id+'/',dosyaKaldir]]){
    await toplu(await depo.liste(prefix),path=>fn(path,id));
   }
   await dosyaKaldir('arsiv/'+id);
   // Eski cihazların veya ortak kayıtların yeni bir hesaba bağlanmasını engelle.
   const rezerv='ayrilan/'+ozetle(id);
   if(!await getir(rezerv))gerekli(await depo.yaz(rezerv,{kapali:true}),'Tekrar dene.',409);
   await depo.sil(k,kilit.tag);
  }catch{
   hesapHata('Hesap kapatıldı ancak temizlik tamamlanamadı. Aynı bilgilerle silme işlemini yeniden başlat.',503);
  }
  if((q.headers.cookie||'').includes('__Host-otuken='+id+'.'))cerez(s,'');
  return {silindi:true};
 });
}
