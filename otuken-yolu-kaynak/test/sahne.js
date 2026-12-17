// Görsel ve işitsel olaylar karar vermeden, yalnızca kesinleşen durumdan türetilir.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const kaynak=['engine','sahne'].map(k=>fs.readFileSync(path.join(__dirname,'../kaynak/'+k+'.js'),'utf8')).join('\n');
const {newGame,act,decide,masaIzleyici,varlik}=new Function(kaynak+'\nreturn {newGame,act,decide,masaIzleyici,varlik}')();
const kopya=s=>JSON.parse(JSON.stringify(s));
function oku(izle,s,sec){
 const once=kopya(s),e=izle(s,sec);assert.deepEqual(s,once);return e;
}
for(const [g,t,fG,kalan,taraf,bolge] of [[2,3,1,1,'T','GT'],[2,2,0,0,'',''],[3,1,0,2,'G','G'],[1,2,0,1,'T','T']]){
 const s=newGame(),izle=masaIzleyici();
 Object.assign(s.reg.ORK,{G:g,fG});s.q=[{k:'put',n:t,o:['ORK']}];
 oku(izle,s);decide(s,'ORK');
 const e=oku(izle,s);
 assert.deepEqual(e.savas,{r:'ORK',p:'T',kayip:Math.min(g,t),kalan,taraf});
 assert.equal(varlik(s.reg.ORK),bolge);
 assert.equal(oku(izle,kopya(s)).savas,undefined);
}
{
 const s=newGame(),izle=masaIzleyici();s.lay[15].id='1-22';
 oku(izle,s);assert.deepEqual(oku(izle,s,{i:15}),{sec:true});
 assert.equal(oku(izle,s,{i:15}).sec,false);
 act(s,{t:'play',i:15});assert.equal(oku(izle,s).kart,true);
 decide(s,'BES');assert.equal(oku(izle,s).fetih,'BES');
 oku(izle,null);assert.deepEqual(oku(izle,s),{});
}
{
 const s=newGame(),izle=masaIzleyici();
 s.log=Array.from({length:60},(_,i)=>[null,String(i)]);
 s.q=[{k:'kill'}];oku(izle,s);decide(s,'ALT');
 assert.equal(oku(izle,s).savas,undefined);
 s.q=[{k:'put',n:1,o:['ALT']}];s.turn='T';oku(izle,s);decide(s,'ALT');
 assert.equal(oku(izle,s).savas.kayip,1);
}
{
 const s=newGame(),izle=masaIzleyici();
 s.lmFace=['OTA'];s.p.T.coins=20;oku(izle,s);act(s,{t:'lm',k:'OTA'});
 const e=oku(izle,s);assert.equal(e.kale,'ORK');assert.equal(e.para,true);
 s.q=[{k:'raze'}];s.turn='G';decide(s,'ORK');
 assert.equal(oku(izle,s).yik,'ORK');
}
console.log('Savaş, ortak bölge, kale, fetih, tekrar çizim ve günlük sınırı geçti.');
