// إضافات إبداعية لصفحة كازا باستا. لو تعطّل هذا الملف تبقى الصفحة الأصلية تشتغل كما هي.
// يستخدم دوال الصفحة: N, fmt, esc, blob, stOf, engOf, safe, ic, SA_D, SA_P
let T=null;const three=()=>T?Promise.resolve(T):import('./lib/three.module.min.js').then(m=>T=m);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const num=n=>Math.round(n).toLocaleString('en-US');
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
let stops=[];

function count(node,to){if(calm||!to){node.textContent=num(to);return}const s=performance.now();(function f(t){const k=Math.min(1,Math.max(0,(t-s)/2200));node.textContent=num(to*(1-Math.pow(1-k,4)));if(k<1&&node.isConnected)requestAnimationFrame(f)})(s)}

// يشغّل المشهد فقط وهو ظاهر على الشاشة
function mount(box,setup,onFail){let api,rn,raf=0,vis=false,dead=false,starting=false,last=0;
  const drag={x:0,y:0,dx:0,dy:0,on:false,moved:0,px:0,py:0};
  const size=()=>{if(!api)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;rn.setSize(w,h,false);api.cam.aspect=w/h;api.fit?.(w/h);api.cam.updateProjectionMatrix();if(calm)draw(performance.now())};
  const draw=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;api.tick(t/1000,dt,drag);rn.render(api.scene,api.cam);api.after?.()};
  const loop=t=>{raf=0;if(dead||!vis||!api)return;draw(t);raf=requestAnimationFrame(loop)};
  const go=()=>{if(vis&&api&&!raf&&!dead)raf=requestAnimationFrame(loop)};
  const start=async()=>{if(starting)return;starting=true;try{const t=await three();if(dead)return;rn=new t.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.toneMapping=t.ACESFilmicToneMapping;box.prepend(rn.domElement);api=await setup(t,rn);size();go()}catch(e){console.warn('fx',e);rn?.domElement.remove();onFail?.()}};
  const io=new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;if(vis){start();go()}},{rootMargin:'150px'});io.observe(box);
  const ro=new ResizeObserver(size);ro.observe(box);
  box.addEventListener('pointerdown',e=>{drag.on=true;drag.moved=0;drag.x=e.clientX;drag.y=e.clientY});
  const mv=e=>{const r=box.getBoundingClientRect();drag.px=((e.clientX-r.left)/r.width)*2-1;drag.py=-((e.clientY-r.top)/r.height)*2+1;if(drag.on){const a=e.clientX-drag.x,b=e.clientY-drag.y;drag.dx+=a;drag.dy+=b;drag.moved+=Math.abs(a)+Math.abs(b);drag.x=e.clientX;drag.y=e.clientY}};
  const up=()=>{drag.on=false};
  box.addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  box.addEventListener('click',e=>{if(api?.click&&drag.moved<8){const r=box.getBoundingClientRect();api.click(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1)}});
  stops.push(()=>{dead=true;io.disconnect();ro.disconnect();removeEventListener('pointerup',up);removeEventListener('pointercancel',up);cancelAnimationFrame(raf);if(rn){rn.dispose();rn.forceContextLoss()}});
}

