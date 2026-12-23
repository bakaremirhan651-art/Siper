/* SIPER - 3B taktik savas dronlari (harici model yok, PBR malzemeler, paylasilan geometri) */
export function createDrones(THREE,{mergeGeometries,env,sn,onBolt,onFire,hfov=66}){
const V3=THREE.Vector3,Q=THREE.Quaternion,E=THREE.Euler,M4=THREE.Matrix4;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),D2R=Math.PI/180;
const scene=new THREE.Scene();scene.environment=env;scene.environmentIntensity=1.35;
const cam=new THREE.PerspectiveCamera(40,2,.1,150);
const world=new THREE.Group();scene.add(world);               // sensorle doner: dronlar dunyada sabit
const sun=new THREE.DirectionalLight(0xffffff,2.8);sun.position.set(-4,7,5);scene.add(sun);
const rim=new THREE.DirectionalLight(0x7fb0ff,1.5);rim.position.set(5,2,-6);scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff,.5));

/* ---------- dokular ---------- */
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const glowTex=tex(64,64,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
const ringTex=tex(128,128,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.72,'rgba(255,255,255,.9)');g.addColorStop(.86,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
const bladeTex=tex(128,128,(x,w)=>{            // donen pervane: 2 kanat + hareket bulaniklik
  x.translate(w/2,w/2);
  for(let b=0;b<2;b++){x.save();x.rotate(b*Math.PI);
    const g=x.createRadialGradient(0,0,6,0,0,w/2);g.addColorStop(0,'rgba(210,225,240,.55)');g.addColorStop(1,'rgba(210,225,240,.08)');x.fillStyle=g;
    x.beginPath();x.moveTo(0,0);x.arc(0,0,w/2-2,-1.05,0);x.closePath();x.fill();
    x.fillStyle='rgba(235,243,252,.85)';x.beginPath();x.moveTo(0,0);x.arc(0,0,w/2-2,-.12,0);x.closePath();x.fill();x.restore()}
  x.fillStyle='rgba(255,255,255,.04)';x.beginPath();x.arc(0,0,w/2-2,0,7);x.fill();
  x.fillStyle='rgba(30,34,40,.9)';x.beginPath();x.arc(0,0,7,0,7);x.fill()});

/* ---------- paylasilan geometri / malzeme ---------- */
const carbon=new THREE.MeshStandardMaterial({color:0x14171b,metalness:.8,roughness:.42,envMapIntensity:1.7});
const metal=new THREE.MeshStandardMaterial({color:0x3b424b,metalness:.95,roughness:.27,envMapIntensity:2.1,side:THREE.DoubleSide});
const accent=new THREE.MeshStandardMaterial({color:0x9b1c10,emissive:0x2a0400,metalness:.5,roughness:.5,envMapIntensity:1.2});
const mk=(g,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>{g.applyMatrix4(new M4().compose(new V3(...p),new Q().setFromEuler(new E(...r)),new V3(...s)));return g};
const TIPS=[[.72,.04,.6],[-.72,.04,.6],[.72,.04,-.6],[-.72,.04,-.6]];
function armGeo(t){const L=Math.hypot(...t),g=new THREE.CylinderGeometry(.028,.042,L,8);
  g.applyMatrix4(new M4().compose(new V3(t[0]/2,t[1]/2,t[2]/2),new Q().setFromUnitVectors(new V3(0,1,0),new V3(...t).normalize()),new V3(1,1,1)));return g}
const cParts=[mk(new THREE.SphereGeometry(.5,20,14),[0,0,0],[0,0,0],[.95,.32,1.5]),
  mk(new THREE.BoxGeometry(.5,.03,.3),[0,.02,-.78],[.4,0,0]),mk(new THREE.BoxGeometry(.03,.2,.3),[.18,.08,-.7],[.3,0,0]),mk(new THREE.BoxGeometry(.03,.2,.3),[-.18,.08,-.7],[.3,0,0])];
const mParts=[mk(new THREE.SphereGeometry(.42,16,10),[0,.1,-.08],[0,0,0],[.92,.42,1.25]),
  mk(new THREE.SphereGeometry(.16,14,10),[0,-.12,.62]),mk(new THREE.BoxGeometry(.34,.1,.7),[0,-.17,-.05]),
  mk(new THREE.CylinderGeometry(.015,.015,.22,6),[0,.3,-.4]),mk(new THREE.BoxGeometry(.2,.012,.12),[0,.2,-.2])];
const aParts=[mk(new THREE.BoxGeometry(.03,.05,.9),[.43,.04,0]),mk(new THREE.BoxGeometry(.03,.05,.9),[-.43,.04,0]),mk(new THREE.BoxGeometry(.5,.012,.05),[0,.26,.05])];
for(const t of TIPS){
  cParts.push(armGeo(t));
  for(const a of [0,Math.PI/2])cParts.push(mk(new THREE.BoxGeometry(.7,.014,.03),[t[0],t[1]+.03,t[2]],[0,a+.4,0]));      // motor kafesi
  mParts.push(mk(new THREE.CylinderGeometry(.075,.085,.11,14),[t[0],t[1]+.05,t[2]]));                                       // motor
  mParts.push(mk(new THREE.CylinderGeometry(.37,.37,.11,30,1,true),[t[0],t[1]+.04,t[2]]));                                   // kanalli fan
  mParts.push(mk(new THREE.TorusGeometry(.37,.022,8,30),[t[0],t[1]+.095,t[2]],[Math.PI/2,0,0]));
  mParts.push(mk(new THREE.TorusGeometry(.37,.022,8,30),[t[0],t[1]-.015,t[2]],[Math.PI/2,0,0]));
}
const carbonGeo=mergeGeometries(cParts),metalGeo=mergeGeometries(mParts),accentGeo=mergeGeometries(aParts);
cParts.concat(mParts,aParts).forEach(g=>g.dispose());
const discGeo=new THREE.CircleGeometry(.34,28).rotateX(-Math.PI/2);
const discMat=new THREE.MeshBasicMaterial({map:bladeTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:.9});
const eyeGeo=new THREE.SphereGeometry(.075,14,10),shellGeo=new THREE.SphereGeometry(.5,14,10),proxyGeo=new THREE.SphereGeometry(.72,8,6);
const coneGeo=new THREE.ConeGeometry(.5,3.4,14,1,true).translate(0,-1.7,0).rotateX(-(Math.PI/2-.3));
const underMat=new THREE.SpriteMaterial({map:glowTex,color:0x3a9bff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75});
const thrustMat=new THREE.SpriteMaterial({map:glowTex,color:0xff9a3a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55});
const hideMat=new THREE.MeshBasicMaterial({visible:false});
const sphereGeo=new THREE.SphereGeometry(1,16,12);
const shardGeos=[new THREE.BoxGeometry(.11,.02,.06),new THREE.BoxGeometry(.07,.025,.09),new THREE.TetrahedronGeometry(.05)];
const shardMat=new THREE.MeshStandardMaterial({color:0x2a2f36,metalness:.95,roughness:.35,envMapIntensity:1.8});
const boltGeo=new THREE.BoxGeometry(.03,.03,1.2).translate(0,0,.6),boltMat=new THREE.MeshBasicMaterial({color:0xff6a30,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.95,toneMapped:false});

/* ---------- parcacik havuzlari (tek Points, ozel shader) ---------- */
const VS='attribute float aSize;attribute float aAlpha;attribute vec3 aColor;uniform float uScale;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uScale/max(.1,-mv.z),0.,180.);vA=aAlpha;vC=aColor;}';
const FS='varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vA;if(a<.01)discard;gl_FragColor=vec4(vC,a);}';
function Pool(N,additive){
  const pos=new Float32Array(N*3),siz=new Float32Array(N),alp=new Float32Array(N),col=new Float32Array(N*3);
  const vel=new Float32Array(N*3),life=new Float32Array(N),mx=new Float32Array(N),s0=new Float32Array(N),s1=new Float32Array(N),a0=new Float32Array(N),gr=new Float32Array(N),dr=new Float32Array(N);
  const g=new THREE.BufferGeometry();
  const A=[['position',pos,3],['aSize',siz,1],['aAlpha',alp,1],['aColor',col,3]].map(([n,arr,k])=>{const a=new THREE.BufferAttribute(arr,k);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a});
  const mat=new THREE.ShaderMaterial({uniforms:{uScale:{value:800}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=additive?3:2;world.add(pts);let head=0;
  return{pts,mat,geo:g,
    emit(x,y,z,vx,vy,vz,l,z0,z1,r,gg,b,al,grav=0,drag=0){const i=head;head=(head+1)%N;pos.set([x,y,z],i*3);vel.set([vx,vy,vz],i*3);life[i]=0;mx[i]=l;s0[i]=z0;s1[i]=z1;a0[i]=al;gr[i]=grav;dr[i]=drag;col.set([r,gg,b],i*3);siz[i]=z0;alp[i]=al},
    update(dt){for(let i=0;i<N;i++){if(mx[i]<=0)continue;life[i]+=dt;if(life[i]>=mx[i]){mx[i]=0;alp[i]=0;siz[i]=0;continue}
      const k=life[i]/mx[i],j=i*3,dg=Math.max(0,1-dr[i]*dt);vel[j+1]+=gr[i]*dt;vel[j]*=dg;vel[j+1]*=dg;vel[j+2]*=dg;pos[j]+=vel[j]*dt;pos[j+1]+=vel[j+1]*dt;pos[j+2]+=vel[j+2]*dt;
      siz[i]=s0[i]+(s1[i]-s0[i])*k;alp[i]=a0[i]*(1-k)*(additive?(1-k):Math.min(1,k*6))}
      A.forEach(a=>a.needsUpdate=true)}};
}
const sparks=Pool(240,true),smoke=Pool(120,false);

/* ---------- dron olusturma / kaldirma ---------- */
function build(d){
  const g=new THREE.Group(),tilt=new THREE.Group();g.add(tilt);world.add(g);
  tilt.add(new THREE.Mesh(carbonGeo,carbon),new THREE.Mesh(metalGeo,metal),new THREE.Mesh(accentGeo,accent));
  d.props=TIPS.map(t=>{const m=new THREE.Mesh(discGeo,discMat);m.position.set(t[0],t[1]+.075,t[2]);tilt.add(m);
    const s=new THREE.Sprite(thrustMat);s.position.set(t[0],t[1]-.1,t[2]);s.scale.setScalar(.3);tilt.add(s);return m});
  d.eyeMat=new THREE.MeshStandardMaterial({color:0x200000,emissive:0xff2a10,emissiveIntensity:2.4,roughness:.2,metalness:.2});
  const eye=new THREE.Mesh(eyeGeo,d.eyeMat);eye.position.set(0,.03,.74);tilt.add(eye);d.eye=eye;
  d.haloMat=new THREE.SpriteMaterial({map:glowTex,color:0xff3a1a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.8});
  d.halo=new THREE.Sprite(d.haloMat);d.halo.position.copy(eye.position);d.halo.scale.setScalar(.42);tilt.add(d.halo);
  d.coneMat=new THREE.MeshBasicMaterial({color:0xff5a30,transparent:true,opacity:.06,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const cone=new THREE.Mesh(coneGeo,d.coneMat);cone.position.copy(eye.position);tilt.add(cone);
  const under=new THREE.Sprite(underMat);under.position.set(0,-.26,0);under.scale.setScalar(.95);tilt.add(under);
  d.flashMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  d.flash=new THREE.Mesh(shellGeo,d.flashMat);d.flash.scale.set(1.15,.5,1.75);d.flash.visible=false;tilt.add(d.flash);
  const px=new THREE.Mesh(proxyGeo,hideMat);px.userData.d=d;g.add(px);d.proxy=px;
  d.g=g;d.tilt=tilt;d.v=new V3();d.ko=new V3();d.kv=new V3();d.pos=new V3();
}
function remove(d){
  if(!d.g)return;world.remove(d.g);d.eyeMat.dispose();d.haloMat.dispose();d.coneMat.dispose();d.flashMat.dispose();d.g=null;
}
function spawn(d,hp){
  if(!d.g)build(d);const i=d.idx||0;
  d.s=rnd(.95,1.3);d.hp=hp;d.maxHp=hp;d.life=rnd(0,20);d.yok=0;
  d.th0=-.42+i*.42+rnd(-.08,.08);d.A=rnd(.22,.5);d.w=rnd(.22,.5)*(Math.random()<.5?-1:1);d.p1=rnd(0,6.28);
  d.r0=rnd(7,11);d.rA=rnd(1.5,3.2);d.rw=rnd(.2,.42);d.p2=rnd(0,6.28);
  d.h0=rnd(.1,1.6);d.hA=rnd(.4,1);d.hw=rnd(.3,.7);d.p3=rnd(0,6.28);
  d.yo=sn.dy*D2R;d.po=Math.tan(clamp(sn.dp,-60,60)*D2R);   // kamera su an nereye bakiyorsa dron orada dogar
  d.dodge=0;d.dTarget=0;d.dodgeT=rnd(1,3);d.ko.set(0,0,0);d.kv.set(0,0,0);d.v.set(0,0,0);
  d.atesT=rnd(2.2,4.5);d.hitT=0;d.shake=0;d.smokeT=0;d.first=true;d.lock=0;d.haloKick=0;
  d.g.visible=true;d.flash.visible=false;d.flashMat.opacity=0;
}
const _a=new V3(),_b=new V3();
function updateDrone(d,dt){
  const t=d.life+=dt;
  d.dodgeT-=dt;if(d.dodgeT<=0){d.dodgeT=rnd(1.5,3.4);d.dTarget=(Math.random()<.5?-1:1)*rnd(.22,.5)}   // yanal kacis manevrasi
  d.dTarget*=Math.max(0,1-dt*.5);d.dodge+=(d.dTarget-d.dodge)*Math.min(1,dt*3.2);
  d.ko.addScaledVector(d.kv,dt);d.kv.multiplyScalar(Math.max(0,1-dt*3));d.ko.multiplyScalar(Math.max(0,1-dt*1.2));
  const th=d.th0+d.yo+d.A*Math.sin(d.w*t+d.p1)+d.dodge,r=d.r0+d.rA*Math.sin(d.rw*t+d.p2),h=d.h0+r*d.po+d.hA*Math.sin(d.hw*t+d.p3)+Math.sin(t*2.3+d.p1)*.06;
  const nx=r*Math.sin(th)+d.ko.x,ny=h+d.ko.y,nz=-r*Math.cos(th)+d.ko.z;
  if(d.first){d.pos.set(nx,ny,nz);d.first=false}
  _a.set((nx-d.pos.x)/dt,(ny-d.pos.y)/dt,(nz-d.pos.z)/dt);d.v.lerp(_a,Math.min(1,dt*6));d.pos.set(nx,ny,nz);
  const g=d.g;g.position.copy(d.pos);g.scale.setScalar(d.s);
  const psi=Math.atan2(-nx,-nz);g.rotation.y=psi;                         // oyuncuya doner
  const dl=Math.hypot(nx,nz)||1;_b.set(-nx/dl,0,-nz/dl);
  const lat=d.v.x*Math.cos(psi)-d.v.z*Math.sin(psi),fwd=d.v.dot(_b);
  d.shake=Math.max(0,d.shake-dt*2.2);const sh=Math.sin(t*46)*.16*d.shake;
  d.tilt.rotation.z=clamp(-lat*.1,-.5,.5)+Math.sin(t*1.7+d.p1)*.02+sh;       // gittigi yone yatar
  d.tilt.rotation.x=clamp(fwd*.075,-.36,.36)+Math.sin(t*1.3+d.p2)*.015+sh*.7;  // yaklasirken one egilir
  // pervaneler
  const hasarli=d.hp<=1;
  for(let i=0;i<4;i++){const p=d.props[i],yon=i%2?1:-1;
    if(hasarli&&i===1){p.rotation.y+=yon*dt*(14+Math.random()*20);p.rotation.x=Math.sin(t*23)*.32;p.rotation.z=Math.cos(t*19)*.32}   // yalpalayan pervane
    else p.rotation.y+=yon*dt*46}
  // vurulma parlamasi
  if(d.hitT>0){d.hitT-=dt;d.flash.visible=d.hitT>0;d.flashMat.opacity=Math.max(0,d.hitT/.2)*.85}
  // hasarli: duman + kivilcim
  if(hasarli){d.smokeT-=dt;while(d.smokeT<=0){d.smokeT+=.045;
    smoke.emit(d.pos.x,d.pos.y+.05,d.pos.z,rnd(-.25,.25),rnd(.35,.9),rnd(-.25,.25),1.3,.22*d.s,.95*d.s,.07,.07,.075,.6,0,.4);
    if(Math.random()<.22)sparks.emit(d.pos.x,d.pos.y,d.pos.z,rnd(-1.4,1.4),rnd(-.5,1.6),rnd(-1.4,1.4),.4,.07,.02,1,.62,.2,1,-4,0)}}
  // ates: once kilitlenme uyarisi, sonra 3B lazer
  const tel=d.atesT<.75?1-d.atesT/.75:0,puls=.6+.4*Math.sin(t*38);
  d.eyeMat.emissiveIntensity=2.4+tel*7*puls+d.haloKick*6;d.haloMat.opacity=.8+tel*.2;d.halo.scale.setScalar(.42+tel*.5*puls+d.haloKick*.7);
  d.coneMat.opacity=.06+tel*.3;d.haloKick=Math.max(0,d.haloKick-dt*6);
  if(sn_can()){d.atesT-=dt;if(d.atesT<=0){d.atesT=rnd(2.8,5.2);fire(d)}}else if(d.atesT<.75)d.atesT=.75;
}
let sn_can=()=>true;
/* ---------- lazer / mermi izi ---------- */
const bolts=[];
function fire(d){
  const p=new V3();d.eye.getWorldPosition(p);d.haloKick=1;onFire&&onFire();
  const m=new THREE.Mesh(boltGeo,boltMat);m.position.copy(p);m.lookAt(0,-.1,0);scene.add(m);
  bolts.push({m,from:p,t:0,T:Math.min(.5,.18+p.length()*.03)});
}
function updateBolts(dt){
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.t+=dt;const k=Math.min(1,b.t/b.T);
    b.m.position.set(b.from.x*(1-k),b.from.y*(1-k)+(-.1)*k,b.from.z*(1-k));
    if(k>=1){scene.remove(b.m);bolts.splice(i,1);onBolt&&onBolt()}}
}
/* ---------- vurus / patlama ---------- */
const ray=new THREE.Raycaster(),_c=new V3(),_iq=new Q();
function hit(){
  world.updateMatrixWorld(true);ray.setFromCamera({x:0,y:0},cam);
  const hs=ray.intersectObjects(live().map(d=>d.proxy),false);
  if(!hs.length)return null;
  return{d:hs[0].object.userData.d,point:hs[0].point,dir:ray.ray.direction.clone()};
}
const drones=[];let tumu=()=>[];
const live=()=>tumu().filter(d=>d.g&&d.yok<=0&&d.g.visible);
function vur(d,point,dir){
  d.hitT=.2;d.shake=1;d.dodgeT=0;
  _iq.copy(world.quaternion).invert();const dl=dir.clone().applyQuaternion(_iq);d.kv.addScaledVector(dl,2.4);   // geri savrulur
  const p=world.worldToLocal(point.clone());
  for(let i=0;i<12;i++)sparks.emit(p.x,p.y,p.z,rnd(-2.5,2.5)+dl.x,rnd(-1.5,3),rnd(-2.5,2.5)+dl.z,rnd(.2,.4),.09,.02,1,rnd(.6,.9),.25,1,-6,.5);
}
const fxs=[];
function patlat(d){
  const p=d.pos.clone();d.g.visible=false;
  const fm=new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
  const cm=new THREE.MeshBasicMaterial({color:0xfff0b8,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false});
  const wm=new THREE.SpriteMaterial({map:ringTex,color:0xffd9a8,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:1});
  const gm=new THREE.SpriteMaterial({map:glowTex,color:0xffb050,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:1});
  const fb=new THREE.Mesh(sphereGeo,fm),co=new THREE.Mesh(sphereGeo,cm),wv=new THREE.Sprite(wm),gl=new THREE.Sprite(gm);
  [fb,co,wv,gl].forEach(o=>{o.position.copy(p);world.add(o)});
  const sh=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(shardGeos[i%3],shardMat);m.position.copy(p);
    const v=new V3(rnd(-1,1),rnd(-.4,1),rnd(-1,1)).normalize().multiplyScalar(rnd(3,8));
    m.userData={v,w:new V3(rnd(-14,14),rnd(-14,14),rnd(-14,14))};m.scale.setScalar(d.s);world.add(m);sh.push(m)}
  for(let i=0;i<46;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(2,9));sparks.emit(p.x,p.y,p.z,v.x,v.y,v.z,rnd(.35,.9),.1,.02,1,rnd(.5,.9),.2,1,-5,.8)}
  for(let i=0;i<12;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize().multiplyScalar(rnd(.5,2.2));sparks.emit(p.x,p.y,p.z,v.x,v.y,v.z,rnd(.35,.6),.9,1.7,1,.5,.12,.5,0,2)}
  for(let i=0;i<18;i++){const v=new V3(rnd(-1,1),rnd(-.3,1),rnd(-1,1)).normalize().multiplyScalar(rnd(.4,2));smoke.emit(p.x,p.y,p.z,v.x,v.y+.5,v.z,rnd(1.2,2.2),.5,1.9,.09,.09,.1,.7,0,1)}
  fxs.push({t:0,life:2,fb,co,wv,gl,fm,cm,wm,gm,sh,p});
}
function updateFx(dt){
  for(let i=fxs.length-1;i>=0;i--){const e=fxs[i];e.t+=dt;const t=e.t;
    const k=Math.min(1,t/.55),ease=1-(1-k)*(1-k);
    e.fb.scale.setScalar(.3+2.4*ease);e.fm.opacity=Math.pow(Math.max(0,1-t/.55),1.4)*.95;
    e.co.scale.setScalar(.2+1.1*ease);e.cm.opacity=Math.max(0,1-t/.28);
    e.wv.scale.setScalar(.6+8*Math.min(1,t/.5));e.wm.opacity=Math.max(0,1-t/.5);
    e.gl.scale.setScalar(2+6*Math.min(1,t/.4));e.gm.opacity=Math.max(0,1-t/.4);
    for(const m of e.sh){const u=m.userData;u.v.y-=6*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=u.w.x*dt;m.rotation.y+=u.w.y*dt;m.rotation.z+=u.w.z*dt;
      if(t>1.2)m.scale.multiplyScalar(Math.max(0,1-dt*3.2))}
    if(t>=e.life)disposeFx(e,i)}
}
function disposeFx(e,i){
  world.remove(e.fb,e.co,e.wv,e.gl,...e.sh);e.fm.dispose();e.cm.dispose();e.wm.dispose();e.gm.dispose();fxs.splice(i,1);   // paylasilan geometriler kalir, bu patlamaya ozel malzemeler temizlenir
}

/* ---------- disari acilan API ---------- */
function resize(aspect){cam.aspect=aspect;cam.fov=2*Math.atan(Math.tan(hfov*D2R/2)/aspect)/D2R;cam.updateProjectionMatrix()}
const vv=new V3();
return{scene,cam,world,
  resize,spawn,remove,hit,vur,patlat,
  baglan(liste,canAtes){tumu=liste;sn_can=canAtes},
  guncelle(dt,online){
    world.visible=!online;if(online)return;dt=Math.min(.05,Math.max(.001,dt));
    for(const d of tumu()){if(!d.g)continue;if(d.yok>0)continue;updateDrone(d,dt)}
    updateBolts(dt);updateFx(dt);sparks.update(dt);smoke.update(dt)},
  ciz(R,zoom,bufH){
    if(!world.visible)return;
    if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
    world.rotation.set(-sn.dp*D2R,sn.dy*D2R,0,'XYZ');
    const u=bufH*cam.projectionMatrix.elements[5]*.5;sparks.mat.uniforms.uScale.value=u;smoke.mat.uniforms.uScale.value=u;
    R.render(scene,cam)},
  ekran(d){   // ekran koordinati (-1..1) ve gorunurluk
    world.updateMatrixWorld();vv.set(d.pos.x,d.pos.y+.6*d.s,d.pos.z).applyMatrix4(world.matrixWorld).project(cam);return{x:vv.x,y:vv.y,vis:vv.z>-1&&vv.z<1}},
  sifirla(){for(const b of bolts)scene.remove(b.m);bolts.length=0;for(let i=fxs.length-1;i>=0;i--)disposeFx(fxs[i],i)}
};
}
