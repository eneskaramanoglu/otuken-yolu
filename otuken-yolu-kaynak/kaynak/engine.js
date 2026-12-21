/* Ötüken Yolu – kural motoru (arayüzden bağımsız, saf veri) */
const SK={H:'Al',G:'Küç',C:'Alp',B:'Bilge',O:'Erk'};
const SKN={H:'hile',G:'güç',C:'cesaret',B:'bilgi',O:'önderlik'};
const RN={YED:'Yedisu',ALT:'Altay',KOG:'Kögmen',BES:'Beşbalık',ORK:'Orkun',KAN:'Kansu',TAB:'Tabgaç İli'};
const ADJ={YED:['ALT'],ALT:['YED','KOG','BES'],KOG:['ALT','BES','ORK'],BES:['ALT','KOG','ORK','KAN'],ORK:['BES','KOG','KAN','TAB'],KAN:['BES','ORK','TAB'],TAB:['ORK','KAN']};
const REG=Object.keys(RN);
const AL={SOG:'Soğdlar',KIR:'Kırgızlar',BAS:'Basmıllar',OGU:'Oğuzlar',KAR:'Karluklar',KAM:'Kamlar'};
const SIDE={G:'Göktürk',T:'Tabgaç'};
/* [ad, renk, etki, yetenek, para, isteyen zincir, verilen zincir]
   renk: g gri, s sarı, m mavi, y yeşil, k kırmızı, p mor */
