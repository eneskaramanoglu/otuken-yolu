/* Ötüken Yolu – modeller. Her model parçalardan kurulur, tek geometride birleştirilir. */
function makeModels(T){
const V3=T.Vector3,M4=T.Matrix4,Q=T.Quaternion,E3=T.Euler;
const C={ten:'#e2b184',kahve:'#6b4327',koyu:'#2b1c14',kece:'#efe6d3',is:'#26221d',al:'#b4282f',gok:'#1f98a6',gokk:'#0f5a6b',altin:'#f0b63a',demir:'#9aa4a8',tas:'#a79f90',tasK:'#7d766a',agac:'#8a5a33',agacK:'#5c3a20',cam:'#2f6b3a',camA:'#4a8a45',kar:'#f4f6f3',kum:'#dcb26a',ot:'#8fa650',su:'#3fa0b4',kirmizi:'#a82a2a',cini:'#2a7d8c'};
class B{constructor(){this.p=[]}
 add(g,c,x=0,y=0,z=0,o={}){const m=new M4().compose(new V3(x,y,z),new Q().setFromEuler(new E3(o.rx||0,o.ry||0,o.rz||0)),new V3((o.sx||1)*(o.s||1),(o.sy||1)*(o.s||1),(o.sz||1)*(o.s||1)));this.p.push({g:g.index?g.toNonIndexed():g,c,m,me:!!o.me,gl:!!o.gl});return this}
 use(b,x=0,y=0,z=0,o={}){const m=new M4().compose(new V3(x,y,z),new Q().setFromEuler(new E3(o.rx||0,o.ry||0,o.rz||0)),new V3((o.sx||1)*(o.s||1),(o.sy||1)*(o.s||1),(o.sz||1)*(o.s||1)));for(const q of b.p)this.p.push({...q,m:m.clone().multiply(q.m)});return this}
 bake(f){const l=this.p.filter(f);if(!l.length)return null;let n=0;for(const q of l)n+=q.g.attributes.position.count;const P=new Float32Array(n*3),K=new Float32Array(n*3),v=new V3(),c=new T.Color();let k=0;
  for(const q of l){const a=q.g.attributes.position;c.set(q.c);const flip=q.m.determinant()<0;for(let i=0;i<a.count;i++){const j=flip?i-i%3+(2-i%3):i;v.fromBufferAttribute(a,j).applyMatrix4(q.m);P[k]=v.x;P[k+1]=v.y;P[k+2]=v.z;const s=1;K[k]=c.r*s;K[k+1]=c.g*s;K[k+2]=c.b*s;k+=3}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.computeVertexNormals();g.computeBoundingSphere();return g}}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,flatShading:true}),met=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.85,flatShading:true}),glow=new T.MeshBasicMaterial({vertexColors:true});
const toObj=b=>{const g=new T.Group();for(const[f,m]of[[q=>!q.me&&!q.gl,mat],[q=>q.me,met],[q=>q.gl,glow]]){const x=b.bake(f);if(x){const o=new T.Mesh(x,m);o.castShadow=m!==glow;o.receiveShadow=m!==glow;g.add(o)}}return g};
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s),sph=(r,a=10,b=8)=>new T.SphereGeometry(r,a,b),cone=(r,h,s=10)=>new T.ConeGeometry(r,h,s),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d),tor=(r,t,a=6,b=16,arc=Math.PI*2)=>new T.TorusGeometry(r,t,a,b,arc),dome=(r,s=14)=>new T.SphereGeometry(r,s,6,0,Math.PI*2,0,Math.PI/2);
const lathe=(pts,s=12)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),s);
const ext=(pts,d=.08,bv=.02)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:1,curveSegments:6});g.translate(0,0,-d/2);return g};
/* iki nokta arası silindir */
const bar=(b,c,a,d,r1,r2,o={})=>{const p=new V3(...a),q=new V3(...d),l=p.distanceTo(q),m=new M4().compose(p.clone().add(q).multiplyScalar(.5),new Q().setFromUnitVectors(new V3(0,1,0),q.clone().sub(p).normalize()),new V3(1,1,1));b.p.push({g:cyl(r2,r1,l,o.n||7).toNonIndexed(),c,m,me:!!o.me});return b};
const rnd=s=>{let a=s*9301+49297;return()=>(a=(a*9301+49297)%233280)/233280};

/* --- insanlar (yüz +z) --- */
function hat(b,k,y,z=0){
 if(k==='bork'){b.add(cyl(.2,.21,.11,10),C.kahve,0,y+.04,z).add(cone(.17,.34,10),C.al,0,y+.25,z).add(sph(.035,6,5),C.altin,0,y+.43,z,{me:1})}
 if(k==='tulga'){b.add(lathe([[.2,0],[.195,.1],[.14,.22],[.05,.32],[.02,.42],[0,.42]],10),C.demir,0,y,z,{me:1}).add(cyl(.205,.21,.05,10),C.altin,0,y+.01,z,{me:1}).add(cone(.03,.16,6),C.al,0,y+.48,z).add(box(.36,.2,.06),C.demir,0,y-.1,z-.15,{me:1})}
 if(k==='tang'){b.add(cone(.2,.17,10),C.is,0,y+.12,z).add(cyl(.2,.3,.06,12),C.is,0,y+.02,z).add(sph(.045,6,5),C.al,0,y+.23,z).add(box(.07,.2,.05),C.al,0,y-.1,z-.2)}
 if(k==='kam'){b.add(cyl(.2,.2,.1,10),C.kahve,0,y+.03,z);for(const s of[-1,1]){bar(b,C.kece,[s*.1,y+.06,z],[s*.3,y+.36,z],.03,.02);bar(b,C.kece,[s*.22,y+.24,z],[s*.14,y+.42,z],.02,.012);bar(b,C.kece,[s*.3,y+.36,z],[s*.27,y+.54,z],.02,.01)}for(let i=0;i<5;i++)b.add(box(.04,.18,.02),i%2?C.al:C.gok,-.14+i*.07,y+.14,z+.16,{rz:(2-i)*.15})}
 if(k==='tac'){b.add(cyl(.2,.2,.1,10),C.kahve,0,y+.02,z);b.add(cyl(.205,.19,.08,10),C.altin,0,y+.1,z,{me:1});for(let i=0;i<5;i++){const a=(i-2)*.55;b.add(cone(.05,.22,4),C.altin,Math.sin(a)*.18,y+.22,z+Math.cos(a)*.18,{me:1})}b.add(sph(.15,8,6),C.al,0,y+.1,z)}
 if(k==='sarik')b.add(sph(.2,10,7),C.kece,0,y+.07,z,{sy:.6}).add(cone(.1,.2,8),C.al,0,y+.2,z)}
