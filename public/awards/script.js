/* The booking service's public address. The page's <meta name="api-base"> holds it for a hosted site; otherwise it is /api here. */
const API=(()=>{const v=document.querySelector('meta[name="api-base"]')?.content||"";return (v&&!v.startsWith("%")?v:"/api").replace(/\/+$/,"");})();
const EVENT_START = new Date("2027-03-06T18:00:00+05:30");

const $=id=>document.getElementById(id);

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.18,rootMargin:"0px 0px -40px 0px"});
document.querySelectorAll(".rv").forEach(el=>io.observe(el));

/* nav + mobile CTA */
const nav=$("nav"),mcta=$("mcta"),applyEl=$("apply");
let lastY=Math.max(0,scrollY);
function onScroll(){
  const y=Math.max(0,scrollY),d=y-lastY;
  nav.classList.toggle("clear",y<40);
  if(y<40||d<0){nav.classList.remove("hide");lastY=y;}
  else if(y>80&&d>4){nav.classList.add("hide");lastY=y;}
  else if(y<=80)lastY=y;
  const r=applyEl.getBoundingClientRect();
  mcta.classList.toggle("show",y>innerHeight*.7&&r.top>innerHeight*.6);
}
addEventListener("scroll",onScroll,{passive:true});onScroll();

/* countdown */
function tick(){let d=Math.max(0,EVENT_START-new Date());const D=Math.floor(d/864e5);d-=D*864e5;const H=Math.floor(d/36e5);d-=H*36e5;const M=Math.floor(d/6e4);d-=M*6e4;const S=Math.floor(d/1e3);
  $("cdD").textContent=D;$("cdH").textContent=String(H).padStart(2,"0");$("cdM").textContent=String(M).padStart(2,"0");$("cdS").textContent=String(S).padStart(2,"0");}
tick();setInterval(tick,1000);

/* form */
const card=$("formcard"),seg=$("seg"),form=$("form");
function setMode(m){const nom=m==="nom";seg.classList.toggle("nom",nom);card.classList.toggle("isnom",nom);
  seg.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.mode===m));
  $("entryType").value=nom?"Nomination":"Self nomination";}
seg.addEventListener("click",e=>{const b=e.target.closest("button");if(b)setMode(b.dataset.mode);});
document.querySelectorAll("a[data-mode]").forEach(a=>a.addEventListener("click",()=>setMode(a.dataset.mode)));

/* a category picture leads to the form with that category already chosen */
document.querySelectorAll("a[data-cat]").forEach(a=>a.addEventListener("click",()=>{const s=$("f-category");s.value=a.dataset.cat;mark("category","");}));

/* categories horizontal rail: arrows, progress bar and mouse drag */
(function(){
  const rail=$("catRail"),prev=$("catPrev"),next=$("catNext"),prog=$("catProg");
  if(!rail)return;
  function update(){
    const max=Math.max(0,rail.scrollWidth-rail.clientWidth);
    prev.disabled=rail.scrollLeft<6;
    next.disabled=rail.scrollLeft>max-6;
    const ratio=max>0?rail.clientWidth/rail.scrollWidth:1;
    const pct=Math.max(14,ratio*100);
    const pos=max>0?(rail.scrollLeft/max)*(100-pct):0;
    prog.style.width=pct.toFixed(1)+"%";
    prog.style.marginLeft=pos.toFixed(1)+"%";
  }
  function step(dir){
    const card=rail.querySelector(".cat");
    const gap=parseFloat(getComputedStyle(rail).gap)||22;
    const dist=(card?card.offsetWidth+gap:300)*Math.max(1,Math.floor(rail.clientWidth/((card?card.offsetWidth:300)+gap))-1||1);
    rail.scrollBy({left:dir*dist,behavior:"smooth"});
  }
  prev.addEventListener("click",()=>step(-1));
  next.addEventListener("click",()=>step(1));
  rail.addEventListener("scroll",update,{passive:true});
  addEventListener("resize",update);
  let down=false,sx=0,sl=0,moved=false;
  rail.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse"||e.button!==0)return;
    down=true;moved=false;sx=e.clientX;sl=rail.scrollLeft;rail.classList.add("drag");
  });
  addEventListener("pointermove",e=>{
    if(!down)return;
    const dx=e.clientX-sx;
    if(Math.abs(dx)>6)moved=true;
    if(moved)rail.scrollLeft=sl-dx;
  });
  addEventListener("pointerup",()=>{if(!down)return;down=false;rail.classList.remove("drag");});
  rail.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
  update();
})();