const RAW={1:[
['Güreşçi','g','G'],['Yay Geren','g','G'],['Genç Alp','g','C'],['Sınır Eri','g','C'],['Gece Gözcüsü','g','H'],['İz Silen','g','H'],['Boy Beyi','g','O'],['Tamgacı','g','B'],
['Kürk Tüccarı','s',2],['Tuz Kervanı','s',2],['At Pazarı','s',2],['Koyun Sürüsü','s',2],
['Kaçış Gecesi','m',1],['Boz Aygır','m',1,'G',0,0,'at'],['Kımız Molası','m',1,'C',0,0,'kimiz'],['Kurt İzi','m',1,'',1,0,'iz'],
['Soğd Kervanbaşı','y','SOG','B',0,0,'kopuz'],['Kırgız Demircisi','y','KIR','O',0,0,'ors'],['Oğuz Atlısı','y','OGU','B',0,0,'uzengi'],['Basmıl Elçisi','y','BAS','O',0,0,'tuy'],
['Altay Öncüleri','k',[1,'YED','ALT'],'',0,0,'kilic'],['Kögmen Akını','k',[1,'BES','KOG'],'',0,0,'tulga'],['Gobi Okçuları','k',[1,'KAN','ORK'],'H',0,0,'yay']],
2:[
['Pehlivanlar','g','GG','',1],['Kırk Alp','g','CC','',1],['Çaşıt Ağı','g','HH','',1],['Çok Hünerli Er','g','H/G/C','OB',1],['Apa Tarkan','g','O'],['Bitigçi','g','B'],['Ayguçı','g','O/B','H',1],
['Ganimet Payı','s',4],['İpek Topları','s',3,'',0,0,'ipek'],
['Gobi Geçidi','m',1,'HG'],['Uzun Dörtnal','m',1,'CG',0,'at'],['Kımız Şöleni','m',1,'',1,'kimiz'],['Ocak Başı','m',2,'GCC',0,0,'ocak'],['Balbal Yolu','m',2,'GGB',0,0,'balbal'],
['Semerkant Ozanı','y','SOG','COB',0,'kopuz'],['Kılıç Ustası','y','KIR','GGO',0,'ors'],['Dokuz Oğuz Beyleri','y','OGU','CCB',0,'uzengi','davul'],['Iduk Kut','y','BAS','HHO',0,'tuy','ok'],
['Yedisu Süvarileri','k',[2,'YED','ORK'],'HGC'],['Kış Seferi','k',[2,'ALT','KOG'],'CCO'],['Duvar Aşanlar','k',[2,'TAB','ORK'],'HHB',0,'kilic','balta'],['Demir Kapı Seferi','k',[2,'YED','BES'],'GGC',0,'tulga','zirh'],['Ordos Baskını','k',[2,'KAN','TAB'],'HHH',0,'yay']],
3:[
['Büyük Haraç','s',5,'HOB'],['İpek Yolu Vergisi','s',5,'HHC',0,'ipek'],
['Tonyukuk’un Öğüdü','m',2,'GGO'],['Gök Kurt','m',3,'',3],['Kurdun Ardında','m',2,'HHCC',0,'iz'],['Kutlu Ateş','m',2,'HGGG',0,'ocak'],['Ata Taşları','m',2,'HHHC',0,'balbal'],
['Karluk Yabgusu','y','KAR','CCOB'],['Ulu Kam','y','KAM','GGOB'],['Davulun Sesi','y','KAM','HHOO',0,'davul'],['Karluk Okçuları','y','KAR','GGBB',0,'ok'],
['Son Kuşatma','k',[3,'YED','TAB'],'HHCBB'],['Kuzey Ordusu','k',[3,'KOG','TAB'],'HGGCC'],['Buz Irmağı Geçidi','k',[3,'KOG','KAN'],'HHHOO'],['Altay Tümeni','k',[3,'BES','ALT'],'HHCC'],['Kapgan’ın Akını','k',[3,'KAN','ALT'],'HGOOB',0,'balta'],['Zırhlı Tümen','k',[3,'BES','ORK'],'GGCC',0,'zirh'],
['Yıldırım Seferi','p','hhh','CCOB'],['Yandan Çevirme','p','bhh','GGGB'],['Erzak Yağması','p','phh','HGCB'],['Gece Baskını','p','bph','GGO'],['Haraç Kesme','p','bpp','CCCO'],['Kurt Kapanı','p','bbp','GCBB']]};
const CARDS={};
for(const ch in RAW)RAW[ch].forEach((c,i)=>{const id=ch+'-'+String(i+1).padStart(2,'0');CARDS[id]={id,ch:+ch,name:c[0],col:c[1],eff:c[2],sk:c[3]||'',coin:c[4]||0,need:c[5]||null,give:c[6]||null}});
const LM={
SUY:{name:'Suyab',reg:'YED',sk:'GGGOOB',u:0,eff:['race']},
ERG:{name:'Ergenekon Geçidi',reg:'ALT',sk:'GGGCCO',u:2,eff:['move','move']},
DEM:{name:'Demir Ocakları',reg:'KOG',sk:'HGGCOB',u:0,eff:['coin5','move']},
OTA:{name:'Kağan Otağı',reg:'ORK',sk:'HHHOOB',u:3,eff:[]},
BBK:{name:'Beşbalık Kalesi',reg:'BES',sk:'HHCCCB',u:0,eff:['grey','track1']},
BIN:{name:'Bin Buda Mağaraları',reg:'KAN',sk:'HHHGBB',u:1,eff:['track2']},
CAN:{name:'Çang’an Sarayı',reg:'TAB',sk:'CCCOOB',u:0,eff:['revive']}};
const TOK={
SOG1:['SOG','Sarı kart oynayınca bir tur daha oyna.'],SOG2:['SOG','Kırmızı kartın birliklerini istediğin bölgeye koy.'],SOG3:['SOG','Her tur istediğin 1 yeteneği kullan.'],
KIR1:['KIR','Yapı kurarken ek para ödeme.'],KIR2:['KIR','Yapı kurunca bir tur daha oyna.'],KIR3:['KIR','Yeşil kart oynayınca 2 hareket yap.'],
BAS1:['BAS','Kartal tamgası: 6 boy zaferi için 1 boy sayılır.'],BAS2:['BAS','Mavi kart oynayınca istediğin bölgeye 1 birlik koy.'],BAS3:['BAS','Zincirle bedava kart oynayınca 3 yarmak al.'],
OGU1:['OGU','Sarı kart oynayınca yolda 1 adım ilerle.'],OGU2:['OGU','Kırmızı kart oynayınca 1 birlik fazla koy.'],OGU3:['OGU','Kart satınca iki kat yarmak al.'],
KAR1:['KAR','Hemen: bu turdan sonra bir tur daha oyna.'],KAR2:['KAR','Hemen: 1 düşman kalesini yık.'],KAR3:['KAR','Hemen: 3 kez seç: birlik kaldır, rakipten 1 yarmak eksilt ya da 1 hareket.'],
KAM1:['KAM','Hemen: yolda 2 adım ilerle.'],KAM2:['KAM','Hemen: istediğin yere toplam 2 birlik koy.'],KAM3:['KAM','Hemen: ıskartadan 1 kartı bedava oyna.']};
const ROWS={1:[[2,1],[3,0],[4,1],[5,0],[6,1]],2:[[6,1],[5,0],[4,1],[3,0],[2,1]],3:[[2,1],[3,0],[4,1],[2,0],[4,1],[3,0],[2,1]]};
const GOAL=14,BONUS={3:'coin',6:'unit',9:'again',12:'fort'};
const opp=p=>p==='G'?'T':'G';
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function newGame(r=Math.random){
 const pl=c=>({coins:c,cards:[],lms:[],toks:[],units:13,forts:7,track:0,tri:false});
 const s={v:1,ch:0,turn:'T',again:false,win:null,log:[],q:[],decks:{},lay:[],disc:[],lmFace:[],lmDeck:shuf(Object.keys(LM),r),stacks:{},p:{G:pl(3),T:pl(2)},reg:{}};
 for(const k of REG)s.reg[k]={G:0,T:0,fG:0,fT:0};
 s.reg.ALT.G=2;s.reg.TAB.T=2;
 for(const a in AL)s.stacks[a]=shuf([a+1,a+2,a+3],r);
 for(const c of[1,2,3])s.decks[c]=shuf(Object.keys(CARDS).filter(i=>CARDS[i].ch===c),r);
 startChapter(s);return s}