function person(o={}){const b=new B,r=o.robe||C.gok,t=o.trim||C.altin;
 if(!o.ride){for(const s of[-1,1])b.add(box(.15,.16,.26),C.koyu,s*.12,.08,.04);b.add(cyl(.23,.4,.72,10),r,0,.46,0);b.add(cyl(.405,.41,.06,10),t,0,.13,0);b.add(box(.07,.66,.03),t,.03,.47,.315,{rx:-.23})}
 b.add(cyl(.25,.24,.5,10),o.armor?C.demir:r,0,1.03,0,{me:o.armor,sz:.8});
 if(o.armor)for(let i=0;i<3;i++)b.add(cyl(.262-.004*i,.262,.03,10),C.altin,0,.88+i*.14,0,{me:1,sz:.82});
 else b.add(box(.08,.44,.03),t,-.06,1.05,.195,{rz:.35});
 b.add(cyl(.25,.25,.07,10),C.kahve,0,.8,0,{sz:.85}).add(box(.09,.08,.04),C.altin,0,.8,.21,{me:1});
 b.add(sph(.26,10,6),r,0,1.23,0,{sy:.45,sz:.75});
 b.add(sph(.165,12,9),C.ten,0,1.46,0,{sy:1.1});b.add(sph(.175,10,7),C.koyu,0,1.47,-.035,{sy:1.02});for(const s of[-1,1]){b.add(sph(.02,5,4),C.is,s*.06,1.48,.158);bar(b,C.koyu,[s*.13,1.4,-.1],[s*.17,1.12,-.06],.03,.02)}
 b.add(box(.13,.025,.03),C.koyu,0,1.405,.16);if(o.beard)b.add(cone(.09,.2,6),o.beard===2?'#d8d5cc':C.koyu,0,1.3,.12,{rx:Math.PI});
 hat(b,o.hat||'bork',1.53);
 const R=o.ra||[.34,.95,.22],L=o.la||[-.34,.95,.2],arm=(s,h)=>{const e=[s*.4,1.02,h[2]*.3];bar(b,r,[s*.24,1.22,0],e,.085,.075);bar(b,r,e,h,.075,.06);b.add(sph(.06,7,6),C.ten,...h)};arm(1,R);arm(-1,L);
 const w=o.weapon;
 if(w==='mizrak'){bar(b,C.agac,[R[0],.05,R[2]],[R[0],2.05,R[2]],.022,.018);b.add(cone(.05,.2,5),C.demir,R[0],2.13,R[2],{me:1});b.add(box(.2,.13,.015),o.robe||C.gok,R[0]+.11,1.9,R[2])}
 if(w==='kilic'){b.add(ext([[0,0],[.06,0],[.1,.35],[.2,.62],[.08,.4],[0,.05]],.02,.005),C.demir,R[0],R[1]+.05,R[2],{me:1,s:1.15}).add(box(.16,.03,.05),C.altin,R[0]+.03,R[1]+.05,R[2],{me:1})}
 if(w==='balta'){bar(b,C.agac,[R[0],.5,R[2]],[R[0],1.5,R[2]],.025,.022);b.add(ext([[0,-.08],[.22,-.18],[.27,0],[.22,.18],[0,.08]],.035,.01),C.demir,R[0],1.4,R[2],{me:1})}
 if(w==='yay'){b.add(tor(.5,.022,5,14,2.2),C.agacK,L[0]+.06,L[1]+.05,L[2],{rz:Math.PI-1.1,ry:-Math.PI/2});bar(b,C.kece,[L[0]+.06,L[1]+.5,L[2]-.24],[L[0]+.06,L[1]-.4,L[2]-.24],.006,.006);b.add(cyl(.07,.055,.42,8),C.kahve,.2,1.05,-.22,{rz:-.4});for(let i=0;i<4;i++)b.add(box(.02,.14,.02),i%2?C.al:C.kece,.3+i*.025,1.3,-.24)}
 if(w==='asa'){bar(b,C.agacK,[R[0],.05,R[2]],[R[0],1.75,R[2]],.028,.024);b.add(tor(.1,.02,5,12),C.altin,R[0],1.85,R[2],{me:1});b.add(sph(.05,7,6),C.gok,R[0],1.85,R[2])}
 if(w==='davul'){b.add(cyl(.3,.3,.1,16),C.agac,L[0]+.02,L[1]+.12,L[2]+.06,{rx:Math.PI/2}).add(cyl(.28,.28,.11,16),C.kece,L[0]+.02,L[1]+.12,L[2]+.065,{rx:Math.PI/2}).add(box(.03,.44,.02),C.al,L[0]+.02,L[1]+.12,L[2]+.13).add(box(.44,.03,.02),C.al,L[0]+.02,L[1]+.12,L[2]+.13);bar(b,C.agac,R,[R[0]-.2,R[1]+.2,R[2]+.15],.02,.04)}
 if(w==='tomar')b.add(cyl(.05,.05,.4,8),C.kece,R[0]-.05,R[1]+.02,R[2]+.04,{rz:1.3}).add(cyl(.02,.02,.5,6),C.agacK,R[0]-.05,R[1]+.02,R[2]+.04,{rz:1.3});
 if(w==='kopuz'){b.add(sph(.17,9,7),C.agac,-.02,.95,.3,{sy:1.2,sz:.5});bar(b,C.agacK,[.03,1.05,.3],[.42,1.42,.24],.025,.02)}
 if(w==='kese')b.add(sph(.12,8,7),C.kahve,R[0],R[1]-.1,R[2],{sy:1.15}).add(cyl(.05,.03,.06,7),C.altin,R[0],R[1]+.04,R[2],{me:1});
 if(o.shield){b.add(cyl(.27,.29,.05,14),o.shield===1?r:o.shield,L[0],L[1]+.08,L[2]+.08,{rx:Math.PI/2}).add(tor(.27,.025,5,16),C.altin,L[0],L[1]+.08,L[2]+.1,{me:1}).add(sph(.08,8,6),C.altin,L[0],L[1]+.08,L[2]+.12,{me:1,sz:.6})}
 if(o.cape)b.add(ext([[-.22,0],[.22,0],[.36,-.95],[-.36,-.95]],.03,.01),o.cape,0,1.28,-.2,{rx:.12});
 return b}
/* --- at (yüz +x) --- */
function horse(c='#7a4a2a',o={}){const b=new B,m=o.mane||C.koyu,k=o.pose||'kos';
 b.add(sph(1,12,9),c,0,1.08,0,{sx:.68,sy:.33,sz:.28}).add(sph(.33,10,8),c,.46,1.12,0,{sz:.85}).add(sph(.35,10,8),c,-.48,1.14,0,{sz:.85});
 const kf=k!=='dur',hx=kf?1.3:1.08,hy=kf?1.72:1.86;bar(b,c,[.52,1.2,0],[hx-.12,hy,0],.22,.125,{n:9});b.add(sph(.15,9,7),c,hx-.06,hy+.02,0);bar(b,c,[hx-.04,hy+.02,0],[hx+.34,hy-.2,0],.135,.085,{n:8});b.add(sph(.088,8,6),o.nose||'#4c2f1d',hx+.35,hy-.21,0);
 for(const s of[-1,1]){b.add(cone(.045,.17,5),c,hx-.1,hy+.2,s*.07,{rz:.25});b.add(sph(.022,5,4),C.is,hx+.08,hy+.02,s*.115)}
 for(let i=0;i<6;i++){const t=i/5;b.add(box(.16,.16,.05),m,.42+(hx-.6)*t,1.42+(hy-1.3)*t,0,{rz:.75})}
 b.add(sph(.1,7,6),m,-.82,1.2,0);bar(b,m,[-.8,1.22,0],[kf?-1.2:-.98,kf?1.14:.75,0],.08,.11);bar(b,m,[kf?-1.2:-.98,kf?1.14:.75,0],[kf?-1.5:-1,kf?.95:.45,0],.11,.02);
 const L=kf?[[.48,.14,.95,.75],[.48,-.14,.45,-.75],[-.52,.15,-.95,-.75],[-.52,-.15,-.4,-1.05]]:[[.48,.14,0,0],[.48,-.14,.08,.0],[-.52,.15,-.1,.14],[-.52,-.15,-.05,.08]];
 b.legs=L.map(([x,z,a,d])=>{const g=new B,p=[Math.sin(a)*.5,-Math.cos(a)*.5,0],q=[p[0]+Math.sin(d)*.5,p[1]-Math.cos(d)*.5,0];bar(g,c,[0,0,0],p,.13,.075);bar(g,c,p,q,.065,.05);g.add(cyl(.06,.075,.09,7),C.is,...q);return{x,z,y:1.02,g}});
 if(o.saddle){b.add(box(.52,.07,.6),o.saddle,-.02,1.42,0).add(box(.5,.5,.03),o.saddle,-.02,1.2,.29).add(box(.5,.5,.03),o.saddle,-.02,1.2,-.29);for(const s of[-1,1])b.add(box(.5,.05,.035),C.altin,-.02,.97,s*.292)}
 bar(b,C.al,[hx+.2,hy-.12,.1],[.3,1.5,.1],.012,.012);return b}
