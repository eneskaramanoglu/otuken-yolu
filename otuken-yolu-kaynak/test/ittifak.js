// Her iki taraf için jetonları yasal seçimle edinip hamlenin gerçek sonucunu ölç.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const kaynak=['engine','rakip','sahne','yol','ittifak'].map(k=>fs.readFileSync(path.join(__dirname,'../kaynak/'+k+'.js'),'utf8')).join('\n');
const {AL,TOK,LM,CARDS,REG,SK,newGame,opp,choices,cardCost,lmCost,raceCount,missing,hamleUygula,yasalHamleler,masaIzleyici,ittifakMetni,yapiMetni,odulMetni,odulTasi,BONUS}=
 new Function(kaynak+'\nreturn {AL,TOK,LM,CARDS,REG,SK,newGame,opp,choices,cardCost,lmCost,raceCount,missing,hamleUygula,yasalHamleler,masaIzleyici,ittifakMetni,yapiMetni,odulMetni,odulTasi,BONUS}')();
const eq=assert.deepEqual;
for(const p of ['G','T']){
 const o=opp(p),ilk=p==='G'?'ALT':'TAB',komsu=p==='G'?'YED':'KAN';
 let s,P,R,izle,etkiler,yapiHaberleri,oduller;
 const adimlar=()=>oduller.map(e=>e.adim);
 const isler=()=>yapiHaberleri.map(e=>e.is);
 const kodlar=()=>etkiler.map(e=>e.k);
 function masa(){
  izle=masaIzleyici();etkiler=[];yapiHaberleri=[];oduller=[];
  s=newGame(()=>.5);s.turn=p;P=s.p[p];R=s.p[o];P.coins=30;
 }
 function yap(t,v){
  const a=yasalHamleler(s).find(a=>a.t===t&&(a.i??a.k)===v);
  assert(a,p+' · '+t+' '+v+' · '+JSON.stringify(s.q));
  izle(s);hamleUygula(s,a);
  const {ittifak:yeni=[],yapi=[],odul=[]}=izle(s);
  for(const e of odul){eq(e.p,p);assert(odulMetni(e))}
  oduller.push(...odul);
  for(const e of yapi){eq(e.p,p);assert(yapiMetni(e))}
  yapiHaberleri.push(...yapi);
  for(const e of yeni){eq(e.p,p);assert(ittifakMetni(e))}
  etkiler.push(...yeni);
  const tekrar=izle(JSON.parse(JSON.stringify(s)));
  eq(tekrar.ittifak,undefined);eq(tekrar.yapi,undefined);eq(tekrar.odul,undefined);
 }
 function kart(id,t='play'){
  const i=yasalHamleler(s).find(a=>a.t==='sell').i;s.lay[i].id=id;yap(t,i);
 }
 function jeton(k){
  const boy=TOK[k][0];
  // Suyab ile aynı seçimden başla. Karar kuyruğunu ve jetonun yığından düşmesini de denetle.
  s.stacks[boy]=[k,...s.stacks[boy].filter(x=>x!==k)];
  s.q=[{k:'race'}];yap('sec',boy);assert.equal(choices(s).length,2);
  yap('sec',k);assert(P.toks.includes(k));assert(!s.stacks[boy].includes(k));assert(!R.toks.includes(k));
 }
 function al(k){jeton(k);eq(s.q,[]);eq(s.turn,o);s.turn=p}
 function kur(k){s.lmFace=[k];yap('lm',k);assert(P.lms.includes(k));assert(!s.lmFace.includes(k))}
 function kale(r,a){s.reg[r]['f'+a]=1;s.p[a].forts--}
 const jetonlar={
  SOG1(){al('SOG1');kart('1-09');eq(P.coins,32);eq(s.turn,p);kart('1-01');eq(s.turn,o)},
  SOG2(){al('SOG2');kart('1-21');eq(choices(s),REG);yap('sec','ORK');eq(s.reg.ORK[p],1)},
  SOG3(){
   al('SOG3');
   for(const a of Object.keys(SK)){
    eq(missing(s,p,a),0);eq(missing(s,p,a+a),1);
    const k=Object.keys(LM).find(k=>LM[k].sk.includes(a));
    eq(lmCost(s,p,k).miss,5);eq(lmCost(s,o,k).miss,6);
   }
   eq(cardCost(s,p,'2-04').miss,1);eq(cardCost(s,p,'2-04').coin,1);
   kart('2-04');eq(P.coins,28);s.turn=p;eq(cardCost(s,p,'2-10').total,0);kart('2-10');eq(P.coins,28);
  },
  KIR1(){kale('KAN',p);kale('ORK',p);eq(lmCost(s,p,'DEM').total,8);al('KIR1');eq(lmCost(s,p,'DEM'),{miss:6,coin:0,total:6});kur('DEM');eq(P.coins,29)},
  KIR2(){al('KIR2');kur('OTA');eq(s.turn,p);kart('1-01');eq(s.turn,o)},
  KIR3(){al('KIR3');kart('1-17');for(let i=0;i<2;i++)yap('sec',ilk+'>'+komsu);eq(s.reg[komsu][p],2);eq(s.turn,o)},
  BAS1(){P.cards=['1-17','1-18','1-19','1-20','3-08'];eq(raceCount(s,p),5);jeton('BAS1');eq(s.win,{p,by:'boy'});eq(raceCount(s,p),6)},
  BAS2(){al('BAS2');kart('1-13');eq(P.track,1);eq(choices(s),REG);yap('sec','KOG');eq(s.reg.KOG[p],1)},
  BAS3(){al('BAS3');kart('1-01');eq(P.coins,30);s.turn=p;P.cards.push('1-14');kart('2-11');eq(P.coins,33);eq(P.track,1)},
  OGU1(){al('OGU1');kart('1-09');eq(P.track,1);eq(P.coins,32)},
  OGU2(){al('OGU2');kart('1-21');eq(choices(s),['YED','ALT']);yap('sec','YED');eq(s.reg.YED[p],2)},
  OGU3(){al('OGU3');for(let ch=1;ch<=3;ch++){s.turn=p;s.ch=ch;const c=P.coins;kart('1-09','sell');eq(P.coins-c,2*ch);eq(s.turn,o)}},
  KAR1(){jeton('KAR1');eq(s.turn,p);kart('1-01');eq(s.turn,o)},
  KAR2(){kale('ORK',o);jeton('KAR2');eq(choices(s),['ORK']);yap('sec','ORK');eq(s.reg.ORK['f'+o],0);eq(R.forts,7)},
  KAR3(){
   R.coins=3;const hedef=o==='G'?'ALT':'TAB';jeton('KAR3');
   eq(choices(s),['kill','rob','move']);yap('sec','kill');yap('sec',hedef);eq(s.reg[hedef][o],1);eq(R.units,14);
   yap('sec','rob');eq(R.coins,2);eq(P.coins,30);yap('sec','move');yap('sec',ilk+'>'+komsu);eq(s.reg[komsu][p],1);eq(s.turn,o);
  },
  KAM1(){P.track=1;jeton('KAM1');eq(P.track,3);eq(P.coins,31);eq(s.turn,o)},
  KAM2(){jeton('KAM2');for(const r of ['KOG','ORK']){eq(choices(s),REG);yap('sec',r);eq(s.reg[r][p],1)}eq(P.units,11);eq(s.turn,o)},
  KAM3(){s.disc=['3-04'];P.coins=0;jeton('KAM3');yap('sec','3-04');eq(P.track,3);eq(P.coins,1);eq(s.disc,[]);assert(P.cards.includes('3-04'))}
 };
 const yapilar={
  SUY(){eq(choices(s),Object.keys(AL));yap('sec','KAM');const acik=s.stacks.KAM.slice(0,2);eq(choices(s),acik);yap('sec',acik[1]);eq(P.toks,[acik[1]])},
  ERG(){yap('sec','ALT>YED');yap('sec','ALT>YED');eq(s.reg.YED[p],2);eq(s.turn,o)},
  DEM(){eq(P.coins,29);yap('sec',ilk+'>'+komsu);eq(s.turn,o);eq(s.reg[komsu][p],1)},
  OTA(){eq(s.reg.ORK[p],3);eq(s.turn,o)},
  BBK(){eq(choices(s),['1-01']);yap('sec','1-01');eq(R.cards,['1-09']);assert(s.disc.includes('1-01'));eq(P.track,1)},
  BIN(){eq(s.reg.KAN[p],1);eq(P.track,2)},
  CAN(){yap('sec','3-01');eq(P.coins,29);assert(P.cards.includes('3-01'));eq(s.disc,[])}
 };
 const beklenen={
  SUY:['fort','tok'],ERG:['fort','put','move','move'],DEM:['fort','coin','move'],
  OTA:['fort','put'],BBK:['fort','grey','track'],BIN:['fort','put','track'],CAN:['fort','revive']
 };
 function kontrol(liste,ref,yapi){
  eq(Object.keys(liste).sort(),Object.keys(ref).sort());
  for(const [k,dene] of Object.entries(liste)){
   masa();
   try{
    if(yapi){
     const L=LM[k];R.cards=['1-01','1-09'];s.disc=['3-01'];
     if(k==='ERG'){s.reg.ALT[o]=0;R.units=15}
     const adet=s.reg[L.reg][p];kur(k);
     eq(P.forts,6);eq(s.reg[L.reg]['f'+p],1);eq(s.reg[L.reg][p],adet+L.u);
    }
    dene();
    if(yapi){
     eq(isler(),beklenen[k]);assert(yapiHaberleri.every(e=>e.k===k));
     if(LM[k].u)eq(yapiHaberleri.find(e=>e.is==='put').n,LM[k].u);
     if(k==='BIN')eq(yapiHaberleri.at(-1).n,2);
     if(k==='DEM')eq(yapiHaberleri[1].n,5);
    }else assert(kodlar().includes(k),k+' bildirimi eksik');
   }catch(e){console.error(p,k);throw e}
  }
 }
 kontrol(jetonlar,TOK,false);kontrol(yapilar,LM,true);
 // Açılmayan seçenek, atlanan eylem, başka kaynaktan gelen ödül ve kesilen sıra.
 masa();kur('CAN');eq(isler(),['fort']);
 masa();kur('DEM');eq(s.q[0].yapi,'DEM');yap('sec','skip');eq(isler(),['fort','coin']);
 masa();kur('BBK');eq(isler(),['fort','track']);
 masa();R.cards=['1-01'];kur('BBK');yap('sec','skip');eq(isler(),['fort','track']);
 masa();P.units=1;kur('OTA');eq(isler(),['fort','put']);eq(yapiHaberleri[1].n,1);
 masa();P.units=0;kur('OTA');eq(isler(),['fort']);
 masa();P.track=13;kur('BIN');eq(s.win,{p,by:'yol'});eq(yapiHaberleri.at(-1).n,1);
 masa();P.track=4;kur('BIN');yap('sec','KOG');eq(isler(),['fort','put','track']);
 masa();kur('SUY');yap('sec','KAM');eq(s.q[0].yapi,'SUY');eq(isler(),['fort']);
 yap('sec',choices(s)[0]);eq(isler(),['fort','tok']);assert(yapiHaberleri.at(-1).hedef.startsWith('KAM'));
 masa();al('KIR1');al('KIR2');kale('ORK',p);kur('BIN');eq(kodlar(),['KIR1','KIR2']);eq(isler(),beklenen.BIN);
 masa();al('OGU1');s.disc=['1-09'];kur('CAN');yap('sec','1-09');eq(isler(),beklenen.CAN);eq(kodlar(),['OGU1']);
 masa();for(const r of REG)if(r!=='ORK')s.reg[r][p]=1;
 kur('OTA');eq(s.win,{p,by:'fetih'});eq(isler(),['fort']);
 // Taşı geçmek, ödülü kullanmak ve bir sonraki adıma varmak ayrı olaylardır.
 eq(Object.keys(BONUS),['3','6','9','12']);
 masa();R.track=4;P.track=1;kart('3-04');eq(P.track,4);eq(adimlar(),[3]);
 eq(odulMetni(oduller[0]),'+1 yarmak');eq(odulTasi(s,oduller[0]),p==='G'?17:7);
 masa();P.track=4;kart('3-04');eq(P.track,6);eq(s.q[0].odul,6);eq(adimlar(),[]);
 yap('sec','ORK');eq(P.track,7);eq(adimlar(),[6]);eq(oduller[0].hedef,'ORK');
 masa();P.track=5;kart('1-13');yap('sec','skip');eq(adimlar(),[]);
 masa();P.units=0;P.track=5;kart('1-13');eq(adimlar(),[]);
 masa();P.track=8;kart('1-13');eq(adimlar(),[9]);eq(s.turn,p);
 masa();P.track=8;s.again=true;kart('1-13');eq(adimlar(),[]);
 masa();P.track=8;s.ch=3;const son=yasalHamleler(s).find(a=>a.t==='sell').i;
 s.lay.forEach((c,i)=>c.gone=i!==son);kart('1-13');eq(adimlar(),[]);assert(s.win);
 masa();P.track=11;kale('ORK',o);kart('1-13');eq(adimlar(),[]);eq(s.q[0].odul,12);
 yap('sec','ORK');eq(adimlar(),[12]);eq(oduller[0].hedef,'ORK');eq(s.reg.ORK['f'+o],0);
 masa();P.track=11;kale('ORK',o);kart('1-13');yap('sec','skip');eq(adimlar(),[]);
 masa();P.track=11;kart('1-13');eq(adimlar(),[]);
 masa();P.track=1;kur('BIN');eq(adimlar(),[3]);eq(isler(),beklenen.BIN);
 masa();jeton('KAM2');yap('sec','ORK');yap('sec','KOG');eq(adimlar(),[]);
 masa();P.track=5;al('BAS2');kart('1-13');yap('sec','skip');yap('sec','ORK');
 eq(adimlar(),[]);eq(kodlar(),['BAS2']);
 masa();P.track=5;for(const r of REG)if(r!=='ORK')s.reg[r][p]=1;
 kart('1-13');yap('sec','ORK');eq(adimlar(),[6]);eq(s.win,{p,by:'fetih'});
 // Birleşik etkiler, boş hedefler ve tek jeton kalması.
 masa();al('SOG1');al('OGU1');P.track=8;kart('1-09');eq(kodlar(),['OGU1']);eq(adimlar(),[9]); // Ek tur yol ödülünden geldi.
 eq(P.track,9);eq(s.turn,p);kart('1-01');eq(s.turn,o);
 masa();al('SOG2');al('OGU2');kart('1-21');eq(kodlar(),[]);yap('sec','KOG');eq(s.reg.KOG[p],2);eq(kodlar(),['SOG2','OGU2']);
 masa();al('BAS3');P.cards.push('1-14');s.disc=['2-11'];jeton('KAM3');yap('sec','2-11');eq(P.coins,30);
 masa();R.coins=5;jeton('KAR3');for(let i=0;i<3;i++)yap('sec','rob');eq(R.coins,2);eq(s.turn,o);eq(etkiler.map(e=>e.is),['rob','rob','rob']);
 masa();jeton('KAM2');yap('sec','KOG');yap('sec','KOG');eq(s.reg.KOG[p],2);
 masa();al('KIR3');s.reg[ilk][p]=0;P.units=15;kart('1-17');eq(s.turn,o);eq(s.q,[]);
 eq(kodlar(),[]);
 masa();jeton('KAR2');eq(s.turn,o);eq(s.q,[]);eq(kodlar(),[]);
 masa();al('KIR1');kur('OTA');eq(kodlar(),[]);
 masa();al('SOG3');P.cards.push('1-14');kart('2-11');eq(kodlar(),[]);
 masa();al('SOG2');al('OGU2');P.units=1;kart('1-21');yap('sec','YED');eq(kodlar(),[]);
 masa();al('BAS2');kart('1-13');yap('sec','skip');eq(kodlar(),[]);
 masa();al('KIR3');kart('1-17');yap('sec','skip');yap('sec',ilk+'>'+komsu);eq(kodlar(),['KIR3']);
 masa();al('OGU1');al('SOG1');kart('1-09');eq(kodlar(),['OGU1','SOG1']);
 masa();al('OGU1');al('SOG1');P.track=13;kart('1-09');eq(kodlar(),['OGU1']);
 masa();al('BAS1');P.cards=['1-17','1-18','1-19','1-20'];kart('3-08');eq(s.win,{p,by:'boy'});eq(kodlar(),['BAS1','BAS1']);
 masa();P.track=13;jeton('KAM1');eq(etkiler[0].n,1);
 masa();al('OGU3');s.ch=3;kart('1-09','sell');eq(ittifakMetni(etkiler[0]),'+3 yarmak');
 masa();al('SOG3');al('KIR1');kale('KAN',p);kale('ORK',p);kur('DEM');eq(kodlar(),['SOG3','KIR1']);eq(etkiler[1].n,2);
 masa();P.units=1;jeton('KAM2');yap('sec','KOG');eq(P.units,0);eq(s.turn,o);
 masa();P.cards=['1-17'];s.stacks.SOG=['SOG3'];kart('2-15');eq(choices(s),['SOG3']);yap('sec','SOG3');eq(s.stacks.SOG,[]);
 masa();kur('BBK');eq(P.track,1);eq(s.turn,o);
 masa();P.cards=['1-17','1-18'];kart('1-19');eq(choices(s),['SOG','KIR','OGU'].map(a=>s.stacks[a][0]));
 console.log(p+' · 18 ittifak jetonu, 7 yapı, 4 yol ödülü ve birleşik etkiler geçti.');
}
