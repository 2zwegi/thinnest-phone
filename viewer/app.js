import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import D from './data.json';

const $=s=>document.querySelector(s), stage=$('#stage'), panel=$('#panel');
const bytes=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- scene ---------- */
const R=new T.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.05;
stage.append(R.domElement);
const S=new T.Scene(), cam=new T.PerspectiveCamera(30,1,20,3000);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const sun=new T.DirectionalLight(0xffffff,1.2); sun.position.set(80,120,60); cam.add(sun); S.add(cam);
const C=new OrbitControls(cam,R.domElement); C.enableDamping=!slow; C.enablePan=false; C.minDistance=70; C.maxDistance=900;
// Design space: x right, y front to back, z up. Shown space: x right, y up, z towards the viewer.
const V=(a)=>{const p=new Int16Array(bytes(a)),o=new Float32Array(p.length);for(let i=0;i<p.length;i+=3){o[i]=p[i]/190;o[i+1]=p[i+2]/190-82;o[i+2]=1.7-p[i+1]/190}return o};
const phone=new T.Group(); S.add(phone);
const P={};
const METAL={chassis:[.35,.35],lid:[.05,.45],cap:[.05,.45],window:[.05,.45],grip:[.8,.3],coil:[.8,.35],motor:[.9,.25],antenna_plug:[.9,.25],lte_antenna:[.8,.3],module:[.7,.35]};
for(const p of D.parts){
  let g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(V(p.v),3)); g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(p.f)),1));
  g=g.toNonIndexed(); g.computeVertexNormals();
  const k=METAL[p.id]||METAL[p.id.replace(/_[a-e]$/,'')]||[.05,.6];
  const m=new T.MeshStandardMaterial({color:p.color,metalness:k[0],roughness:k[1]});
  const o=new T.Mesh(g,m); g.computeBoundingBox(); o.userData={id:p.id,name:p.name,about:p.about,color:p.color}; P[p.id]=o; phone.add(o);
}
const ids=Object.keys(P), has=(re)=>ids.filter(i=>re.test(i));

/* ---------- live screen ---------- */
const cv=document.createElement('canvas'); cv.width=700; cv.height=1421; const x=cv.getContext('2d');
const tex=new T.CanvasTexture(cv); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8;
const glass=new T.Mesh(new T.PlaneGeometry(70,142.1),new T.MeshBasicMaterial({map:tex,toneMapped:false})); glass.position.set(0,90.35-82,1.7); glass.userData={id:'glass',name:'Screen image',about:''}; phone.add(glass); P.glass=glass; ids.push('glass');
let ui={at:'home',note:'',msg:'',secs:0}, hits=[];
const INK='#f4efe6', DIM='#8f8a83', serif='Georgia, "Times New Roman", serif';
function txt(s,X,Y,z,c=INK,a='center'){x.font=`${z}px ${serif}`;x.fillStyle=c;x.textAlign=a;x.textBaseline='middle';x.fillText(s,X,Y)}
function btn(s,X,Y,W,H,go,c){if(c){x.fillStyle=c;x.beginPath();x.roundRect(X,Y,W,H,H/2);x.fill()}txt(s,X+W/2,Y+H/2,44);hits.push([X,Y,W,H,go])}
function row(s,Y,go){x.strokeStyle='#4a4743';x.lineWidth=2;x.beginPath();x.moveTo(90,Y);x.lineTo(610,Y);x.stroke();txt(s,350,Y+88,56);hits.push([60,Y,580,176,go])}
function wrap(s,Y){x.font=`46px ${serif}`;let l='',n=0;for(const w of s.split(' ')){if(x.measureText(l+w).width>520){txt(l,90,Y+n++*66,46,INK,'left');l=''}l+=w+' '}txt(l,90,Y+n*66,46,INK,'left')}
const go=(at,o={})=>{Object.assign(ui,o,{at});paint()};
function head(t){txt(t,350,150,56);txt('‹ Back',90,60,40,DIM,'left');hits.push([0,0,330,110,()=>go('home')])}
function paint(){
  hits=[];x.fillStyle='#17191b';x.fillRect(0,0,700,1421);
  if(ui.at==='home'){txt('4G',60,60,34,INK,'left');x.fillStyle=ui.charging?'#58c98b':INK;x.beginPath();x.roundRect(585,45,58,30,6);x.fill();
    txt('14:27',350,290,196);['Call','SMS','Notes','NFC'].forEach((t,i)=>row(t,540+i*176,()=>go(t)))}
  if(ui.at==='ring'){txt('Incoming call',350,260,44,DIM);txt('Amina',350,400,120);btn('Decline',70,1120,250,120,()=>go('home'),'#a8463f');btn('Answer',380,1120,250,120,()=>go('talk',{who:'Amina',secs:0}),'#3b8f63')}
  if(ui.at==='Call'){head('Call');['Amina','Home','Work','Youssef'].forEach((t,i)=>row(t,320+i*176,()=>go('talk',{who:t,secs:0})))}
  if(ui.at==='talk'){txt(ui.secs?`0:${String(ui.secs).padStart(2,'0')}`:'Calling',350,260,44,DIM);txt(ui.who,350,400,120);btn('End call',200,1120,300,120,()=>go('home'),'#a8463f')}
  if(ui.at==='SMS'){head('SMS');x.fillStyle='#2b2d30';x.beginPath();x.roundRect(50,260,470,120,30);x.fill();txt('Are you on your way?',85,320,42,INK,'left');
    if(ui.msg){x.fillStyle='#7d4f47';x.beginPath();x.roundRect(230,420,420,120,30);x.fill();txt(ui.msg,265,480,42,INK,'left')}
    else{txt('Quick reply',350,900,38,DIM);['Yes, 5 min','Call me'].forEach((t,i)=>btn(t,120,960+i*160,460,120,()=>go('SMS',{msg:t}),'#2b2d30'))}}
  if(ui.at==='Notes'){head('Notes');wrap('Prove the call first. Then the screen. Then the frame.',330)}
  if(ui.at==='NFC'){head('NFC');wrap('Hold the back of this phone against another phone to share your number.',360);txt('Ready',350,900,90)}
  tex.needsUpdate=true;
}
setInterval(()=>{if(ui.at==='talk'){ui.secs=(ui.secs+1)%60;paint()}},1000);

