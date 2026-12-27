const $=i=>document.getElementById(i),say=t=>$('h').textContent=t;
onerror=(m,u,l)=>say('خطأ: '+m+' ('+l+')');
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);window.createImageBitmap=undefined;
let S={car:0,wx:0,q:1,cs:1,bs:1,pos:{},flip:{}};try{Object.assign(S,JSON.parse(localStorage.td||'{}'))}catch(e){}
const save=()=>{try{localStorage.td=JSON.stringify(S)}catch(e){}};
const rn=new T.WebGLRenderer({antialias:true});rn.outputEncoding=T.sRGBEncoding;document.body.prepend(rn.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.3,900);sc.background=new T.Color();sc.fog=new T.Fog(0,50,500);
const hemi=new T.HemisphereLight(0xbcd4ff,0x40352c,1),sun=new T.DirectionalLight(0xffe2bb,1.5);sun.position.set(40,80,30);sc.add(hemi,sun);
const size=()=>{rn.setPixelRatio(Math.min(devicePixelRatio,[.75,1.2,2][S.q]));rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.far=[300,600,1200][S.q];cam.updateProjectionMatrix()};addEventListener('resize',size);
// lossless asset loading
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>{s.remove();ok()};s.onerror=()=>no(new Error('ملف ناقص '+src));document.body.append(s)});
async function glb(key){window.A={};const parts=[];for(let i=0;i<LIST.files[key];i++){await script('data/'+key+'_'+i+'.js');const b=atob(A[key]),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);parts.push(u);delete A[key]}
const buf=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',g=>ok(g.scene),no))}
// triangle grid for exact collisions
const CELL=4,grid=new Map();let tri;
function build(city){city.updateMatrixWorld(true);const ms=[];city.traverse(o=>o.isMesh&&ms.push(o));let n=0;for(const m of ms)n+=(m.geometry.index||m.geometry.attributes.position).count/3;tri=new Float32Array(n*9);const v=V();let t=0;
for(const m of ms){const g=m.geometry,p=g.attributes.position,I=g.index,c=I?I.count:p.count;for(let i=0;i+2<c;i+=3,t++){for(let k=0;k<3;k++){v.fromBufferAttribute(p,I?I.getX(i+k):i+k).applyMatrix4(m.matrixWorld);tri.set([v.x,v.y,v.z],t*9+k*3)}
const o=t*9,xs=[tri[o],tri[o+3],tri[o+6]],zs=[tri[o+2],tri[o+5],tri[o+8]];
for(let a=Math.floor(Math.min(...xs)/CELL);a<=Math.floor(Math.max(...xs)/CELL);a++)for(let b=Math.floor(Math.min(...zs)/CELL);b<=Math.floor(Math.max(...zs)/CELL);b++){const k=a+','+b;let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(t)}}}}
const ray=new T.Ray(),A0=V(),B0=V(),C0=V(),hp=V();
let PX=0,PZ=0,CX=0,CZ=0,SY=0,W0=0,D0=0;const tiles=[];
function cast(o,d,far){if(PX){o=o.clone();o.x-=Math.round((o.x-CX)/PX)*PX;o.z-=Math.round((o.z-CZ)/PZ)*PZ;if(d.y<-.9&&(Math.abs(o.x-CX)>W0/2||Math.abs(o.z-CZ)>D0/2))return{y:SY,dist:o.y-SY,n:V(0,1,0)}}ray.set(o,d);let best=null,bd=far;const keys=new Set();for(const s of[0,.5,1])keys.add(Math.floor((o.x+d.x*far*s)/CELL)+','+Math.floor((o.z+d.z*far*s)/CELL));
for(const k of keys)for(const t of grid.get(k)||[]){A0.fromArray(tri,t*9);B0.fromArray(tri,t*9+3);C0.fromArray(tri,t*9+6);if(ray.intersectTriangle(A0,B0,C0,false,hp)){const dist=hp.distanceTo(o);if(dist<bd){bd=dist;best={y:hp.y,dist,n:V().subVectors(B0,A0).cross(V().subVectors(C0,A0)).normalize()}}}}return best}
// realism: reflections, shadows, lights, sound
const es=new T.Scene();es.background=new T.Color(0x506080);[[0,30,0,50,1,50,0xdfe8ff],[0,8,-40,60,6,1,0xffc08a],[35,12,0,1,8,30,0xffffff],[-35,12,0,1,8,30,0x8899cc],[0,-20,0,80,1,80,0x222222]].forEach(a=>{const m=new T.Mesh(new T.BoxGeometry(a[3],a[4],a[5]),new T.MeshBasicMaterial({color:a[6]}));m.position.set(a[0],a[1],a[2]);es.add(m)});
const env=new T.PMREMGenerator(rn).fromScene(es,0,.1,200).texture;
function shine(o){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;const f=x=>{if(!x.isMeshStandardMaterial)return x;let p=x;if(!x.transparent&&!x.isMeshPhysicalMaterial){p=new T.MeshPhysicalMaterial();T.MeshStandardMaterial.prototype.copy.call(p,x);p.defines={STANDARD:'',PHYSICAL:''};p.clearcoat=1;p.clearcoatRoughness=.08}p.envMap=env;p.envMapIntensity=1.1;return p};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)})}
rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;sc.add(sun.target);sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:200});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;
const SPEC=[{top:55,acc:15,grip:8},{top:62,acc:17,grip:9},{top:48,acc:19,grip:7},{top:68,acc:16,grip:8.5},{top:80,acc:22,grip:10},{top:70,acc:20,grip:7.5}];
let au,osc,gain,filt;addEventListener('pointerdown',()=>{if(au){au.resume();return}try{au=new AudioContext();osc=au.createOscillator();osc.type='sawtooth';filt=au.createBiquadFilter();filt.type='lowpass';gain=au.createGain();gain.gain.value=0;osc.connect(filt);filt.connect(gain);gain.connect(au.destination);osc.start()}catch(e){au=null}});
// car + cloth flag
const car=new T.Group(),body=new T.Group(),model=new T.Group();body.add(model);car.add(body);sc.add(car);car.rotation.order='YXZ';
const fg=new T.PlaneGeometry(1,.5,10,4),flag=new T.Mesh(fg,new T.MeshStandardMaterial({color:0xff4f81,side:T.DoubleSide}));flag.position.set(.7,2,1.5);flag.rotation.y=-Math.PI/2;body.add(flag);const base=fg.attributes.position.array.slice();
const heads=[-.7,.7].map(x=>{const l=new T.SpotLight(0xfff2d0,0,60,.5,.5);l.position.set(x,.8,-2);l.target.position.set(x,0,-20);car.add(l,l.target);return l}),tail=new T.PointLight(0xff1020,0,7);tail.position.set(0,.8,2.7);car.add(tail);
const cache={};let busy=false;
async function setCar(i){if(busy)return;busy=true;const key=LIST.cars[i];say('بيحمّل العربية…');try{if(!cache[key]){const o=await glb(key);let s=new T.Box3().setFromObject(o).getSize(V());const w=new T.Group(),r=new T.Group();r.add(o);if(s.x>s.z)r.rotation.y=Math.PI/2;const b=new T.Box3().setFromObject(r),c=b.getCenter(V());s=b.getSize(V());r.position.set(-c.x,-b.min.y,-c.z);w.add(r);shine(w);w.scale.setScalar(4.6/s.z);cache[key]=w}
model.clear();model.add(cache[key]);S.car=i;save()}catch(e){say('خطأ: '+e.message)}busy=false}
// weather
const rg=new T.BufferGeometry(),ra=new Float32Array(9000);for(let i=0;i<9000;i++)ra[i]=Math.random();rg.setAttribute('position',new T.BufferAttribute(ra,3));
const rain=new T.Points(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'uniform float t;void main(){vec3 p=vec3((position.x-.5)*60.,fract(position.y-t*1.3)*25.,(position.z-.5)*60.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=40./-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'void main(){if(abs(gl_PointCoord.x-.5)>.12)discard;gl_FragColor=vec4(.7,.8,1.,.6);}'}));rain.frustumCulled=false;sc.add(rain);
const bolt=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xeef4ff,fog:false}));bolt.frustumCulled=false;sc.add(bolt);
function frac(a,b,o,d,out){if(!d)return out.push(b);const m=a.clone().lerp(b,.5);m.x+=(Math.random()-.5)*o;m.z+=(Math.random()-.5)*o;frac(a,m,o/2,d-1,out);frac(m,b,o/2,d-1,out)}
const W=[[0x8fc4f0,80,600,1.1,1.5],[0x6c7a8c,30,300,.8,.5],[0x2b3244,30,260,.6,.2],[0xb8bec6,8,90,1,.3],[0x070b1c,30,350,.35,.25]];
function weather(){const w=W[S.wx];sc.background.set(w[0]);sc.fog.color.set(w[0]);sc.fog.near=w[1];sc.fog.far=w[2];hemi.intensity=w[3];sun.intensity=w[4];rain.visible=S.wx==1||S.wx==2;sun.castShadow=S.q>0}
// controls and menu
const key={};let edit=false;
for(const[id,ch,x,y]of[['l','◀',3,70],['r','▶',15,70],['g','⛽',86,70],['b','■',74,70],['n','✋',86,42]]){const e=document.createElement('button');e.className='c';e.textContent=ch;document.body.append(e);const p=S.pos[id]||[x,y],put=()=>{e.style.left=p[0]+'%';e.style.top=p[1]+'%';e.style.transform='scale('+S.bs+')'};put();e.put=()=>{if(!S.pos[id]){p[0]=x;p[1]=y}put()};
e.onpointerdown=v=>{v.preventDefault();e.setPointerCapture(v.pointerId);if(!edit)key[id]=1};e.onpointermove=v=>{if(edit&&v.buttons){p[0]=Math.max(0,Math.min(90,v.clientX/innerWidth*100-4));p[1]=Math.max(0,Math.min(80,v.clientY/innerHeight*100-8));S.pos[id]=p;put();save()}};e.onpointerup=e.onpointercancel=()=>key[id]=0;e.oncontextmenu=v=>v.preventDefault()}
const km={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'g',ArrowDown:'b',' ':'n'};onkeydown=e=>key[km[e.key]]=1;onkeyup=e=>key[km[e.key]]=0;
const menu=$('m');$('o').onclick=()=>{if(edit){edit=false;$('o').textContent='⚙ الإعدادات';return}const open=menu.style.display!='block';menu.style.display=open?'block':'none';$('o').textContent=open?'✕ ارجع للعب':'⚙ الإعدادات'};
for(const id of['car','wx','q','cs','bs']){const e=$(id);if(id=='car')LIST.names.forEach((n,i)=>e.add(new Option(n,i)));e.value=S[id];e.oninput=()=>{if(id=='car')return setCar(+e.value);S[id]=+e.value;save();size();weather();document.querySelectorAll('.c').forEach(b=>b.put())}}
$('ed').onclick=()=>{edit=true;menu.style.display='none';$('o').textContent='✔ تم'};
$('fl').onclick=()=>{S.flip[S.car]=!S.flip[S.car];save()};
// 6 km2 world: 15 x 14 repeated blocks with streets between
function world(city){const b=new T.Box3().setFromObject(city),sz=b.getSize(V()),c=b.getCenter(V());W0=sz.x;D0=sz.z;CX=c.x;CZ=c.z;PX=W0+14;PZ=D0+14;SY=spawn.y;
const mat=new T.MeshStandardMaterial({color:0x24262c,roughness:.8}),first=new T.Group();first.add(city);
for(const[w,d,x,z]of[[14,PZ,CX+PX/2,CZ],[PX,14,CX,CZ+PZ/2]]){const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,SY,z);m.receiveShadow=true;first.add(m)}
for(let i=0;i<9;i++){const g=i?first.clone():first;sc.add(g);tiles.push(g)}}
function stream(){const ix=Math.round((car.position.x-CX)/PX),iz=Math.round((car.position.z-CZ)/PZ),R=[40,90,180][S.q];let n=0;for(let a=ix-1;a<=ix+1;a++)for(let b=iz-1;b<=iz+1;b++){const g=tiles[n++],dx=Math.max(0,Math.abs(car.position.x-CX-a*PX)-PX/2),dz=Math.max(0,Math.abs(car.position.z-CZ-b*PZ)-PZ/2);g.position.set(a*PX,0,b*PZ);g.visible=a>=-7&&a<=7&&b>=-7&&b<=6&&Math.hypot(dx,dz)<R}}
// vehicle physics
const spawn=V(),vel=V();let h=0,vy=0,air=false,last=0,t=0,next=3,flash=0;const down=V(0,-1,0);
const respawn=()=>{car.position.copy(spawn);vel.set(0,0,0);vy=0};$('rs').onclick=respawn;
function step(dt){const fw=V(-Math.sin(h),0,-Math.cos(h)),rt=V(Math.cos(h),0,-Math.sin(h));let f=vel.dot(fw),s=vel.dot(rt);const C=SPEC[S.car]||SPEC[0];
if(!air){f+=((key.g?C.acc*(1-.5*Math.max(0,f)/C.top):0)-(key.b?(f>1?30:9):0))*dt;f*=1-.15*dt;s*=Math.exp(-(key.n?1.2:S.wx==1||S.wx==2?C.grip*.55:C.grip)*dt);if(key.n)f*=1-.6*dt;f=Math.max(-12,Math.min(C.top,f));
h+=((key.l?1:0)-(key.r?1:0))*Math.max(-1,Math.min(1,f/8))*(key.n?2.6:1.7)/(1+Math.abs(f)/40)*dt}
vel.copy(fw).multiplyScalar(f).addScaledVector(rt,s);const sp=vel.length();
if(sp>.2){const d=vel.clone().normalize();for(const off of[-.9,0,.9]){const o=car.position.clone().addScaledVector(rt,off);o.y+=.8;const q=cast(o,d,2.4+sp*dt);if(q&&Math.abs(q.n.y)<.5){const n=q.n.setY(0).normalize();if(n.dot(d)>0)n.negate();vel.addScaledVector(n,-1.3*vel.dot(n)).multiplyScalar(.6);break}}}
car.position.addScaledVector(vel,dt);
if(PX){const x=Math.max(CX-7.4*PX,Math.min(CX+7.4*PX,car.position.x)),z=Math.max(CZ-7.4*PZ,Math.min(CZ+6.4*PZ,car.position.z));if(x!==car.position.x||z!==car.position.z){car.position.x=x;car.position.z=z;vel.set(0,0,0)}}
const H=[[-1,-1.6],[1,-1.6],[-1,1.6],[1,1.6]].map(([a,b])=>{const o=car.position.clone().addScaledVector(rt,a).addScaledVector(fw,-b);o.y+=1.5;const q=cast(o,down,40);return q?q.y:null}),ok=H.filter(v=>v!==null);
const gy=ok.length?ok.reduce((a,b)=>a+b)/ok.length:-1e9;vy-=22*dt;car.position.y+=vy*dt;air=car.position.y>gy+.15;
if(!air){const rise=(gy-car.position.y)*Math.min(1,14*dt);car.position.y+=rise;vy=Math.max(0,rise/dt*.5)}
if(car.position.y<spawn.y-30)respawn();
if(ok.length==4&&!air){body.rotation.x+=(Math.atan2((H[0]+H[1]-H[2]-H[3])/2,3.2)-body.rotation.x)*8*dt;body.rotation.z+=(Math.atan2((H[1]+H[3]-H[0]-H[2])/2,2)-s*.008+((key.l?1:0)-(key.r?1:0))*Math.min(.06,Math.abs(f)*.002)-body.rotation.z)*8*dt}
car.rotation.y=h;return f}
function loop(ms){requestAnimationFrame(loop);const dt=Math.min(.04,(ms-last)/1000||.016);last=ms;t+=dt;const paused=menu.style.display=='block';
const f=paused?0:step(dt);stream();model.scale.setScalar(S.cs);model.rotation.y=S.flip[S.car]?Math.PI:0;
const p=fg.attributes.position;for(let i=0;i<p.count;i++){const u=base[i*3]+.5;p.setZ(i,Math.sin(u*7-t*(5+Math.abs(f)/4))*.15*u)}p.needsUpdate=true;fg.computeVertexNormals();
rain.material.uniforms.t.value=t;rain.position.copy(car.position);
if(S.wx==2&&(next-=dt)<0){next=2+Math.random()*5;flash=1;const a=car.position.clone().add(V((Math.random()-.5)*100,90,-120)),pts=[a];frac(a,V(a.x,car.position.y,a.z),30,6,pts);bolt.geometry.setFromPoints(pts)}
flash*=Math.exp(-6*dt);bolt.visible=S.wx==2&&flash>.1;hemi.intensity=W[S.wx][3]+flash*2;
const want=car.position.clone().add(V(Math.sin(h)*10,4.5,Math.cos(h)*10));cam.position.lerp(want,Math.min(1,6*dt));cam.lookAt(car.position.x,car.position.y+1.2,car.position.z);
const a=Math.abs(f),gear=Math.min(5,Math.floor(a/13)),rpm=a/13-gear;if(au){osc.frequency.value=45+rpm*90+gear*9;filt.frequency.value=300+rpm*900+(key.g?600:0);gain.gain.value=paused?0:key.g?.09:.045}
heads.forEach(l=>l.intensity=S.wx==4||S.wx==2?2:0);tail.intensity=key.b?2.5:S.wx==4?.7:0;
sun.position.copy(car.position).add(V(20,40,15));sun.target.position.copy(car.position);
if(!paused)say(Math.round(a*3.6)+' كم/س   غيار '+(f<-1?'R':gear+1));rn.render(sc,cam)}
(async()=>{try{size();weather();say('بيحمّل مدينة طوكيو… ممكن تاخد دقيقة');const city=await glb('city');city.traverse(m=>{if(m.isMesh)m.receiveShadow=true});sc.add(city);say('بيجهّز التصادمات…');await new Promise(r=>setTimeout(r,50));build(city);
let best=null;for(let a=-30;a<=30;a+=5)for(let b=-30;b<=30;b+=5){const q=cast(V(a,100,b),down,200);if(q&&Math.abs(q.n.y)>.9&&(!best||q.y<best.y))best=V(a,q.y,b)}spawn.copy(best||V());world(city);respawn();cam.position.copy(spawn).y+=10;await setCar(S.car<LIST.cars.length?S.car:0);requestAnimationFrame(loop)}catch(e){say('خطأ: '+e.message)}})();