function startChapter(s){
 s.ch++;const d=s.decks[s.ch];s.lay=[];let n=0;const rows=ROWS[s.ch];
 rows.forEach(([k,up],r)=>{for(let i=0;i<k;i++){let x=i-(k-1)/2;if(s.ch===3&&k===2&&r===3)x=i*2-1;s.lay.push({id:d[n++],r,x,up:!!up,gone:false})}});
 s.disc.push(...d.slice(n));s.decks[s.ch]=[];
 while(s.lmFace.length<3&&s.lmDeck.length)s.lmFace.push(s.lmDeck.shift());
 log(s,null,`${s.ch}. bölüm başladı.`)}
// İsteğe bağlı üçüncü alan yalnızca sunuma gider. Hamleler bu işaretleri okumaz.
function log(s,p,t,boy,n=1,is,kaynak){
 const satir=[p,t];
 if(boy?.length||kaynak)satir.push({p:s.turn,k:Array.isArray(boy)?boy:boy?[boy]:[],n,...(is?{is}:{}),...kaynak});
 s.log.push(satir);if(s.log.length>60)s.log.shift();
}
// Yalnızca sonuçlanan işleri işaretle. Yoldaki ödüller ve seçilen kartın etkileri ayrı kalır.
function etkiKaydi(s,p,t,metin,{n=1,hedef,boy=t.boy}={}){
 const yer=hedef?{hedef}:{};
 const kaynak=t.yapi?{yapi:{k:t.yapi,is:t.k,...yer}}:t.odul?{odul:{adim:t.odul,...yer}}:null;
 log(s,p,metin,boy,n,t.k==='move'?'move':null,kaynak);
}
const isFree=(s,i)=>{const c=s.lay[i];return !c.gone&&!s.lay.some(d=>!d.gone&&d.r===c.r+1&&Math.abs(d.x-c.x)<.75)};
const has=(s,p,t)=>s.p[p].toks.includes(t);
function skills(s,p){const f=[],x=[];for(const i of s.p[p].cards){const c=CARDS[i];if(c.col!=='g')continue;if(c.eff.includes('/'))x.push(c.eff.split('/'));else f.push(...c.eff)}
 if(has(s,p,'SOG3'))x.push(['H','G','C','B','O']);return{f,x}}
