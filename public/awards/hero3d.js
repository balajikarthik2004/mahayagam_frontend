/* 3D stage hero. The award is real geometry (three.js, lib/three.min.js); 1 world unit = 1 CSS pixel.
   Everything that answers the cursor is driven from frame() below. */
(function(){
const hero=document.getElementById("top"),spot=document.getElementById("spot"),canvas=document.getElementById("gl"),shiva=hero.querySelector(".shiva");
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;   // "animations off" in the system: no self-running motion, the cursor still works
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),css=(k,v)=>hero.style.setProperty(k,v);

/* ---------- cursor ---------- */
let W=1,H=1,box={x:0,y:0,w:1,h:1},shBox={x:0,y:0,w:1,h:1};
const m={x:0,y:0,on:false},s={x:0,y:0,on:0};      // m = real cursor, s = smoothed
let started=false,sharp=1,slow=0;
function home(){m.x=box.x+box.w*.5-W*.035;m.y=box.y+box.h*.45;m.on=false;}   // at rest the light stays on the award
addEventListener("pointermove",e=>{
  const r=hero.getBoundingClientRect(),y=e.clientY-r.top;
  if(y>H){home();return;}
  const nx=e.clientX-r.left,d=Math.hypot(nx-m.x,y-m.y);
  if(m.on&&d>3)spark(m.x,m.y,nx,y,Math.min(5,1+d/14|0));
  m.x=nx;m.y=y;m.on=true;
},{passive:true});
document.documentElement.addEventListener("pointerleave",home);
addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")home();});

/* ---------- 3D ---------- */
let R=null,scene,cam,rig,award,base,mirror,lamp,dust,sparks,spark=()=>{};
const FOV=26,Z=()=>H/2/Math.tan(FOV*Math.PI/360);
const flat=on=>{spot.classList.toggle("flat",on);canvas.style.visibility=on?"hidden":"";};   // picture of the award when 3D is unavailable
try{build();}catch(err){R=null;flat(true);}

function shape(d,holes){           // small reader for absolute M H V C Z paths; y is flipped
  const read=(P,d)=>{let x=0,y=0;for(const [,c,a] of d.matchAll(/([MHVCLZ])([^MHVCLZ]*)/g)){const n=(a.match(/-?[\d.]+/g)||[]).map(Number);
    if(c==="M"){[x,y]=n;P.moveTo(x,-y);}else if(c==="H"){x=n[0];P.lineTo(x,-y);}else if(c==="V"){y=n[0];P.lineTo(x,-y);}else if(c==="L"){[x,y]=n;P.lineTo(x,-y);}
    else if(c==="C")for(let i=0;i<n.length;i+=6){P.bezierCurveTo(n[i],-n[i+1],n[i+2],-n[i+3],n[i+4],-n[i+5]);x=n[i+4];y=n[i+5];}}return P;};
  const S=read(new THREE.Shape(),d);S.holes=(holes||[]).map(h=>read(new THREE.Path(),h));return S;
}
function build(){
  const T=THREE;
  R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  R.setClearColor(0,0);
  scene=new T.Scene();cam=new T.PerspectiveCamera(FOV,1,50,9000);

  /* what the metal reflects: a dark room with soft light panels */
  const room=new T.Scene();room.background=new T.Color(0x141a26);
  [[0xffffff,5,[-7,3,3],[4,7]],[0xffffff,3.4,[1,8,4],[9,3]],[0xfff3e2,3.6,[7,1,2],[2.4,8]],[0x5f93ff,1.6,[4,2,-8],[10,6]],[0xffffff,1.5,[-1,2,9],[7,5]],[0xffc069,1.6,[0,-7,3],[9,2]]].forEach(([c,k,p,z])=>{
    const q=new T.Mesh(new T.PlaneGeometry(...z),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));q.position.set(...p);q.lookAt(0,0,0);room.add(q);});
  const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(room,.04).texture;

  scene.add(new T.AmbientLight(0xe9eeff,.8));
  const key=new T.DirectionalLight(0xffffff,1.05);key.position.set(-500,800,900);scene.add(key);
  const rim=new T.DirectionalLight(0xc4d6ff,.6);rim.position.set(700,300,-600);scene.add(rim);
  lamp=new T.PointLight(0xfff0dc,.55,0,0);scene.add(lamp);

  /* the award, drawn on a 400 x 1000 grid: a brushed silver body with enamel set into the front and back */
  const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.42,metalness:.05,envMapIntensity:.4},o));
  const silver=mat(0xd6d8dc,{metalness:.95,roughness:.34,envMapIntensity:.85}),face=mat(0xe4e6e9,{metalness:.3,roughness:.5,envMapIntensity:.55}),blue=mat(0x0a3fe6),red=mat(0xf62c0e);
  rig=new T.Group();scene.add(rig);award=new T.Group();rig.add(award);const body=new T.Group();body.position.set(-206,494,0);award.add(body);
  const solid=(sh,mt,depth,bevel,z)=>{const g=new T.ExtrudeGeometry(sh,{depth:depth-2*bevel,bevelEnabled:true,bevelSize:bevel*.6,bevelThickness:bevel,bevelSegments:4,curveSegments:40});
    g.translate(0,0,-(depth-2*bevel)/2+(z||0));body.add(new T.Mesh(g,mt));};
  const inlay=(sh,mt)=>{solid(sh,mt,8,2,HALF);solid(sh,mt,8,2,-HALF);},HALF=62;
  solid(shape("M200 -14C331 -14 418 76 418 190C418 304 331 394 200 394C69 394 -18 304 -18 190C-18 76 69 -14 200 -14Z",["M200 91C155 91 118 136 118 192C118 248 155 293 200 293C245 293 282 248 282 192C282 136 245 91 200 91Z"]),[face,silver],HALF*2+1,6);
  solid(shape("M-18 850V520C-18 420 52 353 150 353H250C348 353 418 420 418 520V745C418 800 382 850 325 850Z",
    ["M142 441C100 448 73 478 73 520V566C117 557 143 520 142 441Z","M258 441C300 448 322 478 322 520V568C283 557 258 520 258 441Z","M200 574C224 620 276 643 322 643V747H188L138 745V672C166 655 188 624 200 574Z"]),[face,silver],HALF*2,6);
  inlay(shape("M200 5C318 5 400 88 400 190C400 292 318 372 200 372C82 372 0 292 0 190C0 88 82 5 200 5Z",["M200 74C143 74 100 126 100 192C100 258 143 310 200 310C257 310 300 258 300 192C300 126 257 74 200 74Z"]),blue);
  inlay(shape("M0 625V520C0 430 62 372 150 372H250C338 372 400 430 400 520V745C400 790 370 820 325 820H188V765H322C334 765 340 759 340 747V625C270 625 215 590 200 535C185 590 140 625 80 625Z",
    ["M160 420C95 425 55 465 55 520V587C125 583 163 535 160 420Z","M240 420C237 520 275 575 340 588V520C340 465 305 425 240 420Z"]),red);
  solid(shape("M-12 840H412L452 1002H-52Z"),[face,silver],216,9);

  /* the podium: a dark drum on a wider disc with a ring of warm light. Its top is y = 0. */
  base=new T.Group();rig.add(base);
  const dark=mat(0x070d1c,{metalness:.7,roughness:.34,envMapIntensity:.45}),edge=mat(0x9db4dd,{metalness:.9,roughness:.25,envMapIntensity:1.1});
  const lathe=(p,mt)=>{const o=new T.Mesh(new T.LatheGeometry(p.reverse().map(q=>new T.Vector2(q[0],q[1])),128),mt);base.add(o);return o;};
  lathe([[0,0],[466,0]],dark);lathe([[466,0],[471,-1.500],[474,-6]],edge);lathe([[474,-6],[474,-92]],dark);
  lathe([[474,-92],[566,-92]],dark);lathe([[578,-104],[572,-130],[540,-132]],dark);
  const ring=new T.Mesh(new T.TorusGeometry(572,6.500,12,160),new T.MeshBasicMaterial({color:new T.Color(1,.88,.6)}));ring.rotation.x=Math.PI/2;ring.position.y=-98;base.add(ring);
  /* soft glow around the ring: brightest where the tube faces the viewer, nothing at its rim */
  [[20,.8,2],[80,.42,3.2]].forEach(([r,a,p])=>{const o=new T.Mesh(new T.TorusGeometry(572,r,20,128),new T.ShaderMaterial({uniforms:{a:{value:a},p:{value:p}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:"varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}",
      fragmentShader:"varying vec3 n,e;uniform float a,p;void main(){gl_FragColor=vec4(1.,.62,.2,a*pow(abs(dot(normalize(n),normalize(e))),p));}"}));
    o.rotation.x=Math.PI/2;o.position.y=-98;base.add(o);});

  /* the polished floor: the podium and award are drawn once more upside down, then blurred and faded */
  mirror={rt:new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),scene:new T.Scene()};
  mirror.mat=new T.ShaderMaterial({uniforms:{t:{value:mirror.rt.texture},uE:{value:new T.Vector4(.5,.1,.2,.02)}},transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,
    vertexShader:"varying vec2 v;uniform vec4 uE;void main(){v=vec2(uv.x,uv.y*uE.y);gl_Position=vec4(v*2.-1.,0.,1.);}",
    fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec4 uE;
      void main(){float q=(v.x-uE.x)/uE.z,foot=uE.y-uE.w*sqrt(max(0.,1.-q*q)),d=(foot-v.y)/(uE.y-uE.w);if(d<0.||abs(q)>1.25)discard;float k=min(d,1.);vec3 c=vec3(0.);float s=0.;
        for(int i=-6;i<=6;i++){float f=float(i)/6.,w=exp(-2.2*f*f);vec2 o=vec2(f*(.0012+.004*k)*(mod(float(i),2.)*2.-1.),f*(.012+.075*k));c+=min(texture2D(t,v+o).rgb,vec3(1.1))*w;s+=w;}
        c/=s;float a=.6*exp(-1.8*k)*smoothstep(1.,.5,k)*smoothstep(0.,.05,d)*smoothstep(1.25,.9,abs(q));gl_FragColor=vec4(c*vec3(1.05,.74,.44)*a,0.);
        #include <colorspace_fragment>
      }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),mirror.mat);quad.frustumCulled=false;quad.renderOrder=-10;scene.add(quad);mirror.quad=quad;

  /* lettering */
  const label=(w,h,draw,x,y,z)=>{const c=document.createElement("canvas"),k=3;c.width=w*k;c.height=h*k;const g=c.getContext("2d"),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.45,envMapIntensity:.4,depthWrite:false}));o.position.set(x+w/2,-(y+h/2),z);body.add(o);
    return()=>{g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);draw(g,w,h);t.needsUpdate=true;};};
  const fit=(g,t,x,y,w)=>{g.save();g.translate(x,y);g.scale(w/g.measureText(t).width,1);g.fillText(t,0,0);g.restore();};
  const inks=[
    label(190,200,g=>{g.fillStyle="#1546cf";g.font='800 74px "Montserrat",Arial,sans-serif';fit(g,"OH",2,58,120);fit(g,"MY",2,120,112);fit(g,"GOD",0,183,172);},0,633,HALF+1.5),
    label(400,50,g=>{g.fillStyle="#5d6b72";g.font='500 34px "Montserrat",Arial,sans-serif';fit(g,"Yours Spiritually",14,38,372);},0,848,109.5),
    label(400,90,g=>{g.fillStyle="#e2200c";g.font='800 84px "Fira Sans Condensed","Arial Narrow",sans-serif';fit(g,"OMG STAR",62,70,276);},0,892,109.5)];
  const paint=()=>inks.forEach(f=>f());paint();
  if(document.fonts)Promise.all(['800 74px "Montserrat"','500 34px "Montserrat"','800 84px "Fira Sans Condensed"'].map(f=>document.fonts.load(f,"OMG"))).then(paint,()=>{});

  /* contact shadow on the podium top */
  {const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,"rgba(0,3,12,.9)");q.addColorStop(.55,"rgba(0,3,12,.6)");q.addColorStop(1,"rgba(0,3,12,0)");g.fillStyle=q;g.fillRect(0,0,128,128);
    const o=new T.Mesh(new T.PlaneGeometry(700,420),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=1;award.userData.shade=o;base.add(o);}

  /* gold dust: drifts by itself, parts around the cursor and lights up near it */
  const head="uniform float uT,uD,uZ;uniform vec3 uM;varying float vA;",round="varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.6)*vA;gl_FragColor=vec4(vec3(1.,.8,.45)*a,a);}";
  const pts=(attrs,vs)=>{const g=new T.BufferGeometry();for(const k in attrs)g.setAttribute(k,new T.BufferAttribute(attrs[k][0],attrs[k][1]));
    const o=new T.Points(g,new T.ShaderMaterial({uniforms:{uT:{value:0},uD:{value:1},uZ:{value:1},uM:{value:new T.Vector3()},uS:{value:new T.Vector2(1,1)}},vertexShader:head+vs,fragmentShader:round,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.frustumCulled=false;scene.add(o);return o;};
  const N=260,p=new Float32Array(N*3),q=new Float32Array(N);for(let i=0;i<N;i++){p[i*3]=Math.random();p[i*3+1]=Math.random();p[i*3+2]=Math.random();q[i]=Math.random();}
  dust=pts({position:[p,3],aR:[q,1]},`attribute float aR;uniform vec2 uS;void main(){
    vec3 w=vec3((position.x-.5)*uS.x*1.2+sin(uT*.25+aR*40.)*26.,(fract(position.y+uT*(.006+aR*.012))-.5)*uS.y*1.15,(position.z-.6)*uZ*.55);
    vec2 d=w.xy-uM.xy;float l=length(d)+.001,n=exp(-l*l/(2.*170.*170.))*uM.z;w.xy+=d/l*n*70.;w.z+=n*90.;
    vec4 e=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*e;vA=(.16+.34*aR)*(.65+.35*sin(uT*1.3+aR*60.))+n*.75;
    gl_PointSize=(3.+aR*5.+n*5.)*uD*uZ/-e.z;}`);

  /* sparks thrown off by a moving cursor */
  const M=160,sp=new Float32Array(M*3),sv=new Float32Array(M*3);sv.fill(-9);let k=0;
  sparks=pts({position:[sp,3],aV:[sv,3]},`attribute vec3 aV;void main(){float t=clamp((uT-aV.z)/1.1,0.,1.);vec3 w=position;w.xy+=aV.xy*t*(2.-t);w.y-=60.*t*t;
    vec4 e=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*e;vA=aV.z<0.?0.:(1.-t)*(1.-t);gl_PointSize=(4.+8.*(1.-t))*uD*uZ/-e.z;}`);
  spark=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++){const f=(i+1)/n,a=Math.random()*6.283,v=14+Math.random()*46;sp.set([x0+(x1-x0)*f-W/2,H/2-y0-(y1-y0)*f,30],k*3);sv.set([Math.cos(a)*v,Math.sin(a)*v,clock],k*3);k=(k+1)%M;}
    sparks.geometry.attributes.position.needsUpdate=sparks.geometry.attributes.aV.needsUpdate=true;};
}