/* the same rules as the service: a 10-digit Indian mobile, with or without +91 or a leading 0 */
function mobile(v){if(!/^\+?[\d\s()-]+$/.test(v))return null;let d=v.replace(/\D/g,"");
  if(d.length===12&&d.startsWith("91"))d=d.slice(2);else if(d.length===11&&d[0]==="0")d=d.slice(1);
  return /^[6-9]\d{9}$/.test(d)?d:null;}
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const withScheme=v=>!v||/^https?:\/\//i.test(v)?v:"https://"+v;
function isLink(v){try{const u=new URL(withScheme(v));return /^https?:$/.test(u.protocol)&&/\.[a-z]{2,}$/i.test(u.hostname);}catch{return false;}}
const field=n=>form.elements[n],val=n=>field(n).value.trim();
function mark(n,text){const i=field(n);i.closest(".field").classList.toggle("err",!!text);$("e-"+n).textContent=text||"";if(text)i.setAttribute("aria-invalid","true");else i.removeAttribute("aria-invalid");}
/* what is wrong with each field, in the order they appear; nothing means it can be sent */
function problems(nom){
  const need=(n,t)=>val(n)?"":t,phone=n=>mobile(val(n))?"":"Enter a 10-digit WhatsApp number.";
  return [
    ["nominator_name",nom?need("nominator_name","Enter your name."):""],
    ["nominator_phone",nom?phone("nominator_phone"):""],
    ["name",need("name",nom?"Enter the creator's name.":"Enter your name.")],
    ["handle",need("handle","Enter an Instagram or Facebook handle.")],
    ["category",need("category","Choose a category.")],
    ["city",need("city","Enter the city.")],
    ["phone",nom?"":phone("phone")],
    ["email",!nom&&val("email")&&!isEmail(val("email"))?"Enter an email address, like name@site.com.":""],
    ["best_reel",val("best_reel")&&!isLink(val("best_reel"))?"Enter a full link, like https://instagram.com/reel/...":""],
  ];
}
form.addEventListener("input",e=>{if(e.target.name&&$("e-"+e.target.name))mark(e.target.name,"");});

