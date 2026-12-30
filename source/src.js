let kid=false,adventure=null;
import * as T from 'three'
import {startAdventure} from './adventure/app.js'
import {merge as mergeAdventure} from './adventure/progress.js'
import {SVGRenderer} from 'three/addons/renderers/SVGRenderer.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import D from './data.json'
const $=id=>document.getElementById(id),P=Math.PI,Q=2*P,C=Math.cos,S=Math.sin,A=0xff772c,B=0x13adab,M=0xd7e6e8,K=0x314c63,Y=0xffce5d
let s={i:0,k:2,l:0,done:[],j:0},saved=true
try{Object.assign(s,JSON.parse(localStorage.hiw360||'{}'))}catch{saved=false}
function save(){try{localStorage.hiw360=JSON.stringify(s)}catch{saved=false}}
let r,flat=location.search.includes('2d'),running=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=.13,z=0,slow=false,focus=-1,film=false
try{if(flat)throw 0;r=new T.WebGLRenderer({alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.7))}catch{flat=true;r=new SVGRenderer();r.setClearColor(new T.Color(0x143040));r.setQuality('low')}
$('screen').append(r.domElement)
let scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,100),orbit=new OrbitControls(camera,r.domElement),g=new T.Group()
scene.add(g,new T.HemisphereLight(0xffffff,0xbacedd,1.65))
let sun=new T.DirectionalLight(0xffedd4,2.25);sun.position.set(-3,6,5);scene.add(sun)
orbit.enablePan=false;orbit.minZoom=.55;orbit.maxZoom=3;orbit.minPolarAngle=.3;orbit.maxPolarAngle=2.8
function home(){camera.position.set(2.6,2.1,13);camera.zoom=1;camera.updateProjectionMatrix();orbit.update()}
home()
function resize(){if(kid){fit();return}let w=$('screen').clientWidth,h=$('screen').clientHeight,a=w/h,v=Math.max(5.3,7.7/a)/2;Object.assign(camera,{left:-v*a,right:v*a,top:v,bottom:-v});camera.updateProjectionMatrix();r.setSize(w,h)}
new ResizeObserver(resize).observe($('screen'));resize()
let movers=[],group=0,period=4
const vec=(x,y,d=0)=>new T.Vector3(x,y,d)
function mesh(geo,c,x,y,d,parent=g){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.44,metalness:.27}));m.position.set(x,y,d);m.userData.part=group;parent.add(m);return m}
function box(x,y,w,h,c,d=0,b=.36,p=g){return mesh(new T.BoxGeometry(w,h,b),c,x,y,d,p)}
function disk(x,y,u,c,d=0,b=.36,p=g){let geo=new T.CylinderGeometry(u,u,b,flat?18:64);geo.rotateX(P/2);return mesh(geo,c,x,y,d,p)}
function assembly(x,y,d=0){let a=new T.Group();a.position.set(x,y,d);g.add(a);return a}
function rod(x,y,X,H,w,c,d=0){let m=box(0,0,1,w,c,d,w);m.set=(a,b,f,h)=>{m.position.x=(a+f)/2;m.position.y=(b+h)/2;m.scale.x=Math.hypot(f-a,h-b);m.rotation.z=Math.atan2(h-b,f-a)};m.set(x,y,X,H);return m}
function wheel(x,y,u,c,d=0,n=0){let a=assembly(x,y,d)
if(n){let sh=new T.Shape();for(let j=0;j<n;j++)for(let [k,h] of [[-.5,-.082],[-.32,-.082],[-.17,.075],[.17,.075],[.32,-.082]]){let b=Q*(j+k)/n;sh[j===0&&k===-.5?'moveTo':'lineTo']((u+h)*C(b),(u+h)*S(b))}
for(let j=0;j<5;j++){let h=new T.Path(),b=j*Q/5;h.absarc(.59*u*C(b),.59*u*S(b),u*.185,0,Q,true);sh.holes.push(h)}
mesh(new T.ExtrudeGeometry(sh,{depth:.32,bevelEnabled:!flat,bevelSize:.014,bevelThickness:.02,bevelSegments:1,curveSegments:flat?3:8}),c,0,0,-.16,a)}else disk(0,0,u,c,0,.35,a)
disk(0,0,u*.28,K,.18,.16,a);disk(0,0,u*.16,M,.28,.1,a);box(0,u*.79,.07,.22*u,M,.2,.035,a);return a}
function build(){
g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});g.clear();movers=[];group=0;period=4
let x=input(),add=f=>movers.push(f),u,v,h,l,b,a
switch(s.i){
case 0:
u=.6;v=x*.05;a=wheel(-v,0,u,A,z,12);group=1;b=wheel(u,0,v,B,-z,x);group=2;for(let X of [-v,u])disk(X,0,.09,M,0,1+2*z)
period=x/12;add(q=>{a.rotation.z=-q*period;b.rotation.z=(q+P)*12/x});break
case 1:
a=wheel(-1.6,0,.62,A);group=1;b=wheel(1.2,0,1.24,B);group=2
let angle=Math.acos(-.62/2.8),points=[]
for(let j=0;j<=32;j++){let p=angle+(Q-2*angle)*j/32;points.push(vec(-1.6+.62*C(p),.62*S(p),z))}
for(let j=0;j<=48;j++){let p=-angle+2*angle*j/48;points.push(vec(1.2+1.24*C(p),1.24*S(p),z))}
let curve=new T.CatmullRomCurve3(points,true,'catmullrom',0);mesh(new T.TubeGeometry(curve,flat?50:160,.058,flat?3:8,true),Y,0,0,0)
period=120/x;add(q=>{a.rotation.z=-2*q;b.rotation.z=-q});break
case 2:
u=x*.21;a=wheel(-1.65,0,u+.18,A);disk(u,0,.12,M,.38,.5,a);group=1;l=rod(0,0,1,1,.21,Y,.48+z);group=2;b=box(0,0,.82,.8,B,.12-z,.56)
for(let j of [-1,1])box(1.35,j*.47,3.4,.1,M,-z)
add(q=>{let X=-1.65+u*C(q),y=u*S(q),end=X+Math.sqrt(9-y*y);a.rotation.z=q;l.set(X,y,end,0);b.position.x=end});break
case 3:
u=x*.08;a=wheel(0,1.35,u,A);group=1;l=rod(0,0,1,1,.06,Y,z);group=2;b=box(u,0,.6,.46,B,-z)
add(q=>{let f=(1-C(q))/2;a.rotation.z=Q*f;b.position.y=.98-Q*u*(1-f);l.set(u,1.35,u,b.position.y+.23)});break
case 4:
u=x*.012;a=wheel(0,0,u,K);group=1;box(0,0,.08,1.93*u,M,.23+z,.08,a);disk(0,u*.85,.08,A,.31+z,.08,a);group=2;box(0,-u-.12,6.6,.22,B,-z,1)
add(q=>{let f=(1-C(q))/2;a.position.x=Q*u*(f-.5);a.rotation.z=-Q*f});break
case 5:
u=x*.13;v=(u-1.3)/2;group=1;h=assembly(v,0);box((1.3-u)/2,0,u+1.65,.18,B,0,.44,h);disk(v,0,.16,M,.1,.65);rod(v-.6,-1.2,v,0,.18,K);rod(v+.6,-1.2,v,0,.18,K)
group=0;a=box(0,0,.5,.54,A,z);group=2;b=box(0,0,.68,.72,Y,-z)
add(q=>{let p=.14*S(q);h.rotation.z=p;a.position.set(v-u*C(p),.37-u*S(p),z);b.position.set(v+1.3*C(p),.46+1.3*S(p),-z)});break
case 6:
u=x*.052;a=assembly(0,-.75);disk(u,0,.92,A,0,.45,a);group=1;disk(0,-.75,.14,M,z,1);group=2;b=assembly(0,0,-z);box(0,0,1.6,.15,B,0,.6,b);box(0,.64,.17,1.2,M,0,.2,b);disk(0,1.22,.23,Y,0,.4,b)
add(q=>{a.rotation.z=q;b.position.y=.245+u*S(q)});break
case 7:
u=x*.033;v=u/2;disk(0,v,.19,A,z,.7);group=1;a=assembly(0,v);box(0,-u/2,.065,u,M,0,.07,a);group=2;disk(0,-u,.32,B,-z,.44,a);period=Q*Math.sqrt(x/981);add(q=>a.rotation.z=.139626*C(q));break
case 8:
u=x*.21;a=assembly(0,0);let shaft=disk(0,0,.24,M,0,5.9,a);shaft.rotation.y=P/2;let pts=[]
for(let j=0;j<=220;j++){let X=-2.8+5.6*j/220;pts.push(vec(X,.27*C(Q*X/u),.27*S(Q*X/u)))}
mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),flat?90:320,.072,flat?3:7),A,0,0,0,a);group=1;b=box(0,0,.68,1.2,B,z,.88);group=2;box(0,-.73,6,.21,K,0,.64)
period=6;add(q=>{let f=(1-C(q))/2;a.rotation.x=-3*Q*f;b.position.x=3*u*(f-.5)});break
case 9:
box(-.67,1.83,.5,.24,K);group=1;a=wheel(0,0,.67,B);b=box(0,0,.86,.55,A,-z);h=rod(0,0,1,1,.1,M,.28)
group=2;l=rod(0,0,1,1,.055,Y,z);let right=rod(0,0,1,1,.055,Y,z),end=disk(.67,0,.11,A,z),arc=mesh(new T.TorusGeometry(.67,.03,6,36,P),Y,0,0,z);arc.rotation.z=P
add(q=>{let f=(1-C(q))/2,y=-.55+1.05*f;a.position.y=y;a.rotation.z=f*1.05/.67;b.position.y=y-1.13;b.scale.x=.6+x/55;h.set(0,y,0,y-.9);l.set(-.67,1.8,-.67,y);end.position.y=-.1+2.1*f;right.set(.67,y,.67,end.position.y);arc.position.y=y});break
}
highlight()
}
const tr=(a,b)=>s.l===2?a+' · '+b:s.l?b:a,d=()=>D[s.i],input=()=>d()[6][s.k],fmt=n=>+n.toFixed(2),calc=(x,i=s.i)=>[720/x,x/2,2*x,Q*x,P*x,300/x,2*x,Q*Math.sqrt(x/981),3*x,x/2][i]
function highlight(){g.traverse(o=>{if(o.material)o.material.emissive.setHex(focus===o.userData.part?0x775000:0)})}
function button(id,label,fn){$(id).textContent=label;$(id).onclick=fn}
function key(){return s.i*10+s.j}
const target=()=>[1,3,0,4,2,3,0,4,1,2][s.j]
let revealed=false
function readings(){
let x=input(),v=fmt(calc(x))+' '+d()[7];$('val').textContent=x;$('read').innerHTML='<small>'+tr(['OUTPUT','OUTPUT','STROKE','PER TURN','PER TURN','BALANCE','LIFT','PERIOD','3 TURNS','EFFORT'][s.i],['输出','输出','行程','每圈','每圈','平衡力','升程','周期','三圈','拉力'][s.i])+'</small>'+(s.j>=5&&!revealed?'? '+d()[7]:v)
$('feedback').textContent='';$('scale').value=s.k
}
function predict(k){
 if(k===target()){revealed=true;s.k=k;build();if(!s.done.includes(key()))s.done.push(key());save();render();$('feedback').textContent=tr('✓ Correct! Explore other inputs.','✓ 正确！试试其他输入。')}
 else $('feedback').textContent=tr('Try again. Use the formula above.','请再试一次。参考上面的公式。')
}
function render(){
let a=d(),name=tr(a[0],a[1]),num=String(s.i+1).padStart(2,'0')
$('language').selectedIndex=s.l;$('tag').textContent=(flat?'SVG':'3D')+'  /  '+num+'   '+name;$('cap').textContent=film?tr(a[2],a[3]):''
button('home',film?tr('Exit','退出'):tr('Reset view','重置视角'),()=>{if(film)toggle();else home()})
button('play',running?tr('Ⅱ Pause','暂停'):tr('▶ Play','播放'),()=>{running=!running;render()})
button('split',z?tr('Assemble','组装'):tr('Explode','拆解'),()=>{z=z?0:.86;build();render()})
$('detail').textContent=focus<0?'':tr(a[15][focus],a[16][focus])
$('parts').innerHTML=a[11].map((x,i)=>'<button class="'+(focus===i?'on':'')+'">'+(i+1)+' · '+tr(x,a[12][i])+'</button>').join('')
Array.from($('parts').children).forEach((b,i)=>b.onclick=()=>{focus=focus===i?-1:i;highlight();render()})
let y=fmt(calc(a[6][target()]))+' '+a[7],task=s.j<5?tr('Set the output to ','调整至 ')+y:tr('Predict the reading at ','预测读数，设定为 ')+tr(a[4],a[5])+' = '+a[6][target()]+'.'
$('panel').innerHTML='<small>'+tr('WORKSHOP','工坊')+' '+num+' / 10</small><h1>'+name+'</h1><h2>'+tr(a[2],a[3])+'</h2><div class=box><div class=line><b>'+tr(a[4],a[5])+'</b><b id=val></b></div><input id=scale type=range min=0 max=4 aria-label="'+tr(a[4],a[5])+'"><div class=line><small>'+a[6][0]+'</small><small>'+a[10]+'</small><small>'+a[6][4]+'</small></div></div><div class=box><small>'+tr('MODEL CHALLENGE','模型挑战')+' '+(key()+1)+' / 100 '+(s.done.includes(key())?'✓':'')+'</small><h2>'+tr(a[13][s.j],a[14][s.j])+'</h2><p>'+task+'</p><div class=bar><button class=primary id=check></button><button id=next></button></div><div role=status id=feedback></div></div><p>'+tr(a[8],a[9])+'</p><small>'+tr('Ideal model · Illustrative scale · Drag to orbit','理想模型 · 示意比例 · 拖动旋转')+'</small>'
$('scale').oninput=e=>{s.k=+e.target.value;build();readings();save()}
button('check',tr('Check','检查'),()=>{
if(s.k===target()){if(!s.done.includes(key()))s.done.push(key());save();render();$('feedback').textContent=tr('✓ Target reached!','✓ 达成目标！')}
else $('feedback').textContent=tr('Try a '+(s.k<target()?'larger':'smaller')+' input.','试试'+(s.k<target()?'增大':'减小')+'输入值。')})
if(s.j>=5){
 $('check').hidden=true;$('scale').disabled=!revealed
 if(!revealed){
 let opts=document.createElement('div');opts.className='bar'
 for(let k of [0,2,4,1,3]){let b=document.createElement('button');b.textContent=fmt(calc(a[6][k]))+' '+a[7];b.onclick=()=>predict(k);opts.append(b)}
 $('check').before(opts)
 }
}
button('next',tr('Next →','下一题 →'),()=>go((key()+1)%100))
$('nav').innerHTML=[tr('Labs','工坊'),tr('Tasks','挑战'),tr('Log','进度')+' '+s.done.length,tr('9:16','竖屏')].map(v=>'<button>'+v+'</button>').join('')
Array.from($('nav').children).forEach((b,i)=>b.onclick=()=>i===3?toggle():menu(i));readings()
}
function toggle(){film=!film;document.body.classList.toggle('film',film);if(film)running=true;render();resize()}
function go(n){s.i=Math.floor(n/10);s.j=n%10;revealed=false;s.k=s.j>=5?target():(target()+2)%5;z=0;t=0;focus=-1;home();build();render();save();$('dlg').close();window.scrollTo(0,0)}
function menu(i){
$('title').textContent=[tr('Choose a mechanism','选择机构'),tr('Choose a challenge','选择挑战'),tr('Lab notebook','实验记录')][i]
let html=i===2?'<p>'+tr('Completed','已完成')+' '+s.done.length+' / 100 · '+(saved?tr('Saved on this browser','保存在本浏览器'):tr('Session only','仅本次有效'))+'</p>':''
html+='<div class=grid>'
D.forEach((a,n)=>{let count=s.done.filter(k=>Math.floor(k/10)===n).length
if(i===1){for(let j=0;j<10;j++){let k=n*10+j;html+='<button data-id="'+k+'">'+(s.done.includes(k)?'✓ ':'')+(k+1)+' '+tr(a[13][j],a[14][j])+'</button>'}}
else html+='<button data-id="'+n*10+'">'+(n+1)+' · '+tr(a[0],a[1])+'<br><small>'+count+'/10</small></button>'})
$('list').innerHTML=html+'</div><p>'+tr('Application names are examples. Each lab models one mechanism, not the entire product.','应用名称是示例。每个工坊演示单一机构，非完整产品。')+'</p><a href="'+(flat?'?3d':'?2d')+'">'+(flat?'3D':'2D SVG')+'</a>'
$('list').querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.id));$('dlg').showModal();$('dlg').scrollTop=0
}
$('language').onchange=e=>{s.l=e.target.selectedIndex;save();render()}
$('time').oninput=e=>{if(running){running=false;render()}t=e.target.value/1000}
$('slow').onclick=()=>{slow=!slow;$('slow').classList.toggle('on',slow)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&film)toggle()})
let last=0
function frame(now){requestAnimationFrame(frame);let dt=Math.min((now-last)/1000,.08);if(flat&&dt<.065)return;last=now
if(adventure?.active){adventure.frame(dt||0);return}
if(kid){playframe(dt);return}if(running&&!document.hidden&&!$('dlg').open)t=(t+dt*(slow?.5:1)/period)%1
$('time').value=Math.round(t*1000);movers.forEach(f=>f(t*Q));r.render(scene,camera)}
if(s.j>=5)s.k=target();build();render();requestAnimationFrame(frame)
const friends=Array.from("🐼🐯🐨🦊🦁🐰🐸🐵🐥🐧🐱🐶🐹🐻🦄🐲🐝🦋🐙🦖🐳🐬🦉🐮🐷🐏🐞🦀🦑🦈🐢🐌🐤🐋🐠🦓🦒🦘🐘🐴🦜🦩🐫🐍🦔🐿🦥🐇🦝🐊🐓🦕🦭🐚🐛🦎🐡🦚🦢🦇🐾🦦🐩🐪🦌")
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
let world=0,pick=1,phase='ready',progress=0,stageNo=0,clock=0,anim,star,burst=[],friend
const sandbox=new T.Group();scene.add(sandbox);s.stickers??=[];s.stages??=[0,0,0]
const targets=[[3,1,4,0,2],[2,4,0,3,1],[4,2,1,0,3]],goal=()=>targets[world][stageNo],id=()=>world*5+stageNo
const navy=0x172545,white=0xfffcf2,pink=0xff728e,mint=0x29c5ac,gold=0xffbd20,red=0xf43738,purple=0x8467ec
function node(p,x=0,y=0,d=0){let a=new T.Group();p.add(a);a.position.set(x,y,d);return a}
function make(p,geo,c,x,y,d){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.55}));m.position.set(x,y,d);p.add(m);return m}
function cube(p,x,y,d,w,h,b,c,round=.08){return make(p,flat||!round?new T.BoxGeometry(w,h,b):new RoundedBoxGeometry(w,h,b,2,round),c,x,y,d)}
function egg(p,x,y,d,w,h,b,c){let m=make(p,new T.SphereGeometry(1,flat?8:22,flat?6:15),c,x,y,d);m.scale.set(w,h,b);return m}
function coin(p,x,y,d,u,b,c){let geo=new T.CylinderGeometry(u,u,b,flat?12:40);geo.rotateX(P/2);return make(p,geo,c,x,y,d)}
function sparkle(p,x,y,d,size,c){let sh=new T.Shape();for(let j=0;j<10;j++){let a=P/2+j*P/5,r=size*(j%2?.52:1);sh[j?'lineTo':'moveTo'](r*C(a),r*S(a))}sh.closePath();return make(p,new T.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:!flat,bevelSize:size*.06,bevelThickness:.035,bevelSegments:2}),c,x,y,d)}
function face(p,bunny=false){
let a=node(p);egg(a,0,0,0,.45,.4,.39,white)
for(let j of [-1,1]){
 egg(a,j*.28,bunny?.48:.31,-.1,.135,bunny?.32:.14,.122,bunny?white:navy).rotation.z=-j*.23
 if(bunny)egg(a,j*.285,.5,.01,.064,.218,.044,pink).rotation.z=-j*.23
 else egg(a,j*.187,.055,.327,.128,.136,.056,navy)
 egg(a,j*.166,.065,.38,.047,.068,.041,navy);egg(a,j*.154,.092,.42,.017,.02,.013,white)
 egg(a,j*.264,-.08,.32,.071,.042,.035,pink)
}
egg(a,0,-.04,.397,.063,.043,.038,bunny?pink:navy)
for(let j of [-1,1])egg(a,.034*j,-.1,.39,.047,.016,.018,navy).rotation.z=j*.38
return a}
import {plates,thumbs} from './images.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
let rideCamera=new T.PerspectiveCamera(75,1,.025,65);let sky=[0,1,2,0,1,0,0,2,0,0,3,3,2],trim=[0xffb83f,0xff7d96,0xff9644,0xff6132,0xffae34,0xfc5038,0x50beff,0xf98098,0xff7635,0xffaf2e,0x3ae5fd,0x92caff,0xffcb48]
let accent,swirl,focusCam=false,spin=0,tilt=0,autoDrag=false,light=scene.children[1],detail=!flat,ambientTime=0
const rim=new T.DirectionalLight(0xffe8ab,2.4)
rim.position.set(2,4,-4);scene.add(rim)
if(!flat){
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.013;sun.shadow.bias=-.00032
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.2,far:27});sun.shadow.camera.updateProjectionMatrix()
 let pm=new T.PMREMGenerator(r),room=new RoomEnvironment()
 scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.41;room.dispose();pm.dispose()
}
function mood(){
 let night=sky[world]===3,peach=sky[world]===2
 sun.position.set(-4,8,5);sun.intensity=night?1.65:2.18;sun.color.setHex(night?0xb3daff:peach?0xffdfae:0xffefd0)
 light.color.setHex(0xb1dfff);light.groundColor.setHex(night?0x9581ea:0xe5b692);light.intensity=.77
 rim.color.setHex(night?0x66dfff:peach?0xffae72:0xffecd0);rim.intensity=night?4.3:2.75
 $('toy').style.backgroundImage='url('+plates[sky[world]]+')'
 $('toy').style.backgroundSize='cover';$('toy').style.backgroundPosition='center 48%'
}
function tube(p,pts,w,color){return make(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),28,w,8,false),color,0,0,0)}
function bulb(p,x,y,z,r,color){let m=egg(p,x,y,z,r,r,r,color);m.material.emissive.setHex(color);m.material.emissiveIntensity=1.6;return m}
function tor(p,x,y,z,u,w,color){return make(p,new T.TorusGeometry(u,w,8,40),color,x,y,z)}
function setDressing(){
 const d=sandbox,jungle=sky[world]===1,night=sky[world]===3,peach=sky[world]===2
 mood()
 if(flat){cube(d,0,-1.86,0,10,.7,2.65,0x167f80);return}
 const grass=jungle?0x8ec439:night?0x314476:peach?0xe8a264:0x7dbc48
 cube(d,0,-1.79,0,11,.56,3.7,grass,.24)
 cube(d,0,-2.36,0,10.94,.96,3.56,night?0x232753:0x884129,.26)
 cube(d,0,-2.12,0,11,.15,3.62,night?0x4fdede:0xc77643,.07)
 if(jungle){
 for(let i=0;i<21;i++)cube(d,(i-10)*.48,-1.525,0,.465,.081,1.48,i%2?0xd19258:0xb87a47,.038)
 for(let j of [-1,1])cube(d,0,-1.47,j*.73,10,.079,.073,0x683d2a)
 }
 if(night||peach)for(let i=-12;i<=12;i++)bulb(d,i*.41,-1.82,1.86,.044,night?0x79feff:0xffcd52)
 function pine(x,z,u){let a=node(d,x,-1.5,z);a.scale.setScalar(u);cube(a,0,.35,0,.13,.74,.13,0x844939)
 for(let j=0;j<3;j++)make(a,new T.ConeGeometry(.39-.073*j,.86,10),[0x146f5d,0x2e965e,0x7aba47][j],0,.64+j*.31,0)}
 function bush(x,z,u){let a=node(d,x,-1.51,z);a.scale.setScalar(u)
 for(let j=0;j<7;j++){let b=egg(a,(j-3)*.091,.14+.035*(j%2),.1*C(j),.109,.28+.1*C(j*3),.056,[0x116148,0x8cca35,0x2aa655,0x54cf76][j%4]);b.rotation.z=(3-j)*.39}
 if(x>-.1||x<-2)for(let j of [-1,0,1])egg(a,j*.11,.39+.07*C(j*3),.15,.065,.095,.064,j?gold:pink)}
 for(let j of [-1,1]){
 for(let i=0;i<5;i++){
 let x=j*(1.26+.75*i)
 if(jungle)bush(x,-1.26,1.55+.85*C(i*4))
 else if(!night)pine(x,-1.44,.61+.27*S(i*3)+i*.13)
 else{cube(d,x,-.93,-1.42,.46,1.08+.45*C(i),.58,0x3e5e95);for(let l=0;l<3;l++)cube(d,x,-1.2+l*.18,-1.11,.32,.06,.06,0x82faff)}
 if(!night)bush(j*(1.58+i*.7),1.51,.54+.35*C(i*3))
 }
 if(jungle){
 let x=j*3.94,p=node(d,x,-1.48,-1.46)
 for(let i=0;i<7;i++)make(p,new T.CylinderGeometry(.15,.21,.46,10),i%2?0x9e5331:0xbf7045,-j*i*.054,i*.38,0)
 for(let i=0;i<9;i++){let l=egg(p,-j*.29+C(i*.7)*.57,2.69+.34*S(i*3),S(i*.7)*.5,.25,.9,.15,i%2?0x178246:0x72ba32);l.rotation.z=1.47+.58*S(i);l.rotation.y=i*.7}
 for(let q=0;q<3;q++)egg(p,-j*.35+.21*C(q*3),2.41,.15*S(q*2),.17,.24,.17,gold)
 }
 }
 if(world===6||world===5)for(let i=-8;i<=8;i++)cube(d,i*.54,-1.417,.61,.25,.011,.074,white,0)
 if(world===8||world===3)for(let i=-4;i<=4;i++){let x=i*.95;cube(d,x,-1.18,-1.11,.09,.69,.11,0xcda265);cube(d,x,-1.07,-1.1,.96,.09,.1,0xeac789)}
}
function polish(){
 if(flat)return
 sandbox.traverse(m=>{if(!m.isMesh)return
 m.castShadow=true;m.receiveShadow=true;let mat=m.material
 mat.roughness=.32
 let hex=mat.color.getHex()
 if([K,M,gold,navy,0x456088].includes(hex)){mat.metalness=.42;mat.roughness=.265}
 if([0x8ec439,0x7dbc48,0x884129,0xd19258,0xb87a47].includes(hex))mat.roughness=.82
 })
}
function cameraPose(f){
 if(ride||!kid)return
 let following=[0,3,4,5,6,8].includes(world)&&!flat, w=$('toy').clientWidth,h=$('toy').clientHeight,ar=w/h
 let X=0,Y=world>=3?.24:world===1?.5:0,span=[2.43,2.78,2.58,2.85,2.35,2.43,2.82,2.97,2.4,2.98,2.86,2.95,2.93][world],extent=[4.3,2.6,2.62,4.1,3.95,4.1,4.05,3.76,4,3.97,3.06,3.1,3.12][world]
 if(following&&world>=3&&rigs[0]){
 let p=rigs[world===3?1:0].position
 if(world===4||world===8||world===5){X=p.x*.62;Y=-.39;span=world===4?1.97:1.95;extent=world===5?3.75:3.31}
 else if(world===3){X=p.x*.41;Y=p.y*.29+.16;span=2.49;extent=3.32}
 else {X=p.x*.33;Y=.07}
 }
 let v=Math.max(span,extent/ar),yaw=(world===4?.49:world===8?.57:world===6?.53:world===3?.29:.19)+spin
 if(focusCam)v*=.73
 if(flat){v=Math.max(3.12,4.3/ar);X=0}
 let el=(world===4?.18:world===3?.32:.23)+tilt
 Object.assign(camera,{left:-v*ar,right:v*ar,top:v,bottom:-v,zoom:1})
 camera.position.set(X+14*S(yaw)*C(el),Y+14*S(el),14*C(yaw)*C(el));camera.lookAt(X,Y,0);camera.updateProjectionMatrix()
}