/* ---------- layout ---------- */
function size(){
  W=hero.clientWidth;H=hero.clientHeight;
  const rel=el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight});
  box=rel(spot);shBox=rel(shiva);
  if(R){const d=Math.min(devicePixelRatio||1,2)*sharp;R.setPixelRatio(d);R.setSize(W,H,false);mirror.rt.setSize(Math.round(W/2),Math.round(H/2));cam.aspect=W/H;cam.updateProjectionMatrix();
    [dust,sparks].forEach(o=>{const u=o.material.uniforms;u.uD.value=d;u.uZ.value=Z();u.uS.value.set(W,H);});}
  if(!m.on)home();
  if(!started){s.x=m.x;s.y=m.y;started=true;}
}

/* ---------- every frame ---------- */
let clock=0,last=0,born=0,live=true,raf=0,ry=-.3;
const stage=hero.querySelector(".stage");
function frame(now){
  raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;clock+=dt;
  const e=1-Math.exp(-dt*7);s.x+=(m.x-s.x)*e;s.y+=(m.y-s.y)*e;s.on+=((m.on?1:0)-s.on)*e;
  const px=calm?0:(s.x/W*2-1)*s.on,py=calm?0:(s.y/H*2-1)*s.on;
  css("--px",px.toFixed(4));css("--py",py.toFixed(4));
  const lx=stage.offsetLeft+stage.offsetWidth*.492,ly=stage.offsetTop+stage.offsetHeight*.21;
  css("--beam",clamp(Math.atan2(lx-s.x,Math.max(60,s.y-ly))*57.3,-78,78).toFixed(2)+"deg");
  css("--sx",(s.x-shBox.x+px*W*.019).toFixed(1)+"px");css("--sy",(s.y-shBox.y).toFixed(1)+"px");css("--on",(s.on*.8).toFixed(3));
  if(R&&!R.getContext().isContextLost()){
    const z=Z(),cx=box.x+box.w/2-W/2,k=box.h/1020,wx=s.x-W/2,wy=H/2-s.y,top=H/2-box.y-box.h;   // top = height of the podium top
    cam.position.set(px*z*.05,-py*z*.03,z);cam.lookAt(0,0,0);
    ry+=((-.3+clamp((s.x-box.x-box.w/2)/(W*.5),-1,1)*.5)-ry)*e;      // rests turned a little to the left, like the artwork
    const intro=calm?0:Math.pow(1-(born?clamp((now-born)/1900,0,1):0),3),sway=calm?0:1;
    award.scale.setScalar(k);award.position.set(cx,top+k*508,0);
    award.rotation.y=ry-intro*6.2832+sway*Math.sin(clock*.7)*.07;award.userData.shade.rotation.z=award.rotation.y;
    base.scale.setScalar(k);base.position.set(cx,top,0);
    lamp.position.set(wx,wy,box.h*.9);
    [dust,sparks].forEach(o=>{const u=o.material.uniforms;u.uT.value=o===dust&&calm?7:clock;u.uM.value.set(wx,wy,s.on);});
    /* mirror pass */
    const floor=top-k*133,v=new THREE.Vector3(),at=(x,z)=>{v.set(cx+x,floor,z).project(cam);return[v.x/2+.5,v.y/2+.5];},show=on=>{mirror.quad.visible=dust.visible=sparks.visible=on;};
    show(false);rig.scale.y=-1;rig.position.y=2*floor;R.setRenderTarget(mirror.rt);R.render(scene,cam);R.setRenderTarget(null);
    rig.scale.y=1;rig.position.y=0;show(true);
    {const c=at(0,0),r=k*575;mirror.mat.uniforms.uE.value.set(c[0],c[1],at(r,0)[0]-c[0],c[1]-at(0,r)[1]);}
    R.render(scene,cam);
    if(!born){born=performance.now();flat(false);}      // first 3D picture is ready: swap it in and start the spin
  }
  if(born&&now-born>2500&&sharp>.6){slow=slow*.96+(dt>.024?1:0)*.04;if(slow>.6){sharp*=.8;slow=0;size();}}
  if(live)raf=requestAnimationFrame(frame);
}
const go=()=>{if(live&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}};
new ResizeObserver(()=>{size();go();}).observe(hero);
new IntersectionObserver(([x])=>{live=x.isIntersecting;go();}).observe(hero);   // sleeps when the hero is off screen
canvas.addEventListener("webglcontextlost",()=>flat(true));
canvas.addEventListener("webglcontextrestored",()=>flat(false));
size();go();
})();