/* 1 — طبق الباستا */
function bowl(frac){return t=>{
  const scene=new t.Scene(),cam=new t.PerspectiveCamera(32,1,.1,50),g=new t.Group();scene.add(g);
  scene.add(new t.HemisphereLight(0xfff1dd,0x6b1408,2.1));
  const k=new t.DirectionalLight(0xfff4e2,3.4);k.position.set(3,6,4);scene.add(k);const b=new t.DirectionalLight(0xff8a4a,1.6);b.position.set(-4,2,-3);scene.add(b);
  const prof=[[0,-.02],[.7,-.02],[.78,.05],[1.25,.3],[1.62,.68],[1.86,1.04],[2.02,1.1],[2.04,1.16],[1.84,1.14],[1.56,.76],[1.18,.42],[.7,.2],[0,.16]].map(p=>new t.Vector2(...p));
  g.add(new t.Mesh(new t.LatheGeometry(prof,72),new t.MeshStandardMaterial({color:0xfffaf2,roughness:.28,side:t.DoubleSide})));
  const rim=new t.Mesh(new t.TorusGeometry(1.95,.045,12,90),new t.MeshStandardMaterial({color:0xc43d2a,roughness:.35}));rim.rotation.x=Math.PI/2;rim.position.y=1.15;g.add(rim);
  // كل الخيوط في شكل واحد، ونظهر منها بقدر نسبة النشر
  const R=rnd(77),TOT=150,SEG=72,RAD=6,pos=[],nor=[],idx=[],col=[],cA=new t.Color(0xf6c54e),cB=new t.Color(0xe9a02c),c=new t.Color();
  const top=u=>.36+u*1.5,wide=u=>u<.45?1.0+u*1.35:1.6*Math.sqrt(Math.max(0,1-Math.pow((u-.45)/.62,2)))+.12;
  for(let i=0;i<TOT;i++){const u=i/TOT,a0=R()*6.28,dir=R()<.5?-1:1,turn=1+R()*1.1,W=wide(u),off=R()*.42*W,oa=R()*6.28,r0=(W-off)*(.5+R()*.5),tx=(R()-.5)*.35,tz=(R()-.5)*.35,p1=R()*6.28,pts=[];
    for(let j=0;j<=14;j++){const q=j/14,a=a0+dir*q*turn*6.28,r=r0*(.78+.22*Math.sin(q*7+p1)),x=Math.cos(a)*r+Math.cos(oa)*off,z=Math.sin(a)*r+Math.sin(oa)*off;pts.push(new t.Vector3(x,top(u)+x*tx+z*tz+Math.sin(q*11+p1)*.07-(x*x+z*z)*.1*u,z))}
    const geo=new t.TubeGeometry(new t.CatmullRomCurve3(pts),SEG,.052,RAD),base=pos.length/3;c.copy(cA).lerp(cB,R());
    pos.push(...geo.attributes.position.array);nor.push(...geo.attributes.normal.array);for(let v=0;v<geo.attributes.position.count;v++)col.push(c.r,c.g,c.b);for(const n of geo.index.array)idx.push(n+base);geo.dispose()}
  const bg=new t.BufferGeometry();bg.setAttribute('position',new t.Float32BufferAttribute(pos,3));bg.setAttribute('normal',new t.Float32BufferAttribute(nor,3));bg.setAttribute('color',new t.Float32BufferAttribute(col,3));bg.setIndex(idx);
  const past=new t.Mesh(bg,new t.MeshStandardMaterial({vertexColors:true,roughness:.42}));past.frustumCulled=false;g.add(past);
  const per=idx.length/TOT,want=Math.round(16+frac*(TOT-16));let have=calm?want:0;
  // طماطم وريحان فوق الباستا
  const level=()=>top(have/TOT),tops=new t.Group();g.add(tops);const red=new t.MeshStandardMaterial({color:0xd6281a,roughness:.22}),gr=new t.MeshStandardMaterial({color:0x3f8f35,roughness:.6,side:t.DoubleSide});
  [[.45,.3],[-.5,.15],[.05,-.5]].forEach(([x,z])=>{const m=new t.Mesh(new t.SphereGeometry(.2,24,18),red);m.position.set(x,.12,z);tops.add(m)});
  const ls=new t.Shape();ls.moveTo(0,0);ls.quadraticCurveTo(.2,.16,0,.5);ls.quadraticCurveTo(-.2,.16,0,0);
  for(let i=0;i<4;i++){const m=new t.Mesh(new t.ShapeGeometry(ls,10),gr);m.rotation.set(-1.15,0,0);const h=new t.Group();h.add(m);h.rotation.y=i*1.57+.4;h.position.y=.16;tops.add(h)}
  // حبات بيني تطفو حول الطبق
  const pm=new t.MeshStandardMaterial({color:0xf3bb45,roughness:.45,side:t.DoubleSide}),fl=[];
  for(let i=0;i<9;i++){const m=new t.Mesh(new t.CylinderGeometry(.095,.095,.48,18,1,true),pm);const a=i/9*6.28;m.userData={a,r:2.45+R()*.5,y:.7+R()*1.9,s:.4+R()*.7};m.rotation.set(R()*3,R()*3,R()*3);scene.add(m);fl.push(m)}
  let vy=.25,rx=0,ry=0;
  return{scene,cam,fit:a=>{const z=a<1.05?10.6/Math.max(.62,a):10.2;cam.position.set(0,z*.5,z*.88);cam.lookAt(0,.95,0)},
   tick(s,dt,d){if(have<want)have=Math.min(want,have+dt*(want/1.8));bg.setDrawRange(0,Math.floor(have)*per);tops.position.y=level()+.05;
    if(d.dx){vy=d.dx*.35;d.dx=0}vy+=(.25-vy)*Math.min(1,dt*1.5);if(!calm)g.rotation.y+=vy*dt;else g.rotation.y+=0;
    rx+=((-d.py*.1)-rx)*.06;ry+=((d.px*.12)-ry)*.06;g.rotation.x=rx;g.rotation.z=-ry;
    fl.forEach(m=>{const q=m.userData,a=q.a+s*.12;m.position.set(Math.cos(a)*q.r,q.y+Math.sin(s*q.s+q.a)*.16,Math.sin(a)*q.r*.8);if(!calm){m.rotation.x+=dt*q.s*.6;m.rotation.z+=dt*q.s*.4}})}}}}