const legsIn=b=>{for(const l of b.legs)b.use(l.g,l.x,l.y,l.z);return b};
function rider(o={}){const h=horse(o.horse,{mane:o.mane,saddle:o.saddle||C.al,pose:o.pose});const p=person({...o,ride:1});const b=new B;b.legs=h.legs;b.use(h);b.use(p,-.04,.62,0,{ry:Math.PI/2,rx:0});const r=o.robe||C.gok;b.add(cyl(.24,.32,.2,10),r,-.04,1.46,0);for(const s of[-1,1]){bar(b,r,[0,1.48,s*.2],[.24,1.08,s*.38],.13,.1);bar(b,C.koyu,[.24,1.08,s*.38],[.14,.7,s*.38],.08,.07);b.add(box(.26,.09,.12),C.koyu,.2,.66,s*.38)}
 if(o.lance){bar(b,C.agac,[-.7,1.35,.36],[1.7,2.15,.36],.025,.02);b.add(cone(.05,.24,5),C.demir,1.8,2.19,.36,{me:1,rz:-1.25});b.add(box(.34,.2,.015),r,1.3,1.9,.36,{rz:.32})}
 if(o.tug)b.use(tug(),-.28,1.2,.3,{s:.62});return b}
function tug(){const b=new B;bar(b,C.agacK,[0,0,0],[0,3,0],.045,.04);const head=ext([[-.42,0],[-.4,.5],[-.3,.82],[-.12,.62],[.1,.66],[.62,.42],[.68,.28],[.4,.22],[.62,.14],[.56,.02],[.1,0],[-.02,-.12],[-.4,-.12]],.2,.05);b.add(head,C.altin,.06,3.05,0,{me:1}).add(sph(.04,6,5),C.is,.2,3.52,.16).add(sph(.04,6,5),C.is,.2,3.52,-.16).add(cyl(.16,.13,.12,10),C.altin,0,2.9,0,{me:1});
 for(let i=0;i<7;i++){const a=i/7*6.28,x=Math.cos(a)*.12,z=Math.sin(a)*.12;bar(b,i%2?C.al:C.is,[x,2.85,z],[x*2.4,2.1,z*2.4],.06,.07);bar(b,i%2?C.al:C.is,[x*2.4,2.1,z*2.4],[x*2,1.6-(i%3)*.12,z*2],.07,.015)}return b}
function wolf(c='#8d9aa0',k='kos'){const b=new B,d='#e9ecea',r=k==='kos';b.add(sph(1,11,8),c,0,.62,0,{sx:.52,sy:.2,sz:.17}).add(sph(.23,9,7),c,.32,.66,0,{sz:.85}).add(sph(.19,9,7),c,-.36,.63,0,{sz:.85}).add(sph(.16,8,6),d,.36,.54,0,{sz:.8});
 bar(b,c,[.4,.72,0],[.66,.92,0],.16,.12);b.add(sph(.155,9,7),c,.72,.94,0);bar(b,d,[.78,.91,0],[1.02,.85,0],.085,.05);b.add(sph(.035,6,5),C.is,1.04,.865,0);for(const s of[-1,1]){b.add(cone(.055,.17,4),c,.66,1.12,s*.08);b.add(sph(.018,5,4),'#e6a21c',.83,.98,s*.085)}
 bar(b,c,[-.5,.66,0],[-.86,.74,0],.07,.1);bar(b,c,[-.86,.74,0],[-1.14,.66,0],.1,.02);
 const L=r?[[.34,.1,1,.7],[.34,-.1,.6,-.3],[-.38,.1,-1,-.6],[-.38,-.1,-.5,-1]]:[[.34,.1,0,0],[.34,-.1,.1,0],[-.38,.1,-.2,.2],[-.38,-.1,-.1,.15]];b.legs=L.map(([x,z,a,e])=>{const g=new B,p=[Math.sin(a)*.28,-Math.cos(a)*.28,0],q=[p[0]+Math.sin(e)*.28,p[1]-Math.cos(e)*.28,0];bar(g,c,[0,0,0],p,.075,.045);bar(g,d,p,q,.04,.032);g.add(box(.09,.04,.07),d,q[0]+.02,q[1],0);return{x,z,y:.56,g}});return b}
