// Maç başına tek kayıt. Oda anahtarı, mikrofon ve bağlantı bilgileri burada tutulmaz.
function macArsivi(ad='otuken-maclar'){
 const tum=new Map(),silinen=new Set();
 let db=null,bekliyor=true;
 const hazir=new Promise(resolve=>{
  function bitir(){bekliyor=false;resolve()}
  try{
   const a=indexedDB.open(ad,1);
   a.onupgradeneeded=()=>a.result.createObjectStore('mac',{keyPath:'id'});
   a.onerror=a.onblocked=bitir;
   a.onsuccess=()=>{
    db=a.result;
    const t=db.transaction('mac').objectStore('mac').getAll();
    t.onerror=bitir;
    t.onsuccess=()=>{
     for(const m of t.result)if(!tum.has(m.id)&&!silinen.has(m.id))tum.set(m.id,m);
     bitir();
    };
   };
  }catch{bitir()}
 });
 const liste=()=>[...tum.values()].sort((a,b)=>b.son-a.son);
 function degistir(id,m){
  if(m){tum.set(id,m);silinen.delete(id)}else{tum.delete(id);silinen.add(id)}
  return hazir.then(()=>new Promise(resolve=>{
   try{
    if(!db)return resolve(false);
    const is=db.transaction('mac','readwrite'),d=is.objectStore('mac');
    if(m)d.put(m);else d.delete(id);
    is.oncomplete=()=>resolve(true);is.onabort=is.onerror=()=>resolve(false);
   }catch{resolve(false)}
  }));
 }
 return {tum,hazir,liste,degistir,get kalici(){return !!db&&!bekliyor}};
}
