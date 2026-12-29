{
const $=i=>document.getElementById(i),esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#${n}"/></svg>`;
const yt=s=>`<span class="yt ${s}" title="${SK[s]} (${SKN[s]})">${ic('i-'+s)}</span>`,yp=n=>`<span class="yt yp">${n}</span>`;
const COL={g:['#8e8a80','#fff'],s:['#e2a524','#1b1a17'],m:['#1d4f86','#fff'],y:['#2f7d45','#fff'],k:['#b4282f','#fff'],p:['#563069','#fff']},CN={g:'Gri',s:'Sarı',m:'Mavi',y:'Yeşil',k:'Kırmızı',p:'Mor'};
const RC={YED:'#2d8f9c',ALT:'#3b3a36',KOG:'#6f8a2c',BES:'#8a2f6b',ORK:'#2f7d45',KAN:'#27508c',TAB:'#b4282f'};
const ZN={at:'At',kimiz:'Kımız',iz:'Kurt izi',kopuz:'Kopuz',ors:'Örs',uzengi:'Üzengi',tuy:'Tüy',kilic:'Kılıç',tulga:'Tulga',yay:'Yay',ipek:'İpek',ocak:'Ocak',balbal:'Balbal',davul:'Davul',ok:'Ok',balta:'Balta',zirh:'Zırh'};
const ART={'1-01':'i-G','1-02':'c-yay','1-03':'i-C','1-04':'i-kale','1-05':'i-H','1-06':'c-iz','1-07':'i-O','1-08':'i-B','1-09':'c-zirh','1-10':'a-SOG','1-11':'c-at','1-12':'a-OGU','1-13':'i-adim','2-01':'i-G','2-02':'c-kilic','2-03':'i-H','2-04':'c-balta','2-05':'i-O','2-06':'i-B','2-07':'c-tuy','2-08':'i-yarmak','2-10':'a-SOG','2-19':'c-at','2-20':'r-KOG','3-01':'c-ipek','3-03':'i-B','3-04':'c-iz','3-08':'i-O','3-09':'a-KAM','3-12':'i-kale','3-13':'r-KOG','3-14':'r-YED','3-15':'r-ALT','3-18':'c-at','3-19':'c-yay','3-20':'c-uzengi','3-21':'i-H','3-22':'c-kilic','3-23':'c-iz'};
const EF={h:'i-hareket',b:'i-er',p:'i-yarmak'};
const WEB=!!window.OTUKEN_WEB;let S=null,names={G:'Göktürk',T:'Tabgaç'},sel=null,from=null,hist=[],net=null,me=null,db=null;
const myTurn=()=>film?false:bot?S?.turn===bot.insan:!net||(S&&S.turn===me&&!net.sending&&(!uzakOda()||net.link&&!net.son&&!oyunArada()));
/* --- açıklamalar --- */
function say(c){const n=c.eff;
 if(c.col==='g')return n.includes('/')?`Her tur ${n.split('/').map(x=>SK[x]).join(' ya da ')} yeteneklerinden birini verir.`:`Kalıcı olarak ${n.length} ${SK[n[0]]} verir.`;
 if(c.col==='s')return`${n} yarmak al.`;if(c.col==='m')return`Yolda ${n} adım ilerle.`;if(c.col==='y')return`${AL[n]} damgası kazan.`;
 if(c.col==='k')return`${RN[n[1]]} ya da ${RN[n[2]]} bölgesine ${n[0]} birlik koy.`;
 const k=x=>[...n].filter(y=>y===x).length,a=[];if(k('b'))a.push(`${k('b')} düşman birliği kaldır`);if(k('p'))a.push(`rakipten ${k('p')} yarmak eksilt`);if(k('h'))a.push(`${k('h')} hareket yap`);const t=a.join(', ');return t[0].toLocaleUpperCase('tr')+t.slice(1)+'.'}
const lmSay=L=>{const m={race:'bir boyun 2 jetonundan birini al',coin5:'5 yarmak',grey:'rakibin 1 gri kartını attır',track1:'yolda 1 adım',track2:'yolda 2 adım',revive:'ıskartadan 1 kartı bedava oyna'},a=[`${RN[L.reg]}: kale${L.u?` ve ${L.u} birlik`:''}`];const h=L.eff.filter(e=>e==='move').length;for(const e of L.eff)if(m[e])a.push(m[e]);if(h)a.push(h+' hareket');return a.join(', ')};
const sahneIzle=masaIzleyici();
function izle(s,sec){if(!s){etkiTemizle();V?.sifirla()}return sahneIzle(s,sec)}
let olay={};
const rehber=masaRehberi({ic,ZN,say,lmSay});
let plan=null;
const kararAni=()=>myTurn()&&!S.win&&!S.q.length&&!(net&&(net.wait||net.err));
/* --- kart yüzü --- */
function face(c){const[b,f]=COL[c.col],e=c.eff;let t='';
 if(c.col==='g')t=e.includes('/')?e.split('/').map(yt).join('<small>/</small>'):[...e].map(yt).join('');
 if(c.col==='s')t=`<b>${e}</b>${ic('i-yarmak')}`;if(c.col==='m')t=ic('i-adim').repeat(e);if(c.col==='y')t=ic('a-'+e);
 if(c.col==='k'){const bn=r=>`<span class="bn" style="background:${RC[r]}">${ic('r-'+r)}</span>`;t=bn(e[1])+`<b>${e[0]}</b>`+bn(e[2])}if(c.col==='p')t=[...e].map(x=>x==='h'?ic(EF.h):`<span class="cx">${ic(EF[x])}${ic('i-x')}</span>`).join('');
 return`<span class="et kb${c.give?' vv':''}" style="--c:${b};--ci:${f}">${t}${c.give?`<span class="ve">${ic('c-'+c.give)}</span>`:''}</span><span class="ml m${c.sk.length+(c.coin?1:0)+(c.need?1:0)>5?5:c.sk.length+(c.coin?1:0)+(c.need?1:0)>3?4:0}">${c.need?`<span class="zg">${ic('c-'+c.need)}</span>`:''}${c.coin?yp(c.coin):''}${[...c.sk].map(yt).join('')}</span><span class="rs kr" style="--c:${b}">${ic(ART[c.id]||(c.give?'c-'+c.give:c.need?'c-'+c.need:'a-KAM'))}</span><span class="nm">${c.name}</span>`}
function drawCards(){const d=$('diz'),W=d.clientWidth||600,w=Math.min(S.ch===3?84:93,W/(S.ch===3?4.300:6.250)),h=w*1.360,st=h*(S.ch===3?.525:.54);d.style.setProperty('--w',w+'px');d.style.height=h+st*Math.max(2,...S.lay.filter(c=>!c.gone).map(c=>c.r))+6+'px';
 d.innerHTML=S.lay.map((c,i)=>{if(c.gone)return'';const fr=isFree(S,i),C=CARDS[c.id],pos=`left:${W/2+c.x*w*1.040-w/2}px;top:${c.r*st}px;z-index:${c.r+1}`;
  if(!c.up)return`<div class="k ks${plan?.acilacak.includes(i)?' serbest':''}" style="${pos}" role="img" aria-label="Kapalı kart"><span>${sirtNo?ic(sirtNo===1?'c-at':'c-tulga'):['','𐰆','𐰖','𐰚'][S.ch]}</span></div>`;
  const on=fr&&kararAni(),m=on?bedel(S,S.turn,c.id):null;
  return`<button class="k${w<80?' s':''}${fr?' ac':''}${ders?.hedef.i===i||plan?.acilacak.includes(i)?' serbest':''}${sel&&sel.i===i?' sec':''}" style="${pos}" data-k="${i}" ${on?'':'tabindex="-1"'} aria-label="${C.name}. ${say(C)}${fr?'':' Üstü örtülü.'}${m?' '+rehber.tutar(m):''}">${face(C)}${rehber.rozet(m)}</button>`}).join('')}
function drawLm(){$('yap').innerHTML=S.lmFace.map(k=>{const L=LM[k],c=lmCost(S,S.turn,k);return`<button class="yp1${ders?.hedef.k===k?' ders-yapi':''}${sel&&sel.k===k?' sec':''}" style="--rb:${RC[L.reg]}" data-l="${k}"><strong>${L.name}</strong>${kararAni()?rehber.rozet(bedel(S,S.turn,null,k)):''}<span class="ms">${[...L.sk].map(yt).join('')}${c.coin?yp('+'+c.coin):''}</span><span class="ef">${lmSay(L)}</span></button>`}).join('')}
/* --- harita --- */
const XY={YED:[98,86],ALT:[312,62],KOG:[536,92],BES:[142,238],ORK:[412,246],KAN:[232,412],TAB:[520,398]};
const LAND=`<path fill="#d8b56c" d="M0 0h640v490H0z"/><path d="M0 150Q60 120 100 170T60 300 0 330z" fill="#6fb0b4"/><path d="M380 0H640V70Q560 30 480 40T380 0z" fill="#a9b06a"/><path d="M420 150Q520 130 640 180V310Q520 280 450 320T300 300 340 180z" fill="#b9b469"/><path d="M0 400Q100 340 180 380T340 470V490H0z" fill="#e6c98b"/><path d="M400 490Q440 330 640 330V490z" fill="#c99a52"/><path d="M196 170l26-42 18 22 16-30 34 50zM430 180l22-34 14 18 14-24 26 40zM20 300l24-38 14 18 18-30 30 50z" fill="#a0763a"/><path d="M256 120l-10 18 12-4 10 6zM480 140l-9 16 10-3 9 4z" fill="#f4f0e2"/><path d="M300 330q24-18 48 0 24-18 48 0M330 348q24-18 48 0M60 440q24-18 48 0 24-18 48 0" fill="none" stroke="#b98d44" stroke-width="4" stroke-linecap="round"/><path d="M470 190Q500 250 460 300T520 340" fill="none" stroke="#4f9aa6" stroke-width="6" stroke-linecap="round"/><path d="M380 470l18-44h14v10h12v-10h14v10h12v-10h14v10h12v-10h14v10" fill="none" stroke="#7a5a35" stroke-width="6"/>`;
function hots(){if(ders&&S.q.length&&dersler[ders.i][4])return [dersler[ders.i][4]];const ch=S.q.length&&myTurn()&&!S.win?choices(S):[],k=S.q[0]&&S.q[0].k;if(['put','kill','raze'].includes(k))return ch;if(k==='move')return from?ch.filter(x=>x.startsWith(from)).map(x=>x.slice(4)):[...new Set(ch.map(x=>x.slice(0,3)))];return[]}
function drawMap(){const hot=hots();
 const ln=[];for(const a of REG)for(const b of ADJ[a])if(a<b)ln.push(`<path d="M${XY[a]}L${XY[b]}" stroke="#8f2a27" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>`);
 $('har').innerHTML=`<svg viewBox="0 0 640 490" role="group" aria-label="Yedi bölge"><defs><linearGradient id="ortak"><stop offset="50%" stop-color="#008d96"/><stop offset="50%" stop-color="#b01c24"/></linearGradient></defs>${LAND}${ln.join('')}${REG.map(r=>{const[x,y]=XY[r],R=S.reg[r],h=hot.includes(r),p=R.G?'G':R.T?'T':'',n=p?R[p]:0;const cl={G:'#17808c',T:'#b4282f'};
 const lab=`${RN[r]}: ${n?`${n} ${SIDE[p]} birliği`:'birlik yok'}${R.fG?', Göktürk kalesi':''}${R.fT?', Tabgaç kalesi':''}`;
 return`<g class="bg${plan?.yerler.includes(r)?' aday':''}${h?' hd':''}${from===r?' sc':''}" data-r="${r}" transform="translate(${x-88} ${y-46})" ${h?'tabindex="0" role="button"':'role="img"'} aria-label="${lab}"> ${varlik(R)?'<rect x="-3" y="-3" width="182" height="98" rx="12" fill="none" stroke="'+({G:'#008d96',T:'#b01c24',GT:'url(#ortak)'})[varlik(R)]+'" stroke-width="6"/>':''}<rect class="pl" width="176" height="92" rx="9"/><path d="M0 9Q0 0 9 0H36V92H9Q0 92 0 83z" fill="${RC[r]}"/><svg x="5" y="32" width="27" height="27" color="#fff" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><use href="#r-${r}"/></svg><text x="44" y="29" font-size="24">${RN[r]}</text>${n?`<svg x="44" y="38" width="36" height="47" color="${cl[p]}"><use href="#er"/></svg><text x="86" y="76" font-size="32" style="fill:${cl[p]}">${n}</text>`:''}${['G','T'].filter(q=>R['f'+q]).map((q,i)=>`<svg x="${138-i*30}" y="38" width="34" height="46" color="${cl[q]}"><use href="#kale"/></svg>`).join('')}</g>`}).join('')}</svg>`}
/* --- yol --- */
function drawTrack(){const yol=yolKonumlari(S),u=S.p.G.track,t=S.p.T.track,pc=n=>n/(GOAL*2)*100+'%',H=$('hat');
 if(!H.childElementCount)H.innerHTML=Array(29).fill('<i></i>').join('')+`<b class="at" id="sT" style="color:#1b1a17"><svg viewBox="0 -8 120 94"><use href="#atli" width="120" height="94" y="-8"/></svg></b><b class="tg" id="sTg"><svg viewBox="0 0 110 250"><use href="#tug" width="110" height="250"/></svg></b><b class="at" id="sG" style="color:#0d4756"><svg viewBox="0 -8 120 94"><use href="#atli" width="120" height="94" y="-8"/></svg></b><b class="kur" id="sK" style="color:#f0e8d8"><svg viewBox="0 0 104 64"><use href="#kurt" width="104" height="64"/></svg></b>`;
 [...H.querySelectorAll('i')].forEach((e,n)=>{const g=n-GOAL,tt=n-u;let b='',o='';if(n>yol.ulak&&BONUS[g]){b=BONUS[g];o='G'}else if(n<yol.ulak&&n>yol.kara&&BONUS[tt]){b=BONUS[tt];o='T'}
  e.style.left=pc(n);e.className=(b?'b '+o:'')+(n<yol.kara?' gec':'')+(!yol.ara&&n===yol.ulak?' yakalandi':'');e.innerHTML=b?ic(ODUL_SIMGE[b]):'';e.title=b?`${SIDE[o]}, ${o==='G'?g:tt}. adım`:''});
 $('sG').style.left=$('sTg').style.left=$('sK').style.left=pc(yol.ulak);$('sT').style.left=pc(yol.kara);
 $('yol').setAttribute('aria-label',`Tuğun yolu. Ulak ${u}/14 adımda, Kara Atlılar ${t}/14 adımda. Aradaki mesafe ${yol.ara} adım.`)}
/* --- oyuncular --- */
function drawP(p){const P=S.p[p],{f,x}=skills(S,p),r=races(S,p),e=$('o'+p);e.className='op'+(S.turn===p&&!S.win?' sr':'');
 const give=P.cards.map(i=>CARDS[i].give).filter(Boolean),so='HGCBO';
 e.innerHTML=`<header><h2>${esc(names[p])}${net&&me===p?' (sen)':''}</h2><span class="pr" title="Yarmak">${ic('i-yarmak')}${P.coins}</span></header>
 <div class="say">${hedefler(S,p).map(rehber.ilerleme).join('')}<div><b>${P.units}</b>yedek er</div></div>
 <div class="sat">${f.sort((a,b)=>so.indexOf(a)-so.indexOf(b)).map(yt).join('')}${x.map(g=>`<span class="vy" title="Her tur biri">${g.map(yt).join('')}</span>`).join('')}${f.length+x.length?'':'<span class="bos">Henüz yeteneği yok.</span>'}</div>
 ${sec('Boylar','6 farklı boy kazandırır',`<div class="boy">${Object.keys(AL).map(a=>`<span data-boy="${a}" class="${r[a]?'var':''}" title="${AL[a]}${r[a]?'':' (yok)'}">${ic('a-'+a)}<em>${AL[a]}${r[a]>1?' ×2':''}</em></span>`).join('')}</div>${has(S,p,'BAS1')?'<p class="bos">Kartal tamgası +1 boy sayılıyor.</p>':''}`)}
 ${P.toks.length?sec('İttifak güçleri','',P.toks.map(t=>`<div class="jt" data-jeton="${t}"><b>${AL[TOK[t][0]]}</b> ${TOK[t][1]}</div>`).join('')):''}
 ${give.length?sec('Zincirler','aynı işaretli kart bedava',`<div class="sat">${give.map(g=>`<span class="zc">${ic('c-'+g)}${ZN[g]} → ${Object.values(CARDS).find(c=>c.need===g)?.name||'—'}</span>`).join('')}</div>`):''}
 ${P.lms.length?sec('Yapılar','',`<div class="sat">${P.lms.map(k=>`<span class="et2" data-kurulu="${k}">${ic('i-kale')}${LM[k].name}</span>`).join('')}</div>`):''}`}
const sec=(h,s,x)=>`<div class="bl2"><h3>${h}${s?` <small>${s}</small>`:''}</h3>${x}</div>`;
/* --- karar çubuğu --- */
function drawBar(){
 const b=$('cub');
 if(film){izleyici(b);return}
 if(uzakOda()&&(!net.link||net.son)){
  if(net.wait&&!net.son){odaHazir();return}
  b.innerHTML='<div class="baglanti" role="status"><h2>'+esc(net.son?net.err:'Bağlantı bekleniyor…')+'</h2>'+
   (net.son?'<button class="line" data-ana>Menüye dön</button>':'<p>'+(net.islem?'Son işlemin sunucuda kontrol edilecek.':'Masa otomatik olarak güncellenecek.')+'</p><button class="line" id="baglan-tekrar">Şimdi bağlan</button>')+'</div>';
  if(net.son)b.querySelector('[data-ana]').onclick=()=>$('cik').click();
  else $('baglan-tekrar').onclick=()=>odaBaglan(true);
  return;
 }
 drawBar0();
 if(ders)dersPaneli(b);
 else if(!plan&&!S.win&&!S.q.length&&!(net&&(net.wait||net.err)))b.insertAdjacentHTML('afterbegin',rehber.tehdit(S));
 b.scrollTop=0;
 if(WEB&&net&&!net.wait&&!net.link)$('cub').insertAdjacentHTML('beforeend','<p class="uyar">İnternet bağlantısı koptu, yeniden bağlanılıyor.</p>')}
function drawBar0(){const B=$('cub'),p=S.turn,n=esc(names[p]);B.className=p;
 if(uzakOda()&&net.wait){odaHazir();return}
 if(uzakOda()&&net.sending&&!net.son){B.innerHTML='<h2>Hamle gönderiliyor…</h2>';return}
 if(S.win){B.innerHTML=`<div class="ik"><h2>${winTitle()}</h2><div class="dg"><button class="line" data-a="sonuc">Sonucu gör</button><button class="gold" data-a="yeni">${gunluk?.eslesme||net&&doc?.turnuva?'Fikstüre dön':uzakOda()?'Rövanş iste':net?'Rövanş başlat':'Yeni oyun'}</button></div></div>`;return}
 if(net&&net.wait){B.innerHTML=`<h2>Rakip bekleniyor. Oda kodu: ${esc(net.code)}</h2><p>${WEB?'Davet bağlantısını arkadaşına gönder. Katılınca oyun kendiliğinden başlar.':'Arkadaşın bu sayfayı açıp “İki ayrı cihazda” bölümünden odana katılsın.'}</p>${WEB?'<div class="dg"><button class="gold" data-a="davet">Davet bağlantısını gönder</button></div><p id="dvt"></p>':''}`;return}
 if(net&&net.err){B.innerHTML=`<div class="ik"><div><h2>${net.son?'Oda kapandı':'Hamle gönderilemedi'}</h2><p>${esc(net.err)}</p></div><div class="dg">${net.son?'':'<button class="gold" data-a="gonder">Yeniden gönder</button>'}</div></div>`;return}
 if(!myTurn()){
  const bilgi=bot?'<h2>'+n+' düşünüyor…</h2><p>Bilgisayara karşı · '+SIDE[p]+'</p>':'<h2>Sıra '+n+' oyuncusunda</h2>';
  B.innerHTML=d3()&&!ders?'<div class="sira-bilgi">'+bilgi+'</div>'+yapiSirasi(S):bilgi;
  return;
 }
 const t=S.q[0];
 if(t){const ch=choices(S),sk=canSkip(S)?`<button class="line" data-a="gec">Bu etkiyi geç</button>`:'',bt=(v,l)=>`<button class="line" data-c="${v}">${l}${rehber.karar(S,v)}</button>`,H=(h,s='')=>`<h2>${n}: ${h}${odulRozeti(t.odul)}${yapiRozeti(t.yapi)}${ittifakSecimi(t.boy)}</h2>${s?`<p>${s}</p>`:''}`,more=S.q.filter(q=>q.k===t.k).length;
  if(t.k==='put')B.innerHTML=H(`${Math.min(t.n,S.p[p].units)} birliği nereye koyuyorsun?`)+`<div class="dg">${ch.map(r=>bt(r,RN[r])).join('')}${sk}</div>`;
  else if(t.k==='kill')B.innerHTML=H('hangi bölgeden 1 düşman birliği kaldırıyorsun?')+`<div class="dg">${ch.map(r=>bt(r,`${RN[r]} (${S.reg[r][opp(p)]})`)).join('')}${sk}</div>`;
  else if(t.k==='raze')B.innerHTML=H('hangi düşman kalesini yıkıyorsun?')+`<div class="dg">${ch.map(r=>bt(r,RN[r])).join('')}${sk}</div>`;
  else if(t.k==='move'){const fs=[...new Set(ch.map(x=>x.slice(0,3)))];B.innerHTML=from?H(`${RN[from]} bölgesindeki 1 birlik nereye yürüsün?`)+`<div class="dg">${ch.filter(x=>x.startsWith(from)).map(x=>bt(x,RN[x.slice(4)])).join('')}<button class="line" data-a="vaz">Başka birlik seç</button></div>`:H('hangi bölgeden 1 birlik yürüsün?',more>1?`${more} hareketin var.`:'')+`<div class="dg">${fs.map(r=>`<button class="line" data-f="${r}">${RN[r]} (${S.reg[r][p]})</button>`).join('')}${sk}</div>`}
  else if(t.k==='tok')B.innerHTML=H('bir ittifak jetonu seç')+`<div class="sc2">${ch.map(c=>`<button data-c="${c}"><b>${ic('a-'+TOK[c][0])} ${AL[TOK[c][0]]}</b>${TOK[c][1]}</button>`).join('')}</div>`;
  else if(t.k==='race')B.innerHTML=H('hangi boyun jetonlarına bakıyorsun?','O boyun üstteki 2 jetonu açılır, birini alırsın.')+`<div class="dg">${ch.map(a=>bt(a,ic('a-'+a)+' '+AL[a])).join('')}</div>`;
  else if(t.k==='grey'||t.k==='revive')B.innerHTML=H(t.k==='grey'?'rakibin hangi gri kartı atılsın?':'ıskartadan bedava oynayacağın kartı seç')+`<div class="sc2">${ch.slice().sort().map(i=>`<button data-c="${i}"><b>${CARDS[i].name}</b>${CN[CARDS[i].col]}. ${say(CARDS[i])}</button>`).join('')}</div><div class="dg">${sk}</div>`;
  else if(t.k==='pick')B.innerHTML=H('bir etki seç',`${more} seçimin var.`)+`<div class="dg">${ch.map(x=>bt(x,{kill:'1 düşman birliği kaldır',rob:'Rakipten 1 yarmak eksilt',move:'1 hareket yap'}[x])).join('')}${sk}</div>`;
  return}
 if(sel?.ortulu!=null&&d3()){
  const adet=engeller(S,sel.ortulu).length;
  B.innerHTML='<div class="ik"><div><h2>Kapalı kart</h2><p>Önündeki '+(adet===1?'işaretli kart alınınca':'iki işaretli kart alınınca')+' açılır.</p></div><button class="line" data-a="kapa">Kapat</button></div>';
  return;
 }
 if(plan){B.innerHTML=rehber.secili(S,plan);if(d3())hamleKumesi(B,plan);return}
 const l=S.log.filter(x=>x[0]===opp(p)&&/oynadı|sattı|kurdu/.test(x[1])).at(-1);
 if(d3()&&!ders){
  B.innerHTML='<div class="sira-bilgi"><h2>'+n+', sıra sende.</h2><button data-gez="kart" class="gezi-baslat">Kartlara göz at <span aria-hidden="true">›</span></button>'+
   '<p'+(l?' class="son-hamle"':'')+'>'+(l?esc(names[l[0]])+' '+esc(l[1]):'Açık bir kart ya da yapı seç.')+'</p></div>'+
   '<div class="bakislar" role="group" aria-label="Masa görünümü"><button data-g="genel">Tüm masa</button><button data-g="kartlar">Kartlar</button><button data-g="harita">Harita</button></div>'+
   yapiSirasi(S);
  return;
 }
 B.innerHTML=`<h2>${n}, sıra sende. Açık bir kart ya da yapı seç.</h2>${l?`<p>Son hamle: ${esc(names[l[0]])} ${esc(l[1])}</p>`:''}`}
const WHY={yol:p=>p==='G'?'Tuğ Ötüken’e dikildi.':'Kara Atlılar ulağı yakaladı ve tuğu ele geçirdi.',boy:()=>'Altı boy tek tuğ altında toplandı.',fetih:()=>'Yedi bölgenin tamamına birlik yerleştirildi.',bolge:()=>`Bölgeler: ${SIDE.G} ${S.win.g}, ${SIDE.T} ${S.win.t}.`};
const winTitle=()=>S.win.p?`${esc(names[S.win.p])} kazandı. ${WHY[S.win.by](S.win.p)}`:`Zafer paylaşıldı. ${WHY.bolge()}`;
function sonucGoster(){
 clearTimeout(sonZaman);sohbet.birak();
 const {p,by}=S.win,d=$('son');
 const tur=!p?'berabere':(net||bot)&&p!==me?'yenilgi':'zafer';
 const baslik={berabere:'Beraberlik',yenilgi:'Mağlubiyet',zafer:'Zafer'}[tur];
 const oyuncu=a=>{
  const durum=p?(p===a?'Galip':'Mağlup'):'Berabere';
  return '<div class="taraf '+a+'"><i aria-hidden="true"></i><div><small>'+durum+(me===a?' · Sen':'')+'</small><b>'+esc(names[a])+'</b></div></div>';
 };
 d.className=tur;
 d.innerHTML='<div class="destan" aria-hidden="true"></div><section>'+
  '<div class="fasil">'+S.ch+'. Bölüm</div><h2 id="son-baslik">'+baslik+'</h2>'+
  '<p id="son-neden">'+WHY[by](p)+'</p>'+sonEtkiler+'<div class="taraflar">'+oyuncu(p||'G')+oyuncu(p?opp(p):'T')+'</div>'+
  '<div class="dg"><button class="gold" data-a="yeni">'+(uzakOda()?'Rövanş iste':net?'Rövanş başlat':'Yeni oyun')+'</button>'+
  '<button class="line" data-kapat autofocus>Tahtaya bak</button></div></section>';
 if(biten){
  const dg=d.querySelector('.dg');
  if(biten.eslesme||net&&doc?.turnuva)dg.querySelector('[data-a=yeni]').outerHTML='<button class="gold" data-lige>Fikstüre dön</button>';
  dg.insertAdjacentHTML('afterend','<button class="line ozet-ac" data-ozet>Maç özeti'+(net?'':' ve tekrar')+' ›</button>');
  if(biten.yeni?.length)dg.insertAdjacentHTML('beforebegin','<p class="yeni-nisan">Yeni başarım · '+biten.yeni.map(i=>basarimlar[i][0]).join(' · ')+'</p>');
 }
 d.showModal();
}
let shown=false,sonZaman;
function macSonu(){
 if(!S.win){
  clearTimeout(sonZaman);shown=false;
  if($('son').open)$('son').close();
  return;
 }
 sonucuKaydet();
 if(shown)return;
 shown=true;
 if(sunum.hizli||(!olay.savas&&!olay.fetih&&S.win.by!=='yol')||matchMedia('(prefers-reduced-motion:reduce)').matches)return sonucGoster();
 // Son adımın ve yakalamanın görünmesi için masayı kısa süre açık bırak.
 if(S.win.by==='yol'&&d3()&&V.view!=='genel'){V.setView('genel');gz()}
 const mac=S;
 sonZaman=setTimeout(()=>{if(S===mac&&S.win&&!$('son').open)sonucGoster()},d3()?1800:950);
}
function draw(){if(!S)return;
 if($('mercek').open)$('mercek').close();
 dostHaliniBildir();
 if($('onizleme').open)$('onizleme').close();
 plan=kararAni()?tahmin(S,sel):null;
 olay=izle(S,sel);
 const kritik=['G','T'].some(p=>hedefler(S,p).some(h=>h.kritik));
 const bitis=S.win?(!S.win.p?'berabere':(net||bot)&&S.win.p!==me?'yenilgi':'zafer'):'';
 $('ezgi').dispatchEvent(new CustomEvent('masa',{detail:{olay,ch:S.ch,kritik,bitis}}));
 const yayin=film?.canli?{kod:film.kod,i:film.i}:net&&doc?.turnuva?doc.sesMac:null;
 const sesKodu=yayin?(!S.win&&!film?.son&&!net?.son?yayin.kod+'/'+yayin.i:null):WEB&&net&&!net.son?net.code:null;
 sohbet.oda(sesKodu,me,uzakOda()?!doc.seats[opp(me)]:!!net?.wait,yayin&&uye?{...yayin,ben:uye.id}:null);$('giris').hidden=true;$('oyun').hidden=false;
 $('bol').innerHTML=`${S.ch}. bölüm<span>: ${['','On Yedi Er','Yetmiş Er','Yedi Yüz Er'][S.ch]}</span>${net?`, oda ${esc(net.code)}`:''}`;$('geri').hidden=!!net||!!ders||!!film;$('geri').disabled=!hist.length||!!bot&&!hist.some(s=>s.turn===bot.insan);
 odaGorunumu();stage();drawP('G');drawP('T');drawBar();if(uzakOda()&&net.wait)return;if(d3())draw3();else{drawTrack();drawCards();drawLm();drawMap();sadeSahne(olay)}
 savasBilgisi(olay,d3());
 etkiGoster(olay);
 $('gl').innerHTML=S.log.slice().reverse().map(satir=>{const [p,t]=satir;return `<li class="${p||''}">${p?esc(names[p])+': ':''}${esc(t)}${etkiRozetleri(ittifakEtkileri(satir),yapiEtkileri(satir),yolOdulleri(satir))}</li>`}).join('');
 if(!ders&&!film)macSonu();bilgisayar();cihaz.durum(true,olay)}
/* --- 3B görünüm --- */
let V=null,want3=true,cnv=null,seenQ=null;try{want3=localStorage.getItem('otuken-gor')!=='sade'}catch(e){}
{const g=WEB&&new URLSearchParams(location.search).get('gor');if(g)want3=g!=='sade'}
const d3=()=>!!V&&want3;
function stage(){const on=d3();$('oyun').classList.toggle('d3',on);$('sahne').hidden=!on;$('gor').hidden=!V;$('gor').title='Görünümü değiştir';$('gor').textContent=on?'Sade':'3B';if(!V)return;
 if(!S){V.stop();V.reset();seenQ=null;return}
 if(!on||uzakOda()&&net.wait){V.stop();return}
 if(!V.running)V.resize(true);
 V.start()
}
function gz(){
 $('tahta3').dataset.bakis=V.view;
 geziCiz();
 $('bakis-ac').querySelector('span').textContent=V.view==='genel'?['','On Yedi Er','Yetmiş Er','Yedi Yüz Er'][S.ch]:({yol:'Ötüken Yolu',kartlar:'Kartlar',harita:'Harita'})[V.view];
 document.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===V.view));
 $('takip-ac').setAttribute('aria-pressed',V.view==='yol');
 $('takip-ac').title=V.view==='yol'?'Masaya dön':'Atlıları yakından gör';
 $('tahta3').classList.toggle('yol-yakin',V.view==='yol');
}
function mini(p){
 const P=S.p[p],{f,x}=skills(S,p),r=races(S,p),e=$('m'+p);
 const g=P.cards.map(i=>CARDS[i].give).filter(Boolean),active=S.turn===p&&!S.win;
 const fixed=[...'HGCBO'].map(s=>{
  const n=f.filter(a=>a===s).length;
  return n?'<span class="adet">'+yt(s)+(n>1?' ×'+n:'')+'</span>':'';
 }).join('');
 const choices=x.map(group=>'<span class="vy">'+group.map(yt).join('')+'</span>').join('');
 const tribes=Object.keys(AL).map(a=>'<span data-boy="'+a+'" class="bt'+(r[a]?' v':'')+'" title="'+AL[a]+'">'+ic('a-'+a)+'</span>').join('');
 const chain=g.map(c=>'<span class="zt" title="Zincir: '+ZN[c]+'">'+ic('c-'+c)+'</span>').join('');
 const summary=g.length?'<span class="zTop" title="'+g.map(c=>ZN[c]).join(', ')+'"><svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 14l6-6M8 10l-3 3a4 4 0 005.7 5.7l3-3M16 14l3-3a4 4 0 00-5.7-5.7l-3 3"/></svg>'+g.length+'</span>':'';

 e.className='mini'+(active?' sr':'')+((!me||me===p)&&isimAnahtari(names[p])===isimAnahtari(profil.ad)?' profilim':'');
 const hedef=hedefler(S,p),benim=net&&me===p;
 e.setAttribute('aria-label',names[p]+(benim?' (sen)':'')+' ayrıntıları, '+P.coins+' yarmak, '+hedef.map(h=>h.ad+' '+h.deger+'/'+h.son).join(', ')+(active?', sıra bu oyuncuda':''));
 e.innerHTML='<span class="m1"><span class="arma'+(benim?' benim':'')+'" aria-hidden="true"></span><span class="ad">'+esc(names[p])+'<small>'+SIDE[p]+'</small></span>'+
  '<span class="pr" title="Yarmak">'+ic('i-yarmak')+P.coins+'</span></span>'+
  '<span class="m2">'+hedef.slice(1).map(rehber.ilerleme).join('')+'</span>'+
  '<span class="m4">'+tribes+chain+summary+'</span><span class="m3">'+fixed+choices+'</span>';
}
function detay(){const d=$('detay');d.innerHTML=`<button class="line kp" data-kapat>Kapat</button><h2>Oyuncular</h2><p style="margin-bottom:12px">${$('bol').innerHTML} · Ulak ile Kara Atlılar arasındaki mesafe ${yolKonumlari(S).ara} adım.</p><div class="oy"><section class="op gok" style="--ob:#17707c">${$('oG').innerHTML}</section><section class="op" style="--ob:#7d1b21">${$('oT').innerHTML}</section></div><h2 style="margin-top:18px">Oyun günlüğü</h2><ol>${$('gl').innerHTML}</ol>`;d.showModal()}
function draw3(){
 mini('G');mini('T');takipCiz();
 $('deste-say').innerHTML=kartSayilari(S);
 if(film){gz();V.sync(S,{my:false,sel:null,from:null,hot:[],olay});return}
 const t=S.q[0],w=t&&myTurn()&&['put','kill','raze','move'].includes(t.k)?'harita':'kartlar';
 // Dar ekranlarda da haritayı ve tüm kartları aynı anda göster.
 if(V.view==='yol'&&(S.q.length||S.win||olay.kart||sel&&!sel.masada))V.setView('genel');
 if(w==='harita'&&V.view==='kartlar'&&seenQ!=='bolge'){
  V.setView('harita');seenQ='bolge';
 }else if(w!=='harita'){
  if(seenQ==='bolge'&&V.view==='harita')V.setView('kartlar');
  seenQ='g';
 }
 let don=null;
 if((olay.savas||olay.fetih)&&V.view==='kartlar'&&!sunum.hizli&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  V.setView('harita',true);seenQ='bolge';
  don=()=>{if(V&&V.view==='harita'&&!S?.win){V.setView('kartlar');seenQ=V.land?'g':'kartlar';gz()}};
 }
 gz();V.sync(S,{olay,don,masa:uzakOda()?doc.code+'-'+doc.mac+'-'+S.ch:null,ders:ders&&!ders.bitti?ders.hedef:null,my:myTurn()&&!(net&&(net.wait||net.err)),sel:sel?.masada?null:sel,ortulu:sel?.ortulu,engeller:engeller(S,sel?.ortulu??sel?.i),hot:hots(),from,plan})}
