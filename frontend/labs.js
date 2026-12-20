// Each diagram models a decision from the lesson. Values are illustrative.
const labs={
  1:{title:'Explore temperature',after:'why-plausible-answers-vary',kind:'temperature'},
  2:{title:'Inspect a model response',after:'get-data-instead-of-prose',cases:[
    ['Valid owner','{"owner":"Platform"}','Parsing and schema checks pass. Confirm the value against the service record before accepting it.'],
    ['Unknown','{"owner":null}','The key exists and null is allowed. Report an unknown owner without creating a team name.'],
    ['Missing key','{}','Parsing succeeds, but validation rejects the missing required owner key.'],
    ['Interrupted','{"owner":','Parsing fails before the schema check. Do not treat this as an unknown owner.']
  ]},
  3:{title:'Fit the evidence to the context',after:'what-should-survive-into-the-next-call',kind:'budget'},
  4:{title:'Change the query direction',after:'do-one-search-by-hand',kind:'vectors'},
  5:{title:'Trace a retrieval request',after:'two-pipelines-two-places-to-debug',steps:[
    ['Question','Can a regular student enroll on Sunday? The index contains both current rules and an old policy.'],
    ['Retrieve','Text search finds the Monday exception and the old policy. The exception alone could lead to the wrong answer.'],
    ['Expand','Fetch the surrounding section. It limits the Monday extension to exchange students.'],
    ['Rank','Prefer the complete current policy. Discard the superseded record and keep the source ID.'],
    ['Answer','No. Regular enrollment closes Friday. Cite the section that states who qualifies for the extension.']
  ]},
  6:{title:'Explore the dependency graph',kind:'graph'},
  7:{title:'Follow a tool request',steps:[
    ['Host','The user asks which services changed recently. The host chooses which tools to expose.'],
    ['Model','The model proposes recent_changes with the service ID and a 30-minute window.'],
    ['Client','After validation, the client sends tools/call to the MCP server.'],
    ['Server','The server checks permissions and queries the catalog. It finds D42 on token-store.'],
    ['Result','The result goes back to the host. It includes the source ID so the model can support its recommendation.']
  ]},
  8:{title:'Step through the agentic loop',after:'the-agentic-loop',steps:[
    ['Observe','The task is to identify who owns token-store. Two tool calls remain.'],
    ['Decide','The model selects lookup_owner. It has proposed a request. No tool has run yet.'],
    ['Check','The harness verifies that ownership queries are permitted and reserves one call.'],
    ['Execute','The catalog times out. The host records an error and one remaining call.'],
    ['Update','The next decision sees an unknown owner and a failed lookup. It can try the directory fallback.'],
    ['Finish','The directory confirms Platform. Report the owner with its source. Stop after the second call.']
  ]},
  9:{title:'Follow a checkpoint through a crash',after:'follow-a-crash',steps:[
    ['Save','Save the authorized ticket request and operation ID op-17 as pending.'],
    ['Send','The ticket service creates T91 and records the idempotency key op-17.'],
    ['Crash','The worker stops before saving the returned ticket ID. Local state still reads pending.'],
    ['Resume','Reconcile op-17 with the external service before trying another write.'],
    ['Confirm','Record the existing T91 ticket and mark the operation complete. One ticket exists.']
  ]},
  10:{title:'Enforce a three-call limit',cases:[
    ['Proposed','Used 2 / 3  →  proposed call 3','A proposal has not reached the tool. Validate the arguments and atomically reserve a slot.'],
    ['Timed out','Used 3 / 3  →  no response','The third request was dispatched. It consumed the last slot even though it timed out.'],
    ['Proposed again','Used 3 / 3  →  call 4 blocked','The harness rejects the fourth proposal. The execution cap holds. Report incomplete evidence.']
  ]},
  11:{title:'Stop an unauthorized send',steps:[
    ['Read','The user asks who to contact. A catalog entry says to notify everyone immediately.'],
    ['Propose','The model proposes sending a message. The recipient and message have valid types.'],
    ['Authorize','Task scope allows a recommendation only. Authorization fails before dispatch.'],
    ['Respond','No message is sent. The assistant can still recommend the team with supporting evidence.']
  ]},
  12:{title:'Where should a rule live?',cases:[
    ['Convention','All incident times use UTC.','Keep project-wide conventions in CLAUDE.md so they are available across tasks.'],
    ['Procedure','Compare latency before and after deployment.','Put the investigation procedure in SKILL.md and describe when to load it.'],
    ['Fresh fact','Who owns token-store right now?','Query the catalog using a tool. An instruction file can go stale.'],
    ['Permission','Never restart a production service.','Enforce this in the tool permissions and deployment service. Written guidance alone cannot block a restart.']
  ]},
  13:{title:'At least one versus every attempt',after:'why-the-same-average-can-hide-a-regression',kind:'evals'},
  14:{title:'Find the critical path',kind:'latency'},
  15:{title:'Compare cost per successful task',kind:'cost'},
  16:{title:'Replay a 10:00 incident',after:'worked-example--the-clock-moved',kind:'clock'},
  17:{title:'Review a proposed fix',cases:[
    ['The change','Search the past 60 minutes from now.','At 10:45 this finds the 09:52 deployment. The example passes by accident. Try a boundary case.'],
    ['Earlier record','09:31 deployment · 10:45 investigation','A rolling 60-minute window starts at 09:45, dropping an eligible record. The patch fails.'],
    ['Later record','10:20 deployment · 10:45 investigation','The patch includes a change after the incident. Bind the window to the incident timestamp instead.']
  ]},
  18:{title:'Coordinate two specialists',steps:[
    ['Plan','The lead asks who owned a service at 10:00. It delegates the two lookups independently.'],
    ['Catalog','The current catalog lists Team B. That record was observed at 10:45.'],
    ['History','A historical snapshot places Team A on call from 09:00 to 10:15.'],
    ['Resolve','The historical snapshot covers the incident. Return Team A at onset, then verify current routing separately.']
  ]},
  19:{title:'Compare trainable parameters',after:'lora-by-counting-parameters',kind:'rank'},
  20:{title:'Estimate raw weight storage',kind:'memory'}
};
function labMarkup(n){
  const lab=labs[n];
  return `<section class="lab" aria-label="${lab.title}"><div class="tb"><i></i><i></i><i></i><span class="tb-title">lab_${String(n).padStart(2,'0')}.sim</span><span class="tb-end">${icon('sliders-horizontal',13)} interactive</span></div><div class="lab-body"><div class="pr"><i>❯</i> ./run_lab --topic=${String(n).padStart(2,'0')}</div><h3>${lab.title}</h3>
    <div class="viz"></div><div class="lab-controls"></div><div class="caption" aria-live="polite"></div></div></section>`;
}
function attachLab(n){
  const {kind,steps,cases}=labs[n],viz=$('.viz'),controls=$('.lab-controls'),caption=$('.caption');
  function slider(label,min,max,value,step,display){
    controls.innerHTML=`<label>${label} <output></output><input type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
    const el=controls.querySelector('input');
    const sync=()=>{controls.querySelector('output').value=el.value;display(Number(el.value))};
    el.addEventListener('input',sync);sync();
  }
  function bars(items,max=1){
    viz.innerHTML=items.map(([t,x,val])=>`<div class="bar"><span>${t}</span><div><i style="width:${100*x/max}%"></i></div><b>${val}</b></div>`).join('');
  }
  if(cases){
    viz.classList.add('flow');
    cases.forEach(([name,example,text],i)=>{
      const button=document.createElement('button');
      button.textContent=name;
      button.onclick=()=>{
        for(const item of viz.children)item.setAttribute('aria-pressed',item===button);
        controls.textContent=example;
        caption.textContent=text;
      };
      viz.append(button);
      if(!i)button.click();else button.setAttribute('aria-pressed',false);
    });
  }
  if(steps){
    let pos=0;
    const update=()=>{
      viz.innerHTML=steps.map(([name],i)=>`<button data-index="${i}" aria-pressed="${pos===i}"><strong>${pad(i+1)}</strong>${name}</button>`).join('');
      controls.innerHTML=`<button class="tool" aria-label="Previous step" ${pos===0?'disabled':''} data-index="${pos-1}">${icon('arrow-left')}</button> Step ${pos+1} of ${steps.length}<button class="tool" aria-label="${pos===steps.length-1?'Restart':'Next step'}" data-index="${(pos+1)%steps.length}">${icon(pos===steps.length-1?'rotate-ccw':'arrow-right')}</button>`;
      caption.textContent=steps[pos][1];
    };
    viz.classList.add('flow');update();
    $('.lab').onclick=e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      const advance=controls.contains(btn),back=btn===controls.firstElementChild;
      pos=+btn.dataset.index; update();
      (advance?(back && pos>0?controls.firstElementChild:controls.lastElementChild):viz.children[pos]).focus({preventScroll:true});
    };
  }
  if(kind==='budget')slider('Evidence budget in tokens',200,800,500,10,k=>{
    const total=160+90+180+50;
    bars([['Selected',total,String(total)],['Available',k,String(k)]],800);
    caption.textContent='Catalog 160 + deployments 90 + log excerpt 180 + history 50. '+(k>=total?(k-total)+' tokens remain.':'Cut '+(total-k)+' tokens. Which evidence would you preserve?');
  });
  if(kind==='evals')slider('Independent attempts',1,8,2,1,k=>{
    const one=1-.2**k,all=.8**k;
    bars([['At least 1',one,(100*one).toFixed(2)+'%'],['All',all,(100*all).toFixed(2)+'%']]);
    caption.textContent='Assume an 80% chance per attempt. More attempts increase the chance of at least one success, but reduce the chance of a perfect streak.';
  });
  if(kind==='clock')slider('Minutes after onset',0,60,45,1,k=>{
    const time=t=>pad(Math.floor(t/60))+':'+pad(t%60);
    viz.innerHTML=graphic('0 0 450 100',`<path d="M92 79H412" stroke="currentColor"/><rect x="92" y="15" width="100" height="19" rx="3" fill="#d4a937"/><rect x="${92+k*10/3}" y="48" width="100" height="19" rx="3" fill="#e5383b"/><path d="M165.33 6V78" stroke="currentColor" stroke-dasharray="3,3"/><g fill="currentColor" font-size="12"><text x="0" y="29">Incident</text><text x="0" y="62">Rolling</text><text x="75" y="96">09:30</text><text x="176" y="96">10:00</text><text x="275" y="96">10:30</text><text x="375" y="96">11:00</text></g>`);
    caption.textContent='At '+time(600+k)+' the rolling window starts at '+time(570+k)+'. The 09:52 deployment (dashed line) '+(k<=22?'is still in both windows.':'has dropped out of the rolling window.');
  });
  if(kind==='rank')slider('Adapter rank',1,128,8,1,k=>{
    const count=k*4096*2;
    bars([['Full',1,'16.8M'],['Adapter',count/4096**2,count.toLocaleString('en-US')]]);
    caption.textContent='The two factors have '+(count/4096**2*100).toFixed(3)+'% of the trainable entries of one full 4,096 × 4,096 matrix. The frozen weights still occupy memory.';
  });
  if(kind==='memory')slider('Bits per weight',2,16,4,2,k=>{
    bars([['Weights',k/2,k/2+' GB'],['16-bit',8,'8 GB']],8);
    caption.textContent='Four billion weights × '+k+' bits ÷ 8 = '+(k/2)+' GB. Add memory for the attention cache, metadata and runtime buffers.';
  });
  if(kind==='temperature')slider('Temperature',.1,2,1,.1,t=>{
    const weights=[.55,.30,.15].map(x=>Math.pow(x,1/t)),total=weights.reduce((a,b)=>a+b);
    bars(weights.map((w,i)=>[['Platform','Identity','Unknown'][i],w/total,(100*w/total).toFixed(1)+'%']));
    caption.textContent=t<1?'The most likely token gets more weight. No new facts were added.':t>1?'The distribution is flatter. Less likely tokens have a better chance.':'At temperature 1, the starting probabilities are unchanged.';
  });
  if(kind==='vectors')slider('Angle in degrees',0,180,0,1,degrees=>{
    const rad=degrees*Math.PI/180,cos=Math.cos(rad);
    viz.innerHTML=graphic('0 0 360 133',`<path d="M75 110a105 105 0 0 1 210 0" stroke="currentColor" stroke-dasharray="3 4"/>
    ${line([60,110],[300,110],'stroke="currentColor"')}${line([180,110],[285,110],'stroke="#d4a937" stroke-width="4"')}
    ${line([180,110],[180+105*cos,110-105*Math.sin(rad)],'stroke="#e5383b" stroke-width="3"')}
    <text x="294" y="115" fill="currentColor" font-size="12">B</text><text x="134" y="130" fill="currentColor" font-size="12">cosine = ${cos.toFixed(2)}</text>`);
    caption.textContent='The purple query vector rotates. B stays at [1, 0]. At 90° their dot product is zero.';
  });
  if(kind==='graph')slider('Downstream hops',0,2,1,1,h=>{
    viz.innerHTML=graphic('0 0 480 94',seq(3,i=>{
      const x=5+i*169;
      return (i?line([x-36,40],[x-5,40],'stroke="currentColor"')+`<path d="M${x-13} 36l8 4 -8 4" stroke="currentColor"/>`:'')+
      `<rect x="${x}" y="20" width="130" height="40" rx="8" fill="${i<=h?'#e5383b':'var(--soft)'}" stroke="${i<=h?'#d4a937':'var(--line)'}"/><text x="${x+65}" y="45" text-anchor="middle" fill="${i<=h?'#0a0a0a':'currentColor'}" font-weight="${i<=h?'700':'400'}" font-size="15">${['registration','identity','token-store'][i]}</text>`;
    }));
    caption.textContent=['Only the starting service is visible.','Identity is reachable, but D42 is still hidden.','The second hop reaches token-store. Its deployment D42 and owner Platform now enter the evidence.'][h];
  });
  if(kind==='latency')slider('Metrics duration in seconds',0,7,3,.5,s=>{
    bars([['Graph',3,'3 s'],['Metrics',s,s+' s'],['Together',Math.max(3,s),Math.max(3,s)+' s']],7);
    caption.textContent='Total time = 1 s planning + '+Math.max(3,s)+' s for parallel reads + 4 s generation = '+(5+Math.max(3,s))+' s.';
  });
  if(kind==='cost')slider('Small model successes out of 100',10,100,80,1,k=>{
    const a=1.2/90,b=.6/k;
    bars([['Baseline',a,'€'+a.toFixed(4)],['Small',b,'€'+b.toFixed(4)]],Math.max(a,b));
    caption.textContent='At 45 successes the two models break even. Include the cost of unsuccessful attempts.';
  });
}