/* ---------- helpers ---------- */
let anims=[];
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function tween(ms,f,wait=0){return new Promise(r=>{if(slow){f(1);return r()}anims.push({t0:performance.now()+wait,ms,f,r})})}
let run=0;
const pose={r:new T.Euler(),p:new T.Vector3()};
function turn(rx,ry,rz,ms=900,y=0){const a=phone.quaternion.clone(),b=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),p0=phone.position.y;return tween(ms,t=>{phone.quaternion.slerpQuaternions(a,b,ease(t));phone.position.y=p0+(y-p0)*ease(t)})}
function view(az,el,dist,ms=700){const c0=cam.position.clone(),t0=C.target.clone(),asp=stage.clientWidth/stage.clientHeight;const d=dist*Math.max(1,.72/asp);const c1=new T.Vector3().setFromSphericalCoords(d,Math.PI/2-el,az);return tween(ms,t=>{const s0=new T.Spherical().setFromVector3(c0),s1=new T.Spherical().setFromVector3(c1);let dt=s1.theta-s0.theta;dt-=Math.round(dt/(2*Math.PI))*2*Math.PI;const k=ease(t);cam.position.setFromSpherical(new T.Spherical(s0.radius+(s1.radius-s0.radius)*k,s0.phi+(s1.phi-s0.phi)*k,s0.theta+dt*k));C.target.lerpVectors(t0,new T.Vector3(),k)})}
const extra=new T.Group(); S.add(extra);
function lens(f){cam.fov=f;cam.updateProjectionMatrix()}
function reset(){run++;lens(30);anims.forEach(a=>a.r());anims=[];extra.clear();for(const i of ids){const o=P[i];o.visible=true;o.position.set(0,i==='glass'?90.35-82:0,i==='glass'?1.71:0);o.material.emissive?.set(0)}phone.quaternion.identity();phone.position.set(0,0,0);phone.visible=true;ui.charging=false;go('home',{msg:''});picked=null;tip('')}
let picked=null; const tip=h=>{$('#tip').innerHTML=h;$('#tip').hidden=!h};
const slab=(w,h,t,c)=>{const s=new T.Shape(),r=6;s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});g.translate(0,0,-t/2);return new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.1}))};