/* 2 — كرة المؤثرين */
function globe(rows,any,pick){return async(t,rn)=>{
  rn.toneMapping=t.NoToneMapping;
  const scene=new t.Scene(),cam=new t.PerspectiveCamera(38,1,.1,50),g=new t.Group();g.rotation.order='XYZ';scene.add(g);scene.fog=new t.Fog(0x0E1A2B,5.4,10.6);
  const n=rows.length,C=12,S=144,RW=Math.ceil(n/C),cv=document.createElement('canvas');cv.width=C*S;cv.height=RW*S;const x=cv.getContext('2d'),tex=new t.CanvasTexture(cv);tex.colorSpace=t.SRGBColorSpace;tex.anisotropy=4;
  const cell=(i,im)=>{const r=rows[i],cx=(i%C)*S+S/2,cy=Math.floor(i/C)*S+S/2,on=stOf(r)==='done';x.clearRect(cx-S/2,cy-S/2,S,S);x.beginPath();x.arc(cx,cy,S/2-3,0,7);x.fillStyle=on?'#ed4300':'#fff';x.fill();x.save();x.beginPath();x.arc(cx,cy,S/2-(on?12:8),0,7);x.clip();
    if(im){const m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,cx-S/2,cy-S/2,S,S)}else{x.fillStyle='#24344b';x.fillRect(cx-S/2,cy-S/2,S,S);x.fillStyle='#fff';x.font='700 56px Alexandria,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText((r.n||'؟')[0],cx,cy)}x.restore()};
  let dirty=0;rows.forEach((r,i)=>{cell(i);if(r.a){const im=new Image();im.onload=()=>{cell(i,im);dirty=1};im.src=blob(r.a)}});
  const mx=Math.max(1,...rows.map(r=>N(r.fol))),RAD=2.25,ms=[];
  const lit=new t.MeshBasicMaterial({map:tex,alphaTest:.5,side:t.DoubleSide}),dim=new t.MeshBasicMaterial({map:tex,alphaTest:.5,side:t.DoubleSide,color:0x8b95a6});
  rows.forEach((r,i)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.39996,geo=new t.PlaneGeometry(1,1),uv=geo.attributes.uv,cx=i%C,cy=Math.floor(i/C);
    for(let v=0;v<4;v++)uv.setXY(v,(cx+uv.getX(v))/C,1-(cy+1-uv.getY(v))/RW);
    const m=new t.Mesh(geo,any&&stOf(r)!=='done'?dim:lit);m.position.set(Math.cos(a)*q,y,Math.sin(a)*q).multiplyScalar(RAD);m.scale.setScalar(.42+.36*Math.sqrt(N(r.fol)/mx));m.userData.r=r;g.add(m);ms.push(m)});
  const core=new t.Mesh(new t.SphereGeometry(1.72,40,28),new t.MeshBasicMaterial({color:0x16263d}));g.add(core);
  g.add(new t.LineSegments(new t.WireframeGeometry(new t.IcosahedronGeometry(1.76,3)),new t.LineBasicMaterial({color:0x35507a})));
  const ray=new t.Raycaster(),v2=new t.Vector2(),iq=new t.Quaternion(),w3=new t.Vector3();let vy=.16,vx=0,tgt=null,sel=null;g.rotation.x=.15;
  const hit=(a,b)=>{ray.setFromCamera(v2.set(a,b),cam);const h=ray.intersectObjects([...ms,core])[0];if(h&&h.object!==core)return h.object;let best=null,bd=.11;ms.forEach(m=>{m.getWorldPosition(w3);if(w3.z<.5)return;w3.project(cam);const q=Math.hypot((w3.x-a)*cam.aspect,w3.y-b);if(q<bd){bd=q;best=m}});return best};
  pick.close=()=>{sel=null;tgt=null};
  return{scene,cam,fit:a=>{const z=a<.95?8.2/a:8.9;cam.position.set(0,a<.95?.1:.3,z);scene.fog.near=z-2.7;scene.fog.far=z+2.6},
   click(a,b){const m=hit(a,b);if(!m)return;sel=m;const p=m.position;let y=-Math.atan2(p.x,p.z);while(y-g.rotation.y>Math.PI)y-=2*Math.PI;while(y-g.rotation.y<-Math.PI)y+=2*Math.PI;tgt=[Math.asin(p.y/RAD),y];pick.open(m.userData.r)},
   tick(s,dt,d){if(dirty){tex.needsUpdate=true;dirty=0}
    if(d.on&&d.moved>8)tgt=null;
    if(d.dx||d.dy){vy=d.dx*.3;vx=d.dy*.12;g.rotation.y+=d.dx*.005;g.rotation.x+=d.dy*.002;d.dx=d.dy=0}
    if(tgt){g.rotation.x+=(tgt[0]-g.rotation.x)*Math.min(1,dt*5);g.rotation.y+=(tgt[1]-g.rotation.y)*Math.min(1,dt*5)}
    else if(!d.on){vy+=((sel||calm?0:.16)-vy)*Math.min(1,dt*2);vx*=.94;g.rotation.y+=vy*dt;g.rotation.x+=vx*dt}
    g.rotation.x=Math.max(-1.3,Math.min(1.3,g.rotation.x));
    iq.setFromEuler(g.rotation).invert();ms.forEach(m=>m.quaternion.copy(iq));
    if(matchMedia('(hover:hover)').matches)rn.domElement.style.cursor=hit(d.px,d.py)?'pointer':''}}}}

