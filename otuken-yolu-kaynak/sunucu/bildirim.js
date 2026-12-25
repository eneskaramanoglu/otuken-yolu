// Üretim kimliği kısa ömürlüdür. Hizmet hesabının tek izni cloudmessaging.messages.create.
const fcmProje='otuken-yolu-enes-2026',fcmTurler=['istek','davet','lig'];
let fcmOturum,fcmBekleyen;
async function fcmYetki(){
 if(fcmOturum?.son>Date.now()+60000)return fcmOturum.bilet;
 if(fcmBekleyen)return fcmBekleyen;
 fcmBekleyen=(async()=>{
  if(process.env.VERCEL_ENV!=='production')throw Error('Üretim dışında bildirim kapalı');
  const oidc=globalThis[Symbol.for('@vercel/request-context')]?.get?.()?.headers?.['x-vercel-oidc-token']||process.env.VERCEL_OIDC_TOKEN;
  if(!oidc)throw Error('Vercel OIDC etkin değil');
  async function al(url,body,bilet){
   const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...(bilet?{Authorization:'Bearer '+bilet}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(4000)});
   if(!r.ok)throw Error('FCM yetkilendirme '+new URL(url).hostname+' '+r.status);
   return r.json();
  }
  const tur='urn:ietf:params:oauth:token-type:';
  const x=await al('https://sts.googleapis.com/v1/token',{
   audience:'//iam.googleapis.com/projects/890161182486/locations/global/workloadIdentityPools/otuken-vercel/providers/production',
   grantType:'urn:ietf:params:oauth:grant-type:token-exchange',requestedTokenType:tur+'access_token',
   scope:'https://www.googleapis.com/auth/cloud-platform',subjectTokenType:tur+'jwt',subjectToken:oidc
  });
  const y=await al('https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/otuken-bildirim@'+fcmProje+'.iam.gserviceaccount.com:generateAccessToken',
   {scope:['https://www.googleapis.com/auth/firebase.messaging'],lifetime:'1800s'},x.access_token);
  fcmOturum={bilet:y.accessToken,son:Date.parse(y.expireTime)};
  return fcmOturum.bilet;
 })();
 try{return await fcmBekleyen}finally{fcmBekleyen=null}
}
async function fcmIlet(message,validateOnly=false){
 const bilet=await fcmYetki();
 return fetch('https://fcm.googleapis.com/v1/projects/'+fcmProje+'/messages:send',{
  method:'POST',headers:{Authorization:'Bearer '+bilet,'Content-Type':'application/json'},
  body:JSON.stringify({validateOnly,message}),signal:AbortSignal.timeout(4000)
 });
}
let sonKontrol=0;
async function fcmKontrol(q){
 // Hiçbir cihaza teslim edilmeyen yapılandırma denetimi.
 if(sonKontrol>Date.now())return {hazir:true};
 await sinir(q,'fcmKontrol',5);
 try{
  const r=await fcmIlet({topic:'otuken-kontrol',data:{tur:'kontrol'}},true);
  if(!r.ok)throw Error('FCM doğrulama '+r.status);
  sonKontrol=Date.now()+300000;return {hazir:true};
 }catch(e){console.warn('Bildirim denetimi',e.message);return {hazir:false}}
}
function fcmHedefleri(u,tur){
 const hedef=new Set();
 for(const x of u?.izin||[])if(x.son>Date.now()&&x.bildirim?.[tur])hedef.add(x.bildirim.adres);
 return [...hedef];
}
async function bildirimAyari(b,kim,q){
 await sinir(q,'bildirim',60);
 const acik=fcmTurler.some(k=>b[k]===true);
 if(acik)gerekli(typeof b.adres==='string'&&/^[a-zA-Z0-9_:.-]{60,4096}$/.test(b.adres),'Bildirim adresi geçersiz.');
 const u=await guncelle(anahtar(kim.id),v=>{
  const x=v.izin.find(s=>s.h===kim.h&&s.son>Date.now());if(!x)girisGerek();
  if(acik){
   for(const i of v.izin)if(i.bildirim?.adres===b.adres)delete i.bildirim;
   x.bildirim={adres:b.adres,...Object.fromEntries(fcmTurler.map(k=>[k,b[k]===true]))};
  }else if(x.bildirim)delete x.bildirim;
  else return;
  return v;
 });
 await c().set('cagri:'+kim.id,fcmHedefleri(u,'davet').length>0,{ttl:90,name:'cagri'});
 return {ok:true};
}
async function bildirimAlir(id){
 const k='cagri:'+id,once=await c().get(k);
 if(typeof once==='boolean')return once;
 const varMi=fcmHedefleri(await getir(anahtar(id)),'davet').length>0;
 await c().set(k,varMi,{ttl:90,name:'cagri'});return varMi;
}
async function haberVer(hedef,tur,no,baslik,metin,lig='',son=Date.now()+86400000){
 // Sadece kesinleşmiş sosyal işlemler çağırır. Gönderim hatası işlemi geri almaz.
 try{
  const adresler=fcmHedefleri(await getir(anahtar(hedef)),tur);
  const ttl=Math.floor((son-Date.now())/1000);
  if(ttl<1||!adresler.length)return;
  const gecersiz=new Set();
  await Promise.allSettled(adresler.map(async token=>{
   const r=await fcmIlet({token,data:{tur,hedef,no,baslik,metin,lig},
    android:{priority:'HIGH',ttl:ttl+'s',restrictedPackageName:'com.eneskaramanoglu.otukenyolu'}});
   if(r.ok)return;
   const hata=await r.json().catch(()=>null);
   if(hata?.error?.details?.some(x=>x.errorCode==='UNREGISTERED'))gecersiz.add(token);
   else console.warn('FCM iletim durumu',r.status);
  }));
  if(gecersiz.size){
   const u=await guncelle(anahtar(hedef),v=>{
    for(const s of v.izin)if(gecersiz.has(s.bildirim?.adres))delete s.bildirim;
    return v;
   });
   await c().set('cagri:'+hedef,fcmHedefleri(u,'davet').length>0,{ttl:90,name:'cagri'});
  }
 }catch{console.warn('Bildirim iletilemedi')}
}
async function fiksturBildir(lig){
 await Promise.allSettled(lig.adlar.map(id=>{
  const maclar=lig.f.filter(x=>x.G===id||x.T===id),ilk=maclar[0];
  if(!ilk)return;
  const rakip=ilk.G===id?ilk.T:ilk.G;
  return haberVer(id,'lig',lig.kod,'Turnuva eşleşmelerin hazır',lig.ad+' · İlk rakibin @'+rakip+'. Fikstürde '+maclar.length+' maçın var.',lig.kod);
 }));
}