/* ---------- tab 1: explore ---------- */
const LAYER=[[/^(film|glass)$/,5],[/^screen$/,4],[/^screen_glue$/,3],[/^piezo$/,2],[/^chassis$/,0],[/^(motor|supercap|.*board|amp|antenna_plug|mic|esim|module|processor|memory|screen_plug|screen_power|qi_chip|limiter|charger|coil_plug|coils_small|capacitors|nfc_tag|heat_sensor|link_cable|strip)$/,-1.4],[/^(tape_|heat_sheet)/,-1.9],[/^(battery|pack_strip|fuse|cell_sensor|protection)/,-2.8],[/^(foam|shield)/,-3.6],[/^(coil|coil_sensor)$/,-4.1],[/^nfc_antenna$/,-4.6],[/^cell_shield/,-5.1],[/^(lid_tape|window_tape|lid_liner)/,-5.7],[/^lte_antenna$/,-5.7],[/^(lid|window|cap)$/,-7],[/^grip/,-8],[/^ink/,-7.05]];
const layer=i=>(LAYER.find(l=>l[0].test(i))||[0,-1.4])[1];
function explode(k){for(const i of ids)P[i].position.z=(i==='glass'?1.71+k*.3:0)+layer(i)*k*15}
function explore(){
  panel.innerHTML=`<label class="slide">Take it apart <input id="ex" type="range" min="0" max="100" value="0"></label><div class="chips"><button data-v="front">Front</button><button data-v="back">Back</button><button data-v="side">Side</button></div><p>Drag to turn, pinch or scroll to zoom. Tap a part to see its name.</p>`;
  $('#ex').oninput=e=>explode(e.target.value/100);
  panel.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>({front:()=>view(0,.05,400),back:()=>view(Math.PI,.05,400),side:()=>view(Math.PI/2,0,400)})[b.dataset.v]());
  view(-.5,.18,430);
}

/* ---------- tab 2: try it ---------- */
const TRY={
 ring:['Get a call','The speaker sits behind the screen, so the sound comes from the glass. This has not been tested yet. Tap Answer on the phone.',async r=>{go('ring');await view(-.25,.1,400);for(let i=0;i<3&&run===r;i++)await tween(420,t=>{phone.position.x=Math.sin(t*50)*.7*(1-t)},260);phone.position.x=0}],
 charge:['Charge it','A round magnetic charger sits on the back. Steel pieces set flush in the back hold it, but the hold is expected to be weak.',async r=>{const p=new T.Mesh(new T.CylinderGeometry(28,28,5.2,64),new T.MeshStandardMaterial({color:'#e9e6e1',roughness:.35}));p.rotation.x=Math.PI/2;extra.add(p);const y=27.7-82;p.position.set(90,y,-70);await Promise.all([view(Math.PI-.55,.12,420),tween(1500,t=>{const k=ease(t);p.position.set(90*(1-k),y,-70+(70-4.4)*k)},400)]);if(run!==r)return;ui.charging=true;paint();const g=new T.Mesh(new T.TorusGeometry(28.4,.7,12,80),new T.MeshBasicMaterial({color:'#58c98b'}));g.position.set(0,y,-4.6);extra.add(g)}],
 nfc:['Share by NFC','Touch the back to another phone to send your number.',async r=>{go('NFC');const o=slab(74,158,7.6,'#4c5157');extra.add(o);await Promise.all([view(-1.05,.14,470),tween(1700,t=>{const k=ease(t);o.position.set(0,-18,-95+(95-9)*k)},300)]);if(run!==r)return;const d=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial());d.visible=false;tip('<b>Number shared</b>')}],
 thin:['See how thin it is','Left: this concept, 3.4 mm. Right: a plain block 5.64 mm thick, the thickness of an iPhone Air.',async r=>{const o=slab(74.7,156.2,5.64,'#8b9096');o.rotation.y=Math.PI/2;o.position.x=16;o.visible=false;extra.add(o);await Promise.all([view(0,.03,400),turn(0,Math.PI/2,0,1100)]);if(run!==r)return;o.visible=true;const x0=phone.position.x;await tween(600,t=>{phone.position.x=x0+(-7-x0)*ease(t);o.position.x=50-(50-7)*ease(t)});if(run===r){lens(8);C.maxDistance=1600;await view(0,.02,560)}}],
};
function tryit(){
  panel.innerHTML=`<div class="chips">${Object.entries(TRY).map(([k,v])=>`<button data-t="${k}">${v[0]}</button>`).join('')}</div><p id="say">Tap the phone's screen to use it, or pick a demo. It is an animation of how the phone is meant to work.</p>`;
  panel.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{reset();panel.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));const t=TRY[b.dataset.t];$('#say').textContent=t[1];t[2](run)});
  view(0,.06,400);
}