function missing(s,p,need){const{f,x}=skills(s,p),pool=f.slice(),m=[];for(const n of need){const i=pool.indexOf(n);i<0?m.push(n):pool.splice(i,1)}
 let best=0;const go=(k,left,g)=>{if(g>best)best=g;if(k===x.length)return;go(k+1,left,g);const tried=new Set;left.forEach((n,i)=>{if(x[k].includes(n)&&!tried.has(n)){tried.add(n);go(k+1,left.filter((_,j)=>j!==i),g+1)}})};go(0,m,0);return m.length-best}
function cardCost(s,p,id){const c=CARDS[id];if(c.need&&s.p[p].cards.some(i=>CARDS[i].give===c.need))return{total:0,chain:true,miss:0,coin:0};const miss=missing(s,p,c.sk);return{total:miss+c.coin,miss,coin:c.coin,chain:false}}
const fortsOn=(s,p)=>REG.filter(r=>s.reg[r]['f'+p]).length;
function lmCost(s,p,k){const miss=missing(s,p,LM[k].sk),extra=has(s,p,'KIR1')?0:fortsOn(s,p);return{total:miss+extra,miss,coin:extra}}
const sellValue=(s,p)=>s.ch*(has(s,p,'OGU3')?2:1);
const races=(s,p)=>{const o={};for(const i of s.p[p].cards)if(CARDS[i].col==='y')o[CARDS[i].eff]=(o[CARDS[i].eff]||0)+1;return o};
const raceCount=(s,p)=>Object.keys(races(s,p)).length+(has(s,p,'BAS1')?1:0);
const present=(s,p)=>REG.filter(r=>s.reg[r][p]||s.reg[r]['f'+p]).length;

// Soğd yeteneği bir eksiği gerçekten karşıladı mı? Zincirde yetenek harcanmaz.
function indirimBoylari(s,p,nesne,bedel,kale=0){
 const boy=[];
 if(!bedel.chain&&nesne.sk&&has(s,p,'SOG3')){
  const P=s.p[p],yalin={...s,p:{...s.p,[p]:{...P,toks:P.toks.filter(k=>k!=='SOG3')}}};
  if(missing(yalin,p,nesne.sk)>bedel.miss)boy.push('SOG3');
 }
 if(kale)boy.push('KIR1');
 return boy;
}
/* Hamleler: {t:'play'|'sell',i} ya da {t:'lm',k}. Kararlar: {c:...} */
function kartBoylari(s,p,id,boy){
 const c=CARDS[id];
 if(c.col==='y'&&has(s,p,'BAS1')&&raceCount(s,p)===5&&!races(s,p)[c.eff])boy.push('BAS1');
 return boy;
}
function act(s,a){
 if(s.win||s.q.length)throw Error('Şu an hamle yapılamaz');const p=s.turn,P=s.p[p];
 if(a.t==='lm'){if(!s.lmFace.includes(a.k))throw Error('Yapı yok');const c=lmCost(s,p,a.k);if(c.total>P.coins)throw Error('Yarmak yetmiyor');
  P.coins-=c.total;s.lmFace=s.lmFace.filter(k=>k!==a.k);P.lms.push(a.k);const L=LM[a.k],ek=has(s,p,'KIR1')?fortsOn(s,p):0;
  log(s,p,`${L.name} yapısını kurdu (${c.total?c.total+' yarmak':'bedava'}).`,indirimBoylari(s,p,L,c,ek),ek||1);
  s.q=[{k:'fort',r:L.reg}];if(L.u)s.q.push({k:'put',n:L.u,o:[L.reg],fix:1});
  for(const e of L.eff)s.q.push(e==='coin5'?{k:'coin',n:5}:e==='track1'?{k:'track',n:1}:e==='track2'?{k:'track',n:2}:{k:e});
  for(const is of s.q)is.yapi=a.k;
  if(has(s,p,'KIR2'))s.q.push({k:'again',boy:'KIR2'})}
 else{const L=s.lay[a.i];if(!L||!isFree(s,a.i))throw Error('Kart açık değil');
  if(a.t==='sell'){const v=sellValue(s,p);L.gone=true;P.coins+=v;s.disc.push(L.id);log(s,p,`Bir kart sattı (+${v} yarmak).`,v>s.ch?'OGU3':null,v-s.ch)}
  else{const c=cardCost(s,p,L.id);if(c.total>P.coins)throw Error('Yarmak yetmiyor');P.coins-=c.total;L.gone=true;
   log(s,p,`${CARDS[L.id].name} oynadı (${c.chain?'zincirle bedava':c.total?c.total+' yarmak':'bedava'}).`,kartBoylari(s,p,L.id,indirimBoylari(s,p,CARDS[L.id],c)));
   const tr=c.chain&&has(s,p,'BAS3');playCard(s,p,L.id);if(tr)s.q.push({k:'coin',n:3,boy:'BAS3'})}}
 run(s);return s}
