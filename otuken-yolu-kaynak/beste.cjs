// Tuğun Peşinde • Ötüken Yolu. 6/8, noktalı dörtlük 72, 72 ölçü.
// Örnek ses kullanılmaz. Node.js ve FFmpeg ile çalışır.
const {spawnSync}=require('node:child_process'),path=require('node:path');
const sr=44100,N=120*sr,L=new Float32Array(N),R=new Float32Array(N);
const {sin,cos,PI,exp,pow,min,max}=Math,tau=PI*2,beat=5/18;
let seed=682;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const hz=n=>440*pow(2,(n-69)/12);
function note(at,len,pan,gain,sample){
 const a=gain*Math.sqrt((1-pan)/2),b=gain*Math.sqrt((1+pan)/2);
 let j=(Math.round(at*beat*sr)+N)%N;
 for(let i=0;i<len*sr;i++){
  const t=i/sr,y=sample(t)*min(1,(len-t)*40);
  L[j]+=y*a;R[j]+=y*b;if(++j===N)j=0;
 }
}
// İki telde farklı perde, vuruş ve sönüm.
function pluck(at,n,amp=1,pan=-.33){
 const f=hz(n),p=rand()*.6;
 for(const side of [-1,1]){
  const w=tau*f*(1+side*.0016),k=.86+rand()*.25;
  note(at+.023*side,3.1,pan+.15*side,.083*amp*k,t=>{
   const x=w*t-.32*exp(-53*t);
   const body=sin(x)+.44*sin(2.001*x+.5)*exp(-t*1.8);
   const string=.46*sin(3.002*x+p)+.21*sin(4.007*x)+.16*sin(6.014*x);
   return (1-exp(-560*t))*exp(-2.25*t)*(body+exp(-5*t)*string+.24*(rand()*2-1)*exp(-135*t));
  });
 }
}
// Nefesli ezgi. Kısa geçişler, hava sesi ve nota sonunda hafif vibrato.
function flute(at,n,steps,from=0,amp=1){
 const len=steps*beat+.09,w=tau*hz(n),phase=rand()*tau;
 let air=0,low=0;
 const slide=(hz(n+from)/hz(n)-1)*w*.046;
 note(at,len,.14,.137*amp,t=>{
  const env=min(1,t/.105,(len-t)/min(.23,len*.46));
  const vibr=.32*min(1,t*1.8)*sin(30*t+phase)+.16*sin(12*t);
  air+=.43*(2*rand()-1-air);low+=.08*(air-low);
  const a=w*t+slide*(1-exp(-t/.046))+vibr+.035*air;
  return env*(.89+.09*sin(7*t+phase))*(sin(a)+.156*sin(2*a)+.095*sin(3*a)+.036*sin(4*a)+.14*(air-low));
 });
}
// Yaylı bas ve uzun beşliler
function bow(at,n,steps,amp,pan){
 const len=steps*beat+1.25,w=tau*hz(n),p=rand()*tau;
 note(at-1.95,len,pan,.084*amp,t=>{
  const u=min(1,t/1.16,(len-t)/1.2),v=.25*sin(t*3.2+p)+.09*sin(t*19);
  const a=w*t+v;return (.5-.5*cos(PI*u))*(.92+.07*sin(t*4+p))*
   (sin(a)+.4*sin(a*1.998+p)+.31*sin(a*3.001)+.12*sin(a*4.006)+.065*sin(5*a)+.05*sin(7*a+p));
 });
}
function drum(at,amp,rim=false){
 let v=0;const f=tau*(rim?149:68)*(1+rand()*.03);
 note(at,1.25,rim?.31:-.07,amp*(rim?.071:.19),t=>{
  v+=.19*(2*rand()-1-v);
  const a=f*t-2.9*exp(-42*t);
  return (1-exp(-550*t))*(exp(-(rim?11:6.8)*t)*(sin(a)+.38*sin(a*1.53)+.14*sin(2.13*a))+
   (rim?2.4:1.1)*v*exp(-34*t));
 });
}
const harmony=[
 [38,45,50,57,62,65],[36,43,48,55,62,67],[34,41,50,53,57,65],
 [31,43,50,55,58,62],[33,45,52,57,60,64],[41,48,53,57,60,65]
];
const paths=[
 [0,0,1,0,2,3,0,0],[0,0,1,1,2,3,0,0],[5,5,1,1,3,3,4,0],
 [0,0,1,1,2,3,0,0],[3,3,2,2,1,1,0,0],[0,0,1,1,2,3,0,0],
 [5,5,1,1,3,3,4,0],[3,3,2,2,1,1,0,0],[0,0,1,1,2,3,0,0]
];
const phrases=[
 [[0,62,4,-1],[4.6,65,1.25],[6,67,2,-2],[8,69,6,-2],[15,67,2],[17,65,3],[20,62,2],
  [24,60,3],[27,62,4,-2],[32,65,1.6],[34,67,2],[36,65,3,2],[39,62,6]],
 [[0,69,5,-2],[5,72,1],[6,74,4,-2],[11,72,2],[13,69,3],[16,67,4,2],[22,65,2],
  [24,67,5,-2],[30,65,2],[32,62,3],[36,60,3],[40,57,5,3]],
 [[2,55,3],[5,57,7,-2],[14,60,2],[16,62,4,-2],[23,65,1],[24,67,5,-2],[30,65,2],[33,60,3],[36,62,8,-2]],
 [[0,67,2],[2,69,4,-2],[7,74,3,-2],[10,72,2],[12,69,6,3],[21,67,2],[24,65,3],
  [27,67,2],[30,62,3],[34,60,1.6],[36,62,8,-2]]
];
const lead=[-1,0,1,-1,2,0,1,3,-1];
for(let part=0;part<9;part++){
 const start=part*48;
 if(lead[part]>=0)for(const [t,n,d,s] of phrases[lead[part]])flute(start+t,n,d,s||0,part===4?.87:1);
 const energy=[.24,.55,.76,.58,.36,.79,1,.69,.18][part];
 for(let i=0;i<8;i++){
  const t=start+i*6,c=harmony[paths[part][i]],swing=()=>rand()*.066-.033;
  if(i%2===0||paths[part][i-1]!==paths[part][i]){
   const len=i%2===0&&paths[part][i]===paths[part][i+1]?12:6;
   bow(t,c[0],len,1.38,-.13);bow(t,c[1],len,.75,.3);
   if(energy>.5)bow(t,c[2],len,.46,-.56);
  }
  pluck(t,c[2],.91);
  if(part!==8||i<5){
   pluck(t+2+swing(),c[3],.68);pluck(t+3+swing(),c[i%2?4:5],.8,.34);
   if(energy>.42)pluck(t+4+swing(),c[3],.43);
   if(i%2===0)pluck(t+5+swing(),c[4],.46,.32);
   if(energy>.7&&i%2===1)pluck(t+5.5,c[3],.44);
  }
  if(energy>.4){
   drum(t,energy);drum(t+3,.67*energy,i%2===1);
   if(energy>.6){drum(t+2.08,.42*energy,true);drum(t+4.53,.54*energy,true)}
   if(i===7)drum(t+5,.6*energy);
  }
 }
}
for(const s of [0,144,384]){
 for(const [t,n] of [[1,69],[4,74],[10,72],[13,67],[17,65],[19,62],[26,65],[29,69],[33,67],[37,65],[40,62]])
  pluck(s+t,n,.72,.44);
}
// Dairesel yankı kuyruğu döngü sınırında kesilmez.
function space(src,other,delay){
 const wet=new Float32Array(N);
 for(const ms of [61,73,89,97,109,127]){
  const size=Math.round((ms+delay)*sr/1000),buf=new Float32Array(size);
  let lp=0,j=0;
  for(let i=-sr*5;i<N;i++){
   const k=i<0?N+i:i;
   lp+=.19*(buf[j]-lp);buf[j]=.6*src[k]+.4*other[k]+lp*.79;
   if(i>=0)wet[i]+=lp*.125;
   if(++j===size)j=0;
  }
 }
 for(const n of [701,439,239]){
  const line=new Float32Array(n+delay*3);let j=0;
  for(let i=-sr;i<N;i++){
   const k=i<0?N+i:i,x=wet[k],y=line[j]-.59*x;line[j]=x+.59*y;
   if(i>=0)wet[i]=y;if(++j===line.length)j=0;
  }
 }
 return wet;
}
const a=space(L,R,0),b=space(R,L,7),mix=new Float32Array(2*N);
for(let i=0;i<N;i++){
 mix[2*i]=Math.tanh((L[i]+a[i]*.93)*1.31);mix[2*i+1]=Math.tanh((R[i]+b[i]*.93)*1.31);
}
const dest=path.join(__dirname,'kaynak','tugun-pesinde.mp3');
const run=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','160k','-metadata','title=Tuğun Peşinde','-metadata','album=Ötüken Yolu',dest],{input:Buffer.from(mix.buffer)});
if(run.error)throw run.error;
if(run.status!==0)throw Error(String(run.stderr));
console.log(dest);
