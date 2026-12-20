const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad = n => String(n).padStart(2,'0');
const icon = (name,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const slug = text => text.toLowerCase().replace(/[^\w -]/g,'').replaceAll(' ','-');
const phaseData = [
  ['Understanding LLMs','Tokens, inference, APIs, prompting and embeddings.'],
  ['Giving models knowledge','Retrieval, chunking, reranking and knowledge graphs.'],
  ['Giving models capabilities','Tools, agent loops, memory, harnesses and guardrails.'],
  ['Engineering reliable systems','Evaluations, tracing, optimization and coding agents.'],
  ['Independent exploration','Multi-agent systems, fine-tuning and local inference.']
];
const lessons=[], phases=phaseData.map(([title,desc],i)=>({title,desc,n:i+1,lessons:[]}));
const pages={}, routes={};
for(const [path,source] of Object.entries(course)) {
  const [folder,sub,file]=path.split('/');
  const phase=Number(folder.slice(0,2))||0, num=file?parseInt(sub):0;
  let kind=phase?(num?'lesson':sub==='README.md'?'phase':sub.split('.')[0]):path==='index.md'?'reference':path==='glossary.md'?'glossary':path.startsWith('tutor')?'import':'dev';
  const id=kind+(num||phase?'/'+(num||phase):'');
  let title=source.match(/^# (.+)/m)[1].replace('MCP · Model Context Protocol','Model Context Protocol').replace(/^Agents$/,'Agents and the agentic loop');
  // Keep the link text in search results without indexing Markdown destinations.
  const searchText=source.replace(/\[([^\]\n]+)\]\((?:[^()\n]|\([^()\n]*\))*\)/g,'$1');
  const doc={path,source,searchText,phase,num,title,id,kind,minutes:Math.ceil(source.split(/\s+/).length/175)};
  routes[path]=id;
  pages[id]=doc;
  if(num){lessons[num-1]=doc; phases[phase-1].lessons.push(doc)}
}
const storageKey='ai-fieldnotes-v1:'+location.pathname;
let state={done:[],saved:[],checks:{},quizzes:{},last:0,seenIntro:false};
try {Object.assign(state,JSON.parse(localStorage.getItem(storageKey)))} catch {}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{notify('Progress is available for this session only.')}}
let toastTimer;
function notify(msg){
  $('#toast').textContent=msg; $('#toast').classList.add('visible');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2400);
}
const current=()=>location.hash.slice(1).split('~')[0]||'overview';
const btn=(label,url,cls='primary',sym='arrow-right')=>`<a href="#${url}" class="btn ${cls}">${label} ${icon(sym,17)}</a>`;
const phaseCount=p=>p.lessons.filter(d=>state.done.includes(d.num)).length;
const tag=n=>`<span class="phase-label">Phase ${pad(n)}</span>`;
const navItems={overview:'Overview',lessons:'Lessons',practice:'Practice',projects:'Projects',tutor:'AI Tutor'};
const GITHUB_URL='https://github.com/CptChangotra/CptAI';
const githubIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>';
const vcBadge='<span class="vc-mark" aria-hidden="true">VC</span>';
function header(id){
  const active=({phase:'lessons',lesson:'lessons',exercises:'practice',quiz:'practice',challenges:'projects',import:'tutor',dev:'tutor',reference:'overview',glossary:'overview'})[id.split('/')[0]]||id;
  const brand='<a class="brand" href="#overview"><img src="assets/mark.svg" alt="" width="33" height="33">CptAI</a>';
  const ghBtn=GITHUB_URL
    ? `<a class="tool" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository" title="GitHub">${githubIcon}</a>`
    : `<button class="tool" type="button" data-action="github-pending" aria-label="GitHub repository (link coming soon)" title="GitHub (link coming soon)">${githubIcon}</button>`;
  const siteBtn=`<a class="tool" href="https://cptchangotra.github.io" target="_blank" rel="noopener noreferrer" aria-label="Vaasu Changotra's website" title="cptchangotra.github.io">${vcBadge}</a>`;
  $('#header').innerHTML=`<div class="top wrap">${brand}
    <nav id="nav" aria-label="Main">${Object.entries(navItems).map(([k,v])=>`<a ${active===k?'aria-current="page"':''} href="#${k}">${k==='tutor'?icon('sparkles',16):''}${v}</a>`).join('')}</nav>
    <div class="actions"><button class="search-open" data-action="search" aria-label="Search course">${icon('search',17)}<span>Search notes</span><kbd>${/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
    <button class="tool" aria-label="Toggle dark mode" data-action="theme">${icon(document.documentElement.dataset.theme==='dark'?'sun':'moon',20)}</button>
    ${ghBtn}${siteBtn}
    <button class="tool mobile" aria-label="Open navigation" aria-expanded="false" aria-controls="nav" data-action="menu">${icon('menu',22)}</button></div></div>`;
  $('footer').innerHTML=`<div class="wrap foot"><span><i class="prompt-glyph">❯</i> exit · © 2026 <a href="https://cptchangotra.github.io" target="_blank" rel="noopener noreferrer">Vaasu Changotra</a></span><a href="#reference">Course index</a><a href="#tutor">Tutor kit</a><button data-action="top">Back to top ↑</button></div>`;
}
const termBar=(title,end='')=>`<div class="tb"><i></i><i></i><i></i><span class="tb-title">${title}</span>${end?`<span class="tb-end">${end}</span>`:''}</div>`;
let rvObserver,rvPending=[],stopScrollWatch;
function skipTyping(){
  stopScrollWatch?.();
  const home=$('.home.is-typing');
  if(!home)return;
  home.classList.remove('is-typing');
  home.classList.add('is-ready','intro-done');
  $('#header').classList.remove('home-typing');
  initReveals();
}
function watchForScroll(){
  const events=['scroll','wheel','touchmove','keydown'];
  const go=e=>{
    if(e.type==='scroll'&&window.scrollY<3)return;
    if(e.type==='keydown'&&($('#searchBox').open||!['ArrowDown','PageDown',' ','End','j'].includes(e.key)))return;
    skipTyping();
  };
  stopScrollWatch=()=>{events.forEach(n=>window.removeEventListener(n,go));stopScrollWatch=null};
  events.forEach(n=>window.addEventListener(n,go,{passive:true}));
}
function revealAt(target,delay){
  const id=setTimeout(()=>{target.classList.add('in');rvPending=rvPending.filter(x=>x!==id)},delay);
  rvPending.push(id);
}
function initReveals(){
  rvObserver?.disconnect();
  const late=$$('.rv.late');
  const items=$$('.rv:not(.late)');
  if(late.length&&items[0]){
    const first=items[0],open=()=>late.forEach(el=>el.classList.add('in'));
    let done=false;const once=()=>{if(!done){done=true;requestAnimationFrame(open)}};
    first.addEventListener('transitionend',once,{once:true});
  }
  if(!items.length)return;
  if(['lessons','practice','projects'].includes(current())){
    requestAnimationFrame(()=>requestAnimationFrame(()=>items.forEach(el=>el.classList.add('in'))));
    return;
  }
  const vh=window.innerHeight||800;
  if(!('IntersectionObserver' in window)){
    items.forEach(el=>el.classList.add('in'));return;
  }
  const home=Boolean($('.home')||$('#startTopic'));
  const step=$('.home')?150:130;
  let nextAt=0;
  rvObserver=new IntersectionObserver(entries=>{
    if(home){
      entries.filter(e=>e.isIntersecting).sort((a,b)=>a.target.compareDocumentPosition(b.target)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1).forEach(({target})=>{
        rvObserver.unobserve(target);
        const now=performance.now(),at=Math.max(now,nextAt);nextAt=at+step;
        revealAt(target,at-now);
      });
      return;
    }
    let batch=0;
    for(const entry of entries){
      if(entry.isIntersecting){
        const el=entry.target;
        el.style.transitionDelay=Math.min(batch*65,1200)+'ms';el.addEventListener('transitionend',()=>{el.style.transitionDelay=''},{once:true});
        el.classList.add('in');
        rvObserver.unobserve(el);
        batch++;
      }
    }
  },{threshold:0.2,rootMargin:'0px 0px -80px 0px'});
  items.forEach(el=>{
    const top=el.getBoundingClientRect().top;
    if(top<vh*0.98&&!home){
      el.style.transitionDelay='0ms';
      el.classList.add('in');
    }else rvObserver.observe(el);
  });
}
const progress=()=>`<div class="progress"><span>${state.done.length} of 20 lessons complete</span><progress max="20" value="${state.done.length}" aria-label="Lessons completed"></progress></div>`;
let introPlayed=false;
function overview(){
  const fresh=!state.last&&!state.done.length&&!state.seenIntro;
  let next=state.last&&!state.done.includes(state.last)?state.last:lessons.find(d=>!state.done.includes(d.num))?.num;
  const heroTarget=fresh?'reference':(next?'lesson/'+next:'lessons');
  const letters=(text,start=0)=>Array.from(text,(char,index)=>`<span class="hero-char" style="--char-delay:${((start+index)*.07).toFixed(2)}s">${char}</span>`).join('');
  const subText='Learn how language models work, build your own agents, and test them against real engineering problems.';
  const subChars=Array.from(subText,(char,index)=>`<span class="hero-char${index===subText.length-1?' hero-char-last':''}" style="--char-delay:${(.7+index*.012).toFixed(3)}s">${char}</span>`).join('');
  const replay=introPlayed;introPlayed=true;
  const rvc=replay?'':' rv';
  return `<div class="wrap home ${replay?'is-ready intro-done':'is-typing'}">
    <section class="hero"><div class="hero-copy">
      <div class="pr"><i>❯</i> whoami</div>
      <h1 aria-label="CaptainAI"><span class="hero-word hero-word-first" aria-hidden="true">${letters('Captain')}</span><em class="hero-word hero-word-last" aria-hidden="true">${letters('AI',7)}</em><span class="cur" aria-hidden="true"></span></h1>
      <p class="hero-sub" aria-label="${subText}"><span aria-hidden="true">${subChars}</span></p>
      <div class="hero-controls">${btn(!next?'Review lessons':state.last||state.done.length||state.seenIntro?'Continue learning':'Start learning',heroTarget,'primary'+rvc)}${btn('Setup your tutor','tutor','gold'+rvc,'sparkles')}</div>
    </div>${heroArt()}</section>
    <section class="roadmap"><div class="roadmap-head pr rv"><i>❯</i> cat roadmap.md</div><div class="section-title rv"><h2><b>01</b>course_roadmap</h2>${progress()}</div>
    <div class="cards">${phases.map(p=>`<a class="phase-card rv tone-${p.n}" href="#phase/${p.n}">
      <div class="card-top">${tag(p.n)}${phaseArt(p.n)}</div>
      <h3>${p.title}</h3><p>${p.desc}</p>
      <div class="card-bottom">${icon('book-open',16)} ${p.lessons.length} lessons <i></i>${phaseCount(p)?phaseCount(p)+' complete':'3 projects'}${icon('arrow-right',18)}</div>
    </a>`).join('')}
    <a class="phase-card rv tone-6" href="#tutor"><div class="card-top"><span class="phase-label">${icon('sparkles',14)} AI Tutor</span>${phaseArt(6)}</div>
    <h3>Study with a tutor</h3><p>Bring the course into your chatbot for guided practice and oral exams.</p>
    <div class="card-bottom">Get the tutor kit ${icon('arrow-right',18)}</div></a></div>
    </section></div>`;
}
function intro(label,title,body){return `<div class="intro"><div class="pr"><i>❯</i> ${label}</div><h1>${title}</h1><p>${body}</p></div>`}
function lessonRow(d) {
  const done=state.done.includes(d.num);
  return `<a class="lesson-row" href="#${d.id}"><span class="mono">${pad(d.num)}</span><strong>${d.title}</strong>
    ${state.saved.includes(d.num)?icon('bookmark',16):''}<small>${d.minutes} min</small>${done?'<span class="complete">'+icon('circle-check',20)+'</span>':icon('chevron-right',18)}</a>`;
}
function groups(view,p){
  const score=state.quizzes[p.n]?.scores||[];
  const result=score.length===5?score.reduce((a,b)=>a+b,0)+'/10':score.length?'Resume quiz':'5 questions';
  let projectDoc=pages['challenges/'+p.n];
  const projects=[...projectDoc.source.matchAll(/^## (\d)\. (.+)$/gm)];
  let rows=p.lessons.map(lessonRow).join('');
  if(view==='practice') rows=`<a class="lesson-row" href="#exercises/${p.n}">${icon('pen-line')}<strong>Exercises</strong><small>${(pages['exercises/'+p.n].source.match(/^## \d+\. /gm)||[]).length} exercises</small>${icon('arrow-right')}</a>
    <a class="lesson-row" href="#quiz/${p.n}">${icon('graduation-cap')}<strong>Phase quiz</strong><small>${result}</small>${icon('arrow-right')}</a>`;
  if(view==='projects')rows=projects.map(([,i,title])=>`<a class="lesson-row" href="#challenges/${p.n}~${slug(i+'. '+title)}">${icon('square-terminal')}<strong>${title}</strong><small>${[0,1,2].filter(j=>state.checks[projectDoc.id+'-'+((i-1)*3+j)]).length}/3 checks</small>${icon('arrow-right')}</a>`).join('');
  return `<section class="group rv tone-${p.n}"><div class="group-title">${tag(p.n)}<h2><a href="#phase/${p.n}">${p.title}</a></h2></div>${rows}</section>`;
}
function phaseZeroGroup(){
  const ref=pages.reference;
  if(!ref)return '';
  return `<section class="group rv tone-0"><div class="group-title"><span class="phase-label">Phase 00</span><h2><a href="#reference">Start here</a></h2></div>
    <a class="lesson-row" href="#reference"><span class="mono">00</span><strong>How this course works &amp; AI tutor setup</strong><small>${ref.minutes} min</small>${state.seenIntro?'<span class="complete">'+icon('circle-check',20)+'</span>':icon('chevron-right',18)}</a></section>`;
}
function catalog(view){
  const [label,title,desc]={
    lessons:['ls lessons/','All lessons','Follow the five phases in order or jump to the question you need to answer.'],
    practice:['ls practice/','Practice','Try an exercise, then take a five-question quiz. Compare your reasoning with the worked answers.'],
    projects:['ls projects/','Project challenges','Build independently. Each challenge has three acceptance checks and a stretch goal.']
  }[view];
  const saved=lessons.filter(d=>state.saved.includes(d.num));
  return `<div class="wrap compact">${intro(label,title,desc)}
    ${view==='lessons'?progress()+(saved.length?'<section class="group rv"><div class="group-title"><h2>Bookmarked</h2></div>'+saved.map(lessonRow).join('')+'</section>':'')+phaseZeroGroup():''}
    ${phases.map(p=>groups(view,p)).join('')}</div>`;
}
function tutor(){
  const html=`<div class="wrap compact">${intro('cat tutor_kit.md','Your AI tutor','Use the entire course in a chatbot you choose. The tutor asks one question at a time, challenges your reasoning and adapts to your answers.')}
    <section class="kit tone-1"><div class="kit-top">${phaseArt(6)}<h2>1. Download the course</h2>
    <p>Attach this file to a new chat. It includes all 20 lessons, quizzes, exercise sheets, projects and tutoring instructions.</p>
    <a class="btn primary" download href="downloads/AI-Engineering-Tutor.md">${icon('download')} Download Markdown</a></div>
    <h2>2. Start the conversation</h2>
    <p>Pick a starting point. Copy the prompt into your chatbot with the attachment.</p>
    <select aria-label="Tutor starting point" id="startTopic">${lessons.map(d=>`<option value="${d.num}" ${d.num===state.last?'selected':''}>${pad(d.num)} · ${d.title}</option>`).join('')}</select>
    <div class="prompt"><p id="prompt"></p><button class="btn secondary" data-action="prompt">${icon('copy',16)} Copy prompt</button></div>
    <p>Ask for a checkpoint before ending the session. Paste it into a new chat to resume. Chatbot sessions and this site's local progress are separate.</p></section>
    <h2>Other ways to import</h2>
    ${[['ai-engineering-tutor.zip','Installable Agent Skill'],['phase-uploads.zip','Five smaller phase uploads'],['sheets/latex-sources.zip','Exercise sheets, LaTeX sources'],['instructions.md','Custom instructions']].map(([f,t])=>`<a class="lesson-row" download href="downloads/${f}">${icon('file-text')}<strong>${t}</strong>${icon('download')}</a>`).join('')}
    <a class="lesson-row" href="#import">Read the import guide ${icon('arrow-right')}</a></div>`;
  return html.replace('<div class="intro">','<div class="intro rv">').replace('<section class="kit tone-1">','<section class="kit tone-1 rv late">').replace(/<h2>(2\.|Other)/g,'<h2 class="rv late">$1').replace('<select ','<select class="rv late" ').replace('<div class="prompt">','<div class="prompt rv late">').replace(/<a class="lesson-row"/g,'<a class="lesson-row rv late"').replace(/<p>(Pick a starting|Ask for a checkpoint)/g,'<p class="rv late">$1');
}
function updatePrompt(){
  const n=Number($('#startTopic').value);
  $('#prompt').textContent=`Follow the AI Engineering Tutor instructions in my attachment. Start at Topic ${pad(n)}, ${lessons[n-1].title}. Grill me one question at a time. Wait for my answer, challenge my assumptions and let me write the code myself.`;
}
function convertLinks(container,doc){
  container.querySelectorAll('a[href]').forEach(a=>{
    const ref=a.getAttribute('href');
    if(/^https?:/.test(ref)){a.target='_blank';a.rel='noopener noreferrer';return}
    const url=new URL(ref,'https://course.local/'+doc.path);
    const path=decodeURI(url.pathname.slice(1));
    if(routes[path]) a.href='#'+routes[path]+(url.hash?'~'+url.hash.slice(1):'');
    else if(path.startsWith('tutor/')){a.href='downloads/'+path.slice(6);a.download=''}
    else if(path.startsWith('frontend/downloads/')){a.href=path.slice(9);a.target='_blank';a.rel='noopener noreferrer'}
    else if(path.startsWith('starters/')||path.startsWith('exercise-sheets')){a.href=GITHUB_URL+'/blob/main/'+path;a.target='_blank';a.rel='noopener noreferrer'}
  });
}
function displayMarkdown(doc,body) {
  const box=document.createElement('div');
  // Only render the bundled course. Local quiz responses never enter the Markdown parser.
  box.innerHTML=marked.parse(body.replace(/\$\$\n([\s\S]*?)\n\$\$/g,(_,formula)=>formula.startsWith('W')?
    '<div class="math">W′ = W + BA</div>':'<div class="math"><span>cos(q, d) = </span><span class="fraction"><span>q · d</span><span>‖q‖₂ ‖d‖₂</span></span></div>'));
  convertLinks(box,doc);
  box.querySelectorAll('h2,h3').forEach(h=>{
    h.id=slug(h.textContent);
    h.innerHTML=`<a class="heading" href="#${doc.id}~${h.id}">${h.innerHTML}</a>`;
  });
  box.querySelectorAll('table').forEach(t=>{
    let wrap=document.createElement('div'); wrap.className='table-wrap'; t.replaceWith(wrap);wrap.append(t);
  });
  box.querySelectorAll('p').forEach(p=>{
    if(p.children.length!==1||p.childNodes.length!==1)return;
    const a=p.firstElementChild;
    if(!a||a.tagName!=='A')return;
    const href=a.getAttribute('href')||'';
    const m=href.match(/^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/);
    if(!m)return;
    const vid=m[1],raw=a.textContent.trim();
    const parts=raw.match(/^(.+?)\s*\(([^()]+)\)$/);
    const title=parts?parts[1].trim():raw;
    const channel=parts?parts[2].trim():'YouTube';
    const fig=document.createElement('figure');
    fig.className='yt-card';
    fig.innerHTML=`${termBar('video · '+esc(channel),`<a class="yt-ext" href="${esc(href)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>`)}<a class="yt-stage" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="Watch on YouTube: ${esc(title)}"><img class="yt-thumb" src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="yt-scrim" aria-hidden="true"></span><span class="yt-play" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span><span class="yt-meta"><strong>${esc(title)}</strong><small>${esc(channel)} · opens on YouTube ↗</small></span></a>`;
    p.replaceWith(fig);
  });
  box.querySelectorAll('.yt-card').forEach(card=>{
    if(card.parentElement.classList.contains('yt-grid'))return;
    const next=card.nextElementSibling;
    if(!next||!next.classList.contains('yt-card'))return;
    const grid=document.createElement('div');
    grid.className='yt-grid';
    card.before(grid);
    let cur=card;
    while(cur&&cur.classList.contains('yt-card')){
      const after=cur.nextElementSibling;
      grid.append(cur);
      cur=after;
    }
  });
  box.querySelectorAll('pre').forEach(pre=>{
    const code=pre.querySelector('code');
    const lang=code.className.replace('language-','');
    if(lang==='mermaid'){
      const raw=code.textContent.trim();
      const kind=raw.split(/\s+/)[0]||'diagram';
      const title=raw.match(/^\s*accTitle:\s*(.+)$/m)?.[1]?.trim();
      const fig=document.createElement('figure');
      fig.className='diagram';
      fig.innerHTML=`${termBar('diagram · '+esc(kind))}<div class="diagram-graph" data-source="${esc(raw)}" aria-label="${esc(title||'Architecture diagram')}"></div>${title?`<figcaption>${esc(title)}</figcaption>`:''}`;
      pre.replaceWith(fig);
      return;
    }
    pre.insertAdjacentHTML('beforebegin',`<div class="codehead"><span class="code-lang"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${lang||'shell'}</span><button data-action="code">${icon('copy',14)} Copy</button></div>`);
  });
  box.querySelectorAll('input[type="checkbox"]').forEach((input,i)=>{
    const key=doc.id+'-'+i;
    input.removeAttribute('disabled');input.dataset.check=key;
    if(state.checks[key])input.setAttribute('checked','');
    input.setAttribute('aria-label',input.parentElement.textContent.trim());
  });
  box.querySelectorAll('details').forEach(d=>{
    if(d.querySelector('summary')?.textContent.includes('Worked answers')&&doc.num) d.className='answers';
  });
  if(doc.num){
    const first=[...box.querySelectorAll('p')].find(p=>p.textContent.startsWith('Predict first')); if(first) first.className='predict';
    // With `after`, a lab closes the section that explains it. Otherwise it opens the lesson.
    const after=labs[doc.num]?.after;
    const heads=[...box.querySelectorAll('h2')],at=heads.findIndex(h=>h.id===after);
    const target=heads[at<0?0:at+1];
    if(target&&labs[doc.num])target.insertAdjacentHTML(at<0?'afterend':'beforebegin',labMarkup(doc.num));
  }
  return box.innerHTML;
}
function sidebar(doc) {
  const isRef=doc.kind==='reference';
  return `<aside class="sidebar"><a class="back" href="#lessons">${icon('arrow-left',15)} All lessons</a>${progress()}
    <details ${isRef?'open':''}><summary><span>00</span>Start here${icon('chevron-down',14)}</summary>
      <a href="#reference" ${isRef?'aria-current="page"':''}>${state.seenIntro?icon('circle-check',14):'<span>00</span>'}Overview &amp; tutor setup</a>
      <a href="#glossary" ${doc.kind==='glossary'?'aria-current="page"':''}><span>Az</span>Glossary</a></details>
    ${phases.map(p=>`<details ${p.n===doc.phase?'open':''}><summary><span>${pad(p.n)}</span>${p.title}${icon('chevron-down',14)}</summary>
      ${p.lessons.map(d=>`<a href="#${d.id}" ${d.id===doc.id?'aria-current="page"':''}>${state.done.includes(d.num)?icon('circle-check',14):'<span>'+pad(d.num)+'</span>'}${d.title}</a>`).join('')}
      <div class="side-links">${['exercises','quiz','challenges'].map((k,i)=>`<a class="${doc.kind===k&&doc.phase===p.n?'active':''}" href="#${k}/${p.n}">${['Exercises','Quiz','Projects'][i]}</a>`).join('')}</div></details>`).join('')}</aside>`;
}
function reader(doc){
  const n=doc.num,p=phases[doc.phase-1], saved=state.saved.includes(n), isRef=doc.kind==='reference';
  const title=n?doc.title:doc.kind==='phase'?p.title:doc.title;
  const text=doc.source.replace(/^---\n[\s\S]+?\n---\n/,'').replace(/^\s*# [^\n]+\n/,'').split('\n---\n\n←')[0].split('\n---\n\n[Phase overview]')[0];
  const next=p&&p.lessons.at(-1).num===n?'exercises/'+p.n:'lesson/'+(n+1);
  let body=doc.kind==='quiz'?'<div id="quiz"></div>':displayMarkdown(doc,text);
  if(doc.kind==='phase'){
    const [opening,rest]=text.split('## Topics in order');
    body=displayMarkdown(doc,opening)+p.lessons.map(lessonRow).join('')+displayMarkdown(doc,'## Practice'+rest.split('## Practice')[1]);
  }
  const endBar=n
    ? `<div class="end"><button class="btn secondary" data-action="complete">${icon(state.done.includes(n)?'circle-check':'circle',17)} ${state.done.includes(n)?'Completed':'Mark complete'}</button>${btn(next.startsWith('lesson')?'Next lesson':'Try exercises',next)}</div>`
    : isRef ? `<div class="end"><span></span>${btn('Start Lesson 01','lesson/1')}</div>` : '';
  return `<div class="reading wrap ${p?'tone-'+p.n:isRef?'tone-0':''} ${doc.kind==='phase'?'phase-opening':''}">${sidebar(doc)}
    <div class="chapter"><div class="meta">${p?`<a href="#phase/${p.n}">${tag(p.n)}</a>`:isRef?`<span class="phase-label">Phase 00</span><span>Section 0 · ${doc.minutes} min read</span>`:'<span class="pr"><i>❯</i> cat notes.md</span>'}${n?`<span>Lesson ${pad(n)} · ${doc.minutes} min read</span><button class="tool save ${saved?'active':''}" data-action="bookmark" aria-label="${saved?'Remove bookmark':'Bookmark lesson'}" aria-pressed="${saved}">${icon(saved?'bookmark-check':'bookmark',21)}</button>`:''}</div>
    <h1>${n?`<span class="chapter-num">${pad(n)}</span>`:isRef?`<span class="chapter-num">00</span>`:''}${title}</h1><article>${body}</article>${endBar}</div>
    <aside class="toc"></aside></div>`;
}
function quiz(doc){
  const q=state.quizzes[doc.phase]??={answers:[],scores:[],revealed:false};
  const items=doc.source.split('<details>').map(block=>[...block.matchAll(/^\d+\. (.*)$/gm)].map(m=>marked.parseInline(m[1])));
  const [questions,answers]=items,i=q.scores.length;
  const score=q.scores.reduce((a,b)=>a+b,0);
  const reset='<button class="quiet" data-action="restart">'+icon('rotate-ccw',14)+' Restart quiz</button>';
  $('#quiz').innerHTML=i===5?
    `<div class="quiz-card">${termBar(`quiz_phase_${pad(doc.phase)}.sh`,'complete')}<div class="quiz-body"><div class="eyebrow">Quiz complete</div><h2>${score} / 10 points</h2><p>Review your answers below. Try changing one assumption for each missed point.</p>${questions.map((t,j)=>`<details><summary>${j+1}. ${t} (${q.scores[j]}/2)</summary><p>Your answer · ${esc(q.answers[j]||'—')}</p><p><strong>Worked answer</strong> · ${answers[j]}</p></details>`).join('')}${reset} ${btn('Try a project','challenges/'+doc.phase)}</div></div>`:
    `<div class="quiz-card">${termBar(`quiz_phase_${pad(doc.phase)}.sh`,`${i+1}/5`)}<div class="quiz-body"><div class="quiz-top"><span>Question ${i+1} of 5</span><span>${score} points</span></div>
    <progress max="5" value="${i}"></progress><h2>${questions[i]}</h2>
    <textarea id="response" rows="4" placeholder="Write your answer and explain why…" aria-label="Your answer" ${q.revealed?'readonly':''}>${esc(q.answers[i]||'')}</textarea>
    ${q.revealed?`<div class="predict"><strong>Worked answer</strong><p>${answers[i]}</p></div><p>Score yourself. One point for the decision, one for the explanation.</p>
    <div class="grades">${['0 · Missed','1 · Partial','2 · Correct'].map((l,k)=>`<button class="btn secondary" data-grade="${k}">${l}</button>`).join('')}</div>`:'<button class="btn primary" data-action="reveal">Reveal answer '+icon('arrow-right')+'</button>'}</div></div>${reset}`;
  convertLinks($('#quiz'),doc);
}
function trackSection(){
  const links=$$('.toc a');
  if(!links.length)return;
  const headings=$$('article>h2[id]');
  const active=headings.findLastIndex(h=>h.getBoundingClientRect().top<=135);
  links.forEach((link,i)=>link.classList.toggle('reading-now',i===active));
}
window.addEventListener('scroll',trackSection,{passive:true});
let mermaidReady,diagramSeq=0,diagramRun=0;
function loadMermaid(){
  if(window.mermaid)return Promise.resolve(window.mermaid);
  return mermaidReady??=new Promise((resolve,reject)=>{
    const s=document.createElement('script');
    s.src='assets/mermaid.min.js';
    s.onload=()=>resolve(window.mermaid);
    s.onerror=()=>{mermaidReady=null;reject(new Error('Failed to load Mermaid'))};
    document.head.append(s);
  });
}
function mermaidConfig(){
  const dark=document.documentElement.dataset.theme==='dark';
  const ink=dark?'#f3ede9':'#120909';
  const body=dark?'#e2dcd8':'#2c191a';
  const paper=dark?'#0d0708':'#fff9f8';
  const soft=dark?'#260a0c':'#f4dede';
  const line=dark?'#d4a937':'#9e740b';
  const border=dark?'#e5383b':'#c81d22';
  const fill=dark?'#3a0e11':'#fae3e4';
  return {
    startOnLoad:false,
    securityLevel:'strict',
    theme:'base',
    fontFamily:'DM, system-ui, sans-serif',
    themeVariables:{
      darkMode:dark,
      background:'transparent',
      fontFamily:'DM, system-ui, sans-serif',
      fontSize:'14px',
      primaryColor:fill,
      primaryTextColor:ink,
      primaryBorderColor:border,
      secondaryColor:soft,
      secondaryTextColor:body,
      secondaryBorderColor:dark?'#7f1d1f':'#d99a9b',
      tertiaryColor:dark?'#180607':'#fbf2f1',
      tertiaryTextColor:ink,
      tertiaryBorderColor:dark?'#7f1d1f':'#dfb5b6',
      lineColor:line,
      textColor:ink,
      mainBkg:fill,
      nodeBorder:border,
      clusterBkg:soft,
      clusterBorder:dark?'#7f1d1f':'#dfb5b6',
      edgeLabelBackground:paper,
      actorBkg:fill,
      actorBorder:border,
      actorTextColor:ink,
      actorLineColor:dark?'#7f1d1f':'#d4a5a6',
      signalColor:line,
      signalTextColor:ink,
      labelBoxBkgColor:soft,
      labelBoxBorderColor:dark?'#7f1d1f':'#dfb5b6',
      labelTextColor:ink,
      loopTextColor:dark?'#d4a937':'#9e740b',
      noteBkgColor:dark?'#1a1206':'#fdf4d8',
      noteBorderColor:dark?'#d4a937':'#9e740b',
      noteTextColor:ink,
      activationBkgColor:dark?'#4d1316':'#f7d0d2',
      activationBorderColor:border,
      labelColor:ink,
      transitionColor:line,
      altBackground:dark?'#190809':'#f8ebeb',
      gridColor:dark?'#521518':'#e5c2c3',
      sectionBkgColor:dark?'#260a0c':'#f9e6e6',
      altSectionBkgColor:dark?'#140607':'#fff9f8',
      sectionBkgColor2:dark?'#260a0c':'#f9e6e6',
      taskBkgColor:dark?'#e5383b':'#c81d22',
      taskBorderColor:dark?'#d4a937':'#9e740b',
      taskTextColor:dark?'#0a0a0a':'#ffffff',
      taskTextLightColor:dark?'#0a0a0a':'#ffffff',
      taskTextDarkColor:ink,
      taskTextOutsideColor:body,
      activeTaskBkgColor:dark?'#d4a937':'#9e740b',
      activeTaskBorderColor:dark?'#e5383b':'#c81d22'
    },
    flowchart:{htmlLabels:true,curve:'basis',padding:10,nodeSpacing:36,rankSpacing:40,useMaxWidth:true},
    sequence:{actorMargin:40,messageMargin:30,boxMargin:10,mirrorActors:false,useMaxWidth:true},
    state:{useMaxWidth:true},
    gantt:{useMaxWidth:true,topPadding:40,leftPadding:72,barHeight:28,barGap:8,sectionFontSize:14,fontSize:14}
  };
}
async function renderDiagrams(){
  const slots=$$('.diagram-graph[data-source]');
  if(!slots.length)return;
  const run=++diagramRun;
  try{
    await document.fonts.ready;
    const lib=await loadMermaid();
    if(run!==diagramRun)return;
    lib.initialize(mermaidConfig());
    for(const slot of slots){
      if(run!==diagramRun)return;
      const src=slot.dataset.source;
      const id='fn-diagram-'+(++diagramSeq);
      try{
        const {svg}=await lib.render(id,src);
        if(run!==diagramRun)return;
        slot.innerHTML=svg;
        slot.classList.remove('diagram-error');
      }catch{
        document.getElementById('d'+id)?.remove();
        slot.classList.add('diagram-error');
        slot.innerHTML=`<pre><code>${esc(src)}</code></pre>`;
      }
    }
  }catch{
    if(run!==diagramRun)return;
    for(const slot of slots){
      slot.classList.add('diagram-error');
      slot.innerHTML=`<pre><code>${esc(slot.dataset.source)}</code></pre>`;
    }
  }
}
function render(){
  const id=current(), doc=pages[id];
  stopScrollWatch?.();rvPending.forEach(clearTimeout);rvPending=[];
  header(id); document.title=(doc?.title||navItems[id]||'CaptainAI')+' · CptAI';
  $('#content').innerHTML=doc?reader(doc):id==='tutor'?tutor():['lessons','projects','practice'].includes(id)?catalog(id):overview();

  if($('#quiz'))quiz(doc);
  if($('#startTopic'))updatePrompt();
  if(doc?.num){state.last=doc.num;save()}
  else if(doc?.kind==='reference'&&!state.seenIntro){state.seenIntro=true;save()}
  if($('.lab'))attachLab(doc.num);
  if($('.diagram-graph'))renderDiagrams();
  if(!$('.home')||$('.home.intro-done'))initReveals();
  $$('.hero-char').forEach(char=>char.addEventListener('animationend',()=>char.classList.add('is-typed'),{once:true}));
  const lastTitleChar=$$('.hero h1 .hero-char').at(-1);
  if(lastTitleChar)lastTitleChar.addEventListener('animationend',()=>$('.hero h1 .cur')?.classList.add('is-typed'),{once:true});
  if($('.home.is-typing'))watchForScroll();
  const finalChar=$('.hero-char-last');
  if(finalChar)finalChar.addEventListener('animationend',()=>{
    stopScrollWatch?.();
    $('.home.is-typing')?.classList.replace('is-typing','is-ready');
    $('#header').classList.remove('home-typing');initReveals();
  },{once:true});
  if($('.toc')){
    const sections=$$('article>h2[id]');
    if(sections.length)$('.toc').innerHTML='<div class="eyebrow">On this page</div>'+sections.map(h=>`<a href="#${doc.id}~${h.id}">${h.textContent}</a>`).join('');
  }
  const anchor=location.hash.split('~')[1];
  window.scrollTo(0,0);
  if(anchor)document.getElementById(anchor)?.scrollIntoView();
  $('#content').focus({preventScroll:true});
  trackSection();
}
let searchIndex=0;
function search(query){
  const words=query.trim().toLowerCase().split(/\s+/);
  const results=Object.values(pages).filter(p=>words.every(w=>(p.title+' '+p.searchText).toLowerCase().includes(w))).map(p=>{
    const title=p.title.toLowerCase();
    const weight=(p.num?4:0)+words.filter(w=>title.includes(w)).length*5+(title.startsWith(query.toLowerCase())?3:0);
    return {...p,weight};
  }).sort((a,b)=>b.weight-a.weight);
  searchIndex=0;
  $('#results').innerHTML=results.map((p,i)=>{
    const line=p.searchText.split('\n').find(l=>l.length>25&&!l.startsWith('#')&&words.every(w=>l.toLowerCase().includes(w)));
    return `<a class="${!i?'selected':''}" href="#${p.id}">${icon(p.num?'book-open':'file-text')}<span>${p.num?pad(p.num)+' · ':''}${p.title}<small>${esc(line?.replace(/[*#|`]/g,'').slice(0,140)||'Course material')}</small></span></a>`;
  }).join('')||'<p>No results. Try a topic or a shorter query.</p>';
  $('#results').scrollTop=0;
}
function openSearch(){
  const box=$('#searchBox');
  box.innerHTML=`${termBar('grep -i cptai','Esc to close')}<label><span class="prompt-glyph">❯</span><input type="search" placeholder="Search lessons, exercises and projects…" aria-label="Search notes"><button class="quiet" data-action="dismiss">Esc</button></label><div id="results"></div>`;
  search('');box.showModal();box.querySelector('input').focus();
}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);notify('Copied to clipboard')}
  catch{const tmp=document.createElement('textarea');tmp.value=text;document.body.append(tmp);tmp.select();const ok=document.execCommand('copy');tmp.remove();notify(ok?'Copied to clipboard':'Select the text to copy it.')}
}
function refreshQuiz(doc){save();quiz(doc);$('#quiz').scrollIntoView({block:'start'})}
document.addEventListener('click',e=>{
  const button=e.target.closest('button'), a=e.target.closest('a'),doc=pages[current()];
  if(a && a.getAttribute('href')==='#content'){e.preventDefault();$('#content').focus();return}
  if(a){
    $('#searchBox').close();$('#nav').classList.remove('open');
    $('[data-action=menu]').setAttribute('aria-expanded','false');
    if(a.hash===location.hash&&a.hash&&!a.target){
      e.preventDefault();const anchor=document.getElementById(a.hash.split('~')[1]);
      if(anchor)anchor.scrollIntoView();else window.scrollTo(0,0);
    }
  }
  if(e.target===$('#searchBox'))$('#searchBox').close();
  if(button?.hasAttribute('data-grade')){
    let q=state.quizzes[doc.phase];q.scores.push(+button.dataset.grade);q.revealed=false;refreshQuiz(doc);return;
  }
  const action=button?.dataset.action;
  if(action==='theme'){
    const root=document.documentElement;
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    try{localStorage.setItem('fieldnotes-theme',root.dataset.theme)}catch{}
    header(current());
    if($('.diagram-graph'))renderDiagrams();
  }
  if(action==='github-pending')notify('GitHub link coming soon.');
  if(action==='menu')button.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
  if(action==='top')window.scrollTo({top:0,behavior:'smooth'});
  if(action==='search')openSearch();
  if(action==='dismiss')$('#searchBox').close();
  if(action==='prompt')copyText($('#prompt').textContent);
  if(action==='code')copyText(button.parentElement.nextElementSibling.textContent);
  if(action==='bookmark'||action==='complete'){
    const key=action==='bookmark'?'saved':'done',n=doc.num;
    const add=!state[key].includes(n);
    state[key]=add?[...state[key],n]:state[key].filter(x=>x!==n);
    save();
    if(key==='saved'){
      button.classList.toggle('active',add);button.setAttribute('aria-pressed',add);
      button.setAttribute('aria-label',add?'Remove bookmark':'Bookmark lesson');button.innerHTML=icon(add?'bookmark-check':'bookmark',21);
      notify(add?'Saved to Lessons':'Bookmark removed');
    }else{
      button.innerHTML=icon(add?'circle-check':'circle',17)+(add?' Completed':' Mark complete');
      $('.sidebar').outerHTML=sidebar(doc);
      notify(add?'Lesson complete':'Lesson marked incomplete');
    }
  }
  if(action==='reveal'){state.quizzes[doc.phase].revealed=true;refreshQuiz(doc)}
  if(action==='restart'&&confirm('Clear this quiz’s answers and scores?')){delete state.quizzes[doc.phase];refreshQuiz(doc)}
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.closest('#searchBox'))search(el.value);
  if(el.id==='startTopic')updatePrompt();
  if(el.id==='response'){
    const q=state.quizzes[pages[current()].phase];q.answers[q.scores.length]=el.value;save();
  }
  if(el.dataset.check){state.checks[el.dataset.check]=el.checked;save()}
});
const vimSteps={h:[-80,0],j:[0,160],k:[0,-160],l:[80,0]};
const scrollBehavior=e=>e.repeat?'auto':'smooth';
let pendingG=false,pendingGTimer=null;
function clearPendingG(){pendingG=false;clearTimeout(pendingGTimer);pendingGTimer=null}
function findScrollTarget(start,dx,dy){
  let el=start?.nodeType===1?start:start?.parentElement;
  while(el&&el!==document.body&&el!==document.documentElement){
    const s=getComputedStyle(el);
    const canX=dx!==0&&/(auto|scroll)/.test(s.overflowX)&&(dx<0?el.scrollLeft>0:el.scrollLeft+el.clientWidth<el.scrollWidth-1);
    const canY=dy!==0&&/(auto|scroll)/.test(s.overflowY)&&(dy<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1);
    if(canX||canY)return el;
    el=el.parentElement;
  }
  return window;
}
function navigateLesson(dir){
  const doc=pages[current()];
  if(!doc)return false;
  if(doc.kind==='reference'&&dir===1){location.hash='#lesson/1';return true}
  if(!doc.num)return false;
  const target=doc.num+dir;
  if(dir===-1&&target===0){location.hash='#reference';return true}
  if(target>=1&&target<=lessons.length){location.hash='#lesson/'+target;return true}
  return false;
}
window.addEventListener('blur',clearPendingG);
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  const typing=Boolean(e.target?.isContentEditable||e.target?.closest?.('textarea,select,input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"])'));
  const mod=e.metaKey||e.ctrlKey||e.altKey;
  if(((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k')||(!typing&&!mod&&(e.key==='/'||e.key==='?'))){
    clearPendingG();
    e.preventDefault();if(!$('#searchBox').open)openSearch();return;
  }
  if(e.key==='Escape'){clearPendingG();$('#nav').classList.remove('open');$('[data-action=menu]').setAttribute('aria-expanded','false')}
  if(!$('#searchBox').open){
    if(typing){clearPendingG();return}
    if(e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&(e.key.toLowerCase()==='d'||e.key.toLowerCase()==='u')){
      clearPendingG();
      e.preventDefault();
      const half=Math.round(window.innerHeight/2);
      if(e.key.toLowerCase()==='d')skipTyping();
      window.scrollBy({top:e.key.toLowerCase()==='d'?half:-half,behavior:scrollBehavior(e)});
      return;
    }
    if(!mod&&!e.shiftKey&&e.key==='g'){
      if(pendingG){
        clearPendingG();
        e.preventDefault();
        window.scrollTo({top:0,behavior:scrollBehavior(e)});
      }else{
        pendingG=true;
        clearTimeout(pendingGTimer);
        pendingGTimer=setTimeout(clearPendingG,600);
      }
      return;
    }
    clearPendingG();
    if(!mod&&e.key==='G'){
      e.preventDefault();
      skipTyping();
      window.scrollTo({top:document.documentElement.scrollHeight,behavior:scrollBehavior(e)});
      return;
    }
    if(!mod&&(e.key==='['||e.key===']')){
      if(navigateLesson(e.key===']'?1:-1))e.preventDefault();
      return;
    }
    const delta=!mod&&!e.shiftKey&&vimSteps[e.key];
    if(delta){
      e.preventDefault();
      const [dx,dy]=delta;
      findScrollTarget(e.target,dx,dy).scrollBy({left:dx,top:dy,behavior:scrollBehavior(e)});
    }
    return;
  }
  clearPendingG();
  if(e.key==='Escape'){e.preventDefault();$('#searchBox').close();return}
  const list=$$('#results a');
  if(!list.length)return;
  if(e.key==='Enter'&&e.target?.matches?.('input')){e.preventDefault();list[searchIndex].click()}
  const move=e.key==='ArrowDown'||(!typing&&!mod&&!e.shiftKey&&e.key==='j')?1
    :e.key==='ArrowUp'||(!typing&&!mod&&!e.shiftKey&&e.key==='k')?-1:0;
  if(move){
    e.preventDefault();list[searchIndex].classList.remove('selected');
    searchIndex=(searchIndex+move+list.length)%list.length;
    list[searchIndex].classList.add('selected');list[searchIndex].scrollIntoView({block:'nearest'});
  }
});
window.addEventListener('hashchange',event=>{
  const [id,anchor]=location.hash.slice(1).split('~');
  if(anchor&&new URL(event.oldURL).hash.slice(1).split('~')[0]===id&&document.getElementById(anchor)){
    document.getElementById(anchor).scrollIntoView();
  }else render();
});
document.addEventListener('error',e=>{
  if(e.target?.classList?.contains('yt-thumb'))e.target.remove();
},true);
render();