function camel(c='#b98a52'){const b=new B;b.add(sph(1,11,8),c,0,1.15,0,{sx:.75,sy:.36,sz:.3});for(const x of[-.28,.28])b.add(cone(.24,.42,9),c,x,1.6,0);bar(b,c,[.62,1.15,0],[1,1.2,0],.17,.13);bar(b,c,[1,1.2,0],[1.15,1.75,0],.13,.1);b.add(sph(.13,8,6),c,1.2,1.82,0);bar(b,c,[1.22,1.82,0],[1.5,1.74,0],.1,.07);for(const s of[-1,1]){b.add(sph(.02,5,4),C.is,1.28,1.88,s*.09);for(const x of[-.5,.5]){bar(b,c,[x,1,s*.16],[x+.03,.5,s*.17],.1,.06);bar(b,c,[x+.03,.5,s*.17],[x,.04,s*.17],.06,.06)}b.add(sph(.25,8,7),s>0?C.al:C.gokk,0,1.2,s*.36,{sy:1.2,sz:.6});b.add(box(.05,.5,.02),C.altin,0,1.24,s*.52,{me:1})}bar(b,c,[-.74,1.2,0],[-.9,.8,0],.04,.03);return b}
const sheep=()=>{const b=new B;b.add(ico(.3,1),C.kece,0,.42,0,{sx:1.3}).add(sph(.12,7,6),C.is,.42,.5,0,{sx:1.2});for(const x of[-.2,.2])for(const z of[-.12,.12])bar(b,C.is,[x,.3,z],[x,0,z],.035,.03);return b};
function eagle(){const b=new B,c='#6a4526';b.add(sph(.2,9,7),c,0,0,0,{sx:1.7}).add(sph(.11,8,6),C.kece,.36,.05,0).add(cone(.05,.14,5),C.altin,.5,.02,0,{rz:-1.8});for(const s of[-1,1]){b.add(ext([[-.18,0],[.2,0],[.12,.7],[.02,1.25],[-.1,.8],[-.2,.5]],.04,.01),c,0,.04,0,{rx:s*1.25});b.add(ext([[-.16,.75],[.08,.8],[.02,1.28],[-.08,1]],.05,.01),C.is,0,.05,0,{rx:s*1.25})}b.add(ext([[0,-.1],[0,.1],[-.5,.2],[-.5,-.2]],.04,.01),C.kece,-.25,0,0,{rx:Math.PI/2});return b}
/* --- doğa --- */
const pine=(h=1)=>{const b=new B;bar(b,C.agacK,[0,0,0],[0,.4,0],.07,.05);b.add(cone(.36,.6,7),C.cam,0,.6,0).add(cone(.28,.5,7),'#377a43',0,.92,0,{ry:.5}).add(cone(.18,.42,7),C.camA,0,1.22,0);return b};
const tree=(c='#7f9a3d')=>{const b=new B;bar(b,C.agac,[0,0,0],[0,.6,0],.06,.04);b.add(ico(.3,1),c,0,.85,0,{sy:1.5}).add(ico(.2,1),'#94ad4b',.1,1.15,.05,{sy:1.4});return b};
const rock=(s=1,c=C.tas)=>new B().add(ico(.3,0),c,0,.15,0,{sx:1.3,sy:.8,ry:s}).add(ico(.17,0),C.tasK,.3,.08,.1,{ry:s*2});
function mountain(seed=1,r=1.2,h=1.8,snow=.55,c1='#7e8f86',c2='#5f756f'){const g=new T.ConeGeometry(r,h,11,7).toNonIndexed(),p=g.attributes.position,R=rnd(seed),map={};const b=new B,v=new V3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=[v.x,v.y,v.z].map(n=>Math.round(n*500)+0||0).join();if(!map[k]){const t=(v.y+h/2)/h,n=(1-t)*.34*r;map[k]=t>.98?[0,0,0]:[(R()-.5)*n,(R()-.5)*h*.09*(t>.02?1:0),(R()-.5)*n]}const m=map[k];p.setXYZ(i,v.x+m[0],v.y+h/2+m[1],v.z+m[2])}
 for(let i=0;i<p.count;i+=3){const t=new T.BufferGeometry();const a=p.array.slice(i*3,i*3+9);const y=(a[1]+a[4]+a[7])/3/h;t.setAttribute('position',new T.BufferAttribute(a,3));b.p.push({g:t,c:y>snow?C.kar:y>snow*.55?c1:c2,m:new M4})}return b}
