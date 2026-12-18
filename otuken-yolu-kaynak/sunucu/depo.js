// Kalıcı dosyalar sadece sunucuya açıktır. Koşullu yazma başka bir cihazın değişikliklerini korur.
const {get,put,head,BlobPreconditionFailedError}=require('@vercel/blob');
const bolum=process.env.VERCEL_ENV==='production'?'oyun-v1':'deneme-v1';
const yol=id=>bolum+'/'+id+'.json';
async function al(id){
 const r=await get(yol(id),{access:'private',useCache:false,headers:{'accept-encoding':'identity'}});
 if(!r)return null;
 const metin=await new Response(r.stream).text();
 return {tag:{etag:r.blob.etag,metin},veri:JSON.parse(metin)};
}
async function yaz(id,veri,tag){
 const metin=JSON.stringify(veri);
 async function kaydet(etag){
  try{
   const r=await put(yol(id),metin,{access:'private',addRandomSuffix:false,contentType:'application/json',
    ...(etag?{ifMatch:etag,allowOverwrite:true}:{allowOverwrite:false})});
   return {etag:r.etag,metin};
  }catch(e){
   if(e instanceof BlobPreconditionFailedError||/already exists|precondition failed/i.test(e.message))return false;
   throw e;
  }
 }
 if(!tag)return kaydet(null);
 if(tag.etag&&!tag.etag.startsWith('W/')){
  const sonuc=await kaydet(tag.etag);
  if(sonuc)return sonuc;
 }
 // CDN bir gösterim etiketi döndürürse kaynağın etiketini al. Başka bir
 // işlem arada içeriği değiştirdiyse eski veriyi asla üzerine yazma.
 const metadata=await head(yol(id));
 if(!metadata.etag||metadata.etag===tag.etag)return false;
 const kontrol=await al(id);
 if(kontrol?.tag.metin!==tag.metin)return false;
 return kaydet(metadata.etag);
}
module.exports={al,yaz,aktif:!!(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID)};