const setG=v=>{want3=v;try{localStorage.setItem('otuken-gor',v?'3b':'sade')}catch(e){}$('v3').setAttribute('aria-pressed',v);$('v2').setAttribute('aria-pressed',!v)};$('v3').onclick=()=>setG(true);$('v2').onclick=()=>setG(false);setG(want3);
$('gor').onclick=()=>{setG(!want3);sel=from=null;draw()};
function drop3(){if(V)V.stop();V=null;cnv&&cnv.remove();if(S)draw()}
async function boot3(){try{const t=document.createElement('canvas');if(!(t.getContext('webgl2')))return;if(!window.THREE)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=WEB?'three.min.js':'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 cnv=document.createElement('canvas');const busy=()=>!S||S.q.length||S.win;$('sahne').prepend(cnv);
 const v=await make3D(window.THREE,cnv,{isaretle,buyut,none(){if(S&&(sel||from)){sel=from=null;draw()}},pickCard(i){
  if(busy()||!myTurn())return;
  if(!S.lay[i].up){
   if(!ders){sel=sel?.ortulu===i?null:{ortulu:i,masada:true};draw()}
   return;
  }
  if(!uygun(i))return;sel=sel&&sel.i===i?null:{i};draw()},pickLm(k){if(busy()||!myTurn()||!uygun(null,k))return;sel=sel&&sel.k===k?null:{k};draw()},region(r){if(S&&S.q.length)region(r);else if(sel){sel=null;draw()}},lost:drop3},{COL,RC,ART});
 V=v;window.oyun3b=v;if(S)draw();else stage();const ob=new ResizeObserver(()=>{if(V&&V.running)V.resize()});ob.observe($('sahne'))}catch(e){console.error(e);cnv&&cnv.remove();V=null}}
