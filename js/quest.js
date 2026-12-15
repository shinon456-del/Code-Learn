(()=>{
const $=i=>document.getElementById(i),K="codelearn.tower2",W=window.TOWERS,WK=["html","css","js"];
let st={w:"",tw:{html:{cl:0,cur:1},css:{cl:0,cur:1},js:{cl:0,cur:1}},xp:0,streak:0,badges:[],mute:0},AC;
try{const o=JSON.parse(localStorage.getItem(K));if(o)Object.assign(st,o);else{const v=JSON.parse(localStorage.getItem("codelearn.tower"));if(v){st.tw.html={cl:Math.min(50,v.cl||0),cur:v.cur||1};st.xp=v.xp||0;st.streak=v.streak||0;st.badges=v.badges||[];st.mute=v.mute||0}}}catch(e){}
const tier=f=>f<=20?0:f<=40?1:2,TN=["Easy","Medium","Hard"],tot=()=>WK.reduce((n,k)=>n+st.tw[k].cl,0);
const TAUNT=["Your code is wrong!","Ha! Check your spelling!","You shall not pass!","Did you close it?","Bug detected, hero!"];
/* Pixel battle: Tiny RPG Soldier/Orc sprite sheets (assets/sprites). Every floor recolors a base sprite so no two monsters look the same. */
const SP={si:[6,100],sa:[6,100,1],sh:[4,100,1],sd:[4,100,1],sw:[8,100],oi:[6,100],oa:[6,100,1],oh:[4,100,1],od:[4,100,1],di:[6,100],da:[7,100,1],dh:[4,100,1],dd:[4,100,1],bi:[6,100],ba:[8,100,1],bh:[4,100,1],bd:[4,100,1],sb:[9,100,1]},BOX={s:[41,38,17,22],o:[44,41,22,16],d:[43,38,20,21],b:[42,42,20,16]},KEY={idle:"i",atk:"a",hurt:"h",death:"d",walk:"w",bow:"b"};
const sc=()=>{const r=document.getElementById("room");return r?Math.min(1.7,Math.max(1,r.clientHeight/270)):1};
function sprite(k,st,h,flip,filt){const b=BOX[k],s=Math.max(2,Math.round(h/b[3])),id=k+KEY[st],a=SP[id]||SP[k+"i"],n=a[0],fz=a[1],once=a[2];return `<div class="sx${flip?" flp":""}" style="width:${b[2]*s}px;height:${b[3]*s}px;${filt?"filter:"+filt:""}"><div class="fr" style="width:${fz}px;height:${fz}px;background-image:url(assets/sprites/${SP[id]?id:k+"i"}.png);transform:scale(${s}) translate(${-b[0]}px,${-b[1]}px);--w:${(n-1)*fz}px;animation:fr ${(n*(once?.07:id==="sw"?.075:.14)).toFixed(2)}s steps(${n},jump-none) ${once?"1 forwards":"infinite"}"></div></div>`}
["si","sa","sh","sd","sw","oi","oa","oh","od","di","da","dh","dd","bi","ba","bh","bd","imp","wh"].forEach(n=>{new Image().src="assets/sprites/"+n+".png"});
/* monster kinds: o=orc, s=soldier, d=Demon_A, b=Blood Monster_A. Bosses are always the demon or the blood monster. */
const MN={"goblin": {"w": 88, "h": 46, "n": {"i": 4, "a": 8, "h": 4, "d": 4}, "ih": 36, "x": 27, "y": 10, "iw": 33}, "skeleton": {"w": 98, "h": 59, "n": {"i": 4, "a": 8, "h": 4, "d": 4}, "ih": 51, "x": 10, "y": 6, "iw": 45}, "mushroom": {"w": 71, "h": 45, "n": {"i": 4, "a": 8, "h": 4, "d": 4}, "ih": 37, "x": 20, "y": 8, "iw": 23}, "eye": {"w": 56, "h": 41, "n": {"i": 8, "a": 8, "h": 4, "d": 4}, "ih": 33, "x": 6, "y": 0, "iw": 42}, "slime": {"w": 111, "h": 35, "n": {"i": 14, "a": 19, "h": 3, "d": 11}, "ih": 20, "x": 12, "y": 15, "iw": 44}, "mimic": {"w": 69, "h": 44, "n": {"i": 9, "a": 14, "h": 3, "d": 6}, "ih": 30, "x": 9, "y": 14, "iw": 43}, "rat": {"w": 46, "h": 22, "n": {"i": 10, "a": 12, "h": 3, "d": 6}, "ih": 20, "x": 0, "y": 2, "iw": 40}, "bat": {"w": 72, "h": 55, "n": {"i": 11, "a": 11, "h": 3, "d": 4}, "ih": 55, "x": 0, "y": 0, "iw": 67}, "hobgoblin": {"w": 16, "h": 16, "n": {"i": 8, "a": 16, "h": 2, "d": 12}, "ih": 16, "x": 0, "y": 0, "iw": 16}},NOFLIP={},KS=/slime|\bbat\b|\brat\b|mushroom|hobgoblin|goblin|skeleton|mimic|\beye\b|watcher/i,KM={slime:"slime",bat:"bat",rat:"rat",mushroom:"mushroom",hobgoblin:"hobgoblin",goblin:"goblin",skeleton:"skeleton",mimic:"mimic",eye:"eye",watcher:"eye"};
const POOL=[["rat","bat","slime","mushroom","goblin"],["skeleton","eye","hobgoblin","s","o"],["mimic","d","b","skeleton","eye"]],BOSS=["mimic","d","hobgoblin","b","eye"];
function msprite(k,s,h,flip,filt){const m=MN[k],n=m.n[s]||m.n.i,st=m.n[s]?s:"i",once=st!=="i",z=Math.min(h/m.ih,(k==="slime"||k==="rat"?160:125)*sc()/m.iw);return `<div class="sx${flip?" flp":""}" style="width:${m.iw*z}px;height:${m.ih*z}px;${filt?"filter:"+filt:""}"><div class="fr" style="width:${m.w}px;height:${m.h}px;background-image:url(assets/mon/${k}${st}.png);transform:scale(${z}) translate(${-m.x}px,${-m.y}px);--w:${(n-1)*m.w}px;animation:fr ${(n*(once?.07:.12)).toFixed(2)}s steps(${n},jump-none) ${once?"1 forwards":"infinite"}"></div></div>`}
const MON=["o","s","d","b"];
const DEMON=/\bimp\b|fiend|gremlin|ifrit|djinn|gargoyle|poltergeist|terror|nemesis|manticore|minotaur|impostor|banshee|stalker|harpy|vanguard|emperor/i,BLOOD=/slime|leech|kraken|hydra|octopus|ogre|troll|golem|wraith|revenant|specter|phantom|urchin|tarantula|scorpion|crab|ghost|treant|chimera|behemoth|leviathan|sovereign|sphinx|colossus|juggernaut/i;
const monKind=(g,boss,name)=>{name=name||"";const m=KS.exec(name);if(m)return KM[m[0].toLowerCase()];if(boss)return g%50===49?"d":BLOOD.test(name)?"b":DEMON.test(name)?"d":BOSS[Math.floor((g+1)/10)%5];const T=tier(f);if(T===2){if(DEMON.test(name))return "d";if(BLOOD.test(name))return "b"}const p=POOL[T];return p[g%p.length]};
const HERO={sword:{n:"Swordsman",d:"Charges in with a blade.",f:"",say:["My blade never misses!","Clean cut. Clean code!","Next floor, here I come!"]},
bow:{n:"Archer",d:"Shoots arrows from afar.",f:"hue-rotate(80deg)",say:["Bullseye!","Right on target, like your code!","One arrow was enough."]},
magic:{n:"Mage",d:"Casts a random spell each time.",f:"hue-rotate(210deg) saturate(1.4)",say:["Magic and logic win again!","That spell compiled perfectly!","Knowledge is my mana."]}};
const FD={g:0,b:0,k:"o",h:90,st:"idle"};let HD="idle",bgW="";
function foeSet(s,ms,g,b,nm){if(g!=null){FD.g=g;FD.b=b;FD.k=monKind(g,b,nm);FD.h=(b?({d:190,b:176}[FD.k]||210):110+tier(f)*20)*sc()}FD.st=s;$("mon").parentNode.classList.toggle("lng",s==="atk"&&!FD.run);const nk=FD.k==="d"||FD.k==="b",h=nk?(FD.b?0:[0,340,25,285,205,150][FD.g%6]):FD.g*47%360;const NW=MN[FD.k];$("mon").innerHTML=NW?msprite(FD.k,s,FD.h*(NW.big||1),!NOFLIP[FD.k],`hue-rotate(${FD.k==="skeleton"||FD.k==="mimic"||FD.k==="eye"?(FD.g*47%90):FD.g*47%360}deg)${FD.b?` drop-shadow(0 0 10px hsl(${FD.g*47%360} 90% 55%))`:""}`):sprite(FD.k,s,FD.h,1,`hue-rotate(${h}deg) saturate(${nk?"1.1":(1.2+FD.g%4*.3).toFixed(1)})${FD.b?` drop-shadow(0 0 10px hsl(${h} 90% 55%))`:""}`);if(ms)setTimeout(()=>{if(FD.st===s)foeSet("idle")},ms)}
function heroSet(s,ms,fl){HD=s;$("hsp").parentNode.classList.toggle("lng",s==="atk"&&(st.wp||"sword")!=="sword");$("hsp").innerHTML=sprite("s",s,140*sc(),fl?1:0,HERO[st.wp||"sword"].f);if(ms)setTimeout(()=>{if(HD===s)heroSet("idle")},ms)}
function bgInner(t){let s=7+t*3;const r=()=>(s=(s*9301+49297)%233280)/233280;
const P=[["#1c1428","#2b2040","#34274a","#6b4a2a","#ffb347","#3d3350"],["#0c1a2e","#15294a","#1d3760","#2a3f5a","#7fe0ff","#24456f"],["#220c10","#3a1519","#4a1c20","#5a2a1a","#ff6a2a","#55231f"]][t];
let o=`<rect width="96" height="33" fill="${P[0]}"/>`;
for(let y=0;y<27;y+=3)for(let x=-(y/3%2)*4;x<96;x+=8)o+=`<rect x="${x}" y="${y}" width="7" height="2" fill="${r()<.5?P[1]:P[2]}"/>`;
[20,48,76].forEach(x=>{o+=`<rect x="${x-3}" y="5" width="7" height="13" fill="#000a"/><rect x="${x-1}" y="3" width="3" height="2" fill="#000a"/><rect x="${x-2}" y="6" width="5" height="11" fill="${P[4]}" opacity=".2" class="bgw"/><rect x="${x-3}" y="18" width="7" height="1" fill="${P[5]}"/>`});
[8,88].forEach(x=>{o+=`<rect x="${x-7}" y="7" width="16" height="16" fill="${P[4]}" opacity=".09" class="bgw"/><rect x="${x}" y="16" width="2" height="7" fill="${P[3]}"/><rect x="${x-1}" y="15" width="4" height="1" fill="#000"/><g class="bfl"><rect x="${x-1}" y="11" width="4" height="4" fill="${P[4]}"/><rect x="${x}" y="9" width="2" height="3" fill="${P[4]}"/><rect x="${x}" y="12" width="2" height="2" fill="#fff3a0"/></g>`});
o+=`<rect y="27" width="96" height="6" fill="${P[0]}"/><rect y="27" width="96" height="1" fill="#000"/>`;
for(let y=28;y<33;y+=2)for(let x=-(y%4?3:0);x<96;x+=6)o+=`<rect x="${x}" y="${y}" width="5" height="1" fill="${(x+y)%12<6?P[1]:P[5]}"/>`;
if(t===1)for(let i=0;i<9;i++){const x=Math.floor(r()*92),h=3+Math.floor(r()*5),c=i%2?"#7fe0ff":"#e08aff";o+=`<rect x="${x}" y="${27-h}" width="2" height="${h}" fill="${c}"/><rect x="${x}" y="${27-h-1}" width="1" height="1" fill="#fff"/><rect x="${x+2}" y="${27-h+1}" width="1" height="${h-1}" fill="#0006"/>`}
if(t===2)o+=`<rect y="31" width="96" height="2" fill="#ff6a2a" class="bgw"/><rect y="30" width="96" height="1" fill="#ffb347" opacity=".5" class="bgw"/>`;
if(t===0)[14,70].forEach(x=>{o+=`<rect x="${x}" y="25" width="3" height="2" fill="#d8c8a0"/><rect x="${x+3}" y="26" width="2" height="1" fill="#d8c8a0"/>`});
for(let i=0;i<8;i++)o+=`<rect class="bem" x="${Math.floor(r()*94)}" y="${20+Math.floor(r()*7)}" width="1" height="1" fill="${P[4]}" style="animation-delay:-${(r()*3).toFixed(1)}s"/>`;
return o}

/* Backgrounds: one painted scene per tower and difficulty zone (floors 1-20, 21-40, 41-50). BY = how far down the picture the arena window sits (%). */
const BY={"html-0":84,"html-1":97,"html-2":82,"css-0":97,"css-1":89,"css-2":100,"js-0":97,"js-1":82,"js-2":100};
function bgDraw(){const k=w+"-"+tier(f);if(bgW===k)return;bgW=k;$("bgs").innerHTML=bgInner({html:0,css:1,js:2}[w]);const bi=$("bgi");bi.style.backgroundImage=`url(assets/bg/${k}.webp)`;bi.style.backgroundPosition="center "+(BY[k]!=null?BY[k]:90)+"%"}
function vfx(k,n,fw,fh,sc,css,ms){const a=$("mon").getBoundingClientRect(),r=room.getBoundingClientRect(),d=document.createElement("div");d.className="vf";d.style.cssText=`left:${a.left-r.left+a.width/2}px;bottom:${r.bottom-a.bottom+a.height*.25}px;width:${fw}px;height:${fh}px;background-image:url(assets/sprites/${k}.png);transform:translate(-50%,0) scale(${sc});--w:${(n-1)*fw}px;animation:fr ${ms}ms steps(${n},jump-none) 1 forwards;${css}`;room.appendChild(d);setTimeout(()=>d.remove(),ms+80)}
const impact=b=>{vfx("imp",4,64,48,b?7:5,"",450);if(b)vfx("wh",19,64,48,8,"filter:sepia(1) saturate(6) hue-rotate(-25deg)",950)};
function chk(d,raw,c,logs){if(typeof c==="function")return c(d,raw,logs)||0;if(Array.isArray(c))return c[0].test(raw)?0:c[1];if(c.log)return c.log.test(logs.join("\n"))?0:c.m;
const m=c.match(/^([^~@>]+?)(?:>=(\d+)|~(.*)|@(\w+)(?:~(.*))?)?$/),sel=m[1];let els;try{els=[...d.querySelectorAll(sel)]}catch(e){return 0}
if(m[2])return els.length>=+m[2]?0:`You need at least ${m[2]} <${sel}> (you have ${els.length}).`;
if(m[3]!=null)return els.some(e=>e.textContent.toLowerCase().includes(m[3].toLowerCase()))?0:`The ${sel} should contain the words "${m[3]}".`;
if(m[4])return els.some(e=>{const v=e.getAttribute(m[4]);return v!=null&&v.toLowerCase().includes((m[5]||"").toLowerCase())&&(m[5]!==undefined||v.trim()!=="")})?0:`Give your ${sel} a ${m[4]} attribute${m[5]?` containing "${m[5]}"`:" with a value"}.`;
return els.length?0:`Add a <${sel.replace(/\[.*/,"")}> element${/\s/.test(sel)?" ("+sel+")":""}.`}
const snd=(fr,d=.12,t="square")=>{if(st.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=fr;g.gain.value=.05;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}};
const BD=[["First Blood",()=>tot()>=1],["Boss Slayer",()=>tot()>=10],["Perfect x5",()=>st.streak>=5],["HTML Champion",()=>st.tw.html.cl>=50],["CSS Champion",()=>st.tw.css.cl>=50],["JS Champion",()=>st.tw.js.cl>=50],["Triple Crown",()=>tot()>=150]];
function toast(m){const t=document.createElement("div");t.className="tw-toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3000)}
const ed=$("ed"),room=$("room"),fr=$("fr"),frj=$("frj"),con=$("con");let w="html",f=1,hearts=3,miss=0,busy=0,tm,last="",previewOnly=false;
const rankN=[[150,"Grand Champion"],[100,"Web Wizard"],[60,"Code Knight"],[30,"Tag Apprentice"],[0,"Novice Web Hero"]];
const T=()=>st.tw[w],FL=()=>W[w].F[f-1];
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st));const k="codelearn.v5",s=JSON.parse(localStorage.getItem(k))||{},c=st.tw.html.cl;s.missions=[0,1,2].filter(i=>c>=[5,10,15][i]);if(c>=50)s.bonus=true;s.xp=Math.min(750,Math.round(c/50*750));localStorage.setItem(k,JSON.stringify(s))}catch(e){}};
const prev=()=>{if(w==="js"){live();return}if(ed.value===last)return;last=ed.value;fr.srcdoc=ed.value};
/* pick screen */
function cards(){$("cards").innerHTML=WK.map(k=>{const c=st.tw[k].cl;return `<button class="tw-card" data-w="${k}"><span class="trk" data-g="${W[k].tag}">${W[k].tag}</span><h3>${W[k].n}</h3><p>${W[k].d}</p><b>${c} / 50 floors${c>=50?" · Cleared!":""}</b><i><u style="width:${c*2}%"></u></i></button>`}).join("")}
function pickScreen(){$("pick").hidden=false;$("game").hidden=true;cards()}
function enter(k){w=k;st.w=k;$("pick").hidden=true;$("game").hidden=false;$("fr").hidden=k==="js";$("frj").hidden=k!=="js";con.hidden=k!=="js";$("run").hidden=k!=="js";$("mapT").textContent=W[k].n+" map";
$("map").innerHTML=Array.from({length:50},(_,i)=>`<button data-t="${tier(i+1)}" data-n="${i+1}" aria-label="Floor ${i+1}">${i+1}</button>`).join("");
last="";load(Math.min(T().cur,T().cl+1,50));save()}
function load(n,anim){const hb=room.querySelector(".hsay");if(hb)hb.hidden=true;hl=0;hparts=[];$("hb").hidden=true;$("hb").innerHTML="";hintBtn();f=Math.max(1,Math.min(50,n));previewOnly=f>T().cl+1;T().cur=f;hearts=3;miss=0;busy=0;const t=tier(f),fl=FL(),done=f<=T().cl,g=W[w].off+f-1,boss=f%10==0;
ed.value=fl[1]||"<!-- Write your code below -->\n";if(w==="js"){con.textContent="Console output appears here.";con.className="tw-con"}prev();
room.className="tw-room"+(anim?" enter":"")+(boss&&!done?" bossIn":"");room.dataset.w=w;room.dataset.t=t;const tt=tot();room.dataset.r=tt>=150?4:tt>=100?3:tt>=60?2:tt>=30?1:0;
$("fl").textContent="FLOOR "+f;$("pill").textContent=TN[t];$("pill").dataset.t=t;
foeSet("idle",0,g,boss,W[w].N[f-1]);heroSet("idle");bgDraw();$("mn").textContent=W[w].N[f-1];
$("hp").style.width=done?"0%":"100%";$("up").hidden=true;$("atk").disabled=false;
if(boss&&!done){const b=$("ban");b.textContent=f==50?"FINAL BOSS":"BOSS FLOOR";b.classList.remove("on");void b.offsetWidth;b.classList.add("on");snd(110,.5,"sawtooth")}
const skillLabel=w==="html"?"HTML structure":w==="css"?"CSS design":"JavaScript behavior";$("task").innerHTML=`<b>${previewOnly?"Preview floor. ":boss?"Boss floor. ":"Quest. "}</b><span class="tw-pill">${skillLabel}</span><p>`+fl[0].replace(/^(BOSS: |FINAL BOSS: )/,"").replace(/</g,"&lt;")+"</p>"+(previewOnly?`<small class="tw-preview-note">Preview mode: explore and test this mission. It will not change your cleared floors or XP.</small>`:"");
$("fb").textContent=done?"You already cleared this floor. Replay it for practice.":"";$("fb").className="fb";draw();ed.focus({preventScroll:true})}
function draw(){const r=rankN.find(x=>tot()>=x[0])[1];$("rank").textContent=r;const c=T().cl;$("stat").textContent=`${W[w].n}: ${c} / 50 cleared · ${TN[tier(Math.min(50,c+1))]} zone${st.streak>1?" · Streak x"+st.streak:""}`;
$("xpt").textContent=st.xp+" XP · Level "+(1+Math.floor(st.xp/200));$("xpb").style.width=(st.xp%200)/2+"%";
$("bd").innerHTML=BD.map(b=>`<span class="${st.badges.includes(b[0])?"on":""}">${b[0]}</span>`).join("");$("mute").textContent="Sound: "+(st.mute?"off":"on");$("hearts").innerHTML=[0,1,2].map(i=>`<i class="${i<hearts?"":"x"}"></i>`).join("");
const bs=$("map").children;for(let i=0;i<bs.length;i++){const n=i+1,k=n<=c?"done":n==c+1?"cur":"preview",cn=k+(n==f?" cur":"");bs[i].disabled=false;bs[i].title=n<=c?`Floor ${n} · completed`:n==c+1?`Floor ${n} · next mission`:`Floor ${n} · preview (complete earlier floors to unlock)`;bs[i].setAttribute("aria-label",bs[i].title);if(bs[i].className!==cn)bs[i].className=cn}}
function say(t){const s=$("say");s.textContent=t;s.classList.add("on");clearTimeout(tm);tm=setTimeout(()=>s.classList.remove("on"),2200)}
function fb(m,c){$("fb").textContent=m;$("fb").className="fb "+c}