function playCard(s,p,id){const c=CARDS[id],P=s.p[p],T=t=>has(s,p,t),q=[];P.cards.push(id);
 if(c.col==='s'){q.push({k:'coin',n:c.eff});if(T('OGU1'))q.push({k:'track',n:1,boy:'OGU1'});if(T('SOG1'))q.push({k:'again',boy:'SOG1'})}
 if(c.col==='m'){q.push({k:'track',n:c.eff});if(T('BAS2'))q.push({k:'put',n:1,o:REG,boy:'BAS2'})}
 if(c.col==='y'){q.push({k:'ally',a:c.eff});if(T('KIR3'))q.push({k:'move',boy:'KIR3'},{k:'move',boy:'KIR3'})}
 if(c.col==='k'){
  const boy=[];
  if(T('SOG2'))boy.push('SOG2');
  if(T('OGU2')&&P.units>c.eff[0])boy.push('OGU2');
  q.push({k:'put',n:c.eff[0]+(T('OGU2')?1:0),o:T('SOG2')?REG:c.eff.slice(1),...(boy.length?{boy,normal:c.eff.slice(1)}:{})});
 }
 if(c.col==='p')for(const e of c.eff)q.push({k:{h:'move',b:'kill',p:'rob'}[e]});
 s.q.unshift(...q)}
function battle(s,r){const R=s.reg[r],n=Math.min(R.G,R.T);if(n){R.G-=n;R.T-=n;s.p.G.units+=n;s.p.T.units+=n;log(s,null,`${RN[r]}: çarpışma, iki taraf da ${n} birlik yitirdi.`)}}
function put(s,p,r,t,boy=t.boy){const k=Math.min(t.n,s.p[p].units);s.p[p].units-=k;s.reg[r][p]+=k;if(k)etkiKaydi(s,p,t,`${RN[r]} bölgesine ${k} birlik koydu.`,{boy,n:t.yapi?k:1,hedef:t.odul?r:null});battle(s,r)}
function checkWin(s){const a=s.turn;for(const p of[a,opp(a)]){if(s.win)return true;
 if(s.p[p].track>=GOAL)s.win={p,by:'yol'};else if(raceCount(s,p)>=6)s.win={p,by:'boy'};else if(present(s,p)===7)s.win={p,by:'fetih'}}
 if(s.win){s.q=[];log(s,s.win.p,'oyunu kazandı.')}return !!s.win}