/* --- eylemler --- */
const copy=o=>JSON.parse(JSON.stringify(o));
function go(a,otomatik=false){
 if(film)return;
 if(!otomatik&&(!myTurn()||net&&(net.wait||net.err)))return;
 if(ders&&!dersIzin(ders,S,a))return;
 if(net&&doc?.v3)return odaKomut('hamle',{a});
 const b=copy(S);
 try{hamleUygula(S,a);if(ders)ders.bitti=!S.q.length}catch(e){S=b;console.error(e);draw();return}if(gunluk&&!net&&!ders)gunluk.adim.push({...a});hist.push(b);if(hist.length>40)hist.shift();sel=null;from=null;draw();save();see()}
function see(){if(d3())return;const t=S.q[0];if(!t||!myTurn()||!['put','kill','raze','move'].includes(t.k))return;const r=$('har').getBoundingClientRect(),bot=innerHeight-$('cub').offsetHeight;if(r.top<0||r.top+r.height*.6>bot)$('har').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function save(){
 if(ders||film)return;
 if(net)return push();
 if(S.win)donusSil();
 if(gunluk?.eslesme&&S.win)return;
 const anahtar=gunluk?.eslesme?'fikstur-'+gunluk.eslesme:bot?'bot':'yerel';
 if(sakla((uye?uye.id+':':'')+anahtar,{S,names,bot,gunluk})&&!S.win)donusYaz({anahtar,id:gunluk.id});
}
function local(n,s,r=null,d=null,eski=null,eslesme=null){izle(null);bot=r;ders=d;net=null;me=bot?.insan||null;$('oyun').classList.toggle('egitim',!!ders);names=n;S=s||newGame();baslangic(eski,eslesme,!!s);hist=[];sel=from=null;shown=false;draw();save();scrollTo(0,0)}
const dec=c=>{from=null;go({t:'sec',k:c})};
function region(r){const t=S.q[0];if(!t||!myTurn())return;const ch=choices(S);if(t.k==='move'){if(from){if(ch.includes(from+'>'+r))dec(from+'>'+r);else{from=ch.some(x=>x.startsWith(r))&&r!==from?r:null;draw()}}else if(ch.some(x=>x.startsWith(r))){from=r;draw()}}else if(['put','kill','raze'].includes(t.k)&&ch.includes(r))dec(r)}
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
 if(q('[data-incele]'))return rehber.incele(S,plan);
 if(q('[data-kural]'))return $('kural').showModal();if(q('[data-kapat]'))return q('dialog').close();if(e.target.tagName==='DIALOG')return e.target.close();
 if(b=q('[data-g]')){if(sel){sel.masada=true;draw()}V.setView(b.dataset.g);return gz()}if(q('[data-detay]'))return detay();
 if(b=q('[data-k]')){if(S.q.length||S.win)return;const i=+b.dataset.k;if(!myTurn()||!uygun(i))return;sel=sel&&sel.i===i?null:{i};return draw()}
 if(b=q('[data-l]')){if(S.q.length||S.win)return;if(!myTurn()||!uygun(null,b.dataset.l))return;sel=sel&&sel.k===b.dataset.l?null:{k:b.dataset.l};return draw()}
 if(b=q('[data-r]'))return region(b.dataset.r);if(b=q('[data-f]')){from=b.dataset.f;return draw()}if(b=q('[data-c]'))return dec(b.dataset.c);
 if(b=q('[data-a]')){const a=b.dataset.a;if(a==='kapa'){sel=null;draw()}if(a==='vaz'){from=null;draw()}if(a==='gec')dec('skip');
  if(a==='oyna'){const i=sel.i;go({t:'play',i})}if(a==='sat'){const i=sel.i;go({t:'sell',i})}if(a==='kur'){const k=sel.k;go({t:'lm',k})}
  if(a==='sonuc'&&S.win)sonucGoster();if(a==='gonder')push();if(a==='davet')davet();if(a==='yeni'){$('son').open&&$('son').close();if(gunluk?.eslesme||net&&doc?.turnuva){ligeDon()}else net?rematch():local(names,null,bot)}}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('g[data-r]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();region(g.dataset.r)}if(e.key==='Escape'&&S&&(sel||from)&&!document.querySelector('dialog[open]')){sel=from=null;draw()}});
$('geri').onclick=()=>{if(!hist.length)return;izle(null);do{kaydiGeriAl();S=hist.pop()}while(bot&&hist.length&&S.turn!==bot.insan);sel=from=null;draw();save()};
const tam=$('tam'),kok=document.documentElement;
const yerelEkran=window.Capacitor?.Plugins?.OtukenCihaz;
let androidTam=false;
const tamAcik=()=>androidTam||document.fullscreenElement||document.webkitFullscreenElement;
const odak=()=>kok.classList.contains('odak');
const destek=()=>yerelEkran?.tamEkran||document.fullscreenEnabled||document.webkitFullscreenEnabled;
function tamDurum(){
 const acik=!!tamAcik()||odak();
 tam.title=odak()?'Odak modundan çık':acik?'Tam ekrandan çık':destek()?'Tam ekran':'Odak modu';
 tam.setAttribute('aria-label',tam.title);
 tam.setAttribute('aria-pressed',String(acik));
}
async function tamKapat(){
 kok.classList.remove('odak');
 if(androidTam){
  await yerelEkran.tamEkran({acik:false});
  androidTam=false;
 }else if(tamAcik())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 tamDurum();
}
tam.onclick=async()=>{
 if(tamAcik()||odak())return tamKapat();
 try{
  if(yerelEkran?.tamEkran){
   await yerelEkran.tamEkran({acik:true});
   androidTam=true;
  }else if(destek())await (kok.requestFullscreen||kok.webkitRequestFullscreen).call(kok);
  else kok.classList.add('odak');
 }catch{kok.classList.add('odak')}
 tamDurum();
};
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,tamDurum);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&odak()&&!document.querySelector('dialog[open]'))tamKapat();
});
tamDurum();
$('cik').onclick=()=>{if(!film&&!ders)donusSil();panoKapat();izle(null);gunluk=biten=null;bot=ders=null;clearTimeout(dusun);$('oyun').classList.remove('egitim');cihaz.durum(false);$('ezgi').dispatchEvent(new CustomEvent('masa',{detail:{ch:0,olay:{}}}));sohbet.oda(null);tamKapat();if(net&&net.off)net.off();net=null;S=null;$('oyun').hidden=true;$('giris').hidden=false;check();stage();scrollTo(0,0);filmKapat();dostHaliniBildir()};
$('basla').onclick=()=>local({G:$('nG').value.trim()||'Göktürk',T:$('nT').value.trim()||'Tabgaç'});
const stored=(tek=false)=>{try{const x=JSON.parse(localStorage.getItem(cihazAnahtari(tek?'bot':'yerel')));return x&&(!tek||x.bot)&&x.S&&x.S.v===1&&!x.S.win?x:null}catch(e){return null}};
const check=()=>{$('devam').hidden=!stored();$('tek-devam').hidden=!stored(true);donusGoster();sonKayit()};$('devam').onclick=()=>{const x=stored();x&&local(x.names,x.S,null,null,x.gunluk)};
const tab=u=>{
 for(const [id,p,v] of [['s1','yerel',false],['s2','uzak',true],['s3','tek','tek']]){
  $(id).setAttribute('aria-selected',u===v);$(p).hidden=u!==v;
 }
 if(u===true)rooms()
};
$('s1').onclick=()=>tab(false);$('s2').onclick=()=>tab(true);$('s3').onclick=()=>tab('tek');
/* --- iki cihaz --- */
const kimlikUret=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
let tok;try{tok=localStorage.getItem('otuken-kim');if(!tok){tok=kimlikUret();localStorage.setItem('otuken-kim',tok)}}catch(e){tok=kimlikUret()}
let doc=null,roomsOn=false,last=[];
const NOWRITE='Bu oyuna yazma iznin yok. Sayfanın sahibi seni Paylaş menüsünden e-postanla düzenleyici olarak davet etmeli.';
const why=e=>e&&e.code==='invalid_argument'?NOWRITE:'Bağlantı kurulamadı. Biraz sonra yeniden dene.';
const msg=(t,u)=>{$('odalar').innerHTML=`<p class="${u?'uyar':''}">${esc(t)}</p>`};
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),num=(...a)=>a.every(Number.isInteger),all=(a,f)=>Array.isArray(a)&&a.length<200&&a.every(f);
const okS=s=>{try{return s.v===1&&[1,2,3].includes(s.ch)&&'GT'.includes(s.turn)&&s.turn.length===1&&['G','T'].every(p=>{const P=s.p[p];return num(P.coins,P.units,P.forts,P.track)&&all(P.cards,k=>own(CARDS,k))&&all(P.lms,k=>own(LM,k))&&all(P.toks,k=>own(TOK,k))})&&REG.every(r=>num(s.reg[r].G,s.reg[r].T,s.reg[r].fG,s.reg[r].fT))&&all(s.lay,c=>own(CARDS,c.id)&&num(c.r)&&typeof c.x==='number')&&all(s.disc,k=>own(CARDS,k))&&all(s.lmFace,k=>own(LM,k))&&all(s.lmDeck,k=>own(LM,k))&&Object.keys(AL).every(a=>all(s.stacks[a],k=>own(TOK,k)))&&[1,2,3].every(c=>all(s.decks[c],k=>own(CARDS,k)))&&all(s.log,l=>Array.isArray(l)&&[null,'G','T'].includes(l[0])&&typeof l[1]==='string')&&all(s.q,t=>/^(coin|again|rob|fort|track|ally|put|kill|raze|move|grey|revive|race|tok|pick)$/.test(t.k)&&(t.n==null||num(t.n))&&(!t.o||all(t.o,r=>own(RN,r)))&&(!t.c||all(t.c,k=>own(TOK,k)))&&(t.r==null||own(RN,t.r))&&(t.a==null||own(AL,t.a)))&&(s.win===null||([null,'G','T'].includes(s.win.p)&&own(WHY,s.win.by)&&(s.win.by!=='bolge'||num(s.win.g,s.win.t))))}catch(e){return false}};
const okD=d=>d&&typeof d.code==='string'&&num(d.rev)&&d.seats&&d.names&&okS(d.S);
async function rooms(){if(WEB)return wRooms();if(roomsOn)return drawRooms();msg('Odalar aranıyor…');const tm=setTimeout(()=>{if(!roomsOn)msg('Odalara ulaşılamıyor. Bu bölüm, sayfa claude.ai üzerinde ve hesabınla açıkken çalışır.',1)},10000);
 try{db=window.claude&&await window.claude.use('db')}catch(e){}if(!db){clearTimeout(tm);return msg('İki cihazda oynamak için otuken-yolu.vercel.app adresini aç.',1)}
 db.collection('odalar').orderBy('t','desc').limit(12).onSnapshot(s=>{clearTimeout(tm);roomsOn=true;last=s.docs.map(d=>d.data());drawRooms()},e=>{clearTimeout(tm);msg(why(e),1)})}
