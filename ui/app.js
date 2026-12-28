// The UI. Its only link to the content is Portfolio.load(); see docs/UI-GUIDE.md.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// only web links and files of this site
const url=u=>{u=String(u||'').trim();return /^https?:\/\//i.test(u)||!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(u)?esc(u):''};
const slug=p=>'project-'+p.id;
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M4 20 20 4M7 4h13v13"/></svg>';
const rise=(t,d=0)=>`<span class="rise" style="display:block;--d:${d}s"><span>${esc(t)}</span></span>`;
const words=t=>String(t).split(' ').map((w,i)=>rise(w,i*.08)).join('');
const btn=(h,t)=>`<a class="btn" href="${h}">${t}<i>${arrow}${arrow}</i></a>`;
const link=(h,t)=>`<a class="link" href="${h}"><u>${t}</u>${arrow}</a>`;
const pic=(p,cls='')=>p.cover?`<img src="${url(p.cover)}" alt="${esc(p.title)}">`:`<span class="pdf" aria-hidden="true">${esc([...p.title][0])}</span>`;
const meta=(p,n)=>`<p class="meta">${n?`<b>${n}</b>`:''}<span>${esc(p.category)}</span><span>${esc(p.year)}</span></p>`;
const pad=n=>String(n).padStart(2,'0');
let P,J,Z,filter='All',query='',seen;
const tag=(t,note)=>`<div class="tag"><span>[ ${pad(++tag.n)} ] / ${t}</span>${note&&P.sampleNote?`<small>${esc(P.sampleNote)}</small>`:''}</div>`;tag.n=0;
const row=(p,n)=>`<a class="row" href="#${slug(p)}"><b>${pad(n)}</b><span class="pic">${pic(p)}</span><div><h3>${esc(p.title)}</h3>${meta(p)}</div><span class="go">${arrow}${arrow}</span></a>`;
const isPdf=f=>/\.pdf$/i.test(f||'');
const certs=()=>Z.length?`<section class="wrap">${tag('Certificates',1)}<div class="certs">${Z.map((c,i)=>{const f=url(c.file),b=`<div class="pic">${isPdf(f)?'<span class="pdf">PDF</span>':f?`<img src="${f}" alt="">`:'<span class="pdf">✓</span>'}</div><h3>${esc(c.title)}</h3><p>${esc([c.issuer,c.type,c.date].filter(Boolean).join(' · '))}</p>`;
 return `<div class="up">${isPdf(f)?`<a class="cert" href="${f}" target="_blank" rel="noopener">${b}</a>`:`<button class="cert" data-c="${i}">${b}</button>`}${c.link?link(url(c.link),'Verify'):''}</div>`}).join('')}</div></section>`:'';
const aboutBlock=more=>`<section class="wrap">${tag('About')}<div class="about"><div class="art open">${P.aboutImage?`<img src="${url(P.aboutImage)}" alt="">`:''}</div><div><h2>${words('About '+P.name+'.')}</h2><p>${esc(P.about)}</p>${more?link('#about','MORE ABOUT ME'):`${P.now?`<p><b>Right now:</b> ${esc(P.now)}</p>`:''}${P.cv?btn(url(P.cv),'DOWNLOAD CV'):''}`}</div></div></section>`;

const V={
home(){const top=[...J.filter(p=>p.featured),...J.filter(p=>!p.featured)].slice(0,5),sk=(P.skills||[]).flatMap(s=>s.items||[]),line=sk.map(x=>`<span>${esc(x)}</span>`).join('');
return `<div class="wrap hero"><div><p class="mono">${esc(P.role)}</p><h1 style="--n:${P.name.length+.6}">${rise(P.name+'.')}</h1><h2>${rise(P.tagline,.12)}</h2><div class="low"><p>${esc(P.intro)}</p><div class="btns">${btn('#work','VIEW WORK')}${P.cv?link(url(P.cv),'DOWNLOAD CV'):''}</div></div></div><div class="art open"><span>[ 001 ]</span>${P.heroImage?`<img data-drift src="${url(P.heroImage)}" alt="${esc(P.fullName)}">`:''}</div></div>
${top.length?`<section class="wrap">${tag('Selected work',1)}<ol class="deck" aria-label="Selected projects">${top.map((p,i)=>`<li${i?'':' class="on"'}><a href="#${slug(p)}"><b>${pad(i+1)}</b><h3>${esc(p.title)}</h3><small>${esc(p.category)}</small><span class="pic">${pic(p)}<em>${esc(p.summary)}</em></span></a></li>`).join('')}</ol><div class="end">${link('#work',`ALL ${J.length} PROJECTS`)}</div></section>`:''}
<section class="wrap">${tag('On the bench',1)}<div class="bento">
<button id="led" class="wide" aria-label="LED matrix: move over it to light the LEDs, press to clear"><span class="cap">LED MATRIX</span><canvas aria-hidden="true"></canvas><span class="cap hint">Draw on it. Press to clear.</span></button>
<div class="tile wide me"><h2>${rise('About me.')}</h2><p>${esc(P.now||P.about)}</p>${link('#about','MORE ABOUT ME')}</div>
<button id="scope" class="wide" aria-label="Oscilloscope: press to change the wave"><span class="cap">SCOPE / <span id="wave">SINE</span></span><svg viewBox="0 0 800 460" preserveAspectRatio="none" aria-hidden="true"><path d="${Array.from({length:9},(_,i)=>`M${80*(i+1)} 0V460`).join('')}${Array.from({length:5},(_,i)=>`M0 ${77*(i+1)}H800`).join('')}" stroke="#24464d" stroke-width="1"/><path id="trace" fill="none" stroke="#e8393e" stroke-width="4" vector-effect="non-scaling-stroke"/></svg><span class="cap hint">Move to tune. Press to change.</span></button>
<button id="ohm" aria-label="Resistor colour code: press for the next value"><span class="cap">RESISTOR</span><strong id="val"></strong><span id="bands"><span><i></i><i></i><i></i><i></i></span></span><span class="cap hint">Press for next</span></button>
${Z.length?`<a class="tile count" href="#certificates"><span class="cap">CERTIFICATES AND AWARDS</span><strong>${pad(Z.length)}</strong>${`<span class="link"><u>SEE THEM</u>${arrow}</span>`}</a>`:''}</div>
${sk.length?`<div class="ticker"><div><p>${line}</p><p aria-hidden="true">${line}</p></div></div>`:''}</section>`},
certificates(){return `<div class="wrap top"><h1>${rise('Certificates.')}</h1></div>${certs()||'<p class="wrap">Nothing here yet.</p>'}`},
work(){const cats=['All',...new Set(J.map(p=>p.category).filter(Boolean))];return `<div class="wrap top"><h1>${rise('All work.')}</h1>${tag('Projects',1)}<div class="tools" role="group" aria-label="Filter projects">${cats.map(c=>`<button data-f="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join('')}<input id="q" type="search" placeholder="Search projects or parts" aria-label="Search projects or parts" value="${esc(query)}"></div><div id="list" aria-live="polite"></div></div>`},
about(){return aboutBlock(0)+`<section class="wrap">${tag('Skills',1)}<div class="skills">${(P.skills||[]).map(s=>`<div class="up"><h3>${esc(s.group)}</h3><ul>${(s.items||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div></section><section class="wrap">${tag('Timeline',1)}<ul class="time">${(P.timeline||[]).map(t=>`<li class="up"><b>${esc(t.year)}</b><div><h3>${esc(t.title)}</h3><p>${esc(t.detail)}</p></div></li>`).join('')}</ul></section>${certs()}`},
contact(){return `<div class="wrap top"><h1>${rise('Say hello.')}</h1>${tag('Contact')}${P.email?`<a class="mail" href="mailto:${esc(P.email)}">${esc(P.email)}</a>`:''}<div class="btns">${P.email?'<button class="btn" id="copy" style="padding-right:20px">COPY EMAIL</button>':''}${P.github?btn(url(P.github),'GITHUB'):''}${P.linkedin?btn(url(P.linkedin),'LINKEDIN'):''}</div></div>`},
project(p){const i=J.indexOf(p),n=J[(i+1)%J.length],B=(h,t)=>t?`<h2>${h}</h2><p>${esc(t)}</p>`:'',g=(p.gallery||[]).filter(Boolean);
return `<div class="wrap top"><div class="tag"><span>[ ${pad(++tag.n)} ] / Project</span>${link('#work','BACK TO WORK')}</div><div class="head"><div>${meta(p)}<h1>${words(p.title)}</h1></div><p>${esc(p.summary)}</p></div></div><div class="wrap pic cover open">${pic(p)}</div>
<section class="wrap">${tag('How it works',1)}<div class="facts"><div>${B('The problem.',p.problem)}${B('What I built.',p.built)}${B('What went wrong.',p.challenge)}${B('The result.',p.result)}</div><div>${p.role?`<h3>My role</h3><p>${esc(p.role)}</p>`:''}${p.parts?.length?`<h3>Parts and tools</h3><ul>${p.parts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="btns">${p.code?btn(url(p.code),'SEE THE CODE'):''}${p.video?btn(url(p.video),'WATCH IT RUN'):''}</div></div></div></section>
${g.length?`<section class="wrap">${tag('Gallery')}<div class="shots">${g.map(x=>`<div class="pic open"><img src="${url(x)}" alt="${esc(p.title)}"></div>`).join('')}</div></section>`:''}
${n!==p?`<section class="wrap">${tag('Next project')}${row(n,J.indexOf(n)+1)}</section>`:''}`}
};
const list=()=>{const q=query.toLowerCase(),r=J.filter(p=>(filter==='All'||p.category===filter)&&[p.title,p.summary,p.category,p.year,...(p.parts||[])].join(' ').toLowerCase().includes(q));$('list').innerHTML=r.map(p=>row(p,J.indexOf(p)+1)).join('')||'<p>No projects match. Try another filter.</p>'};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});

// bench toys
const K=['#111','#7a4a21','#d62828','#f28c28','#f7d038','#2a9d4a','#2866c9','#7d4bb5','#888','#fff'],OH=[['220Ω',2,2,1],['4.7kΩ',4,7,2],['10kΩ',1,0,3],['330Ω',3,3,1],['1MΩ',1,0,5]];
const F={SINE:x=>Math.sin(x),SQUARE:x=>Math.sin(x)>0?1:-1,TRIANGLE:x=>Math.asin(Math.sin(x))*.6366,SAW:x=>2*((x/6.2832%1+1)%1)-1};
let oi=1,wi=0,ph=0,freq=2.5,amp=120,raf=0,near=false;
const ohm=()=>{const o=OH[oi];$('val').textContent=o[0];[...$('bands').querySelectorAll('i')].forEach((b,i)=>b.style.background=[K[o[1]],K[o[2]],K[o[3]],'#b8892b'][i])};
const draw=()=>{const f=F[Object.keys(F)[wi]];let d='';for(let x=0;x<=800;x+=4)d+=(x?'L':'M')+x+' '+(230-f(x/800*freq*6.2832+ph)*amp).toFixed(1);$('trace')?.setAttribute('d',d)};
const loop=()=>{raf=0;if(!near||!$('trace'))return;ph+=.035;draw();raf=requestAnimationFrame(loop)};
const so=new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;if(near&&!calm&&!raf)loop()});
const bench=()=>{so.disconnect();near=false;const s=$('scope');if(!s)return;ohm();draw();so.observe(s);
 s.onpointermove=e=>{const r=s.getBoundingClientRect();freq=1.5+(e.clientX-r.left)/r.width*5;amp=40+(1-(e.clientY-r.top)/r.height)*140;if(calm)draw()};
 s.onclick=()=>{wi=(wi+1)%4;$('wave').textContent=Object.keys(F)[wi];draw()};$('ohm').onclick=()=>{oi=(oi+1)%OH.length;ohm()}};

// LED matrix: 5x7 letters, one number per column
const G={A:[126,17,17,17,126],B:[127,73,73,73,54],C:[62,65,65,65,34],D:[127,65,65,34,28],E:[127,73,73,73,65],F:[127,9,9,9,1],G:[62,65,73,73,122],H:[127,8,8,8,127],I:[65,127,65],J:[32,64,65,63,1],K:[127,8,20,34,65],L:[127,64,64,64,64],M:[127,2,12,2,127],N:[127,4,8,16,127],O:[62,65,65,65,62],P:[127,9,9,9,6],Q:[62,65,81,33,94],R:[127,9,25,41,70],S:[70,73,73,73,49],T:[1,1,127,1,1],U:[63,64,64,64,63],V:[31,32,64,32,31],W:[63,64,56,64,63],X:[99,20,8,20,99],Y:[7,8,112,8,7],Z:[97,81,73,69,67],0:[62,81,73,69,62],1:[66,127,64],2:[66,97,81,73,70],3:[33,65,69,75,49],4:[24,20,18,127,16],5:[39,69,69,69,57],6:[60,74,73,73,48],7:[1,113,9,5,3],8:[54,73,73,73,54],9:[6,73,73,41,30],'.':[96,96],'+':[8,8,62,8,8],'-':[8,8,8,8]};
let lt=0,lit=new Set(),COLS=32;const ROWS=11,lo=new IntersectionObserver(e=>{const on=e[e.length-1].isIntersecting;clearInterval(lt);if(on&&!calm)lt=setInterval(()=>{ls++;leds()},85)});let ls=0,strip=[];
const leds=()=>{const c=$('led')?.querySelector('canvas');if(!c)return clearInterval(lt);const r=Math.min(devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!==Math.round(w*r)){c.width=w*r;c.height=h*r}
 const s=h/ROWS;COLS=Math.floor(w/s);const g=c.getContext('2d'),off=(w-COLS*s)/2;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
 for(let x=0;x<COLS;x++)for(let y=0;y<ROWS;y++){const col=strip[(x+ls)%strip.length]||0,t=y>1&&y<9&&col>>(y-2)&1,d=lit.has(x+','+y);g.fillStyle=d?'#ffd23f':t?'#e8393e':'#17363d';g.beginPath();g.arc(off+(x+.5)*s,(y+.5)*s,s*.36,0,7);g.fill()}};
const matrix=()=>{lo.disconnect();clearInterval(lt);const b=$('led');if(!b)return;lit.clear();ls=0;strip=[0,0];const words=[P.name,...(P.role||'').split('/')].map(x=>x.trim().toUpperCase()).filter(Boolean).join('  +  ')+'  +  ';for(const ch of words)strip.push(...(G[ch]||[0,0]),0);
 while(strip.length<80)strip.push(...strip);leds();lo.observe(b);const c=b.querySelector('canvas');
 b.onpointermove=e=>{const q=c.getBoundingClientRect(),s=q.height/ROWS,x=Math.floor((e.clientX-q.left-(q.width-COLS*s)/2)/s),y=Math.floor((e.clientY-q.top)/s);if(x>=0&&x<COLS&&y>=0&&y<ROWS&&!lit.has(x+','+y)){lit.add(x+','+y);if(calm)leds()}};
 b.onclick=()=>{lit.clear();leds()}};
const deck=()=>document.querySelectorAll('.deck li').forEach(li=>{const on=()=>{document.querySelector('.deck .on')?.classList.remove('on');li.classList.add('on')};li.onpointerenter=on;li.addEventListener('focusin',on)});

const show=()=>{const h=location.hash.slice(1);if(h==='main'){$('main').focus();return}
 const p=J.find(p=>slug(p)===h),v=p?'project':V[h]&&h!=='project'?h:'home',first=!seen;seen=1;
 tag.n=0;$('main').innerHTML=V[v](p);document.title=v==='home'?`${P.fullName} | Portfolio`:`${p?p.title:v[0].toUpperCase()+v.slice(1)} | ${P.fullName}`;
 const cur=p?'work':v==='certificates'?'about':v;document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('nav').classList.remove('show');$('menu').setAttribute('aria-expanded',false);
 if(v==='work')list();bench();matrix();deck();
 if(!first){scrollTo(0,0);$('main').focus({preventScroll:true});$('wipe').classList.remove('go1');void $('wipe').offsetWidth;$('wipe').classList.add('go1')}
 document.querySelectorAll('.rise,.open,.up').forEach(e=>io.observe(e))};

document.addEventListener('click',e=>{const f=e.target.closest('[data-f]'),c=e.target.closest('[data-c]');
 if(f){filter=f.dataset.f;document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',b===f));list()}
 if(c){const z=Z[c.dataset.c];if(z.file){$('big').src=url(z.file).replace(/&amp;/g,'&');$('big').alt=z.title;$('box').showModal()}}
 if(e.target.id==='copy')navigator.clipboard?.writeText(P.email).then(()=>e.target.textContent='COPIED',()=>e.target.textContent='SELECT IT ABOVE');
 if(e.target.id==='box'||e.target.id==='close')$('box').close()});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;list()}});
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('show'));
addEventListener('scroll',()=>{const i=document.querySelector('[data-drift]');if(i&&!calm&&scrollY<900)i.style.transform=`translateY(${scrollY*.03}px)`},{passive:true});

Portfolio.load().then(site=>{P=site.profile;J=site.projects;Z=site.certificates;
 document.documentElement.classList.add('js');$('logo').textContent=P.name.toUpperCase()+'.';
 $('nav').innerHTML=['work','about','contact'].map((x,i)=>`<a href="#${x}"><small><span>${pad(i+1)} /</span><span class="roll"><b>→</b><b>↗</b></span></small>${x}</a>`).join('');
 $('foot').innerHTML=`<section class="wrap"><div class="tag"><span>Get in touch</span></div><div class="touch"><h2>${rise('Got an idea?')}${rise("Let's build.",.08)}</h2><div><p>For a project, a question or an opportunity, send me a message.</p>${btn('#contact','CONTACT ME')}</div></div><div class="foot">${link('#work','Work')}${link('#about','About')}${link('#contact','Contact')}${P.github?link(url(P.github),'GitHub'):''}</div></section><div class="giant"><div class="rise" style="--n:${P.name.length+.6}"><span>${esc(P.name)}.</span></div></div>`;
 addEventListener('hashchange',show);addEventListener('resize',leds);show();
}).catch(e=>{console.error(e);$('main').innerHTML='<p class="wrap" style="padding:60px 0">The content could not load. Refresh the page to try again.</p>'});
}
