// Kalıcı dosyalar sadece sunucuya açıktır. Koşullu yazma başka bir cihazın değişikliklerini korur.
const {get,put,BlobPreconditionFailedError}=require('@vercel/blob');
const bolum=process.env.VERCEL_ENV==='production'?'oyun-v1':'deneme-v1';
const yol=id=>bolum+'/'+id+'.json';
async function al(id){
 const r=await get(yol(id),{access:'private',useCache:false});
 if(!r)return null;
 return {tag:r.blob.etag,veri:await new Response(r.stream).json()};
}
async function yaz(id,veri,tag){
 try{
  const r=await put(yol(id),JSON.stringify(veri),{access:'private',addRandomSuffix:false,contentType:'application/json',
   ...(tag?{ifMatch:tag,allowOverwrite:true}:{allowOverwrite:false})});
  return r.etag;
 }catch(e){
  if(e instanceof BlobPreconditionFailedError||/already exists|precondition failed/i.test(e.message))return false;
  throw e;
 }
}
module.exports={al,yaz,aktif:!!(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID)};