/* ---------- tab 3: build it ---------- */
const MB=['module','mic','esim','heat_sensor','antenna_plug','heat_sheet'],BB=['qi_chip','limiter','charger','coil_plug','coils_small','capacitors','nfc_tag'],SB=['processor','memory','screen_plug','screen_power'],GR=['grip_a','grip_b','grip_c','grip_d','grip_e'];
const BUILD=[
 ['Dry-fit the empty parts','Nothing should need force, and no edge should feel sharp.',null,['chassis','cap','window','lid']],
 ['Put the chips on the boards','The board maker solders them. Check for short circuits.',['module_board','board','screen_board','amp_board'],[...MB,...BB,...SB,'amp']],
 ['Paint it','No metallic paint on the window or antenna corner: it blocks charging and 4G.',['window','lid','cap'],['ink_window','ink_middle','ink_lid','ink_cap']],
 ['Glue the magnet steel into the window','Keep the five pieces apart so they do not heat up while charging.',['window','ink_window','ink_middle'],GR],
 ['Fix the antenna corner','Glue the antenna into the plastic corner, then the corner into the frame.',null,['chassis','lte_antenna','cap','ink_cap']],
 ['Add the motor and the supercapacitor','Fit the supercapacitor empty, never charged.',null,['motor','supercap']],
 ['Lay in the boards','Put 0.025 mm polyimide under every board first. The bare steel is less than 0.05 mm away.',null,['module_board',...MB,'board',...BB,'screen_board',...SB,'link_cable','amp_board','amp']],
 ['Fit the speaker and the screen','The piezo speaker goes on the back of the screen.',null,['piezo','screen_glue','screen','film','glass']],
 ['Switch it on without a battery','Use a bench supply with a current limit. Test a call, the screen, sound and heat.',null,[]],
 ['Add the charging coil','The ferrite goes under the coil. The NFC loop sits on top.',null,['shield','coil','coil_sensor','nfc_antenna']],
 ['Lay in the battery pack','Use a finished pack from a battery maker. Never solder next to a cell.',null,['tape_left','tape_right','battery_left','battery_right','pack_strip_left','pack_strip_right','fuse_left','fuse_right','cell_sensor_left','cell_sensor_right','protection','strip']],
 ['Add the foam, then plug in the battery','The foam leaves room for the cells to swell.',null,['foam_left','foam_right']],
 ['Close the back','Window first, then the battery back.',null,['cell_shield_left','cell_shield_right','window_tape','window','ink_window','ink_middle',...GR,'lid_tape','lid_liner_left','lid_liner_right','lid','ink_lid']],
 ['Final tests','Heat, charging, calls, radio exposure, and bending with dummy cells. Do not sit on it or keep it in a back pocket.',null,[]],
];
let step=0;
async function showStep(n){
  reset();step=n;const r=run,[t,note,alone,add]=BUILD[n];
  let on=new Set(alone||[]);if(!alone)for(let i=0;i<n;i++)if(!BUILD[i][2]&&i>0)BUILD[i][3].forEach(q=>on.add(q));
  for(const i of ids)P[i].visible=on.has(i)||add.includes(i);
  $('#bt').textContent=`${n+1}. ${t}`;$('#bn').textContent=note;$('#prev').disabled=!n;$('#next').disabled=n===BUILD.length-1;$('#cnt').textContent=`${n+1} of ${BUILD.length}`;
  const front=n===7||n===8||n===13;view(front?-.45:Math.PI-.45,.2,430);
  const each=Math.min(260,1800/Math.max(add.length,1));
  await Promise.all(add.map((q,i)=>{const o=P[q],z=o.position.z,far=(layer(q)>=2?70:-70)*(q==='chassis'?0:1);if(!slow)o.position.z=z+far;return tween(700,k=>{o.position.z=z+far*(1-ease(k))},500+i*each)}));
}
function build(){
  panel.innerHTML=`<div class="stepper"><button id="prev" aria-label="Previous step">‹</button><div><h2 id="bt"></h2><p id="bn"></p></div><button id="next" aria-label="Next step">›</button></div><p class="warn"><span id="cnt"></span> · The circuit is not designed yet, so do not build this. <a href="https://github.com/2zwegi/thinnest-phone/blob/main/docs/safety.md">Read the safety notes</a></p>`;
  $('#prev').onclick=()=>showStep(step-1);$('#next').onclick=()=>showStep(step+1);showStep(0);
}

