// ---- Drawing ----
const sub=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
const colour=e=>e==='O'?'var(--O)':e==='N'?'var(--N)':'var(--ink)';
function drawMol(m,{carbons=false,flag=[],num=false}={}){ // atoms already in pixel units
  const A=m.atoms,ringMid=b=>{ // centre of the smallest ring through bond b
    const from={[b.a]:null},qu=[b.a];while(qu.length){const k=qu.shift();if(k===b.b)break;for(const x of m.bonds){if(x===b)continue;const j=x.a===k?x.b:x.b===k?x.a:-1;if(j>=0&&!(j in from)){from[j]=k;qu.push(j)}}}
    if(!(b.b in from))return null;let k=b.b,xs=0,ys=0,n=0;while(k!==null){xs+=A[k].x;ys+=A[k].y;n++;k=from[k]}return[xs/n,ys/n]};
  const show=(a,i)=>carbons||a.e!=='C'||a.q||!nbr(m,i).length;
  const ln=(x1,y1,x2,y2)=>`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>`;
  let o=flag.map(i=>`<circle cx="${A[i].x}" cy="${A[i].y}" r="25" fill="none" stroke="var(--red)" stroke-width="4" stroke-dasharray="7 5"/>`).join('');
  for(const b of m.bonds){const p=A[b.a],q=A[b.b],dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
    const s=show(p,b.a)?15:0,t=show(q,b.b)?15:0,seg=(k,c=0)=>ln(p.x+ux*(s+c)+nx*k,p.y+uy*(s+c)+ny*k,q.x-ux*(t+c)+nx*k,q.y-uy*(t+c)+ny*k);
    if(b.w){const x=q.x-ux*t,y=q.y-uy*t,X=p.x+ux*s,Y=p.y+uy*s;
      if(b.w===1)o+=`<path d="M${X} ${Y}L${x+nx*8} ${y+ny*8} ${x-nx*8} ${y-ny*8}Z" fill="var(--ink)"/>`;
      else for(let k=1;k<=7;k++){const f=k/7,cx=X+(x-X)*f,cy=Y+(y-Y)*f;o+=ln(cx-nx*8*f,cy-ny*8*f,cx+nx*8*f,cy+ny*8*f).replace('"3"','"2.5"')}
    }else if(b.o===3)o+=seg(0)+seg(6)+seg(-6);
    else if(b.o===2){const r=ringMid(b);if(r){const side=(r[0]-p.x)*nx+(r[1]-p.y)*ny>0?7:-7;o+=seg(0)+seg(side,6)}else o+=seg(3.5)+seg(-3.5)}
    else o+=seg(0)}
  A.forEach((a,i)=>{if(!show(a,i))return;
    const ns=nbr(m,i),mx=ns.reduce((t,j)=>t+A[j].x-a.x,0),right=mx<=5,h=a.h?'H'+(a.h>1?sub(a.h):''):'',q=a.q?(a.q>0?'⁺':'⁻'):'';
    o+=`<text class="at" x="${a.x}" y="${a.y}" style="fill:${colour(a.e)};text-anchor:${h||q?(right?'start':'end'):'middle'}" dx="${h||q?(right?-7:7):0}">${right?a.e+h+q:h+a.e+q}</text>`});
  // Atom numbers go into the widest gap between the bonds
  if(num)A.forEach((a,i)=>{const an=nbr(m,i).map(j=>Math.atan2(A[j].y-a.y,A[j].x-a.x));let bt=0,bv=-1;
    for(let k=0;k<24;k++){const t=k*Math.PI/12,v=Math.min(...an.map(x=>Math.abs(Math.atan2(Math.sin(x-t),Math.cos(x-t)))));if(v>bv+1e-6){bv=v;bt=t}}
    const d=show(a,i)?32:21;o+=`<text class="at no" x="${(a.x+Math.cos(bt)*d).toFixed(1)}" y="${(a.y+Math.sin(bt)*d).toFixed(1)}">${i+1}</text>`});
  return o}
function figure(s,flag=[],num=false){const m=goalOf(s),k=54,xs=m.atoms.map(a=>a.x*k),ys=m.atoms.map(a=>a.y*k),pad=46;
  m.atoms.forEach(a=>{a.x*=k;a.y*=k});const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad,w=Math.max(...xs)-x+pad,h=Math.max(...ys)-y+pad,W=Math.max(w,300);
  return`<svg class="fig" viewBox="${x-(W-w)/2} ${y} ${W} ${h}" role="img" aria-label="Structure drawing">${drawMol(m,{flag,num})}</svg>`}
// The guide: a benzene ring with a face, and Mo bonded to one corner. BRAND.guide can replace it.
const hexagon=(mood='',cls='')=>{const O='var(--line)',w='#fff',dx=mood==='no'?0:2,dy=mood==='no'?3:0;return`<svg viewBox="4 0 156 124" aria-hidden="true" class="${cls}"><ellipse cx="60" cy="118" rx="34" ry="5" fill="#0003"/><path d="M42 98v16M78 98v16" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M106 32 130 25" stroke="${O}" stroke-width="8"/><path d="M60 6 106 32V80L60 106 14 80V32Z" fill="var(--guide)"/><path d="M60 6 106 32V80L60 106Z" fill="var(--guide2)"/><path d="M60 6 106 32V80L60 106 14 80V32Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M24 38V74M60 17 95 37M60 95 95 75" stroke="#f0b9c6" stroke-width="4" stroke-linecap="round"/><circle cx="138" cy="23" r="19" fill="#f2c14e" stroke="${O}" stroke-width="4"/><text x="138" y="29.500" text-anchor="middle" font-family="Rubik,system-ui,sans-serif" font-size="18" font-weight="800" fill="#2b1019">Mo</text><circle cx="45" cy="50" r="9" fill="${w}"/><circle cx="75" cy="50" r="9" fill="${w}"/><circle cx="${45+dx}" cy="${50+dy}" r="4.500" fill="#2b1019"/><circle cx="${75+dx}" cy="${50+dy}" r="4.500" fill="#2b1019"/>${mood==='yes'?`<path d="M44 66q16 20 32 0z" fill="${w}"/>`:`<path d="${mood==='no'?'M50 74q10-8 20 0':'M48 69q12 9 24 0'}" stroke="${w}" stroke-width="4" fill="none" stroke-linecap="round"/>`}</svg>`};
const hex=(m,c)=>(BRAND.guide||hexagon)(m,c);