function toys(){
 sandbox.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});sandbox.clear();burst=[]
 let v=goal(),x=pick
 setDressing()
 star=node(sandbox);sparkle(star,0,0,0,.31,gold)
 for(let j of [-1,1])egg(star,j*.069,.01,.115,.02,.045,.024,navy)
 if(world>=3){park()}else if(world===0){
 let start=-2.92,R=.25+x*.05,finish=start+2*Q*(.25+v*.05)
 cube(sandbox,0,-1.49,0,9,.085,1.8,0x456088);for(let j=-4;j<=4;j++)cube(sandbox,j,-1.44,.72,.5,.025,.11,white)
 cube(sandbox,finish,-.3,-.61,.055,2.27,.055,navy)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)cube(sandbox,finish+.1+.17*i,.8-.17*j,-.6,.17,.17,.05,(i+j)%2?navy:white,0)
 star.position.set(finish,1.26,-.3)
 let car=node(sandbox,start,-1.44+R,0),tires=[]
 cube(car,0,R*.73,0,1.67,.52,.95,red,.2);cube(car,0,R*.73-.15,0,1.74,.16,.99,0xff922e)
 cube(car,.83,R*.73+.06,0,.1,.16,.63,gold)
 friend=face(car);friend.position.set(-.12,R*.73+.55,0);friend.rotation.y=.39
 for(let j of [-1,1])for(let k of [-1,1]){let w=node(car,j*.5,0,k*.53);tires.push(w);coin(w,0,0,0,R,.18,navy);coin(w,0,0,k*.105,R*.69,.055,white);coin(w,0,0,k*.145,R*.38,.055,gold);cube(w,0,R*.72,k*.161,.068,R*.45,.04,red)}
 anim=f=>{car.position.x=start+f*2*Q*R;tires.forEach(w=>w.rotation.z=-2*Q*f)}
 }else if(world===1){
 let e=.12*(x+1),a=node(sandbox,0,-.57+e,0)
 cube(sandbox,0,-.6,-.45,2.45,1.78,.43,purple,.2)
 coin(a,e,0,0,.81,.35,gold);coin(a,e,0,.2,.58,.1,A);coin(a,0,0,.31,.115,.15,navy)
 let bunny=node(sandbox);cube(bunny,0,0,0,1.72,.15,.55,mint);friend=face(bunny,true);friend.position.y=.47
 for(let j of [-1,1])egg(bunny,j*.23,.15,.26,.12,.09,.105,white)
 let top=.315+.24*(v+1);star.position.set(1.62,top,0)
 for(let i=0;i<5;i++)cube(sandbox,1.13,.315+.24*(i+1),0,i===v?.63:.22,.044,.11,i===v?A:navy)
 anim=f=>{a.rotation.z=-P/2+Q*f;bunny.position.y=.315+e*(1-C(Q*f))}
 }else{
 let a=node(sandbox),left=cube(sandbox,-.52,0,0,.055,1,.06,gold),right=cube(sandbox,.52,0,0,.055,1,.06,gold),end=node(sandbox)
 cube(sandbox,-.52,1.78,0,.51,.21,.42,purple);cube(end,0,0,0,.43,.17,.32,red)
 let w=node(a);coin(w,0,0,0,.52,.35,B);coin(w,0,0,.2,.38,.11,white);cube(w,0,.23,.28,.07,.29,.06,A)
 cube(a,0,-.32,.35,.1,.81,.1,navy);cube(a,0,-.88,.37,1.22,.62,.84,0xff804a,.12);cube(a,0,-.88,.8,.19,.64,.045,gold);cube(a,0,-.6,.37,1.31,.16,.89,gold)
 friend=face(a);friend.scale.setScalar(.77);friend.position.set(0,-.78,.5)
 let arc=make(a,new T.TorusGeometry(.52,.031,6,36,P),gold,0,0,0);arc.rotation.z=P
 star.position.set(-1.62,-.14+.24*(v+1),0)
 for(let j=0;j<5;j++)cube(sandbox,-1.06,-.14+.24*(j+1),0,j===v?.8:.26,.048,.1,j===v?A:navy)
 anim=f=>{let y=-.14+.24*(x+1)*f,h=-.01+.48*(x+1)*f;a.position.y=y;w.rotation.z=(y+.14)/.52;left.position.y=(1.78+y)/2;left.scale.y=1.78-y;right.position.y=(h+y)/2;right.scale.y=h-y;end.position.y=h;friend.position.y=-.78+(phase==='won'?.61:0);friend.visible=phase==='won'}
 }
 for(let i=0;i<(flat?8:24);i++)burst.push(cube(sandbox,0,0,0,.088,.17,.065,[pink,gold,purple,mint][i%4],0))
 anim(0);polish()
}
const nums=[[10,12,14,16,18],[2,4,6,8,10],[20,40,60,80,100]]
const extra=[["🎢", "Coaster Cove", "云霄飞车", "Build a hill that matches the star!", "搭一座和星星一样高的坡！", "Track sections", "坡道层数", "Each section adds 2 m. Higher hills store more energy.", "每层增加2米。坡越高，储存的重力势能越多。", "Ride", "出发", "m", "4"], ["🦖", "Dino Factory", "恐龙工厂", "Walk Rex to the snack flag!", "让小恐龙走到食物旗！", "Motor turns", "马达圈数", "One turn makes two steps. Watch the feet take turns.", "马达每转一圈走两步。看看双脚怎样交替。", "Walk", "走路", "steps", "2"], ["🚗", "Car Factory", "汽车工厂", "Drive to the charging post!", "开到充电桩！", "Wheel turns", "车轮圈数", "Each tyre rolls 2 m per turn without slipping.", "车轮不打滑时每圈走2米。", "Test drive", "试车", "m", "4"], ["✈️", "Sky Airport", "飞机场", "Retract the wheels at the marked height!", "在标记高度收起机轮！", "Climb time (s)", "爬升时间（秒）", "Our model climbs 10 m each second. Watch the gear fold.", "模型每秒爬升10米。观察起落架折叠。", "Fly", "起飞", "m", "5"], ["🍦", "Ice Cream Lab", "冰淇淋工厂", "Fill the cone to match the order!", "按照订单装冰淇淋！", "Dispenser cycles", "出料次数", "Each cycle adds one 30 g scoop. Count the colours!", "每次放一球，每球30克。数一数颜色吧！", "Serve", "出餐", "g", "6"], ["🚂", "Steam Valley", "蒸汽火车", "Stop the engine at the station!", "让火车停在车站！", "Cruise time (s)", "行驶时间（秒）", "At 3 m per second, time controls distance. Watch the wheels share a rod.", "模型每秒走3米。注意两轮之间的连杆。", "Drive", "开车", "m", "2"], ["🏗️", "Crane Crew", "吊车工地", "Lift the beam onto the tower!", "把横梁吊到塔顶！", "Cable wound (m)", "收绳长度（米）", "Two rope strands support the hook. Lift is half the cable length.", "两段绳子支撑吊钩，上升距离是收绳长度的一半。", "Hoist", "起吊", "m", "9"], ["🚀", "Star Port", "星际港口", "Match the space station’s lights!", "让飞船窗数和空间站灯数相同！", "Cabin modules", "舱段数量", "Each cabin has two windows. Build a matching stack for the crew.", "每段舱有两扇窗。按人数搭建飞船。", "Lift off", "升空", "windows", "8"], ["🛗", "Sky Lift", "观景电梯", "Deliver Panda to the lit floor!", "送熊猫去亮灯的楼层！", "Lift height (m)", "上升高度（米）", "Floors are 3 m apart. The counterweight moves down as the cabin rises.", "每层高3米。轿厢上升时，配重下降。", "Go up", "上楼", "floors", "3"], ["🎡", "Wonder Wheel", "梦幻摩天轮", "Move the red cabin to the star!", "把红色座舱转到星星旁！", "Motor clicks", "马达格数", "Six equal steps make a circle. Every click turns 60°.", "转一圈分六格，每格转60度。", "Spin", "转动", "°", "0"]],cols=[red,gold,mint,purple,pink,0x36a4f7], values=[2,2,2,10,30,3,1,2,1,60]
let parts=0,rigs=[],ride=false,viewpoint=null,freeze=false
const pair=(a,i)=>tr(a[i],a[i+1]),need=()=>world>=3?3:0
const puzzles=[
['Rails','Cart','Rider','轨道','小车','乘客'],['Legs','Body','Head','双腿','身体','头部'],['Wheels','Chassis','Cabin','车轮','底盘','车厢'],['Fuselage','Wings','Gear','机身','机翼','机轮'],['Belt','Cone','Dispenser','皮带','甜筒','出料器'],['Wheels','Boiler','Cab','车轮','锅炉','驾驶室'],['Tower','Jib','Hook','塔身','吊臂','吊钩'],['Base','Cabins','Nose','底座','舱段','船头'],['Shaft','Cable','Cabin','井道','缆绳','轿厢'],['Stand','Rim','Cabins','支架','轮圈','座舱']]
function park(){
const n=world-3,k=pick+1,v=goal()+1,d=sandbox
rigs=[node(d),node(d),node(d)];let [a,b,c]=rigs
friend=node(d);viewpoint=null
function bar(p,x,y,X,H,z,w,color){let m=cube(p,(x+X)/2,(y+H)/2,z,Math.hypot(X-x,H-y),w,w,color,.018);m.rotation.z=Math.atan2(H-y,X-x);return m}
function cone(p,x,y,z,u,v,h,color){return make(p,new T.CylinderGeometry(u,v,h,flat?10:32),color,x,y,z)}
function mark(x,y){star.position.set(x,y,.28)}
function panda(p,x,y,z,scale=.55){let f=face(p);f.scale.setScalar(scale);f.position.set(x,y,z);return f}
function tire(p,x,y,z,r){let w=node(p,x,y,z);coin(w,0,0,0,r,.18,navy);coin(w,0,0,.11,r*.75,.08,gold);coin(w,0,0,.16,r*.38,.05,red);cube(w,0,r*.51,.19,.05,r*.91,.04,white);return w}
function flag(x,y){cube(d,x,(y-1.5)/2,-.6,.065,y+1.5,.08,navy);mark(x,y)}
function ring(p,x,y,z,r,w,col){return make(p,new T.TorusGeometry(r,w,flat?4:8,flat?32:72),col,x,y,z)}
function glass(p,x,y,z,r){coin(p,x,y,z,r,.11,white);coin(p,x,y,z+.06,r*.75,.1,0x1762aa);egg(p,x-r*.22,y+r*.24,z+.12,r*.2,r*.12,.02,white)}
if(n===0){
 let hill=x=>-.94+(.57+.39*k)*(.5+.5*C((x+1.5)*P/1.65)),path=[]
 for(let i=0;i<=60;i++){let x=-3.15+i*.105,y=hill(x);path.push(vec(x,y));if(i%5===0)cube(a,x,(y-1.5)/2,0,.095,y+1.5,.18,mint)}
 for(let i=0;i<=60;i+=2){let t=path[i];cube(a,t.x,t.y-.054,0,.075,.08,.79,0x863526)
 if(i%10===0){cube(a,t.x,-1.39,0,.33,.21,.54,0x49546a)
 if(i<60){bar(a,t.x,-1.38,path[i+5].x,path[i+5].y-.06,.05,.065,0x017779);bar(a,t.x,t.y-.09,path[i+5].x,-1.38,.06,.065,0x017779)}}}
 for(let j of [-1,1])mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),flat?40:100,.075,flat?4:8),A,0,0,j*.26,a)
 mark(-1.5,-.94+.57+.39*v)
 cube(b,0,.28,0,.89,.4,.61,red,.13);for(let j of [-1,1])tire(b,j*.26,.1,.29,.12)
 panda(c,0,.76,0,.91);cube(b,-.34,.48,0,.17,.58,.57,red);cube(b,0,.296,.319,.88,.075,.043,gold)
 tor(b,.29,.53,0,.141,.025,K).rotation.y=1.2;bulb(b,.443,.29,.18,.062,0xffe05f)
 anim=f=>{let x=-3.15+6.3*f,y=hill(x);for(let p of [b,c]){p.position.set(x,y,0);p.rotation.z=Math.atan((hill(x+.01)-hill(x-.01))*50)}viewpoint=[vec(x+.22,y+1.08,.04),vec(x+1.4,hill(Math.min(3.15,x+1.4))+.25,0)]}
}else if(n===1){
 let legs=[]
 const jade=0x12b89d,deep=0x07656b,cream=0xffe49a,coral=0xff632b
 for(let j of [-1,1]){
 let p=node(a,0,0,j*.36);legs.push(p)
 cube(p,-.1,-.25,0,.36,.54,.31,deep,.12)
 cube(p,-.1,-.52,0,.31,.27,.28,cream)
 cube(p,-.01,-.615,0,.64,.3,.39,jade,.119)
 cube(p,.01,-.729,0,.66,.106,.42,navy,.048)
 for(let u of [-1,0,1])egg(p,.25,-.617,u*.113,.116,.089,.061,cream)
 coin(p,-.1,-.05,j*.135,.325,.19,deep);coin(p,-.1,-.05,j*.24,.258,.056,gold)
 tor(p,-.1,-.05,j*.28,.194,.027,navy);coin(p,-.1,-.05,j*.29,.114,.045,white);cube(p,-.1,-.05,j*.32,.144,.03,.026,deep)
 for(let u=0;u<6;u++)coin(p,-.1+.215*C(u*Q/6),-.05+.215*S(u*Q/6),j*.284,.023,.036,white)
 }
 egg(b,-.04,.16,0,.75,.63,.53,jade)
 egg(b,.326,.12,0,.393,.51,.41,cream)
 for(let j of [-1,1]){
 let arm=node(b,.382,.29,j*.42);arm.rotation.z=.56
 cube(arm,.05,-.13,0,.228,.443,.212,jade,.105);coin(arm,0,.009,.12*j,.116,.051,deep);coin(arm,0,.009,.15*j,.07,.035,A)
 egg(arm,.12,-.33,0,.153,.092,.115,cream)
 }
 for(let i=0;i<6;i++){
 let t=i/6,x=-.54-t*1.22,y=.06+.53*t*t,w=.31-.21*t
 egg(b,x,y,0,w*1.32,w,w,i%2?jade:0x118d83)
 if(i%2===0)cone(b,x,y+w+.055,0,.028,.135,.33,coral)
 }
 for(let j=0;j<3;j++)cone(b,-.63+j*.207,.61-.104*C(j*1.5),0,.036,.14,.4,coral)
 let head=node(c,.41,.945,0)
 cube(head,0,0,0,1.31,1.024,1.09,jade,.34)
 cube(head,.41,-.291,0,1.04,.382,1.018,cream,.172)
 cube(head,.529,-.162,0,1,.108,.998,0x4d2a36,.049)
 cube(head,.584,-.026,0,.997,.381,1.053,0x49dfb2,.17)
 for(let j of [-1,1]){
 let eye=node(head,.056,.16,j*.506)
 egg(eye,0,0,0,.246,.292,.097,white);egg(eye,.044,0,.061*j,.187,.228,.08,0x114365)
 egg(eye,.056,.012,.1*j,.158,.195,.064,0x11152a);egg(eye,.01,.102,.164*j,.052,.061,.018,white);egg(eye,.12,-.045,.158*j,.023,.026,.011,white)
 egg(head,.854,.048,j*.509,.067,.045,.028,deep)
 egg(head,-.178,-.14,j*.538,.118,.055,.023,pink)
 for(let i=0;i<3;i++)cone(head,.44+.191*i,-.194,j*.472,.066,.016,.13,white)
 coin(head,-.47,.06,j*.52,.203,.095,deep);coin(head,-.47,.06,j*.581,.158,.061,gold)
 for(let l=-1;l<=1;l++)cube(head,-.47+l*.057,.06,j*.617,.024,.135-.036*Math.abs(l),.015,deep)
 }
 for(let i=0;i<3;i++){let spike=cube(head,-.49+i*.277,.479+.062*S(i*1.5),0,.248,.335,.21,coral,.077);spike.rotation.z=.52}
 let goalX=-2.32+v*.88
 cube(d,goalX,-.602,-.77,.073,1.78,.075,0x844c2f)
 cube(d,goalX+.22,.13,-.765,.5,.275,.069,A)
 mark(goalX,.691,-.62);star.position.z=-.78
 anim=f=>{let x=-2.32+.88*k*f,q=Q*k*f;for(let p of rigs)p.position.set(x,-.686+.05*Math.abs(S(q)),0);legs.forEach((p,j)=>{p.rotation.z=.382*S(q+j*P);p.position.y=Math.max(0,.17*C(q+j*P))});head.rotation.z=.055*S(q)+.035*S(ambientTime*2);head.rotation.y=-.14-.09*C(ambientTime*1.4)}
}else if(n===2||n===5){
 let train=n===5,wh=[]
 for(let j of [-1,1])for(let l of [-1,1])wh.push(tire(a,j*.51,0,l*.37,.3))
 let link=bar(a,-.51,0,.51,0,.59,.09,white)
 link.visible=train
 if(train){
 for(let j=0;j<5;j++)cube(b,1.02,.076,(j-2)*.155,.2,.18,.106,red).rotation.z=.42
 for(let j of [-1,1]){for(let i=0;i<5;i++)coin(c,-.83+.14*i,.5,j*.48,.029,.06,gold);cube(b,.24,.48,.46*j,1.26,.053,.055,gold)}
 for(let i=0;i<3;i++){let smoke=egg(b,.55-i*.216,1.64+i*.174,0,.126+i*.045,.111+i*.041,.131,white);smoke.material.transparent=true;smoke.material.opacity=.84-.15*i}
 coin(b,1,.69,0,.251,.146,navy).rotation.y=P/2;bulb(b,1.088,.69,0,.129,gold)
 cube(c,-.56,1.25,0,.94,.058,1.06,gold);tor(c,-.56,.92,.49,.291,.035,gold)
 
 for(let j of [-1,1])cube(d,0,-1.46,j*.37,7.9,.11,.14,navy)
 for(let i=-8;i<=8;i++)cube(d,i*.47,-1.51,0,.16,.1,1.3,0x8c5138)
 cube(b,0,.21,0,1.96,.24,.83,red);let boiler=coin(b,.31,.62,0,.39,1.22,mint);boiler.rotation.y=P/2
 for(let x of [0,.65,.91])ring(b,x,.62,0,.39,.045,gold).rotation.y=P/2
 cone(b,.58,1.19,0,.23,.13,.5,navy);cube(c,-.56,.77,0,.78,1.13,.95,0x2473ce);cube(c,-.56,1.39,0,1,.17,1.1,red);glass(c,-.56,.92,.46,.29)
 }else{
 cube(d,0,-1.5,0,8,.12,1.7,K);cube(b,0,.2,0,1.9,.5,.94,0xff5535,.19);cube(c,-.09,.56,0,1.14,.56,.79,0x2c6d93,.2);cube(c,-.1,.83,0,1.01,.1,.8,red);cube(c,-.14,.56,0,.07,.5,.81,white);cube(b,.92,.23,0,.09,.18,.67,gold)
 for(let j of [-1,1]){cube(b,.964,.23,j*.28,.056,.137,.191,white);cube(b,0,.095,j*.473,1.6,.077,.042,gold);cube(c,-.34,.396,j*.421,.148,.043,.049,white)}
 cube(b,.973,.12,0,.05,.161,.379,navy)
 cube(d,-2.45+v*.96,-.88,-.74,.5,1.2,.32,mint);cube(d,-2.45+v*.96,-.59,-.55,.35,.3,.04,navy)}
 flag(-2.45+v*.96,1.03)
 anim=f=>{let q=-Q*k*f*(train?1.5:1);for(let p of rigs)p.position.set(-2.45+.96*k*f,-1.13,0);wh.forEach(w=>w.rotation.z=q);link.position.set(.15*C(q),.15*S(q),.59)}
}else if(n===3){
 egg(a,0,0,0,1.57,.43,.43,white);cube(a,-1.06,.35,0,.46,.8,.22,0x197ad1).rotation.z=.38
 for(let j=-3;j<4;j++)glass(a,j*.245,.06,.392-.014*j*j,.085)
 cube(b,0,-.08,0,.61,.12,3.41,0x428dd7).rotation.y=-.24
 for(let j of [-1,1]){let engine=coin(b,.14,-.21,j*.96,.19,.6,A);engine.rotation.y=P/2}
 for(let j of [-1,1]){
 cube(b,-.99,.13,j*.47,.346,.077,.77,0x2475cc)
 cube(b,-.162,-.038,1.65*j,.39,.27,.089,red)
 coin(b,.465,-.21,j*.96,.157,.07,navy).rotation.y=P/2
 coin(b,.53,-.21,j*.96,.069,.069,M).rotation.y=P/2}
 egg(a,1.04,.154,0,.39,.186,.344,0x234665)
 cube(d,0,-1.49,0,9,.082,2.39,K)
 for(let i=-7;i<=7;i++)cube(d,.57*i,-1.433,.88,.35,.022,.094,white)
 let wheels=[-.57,.88].map(x=>{let p=node(c,x,-.26,0);cube(p,0,-.22,0,.08,.45,.1,K);tire(p,0,-.41,0,.16);return p})
 mark(2.75,-.68+v*.46)
 anim=f=>{let h=Math.min(1,f/.73);for(let p of rigs){p.position.set(-1.68+3.29*h,-.68+k*.46*h,0);p.rotation.z=.13*S(P*h)}wheels.forEach(w=>w.rotation.z=-1.52*Math.max(0,(f-.73)/.27))}
}else if(n===4){
 cube(a,0,-1.22,0,6.5,.55,1.04,0x4b5d97,.2);let rollers=[]
 for(let i=-6;i<=6;i++)rollers.push(tire(a,i*.49,-1.22,.47,.2))
 cone(b,0,-.5,0,.39,.05,.94,0xe99032);cone(b,0,-.07,0,.425,.425,.17,0xffc56d)
 cube(c,-1.11,.54,-.61,.27,3.95,.37,mint);cube(c,-.41,2.38,0,2.07,.4,1.3,pink);cone(c,0,2.11,0,.4,.22,.31,white)
 for(let i=0;i<5;i++)tor(b,0,-.17-.148*i,0,.344-.054*i,.014,0xffc378).rotation.x=P/2
 for(let i=0;i<7;i++){cube(c,-1.31+i*.298,2.39,.67,.294,.394,.115,i%2?white:0xff678c);egg(c,-1.31+i*.298,2.192,.67,.147,.138,.059,i%2?white:0xff678c)}
 cube(c,-1.14,.44,.012,.65,1.91,.63,0x31c8ba)
 cube(c,-1.14,1.11,.36,.51,.42,.096,navy)
 for(let i=-1;i<2;i++)bulb(c,-1.14+i*.129,1.09,.429,.051,[pink,gold,mint][i+1])
 for(let j=0;j<3;j++)cube(c,-1.15,.12+j*.138,.359,.38,.049,.05,0x116770)
 let scoops=[]
 for(let i=0;i<k;i++){let p=node(b);egg(p,0,0,0,.39,.275,.39,[pink,0x83e7bf,0xffe5a2,0x97583d,purple][i]);for(let j=0;j<4;j++)egg(p,-.23+j*.15,.15,.23,.045,.026,.036,cols[j]);scoops.push(p)}
 mark(1.64,.18+.395*(v-1))
 anim=f=>{b.position.x=-2.56+2.56*Math.min(1,f*4)+1.64*Math.max(0,(f-.82)/.18);rollers.forEach(w=>w.rotation.z=-b.position.x*5);scoops.forEach((p,i)=>{let u=(f-.25)*k/.57-i;p.visible=u>=0;p.position.y=1.94+(.18+i*.395-1.94)*Math.min(1,Math.max(0,u))})}
}else if(n===6){
 for(let j of [-1,1])cube(a,-2.5+j*.31,.4,0,.12,3.86,.18,gold)
 for(let i=0;i<6;i++)bar(a,-2.8+i%2*.6,-1.46+.62*i,-2.2-i%2*.6,-.84+.62*i,0,.1,A)
 cube(b,-.64,2.19,0,5.73,.22,.48,gold);cube(b,-2.48,1.62,0,1,.8,.8,navy);cube(b,-2.48,1.69,.41,.78,.49,.02,B)
 for(let i=0;i<v;i++)cube(d,1.68,-1.5+.49*(i+.5),0,1.02,.49,.9,i%2?purple:B)
 for(let i=0;i<11;i++){cube(b,-3.19+i*.512,2.362,0,.5,.069,.29,K);bar(b,-3.44+i*.51,2.05,-3.2+i*.51,2.369,.249,.077,A)}
 for(let j of [-1,1])cube(a,-2.48+j*.32,-1.32,0,.37,.4,.67,K)
 for(let i=0;i<6;i++)cube(b,-2.77+i*.119,1.33,.398,.065,.122,.058,gold).rotation.z=-.4
 let rope=[-1,1].map(j=>cube(c,j*.175,0,0,.04,1,.05,navy)),load=node(c);coin(load,0,.45,0,.185,.26,A);cube(load,0,0,0,1.55,.26,.8,gold);cube(load,0,.24,0,.1,.39,.1,K)
 mark(2.62,-1.36+.49*v)
 anim=f=>{let x=1.68*Math.max(0,(f-.63)/.37),y=-1.36+.49*k*Math.min(1,f/.63);if(k<v)x=0;load.position.set(x,y,0);rope.forEach(m=>{m.position.x=x+Math.sign(m.position.x)*.175;m.position.y=(2.12+y+.45)/2;m.scale.y=2.12-y-.45})}
}else if(n===7){
 cube(a,0,.24,0,1.05,.4,.85,red);for(let j of [-1,1])cone(a,j*.49,.3,0,.16,.22,.63,mint)
 for(let i=0;i<k;i++){cube(b,0,.6+i*.37,0,.92,.37,.8,white);for(let j of [-1,1])glass(b,j*.19,.62+i*.37,.38,.132)}
 for(let i=0;i<k;i++)cube(b,0,.429+.37*i,0,.949,.041,.826,0x245693)
 cube(d,-.74,-1.44,0,2.2,.21,1.68,K);for(let j of [-1,1])bulb(d,-.74+j*.91,-1.29,.69,.074,0x8affff)
 cone(c,0,.78+k*.37,0,0,.51,.78,red)
 for(let i=0;i<v;i++){cube(d,1.96,-.83+i*.37,-.42,1.07,.34,.4,K);for(let j of [-1,1])coin(d,1.96+j*.21,-.83+i*.37,-.13,.101,.15,gold)}
 mark(1.96,-.24+v*.37)
 anim=f=>{for(let p of rigs)p.position.set(-.74+.58*f,-1.49+.82*f,0)}
}else{
 if(n===8){
 for(let j of [-1,1])cube(a,j*.96,.16,-.4,.13,3.6,.24,K)
 for(let i=0;i<=5;i++){cube(a,-1.44,-1.49+i*.55,-.3,1.4,.08,.86,white);cube(a,-1.66,-1.25+i*.55,-.5,.85,.4,.12,i===v?gold:0x4970a8)}
 cube(a,-1.34,.06,-.74,1.53,3.51,.42,0x20304f)
 for(let i=0;i<=5;i++){for(let j=0;j<3;j++)cube(a,-1.935+.247*j,-1.24+i*.55,-.42,.035,.404,.119,K)}
 for(let j of [-1,1])cube(a,.959*j,.25,-.16,.054,3.59,.063,0x61dcff)
 let wheel=tire(b,0,1.94,0,.56),counter=cube(b,.56,0,0,.42,.66,.51,A),wires=[-1,1].map(j=>cube(b,j*.56,0,0,.04,1,.05,navy))
 cube(c,0,0,0,.88,.86,.82,mint);cube(c,0,0,.42,.7,.67,.04,navy);panda(c,0,0,.51,.62)
 mark(-2.53,-1.04+.55*v)
 anim=f=>{let y=-1.04+.55*k*f;c.position.set(-.56,y,0);counter.position.y=.67-y;wheel.rotation.z=-.55*k*f/.56;wires.forEach((w,i)=>{let low=i?counter.position.y:y;w.position.y=(low+1.94)/2;w.scale.y=1.94-low})}
 }else{
 for(let j of [-1,1])bar(a,j*1.22,-1.52,0,.42,-.3,.21,0x126f8d)
 b.position.y=.42;ring(b,0,0,0,1.58,.098,A);ring(b,0,0,0,1.29,.043,gold);coin(b,0,0,0,.28,.4,purple)
 for(let i=0;i<36;i++){let q=i*Q/36;bulb(b,1.58*S(q),1.58*C(q),.092,.043,i%2?0xffba3a:0xffeab0);if(!(i%3))bar(b,1.28*S(q),1.28*C(q),1.58*S(q+.33),1.58*C(q+.33),0,.033,red)}
 tor(b,0,0,.234,.186,.034,gold);sparkle(b,0,0,.24,.123,white)
 for(let j of [-1,1])cube(a,j*1.19,-1.44,0,.46,.22,.94,red)
 let cabins=[]
 for(let i=0;i<6;i++){let q=i*Q/6;bar(b,0,0,1.57*S(q),-1.57*C(q),0,.07,gold);let p=node(c);cabins.push(p);cube(p,0,-.14,.19,.61,.38,.56,cols[i]);cube(p,0,.21,.18,.62,.09,.56,cols[i]);cube(p,0,.07,.14,.49,.28,.4,white);cube(p,0,-.094,.491,.58,.042,.042,gold);cube(p,0,.052,.359,.459,.21,.054,0x193055);panda(p,0,.091,.45,.341)}
 mark(2.1*S(v*Q/6),.42-2.1*C(v*Q/6))
 anim=f=>{let p=k*Q*f/6;b.rotation.z=p;cabins.forEach((h,i)=>{let q=p+i*Q/6;h.position.set(1.57*S(q),.42-1.57*C(q),0)})}
 }}
 anim(0);showParts()
}
function showParts(){rigs.forEach((p,i)=>p.visible=i<parts)}