/* ---------- tabs 4, 5: bending ---------- */
const RAMP=[[0,'#2f5d8a'],[.35,'#5aa9a3'],[.6,'#e8d27a'],[.8,'#e08a4a'],[1,'#b8322a']].map(([a,c])=>[a,new T.Color(c)]);
const heat=t=>{for(let i=1;i<RAMP.length;i++)if(t<=RAMP[i][0]){const a=RAMP[i-1],b=RAMP[i];return a[1].clone().lerp(b[1],(t-a[0])/(b[0]-a[0]))}return RAMP[4][1]};
const cache={};let bent=null;
function bendMesh(k){
  if(cache[k])return cache[k];const d=D.bend[k],p=V(d.v),s=new Uint8Array(bytes(d.s)),m=new Int16Array(bytes(d.m)),n=p.length,col=new Float32Array(n),mv=new Float32Array(n);
  for(let i=0;i<n/3;i++){const c=heat(s[i]/255);col.set([c.r,c.g,c.b],i*3);mv.set([m[i*3]/2000,m[i*3+2]/2000,-m[i*3+1]/2000],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.slice(),3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.f)),1));g.computeVertexNormals();
  return cache[k]={o:new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0,side:T.DoubleSide})),p,mv};
}
function bend(k){
  const d=D.bend[k],f=k==='bend'?'1.64':'1.54';phone.visible=false;const b=bendMesh(k);extra.add(b.o);
  panel.innerHTML=`<div class="figs"><div><b>${f}</b>times stronger than this load needs. Goal: 1.5</div><div><b>${d.flex} mm</b>furthest bend</div></div><label class="slide">Show the bend <input id="am" type="range" min="1" max="8" step="0.5" value="4"><output id="ao">×4</output></label><div class="ramp"></div><div class="ends"><span>Low stress</span><span>High: ${d.peak} MPa</span></div><p>The bare steel frame, held across the middle with 50 N pushing on each end. This is a calculation, not a real test.</p>`;
  const a=$('#am');a.oninput=()=>{$('#ao').textContent='×'+a.value};
  bent={b,t0:performance.now(),amp:()=>+a.value};view(k==='bend'?.95:-.95,.22,440);
}
function bendFrame(now){
  if(!bent)return;const{b}=bent,k=(slow?1:(1-Math.cos((now-bent.t0)/900))/2)*bent.amp(),q=b.o.geometry.attributes.position;
  for(let i=0;i<b.p.length;i++)q.array[i]=b.p[i]+b.mv[i]*k;q.needsUpdate=true;
}

/* ---------- tabs ---------- */
const TABS={explore,try:tryit,build,bend:()=>bend('bend'),back:()=>bend('bend_other')};
function open(t){if(!TABS[t])t='explore';bent=null;reset();document.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));TABS[t]();cur=t;try{history.replaceState(null,'','#'+t)}catch{}size()}
let cur='explore';
document.querySelectorAll('[role=tab]').forEach(b=>b.onclick=()=>open(b.dataset.tab));

/* ---------- picking ---------- */
const ray=new T.Raycaster(),mp=new T.Vector2();let dn=null;
R.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]});
R.domElement.addEventListener('pointerup',e=>{
  if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||!phone.visible)return;
  const r=R.domElement.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mp,cam);
  const h=ray.intersectObjects(phone.children.filter(o=>o.visible),false)[0];
  if(picked){picked.material.emissive?.set(0);picked=null}
  if(!h)return tip('');
  if(cur==='try'){if(h.object===glass&&h.uv){const X=h.uv.x*700,Y=(1-h.uv.y)*1421;const b=hits.find(q=>X>=q[0]&&X<=q[0]+q[2]&&Y>=q[1]&&Y<=q[1]+q[3]);b&&b[4]()}return}
  const u=h.object.userData;picked=h.object;picked.material.emissive?.set('#5a2a22');const s=document.createElement('span');s.textContent=u.about;tip(`<b>${u.name}</b>${u.about?'<br>'+s.innerHTML:''}`);
});

function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(stage);
cam.position.set(-190,75,380);
R.setAnimationLoop(now=>{
  for(const a of [...anims]){if(now<a.t0)continue;const k=Math.min(1,(now-a.t0)/a.ms);a.f(k);if(k===1){anims.splice(anims.indexOf(a),1);a.r()}}
  bendFrame(now);C.update();R.render(S,cam);
});
paint();size();open(location.hash.slice(1)||'explore');window.__ready=true;
