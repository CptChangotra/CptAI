// Orthographic projection shared by the field illustration and the phase drawings.
function graphic(view, body, cls = '') {
  return `<svg class="${cls}" viewBox="${view}" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
}
const seq = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
const coords = a => a.map(n=>+n.toFixed(2)).join(',');
const line = (a,b,style) => `<path d="M${coords(a)}L${coords(b)}" ${style}/>`;
const dot = ([x,y],r,style) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" ${style}/>`;
const shape = (points,style) => `<polygon points="${points.map(coords).join(' ')}" ${style}/>`;
const project = (x,y,w,h) => (u,v,z=0)=>[x+w*(u-v), y+h*(u+v)-z];
function mesh(point,n,m,style) {
  return seq(n+1,i=>[false,true].map(flip=>{
    const xy=Array.from({length:m+1},(_,j)=>coords(flip?point(j/m,i/n):point(i/n,j/m)));
    return `<polyline points="${xy.join(' ')}" ${style}/>`;
  }).join(''));
}
const ha = (d, inner) => `<g class="ha" style="--d:${d.toFixed(3)}s">${inner}</g>`;
function heroArt() {
  const bg=project(310,222,38,19);
  const a=project(310,223,174,84);
  const b=project(310,151,174,84);
  const c=project(310,79,174,84);
  const corners=[[0,0],[1,0],[1,1],[0,1]];
  const outline=(p,z=0)=>corners.map(([u,v])=>p(u,v,z));
  const grid=seq(31,i=>line(bg(-15,i-15),bg(15,i-15),'')+line(bg(i-15,-15),bg(i-15,15),''));
  const cross=(x,y)=>line([x-4,y],[x+4,y],'')+line([x,y-4],[x,y+4],'');
  const slab=(p,d,fill,side)=>shape([p(0,1),p(1,1),p(1,1,-d),p(0,1,-d)],'fill="'+side+'" stroke="#b91c22"')+
    shape([p(1,0),p(1,1),p(1,1,-d),p(1,0,-d)],'fill="#7f1d1f" stroke="#5a1214"')+
    shape(outline(p),'fill="'+fill+'" stroke="#e5383b" stroke-width="1.25"');
  const peak=(u,v)=>98*Math.exp(-((u-.46)**2*13+(v-.41)**2*16))
    +35*Math.exp(-((u-.88)**2*34+(v-.72)**2*25))+16*Math.sin(u*6+v*2+1)**2+5;
  const surface=(u,v)=>c(u,v,peak(u,v));
  const wire=seq(29,k=>{
    const pts=Array.from({length:43},(_,j)=>surface(j/42,k/28));
    return ha(1.25+(28-k)*.009,shape(pts.concat([c(1,k/28),c(0,k/28)]),'fill="url(#wave)" fill-opacity=".72"')+
      `<polyline points="${pts.map(coords).join(' ')}" stroke="#e5383b" stroke-width="1.05"/>`);
  })+seq(29,k=>ha(1.3+(28-k)*.009,`<polyline points="${Array.from({length:43},(_,j)=>coords(surface(k/28,j/42))).join(' ')}" stroke="#c9242a" stroke-width=".9"/>`));
  const dots=[[.12,.18],[.15,.84],[.75,.65],[.46,.41],[.86,.25],[.5,.9]];
  return graphic('0 0 620 446',`
    <defs>
      <radialGradient id="fade"><stop stop-color="white"/><stop offset=".6" stop-color="white" stop-opacity=".85"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="grid"><ellipse cx="310" cy="228" rx="316" ry="226" fill="url(#fade)"/></mask>
      <linearGradient id="wave" x2=".8" y2="1"><stop stop-color="#e5383b"/><stop offset=".52" stop-color="#8d1b1e"/><stop offset="1" stop-color="#22080a"/></linearGradient>
      <linearGradient id="base" x2=".6" y2=".8"><stop stop-color="#a81d22"/><stop offset="1" stop-color="#3b0c0e"/></linearGradient>
      <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#e5383b" stop-opacity=".34"/><stop offset="1" stop-color="#140708" stop-opacity=".72"/></linearGradient>
      <filter id="soft" x="-35%" y="-50%" width="170%" height="220%"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    ${ha(0,`<g mask="url(#grid)" stroke="#7f1d1f" opacity=".52" stroke-width=".8">${grid}</g>`)}
    ${[[116,121],[498,82],[78,282],[482,344],[551,215],[239,401],[229,41]].sort((p,q)=>q[1]-p[1]).map((p,i)=>ha(.05+i*.04,`<g stroke="#d4a937" opacity=".8" stroke-width="1.2">${cross(...p)}</g>`)).join('')}
    ${ha(.35,`<g stroke="#d4a937" opacity=".78" stroke-dasharray="3 5" stroke-width="1.1">
    ${corners.map(([x,y])=>line(a(x,y,-17),c(x,y,45),'')).join('')}
    ${[[-.45,.65],[1.36,.3],[.54,1.35],[.75,-.26]].map(([u,v])=>line(b(u,v,46),a(u,v,0),'')+dot(b(u,v,46),3.1,'fill="#d4a937" stroke="none"')).join('')}
    </g>`)}
    ${ha(.4,shape(outline(a,-19),'fill="#e5383b" opacity=".28" filter="url(#soft)"')+slab(a,10,'url(#base)','#9c1c21')+mesh(a,12,1,'stroke="#e5383b" opacity=".5" stroke-width=".85"'))}
    ${seq(12,i=>ha(.5+(11-i)*.03,seq(12,j=>shape(corners.map(([u,v])=>a((i+u)/12,(j+v)/12)),`fill="#0a0a0a" opacity="${(Math.cos(i*23+j*7.9)*.22+.32).toFixed(2)}"`))))}
    ${ha(.85,slab(b,5,'url(#glass)','#661618'))}
    ${seq(9,i=>ha(.95+(8-i)*.025,seq(9,j=>dot(b((i+1)/10,(j+1)/10),2.0,'fill="#e5383b" opacity=".68"'))))}
    ${ha(1.1,`<g stroke="#d4a937" stroke-width="1.2" opacity=".9">${dots.map(([u,v],i)=>line(b(u,v),b(...dots[(i+1)%dots.length]),'')+line(b(u,v),b(.55,.5),'')).join('')}</g>`)}
    ${dots.map(([u,v],i)=>ha(1.12+i*.015,dot(b(u,v),5,'fill="#e5383b" stroke="#d4a937" stroke-width="1.5"'))).join('')}
    ${ha(1.2,shape(outline(c),'fill="#310a0c" fill-opacity=".62" stroke="#b91c22"'))}
    ${wire}
    ${dots.map(([u,v],i)=>ha(1.5-i*.0,line(surface(u,v),c(u,v,peak(u,v)+26+i*7),'stroke="#d4a937" stroke-dasharray="3 4"')+dot(c(u,v,peak(u,v)+26+i*7),3.8,'fill="#d4a937"'))).join('')}
  `,'hero-art');
}
function phaseArt(n) {
  const p=project(75,21,53,24);
  let body='';
  if (n===1) {
    body=seq(22,i=>`<path d="M6 ${58+i*.88} C40 ${74+i*2} 38 ${-38+i*3.1} 80 ${43+i*1.6} S120 ${100-i*3} 145 ${29+i*.9}" />`);
  } else if(n===2) {
    const pts=[[19,57],[49,21],[70,55],[49,88],[109,79],[127,37],[89,13]];
    body=[[0,1],[0,2],[0,3],[1,2],[1,6],[1,3],[2,3],[2,4],[2,5],[2,6],[3,4],[4,5],[5,6],[4,6]].map(([i,j])=>line(pts[i],pts[j],'')).join('')+
      pts.map((a,i)=>dot(a,i===2?10:6,'fill="var(--tint)" stroke-width="1.5"')+dot(a,i===2?5:3,'fill="currentColor"')).join('');
  } else if(n===3) {
    const cube=project(75,48,29,14);
    const block=(u,v,z)=>[[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[1,0,1],[1,1,1],[1,1,0],[1,0,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]].map((face,f)=>{
      const points=face.map(([x,y,h])=>cube(x+u,y+v,z+22*h));
      return shape(points,'fill="var(--paper)"')+shape(points,`fill="currentColor" fill-opacity="${[.13,.32,.045][f]}"`);
    }).join('');
    body=block(.1,.1,0)+block(1.25,0,0)+block(0,1.25,0)+block(.1,.1,27);
  } else if(n===4){
    body=mesh((x,y)=>p(x,y,-18+38*x*x+9*Math.sin(y*7)),12,22,'');
  } else if(n===5){
    body=seq(13,i=>`<ellipse cx="75" cy="52" rx="46" ry="19" transform="rotate(${i*12} 75 52)" />`)+dot([75,52],8,'fill="currentColor"');
  } else {
    body=seq(10,i=>`<rect x="${37+i*1.6}" y="${12+i*1.6}" width="${76-i*3.2}" height="${76-i*3.2}" rx="14" transform="rotate(${i*6} 75 50)"/>`);
  }
  return graphic('0 0 150 105','<g stroke="currentColor" stroke-width="1.25">'+body+'</g>','phase-art');
}