/* Kararsız işleri yürütür; karar gerekince durur (s.q[0]) */
function run(s){const p=s.turn,P=s.p[p],o=opp(p);
 for(;;){if(checkWin(s))return;const t=s.q[0];if(!t)break;
  const done=()=>s.q.shift();
  if(t.k==='coin'){P.coins+=t.n;etkiKaydi(s,p,t,`${t.n} yarmak aldı.`,{n:t.n});done()}
  else if(t.k==='again'){const ek=!s.again&&(s.ch<3||s.lay.some(c=>!c.gone));s.again=true;
   if(ek)etkiKaydi(s,p,t,'bir tur daha oynayacak.');else log(s,p,'bir tur daha oynayacak.');
   done()}
  else if(t.k==='rob'){if(s.p[o].coins){s.p[o].coins--;log(s,o,'1 yarmak yitirdi.',t.boy,1,'rob')}done()}
  else if(t.k==='fort'){s.reg[t.r]['f'+p]=1;P.forts--;etkiKaydi(s,p,t,`${RN[t.r]} bölgesine kale dikti.`);done()}
  else if(t.k==='track'){done();P.track++;if(t.n>1)s.q.unshift({...t,n:t.n-1});const odul=P.track,b=BONUS[odul];
   if(b==='coin')s.q.unshift({k:'coin',n:1,odul});if(b==='unit')s.q.unshift({k:'put',n:1,o:REG,odul});if(b==='again')s.q.unshift({k:'again',odul});if(b==='fort')s.q.unshift({k:'raze',odul});
   if(t.n===1||P.track>=GOAL)etkiKaydi(s,p,t,`yolda ${P.track}. adıma geldi.`,{n:(t.boy==='KAM1'||t.yapi==='BIN')&&t.n===1?2:1})}
  else if(t.k==='ally'){done();const R=races(s,p),d=Object.keys(R);
   if(R[t.a]===2){const c=s.stacks[t.a].slice(0,2);if(c.length)s.q.unshift({k:'tok',c})}
   else if(d.length===3&&!P.tri){P.tri=true;const c=d.map(a=>s.stacks[a][0]).filter(Boolean);if(c.length)s.q.unshift({k:'tok',c})}}
  else if(t.k==='put'&&(t.fix||!P.units)){if(t.fix)put(s,p,t.o[0],t);else log(s,p,'birliği kalmadığı için yerleştiremedi.');done()}
  else if(t.k==='kill'&&!REG.some(r=>s.reg[r][o]))done();
  else if(t.k==='raze'&&!fortsOn(s,o))done();
  else if(t.k==='move'&&!REG.some(r=>s.reg[r][p]))done();
  else if(t.k==='grey'&&!s.p[o].cards.some(i=>CARDS[i].col==='g'))done();
  else if(t.k==='revive'&&!s.disc.length)done();
  else if(t.k==='race'&&!Object.values(s.stacks).some(x=>x.length))done();
  else return}
 endTurn(s)}
function endTurn(s){s.lay.forEach((c,i)=>{if(!c.gone&&!c.up&&isFree(s,i))c.up=true});
 const left=s.lay.some(c=>!c.gone);
 if(!left&&s.ch===3){const g=present(s,'G'),t=present(s,'T');s.win={p:g===t?null:g>t?'G':'T',by:'bolge',g,t};log(s,s.win.p,s.win.p?`${Math.max(g,t)} bölgeyle kazandı.`:'Berabere bitti.');return}
 if(s.again)s.again=false;else s.turn=opp(s.turn);
 if(!left)startChapter(s)}
