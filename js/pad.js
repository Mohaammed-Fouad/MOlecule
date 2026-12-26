// ---- Drawing pad ----
const BL=62,mid0=()=>P.w/2;
function place(s){const m=goalOf(s);P.atoms=m.atoms.map(a=>({e:a.e,x:a.x*BL,y:a.y*BL}));const mid=k=>(Math.min(...P.atoms.map(a=>a[k]))+Math.max(...P.atoms.map(a=>a[k])))/2,mx=mid('x'),my=mid('y');P.atoms.forEach(a=>{a.x+=mid0()-mx;a.y+=190-my});P.bonds=m.bonds.map(({a,b,o})=>({a,b,o}))}
function pad(){
  const svg=$('#pad');let drag=null;
  const near=(x,y,r=24,skip=-1)=>{let k=-1,d=r;P.atoms.forEach((a,i)=>{const v=Math.hypot(a.x-x,a.y-y);if(i!==skip&&v<d){d=v;k=i}});return k};
  const nearBond=(x,y)=>P.bonds.findIndex(b=>{const p=P.atoms[b.a],q=P.atoms[b.b],dx=q.x-p.x,dy=q.y-p.y,t=((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy);return t>.15&&t<.85&&Math.hypot(p.x+t*dx-x,p.y+t*dy-y)<16});
  const clamp=(x,y)=>[Math.min(P.w-25,Math.max(25,x)),Math.min(355,Math.max(25,y))];
  const paint=()=>{const m={atoms:P.atoms.map((a,i)=>{const s=P.bonds.reduce((t,b)=>t+(b.a===i||b.b===i?b.o:0),0);return{...a,q:0,h:Math.max(0,VAL[a.e][0]-s)}}),bonds:P.bonds};
    svg.innerHTML=(P.atoms.length?'':'<text x="'+P.w/2+'" y="190" text-anchor="middle" style="fill:var(--mute)" font-size="20">Tap here to place the first atom</text>')
     +drawMol(m,{carbons:true,flag:P.flag})+(drag&&drag.to?`<line x1="${P.atoms[drag.i].x}" y1="${P.atoms[drag.i].y}" x2="${drag.to[0]}" y2="${drag.to[1]}" stroke="var(--red)" stroke-width="4" stroke-dasharray="6 6"/>`:'')
     +(P.atoms.length?`<text x="16" y="364" style="fill:var(--mute)" font-size="17">${formula(m).map(([e,n])=>e+(n>1?sub(n):'')).join('')}</text>`:'')};
  const snap=()=>{P.undo.push(JSON.stringify([P.atoms,P.bonds]));P.flag=[]};
  const join=(a,b)=>{const x=P.bonds.find(k=>k.a===a&&k.b===b||k.a===b&&k.b===a);if(x)x.o=x.o%3+1;else P.bonds.push({a,b,o:1})};
  const nbs=i=>P.bonds.flatMap(b=>b.a===i?[b.b]:b.b===i?[b.a]:[]);
  // Free direction furthest from existing bonds and atoms
  const free=(i,len=BL)=>{const a=P.atoms[i],ns=nbs(i).map(j=>Math.atan2(P.atoms[j].y-a.y,P.atoms[j].x-a.x));let best=0,bs=-1e9;
    for(let k=0;k<12;k++){const t=-Math.PI/6+k*Math.PI/6,x=a.x+len*Math.cos(t),y=a.y+len*Math.sin(t);if(x<25||x>P.w-25||y<25||y>355)continue;
      const gap=Math.min(2.1,...ns.map(n=>Math.abs(Math.atan2(Math.sin(n-t),Math.cos(n-t))))),clear=Math.min(BL,...P.atoms.map((p,j)=>j===i?BL:Math.hypot(p.x-x,p.y-y)));
      const v=gap*2+clear/BL*3-k*.01;if(v>bs){bs=v;best=t}}return best};
  const grow=(i,x,y)=>{const j=near(x,y,26,i);if(j>=0)join(i,j);else{P.atoms.push({e:P.tool,x,y});join(i,P.atoms.length-1)}};
  const ring=(cx,cy,t0,at=-1)=>{const n=P.atoms.length;for(let k=0;k<6;k++){const t=t0+k*Math.PI/3;P.atoms.push({e:'C',x:cx+BL*Math.cos(t),y:cy+BL*Math.sin(t)});P.bonds.push({a:n+k,b:n+(k+1)%6,o:1})}if(at>=0)join(at,n)};
  const pt=e=>{const m=svg.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]};
  paint();
  if(P.done)return;
  svg.onpointerdown=e=>{e.preventDefault();const[x,y]=pt(e),i=near(x,y);svg.setPointerCapture(e.pointerId);drag={i,x,y,to:null}};
  svg.onpointermove=e=>{if(!drag||drag.i<0||P.tool==='del'||P.tool==='ring')return;const[x,y]=pt(e),a=P.atoms[drag.i];
    if(Math.hypot(x-drag.x,y-drag.y)<12&&!drag.to)return;
    const j=near(x,y,26,drag.i);if(j>=0)drag.to=[P.atoms[j].x,P.atoms[j].y,j];else{const t=Math.round(Math.atan2(y-a.y,x-a.x)/(Math.PI/6))*Math.PI/6;drag.to=clamp(a.x+BL*Math.cos(t),a.y+BL*Math.sin(t))}paint()};
  svg.onpointercancel=()=>{drag=null;paint()};
  svg.onpointerup=e=>{if(!drag)return;const d=drag,[x,y]=[d.x,d.y];drag=null;
    if(d.to){snap();if(d.to[2]!==undefined)join(d.i,d.to[2]);else grow(d.i,d.to[0],d.to[1]);return paint()}
    const b=d.i<0?nearBond(x,y):-1;
    if(P.tool==='del'){if(d.i>=0){snap();P.atoms.splice(d.i,1);P.bonds=P.bonds.filter(k=>k.a!==d.i&&k.b!==d.i).map(k=>({...k,a:k.a-(k.a>d.i),b:k.b-(k.b>d.i)}))}else if(b>=0){snap();P.bonds.splice(b,1)}}
    else if(b>=0){snap();P.bonds[b].o=P.bonds[b].o%3+1}
    else if(P.tool==='ring'){snap();if(d.i>=0){const a=P.atoms[d.i],t=free(d.i,2.4*BL);ring(a.x+2*BL*Math.cos(t),a.y+2*BL*Math.sin(t),t+Math.PI,d.i)}else{const cx=Math.min(P.w-100,Math.max(100,x)),cy=Math.min(280,Math.max(100,y));ring(cx,cy,-Math.PI/2)}}
    else if(d.i>=0){snap();const a=P.atoms[d.i],t=free(d.i);grow(d.i,a.x+BL*Math.cos(t),a.y+BL*Math.sin(t))}
    else{snap();const[cx,cy]=clamp(x,y);P.atoms.push({e:P.tool,x:cx,y:cy})}
    paint()};
  app.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{P.tool=b.dataset.tool;app.querySelectorAll('[data-tool]').forEach(k=>k.setAttribute('aria-pressed',k===b))});
  $('#undo').onclick=()=>{const u=P.undo.pop();if(u){[P.atoms,P.bonds]=JSON.parse(u);P.flag=[];paint()}};
  $('#clear').onclick=()=>{if(P.atoms.length){snap();P.atoms=[];P.bonds=[];paint()}};
}