/* 3 — خريطة السعودية */
function map3(E,byViews,box){return t=>{
  const scene=new t.Scene(),cam=new t.PerspectiveCamera(34,1,.1,60),g=new t.Group();scene.add(g);
  scene.add(new t.HemisphereLight(0xffffff,0xb9c6d6,2.6));const k=new t.DirectionalLight(0xffffff,2.4);k.position.set(-3,6,3);scene.add(k);
  const Q=.0125,X=x=>(x-200)*Q,Z=y=>(y-168)*Q;
  const shapes=SA_D.split('M').filter(Boolean).map(s=>new t.Shape(s.replace('Z','').split('L').map(p=>{const[a,b]=p.split(',').map(Number);return new t.Vector2(X(a),-Z(b))})));
  const land=new t.Mesh(new t.ExtrudeGeometry(shapes,{depth:.2,bevelEnabled:false}),[new t.MeshStandardMaterial({color:0xffffff,roughness:.9}),new t.MeshStandardMaterial({color:0xc43d2a,roughness:.7})]);land.rotation.x=-Math.PI/2;g.add(land);
  const mx=Math.max(1,...E.map(e=>e.v)),bars=E.map(e=>{const[px,py]=SA_P[e.c],h=.18+1.75*e.v/mx,m=new t.Mesh(new t.CylinderGeometry(.13,.13,1,36).translate(0,.5,0),new t.MeshStandardMaterial({color:0xed4300,roughness:.35}));
    m.position.set(X(px),.2,Z(py));m.scale.y=.01;g.add(m);const ring=new t.Mesh(new t.RingGeometry(.17,.21,40),new t.MeshBasicMaterial({color:0xed4300,transparent:true,side:t.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(X(px),.215,Z(py));g.add(ring);
    const l=el(`<div class="fx-ml">${esc(e.c)}<small>${byViews?fmt(e.v)+' مشاهدة':num(e.v)+' مؤثر'}</small></div>`);box.append(l);return{m,h,l,ring}});
  let yaw=-.25,s0=null;const v=new t.Vector3();
  return{scene,cam,fit:a=>{const z=a<1.25?9/a:7.3;cam.position.set(0,z*.66,z*.76);cam.lookAt(.12,.62,0)},
   tick(s,dt,d){s0??=s;yaw+=d.dx*.005;d.dx=d.dy=0;yaw=Math.max(-.9,Math.min(.9,yaw));g.rotation.y=yaw+(calm?0:Math.sin(s*.35)*.12);
    bars.forEach((b,i)=>{const q=calm?1:Math.max(.01,Math.min(1,(s-s0-i*.2)/1.1));b.m.scale.y=b.h*(1-Math.pow(1-q,3))||.01;const w=(s*.6+i*.3)%1;b.ring.scale.setScalar(calm?1:1+w*1.1);b.ring.material.opacity=calm?1:1-w})},
   after(){g.updateMatrixWorld();bars.forEach(b=>{v.set(b.m.position.x,.2+b.m.scale.y+.06,b.m.position.z).applyMatrix4(g.matrixWorld).project(cam);b.l.style.transform=`translate(${(v.x+1)/2*box.clientWidth}px,${(1-v.y)/2*box.clientHeight}px) translate(-50%,-100%)`})}}}}

/* 4 — الجوالات */
function phones(rows,IM){const row=document.querySelector('#o-ads .phrow');if(!row)return;
  if(row.querySelector('.ghost')){[...rows].filter(r=>r.a).sort((a,b)=>N(b.fol)-N(a.fol)).slice(0,8).forEach(r=>{const u=acc(IM[r.id]),g=u?'a':'div';row.append(el(`<${g} class="phone ghost fx-soon" ${u?`href="${esc(u)}" target="_blank" rel="noopener" aria-label="افتح حساب ${esc(r.n)}"`:''}><div class="phs"><img class="phbg" src="${blob(r.a)}" alt="" loading="lazy"><div class="phbot"><b>${esc(r.n)}</b><small>${fmt(r.fol)} متابع · الإعلان قريبًا</small></div></div></${g}>`))})}
  row.classList.add('fx-row');row.tabIndex=0;row.setAttribute('aria-label','إعلانات المؤثرين، مرّر يمين ويسار');const P=[...row.children];
  row.style.position='relative';const lay=()=>{const w=row.clientWidth;P.forEach(p=>{const c=p.offsetLeft+p.offsetWidth/2-row.scrollLeft,q=Math.max(-1,Math.min(1,(c-w/2)/(w/2)));p.style.transform=calm?'':`rotateY(${-q*28}deg) translateZ(${-Math.abs(q)*45}px)`})};
  row.addEventListener('scroll',lay,{passive:true});const ro=new ResizeObserver(lay);ro.observe(row);stops.push(()=>ro.disconnect());lay()}

/* رابط حساب المؤثر على صورته */
const acc=x=>safe(Object.values(x?.links||{}).find(u=>/^https:/.test(u))).split('?')[0];
const plat=u=>/instagram/.test(u)?'instagram':'tiktok';
function face(node,u,n){if(!node||!u)return;const a=el(`<a class="fx-face" href="${esc(u)}" target="_blank" rel="noopener" aria-label="افتح حساب ${esc(n)}" title="افتح الحساب"><i class="fa-brands fa-${plat(u)}" aria-hidden="true"></i></a>`);node.before(a);a.prepend(node)}
function name(h,u,n){if(!h||!u)return;const t=[...h.childNodes].find(x=>x.nodeType===3&&x.data.trim());if(!t)return;const a=el(`<a class="fx-name" href="${esc(u)}" target="_blank" rel="noopener" title="افتح حساب ${esc(n)}"></a>`);t.before(a);a.append(t)}
function faces(rows,P,IM){const by={};rows.forEach(r=>by[r.id]=r);
  document.querySelectorAll('.kc[data-id]').forEach(k=>{const r=by[k.dataset.id];if(!r)return;const u=acc(IM[r.id]);face(k.querySelector('.kav'),u,r.n);name(k.querySelector('.kbd h3'),u,r.n)});
  const pods=document.querySelectorAll('.cpod'),so=[(a,b)=>N(b.views)-N(a.views),(a,b)=>engOf(b)-engOf(a)];
  pods.forEach((p,j)=>{const t=[...P].sort(so[j]);[0,1,2].forEach(i=>{const r=t[i];if(r)face(p.querySelector(`.cpd${i+1} .cph`),acc(IM[r.id]),r.n)})})}

/* 6 — الاحتفال */
const MS=[1e5,5e5,1e6,5e6,1e7],msT=v=>v>=1e6?(v===1e6?'مليون':v/1e6+' مليون'):v/1e3+' ألف';
export function party(v){const toast=el(`<div class="fx-toast" role="status"><b>${msT(v)} مشاهدة</b><span>إنجاز جديد لحملة كازا باستا</span></div>`);document.body.append(toast);setTimeout(()=>toast.remove(),4800);if(calm)return;
  const c=document.createElement('canvas');c.className='fx-conf';document.body.append(c);const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d'),K=['#ed4300','#FFCF00','#2fbf71','#5A0000','#f3bb45'];
  const p=[...Array(190)].map((_,i)=>({x:i%2?0:W,y:H*.75,vx:(i%2?1:-1)*(3+Math.random()*13)*Math.min(1.2,W/900+.35),vy:-8-Math.random()*15,r:Math.random()*6,k:K[i%5],w:6+Math.random()*7}));const s=performance.now();
  (function f(t){x.clearRect(0,0,W,H);p.forEach(q=>{q.vy+=.32;q.vx*=.99;q.x+=q.vx;q.y+=q.vy;q.r+=.13;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillStyle=q.k;x.fillRect(-q.w/2,-q.w/4,q.w,q.w/2);x.restore()});if(t-s<4800)requestAnimationFrame(f);else c.remove()})(s)}

/* 5 — قصة الحملة */
function story(X){const{d,rows,P,fol,views,E}=X,best=[...P].sort((a,b)=>N(b.views)-N(a.views))[0],eng=P.reduce((a,r)=>a+engOf(r),0),mc=Math.max(1,...E.map(e=>e.n));
  const top=[...rows].filter(r=>r.a).sort((a,b)=>N(b.fol)-N(a.fol)).slice(0,30);
  const S=[['#5A0000',`<div class="fx-logos"><img src="casa_logo.png" alt="كازاباستا"><img src="deep_mark.png" alt="DEEP"></div><h2>${esc(d.cp?.title||'حملة كازا باستا')}</h2><p>قصة الحملة بالأرقام</p>`],
   ['#ed4300',`<p>مجموع متابعين مؤثرين الحملة</p><div class="n pl" data-n="${fol}">0</div><h2>متابع</h2>`],
   ['#0E1A2B',`<h2>${rows.length} مؤثر</h2><div class="fx-wall">${top.map(r=>`<img src="${blob(r.a)}" alt="">`).join('')}</div><p>كلهم في حملة وحدة</p>`],
   ['#7a1408',`<h2>من ${E.length} مناطق</h2><div class="fx-sb">${E.map(e=>`<div><span>${esc(e.c)}</span><b>${e.n}</b><s style="width:${Math.max(4,e.n/mc*100)}%"></s></div>`).join('')}</div>`]];
  if(P.length){S.push(['#0E1A2B',`<p>نشر ${P.length} من ${rows.length} مؤثر، ووصلنا</p><div class="n" data-n="${views}">0</div><h2>مشاهدة</h2><p>${num(eng)} تفاعل</p>`]);
   if(best&&N(best.views))S.push(['#5A0000',`<p>الأعلى مشاهدات</p>${best.a?`<img class="fx-av" src="${blob(best.a)}" alt="">`:''}<h2>${esc(best.n)}</h2><p>${fmt(best.views)} مشاهدة</p>`])}
  S.push(['#ed4300',P.length?`<h2>والحملة مستمرة</h2><p>الأرقام تتحدث في صفحتكم أول بأول</p>`:`<h2>والبداية قريبة</h2><p>أول ما ينزل أول إعلان، تشوفون أرقامه هنا</p>`]);
  const back=document.activeElement,o=el(`<div class="fx-story" role="dialog" aria-modal="true" aria-label="قصة الحملة"><div class="fx-sc"><div class="fx-pr">${S.map(()=>'<i><s></s></i>').join('')}</div><button class="fx-x" type="button" aria-label="إغلاق">×</button><button class="fx-tap n" type="button" aria-label="التالي"></button><button class="fx-tap p" type="button" aria-label="السابق"></button><div class="fx-h"></div></div></div>`);
  document.body.append(o);const ov=document.body.style.overflow;document.body.style.overflow='hidden';const bars=[...o.querySelectorAll('.fx-pr s')],sc=o.querySelector('.fx-sc'),h=o.querySelector('.fx-h');let i=0,q=0,l=0,hold=false,open=true;
  const show=k=>{if(k>=S.length)return close();i=Math.max(0,k);q=0;sc.style.background=S[i][0];h.innerHTML=`<div class="fx-sl">${S[i][1]}</div>`;const n=h.querySelector('[data-n]');if(n)count(n,+n.dataset.n);bars.forEach((b,j)=>b.style.width=j<i?'100%':'0')};
  const close=()=>{open=false;removeEventListener('keydown',key);document.body.style.overflow=ov;o.remove();back?.focus?.()};
  const key=e=>{if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(i+1);else if(e.key==='ArrowRight')show(i-1);else if(e.key==='Tab'){const f=[...o.querySelectorAll('button')],a=f.indexOf(document.activeElement);e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus()}};
  addEventListener('keydown',key);o.querySelector('.fx-x').onclick=close;let t0=0;
  [['.n',1],['.p',-1]].forEach(([c,s])=>{const b=o.querySelector('.fx-tap'+c);b.onpointerdown=()=>{hold=true;t0=performance.now()};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>hold=false;b.onclick=e=>{if(e.detail===0||performance.now()-t0<350)show(i+s)}});
  o.querySelector('.fx-x').focus();show(0);stops.push(()=>open&&close());
  requestAnimationFrame(function f(t){if(!open)return;const dt=t-(l||t);l=t;if(!hold&&!document.hidden&&!calm){q+=dt/5000;bars[i].style.width=Math.min(100,q*100)+'%';if(q>=1)show(i+1)}if(open)requestAnimationFrame(f)})}

function init(d){stops.forEach(f=>f());stops=[];
  const main=document.querySelector('.cmain');if(!main)return;
  const rows=d.res||[],IM={};(d.inf||[]).forEach(x=>IM[x.id]=x);const P=rows.filter(r=>stOf(r)==='done'),fol=rows.reduce((a,r)=>a+N(r.fol),0),views=P.reduce((a,r)=>a+N(r.views),0),fr=P.length/(rows.length||1);
  const M={};rows.forEach(r=>{let c=IM[r.id]?.city||'';if(['الدمام','الخبر','الظهران'].includes(c))c='الشرقية';if(!SA_P[c])return;const o=M[c]??={c,n:0,w:0};o.n++;if(stOf(r)==='done')o.w+=N(r.views)});
  const E=Object.values(M).sort((a,b)=>b.n-a.n);E.forEach(e=>e.v=views?e.w:e.n);const X={d,rows,P,fol,views,E},play=()=>story(X);
  // الواجهة: الرقم الكبير والطبق
  const st=el(`<section class="fx-stage" id="o-bowl" aria-label="حجم الحملة"><div class="fx-txt"><div><div class="fx-big">0</div><div class="fx-lbl">متابع لمؤثرين حملتكم</div></div><p>مجموع متابعين ${rows.length} مؤثر اخترناهم لكازا باستا.</p><div class="fx-fill"><span>${P.length?`امتلأ الطبق ${Math.round(fr*100)}%، نشر ${P.length} من ${rows.length}`:'الطبق يمتلئ مع كل مؤثر ينشر'}</span><div><s style="width:${fr*100}%"></s></div></div><button class="fx-btn" type="button"><i class="fa-solid fa-play" aria-hidden="true"></i> شاهد قصة الحملة</button></div><div class="fx-cv" role="img" aria-label="طبق باستا ثلاثي الأبعاد يمتلئ حسب نسبة النشر"></div></section>`);
  document.getElementById('o-top').after(st);count(st.querySelector('.fx-big'),fol);st.querySelector('.fx-btn').onclick=play;const bc=st.querySelector('.fx-cv');mount(bc,bowl(fr),()=>bc.remove());
  // الكرة
  const gl=el(`<section class="fx-globe" id="o-globe"><div class="fx-gh"><h2>مؤثرين الحملة</h2><p>لف الكرة واضغط على أي صورة. الصورة الأكبر متابعينها أكثر.</p></div><div class="fx-cv" role="img" aria-label="كرة ثلاثية الأبعاد فيها صور ${rows.length} مؤثر، وبياناتهم كاملة في قسم أرقام كل مؤثر"></div><div class="fx-card" aria-live="polite" hidden></div></section>`),cd=gl.querySelector('.fx-card'),gc=gl.querySelector('.fx-cv');
  const pick={open(r){const x=IM[r.id]||{},on=stOf(r)==='done',ac=acc(x),ad=on&&safe(r.link);
    cd.innerHTML=`<button class="fx-x" type="button" aria-label="إغلاق">×</button><div class="fx-ch">${r.a?`<img src="${blob(r.a)}" alt="">`:`<span class="fx-i">${esc((r.n||'؟')[0])}</span>`}<div><h3>${esc(r.n)}</h3><p>${esc([x.c,x.city].filter(Boolean).join(' · '))}</p></div></div><div class="fx-cn"><div><b>${fmt(r.fol)}</b><small>متابع</small></div><div><b>${on?fmt(r.views):'قريبًا'}</b><small>${on?'مشاهدة':'الإعلان'}</small></div></div><div class="fx-ca">${ad?`<a class="ad" href="${esc(ad)}" target="_blank" rel="noopener">شاهد الإعلان</a>`:''}${ac?`<a href="${esc(ac)}" target="_blank" rel="noopener">افتح الحساب</a>`:''}</div>`;
    face(cd.querySelector('.fx-ch>img,.fx-ch>.fx-i'),ac,r.n);cd.hidden=true;void cd.offsetWidth;cd.hidden=false;cd.querySelector('.fx-x').onclick=()=>{cd.hidden=true;pick.close?.()}}};
  document.getElementById('o-grid').before(gl);mount(gc,globe(rows,P.length>0,pick),()=>gl.remove());
  // الخريطة. القديمة تطلع فقط لو جهاز الزائر ما يدعم العرض
  const sv=document.querySelector('#o-map .msvg');if(sv&&E.length){const mb=el('<div class="fx-map"><div class="fx-cv" aria-hidden="true"></div></div>');sv.before(mb);sv.toggleAttribute('hidden',true);const mc=mb.firstChild;mount(mc,map3(E,views>0,mc),()=>{mb.remove();sv.toggleAttribute('hidden',false)})}
  phones(rows,IM);faces(rows,P,IM);
  // الاحتفال عند إنجاز جديد
  const m=MS.filter(v=>views>=v).pop();if(m){let s=0;try{s=+localStorage.getItem('fxms')||0}catch{}if(m>s||d.demo){if(!d.demo)try{localStorage.setItem('fxms',m)}catch{}const k=setTimeout(()=>party(m),1200);stops.push(()=>clearTimeout(k))}}
  // القائمة الجانبية
  const nav=document.querySelector('.snav');const nb=el('<button type="button">كرة المؤثرين</button>');nb.onclick=()=>{gl.scrollIntoView({behavior:'smooth'});nav.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===nb))};nav.children[0].after(nb);nav.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nb.classList.remove('on')));
  const sb=el('<button class="fx-spin" type="button">شاهد قصة الحملة</button>');sb.onclick=play;document.querySelector('.spdf').before(sb)}
addEventListener('cp:ready',()=>init(window.__cp));if(window.__cp)init(window.__cp);