const OPT={put:1,move:1,kill:1,raze:1,grey:1,revive:1};
/* Bekleyen kararın seçenekleri */
function choices(s){const t=s.q[0];if(!t)return[];const p=s.turn,o=opp(p);
 if(t.k==='put')return t.o.slice();
 if(t.k==='kill')return REG.filter(r=>s.reg[r][o]);
 if(t.k==='raze')return REG.filter(r=>s.reg[r]['f'+o]);
 if(t.k==='move'){const m=[];for(const r of REG)if(s.reg[r][p])for(const d of ADJ[r])m.push(r+'>'+d);return m}
 if(t.k==='tok')return t.c.slice();
 if(t.k==='race')return Object.keys(AL).filter(a=>s.stacks[a].length);
 if(t.k==='grey')return s.p[o].cards.filter(i=>CARDS[i].col==='g');
 if(t.k==='revive')return s.disc.slice();
 if(t.k==='pick')return['kill','rob','move'].filter(x=>x==='rob'?s.p[o].coins:x==='kill'?REG.some(r=>s.reg[r][o]):REG.some(r=>s.reg[r][p]));
 return[]}
const canSkip=s=>!!(s.q[0]&&(OPT[s.q[0].k]||s.q[0].k==='pick'));
function decide(s,c){const t=s.q[0];if(s.win||!t)throw Error('Bekleyen karar yok');const p=s.turn,o=opp(p);
 if(c==='skip'){if(!canSkip(s))throw Error('Geçilemez');s.q.shift();log(s,p,'bir etkiyi kullanmadı.');run(s);return s}
 if(!choices(s).includes(c))throw Error('Geçersiz seçim');s.q.shift();
 if(t.k==='put'){
  // Soğd seçeneği açık olsa da kartın kendi bölgesine koymak bu ayrıcalığı gerektirmez.
  const boy=Array.isArray(t.boy)&&Array.isArray(t.normal)&&t.normal.includes(c)?t.boy.filter(k=>k!=='SOG2'):t.boy;
  put(s,p,c,t,boy);
 }
 if(t.k==='kill'){s.reg[c][o]--;s.p[o].units++;log(s,p,`${RN[c]} bölgesinden 1 düşman birliği kaldırdı.`,t.boy,1,'kill')}
 if(t.k==='raze'){s.reg[c]['f'+o]=0;s.p[o].forts++;etkiKaydi(s,p,t,`${RN[c]} bölgesindeki düşman kalesini yıktı.`,{hedef:c})}
 if(t.k==='move'){const[a,b]=c.split('>');s.reg[a][p]--;s.reg[b][p]++;etkiKaydi(s,p,t,`${RN[a]} → ${RN[b]} yürüdü.`,{hedef:b});battle(s,b)}
 if(t.k==='grey'){s.p[o].cards=s.p[o].cards.filter(i=>i!==c);s.disc.push(c);etkiKaydi(s,p,t,`rakibin ${CARDS[c].name} kartını attırdı.`,{hedef:c})}
 if(t.k==='revive'){s.disc=s.disc.filter(i=>i!==c);etkiKaydi(s,p,t,`ıskartadan ${CARDS[c].name} oynadı (bedava).`,{hedef:c,boy:kartBoylari(s,p,c,t.boy?[t.boy]:[])});playCard(s,p,c)}
 if(t.k==='race')s.q.unshift({k:'tok',c:s.stacks[c].slice(0,2),...(t.yapi?{yapi:t.yapi}:{})});
 if(t.k==='pick')s.q.unshift({k:c,boy:t.boy});
 if(t.k==='tok'){const a=TOK[c][0];s.stacks[a]=s.stacks[a].filter(x=>x!==c);s.p[p].toks.push(c);etkiKaydi(s,p,t,`${AL[a]} ittifakını aldı: ${TOK[c][1]}`,{hedef:c,boy:c==='BAS1'?c:null});
  const q={KAR1:[{k:'again'}],KAR2:[{k:'raze'}],KAR3:[{k:'pick'},{k:'pick'},{k:'pick'}],KAM1:[{k:'track',n:2}],KAM2:[{k:'put',n:1,o:REG},{k:'put',n:1,o:REG}],KAM3:[{k:'revive'}]}[c];if(q)s.q.unshift(...q.map(is=>({...is,boy:c})))}
 run(s);return s}
