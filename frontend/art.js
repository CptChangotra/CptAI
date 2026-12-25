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
const ha = (d, inner) => `<g class="ha" style="--d:${(d*1.47).toFixed(3)}s">${inner}</g>`;
function heroArt() {
  const bg=project(310,222,38,19);
  const a=project(310,223,174,84);
  const b=project(310,151,174,84);
  const c=project(310,79,174,84);
  const corners=[[0,0],[1,0],[1,1],[0,1]];
  const outline=(p,z=0)=>corners.map(([u,v])=>p(u,v,z));
  const grid=seq(31,i=>line(bg(-15,i-15),bg(15,i-15),'')+line(bg(i-15,-15),bg(i-15,15),''));
  const cross=(x,y)=>line([x-4,y],[x+4,y],'')+line([x,y-4],[x,y+4],'');
  const slab=(p,d,fill,side)=>shape([p(0,1),p(1,1),p(1,1,-d),p(0,1,-d)],'fill="'+side+'" stroke="var(--ha-base-edge)"')+
    shape([p(1,0),p(1,1),p(1,1,-d),p(1,0,-d)],'fill="var(--ha-base-side-2)" stroke="var(--ha-base-side-stroke)"')+
    shape(outline(p),'fill="'+fill+'" stroke="var(--ha-slab-top-stroke)" stroke-width="1.25"');
  const peak=(u,v)=>98*Math.exp(-((u-.46)**2*13+(v-.41)**2*16))
    +35*Math.exp(-((u-.88)**2*34+(v-.72)**2*25))+16*Math.sin(u*6+v*2+1)**2+5;
  const surface=(u,v)=>c(u,v,peak(u,v));
  const wire=seq(29,k=>{
    const pts=Array.from({length:43},(_,j)=>surface(j/42,k/28));
    return ha(1.25+(28-k)*.009,shape(pts.concat([c(1,k/28),c(0,k/28)]),'fill="url(#wave)" style="fill-opacity:var(--ha-wave-op)"')+
      `<polyline points="${pts.map(coords).join(' ')}" stroke="var(--ha-wave-stroke)" stroke-width="1.05"/>`);
  })+seq(29,k=>ha(1.3+(28-k)*.009,`<polyline points="${Array.from({length:43},(_,j)=>coords(surface(k/28,j/42))).join(' ')}" stroke="var(--ha-wave-stroke-2)" stroke-width=".9"/>`));
  const dots=[[.12,.18],[.15,.84],[.75,.65],[.46,.41],[.86,.25],[.5,.9]];
  return graphic('0 0 620 446',`
    <defs>
      <radialGradient id="fade"><stop stop-color="white"/><stop offset=".6" stop-color="white" stop-opacity=".85"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="grid"><ellipse cx="310" cy="228" rx="316" ry="226" fill="url(#fade)"/></mask>
      <linearGradient id="wave" x2=".8" y2="1"><stop stop-color="var(--ha-wave-1)"/><stop offset=".52" stop-color="var(--ha-wave-2)"/><stop offset="1" stop-color="var(--ha-wave-3)"/></linearGradient>
      <linearGradient id="base" x2=".6" y2=".8"><stop stop-color="var(--ha-base-1)"/><stop offset="1" stop-color="var(--ha-base-2)"/></linearGradient>
      <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="var(--ha-glass-1)" style="stop-opacity:var(--ha-glass-op1)"/><stop offset="1" stop-color="var(--ha-glass-2)" style="stop-opacity:var(--ha-glass-op2)"/></linearGradient>
      <filter id="soft" x="-35%" y="-50%" width="170%" height="220%"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    ${ha(0,`<g mask="url(#grid)" stroke="var(--ha-grid)" opacity=".52" stroke-width=".8">${grid}</g>`)}
    ${[[116,121],[498,82],[78,282],[482,344],[551,215],[239,401],[229,41]].sort((p,q)=>q[1]-p[1]).map((p,i)=>ha(.05+i*.04,`<g stroke="var(--ha-gold)" opacity=".8" stroke-width="1.2">${cross(...p)}</g>`)).join('')}
    ${ha(.35,`<g stroke="var(--ha-gold)" opacity=".78" stroke-dasharray="3 5" stroke-width="1.1">
    ${corners.map(([x,y])=>line(a(x,y,-17),c(x,y,45),'')).join('')}
    ${[[-.45,.65],[1.36,.3],[.54,1.35],[.75,-.26]].map(([u,v])=>line(b(u,v,46),a(u,v,0),'')+dot(b(u,v,46),3.1,'fill="var(--ha-gold)" stroke="none"')).join('')}
    </g>`)}
    ${ha(.4,shape(outline(a,-19),'fill="var(--ha-glow)" style="opacity:var(--ha-glow-op)" filter="url(#soft)"')+slab(a,10,'url(#base)','var(--ha-base-side)')+mesh(a,12,1,'stroke="var(--ha-mesh)" opacity=".5" stroke-width=".85"'))}
    ${seq(12,i=>ha(.5+(11-i)*.03,seq(12,j=>shape(corners.map(([u,v])=>a((i+u)/12,(j+v)/12)),`fill="var(--ha-tile)" opacity="${(Math.cos(i*23+j*7.9)*.22+.32).toFixed(2)}"`))))}
    ${ha(.85,slab(b,5,'url(#glass)','var(--ha-glass-side)'))}
    ${seq(9,i=>ha(.95+(8-i)*.025,seq(9,j=>dot(b((i+1)/10,(j+1)/10),2.0,'fill="var(--ha-dots)" opacity=".68"'))))}
    ${ha(1.1,`<g stroke="var(--ha-gold)" stroke-width="1.2" opacity=".9">${dots.map(([u,v],i)=>line(b(u,v),b(...dots[(i+1)%dots.length]),'')+line(b(u,v),b(.55,.5),'')).join('')}</g>`)}
    ${dots.map(([u,v],i)=>ha(1.12+i*.015,dot(b(u,v),5,'fill="var(--ha-node-fill)" stroke="var(--ha-gold)" stroke-width="1.5"'))).join('')}
    ${ha(1.2,shape(outline(c),'fill="var(--ha-top-fill)" style="fill-opacity:var(--ha-top-op)" stroke="var(--ha-top-stroke)"'))}
    ${wire}
    ${dots.map(([u,v],i)=>ha(1.5-i*.0,line(surface(u,v),c(u,v,peak(u,v)+26+i*7),'stroke="var(--ha-gold)" stroke-dasharray="3 4"')+dot(c(u,v,peak(u,v)+26+i*7),3.8,'fill="var(--ha-gold)"'))).join('')}
  `,'hero-art');
}
function phaseArt(n) {
  let body='';
  if (n===1) {
    const bracket=(x,y,w,h)=>{
      const t=4.2;
      return `<path d="M${x+t} ${y}H${x}V${y+h}H${x+t}M${x+w-t} ${y}H${x+w}V${y+h}H${x+w-t}" stroke-width="1.5"/>`;
    };
    const dash=(cx,cy,len=5.4,op='.78',sw='1.35')=>line([cx-len/2,cy],[cx+len/2,cy],`stroke-opacity="${op}" stroke-width="${sw}"`);
    const vdots=(x,y,s=4)=>seq(3,k=>dot([x,y+(k-1)*s],.85,'fill="currentColor" stroke="none" opacity=".55"'));
    const hdots=(x,y,s=4)=>seq(3,k=>dot([x+(k-1)*s,y],.85,'fill="currentColor" stroke="none" opacity=".55"'));
    // Left 3x2 matrix with highlighted row 1
    const mX=bracket(5,25,33,54)+
      `<rect x="9" y="45.5" width="25" height="13" rx="2" fill="currentColor" fill-opacity=".18" stroke="none"/>`+
      dash(15.5,36.5,5,'.38')+dash(27.5,36.5,5,'.38')+
      dot([15.5,52],2.2,'fill="currentColor" stroke="none"')+dot([27.5,52],2.2,'fill="currentColor" stroke="none"')+
      dash(15.5,67.5,5,'.38')+dash(27.5,67.5,5,'.38');
    // Center 2x3 matrix with highlighted column 1
    const mW=bracket(50,31,42,42)+
      `<rect x="64.5" y="34.5" width="13" height="35" rx="2" fill="currentColor" fill-opacity=".18" stroke="none"/>`+
      dash(57.5,43.5,5,'.38')+dot([71,43.5],2.2,'fill="currentColor" stroke="none"')+dash(84.5,43.5,5,'.38')+
      dash(57.5,60.5,5,'.38')+dot([71,60.5],2.2,'fill="currentColor" stroke="none"')+dash(84.5,60.5,5,'.38');
    // Right 3x3 matrix with row/col cross and dot-product result
    const mY=bracket(105,25,40,54)+
      `<rect x="109" y="46" width="32" height="12" rx="2" fill="currentColor" fill-opacity=".09" stroke="none"/>`+
      `<rect x="119" y="29" width="12" height="46" rx="2" fill="currentColor" fill-opacity=".09" stroke="none"/>`+
      dot([113,36.5],1.2,'fill="currentColor" stroke="none" opacity=".32"')+
      hdots(125,36.5,3.2)+dot([137,36.5],1.2,'fill="currentColor" stroke="none" opacity=".32"')+
      vdots(113,52,3.4)+dot([125,52],3.4,'fill="currentColor" stroke="none"')+vdots(137,52,3.4)+
      dot([113,67.5],1.2,'fill="currentColor" stroke="none" opacity=".32"')+
      hdots(125,67.5,3.2)+dot([137,67.5],1.2,'fill="currentColor" stroke="none" opacity=".32"');
    const ops=dot([44,52],2.0,'fill="currentColor" stroke="none"')+
      line([95.5,49.8],[101.5,49.8],'stroke-width="1.4"')+line([95.5,54.2],[101.5,54.2],'stroke-width="1.4"');
    body=mX+mW+mY+ops;
  } else if(n===2) {
    const pts=[[19,57],[49,21],[70,55],[49,88],[109,79],[127,37],[89,13]];
    body=[[0,1],[0,2],[0,3],[1,2],[1,6],[1,3],[2,3],[2,4],[2,5],[2,6],[3,4],[4,5],[5,6],[4,6]].map(([i,j])=>line(pts[i],pts[j],'')).join('')+
      pts.map((a,i)=>dot(a,i===2?10:6,'fill="var(--tint)" stroke-width="1.5"')+dot(a,i===2?5:3,'fill="currentColor"')).join('');
  } else if(n===3) {
    const cx=75, cy=52, R=36;
    const node=(x,y,inner)=>dot([x,y],9.8,'fill="var(--tint)" stroke-width="1.4"')+inner;
    const arcs=`<path d="M88.5 18.6A${R} ${R} 0 0 1 108.4 38.5" stroke-width="1.4"/>`+
      `<path d="M108.4 65.5A${R} ${R} 0 0 1 88.5 85.4" stroke-width="1.4"/>`+
      `<path d="M61.5 85.4A${R} ${R} 0 0 1 41.6 65.5" stroke-width="1.4"/>`+
      `<path d="M41.6 38.5A${R} ${R} 0 0 1 61.5 18.6" stroke-width="1.4"/>`+
      `<path d="M103.2 35.8L108.4 38.5L108.4 32.5"/>`+
      `<path d="M93 81.2L88.5 85.4L94.5 86.7"/>`+
      `<path d="M46.8 68.2L41.6 65.5L41.6 71.5"/>`+
      `<path d="M57 22.8L61.5 18.6L55.5 17.3"/>`;
    const spokes=line([cx,cy-15.5],[cx,cy-R+9.8],'stroke-dasharray="2.5 3"')+
      line([cx+15.5,cy],[cx+R-9.8,cy],'stroke-dasharray="2.5 3"')+
      line([cx,cy+15.5],[cx,cy+R-9.8],'stroke-dasharray="2.5 3"')+
      line([cx-15.5,cy],[cx-R+9.8,cy],'stroke-dasharray="2.5 3"');
    const tools=node(cx,cy-R,`<rect x="${cx-3.5}" y="${cy-R-3.5}" width="7" height="7" rx="1.1" fill="currentColor" stroke="none"/>`)+
      node(cx+R,cy,dot([cx+R,cy],3.7,'fill="currentColor" stroke="none"'))+
      node(cx,cy+R,`<polygon points="${cx},${cy+R-4.6} ${cx+4.6},${cy+R} ${cx},${cy+R+4.6} ${cx-4.6},${cy+R}" fill="currentColor" stroke="none"/>`)+
      node(cx-R,cy,line([cx-R-3.8,cy],[cx-R+3.8,cy],'stroke-width="1.7"')+line([cx-R,cy-3.8],[cx-R,cy+3.8],'stroke-width="1.7"'));
    const core=dot([cx,cy],15.5,'fill="var(--tint)" stroke-width="1.65"')+dot([cx,cy],6.2,'fill="currentColor" stroke="none"');
    body=arcs+spokes+tools+core;
  } else if(n===4){
    const cube=project(75,48,29,14);
    const block=(u,v,z)=>[[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[1,0,1],[1,1,1],[1,1,0],[1,0,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]].map((face,f)=>{
      const points=face.map(([x,y,h])=>cube(x+u,y+v,z+22*h));
      return shape(points,'fill="var(--paper)"')+shape(points,`fill="currentColor" fill-opacity="${[.13,.32,.045][f]}"`);
    }).join('');
    body=block(.1,.1,0)+block(1.25,0,0)+block(0,1.25,0)+block(.1,.1,27);
  } else if(n===5){
    body=seq(13,i=>`<ellipse cx="75" cy="52" rx="46" ry="19" transform="rotate(${i*12} 75 52)" />`)+dot([75,52],8,'fill="currentColor"');
  } else {
    body=seq(10,i=>`<rect x="${37+i*1.6}" y="${12+i*1.6}" width="${76-i*3.2}" height="${76-i*3.2}" rx="14" transform="rotate(${i*6} 75 50)"/>`);
  }
  return graphic('0 0 150 105','<g stroke="currentColor" stroke-width="1.25">'+body+'</g>','phase-art');
}