form.addEventListener("submit",async e=>{
  e.preventDefault();const btn=$("submitBtn"),errBox=$("formErr"),nom=card.classList.contains("isnom");
  if(btn.disabled)return;
  errBox.hidden=true;
  const found=problems(nom);found.forEach(([n,t])=>mark(n,t));
  const bad=found.find(([,t])=>t);if(bad){field(bad[0]).focus();return;}
  btn.disabled=true;btn.querySelector("span").textContent="Sending…";
  const entry={entryType:nom?"other":"self",name:val("name"),handle:val("handle"),category:val("category"),followers:val("followers"),city:val("city"),
    phone:mobile(val(nom?"nominator_phone":"phone")),email:nom?"":val("email"),link:withScheme(val("best_reel")),nominatorName:nom?val("nominator_name"):""};
  let problem="";
  try{
    const r=await fetch(API+"/nominations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(entry),signal:AbortSignal.timeout(20000)});
    const answer=await r.json();
    if(!r.ok)problem=r.status===429&&answer.message||(r.status===400?"Something in the form is not right. Check it and try again.":"We couldn't save your entry. Please try again in a moment.");
    else if(answer.received!==true)throw new Error("unexpected answer");
  }catch(err){console.error("Nomination not sent:",err);problem="We couldn't send your entry. Please check your connection and try again.";}
  btn.disabled=false;btn.querySelector("span").textContent="Submit";
  if(problem){errBox.textContent=problem;errBox.hidden=false;return;}
  $("successMsg").textContent=nom?"Thank you for the nomination. If they're shortlisted, the OMG team will reach out to them."
    :"Your nomination is in. If you're shortlisted, the OMG team will reach out on WhatsApp.";
  card.classList.add("done");
  card.scrollIntoView({behavior:"smooth",block:"center"});
});
$("again").addEventListener("click",()=>{form.reset();problems(true).forEach(([n])=>mark(n,""));card.classList.remove("done");setMode("self");});

/* chief guests: like the opening screen, a soft light follows the cursor, the stage lights and cards shift with it, gold sparks trail behind */
(function(){
  const sec=$("guests"),cv=$("gdust"),x=cv.getContext("2d"),cards=[...sec.querySelectorAll(".face")];
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,m={x:0,y:0,on:false},s={x:0,y:0};
  let W=1,H=1,dpr=1,run=false,first=true,last=0,dust=[],sparks=[];
  function size(){W=sec.clientWidth;H=sec.clientHeight;dpr=Math.min(devicePixelRatio||1,1.5);cv.width=W*dpr;cv.height=H*dpr;
    dust=Array.from({length:Math.min(46,W/26|0)},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.5,v:5+Math.random()*13,p:Math.random()*6.3}));}
  addEventListener("pointermove",e=>{if(!run)return;const r=sec.getBoundingClientRect(),y=e.clientY-r.top;
    if(y<0||y>H){m.on=false;return;}
    const nx=e.clientX-r.left,d=Math.hypot(nx-m.x,y-m.y);
    if(m.on&&d>3&&!calm&&sparks.length<140)for(let i=Math.min(4,1+d/16|0);i--;){const k=Math.random();sparks.push({x:m.x+(nx-m.x)*k,y:m.y+(y-m.y)*k,a:(Math.random()-.5)*44,b:-12-Math.random()*34,r:.8+Math.random()*1.7,t:1});}
    m.x=nx;m.y=y;m.on=true;},{passive:true});
  document.documentElement.addEventListener("pointerleave",()=>{m.on=false;});
  addEventListener("pointerup",e=>{if(e.pointerType!=="mouse")m.on=false;});
  function dot(p,a){x.globalAlpha=a;x.beginPath();x.arc(p.x,p.y,p.r,0,6.3);x.fill();}
  function frame(t){if(!run)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    const sway=calm||m.on?0:Math.sin(t/2600),tx=m.on?m.x:W/2+sway*W*.12,ty=m.on?m.y:H*.42,k=first?1:1-Math.exp(-dt*7);first=false;   // at rest the light drifts around the middle
    s.x+=(tx-s.x)*k;s.y+=(ty-s.y)*k;
    const gx=m.on?(s.x/W-.5)*2:sway*.25,gy=m.on?(s.y/H-.5)*2:0;s.gx=(s.gx||0)+(gx-(s.gx||0))*k;s.gy=(s.gy||0)+(gy-(s.gy||0))*k;
    const st=sec.style;st.setProperty("--gx",s.gx.toFixed(3));st.setProperty("--gy",s.gy.toFixed(3));
    st.setProperty("--lx",s.x.toFixed(1)+"px");st.setProperty("--ly",s.y.toFixed(1)+"px");
    const o=sec.getBoundingClientRect(),rs=cards.map(c=>c.getBoundingClientRect());
    cards.forEach((c,i)=>{c.style.setProperty("--cx",(s.x+o.left-rs[i].left).toFixed(1)+"px");c.style.setProperty("--cy",(s.y+o.top-rs[i].top).toFixed(1)+"px");});
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.fillStyle="#ffd98a";
    for(const p of dust){if(!calm){p.y-=p.v*dt;if(p.y<-4){p.y=H+4;p.x=Math.random()*W;}}const near=Math.max(0,1-Math.hypot(p.x-s.x,p.y-s.y)/260);dot(p,.16+.1*Math.sin(t/900+p.p)+near*.6);}
    sparks=sparks.filter(p=>(p.t-=dt*.9)>0);for(const p of sparks){p.x+=p.a*dt;p.y+=p.b*dt;dot(p,p.t);}
    requestAnimationFrame(frame);}
  size();new ResizeObserver(size).observe(sec);
  new IntersectionObserver(es=>{const on=es[es.length-1].isIntersecting;if(on&&!run){run=true;last=performance.now();requestAnimationFrame(frame);}else if(!on)run=m.on=false;}).observe(sec);
  /* Microsoft Store–style floating hover/tap card for chief guests */
  const pop=$("guestPop"),back=$("guestPopBack"),pImg=$("gpopImg"),pRole=$("gpopRole"),pName=$("gpopName"),pBio=$("gpopBio"),pX=$("gpopX");
  const isTouch=()=>matchMedia("(hover:none),(max-width:1100px)").matches;
  let cur=null,hideT=0;
  function place(c){
    if(isTouch())return;
    const r=c.getBoundingClientRect(),pw=pop.offsetWidth||262,ph=pop.offsetHeight||340,pad=16;
    let left=r.left+r.width/2-pw/2;
    left=Math.max(pad,Math.min(innerWidth-pw-pad,left));
    let top=r.top+r.height/2-ph/2;
    top=Math.max(pad,Math.min(innerHeight-ph-pad,top));
    pop.style.left=left.toFixed(1)+"px";
    pop.style.top=top.toFixed(1)+"px";
    const ox=((r.left+r.width/2-left)/pw*100).toFixed(1);
    pop.style.transformOrigin=ox+"% 50%";
  }
  function openPop(c){
    clearTimeout(hideT);
    const wasOpen=pop.classList.contains("show");
    if(cur&&cur!==c)cur.classList.remove("active");
    cur=c;c.classList.add("active");
    const im=c.querySelector("img");
    pImg.src=im.currentSrc||im.src;pImg.alt=im.alt;
    pRole.textContent=c.dataset.role||"Guest";
    pName.textContent=c.querySelector("h3").textContent;
    pBio.textContent=c.querySelector(".bio").textContent;
    pop.setAttribute("aria-hidden","false");
    if(isTouch()){back.classList.add("show");back.setAttribute("aria-hidden","false");pop.classList.add("show");}
    else{
      if(!wasOpen){pop.classList.add("snap");place(c);void pop.offsetWidth;pop.classList.remove("snap");}
      else place(c);
      pop.classList.add("show");
      requestAnimationFrame(()=>place(c));
    }
  }
  function closePop(now){
    clearTimeout(hideT);
    const go=()=>{pop.classList.remove("show");pop.setAttribute("aria-hidden","true");back.classList.remove("show");back.setAttribute("aria-hidden","true");if(cur){cur.classList.remove("active");cur=null;}};
    if(now)go();else hideT=setTimeout(go,120);
  }
  cards.forEach(c=>{
    c.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!isTouch())openPop(c);});
    c.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!isTouch())closePop(false);});
    c.addEventListener("focus",()=>{if(!isTouch())openPop(c);});
    c.addEventListener("blur",()=>{if(!isTouch())closePop(false);});
    c.addEventListener("click",()=>{if(isTouch())openPop(c);});
  });
  pop.addEventListener("pointerenter",()=>clearTimeout(hideT));
  pop.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!isTouch())closePop(false);});
  back.addEventListener("click",()=>closePop(true));
  pX.addEventListener("click",()=>closePop(true));
  addEventListener("scroll",()=>{if(cur&&!isTouch())closePop(true);},{passive:true});
  addEventListener("resize",()=>{if(cur&&!isTouch())place(cur);});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&cur)closePop(true);});
})();
