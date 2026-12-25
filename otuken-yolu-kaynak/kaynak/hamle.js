/* Görsel geri bildirim. Oyun durumu burada yalnızca okunur. */
function makeMotion({T,canvas,cam,calm}){
 const effects=[],flights=new Set(),animations=new Set();
 const ring=new T.RingGeometry(.93,1,52).rotateX(-Math.PI/2);
 const fleck=new T.OctahedronGeometry(1);
 const dummy=new T.Object3D;
 const pools=[[],[]];
 const tint={G:0x72ede6,T:0xff8959};
 let money=null;
 function sparkle(group,pos,radius,kind,delay=0){
  if(calm)return;
  const dust=kind==='dust',pool=pools[+dust];
  let fx=pool.pop();
  if(!fx){
   const root=new T.Group;
   const circle=new T.Mesh(ring,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));
   const bits=new T.InstancedMesh(fleck,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}),dust?7:14);
   bits.frustumCulled=false;circle.visible=!dust;
   circle.raycast=bits.raycast=()=>{};
   root.add(circle,bits);fx={root,circle,bits,pool,dust};
  }
  const {root,circle,bits}=fx;
  circle.material.color.set(tint[kind]||0xffd268);
  bits.material.color.set(dust?0xe8c590:0xffdb7a);
  root.position.copy(pos);root.position.y+=.054;root.visible=false;
  group.add(root);fx.radius=radius;fx.t=-delay;effects.push(fx);
 }
 function frame(dt){
  for(let j=effects.length-1;j>=0;j--){
   const f=effects[j],{root,circle,bits,dust,radius}=f;
   f.t+=dt;if(f.t<0)continue;
   const u=f.t/(dust?.39:.63);
   if(u>=1){
    root.removeFromParent();f.pool.push(f);effects.splice(j,1);continue;
   }
   root.visible=true;
   circle.material.opacity=.92*(1-u)*(1-u);
   circle.scale.setScalar(radius*(.2+.94*(1-(1-u)**3)));
   bits.material.opacity=(dust?.58:1)*(1-u*u);
   for(let i=0;i<bits.count;i++){
    const a=i*2.39996,r=radius*(.16+u*(.5+(i*7%11)*.065));
    const height=dust?.1+.17*u:(.14+.47*((i*3)%7)/6)*4*u*(1-u);
    dummy.position.set(r*Math.cos(a)-(dust?u*.38:0),height,r*Math.sin(a));
    dummy.rotation.set(a+u*5,u*9,a*.5);
    const size=(dust?.113:.056)*(1-u*.65);
    dummy.scale.set(size,dust?size:size*1.9,size);
    dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix);
   }
   bits.instanceMatrix.needsUpdate=true;
  }
 }
 function animate(el,frames,opts){
  const a=el.animate(frames,opts);animations.add(a);
  a.onfinish=a.oncancel=()=>{animations.delete(a);if(flights.delete(el))el.remove()};
 }
 function center(el){
  const b=el.getBoundingClientRect();
  return {x:b.left+b.width/2,y:b.top+b.height/2};
 }
 function point(v){
  const b=canvas.getBoundingClientRect(),p=v.clone().project(cam);
  return {x:b.left+(p.x+1)*b.width/2,y:b.top+(1-p.y)*b.height/2};
 }
 function coins(start,end,count){
  const dx=end.x-start.x,dy=end.y-start.y;
  for(let i=0;i<Math.min(5,count);i++){
   const o=document.createElement('i');
   o.className='ucan-yarmak';o.setAttribute('aria-hidden','true');
   o.style.left=start.x+'px';o.style.top=start.y+'px';
   flights.add(o);document.body.append(o);
   const frames=Array.from({length:25},(_,j)=>{
    const t=j/24,x=dx*t+Math.sin(t*Math.PI)*(i%2?36:-36);
    const y=dy*t-(56+8*i)*4*t*(1-t);
    return {transform:'translate3d('+x+'px,'+y+'px,0) rotateY('+(720*t)+'deg) scale('+(1+.45*Math.sin(t*Math.PI)-.36*t)+')',opacity:Math.min(1,t*9,(1-t)*12)};
   });
   animate(o,frames,{duration:610,delay:i*76+70,fill:'both',easing:'cubic-bezier(.2,.45,.63,1)'});
  }
 }
 function change(S,source){
  if(calm)return;
  for(const p of 'GT'){
   const delta=S.p[p].coins-(money?.[p]??S.p[p].coins);
   if(!delta)continue;
   const counter=document.querySelector('#m'+p+' .pr');
   if(!counter)continue;
   const target=center(counter);
   if(delta>0&&source)coins(point(source),target,delta);
   animate(counter,[{transform:'scale(1)'},{transform:'scale(1.14)',background:delta>0?'#8c5919':'#80251c',color:'#fff'},{transform:'scale(1)'}],
    {duration:480,delay:delta>0&&source?475:0,easing:'ease-out'});
  }
  money={G:S.p.G.coins,T:S.p.T.coins};
 }
 function clear(){
  money=null;
  for(const fx of effects){fx.root.removeFromParent();fx.pool.push(fx)}
  effects.length=0;
  for(const a of animations)a.cancel();
  animations.clear();for(const el of flights)el.remove();flights.clear();
 }
 return {sparkle,frame,change,clear,get aktif(){return effects.length>0}};
}