function drawRooms(){const L=last.filter(d=>d&&d.seats&&d.S&&!(d.S.win));const mine=d=>d.seats.G===tok?'G':d.seats.T===tok?'T':null;const l=L.filter(d=>mine(d)||!d.seats.G||!d.seats.T);
 $('odalar').innerHTML=l.length?l.map(d=>{const m=mine(d),f=d.seats.G?'T':'G';return`<div class="oda"><span><b>${esc(d.code)}</b> ${esc((d.names||{})[d.seats.G?'G':'T']||'')}</span><button class="line" data-oda="${esc(d.code)}">${m?'Devam et':SIDE[f]+' olarak katıl'}</button></div>`}).join(''):'<p>Açık oda yok. Bir oda kur, arkadaşın bu listede görsün.</p>'}
$('odalar').onclick=e=>{const b=e.target.closest('[data-oda]');if(b)WEB?wResume(b.dataset.oda):join(b.dataset.oda)};
const myName=()=>$('nB').value.trim()||profil.ad;
async function host(p){if(WEB)return wHost(p);if(!db)return rooms();const code=Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVYZ'[Math.random()*21|0]).join('');const d={code,t:Date.now(),rev:1,seats:{G:null,T:null},names:{G:'Göktürk',T:'Tabgaç'},S:newGame()};d.seats[p]=tok;d.names[p]=myName();
 try{await db.doc('odalar/'+code).set(d);enter(d,p)}catch(e){msg(why(e),1)}}