/* --- eşyalar --- */
const yurt=(c=C.kece,d=C.al)=>{const b=new B;b.add(cyl(.62,.64,.5,16),c,0,.25,0).add(lathe([[.7,0],[.6,.14],[.32,.36],[.12,.46],[0,.46]],16),c,0,.5,0).add(cyl(.13,.15,.08,10),C.agacK,0,.97,0).add(cyl(.645,.645,.07,16),d,0,.46,0).add(cyl(.65,.65,.05,16),C.altin,0,.06,0);b.add(box(.3,.42,.06),C.agac,0,.22,.63).add(box(.22,.34,.07),d,0,.2,.64);for(let i=0;i<8;i++){const a=i/8*6.28+.39;bar(b,C.agacK,[Math.cos(a)*.7,.5,Math.sin(a)*.7],[Math.cos(a)*.3,.88,Math.sin(a)*.3],.013,.013)}return b};
const flag=(c,h=1.3)=>{const b=new B;bar(b,C.agacK,[0,0,0],[0,h,0],.025,.02);b.add(ext([[0,0],[.5,-.02],[.4,-.16],[.52,-.32],[0,-.34]],.015,.004),c,.01,h-.02,0).add(sph(.045,7,6),C.altin,0,h+.03,0,{me:1});return b};
const anvil=()=>new B().add(cyl(.34,.4,.4,9),C.agacK,0,.2,0).add(box(.34,.14,.24),C.demir,0,.47,0,{me:1}).add(box(.2,.12,.18),C.demir,0,.58,0,{me:1}).add(box(.62,.16,.28),C.demir,0,.72,0,{me:1}).add(cone(.12,.36,7),C.demir,.48,.73,0,{me:1,rz:-Math.PI/2});
const hammer=()=>{const b=new B;bar(b,C.agac,[0,0,0],[0,.8,0],.04,.035);b.add(box(.36,.2,.18),C.demir,0,.82,0,{me:1});return b};
const fire=()=>{const b=new B;for(let i=0;i<6;i++){const a=i/6*6.28;bar(b,C.agacK,[Math.cos(a)*.42,.04,Math.sin(a)*.42],[Math.cos(a)*-.05,.26,Math.sin(a)*-.05],.06,.05);b.add(ico(.1,0),C.tasK,Math.cos(a+.5)*.52,.06,Math.sin(a+.5)*.52)}b.add(cone(.24,.75,6),'#f26a1b',0,.5,0,{gl:1}).add(cone(.16,.6,5),'#ffb52e',.06,.46,.1,{gl:1}).add(cone(.09,.42,5),'#fff0a8',.02,.36,.16,{gl:1}).add(cone(.1,.4,5),'#ff8a1f',-.16,.4,.04,{gl:1,rz:.2});return b};
const balbal=(c=C.tas)=>new B().add(cyl(.2,.27,1,7),c,0,.5,0,{sz:.75}).add(sph(.19,8,7),c,0,1.14,.01,{sy:1.15,sz:.85}).add(box(.2,.035,.05),C.tasK,0,1.19,.15).add(box(.04,.12,.06),C.tasK,0,1.12,.16).add(box(.16,.03,.05),C.tasK,0,1.04,.15).add(box(.4,.07,.1),C.tasK,0,.72,.15).add(cyl(.06,.045,.1,7),C.tasK,.03,.82,.2);
const stele=()=>{const b=new B;b.add(box(.9,.2,.5),C.tasK,0,.1,0).add(box(.6,1.5,.2),C.tas,0,.95,0).add(cyl(.3,.3,.2,14),C.tas,0,1.7,0,{rx:Math.PI/2});const R=rnd(7);for(let i=0;i<4;i++)for(let j=0;j<8;j++)if(R()>.2)b.add(box(.025+R()*.05,.1,.02),'#57503f',-.2+i*.13,.42+j*.15,.11,{rz:(R()-.5)*1.1});b.add(ext([[-.12,0],[.0,.14],[.13,.02],[.05,-.1]],.03,.005),C.altin,0,1.72,.12,{me:1});return b};
const drum=()=>{const b=new B;b.add(cyl(.5,.5,.2,18),C.agac,0,0,0,{rx:Math.PI/2}).add(cyl(.47,.47,.21,18),'#ead3a4',0,0,.01,{rx:Math.PI/2}).add(box(.03,.86,.02),C.al,0,0,.125).add(box(.86,.03,.02),C.al,0,0,.125).add(tor(.16,.018,5,14),C.gokk,0,0,.12);for(let i=0;i<8;i++){const a=i/8*6.28;b.add(cone(.04,.12,5),C.altin,Math.cos(a)*.53,Math.sin(a)*.53,0,{me:1})}return b};
const sack=(c=C.kahve)=>new B().add(sph(.28,9,7),c,0,.25,0,{sy:1.05}).add(cyl(.13,.07,.13,8),c,0,.56,0).add(tor(.09,.02,5,10),C.altin,0,.51,0,{rx:Math.PI/2});
const coin=()=>new B().add(cyl(.16,.16,.035,14),C.altin,0,.02,0,{me:1}).add(box(.09,.04,.09),C.is,0,.021,0);
const coins=(n=9)=>{const b=new B,R=rnd(n);for(let i=0;i<n;i++)b.use(coin(),(R()-.5)*.7,Math.floor(i/4)*.038,(R()-.5)*.5,{rx:R()*.2});return b};
const silk=()=>{const b=new B,k=[C.al,C.gok,C.altin,'#7a3a86','#e9e2d0'];[[0,.14,-.2],[0,.14,.1],[0,.14,.4],[0,.38,-.05],[0,.38,.25]].forEach((p,i)=>{b.add(cyl(.14,.14,.95,12),k[i],...p,{rz:Math.PI/2}).add(cyl(.045,.045,1.05,8),C.agacK,...p,{rz:Math.PI/2}).add(cyl(.145,.145,.06,12),C.kece,p[0],p[1],p[2],{rz:Math.PI/2})});return b};
const helmet=()=>{const b=new B;hat(b,'tulga',0);return new B().use(b,0,.3,0,{s:2.2})};
const bow=()=>{const b=new B;b.add(ext([[0,-.9],[.1,-.86],[.3,-.5],[.16,0],[.3,.5],[.1,.86],[0,.9],[.2,.5],[.07,0],[.2,-.5]],.05,.01),C.agac,0,0,0);bar(b,C.kece,[.03,-.88,0],[.03,.88,0],.008,.008);bar(b,C.agacK,[-.5,0,.02],[.62,0,.02],.016,.016);b.add(cone(.05,.16,5),C.demir,.7,0,.02,{me:1,rz:-Math.PI/2});b.add(ext([[0,0],[.16,0],[.1,.09],[-.06,.09]],.01,0),C.al,-.48,.0,.02).add(ext([[0,0],[.16,0],[.1,-.09],[-.06,-.09]],.01,0),C.al,-.48,0,.02);return b};
const sword=()=>new B().add(ext([[0,0],[.12,0],[.15,.6],[.24,1.1],[.42,1.5],[.2,1.18],[.06,.7]],.035,.012),C.demir,0,0,0,{me:1}).add(box(.36,.06,.1),C.altin,.06,0,0,{me:1}).add(cyl(.045,.05,.32,7),C.kahve,.06,-.18,0).add(sph(.07,7,6),C.altin,.06,-.37,0,{me:1});
const axe=()=>{const b=new B;bar(b,C.agac,[0,-.6,0],[0,.8,0],.04,.035);b.add(ext([[0,-.1],[.36,-.28],[.46,0],[.36,.28],[0,.1]],.06,.015),C.demir,0,.6,0,{me:1}).add(box(.16,.12,.08),C.demir,-.08,.6,0,{me:1});return b};
const armor=()=>{const b=new B;bar(b,C.agacK,[0,0,0],[0,1.3,0],.04,.04);b.add(cyl(.34,.4,.75,12),C.demir,0,.85,0,{me:1,sz:.7});for(let i=0;i<5;i++)b.add(cyl(.36+.008*i,.365+.008*i,.03,12),i%2?C.al:C.altin,0,1.14-i*.14,0,{me:!(i%2),sz:.72});for(const s of[-1,1])b.add(sph(.18,9,6),C.demir,s*.38,1.14,0,{me:1,sy:.8});b.use(helmet(),0,1.2,0,{s:.55});return b};
const stirrup=()=>new B().add(tor(.34,.045,6,16,Math.PI),C.altin,0,.12,0,{me:1}).add(box(.78,.07,.24),C.altin,0,.1,0,{me:1}).add(tor(.08,.025,5,10),C.altin,0,.52,0,{me:1}).add(box(.09,.6,.03),C.kahve,0,.85,0);
const skin=()=>{const b=new B;b.add(lathe([[0,0],[.3,.02],[.36,.2],[.3,.45],[.12,.62],[.1,.76],[.13,.8]],12),'#7c4d2c',0,0,0).add(tor(.115,.022,5,12),C.altin,0,.64,0,{rx:Math.PI/2,me:1}).add(cyl(.1,.1,.07,10),C.agac,0,.82,0).add(ext([[-.1,0],[0,.14],[.1,0],[0,-.14]],.02,.005),C.al,0,.28,.35,{rx:-.1});return b};
const cup=()=>new B().add(lathe([[0,0],[.14,0],[.2,.12],[.21,.2]],12),C.agac,0,0,0).add(cyl(.185,.185,.02,12),'#f5f1e6',0,.17,0);
const kopuz=()=>{const b=new B;b.add(sph(.3,12,9),C.agac,0,0,0,{sy:1.35,sz:.5}).add(sph(.25,12,6),'#e7cf9f',0,0,.07,{sy:1.3,sz:.35});bar(b,C.agacK,[0,.3,.02],[0,1.25,.02],.045,.035);b.add(box(.12,.2,.05),C.agacK,0,1.32,-.02,{rx:-.3});for(const s of[-1,0,1])bar(b,C.kece,[s*.02,-.2,.17],[s*.014,1.25,.06],.004,.004);return b};
const paw=()=>{const b=new B,g=(x,z,r,q=1)=>b.add(cyl(r,r*1.1,.03,10),'#6e5a3d',x,.02,z,{sz:q});g(0,.1,.2,.85);g(-.22,-.16,.075,1.2);g(-.08,-.28,.08,1.25);g(.08,-.28,.08,1.25);g(.22,-.16,.075,1.2);return b};
const throne=()=>new B().add(box(1,.16,.8),C.altin,0,.08,0,{me:1}).add(box(.84,.3,.6),C.al,0,.3,0).add(box(.9,.9,.12),C.agacK,0,.85,-.34).add(box(.72,.7,.14),C.al,0,.85,-.32).add(sph(.1,8,6),C.altin,-.43,1.36,-.34,{me:1}).add(sph(.1,8,6),C.altin,.43,1.36,-.34,{me:1}).use(wolfHead(),0,1.36,-.34,{s:.5});
function wolfHead(){return new B().add(ext([[-.42,0],[-.4,.5],[-.3,.82],[-.12,.62],[.1,.66],[.62,.42],[.68,.28],[.4,.22],[.62,.14],[.56,.02],[.1,0],[-.02,-.12],[-.4,-.12]],.2,.05),C.altin,0,0,0,{me:1})}
const feather=()=>{const b=new B;b.add(ext([[0,0],[.16,.3],[.2,.8],[.08,1.3],[-.02,1.45],[-.12,1.2],[-.16,.7],[-.08,.2]],.02,.005),'#7a5230',0,0,0).add(ext([[.08,1.3],[-.02,1.45],[-.12,1.2],[-.14,.95],[.15,1]],.025,.005),C.kece,0,0,0);bar(b,C.kece,[0,-.3,.02],[-.02,1.35,.02],.02,.008);return b};
/* duvar, kale, yapılar (yüz +z, tabanı ~2.2 x 1.6) */
const merlons=(b,w,y,z,c,n)=>{for(let i=0;i<n;i++)b.add(box(w/n*.55,.12,.12),c,-w/2+w/n*(i+.5),y+.06,z)};
const tower=(c=C.tas,h=1,r=.3)=>{const b=new B;b.add(box(r*2,h,r*2),c,0,h/2,0).add(box(r*2.3,.1,r*2.3),C.tasK,0,h,0);for(const z of[-1,1]){merlons(b,r*2.3,h+.05,z*r*1.05,c,3)}for(const x of[-1,1])b.add(box(.12,.12,.16),c,x*r*1.05,h+.11,0);b.add(box(.1,.2,.02),C.is,0,h*.6,r+.005);return b};
const roof=(b,w,d,y,c=C.cini,h=.3)=>{
 const g=new T.CylinderGeometry(.35,.72,1,4,1).rotateY(Math.PI/4);
 b.add(g,c,0,y+h/2,0,{sx:w,sy:h,sz:d});
 b.add(box(w*.99,.056,d*.99),'#703315',0,y-.015,0);
 for(const s of[-1,1]){
  for(let i=-3;i<=3;i++){
   bar(b,'#18343b',[i*w*.074,y+h,s*d*.248],[i*w*.122,y+.014,s*d*.51],.013,.013);
  }
  for(const t of[-1,1]){
   bar(b,'#dda458',[s*w*.245,y+h,t*d*.245],[s*w*.504,y+.023,t*d*.504],.019,.028);
   bar(b,c,[s*w*.46,y+.03,t*d*.46],[s*w*.59,y+.14,t*d*.59],.045,.02);
  }
 }
 b.add(box(w*.52,.05,.07),C.altin,0,y+h+.02,0,{me:1});
};
const LMK={
SUY(){const b=new B;b.add(box(2.1,.12,1.5),'#c9a46a',0,.06,0);b.add(box(.9,.7,.8),'#e3c592',-.35,.47,-.15).add(dome(.42),C.cini,-.35,.82,-.15).add(sph(.05,6,5),C.altin,-.35,1.28,-.15,{me:1}).add(box(.28,.4,.04),C.gokk,-.35,.32,.26);b.add(cyl(.15,.19,1.35,10),'#d8b57c',.5,.8,-.3).add(cyl(.2,.2,.08,10),C.cini,.5,1.45,-.3).add(dome(.16,10),C.cini,.5,1.5,-.3);b.add(box(.5,.42,.5),'#d9b880',.62,.33,.35).add(dome(.25,10),'#e9d4a8',.62,.54,.35);for(const[x,c]of[[-.8,C.al],[-.45,C.altin],[0,C.gok]])b.add(box(.3,.03,.3),c,x,.42,.56,{rx:.3}).add(box(.24,.16,.16),C.agac,x,.2,.56);b.use(tree('#6f9440'),.98,.1,-.05,{s:.55});return b},
ERG(){const b=new B;b.use(mountain(3,.95,1.9,.62,'#77857f','#566660'),-.72,0,-.1).use(mountain(8,.85,1.6,.66,'#77857f','#566660'),.78,0,-.15).use(mountain(5,.6,1.1,.8,'#77857f','#566660'),.05,0,-.75);b.add(box(.62,.7,.16),C.agacK,0,.4,.18).add(tor(.31,.07,6,12,Math.PI),C.demir,0,.72,.18,{me:1}).add(cyl(.24,.24,.1,12),'#ff8a2a',0,.5,.23,{rx:Math.PI/2,gl:1}).add(cyl(.14,.14,.12,10),'#ffd77a',0,.5,.24,{rx:Math.PI/2,gl:1});b.use(wolf('#8d9aa0','dur'),.1,0,.72,{s:.5,ry:-.3});return b},
DEM(){const b=new B;b.use(mountain(11,.8,1.3,.9,'#8a8072','#6b6156'),-.6,0,-.35);b.add(box(1.05,.5,.8),C.tasK,.3,.25,-.1).add(box(1.2,.08,.95),C.agacK,.3,.56,-.1,{rx:.12}).add(cyl(.16,.24,1.15,9),C.tas,.72,.72,-.35).add(cyl(.18,.18,.06,9),C.al,.72,1.28,-.35).add(box(.34,.32,.04),'#ff7a1c',.3,.2,.31,{gl:1});for(let i=0;i<3;i++)b.add(ico(.12+.05*i,1),'#cfc9bf',.72+i*.1,1.45+i*.2,-.35);b.use(anvil(),-.25,0,.55,{s:.5}).use(hammer(),.0,.1,.62,{s:.42,rz:-.9});for(let i=0;i<4;i++)b.add(ico(.1,0),'#4a4038',.85+(i%2)*.14,.07+(i>2)*.1,.45+(i>1)*.12);return b},
OTA(){const b=new B;b.add(cyl(1.02,1.1,.14,20),C.tasK,0,.07,0);b.use(yurt('#f3ecdc',C.gokk),0,.14,-.05,{s:1.25});b.add(tor(.82,.035,5,24),C.altin,0,.74,-.05,{rx:Math.PI/2,me:1}).add(cyl(.12,.2,.18,10),C.altin,0,1.42,-.05,{me:1});for(const s of[-1,1])b.use(tug(),s*.85,.1,.45,{s:.42,ry:s>0?0:Math.PI});b.add(box(.34,.04,.55),C.al,0,.17,.86);return b},
BBK(){const b=new B,c='#cfa76c';b.add(box(2,.5,.16),c,0,.25,.55).add(box(2,.5,.16),c,0,.25,-.6).add(box(.16,.5,1.1),c,-.95,.25,0).add(box(.16,.5,1.1),c,.95,.25,0);merlons(b,1.9,.5,.55,c,9);merlons(b,1.9,.5,-.6,c,9);for(const[x,z]of[[-.95,.55],[.95,.55],[-.95,-.6],[.95,-.6]])b.use(tower(c,.85,.2),x,0,z);b.use(tower('#dbb67c',1.35,.3),0,0,-.1);b.add(box(.34,.4,.05),C.agacK,0,.2,.64);b.add(box(.5,.05,.12),C.al,0,.46,.66);return b},
BIN(){const b=new B,c='#d3a368';b.add(box(2.1,1.25,.7),c,0,.62,-.4).add(box(1.9,.2,.6),'#e0b67d',0,1.32,-.42).add(box(2.2,.3,.95),'#c3935a',0,.15,-.2);const R=rnd(4);for(let r=0;r<2;r++)for(let i=0;i<4;i++){if(i===1||i===2&&0)continue;const x=-.78+i*.5+(i>1?.06:0),y=.5+r*.42;b.add(box(.24,.22,.03),C.is,x,y,-.04).add(cyl(.12,.12,.03,10),C.is,x,y+.11,-.04,{rx:Math.PI/2}).add(sph(.05,6,5),C.altin,x,y,-.01,{me:1})}
 for(let i=0;i<4;i++){b.add(box(.62-.07*i,.2,.28),C.al,-.26,.42+i*.27,.02);b.add(box(.8-.08*i,.06,.46),C.cini,-.26,.55+i*.27,.04)}b.add(cone(.1,.24,6),C.altin,-.26,1.58,.04,{me:1});b.use(balbal('#e5c08c'),.95,.28,.12,{s:.5});return b},
CAN(){const b=new B;b.add(box(2.2,.2,1.6),'#d9d2c2',0,.1,0).add(box(1.9,.14,1.35),'#e7e1d3',0,.25,0);for(const x of[-.75,-.38,0,.38,.75])b.add(cyl(.055,.055,.52,7),C.kirmizi,x,.56,.48);b.add(box(1.5,.5,.85),'#c94b3a',0,.56,0);roof(b,2,1.45,.8,C.cini,.28);b.add(box(1,.36,.55),'#c94b3a',0,1.2,0);roof(b,1.4,1,1.34,C.cini,.28);b.add(box(.3,.36,.04),C.agacK,0,.5,.44).add(box(.4,.05,.5),'#cfc6b2',0,.2,.95,{rx:.25}).add(sph(.07,7,6),C.altin,0,1.72,0,{me:1});for(const s of[-1,1])b.use(flag(C.al,.8),s*.98,.2,.62,{s:.8});return b}};
/* Oyun masasındaki minyatürler */
function standard(p){
 const b=new B,c=p==='G'?'#008c9e':'#c91c23';
 bar(b,'#3c2016',[0,0,0],[0,2,0],.042,.027);
 b.add(cone(.085,.28,7),'#ffcd67',0,2.09,0,{me:1});
 const cloth=ext([[0,0],[.33,.04],[.77,-.06],[.58,-.27],[.82,-.55],[.34,-.48],[0,-.54]],.04,.008);
 b.add(cloth,'#ffe08f',0,1.9,0).add(cloth,c,.012,1.86,.003,{sx:.87,sy:.84,sz:1.5});
 for(const z of[-1,1])b.add(box(.19,.19,.022),'#ffd376',.29,1.645,.036*z,{rz:Math.PI/4});
 return b;
}
function gate(){
 const b=new B,sand='#c48a54',wood='#632616',tile='#213540';
 function turret(x,s){
  const t=new B;
  t.add(box(.96,.19,.87),'#71482c',0,.095,0).add(box(.86,.8,.76),sand,0,.48,0);
  t.add(box(.94,.1,.86),wood,0,.88,0).add(box(.8,.39,.69),'#a5351c',0,1.11,0);
  for(const a of[-1,1]){
   t.add(box(.082,.71,.08),'#e9ae6b',a*.377,.5,.367);
   t.add(box(.23,.2,.037),'#291b16',a*.196,1.1,.352);
   t.add(box(.037,.19,.23),'#291b16',a*.401,1.1,0);
  }
  for(const v of[-.4,0,.4])t.add(box(.065,.36,.07),'#ffb951',v,1.12,.38);
  for(const [w,d,y,c,h] of [[1.27,1.12,1.28,'#f0ad58',.14],[1.22,1.07,1.33,tile,.28]])roof(t,w,d,y,c,h);
  t.add(box(.82,.064,.09),'#f2b849',0,1.64,0,{me:1});
  for(const a of[-1,1])t.add(sph(.066,7,4),'#e9a444',a*.42,1.68,0,{me:1});
  t.add(box(.4,.47,.06),'#392019',0,.35,.393).add(cyl(.2,.2,.06,16),'#392019',0,.58,.393,{rx:Math.PI/2});
  for(const a of[-1,1])t.add(box(.15,.42,.028),wood,a*.087,.34,.43);
  for(const y of[.28,.48])t.add(box(.34,.035,.03),'#d59544',0,y,.446);
  b.use(t,x,0,0,{s});
 }
 b.add(box(3.16,.61,.48),sand,0,.31,0).add(box(3.16,.11,.57),'#673721',0,.63,0);
 merlons(b,3.16,.68,.2,'#edbf86',17);merlons(b,3.16,.68,-.2,'#edbf86',17);
 for(const x of[-1,1]){
  turret(x*1.38,.68);b.use(standard('T'),x*.84,.46,.08,{s:.61});
 }
 turret(0,1.12);return b;
}
function stronghold(k,p){
 const b=new B,c=p==='G'?'#00859b':'#b11227';
 b.add(cyl(1.06,1.13,.13,20),'#402218',0,.065,0,{sz:.65})
  .add(cyl(1.07,1.11,.08,20),'#ffcd66',0,.15,0,{sz:.65,me:1})
  .add(cyl(1.065,1.065,.11,20),c,0,.245,0,{sz:.65});
 b.use(LMK[k](),0,.29,-.07,{s:k==='ERG'?.63:.84});
 for(const x of[-.45,-.28,0,.28,.45])b.add(box(.114,.097,.063),'#ffd08b',x,.342,.58);
 b.add(box(1.46,.12,.115),'#ae6835',0,.245,.55);
 b.add(box(.38,.16,.15),c,0,.256,.564);
 b.add(box(.088,.088,.022),'#ffe19c',0,.27,.65,{rz:.785});
 for(const s of[-1,1]){
  b.add(box(.3,.32,.29),'#c88947',s*.75,.42,.41);
  b.add(box(.36,.085,.34),'#ffe1a0',s*.75,.6,.41);
  b.add(box(.252,.034,.248),c,s*.75,.65,.41);
  for(const x of[-1,1])for(const z of[-1,1])b.add(box(.084,.09,.091),'#dba66b',s*.75+x*.13,.68,.41+z*.12);
  b.add(box(.08,.15,.03),'#44281e',s*.75,.44,.556);
 }
 b.use(standard(p),.74,.58,.42,{s:.91,rx:-.2});
 return b;
}
function guard(p){
 const g=p==='G',c=g?'#009eaf':'#cd1626',dark=g?'#034658':'#731321',gold='#ffc863';
 const b=new B,man=person({robe:c,trim:gold,armor:1,hat:g?'tulga':'tang',ra:[.36,1.08,.17],la:[-.22,.98,.31]});
 b.add(cyl(.413,.43,.105,20),'#2b1813',0,.057,0)
  .add(cyl(.404,.413,.044,20),gold,0,.131,0,{me:1})
  .add(cyl(.384,.39,.04,20),c,0,.17,0);
 for(const s of[-1,1]){
  man.add(sph(.155,8,5),dark,s*.275,1.21,.001,{sy:.71});
  man.add(cyl(.14,.16,.048,10),gold,s*.28,1.183,0,{me:1});
 }
 man.add(ext([[-.23,0],[.23,0],[.39,-.94],[0,-1.1],[-.39,-.94]],.035,.012),c,0,1.29,-.16,{rx:.28});
 // Kalkanlar masa kamerasına doğru eğilir.
 const shield=new B;
 shield.add(cyl(.341,.355,.087,20),gold,0,0,0,{rx:Math.PI/2,me:1})
  .add(cyl(.305,.305,.099,20),c,0,0,0,{rx:Math.PI/2})
  .add(tor(.245,.014,4,20),'#ffe59c',0,0,.057)
  .add(sph(.108,9,6),gold,0,0,.07,{me:1,sz:.75});
 for(let i=0;i<(g?8:4);i++){
  const a=i*Math.PI/(g?4:2);
  shield.add(box(.046,.092,.016),'#fff1ac',Math.sin(a)*.166,Math.cos(a)*.166,.056,{rz:-a});
 }
 man.use(shield,-.15,1,.36,{rx:-.63,ry:-.18});
 bar(man,'#56311d',[.33,.06,.17],[.394,2.23,.17],.037,.027);
 man.add(cone(.084,.31,6),'#ffeabc',.397,2.32,.17,{me:1});
 man.add(ext([[0,0],[-.34,-.025],[-.235,-.115],[-.35,-.22],[0,-.19]],.02,.005),c,.39,2.135,.17);
 man.add(cyl(g?.201:.25,g?.21:.26,.062,14),gold,0,1.57,0,{me:1});
 man.add(ico(.112,1),c,0,g?1.94:1.8,-.085,{sz:1.7,sy:1.2});
 return b.use(man,0,.185,0);
}
// Masa taşları ve hücum aynı biniciyi kullanır. Hareketli sürümde bacaklar ayrı kalır.
function suvari(p,kos=false){
 const gok=p==='G',renk=gok?'#00bfca':'#ea2028',koyu=gok?'#054f63':'#2c1c2b',altin='#ffcf65';
 const at=rider({robe:koyu,trim:altin,hat:gok?'tulga':'tang',armor:1,
  horse:gok?'#d89c57':'#39252c',mane:'#271a1c',saddle:renk,pose:'dur',la:[-.22,1.08,.36],ra:[.3,1.11,.34]});
 // Deri dizginler, yaldızlı eyer örtüsü ve omuzluklar
 for(const s of [-1,1]){
  bar(at,'#43211a',[1.31,1.7,s*.115],[.31,1.66,s*.27],.019,.023);
  bar(at,altin,[1,1.95,s*.115],[1.32,1.67,s*.105],.035,.028);
  at.add(sph(.055,6,4),altin,1.32,1.67,s*.105,{me:1})
   .add(box(.65,.45,.06),altin,-.22,1.12,.297*s)
   .add(box(.58,.39,.065),renk,-.22,1.13,.301*s)
   .add(box(.17,.17,.04),'#ffe695',-.37,1.14,.347*s,{rz:.785})
   .add(ico(.17,1),gok?'#f3dfb7':'#927049',-.04,1.84,.249*s,{sy:.8});
 }
 at.add(ext([[0,.01],[-.38,-.05],[-.97,-.15],[-.82,-.26],[-1,-.43],[-.6,-.46],[0,-.37]],.05,.008),renk,-.15,1.97,0);
 at.add(sph(.126,8,5),renk,-.12,2.48,0,{sx:1.6,sy:.83});
 if(gok){
  at.use(bow(),-.39,1.73,-.32,{s:.64,rz:.42});
  at.use(sword(),.35,1.73,.33,{s:.78,rz:kos?-.99:-.28});
  at.add(cyl(.295,.295,.065,16),altin,-.12,1.66,.375,{rx:1.57})
    .add(cyl(.25,.25,.08,16),koyu,-.12,1.66,.38,{rx:1.57});
  at.use(wolfHead(),-.15,1.58,.42,{s:.26});
 }else{
  for(const s of [-1,1]){
   at.add(box(.53,.20,.083),'#ed2631',-.1,1.81,.254*s);
   bar(at,altin,[.18,2.06,s*.13],[-.41,1.53,s*.13],.034,.025);
  }
  at.add(cyl(.23,.25,.069,12),altin,-.04,2.24,0);
  bar(at,'#b77b34',[-.56,.91,.35],[1.65,2.95,.35],.038,.024);
  at.add(cone(.087,.45,6),'#ffebc4',1.78,3.08,.35,{rz:-.83,me:1})
    .add(ext([[0,0],[-.58,-.06],[-.4,-.16],[-.61,-.3],[-.23,-.24]],.02,.005),renk,1.52,2.83,.35);
 }
 if(kos)return at;
 const b=new B;
 for(const [r,h,y,c] of [[1.04,.14,.07,'#381d13'],[1.02,.055,.166,altin],[.99,.1,.24,renk],[.87,.032,.30,koyu]])
  b.add(cyl(r,r+.016,h,28),c,0,y,0);
 b.add(tor(.92,.021,4,28),altin,0,.301,0,{rx:Math.PI/2,me:1});
 for(let j=0;j<12;j++)b.add(box(.084,.023,.084),altin,.79*Math.sin(j*.524),.32,.79*Math.cos(j*.524),{ry:.785+j*.524});
 return b.use(legsIn(at),-.1,.34,0);
}
function cavalry(p){
 const g=p==='G',c=g?'#06a9bb':'#ce1828',trim='#ffcf6b';
 const b=rider({robe:g?C.gokk:'#261d26',trim,hat:g?'tulga':'tang',horse:g?'#96502a':'#382325',
  armor:1,saddle:c,tug:g,lance:!g,la:[-.27,1.03,.35],ra:[.25,1,.37]});
 const cape=ext([[0,0],[-.37,-.1],[-.81,-.12],[-1.18,-.32],[-.82,-.34],[-1,-.56],[-.47,-.47],[0,-.52]],.05,.012);
 b.add(cape,trim,-.16,1.92,0,{sy:1.06}).add(cape,c,-.165,1.895,0,{sz:1.55,sy:.9});
 for(const s of[-1,1]){
  const z=.312*s;
  b.add(box(.4,.37,.052),c,-.24,1.19,z);
  b.add(box(.18,.18,.065),trim,-.285,1.18,z,{rz:Math.PI/4,me:1});
  bar(b,trim,[.38,1.36,z*.8],[.68,.95,z*.72],.034,.028);
  bar(b,'#522417',[1.22,1.83,s*.11],[1.51,1.55,s*.109],.022,.025);
  bar(b,'#37201a',[1.51,1.55,s*.109],[.32,1.63,s*.245],.013,.016);
  b.add(sph(.048,7,5),trim,1.5,1.55,s*.112,{me:1});
  b.add(sph(.133,9,5),c,-.075,1.848,s*.25,{sy:.7});
 }
 return b;
}
const cache={};const get=(k,f)=>{if(!cache[k])cache[k]=toObj(f());return cache[k].clone()};
/* hareketli bacaklı model */
function runner(b,key){const g=new T.Group,legs=[];const c=cache['R'+key]||(cache['R'+key]={b:toObj(b),l:b.legs.map(l=>({...l,o:toObj(l.g)}))});g.add(c.b.clone());for(const l of c.l){const o=l.o.clone();o.position.set(l.x,l.y,l.z);g.add(o);legs.push(o)}g.userData.legs=legs;return g}
return{B,C,T,toObj,get,standard,gate,stronghold,guard,suvari,cavalry,runner,person,horse,legsIn,rider,tug,wolf,camel,sheep,eagle,pine,tree,rock,mountain,yurt,flag,anvil,hammer,fire,balbal,stele,drum,sack,coin,coins,silk,helmet,bow,sword,axe,armor,stirrup,skin,cup,kopuz,paw,throne,feather,tower,LMK,mat,met,rnd,box,cyl,sph,ico,bar,cone}}