for(let i=0;i<10;i++)nums.push([1,2,3,4,5].map(x=>x*(i===6?2:i===8?3:1)))
s.badges??=[...s.stickers];s.built??=[];s.mode??=0
let mode=0,choice=-1,dayRun=false,fix=-1,broken=0
const day=new Date().toLocaleDateString('sv-SE'),seed=Math.floor(Date.parse(day)/86400000),today=Array.from({length:5},(_,i)=>(seed*17+i*41)%195)
if(s.day!==day){s.day=day;s.daily=[]}
for(let i=0;i<10;i++){targets.push(Array.from({length:5},(_,j)=>(i*3+j*2+2)%5));s.stages[i+3]??=0}
const names=[['🏎️','Panda Rally','熊猫赛车'],['🐰','Bunny Bounce','兔兔跳跳'],['🎁','Mystery Lift','惊喜升降机'],...extra]
const mission=()=>65*mode+id(), chapter=m=>tr(['Build','Predict','Repair'][m],['建造','预测','修复'][m])
function output(i){let n=nums[world][i];return world===0?fmt(n*P*2):world===1?n*2:world===2?n/2:(i+1)*values[world-3]}
function unit(){return world<3?['cm','mm','cm'][world]:({4:tr('steps','步'),10:tr('windows','扇窗'),11:tr('floors','层')})[world]||extra[world-3][11]}
function title(w){return pair(names[w],1)}
function jump(j,daily=false){dayRun=daily;let w=Math.floor(j%65/5);s.mode=Math.floor(j/65);s.stages[w]=j%5;$('dlg').close();begin(w)}
function next(){if(dayRun){let n=today.find(n=>!s.daily.includes(n));if(n!=null)return jump(n,true);dayRun=false;return map()}
let n=mission();for(let j=0;j<195;j++){n=(n+1)%195;if(!s.badges.includes(n))return jump(n)}map()}
function exportSave(){let a=document.createElement('a');a.download='Adventure-progress.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({badges:s.badges,done:s.done,built:s.built,books:s.books,drills:s.drills,adv:s.adv})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function importSave(f){try{if(!f||f.size>50000)throw 0;let o=JSON.parse(await f.text());for(let [k,max] of [['badges',195],['done',100],['built',13],['books',13]])if(!Array.isArray(o[k])||o[k].some(n=>!Number.isInteger(n)||n<0||n>=max))throw 0;for(let k of ['badges','done','built','books'])s[k]=[...new Set([...s[k],...o[k]])];if(Number.isSafeInteger(o.drills))s.drills=Math.max(s.drills,o.drills);s.stickers=[...new Set(s.badges.map(i=>i%65))];mergeAdventure(s.adv,o.adv);save();return true}catch{return false}}
function map(){
 $('title').textContent=tr('Adventure passport','冒险护照')+' · '+s.badges.length+'/195'
 $('list').innerHTML='<p>'+tr('Explore 13 worlds three ways. Pick any mission.','13个世界，三种玩法。任选一关。')+'</p><div id=modes>'+[0,1,2].map(m=>'<button class="'+(m===mode?'chosen':'')+'">'+chapter(m)+' '+s.badges.filter(i=>Math.floor(i/65)===m).length+'/65</button>').join('')+'</div><div id=routes></div><p>'+tr('Progress saves in this browser. Back up before changing devices.','进度保存在本浏览器。更换设备前请备份。')+'</p><button id=exportSave>'+tr('Save a copy','导出进度')+'</button> <button id=loadSave>'+tr('Restore progress','导入进度')+'</button><input type=file hidden id=restore accept=".json">'
 function rows(m){Array.from($('modes').children).forEach((b,i)=>{b.className=m===i?'chosen':'';b.onclick=()=>rows(i)})
 $('routes').innerHTML=names.map((a,w)=>'<div class=route><img width="94" alt="" src="'+thumbs[w]+'"><b>'+a[0]+' '+title(w)+'</b><div>'+Array.from({length:5},(_,j)=>{let k=65*m+w*5+j;return '<button data-num="'+k+'" class="'+(s.badges.includes(k)?'won':'')+'">'+(s.badges.includes(k)?'★':j+1)+'</button>'}).join('')+'</div></div>').join('')
 $('routes').querySelectorAll('button').forEach(b=>b.onclick=()=>jump(+b.dataset.num))}
 rows(mode)
 $('exportSave').onclick=exportSave
 $('loadSave').onclick=()=>$('restore').click()
 $('restore').onchange=async e=>{if(await importSave(e.target.files[0])){words();map()}else alert(tr('Choose a progress backup.','请选择进度备份。'))}
 $('dlg').showModal();$('dlg').scrollTop=0
}
function words(){
 let v=goal(),a=names[world],won=phase==='won',busy=phase==='run',newer=world>=3
 let task=newer?pair(a,3):[tr('Stop at the flag in two turns!','车轮转两圈，停在旗子旁！'),tr('Lift Bunny’s board to the star!','让小兔的踏板升到星星处！'),tr('Lift the blue wheel to the star!','让蓝轮中心升到星星处！')][world]
 let label=newer?pair(a,5):[tr('Wheel diameter (cm)','车轮直径 (cm)'),tr('Cam offset (mm)','凸轮偏心距 (mm)'),tr('Rope pulled (cm)','拉绳距离 (cm)')][world]
 let lesson=newer?pair(a,7):[tr('Bigger wheels travel farther with each turn.','车轮越大，每圈走得越远。'),tr('The cam lifts the board twice its offset.','凸轮升程是偏心距的两倍。'),tr('Two rope strands share the lift. Pull twice as far!','两段绳子分担重量。拉绳距离是上升高度的两倍！')][world]
 button('journey',tr('🗺️ Worlds','🗺️ 世界')+' '+s.badges.length+'/195',map)
 button('daily',tr('☀ Daily','☀ 每日')+' '+s.daily.length+'/5',()=>jump(today.find(n=>!s.daily.includes(n))??today[0],true))
 button('resume',tr('Continue ▶','继续 ▶'),()=>jump(Array.from({length:195},(_,i)=>(mission()+i)%195).find(n=>!s.badges.includes(n))??0))
 $('level').textContent=(dayRun?'☀ ':'')+tr('ISLAND ','岛屿 ')+String(world+1).padStart(2,'0')+' / 13  ·  '+chapter(mode)+' '+(stageNo+1)+'/5'
 $('worldTitle').textContent=title(world);$('worldTitle').onclick=map
 button('cameraReset',tr('Reset','回正'),()=>{spin=tilt=0;focusCam=false;ride=false;words();fit()})
 button('zoomKid',focusCam?'−':'+',()=>{focusCam=!focusCam;ride=false;words();fit()})
 $('points').onclick=album;$('points').textContent='★ '+s.stickers.length+'/65'
 let pred=mode===1,repair=mode===2,delta=v-broken
 $('quest').textContent=pred?tr('Predict the result','预测结果')+' · '+label+' = '+nums[world][v]:repair?tr('Fix the setting','修好设置')+' · '+label+' = '+nums[world][broken]:task
 $('trail').textContent=(pred&&!won?tr('Predict','预测')+' ? ':tr('Target ','目标 ')+output(v)+' ')+unit()
 $('trophy').textContent=Array.from({length:5},(_,i)=>s.badges.includes(mode*65+world*5+i)?'★':'☆').join('')
 $('knob').textContent=pred?tr('What will you get?','结果是多少？')+' ('+unit()+')':repair?tr('Change by how many clicks?','调几格？'):label
 let vals=pred?nums[world].map((_,i)=>output(i)):repair?[-4,-3,-2,-1,1,2,3,4].filter(j=>j+broken>=0&&j+broken<=4).map(j=>(j>0?'+':'')+j):nums[world]
 $('choices').innerHTML=vals.map((n,i)=>'<button '+(busy||won?'disabled':'')+' class="'+((mode?choice:pick)===i?'chosen':'')+'">'+n+'</button>').join('')
 Array.from($('choices').children).forEach((b,i)=>b.onclick=()=>{choice=i;pick=pred?v:repair?broken+Number(vals[i]):i;phase='ready';progress=0;toys();words()})
 let msg=lesson
 if(repair)msg=tr('Current result ','当前读数 ')+output(broken)+' '+unit()+' · '+lesson
 if(!won&&parts<need())msg=tr('Tap the highlighted part to build your machine.','点亮起的零件，组装机器。')
 if(phase==='miss'||won)msg=(won?friends[id()]+tr(' Great work! ',' 成功了！ '):(pred?choice:pick)<v?tr('Too low. Try more. ','偏低，再加一点。'):tr('Too high. Try less. ','偏高，再减一点。'))+(pred&&!won?lesson:nums[world][pick]+' → '+output(pick)+' '+unit()+' · '+lesson)
 $('hint').textContent=busy?tr('Watch what moves…','观察运动中的零件…'):msg
 $('launch').disabled=busy||(!won&&mode!==0&&choice<0);$('launch').className=won?'win':''
 button('launch',won?(dayRun&&s.daily.length===5?tr('Daily complete!','每日挑战完成！'):tr('Next mission →','下一关 →')):busy?'•••':parts<need()?tr('Fit ','装上 ')+pairPart(parts):mode?tr('Test it ▶','测试 ▶'):newer?pair(a,9)+'  ▶':tr(['GO!  ▶','HOP!  ↑','LIFT!  ↑'][world],['出发！ ▶','跳！ ↑','拉！ ↑'][world]),()=>{
 if(won)return next()
 if(parts<need()){parts++;showParts();if(parts===3&&!s.built.includes(world)){s.built.push(world);save()}words();return}
 phase='run';progress=0;freeze=false;words()
 })
 $('assembly').innerHTML=newer?'<button id=rebuild>↻ '+tr('Build','组装')+'</button>'+[0,1,2].map(i=>'<button '+(i!==parts?'disabled':'')+' class="'+(parts===i?'fitpart':'')+'">'+(i<parts?'✓ ':'')+pairPart(i)+'</button>').join(''):''
 if(newer){$('rebuild').onclick=()=>{phase='ready';progress=0;parts=0;showParts();words()};if(parts<3)$('assembly').children[parts+1].onclick=()=>{parts++;if(parts===3&&!s.built.includes(world)){s.built.push(world);save()}showParts();words()}}
 button('pauseKid',freeze?'▶':'Ⅱ',()=>{freeze=!freeze;words()});$('pauseKid').disabled=!busy
 $('ride').hidden=world!==3;button('ride',ride?tr('Outside','外部'):tr('Ride view','乘车视角'),()=>{ride=!ride;fit()})
 button('again',tr('↻ Retry','↻ 重试'),()=>{progress=0;phase='ready';freeze=false;words()})
 button('explain',tr('See inside','拆开看'),()=>leave((newer?+a[12]:[4,6,9][world])*10))
 button('practice',tr('∞ Practice','∞ 练习'),()=>practice(world));button('story', '📖 '+tr('Story','故事')+' '+s.books.length+'/13',story)
 button('classic',tr('10 workshops','10 个工坊'),()=>leave())
 $('kidback').textContent=tr('★ Play','★ 乐园')
}
function pairPart(i){let p=puzzles[world-3];return tr(p[i],p[i+3])}
function begin(n){spin=tilt=0;focusCam=false;world=n;mode=s.mode;stageNo=s.stages[n];phase='ready';choice=-1;broken=(goal()+1+(id()%4))%5;pick=mode===1?goal():mode===2?broken:(goal()+2)%5;progress=0;clock=0;ride=freeze=false;parts=3;s.lastWorld=n;save();toys();words();fit()}
const stories=[["Two scooters", "两辆滑板车", "Mia and Jo roll their wheels once. Mia goes farther without slipping. What could explain it?", "小美和小乔的轮子各滚一圈，都没有打滑。小美走得更远，为什么？", "A larger wheel", "车轮更大", "A louder bell", "车铃更响", "A heavier bag", "书包更重", "A wheel unwraps one circumference per turn. Trace a jar lid and a coin on paper. Which has the longer edge?", "车轮每转一圈走一个周长。在纸上描出瓶盖和硬币，谁的边更长？"], ["A sleepy toy", "玩具不跳了", "A circular cam spins, but the rabbit stays still. Where might the axle be?", "圆形凸轮在转，小兔却不动。转轴可能在哪里？", "At the exact centre", "正好在圆心", "Near the edge", "接近边缘", "Behind the rabbit’s ear", "兔耳后面", "A centred disc keeps its top at the same height. Draw a dot off centre on a paper circle. Watch the dot as you turn it.", "转轴在圆心时，圆盘顶端高度不变。在纸圆上画一个偏心点，转一转看它怎么动。"], ["The heavy basket", "沉重的篮子", "Use a light moving pulley instead of lifting directly. What do you trade for less effort?", "用轻巧的动滑轮提升篮子，省力的代价是什么？", "Pull more rope", "拉更长的绳子", "Lose half the cargo", "丢掉一半货物", "Make the load weightless", "让重物失去重量", "Two strands share the weight, so both must shorten as the basket rises. Draw the two changing lengths.", "两段绳子分担重量，篮子上升时两段都变短。画出变化前后的绳长。"], ["The silent coaster", "安静的过山车", "A cart rolls down from rest without a motor. Where is it fastest on a smooth track with no losses?", "小车从静止滑下，无马达且忽略损耗。哪里最快？", "At the lowest point", "最低点", "At the highest point", "最高点", "Everywhere equally", "到处一样快", "As height falls, gravitational energy becomes motion. Our ride is a guided animation. Sketch a second hill the cart could reach without a motor.", "高度降低，重力势能转成动能。游戏是引导动画。画一画不用马达能到达的第二座坡。"], ["Dino footprints", "恐龙脚印", "Rex makes just as many steps but each step is longer. What happens on a straight path?", "小恐龙步数相同，每一步更长，沿直线会怎样？", "It goes farther", "走得更远", "It must turn around", "必须转弯", "It travels less", "走得更近", "Distance is step length times steps for equal steps in a straight line. Compare three tiny steps with three big ones.", "直线等步长时，距离等于步长乘步数。走三小步和三大步比较。"], ["The muddy road", "泥泞的路", "A tyre spins in mud and the car barely moves. Why does counting turns fail?", "轮胎在泥里空转，车几乎不动。为什么用圈数算不准？", "The tyre slips", "轮胎打滑", "The tyre gets square", "轮胎变方", "The clock stops", "时钟停了", "Rolling distance per turn assumes grip. Try sliding a toy wheel across a table without rotating it. Can distance change with zero turns?", "每圈行驶距离的计算假设轮胎不打滑。用手固定玩具轮子平移，零圈也能移动吗？"], ["Airport puzzle", "机场谜题", "Why do many aeroplanes tuck the landing wheels away after takeoff?", "许多飞机为什么在起飞后收起机轮？", "To reduce air resistance", "减少空气阻力", "To make the plane heavier", "让飞机更重", "To stop the wings moving", "让机翼停止运动", "Protruding parts can increase drag. Move a paper card slowly through air edge first and then broad side first. Which feels different?", "突出的部件会增加阻力。把小纸片侧着和正对气流挥动，感觉有什么不同？"], ["A mixed order", "混合订单", "Two scoops look equally big, but one weighs more. What might be different?", "两球冰淇淋一样大，一球却更重。可能是什么不同？", "Density", "密度", "The price label", "价格牌", "The bowl colour", "碗的颜色", "Equal volume does not guarantee equal mass. Our dispenser assumes 30 g each. Compare a sponge and a similar-sized wooden block.", "体积相同，质量可以不同。游戏假定每球30克。比较大小相近的海绵和木块。"], ["A longer train", "火车变长了", "The front reaches a tunnel exit. Why does the last carriage still need time to leave?", "车头刚出隧道，为什么车尾还要等一会儿？", "The train has length", "列车有长度", "The tunnel stretches", "隧道伸长", "The rear travels backward", "车尾在倒退", "At constant speed, the extra time equals train length divided by speed. Pull three joined blocks past a mark.", "匀速时，还需时间等于车长除以车速。把三块相连的积木拖过一条线试试。"], ["A tipping tower", "塔身倾斜", "A model crane holds a toy farther from its tower. What increases for the same weight?", "模型吊车把同一件玩具移到更远处。什么增大？", "Turning effect on the tower", "对塔身的转动作用", "Toy mass", "玩具质量", "Gravity on Earth", "地球重力加速度", "A longer horizontal arm makes a larger moment. Balance a pencil on a finger and shift it a little. What changes?", "水平力臂越长，力矩越大。用手指平衡铅笔，轻轻移动它会怎样？"], ["The crew list", "乘员名单", "A new cabin has three windows. Can we still multiply all cabins by two?", "新增舱段有三扇窗。还能把总舱数乘二吗？", "No, count different cabins separately", "不能，不同舱段分别计算", "Yes, always", "永远可以", "Only on the Moon", "只有在月球可以", "A model depends on its assumptions. Draw two cabins with two windows and one with three. Seven windows in all.", "模型取决于假设。画两个双窗舱和一个三窗舱，共七扇窗。"], ["The other side", "电梯另一边", "The cabin goes up, but a weight goes down. What is the weight for?", "轿厢向上，另一侧配重向下。配重有什么用？", "Balance part of the load", "平衡部分重量", "Add floors", "增加楼层", "Make gravity disappear", "让重力消失", "A counterweight reduces the imbalance the motor handles. Place a ribbon over a pencil and move its ends in opposite directions.", "配重减小马达需要克服的重量差。把丝带搭过铅笔，观察两头反向移动。"], ["The upright cabin", "座舱为什么不翻转", "How can a cabin stay upright while the big wheel rotates?", "摩天轮转动时，座舱如何保持直立？", "It can pivot relative to the rim", "它能相对轮缘转动", "It is glued rigidly to the rim", "它牢牢粘在轮缘上", "The wheel never turns", "大轮从来不转", "A freely hanging cabin tends to settle below its pivot. Our model holds it upright without swinging. Draw the cabin at the very top.", "自由悬挂的座舱倾向停在支点下方。游戏省略了摇摆。画出最高点的座舱。"]]
s.books??=[]
function story(){
 let a=stories[world],pos=(world*7+1)%3
 $('title').textContent='📖 '+pair(a,0)+' · '+s.books.length+'/13'
 $('list').innerHTML='<h2>'+pair(a,2)+'</h2><div id=answers>'+[0,1,2].map(i=>'<button style="width:100%;margin:5px 0">'+pair(a,4+2*((i-pos+3)%3))+'</button>').join('')+'</div><p id=why role=status></p><button id=more hidden></button>'
 Array.from($('answers').children).forEach((b,i)=>b.onclick=()=>{
 if(i!==pos){b.disabled=true;b.style.opacity=.5;$('why').textContent=tr('Try another explanation.','试试另一个解释。');return}
 if(!s.books.includes(world)){s.books.push(world);save()}
 Array.from($('answers').children).forEach(z=>z.disabled=true);b.style.background='#9cf3c9';$('why').textContent='★ '+pair(a,10);$('more').hidden=false
 button('more',tr('Next story →','下个故事 →'),()=>{let w=(world+1)%13;jump(5*w);story()});words()
 })
 $('dlg').showModal();$('dlg').scrollTop=0
}
s.drills??=0
let hard=false
function practice(n=world){
 let a=1+Math.floor(Math.random()*(hard?12:5)), b=2+Math.floor(Math.random()*(hard?15:4))
 let [q,h,y,u,rule]=[
 ['A wheel rolls '+a+' turns. Each turn covers '+b+' cm. How far?','车轮转'+a+'圈，每圈走'+b+'厘米。总距离？',a*b,'cm',a+' × '+b],
 ['A toy cam has '+a+' mm offset. What is its total lift?','玩具凸轮偏心距为'+a+'毫米。总升程是多少？',2*a,'mm',a+' × 2'],
 ['A moving pulley rises '+a*b+' cm. How much rope do you pull with two supporting strands?','动滑轮升高'+a*b+'厘米，两段绳子承重，需拉多长？',2*a*b,'cm',a*b+' × 2'],
 ['A hill has '+a+' equal layers of '+b+' m. How high?','坡道有'+a+'层，每层'+b+'米。坡高多少？',a*b,'m',a+' × '+b],
 ['Rex makes '+2*a+' steps per lap. How many in '+b+' laps?','小恐龙每圈走'+2*a+'步，走'+b+'圈共几步？',2*a*b,tr('steps','步'),2*a+' × '+b],
 ['A car rolls '+a*b+' m. Each turn covers '+b+' m. How many turns?','汽车行驶'+a*b+'米，每圈'+b+'米。车轮转几圈？',a,tr('turns','圈'),a*b+' ÷ '+b],
 ['Our model climbs '+b+' m each second for '+a+' seconds. How high above the start?','模型每秒上升'+b+'米，经过'+a+'秒上升几米？',a*b,'m',a+' × '+b],
 ['Each cone has '+a+' scoops. How many scoops for '+b+' cones?','每个甜筒有'+a+'球，做'+b+'个甜筒共需几球？',a*b,tr('scoops','球'),a+' × '+b],
 ['A train covers '+a*b+' m at '+b+' m/s. How long?','小火车以每秒'+b+'米行驶'+a*b+'米。需要多久？',a,'s',a*b+' ÷ '+b],
 ['A crane takes up '+2*a*b+' m of rope. Two strands support the load. How high does it rise?','吊车收绳'+2*a*b+'米。两段绳子支撑重物，上升多少米？',a*b,'m',2*a*b+' ÷ 2'],
 ['A spaceship has '+a+' cabins with '+b+' windows each and one cockpit window. How many windows?','飞船有'+a+'个舱，每舱'+b+'扇窗，驾驶室另有一扇。总共多少扇？',a*b+1,tr('windows','扇窗'),a+' × '+b+' + 1'],
 ['A lift rises from floor '+b+' to floor '+(b+a)+'. Each gap is 3 m. How far?','电梯从'+b+'楼到'+(b+a)+'楼，每层间隔3米。上升多少米？',3*a,'m','('+(b+a)+' − '+b+') × 3'],
 ['A wheel has six cabins with '+a+' seats each. How many seats?','摩天轮有六个座舱，每个'+a+'个座位。有几个座位？',6*a,tr('seats','座位'),'6 × '+a]
 ][n]
 let opts=[y,y+b,y+1,y>1?y-1:y+b+1];for(let j=3;j>0;j--){let i=Math.floor(Math.random()*(j+1));[opts[j],opts[i]]=[opts[i],opts[j]]}
 $('title').textContent='∞ '+tr('Practice','练习')+' · '+s.drills+' ★'
 $('list').innerHTML='<p>'+names[n][0]+' '+title(n)+'</p><button id=hard></button><h2>'+tr(q,h)+'</h2><div class=grid id=drills>'+opts.map(i=>'<button>'+i+' '+u+'</button>').join('')+'</div><p role=status id=math></p><button id=another hidden></button> <button id=repeat hidden></button>'
 button('hard',hard?tr('Challenge ⇄','挑战 ⇄'):tr('Easy ⇄','简单 ⇄'),()=>{hard=!hard;practice(n)})
 Array.from($('drills').children).forEach((el,j)=>el.onclick=()=>{
 if(opts[j]!==y){$('math').textContent=tr('Hint','提示')+' · '+rule+' = ?';el.disabled=true;el.style.opacity=.4;return}
 s.drills++;save();$('math').textContent='★ '+rule+' = '+y+' '+u;el.style.background='#78f1c0'
 Array.from($('drills').children).forEach(z=>z.disabled=true)
 $('another').hidden=$('repeat').hidden=false
 button('another',tr('Next world →','下个世界 →'),()=>practice((n+1)%13))
 button('repeat',tr('New numbers','换数字'),()=>practice(n))
 })
 $('dlg').showModal();$('dlg').scrollTop=0
}
function fit(){if(!kid)return;camera.rotation.set(0,0,0);let w=$('toy').clientWidth,h=$('toy').clientHeight,a=w/h,v=Math.max(world>=3?3.15:world===1?2.98:2.52,(world>=3?4.12:world===0?4.16:3.22)/a);Object.assign(camera,{left:-v*a,right:v*a,top:v,bottom:-v,zoom:1});camera.position.set(.72,2.2,14);camera.lookAt(0,world>=3?.26:world===1?.48:0,0);camera.updateProjectionMatrix();r.setSize(w,h)}
function enter(){adventure?.close();kid=true;document.body.classList.add('kids');g.visible=false;sandbox.visible=true;orbit.enabled=false;$('toy').prepend($('screen'));begin(s.lastWorld??4);window.scrollTo(0,0)}
function leave(n){kid=false;sandbox.visible=false;g.visible=true;orbit.enabled=true;document.body.classList.remove('kids');$('stage').prepend($('screen'));resize();home();if(n!=null)go(n);else render();window.scrollTo(0,0)}
let adaptive=0
function playframe(dt){
 if(document.hidden||$("dlg").open)return;if(freeze)dt=0
 if(!flat&&r.getPixelRatio()>1&&dt>.053&&++adaptive===28){r.setPixelRatio(1);fit()}
 clock+=dt;ambientTime+=dt
 if(phase==='run'){
 progress=Math.min(1,progress+dt/(world>=3?3.35:1.65))
 if(progress===1){phase=(mode===1?choice:pick)===goal()?'won':'miss';clock=0;if(phase==='won'){if(!s.stickers.includes(id()))s.stickers.push(id());if(!s.badges.includes(mission()))s.badges.push(mission());if(dayRun&&!s.daily.includes(mission()))s.daily.push(mission());save()}words()}
 }
 let f=(1-C(P*progress))/2;anim(world===1?f*.5:f)
 cameraPose(f);if(ride&&world===3&&viewpoint){camera.position.copy(viewpoint[0]);camera.lookAt(viewpoint[1]);camera.zoom=1.45;camera.updateProjectionMatrix()}
 friend.rotation.z=phase==='won'?.15*S(clock*9):0
 star.rotation.y=.4*S(clock*3)
 burst.forEach((m,j)=>{m.visible=phase==='won'&&clock<2.5;if(m.visible){let p=clock*.72,jj=j*2.4;m.position.set(3*S(jj)*p,4*p-4*p*p+1.5*C(jj)*p,1.5);m.rotation.z=jj+clock*6}})
 if(ride&&world===3&&viewpoint&&!flat){let pc=rideCamera;pc.aspect=$("toy").clientWidth/$("toy").clientHeight;pc.updateProjectionMatrix();pc.position.copy(viewpoint[0]);pc.lookAt(viewpoint[1]);r.render(scene,pc)}else r.render(scene,camera)
}
let lx=0,ly=0
$('screen').addEventListener('pointerdown',e=>{if(kid&&!ride){lx=e.clientX;ly=e.clientY;autoDrag=true;$('screen').setPointerCapture(e.pointerId)}})
$('screen').addEventListener('pointermove',e=>{if(autoDrag){spin+=(lx-e.clientX)*.01;tilt=Math.max(-.24,Math.min(1.02,tilt+(e.clientY-ly)*.008));lx=e.clientX;ly=e.clientY}})
$('screen').addEventListener('lostpointercapture',()=>autoDrag=false)
$('kidback').onclick=enter
function setLanguage(i){s.l=i;$('language').selectedIndex=i;save();if(adventure?.active){adventure.setLanguage();return}if(kid)words();else render();adventure?.tabs()}
$('language').onchange=e=>setLanguage(e.target.selectedIndex)
new ResizeObserver(fit).observe($('toy'))
let baseRatio=Math.min(devicePixelRatio,1.7)
const host={
 r,flat,save:s,env:scene.environment,store:save,exportSave,importSave,setLanguage,
 playWorld(w){enter();if(w!=null)begin(w);window.scrollTo(0,0)},
 openLabs(){leave()},
 takeRenderer(el){kid=false;orbit.enabled=false;sandbox.visible=false;g.visible=false;document.body.classList.remove('kids','film');film=false;el.prepend($('screen'));if(!flat){r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08}},
 restoreRenderer(){if(!flat){r.toneMapping=T.NoToneMapping;r.toneMappingExposure=1}},
 size(w,h){r.setSize(w,h)},
 render(sc,cam){r.render(sc,cam)},
 reduce(){if(baseRatio>1){baseRatio=1;r.setPixelRatio(1)}else if(r.shadowMap.enabled){r.shadowMap.enabled=false;sun.castShadow=false}},
 setQuality(low){if(flat)return;baseRatio=low?1:Math.min(devicePixelRatio,1.7);r.setPixelRatio(baseRatio);r.shadowMap.enabled=!low},
 // A still picture of one scene, used for the part pictures in the workshop tray.
 snapshot(sc,cam,px){const ratio=r.getPixelRatio(),old=r.getSize(new T.Vector2()),tone=r.toneMapping;r.setPixelRatio(1);r.setSize(px,px,false);r.toneMapping=T.ACESFilmicToneMapping;r.setClearColor(0x000000,0);r.clear();r.render(sc,cam);const url=r.domElement.toDataURL();r.toneMapping=tone;r.setPixelRatio(ratio);r.setSize(old.x,old.y,false);return url}
}
adventure=startAdventure(host)
if(!location.search.includes('lab')){
 enter()
 if(adventure.adv.quality==='low')host.setQuality(true)
 if(location.search.includes('play'))adventure.tabs();else{adventure.open('map');if(!adventure.adv.welcomed)adventure.welcome()}
}else sandbox.visible=false
function album(){
 $('title').textContent=tr('My animal stickers','我的动物贴纸')+' · '+s.stickers.length+'/65'
 $('list').innerHTML='<p>'+tr('Win a mission to reveal a friend. Tap any space to play that mission.','完成一关，认识一位新朋友。点格子可以玩对应关卡。')+'</p><div id="album">'+friends.map((a,i)=>'<button aria-label="'+tr('Mission ','任务 ')+(i+1)+'"><span>'+(s.stickers.includes(i)?a:'?')+'</span><small>'+(i+1)+'</small></button>').join('')+'</div>'
 Array.from($('album').children).forEach((b,i)=>b.onclick=()=>{$('dlg').close();jump(i)})
 $('dlg').showModal()
}