$('kurG').onclick=()=>host('G');$('kurT').onclick=()=>host('T');
async function join(code){try{const r=db.doc('odalar/'+code);let d=(await r.get()).data();if(!d)return msg('Oda bulunamadı.',1);let p=d.seats.G===tok?'G':d.seats.T===tok?'T':null;
 if(!p){const a=await r.acquire({holder:tok,ttlMs:5000});if(!a.acquired)return msg('Bu odaya şu an başkası katılıyor. Birazdan yeniden dene.',1);d=copy((await r.get()).data());p=!d.seats.G?'G':!d.seats.T?'T':null;if(!p)return msg('Oda dolmuş.',1);d.seats[p]=tok;d.names[p]=myName();d.rev++;await r.set(d)}
 enter(copy(d),p)}catch(e){msg(why(e),1)}}
function enter(d,p){me=p;hist=[];sel=from=null;shown=false;doc=d;net={code:d.code,wait:!d.seats.G||!d.seats.T,err:null};names={...d.names};S=d.S;draw();scrollTo(0,0);
 net.off=db.doc('odalar/'+d.code).onSnapshot(s=>{const n=s.data();if(!n||!net||n.code!==net.code||n.rev<=doc.rev||!okS(n.S))return;doc=copy(n);net.wait=!n.seats.G||!n.seats.T;names={...n.names};S=doc.S;sel=from=null;draw()},e=>{if(net){net.err=why(e);draw()}})}
