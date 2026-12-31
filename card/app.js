const db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY),app=document.getElementById('app');
const id=new URLSearchParams(location.search).get('id');
let data,audio,timer;const opened=new Set();
function el(tag,props={},...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(Boolean));return e}
const h1=t=>el('h1',{textContent:t}),h2=t=>el('h2',{textContent:t}),p=t=>el('p',{textContent:t||''});
const btn=(t,f)=>el('button',{textContent:t,onclick:f});
const img=(m,c)=>m&&el('img',{src:m.url,className:c,alt:''});
function show(...kids){clearTimeout(timer);document.querySelectorAll('.boom,.shade').forEach(e=>e.remove());app.replaceChildren(...kids.filter(Boolean));scrollTo(0,0)}
function svg(html,vb,w){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',vb);s.setAttribute('width',w);s.innerHTML=html;return s}
const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
function plush(body,limb,pad,eye){return E(25,22,14,14,limb)+E(75,22,14,14,limb)+E(17,80,11,16,limb)+E(83,80,11,16,limb)+E(50,88,27,29,body)+E(50,93,16,18,pad)+E(29,113,15,12,limb)+E(71,113,15,12,limb)+E(50,42,33,29,body)+(eye?E(37,40,9,11,eye)+E(63,40,9,11,eye):'')+E(38,40,4,5,'#120810')+E(62,40,4,5,'#120810')+E(50,54,13,9,'#fff3ea')+E(50,50,5,3.5,'#120810')+E(27,52,6,4,'#ff8fb1')+E(73,52,6,4,'#ff8fb1')+'<path d="M50 70L34 62V78ZM50 70L66 62V78Z" fill="#e8356d"/>'}
const teddy=plush('#c88f62','#b0764a','#f4d3b5'),panda=plush('#fff','#3a2a35','#ffd1e3','#3a2a35'),bunny=E(36,6,9,24,'#f8a8c4')+E(64,6,9,24,'#f8a8c4')+plush('#ffc1d9','#f8a8c4','#fff');
const bomb=E(46,70,34,34,'#3d2b4a')+'<path d="M62 44Q70 16 88 24" stroke="#8a5a44" stroke-width="7" fill="none"/>'+E(88,22,10,10,'#ff9a1f');
function dancer(){const s=svg(panda+E(3,66,15,15,'#e8356d')+E(97,66,15,15,'#9c4dcc'),'-20 -10 140 145',110);s.classList.add('dance');return s}

function login(){const code=el('input',{placeholder:'Secret passcode',autocapitalize:'off'}),msg=p();
 show(h1('Our Memories'),code,btn('Open',async()=>{const r=await db.rpc('get_recap',{rid:id,code:code.value.trim().toLowerCase()});
  if(r.data){data=r.data;cover()}else msg.textContent=r.error?r.error.message:'That passcode does not match. Try again.'}),msg)}
function cover(){show(h1('Our Memories'),img(data.cover,'round'),h2('2026'),btn('Start',gifts))}
function gifts(){if(opened.size===3)return allOpened();
 const box=(n,c)=>{const b=el('button',{className:'plain'},svg(`<rect x="14" y="42" width="72" height="50" rx="8" fill="${c}"/><rect x="8" y="28" width="84" height="18" rx="6" fill="${c}" stroke="#fff" stroke-width="3"/><rect x="43" y="28" width="14" height="64" fill="#fff0b8"/><path d="M50 28C20 0 14 30 50 28C86 30 80 0 50 28" fill="#ffc83d"/>`,'0 0 100 100',100),el('div',{textContent:'Gift '+n}));
  b.onclick=()=>{opened.add(n);if(n===2&&data.song){audio=audio||new Audio(data.song.url);audio.loop=true;audio.play()}
   b.animate([{scale:1},{rotate:'-12deg'},{rotate:'12deg'},{scale:2.2,opacity:0}],900).onfinish=[moments,song,letter][n-1]};return b};
 show(h1('Surprises for you'),el('div',{className:'row'},box(1,'#e8356d'),box(2,'#9c4dcc'),box(3,'#2f8f6b')),p('Tap a gift to open it'))}
function moments(){const b=el('div',{className:'board'});data.photos.forEach((m,i)=>{const d=el('div',{className:'pol drop'},img(m));Object.assign(d.style,{left:m.x+'%',top:m.y+'%',rotate:m.r+'deg',animationDelay:i*2.5+'s'});b.append(d)});
 show(h1('Our best moments'),b,btn('Continue',gifts))}
function song(){let link;
 if(data.link){try{const u=new URL(data.link),yt=u.hostname.includes('youtu'),sp=u.hostname==='open.spotify.com';
  if(yt||sp){const v=u.searchParams.get('v')||u.pathname.split('/').pop();link=el('iframe',{src:yt?'https://www.youtube.com/embed/'+encodeURIComponent(v):'https://open.spotify.com/embed'+u.pathname,width:'100%',height:yt?200:152,allow:'autoplay; encrypted-media',style:'border:0'})}}catch(e){}}
 show(h1('Our song'),img(data.art,'round'),link,audio&&btn('Play / pause',()=>audio.paused?audio.play():audio.pause()),btn('Continue',gifts))}
function letter(){show(h1('A letter for you'),p(data.letter),btn('Continue',gifts))}
function allOpened(){show(h1('All gifts opened!'),h2('Our best memories are next'),dancer(),btn('Continue',game))}
function game(){let score=0,x=130,items=[],last=0,spawn=0;
 const area=el('div',{className:'game'}),info=p('Caught 0 / 15. Drag the cart, avoid bombs.');
 const cart=svg('<path d="M30 40C40 -5 130 -5 140 40" fill="none" stroke="#b0764a" stroke-width="8"/><path d="M12 40H158L140 108H30Z" fill="#e7b07a"/><path d="M22 66H148M28 88H142" stroke="#b0764a" stroke-width="4"/><rect x="6" y="34" width="158" height="16" rx="8" fill="#ff7aa8"/>'+E(48,118,12,12,'#b0165a')+E(122,118,12,12,'#b0165a'),'0 0 170 132',100);
 cart.style.cssText=`left:${x}px;bottom:4px`;area.append(cart);
 area.onpointerdown=area.onpointermove=e=>{const r=area.getBoundingClientRect();x=Math.max(0,Math.min(area.clientWidth-100,e.clientX-r.left-50));cart.style.left=x+'px'};
 show(h1('Catch 15 plushies!'),info,area);
 function frame(t){if(!area.isConnected)return;const dt=Math.min(40,t-(last||t));last=t;spawn-=dt;
  if(spawn<=0){spawn=750;const bad=Math.random()<.25,s=svg(bad?bomb:[teddy,panda,bunny][Math.random()*3|0],'0 -20 100 150',54),o={s,bad,x:Math.random()*(area.clientWidth-54),y:-80};s.style.left=o.x+'px';area.append(s);items.push(o)}
  for(const o of [...items]){o.y+=dt*.17;o.s.style.top=o.y+'px';
   const hit=o.y+70>area.clientHeight-85&&o.y<area.clientHeight-50&&o.x+40>x&&o.x+14<x+100;
   if(hit&&o.bad)return show(h1('Boom!'),p('You caught a bomb.'),btn('Try again',game));
   if(hit||o.y>area.clientHeight){o.s.remove();items.splice(items.indexOf(o),1);if(hit)info.textContent=`Caught ${++score} / 15`}}
  if(score>=15)return show(h1('Mission completed!'),dancer(),btn('Play our memories',()=>recap(0)));
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}
function recap(i){const m=data.reel[i];if(!m)return wishes();
 const next=()=>recap(i+1);let view;
 if(m.video){audio?.pause();view=el('video',{src:m.url,className:'media',autoplay:true,controls:true,playsInline:true,onended:next})}else view=img(m,'media');
 show(h2('Our memories'),view,btn('Next',()=>next()));if(!m.video){audio?.play();timer=setTimeout(next,3000)}}
function wishes(){audio?.play();const row=el('div',{className:'row'});row.style.flexWrap='wrap';
 data.wishes.forEach((w,i)=>{const jar=el('button',{className:'plain'},svg('<rect x="20" y="4" width="40" height="14" rx="4" fill="#b0165a"/><rect x="8" y="18" width="64" height="78" rx="20" fill="#fff" stroke="#e75a93" stroke-width="4"/><path d="M40 68C26 58 30 48 40 55C50 48 54 58 40 68Z" fill="#e8356d"/>','0 0 80 100',85),el('div',{textContent:'Wish '+(i+1)}));
  jar.onclick=()=>{const s=el('div',{className:'shade'},el('div',{className:'scroll'},h2('Wish '+(i+1)),p(w)));s.onclick=e=>{if(e.target===s)s.remove()};document.body.append(s)};row.append(jar)});
 show(h1('My wishes for you'),row,p('Tap a jar. Tap outside the note to close it.'),btn('Continue',finale))}
function finale(){const s=svg(panda+`<g transform="translate(105 0)">${teddy}</g>`+['','translate(105 0)'].map(t=>`<g transform="${t}"><path d="M24 20Q45 -28 80 4L74 22Z" fill="#d81b43"/><rect x="20" y="13" width="60" height="12" rx="6" fill="#fff"/></g>`).join(''),'0 -30 210 160',230);s.classList.add('walk');
 const late=(e,d)=>(e.style.animationDelay=d+'s',e);
 show(h1('Happy New Year!'),s,late(p(data.last),3),late(h2('I hope your year goes as smooth as butter.'),5),late(p('Thank you for being there with me throughout this year.'),6));
 [[3,3],[75,6],[5,80],[72,85]].forEach(([x,y],i)=>{const b=el('div',{className:'boom',textContent:'🎆'});b.style.cssText=`left:${x}%;top:${y}%;animation-delay:${1.5+i*.4}s`;document.body.append(b)})}
if(id)login();else show(h1('Our Memories'),p('Open the link you were sent. To make one, go to create.html.'));