function explainIssue(message){const m=String(message||"").toLowerCase();if(/closing|close|unclosed|end tag/.test(m))return"HTML elements usually need a matching closing tag, such as </p> for <p>. Check that tags are nested in the correct order.";if(/spelling|missing|expected|not found|need/.test(m))return"Compare your code with the task requirements. Check exact tag, attribute, selector, property, and value spelling; capitalization can matter in JavaScript.";if(/error|undefined|syntax|unexpected/.test(m))return"Read the first error carefully. Check brackets, parentheses, quotation marks, semicolons, and whether each name is spelled consistently.";if(/loop|too long|timeout/.test(m))return"Make sure repeated instructions have a stopping condition so the browser can finish running your code.";if(w==="css")return"CSS needs a selector followed by braces, with each property written as property: value; inside the rule.";if(w==="js")return"JavaScript instructions must use valid syntax. Check variable names, matching brackets, and where your code runs.";return"Break the task into small parts, compare each requirement with your code, and use the hint ladder for a guided clue."}
function conf(){}
/* attacks: each returns how long until the hit lands */
const SPELL={"fireball": [[72, 32, 6], [64, 56, 13]], "ice-shard": [[68, 32, 6], [70, 66, 14]], "lightning-bolt": [[72, 32, 10], [64, 64, 12]], "arcane-bolt": [[68, 32, 8], [66, 64, 15]], "holy-lance": [[72, 28, 8], [72, 72, 17]], "water-bolt": [[56, 28, 6], [72, 52, 18]]};let lastSpell="";
function fly(url,w,h,n,s,x,y,dx,ms,anim){const d=document.createElement("div");d.style.cssText=`position:absolute;z-index:6;pointer-events:none;image-rendering:pixelated;left:${x}px;bottom:${y}px;width:${w}px;height:${h}px;background-image:url(${url});scale:${s};--w:${(n-1)*w}px;${n>1?`animation:fr ${anim||ms}ms steps(${n},jump-none) ${anim?1:"infinite"} forwards`:""}`;room.appendChild(d);if(dx)d.animate([{translate:"0 0"},{translate:dx+"px 0"}],{duration:ms,fill:"forwards"});setTimeout(()=>d.remove(),ms)}
function shake(){room.classList.remove("shk");void room.offsetWidth;room.classList.add("shk")}
function nudge(el,px){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;el.animate([{translate:"0 0"},{translate:px+"px 0"},{translate:"0 0"}],{duration:280,easing:"steps(4)"})}
/* The hero runs to the monster, slashes, then runs back to his spot. */
function runAttack(){const hw=$("hsp").parentNode,still=matchMedia("(prefers-reduced-motion:reduce)").matches,h=$("hsp").getBoundingClientRect(),m=$("mon").getBoundingClientRect(),dx=still?0:Math.max(0,m.left-h.right-34*sc()),run=dx?Math.round(Math.min(520,Math.max(260,dx*2.4))):0;
let go=null;if(dx){heroSet("walk");go=hw.animate([{translate:"0 0"},{translate:dx+"px 0"}],{duration:run,easing:"cubic-bezier(.3,0,.7,1)",fill:"forwards"})}
setTimeout(()=>heroSet("atk"),run);
setTimeout(()=>{foeSet("hurt",350);impact(0);shake();nudge($("mon").parentNode,16);snd(200,.08,"sawtooth")},run+300);
setTimeout(()=>{if(go){heroSet("walk",0,1);hw.animate([{translate:dx+"px 0"},{translate:"0 0"}],{duration:Math.round(run*.8),easing:"ease-out"}).onfinish=()=>{if(HD==="walk")heroSet("idle")};go.cancel()}else heroSet("idle")},run+430);
return run+300}
function strike(){const wp=st.wp||"sword";if(wp==="sword")return runAttack();
const R=room.getBoundingClientRect(),h=$("hsp").getBoundingClientRect(),m=$("mon").getBoundingClientRect(),x=h.right-R.left-20,y=R.bottom-h.bottom+h.height*.3,tx=m.left+m.width/2-R.left,dx=tx-x-30;
if(wp==="bow"){heroSet("bow",650);setTimeout(()=>{snd(700,.08);fly("assets/sprites/arrow.png",32,32,1,3,x,y,dx,220)},440);setTimeout(()=>{foeSet("hurt",350);impact(0)},660);return 660}
const names=Object.keys(SPELL).filter(k=>k!==lastSpell),k=lastSpell=names[Math.floor(Math.random()*names.length)],[F,I]=SPELL[k];snd(880,.25,"triangle");
fly(`assets/fx/${k}-flight.png`,F[0],F[1],F[2],2.5,x,y,dx,350);
setTimeout(()=>{foeSet("hurt",350);fly(`assets/fx/${k}-impact.png`,I[0],I[1],I[2],2.5,tx-I[0]/2,y,0,750,750)},350);return 350}
function heroTalk(){let b=room.querySelector(".hsay");if(!b){b=document.createElement("div");b.className="hsay";b.setAttribute("role","status");b.style.cssText="position:absolute;z-index:7;left:4%;top:34%;max-width:46%;background:#fff;color:#1b2340;border:3px solid #1b2340;padding:.35rem .6rem;font-weight:700;font-size:.9rem";room.appendChild(b)}const L=HERO[st.wp||"sword"].say;b.textContent=L[Math.floor(Math.random()*L.length)];b.hidden=false;clearTimeout(b.t);b.t=setTimeout(()=>b.hidden=true,3500)}
/* hero select, shown after picking a tower */
function heroes(k){$("cards").innerHTML=Object.entries(HERO).map(([id,h])=>`<button class="tw-card" data-h="${id}" data-w2="${k}"><span style="display:flex;justify-content:center">${sprite("s","idle",110,0,h.f)}</span><h3>${h.n}</h3><p>${h.d}</p></button>`).join("")+`<button class="btn" data-back>Back to towers</button>`}
/* Monsters have no walking art, so they get a run built from motion: bobbing, leaning, quicker legs and dust. */
function foeGait(dur){if(matchMedia("(prefers-reduced-motion:reduce)").matches||dur<80)return;const el=$("mon"),k=FD.k,fly=k==="eye"||k==="bat",hop=k==="slime"||k==="mimic",ms=hop?240:fly?280:130,kf=fly?[{translate:"0 0",rotate:"0deg"},{translate:"0 -16px",rotate:"-6deg"},{translate:"0 0",rotate:"0deg"}]:hop?[{translate:"0 0",scale:"1 1"},{translate:"0 -30px",scale:".85 1.2",offset:.5},{translate:"0 0",scale:"1.25 .8",offset:.9},{translate:"0 0",scale:"1 1"}]:[{translate:"0 0",rotate:"-4deg"},{translate:"0 -13px",rotate:"-9deg"},{translate:"0 0",rotate:"-4deg"}];
el.style.display="block";el.style.transformOrigin="50% 100%";el.querySelectorAll(".fr").forEach(e=>{const d=parseFloat(e.style.animationDuration||getComputedStyle(e).animationDuration);if(d)e.style.animationDuration=(d*.45)+"s"});
el.animate(kf,{duration:ms,iterations:Math.max(1,Math.round(dur/ms))});
if(!fly){let n=0;const t=setInterval(()=>{if(++n>dur/ms*2){clearInterval(t);return}const r=room.getBoundingClientRect(),m=el.getBoundingClientRect(),d=document.createElement("i");d.style.cssText=`position:absolute;z-index:2;pointer-events:none;width:8px;height:8px;background:#e3d3ac;left:${m.right-r.left-8}px;bottom:${r.bottom-m.bottom+2}px`;room.appendChild(d);d.animate([{translate:"0 0",opacity:.9,scale:1},{translate:"16px -12px",opacity:0,scale:2}],{duration:380,easing:"steps(4)"}).onfinish=()=>d.remove()},ms/2)}}
/* A wrong answer: the monster runs at the hero, strikes, then backs off. */
function foeRun(){const fw=$("mon").parentNode,still=matchMedia("(prefers-reduced-motion:reduce)").matches,h=$("hsp").getBoundingClientRect(),m=$("mon").getBoundingClientRect(),dx=still?0:Math.max(0,m.left-h.right-14*sc()),run=dx?Math.round(Math.min(560,Math.max(280,dx*2.6))):0;FD.run=dx>0;
let go=null;if(dx){go=fw.animate([{translate:"0 0"},{translate:-dx+"px 0"}],{duration:run,easing:"cubic-bezier(.3,0,.7,1)",fill:"forwards"});foeGait(run)}
setTimeout(()=>foeSet("atk"),run);
setTimeout(()=>{heroSet("hurt",350);shake();nudge($("hsp").parentNode,-14);snd(160,.1,"sawtooth")},run+300);
setTimeout(()=>{foeSet("idle");if(go){fw.animate([{translate:-dx+"px 0"},{translate:"0 0"}],{duration:Math.round(run*.9),easing:"ease-out"});go.cancel();foeGait(run*.9)}FD.run=0},run+430);
return Math.round(run*1.9)+450}
function pop(c){if(c==="atk"){return strike()}else return foeRun()}
/* JavaScript tower: run the learner's code in a sandboxed iframe (no access to this page) and report back the page and console */
const HARN=(act,id)=>`<script>/*${id}*/(function(){var L=[],E=null;console.log=console.error=console.warn=console.info=function(){L.push([].slice.call(arguments).map(function(a){try{return typeof a=="object"?JSON.stringify(a):String(a)}catch(e){return String(a)}}).join(" "))};window.onerror=function(m){E=m;return true};addEventListener("load",function(){setTimeout(function(){try{${act||""}}catch(e){E=E||String(e)}setTimeout(function(){parent.postMessage({id:"${id}",html:document.documentElement.outerHTML,logs:L,err:E},"*")},250)},30)})})()<\/script>`;
let rid=0;const pend={};
addEventListener("message",e=>{const m=e.data;if(m&&m.id&&pend[m.id]&&e.source===frj.contentWindow){pend[m.id](m);delete pend[m.id]}});
function runJS(code,act){return new Promise(res=>{const id="r"+(++rid);pend[id]=res;setTimeout(()=>{if(pend[id]){delete pend[id];res({timeout:1,logs:[],err:null,html:""})}},3000);frj.srcdoc=HARN(act,id)+code})}
let lv=0;async function live(){const my=++lv,c=ed.value;if(LOOP.test(c)){showCon({logs:[],err:"while(true) or for(;;) never stops."});return}const r=await runJS(c,"");if(my!==lv)return;showCon(r);if(r.html)fr.srcdoc=r.html}
const LOOP=/while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/;
function showCon(r){const t=(r.logs||[]).join("\n");con.textContent=(t||"(no console output)")+(r.err?"\nError: "+r.err:"");con.className="tw-con"+(r.err?" err":"")}
async function judge(q){const fl=FL(),raw=ed.value;let d,logs=[];
if(w==="js"){if(LOOP.test(raw))return"Careful: while(true) or for(;;) never stops. Add a way to end the loop.";const r=await runJS(raw,fl[3]);if(!q)showCon(r);if(r.timeout)return"Your code took too long. Check for a loop that never ends.";if(r.err)return"Error in your code: "+r.err;d=new DOMParser().parseFromString(r.html,"text/html");logs=r.logs}
else d=new DOMParser().parseFromString(raw,"text/html");
for(const c of fl[2]){const m=chk(d,raw,c,logs);if(m)return m}return 0}
async function attack(){if(busy)return;busy=1;$("atk").disabled=true;const bad=await judge();$("atk").disabled=false;
if(bad){snd(140,.2,"sawtooth");miss++;hearts--;const dur=pop("hurt");busy=1;setTimeout(()=>{if(hearts>0)busy=0},dur);say(TAUNT[Math.floor(Math.random()*5)]);
if(hearts<=0){st.streak=0;save();fb("Defeated! You ran out of hearts, so you go back to Floor 1. Your cleared floors and XP are kept. Tip: press the Hint button if you are stuck.","no");setTimeout(()=>{heroSet("death");say("Hahaha! Go back!")},dur+100);setTimeout(()=>{snd(196,.5,"sawtooth");load(1);save();toast("Back to Floor 1. Try again!")},dur+1900)}else fb("Not quite yet. "+bad+"\nLearning tip: "+explainIssue(bad)+(miss>=2?" (Stuck? Press the Hint button.)":""),"no");draw();return}
const hit=pop("atk");snd(300,.1);const boss=f%10==0,fresh=f>T().cl,recordClear=fresh&&!previewOnly,gain=(10+tier(f)*10+(boss?40:0)+(miss?0:10))*(recordClear?1:0);if(recordClear)st.streak=miss?0:st.streak+1;const sb=recordClear&&!miss?Math.min(st.streak,5)*5:0;
setTimeout(()=>{$("hp").style.width="0%";const dm=$("dmg");dm.textContent="-"+(100+f*5);dm.classList.remove("on");void dm.offsetWidth;dm.classList.add("on");say(boss?"Impossible!":"Noooo!");foeSet("death");if(boss)impact(1)},hit+150);setTimeout(heroTalk,hit+800);
setTimeout(()=>{if(recordClear){T().cl=f;st.xp+=gain+sb;BD.forEach(b=>{if(!st.badges.includes(b[0])&&b[1]()){st.badges.push(b[0]);setTimeout(()=>toast("Badge unlocked: "+b[0]),900)}});save()}conf();[523,659,784,1047].forEach((q,i)=>setTimeout(()=>snd(q,.18,"triangle"),i*110));draw();const learned=FL()[0].split(/(?<=\.) /)[0].replace(/^(BOSS: |FINAL BOSS: )/,"");const takeaway=w==="html"?"HTML tags give content its structure and meaning.":w==="css"?"CSS rules control how elements look and how a page is arranged.":"JavaScript runs instructions and responds to events or data.";
fb(previewOnly?`Preview complete! You tested ${W[w].N[f-1]}. Your cleared floors and XP were not changed.`:f==50?`LEGEND! You cleared all 50 floors of the ${W[w].n} and beat ${W[w].N[49]}!`:`Floor cleared! ${gain?"+"+(gain+sb)+" XP"+(miss?"":" (perfect bonus)")+". ":""}You learned: ${learned} ${takeaway}`,"ok");
if(f<50&&!previewOnly)$("up").hidden=false;$("atk").disabled=true},hit+900)}
$("atk").onclick=attack;$("run").onclick=async()=>{if(LOOP.test(ed.value)){showCon({logs:[],err:"while(true) or for(;;) never stops."});return}showCon(await runJS(ed.value,FL()[3]));live()};
$("mute").onclick=()=>{st.mute=st.mute?0:1;save();draw()};
let hl=0,hparts=[];
const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const HL=["Need a hint?","Show a clearer clue","Show a worked example","Hints used"];
function hintBtn(){$("hint").textContent=HL[Math.min(hl,3)]}
$("hint").onclick=async()=>{const H=window.HINTS&&window.HINTS[w]&&window.HINTS[w][f-1];if(!H){fb("Read the quest again, one small step at a time.","ok");return}
if(hl>=3)return;hl++;
if(hl===1)hparts.push(`<p><b>Hint 1.</b> ${esc(H[0])}</p>`);
else if(hl===2){$("hint").disabled=true;const m=await judge(true);$("hint").disabled=false;hparts.push(`<p><b>Hint 2. Here is what your code needs next:</b> ${m?esc(m):"Your code looks complete. Press Attack!"}</p>`)}
else{const lab=w==="css"&&!/<style>/.test(H[1])?"Add this inside your style tag":w==="js"?"Add this inside your script tag":"Write this";hparts.push(`<p><b>Answer.</b> ${lab}. Try typing it yourself so you remember it next time:</p><pre>${esc(H[1])}</pre><small>You can select and copy this code.</small>`)}
$("hb").innerHTML=hparts.join("");$("hb").hidden=false;hintBtn();snd(520,.08,"triangle")};
$("rst").onclick=()=>{ed.value=FL()[1]||"<!-- Write your code below -->\n";prev()};
$("chg").onclick=()=>{save();pickScreen()};
const RMd=()=>matchMedia("(prefers-reduced-motion:reduce)").matches?0:800;
$("up").onclick=()=>{snd(330,.15);room.classList.add("climb");heroSet("walk");setTimeout(()=>load(f+1,1),RMd())};
$("map").onclick=e=>{const b=e.target.closest("button");if(b&&!b.disabled)load(+b.dataset.n)};
$("cards").onclick=e=>{if(e.target.closest("[data-back]")){cards();return}const b=e.target.closest(".tw-card");if(!b)return;if(b.dataset.h){st.wp=b.dataset.h;enter(b.dataset.w2)}else heroes(b.dataset.w)};
let pt;ed.addEventListener("input",()=>{clearTimeout(pt);pt=setTimeout(prev,450)});
ed.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key=="Enter"){e.preventDefault();attack()}else if(e.key=="Tab"&&!e.shiftKey){e.preventDefault();ed.setRangeText("  ",ed.selectionStart,ed.selectionEnd,"end");ed.dispatchEvent(new Event("input"))}});
/* Chiptune music for the towers. Made live with the browser's sound engine, so there are no audio files. */
const MUS=(()=>{const T={html:{bpm:112,ch:[[48,0],[45,1],[41,0],[43,0]]},css:{bpm:100,ch:[[50,0],[45,0],[47,1],[43,0]]},js:{bpm:132,ch:[[45,1],[41,0],[48,0],[43,0]]}},TRI=[[0,4,7,12],[0,3,7,12]],PA=[0,1,2,1,2,1,0,1],PB=[0,2,1,2,3,2,1,2];
let tm=0,nx=0,sp=0,bar=0,mg=null,nb=null,armed=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(t,m,d,ty,v){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=hz(m);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.02)}
function hat(t,v){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=nb;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(g);g.connect(mg);s.start(t);s.stop(t+.06)}
function kick(t){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(mg);o.start(t);o.stop(t+.16)}
function note(t){const P=T[w]||T.html,boss=f%10===0,[root,mn]=P.ch[bar%4],tri=TRI[mn],lead=(bar%2?PB:PA)[sp];
if(sp===0||sp===4){tone(t,root-12,.28,"square",.05);kick(t)}if(sp===6&&bar%2)tone(t,root-12+7,.2,"square",.04);
tone(t,root+24+tri[lead%4]-(lead>3?12:0),.2,boss?"square":"triangle",boss?.022:.05);if(sp%2)hat(t,boss?.035:.02)}
function tick(){const P=T[w]||T.html,len=60/(P.bpm*(f%10===0?1.25:1))/2;while(nx<AC.currentTime+.25){note(nx);nx+=len;if(++sp===8){sp=0;bar++}}}
function start(){mg=AC.createGain();mg.gain.value=0;mg.connect(AC.destination);mg.gain.linearRampToValueAtTime(.55,AC.currentTime+.8);if(!nb){nb=AC.createBuffer(1,AC.sampleRate*.1,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}nx=AC.currentTime+.1;sp=0;bar=0;tm=setInterval(tick,50)}
function stop(){clearInterval(tm);tm=0;const g=mg;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setTargetAtTime(0,AC.currentTime,.1)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},600)}
const btn=document.createElement("button");btn.className="btn";btn.id="music";btn.type="button";$("mute").after(btn);
function sync(){btn.textContent="Music: "+(st.nomusic?"off":"on");const want=armed&&AC&&!st.mute&&!st.nomusic&&!document.hidden&&!$("game").hidden;if(want&&!tm)start();else if(!want&&tm)stop()}
btn.onclick=()=>{st.nomusic=st.nomusic?0:1;save();sync()};
document.addEventListener("pointerdown",()=>{if(armed)return;armed=1;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}},true);
setInterval(sync,400);return{sync}})();
/* pause every animation when the tab is hidden */
document.addEventListener("visibilitychange",()=>document.documentElement.classList.toggle("idle",document.hidden));
if(st.w&&W[st.w]&&location.hash==="#resume")enter(st.w);else pickScreen();
})();