let queue=false;
async function push(){if(WEB)return wPush();if(net.busy){queue=true;return}net.busy=true;doc={...doc,t:Date.now(),rev:doc.rev+1,S:copy(S)};const N=net;let bad=null;try{await db.doc('odalar/'+N.code).set(doc)}catch(e){bad=why(e)}N.busy=false;if(net!==N)return;N.err=bad;if(bad)draw();if(queue){queue=false;push()}else if(!bad)draw()}
function rematch(){if(uzakOda())return teklifAc();S=newGame();shown=false;hist=[];sel=from=null;draw();push()}
/* --- web sürümü: odalar sitenin kendi sunucusunda --- */
let wt=0;const wList=()=>{if(uye)return {};try{return JSON.parse(localStorage.getItem('otuken-odalar'))||{}}catch(e){return{}}},wDm=d=>d.rev+'.'+d.t;
function wSave(){if(doc.v3)odaHatirla();if(uye){if(!doc.turnuva)uye.odalar=[doc.code,...uye.odalar.filter(k=>k!==doc.code)].slice(0,12);return}try{const l=wList();l[doc.code]={d:doc,p:me,t:Date.now()};for(const k of Object.keys(l).sort((a,b)=>l[b].t-l[a].t).slice(6))delete l[k];localStorage.setItem('otuken-odalar',JSON.stringify(l))}catch(e){}}
function wRooms(){
 if(uye){
  $('odalar').innerHTML=uye.odalar.length?'<p><b>Son odaların</b></p>'+uye.odalar.map(k=>'<div class="oda"><b>'+esc(k)+'</b><button class="line" data-oda="'+esc(k)+'">Odaya dön</button></div>').join(''):'';
  return;
 }
 const l=Object.values(wList()).filter(r=>okD(r.d)&&(!r.d.S.win||r.d.v3&&r.d.teklif)).sort((a,b)=>b.t-a.t);$('odalar').innerHTML=l.length?'<p><b>Yarım kalan oyunların</b></p>'+l.map(r=>`<div class="oda"><span><b>${esc(r.d.code)}</b> ${esc(r.d.names[opp(r.p==='G'?'G':'T')])}</span><button class="line" data-oda="${esc(r.d.code)}">Devam et</button></div>`).join(''):''}
async function wApi(o,secenek={}){const r=await fetch('api/oda',{method:'POST',headers:{'content-type':'application/json','x-otuken':'1'},body:JSON.stringify({...o,tok}),signal:AbortSignal.timeout(10000),...secenek});if(!r.ok)throw Object.assign(Error('oda '+r.status),{durum:r.status});return r.json()}
const sohbet=sesliSohbet(wApi,istek);
$('menu-konus').onclick=()=>$('konus-yardim').showModal();
$('konus-odalar').onclick=()=>{
 $('konus-yardim').close();
 tab(true);
 $('nB').focus();
};
function wLink(v){if(net&&net.link!==v){net.link=v;if(S)draw()}}
function wEnter(d,p,kir){if(S)return;izle(null);gunluk=null;biten=null;me=p;hist=[];sel=from=null;shown=false;doc=d;names={...d.names};S=doc.S;net={code:d.code,wait:!d.seats.G||!d.seats.T,err:null,link:true,kir,hata:0,dl:0,off:()=>clearTimeout(wt)};if(d.v3)odaBaslat();wSave();draw();scrollTo(0,0);wTick()}
function wTake(d){if(!okD(d)||d.code!==doc.code||d.rev<doc.rev||wDm(d)===wDm(doc))return;doc=copy(d);names={...doc.names};S=doc.S;hist=[];net.wait=!doc.seats.G||!doc.seats.T;net.kir=false;sel=from=null;wSave();draw()}
async function wTick(){clearTimeout(wt);const N=net;if(!N)return;if(doc.v3)return odaYokla(N);if(N.mes){N.tek=true;return}N.mes=true;N.tek=false;const dm=wDm(doc),k=N.kir;let a=null;try{a=await wApi(k?{is:'koy',d:doc}:{is:'bak',kod:N.code,dm})}catch(e){}N.mes=false;if(net!==N)return;
 let ms;if(!a){ms=3000;if(++N.hata>1)wLink(false)}else{N.hata=0;if(a.dolu&&++N.dl<5)N.kir=true;else if(a.dolu){N.err='Bu oda artık başka iki oyuncuya ait. Yeni bir oda kurun.';N.son=true;draw();return}else N.dl=0;if(a.ok&&k&&wDm(doc)===dm)N.kir=false;if(a.yok||a.eski)N.kir=true;if(a.d&&a.d.rev>=doc.rev)wTake(a.d);wLink(true);ms=a.dolu?900:N.kir?250:N.wait||S.win?2000:myTurn()?4000:1200;if(document.hidden&&!N.kir)ms=Math.max(ms,N.wait?3000:15000)}
 if(N.tek)ms=0;wt=setTimeout(wTick,ms)}
function wYeni(p){const code=Array.from({length:5},()=>'ABCDEFGHJKLMNPRSTUVYZ'[Math.random()*21|0]).join(''),d={code,t:Date.now(),rev:1,seats:{G:null,T:null},names:{G:'Göktürk',T:'Tabgaç'},S:newGame()};d.seats[p]=tok;d.names[p]=myName();return d}
async function wHost(p){await hesapHazir;if(wHost.m)return;wHost.m=1;msg('Oda kuruluyor…');const d=wYeni(p);try{const a=await wApi({is:'kur',p,kod:d.code,ad:myName()});if(a.eskiSurum){const y=await wApi({is:'koy',d});if(!y.ok)throw Error();a.d=d}if(!okD(a.d))throw Error();wEnter(a.d,p,false);wRooms()}catch(e){msg('Oda kurulamadı. İnternetini kontrol edip yeniden dene.',1)}wHost.m=0}
async function wJoin(code){await hesapHazir;code=code.trim().toUpperCase();if(!/^[A-Z]{5}$/.test(code))return msg('Oda kodu 5 harftir.',1);if(wList()[code])return wResume(code);msg('Odaya bağlanılıyor…');let a;try{for(let i=0;i<3;i++){a=await wApi({is:'gir',kod:code,ad:myName()});if(!a.yok)break;await new Promise(r=>setTimeout(r,700))}}catch(e){return msg('Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.',1)}if(a.dolu)return msg('Bu odada iki oyuncu var.',1);if(!a.d||!okD(a.d))return msg('Oda bulunamadı. Kodu kontrol et.',1);if(!net){wEnter(a.d,a.d.seats.G===tok?'G':'T',false);wRooms()}}
function wResume(code){const r=wList()[code];if(uye||r?.d?.v3)return odaKurtar({kod:code},t=>msg(t,1));if(r&&okD(r.d)&&(r.p==='G'||r.p==='T')){wEnter(copy(r.d),r.p,false);if(uzakOda()&&doc.bas)net.ozet=true}}
function wPush(){doc={...doc,t:Date.now(),rev:doc.rev+1,S:copy(S)};net.kir=true;wSave();wTick()}
function davet(){const u=location.origin+location.pathname+'?oda='+net.code,o=$('dvt');if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'Ötüken Yolu',text:'Ötüken Yolu oynayalım. Oda: '+net.code,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>{o.textContent='Bağlantı kopyalandı: '+u},()=>{o.textContent=u});else o.textContent=u}
if(WEB){$('katil').hidden=false;$('katilB').onclick=()=>wJoin($('kod').value);$('kod').onkeydown=e=>{if(e.key==='Enter')wJoin($('kod').value)};}
/* MASA EKLERİ */
// Oda bağlantısı üyelik ve misafir kayıtları hazır olduktan sonra açılır.
if(WEB){const k=new URLSearchParams(location.search).get('oda');if(k){tab(true);$('kod').value=k.slice(0,5).toUpperCase()}}
/* --- açılış --- */
$('kyt').innerHTML=Object.keys(SK).map(s=>`<span>${yt(s)} ${SK[s]}, ${SKN[s]}</span>`).join('');
let rz;const ro=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(S&&!d3())drawCards()},60)});ro.observe($('diz'));setTimeout(boot3,30);
const start=d=>{check();if(d&&d.S&&okS(d.S))local(d.names,d.S,d.bot,null,d.gunluk)};
window.claude?.hot?.snapshot?.(()=>S&&!net&&!ders&&!film?{S,names,bot,gunluk}:{});
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
