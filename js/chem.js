// ---- Chemistry core: SMILES reader, hydrogens, comparison ----
const VAL={B:[3],C:[4],N:[3],O:[2],P:[3,5],S:[2,4,6],F:[1],Cl:[1],Br:[1],I:[1],H:[1]};
const NAME={B:'boron',C:'carbon',N:'nitrogen',O:'oxygen',P:'phosphorus',S:'sulfur',F:'fluorine',Cl:'chlorine',Br:'bromine',I:'iodine',H:'hydrogen'};
class Bad extends Error{constructor(kind,msg,pos=-1,atom=-1){super(msg);this.kind=kind;this.pos=pos;this.atom=atom}}
const syn=(m,p)=>{throw new Bad('syntax',m,p)};

// Reads a string into {atoms,bonds}; throws Bad('syntax') or Bad('chemistry').
function readSmiles(s){
  const atoms=[],bonds=[],stack=[],rings={};let prev=-1,bond=0,bondAt=-1,i=0;
  const link=(a,b,o,p)=>{
    if(a===b||bonds.some(x=>x.a===a&&x.b===b||x.a===b&&x.b===a))syn('This joins the same two atoms twice.',p);
    bonds.push({a,b,o:o||(atoms[a].ar&&atoms[b].ar?0:1),arom:!o&&atoms[a].ar&&atoms[b].ar||o===1.5});
  };
  const add=a=>{atoms.push(a);const n=atoms.length-1;if(prev>=0)link(prev,n,bond,a.pos);else if(bond)syn('A bond symbol needs an atom before it.',bondAt);bond=0;prev=n};
  if(!s)syn('Type a SMILES string first.',0);
  while(i<s.length){
    const c=s[i],two=s.slice(i,i+2);let m;
    if(two==='Cl'||two==='Br'){add({e:two,q:0,h:null,ar:false,pos:i});i+=2}
    else if('BCNOPSFI'.includes(c)){add({e:c,q:0,h:null,ar:false,pos:i});i++}
    else if('bcnops'.includes(c)){add({e:c.toUpperCase(),q:0,h:null,ar:true,pos:i});i++}
    else if(c==='['){
      const end=s.indexOf(']',i);if(end<0)syn('This square bracket is never closed.',i);
      m=/^(\d*)([A-Z][a-z]?|[bcnops])(@{0,2})(H\d*)?(\++\d*|-+\d*)?$/.exec(s.slice(i+1,end));
      const el=m&&m[2][0].toUpperCase()+m[2].slice(1);
      if(!m||!VAL[el])syn('I cannot read the atom inside these brackets.',i);
      const g=m[5]||'',n=g.replace(/\D/g,''),q=g?(g[0]==='+'?1:-1)*(n?+n:g.length):0;
      add({e:el,q,h:m[4]?+(m[4].slice(1)||1):0,ar:m[2]===m[2].toLowerCase(),pos:i});i=end+1}
    else if(c==='('){if(prev<0)syn('A branch needs an atom before it.',i);if(bond)syn('Put the bond symbol inside the branch, after the parenthesis.',bondAt);if(s[i+1]===')')syn('This branch is empty.',i);stack.push([prev,i]);i++}
    else if(c===')'){if(!stack.length)syn('This closing parenthesis has no opening one.',i);if(bond)syn('This bond symbol leads to nothing.',bondAt);prev=stack.pop()[0];i++}
    else if('-=#:/\\'.includes(c)){if(bond)syn('Two bond symbols in a row.',i);bond={'-':1,'/':1,'\\':1,'=':2,'#':3,':':1.5}[c];bondAt=i;i++}
    else if(/\d|%/.test(c)){
      let k=c,at=i;if(c==='%'){k=s.slice(i+1,i+3);if(!/^\d\d$/.test(k))syn('% must be followed by two digits.',i);i+=2}
      i++;if(prev<0)syn('A ring number needs an atom before it.',at);
      if(rings[k]){const r=rings[k];if(r.o&&bond&&r.o!==bond)syn('The two ends of ring '+k+' ask for different bonds.',at);link(r.a,prev,bond||r.o,at);delete rings[k]}else rings[k]={a:prev,o:bond,at};bond=0}
    else if(c==='.'){if(bond)syn('This bond symbol leads to nothing.',bondAt);prev=-1;i++}
    else syn(`“${c}” is not a SMILES symbol here.`,i);
  }
  if(bond)syn('This bond symbol leads to nothing.',bondAt);
  if(stack.length)syn('This parenthesis is never closed.',stack[0][1]);
  const open=Object.keys(rings)[0];if(open)syn(`Ring number ${open} is opened but never closed.`,rings[open].at);
  kekulize(atoms,bonds);
  return finish(atoms,bonds);
}
// Gives lowercase (aromatic) atoms alternating single and double bonds.
function kekulize(atoms,bonds){
  const need=atoms.map((a,i)=>{
    if(!a.ar)return false;
    const bs=bonds.filter(b=>b.a===i||b.b===i);
    if(bs.some(b=>!b.arom&&b.o===2))return false;
    if(a.e==='C'||a.e==='B')return a.e==='C'&&a.q===0;
    if(a.e==='N'||a.e==='P')return a.q===1?true:a.q===0&&!a.h&&bs.length===2;
    return false});
  const ar=bonds.filter(b=>b.arom);ar.forEach(b=>b.o=1);
  const go=()=>{const i=need.indexOf(true);if(i<0)return true;need[i]=false;
    for(const b of ar){const j=b.a===i?b.b:b.b===i?b.a:-1;if(j<0||!need[j])continue;need[j]=false;b.o=2;if(go())return true;b.o=1;need[j]=true}
    need[i]=true;return false};
  if(!go()){const n=atoms.findIndex(a=>a.ar&&a.e==='N'&&a.h===null);
    throw new Bad('chemistry',n>=0?'The lowercase ring cannot be given alternating double bonds. Look at how this nitrogen is written.':'The lowercase atoms cannot be given alternating double bonds.',n>=0?atoms[n].pos:-1,n)}
}
// Works out hydrogens and rejects impossible valences.
function finish(atoms,bonds){
  atoms.forEach((a,i)=>{
    const sum=bonds.reduce((t,b)=>t+(b.a===i||b.b===i?b.o:0),0);
    if(a.h===null||a.h===undefined){
      const v=VAL[a.e].find(v=>v>=sum);
      if(v===undefined)throw new Bad('chemistry',`This ${NAME[a.e]} has ${sum} bonds, but a neutral ${NAME[a.e]} forms ${VAL[a.e].join(' or ')}.`,a.pos??-1,i);
      a.h=v-sum}
    else{const c={C:4-Math.abs(a.q),N:3+a.q,O:2+a.q,S:2+a.q}[a.e],t=sum+a.h;
      const ok=a.e==='S'?t<=6:c===undefined||t<=c||a.e==='N'&&a.q===0&&t===5;
      if(!ok)throw new Bad('chemistry',`This ${NAME[a.e]} has too many bonds for its charge.`,a.pos??-1,i)}
  });
  return{atoms,bonds};
}
const nbr=(m,i)=>m.bonds.flatMap(b=>b.a===i?[b.b]:b.b===i?[b.a]:[]);
const env0=(m,i)=>{const a=m.atoms[i];return a.e+a.q+'h'+a.h+'d'+nbr(m,i).length};
const env=(m,i)=>env0(m,i)+'|'+nbr(m,i).map(j=>env0(m,j)).sort();
// Same elements, charges, hydrogens and connections. Hydrogen counts settle bond orders up to resonance.
function same(x,y){
  const n=x.atoms.length;if(n!==y.atoms.length||x.bonds.length!==y.bonds.length)return false;
  const ex=x.atoms.map((_,i)=>env(x,i)),ey=y.atoms.map((_,i)=>env(y,i)),map=Array(n).fill(-1),used=new Set();
  const nx=x.atoms.map((_,i)=>nbr(x,i)),ny=y.atoms.map((_,i)=>new Set(nbr(y,i)));
  const go=i=>{if(i===n)return true;
    for(let j=0;j<n;j++)if(!used.has(j)&&ex[i]===ey[j]&&nx[i].every(k=>k>=i||ny[j].has(map[k]))){used.add(j);map[i]=j;if(go(i+1))return true;used.delete(j)}
    return false};
  return go(0);
}
function formula(m){const c={};m.atoms.forEach(a=>{c[a.e]=(c[a.e]||0)+1;if(a.h)c.H=(c.H||0)+a.h});
  const k=Object.keys(c).sort();const o=c.C?['C','H',...k.filter(e=>e!=='C'&&e!=='H')]:k;return o.filter(e=>c[e]).map(e=>[e,c[e]])}
const parts=m=>{const seen=new Set();let n=0;m.atoms.forEach((_,i)=>{if(seen.has(i))return;n++;const st=[i];while(st.length){const k=st.pop();if(seen.has(k))continue;seen.add(k);st.push(...nbr(m,k))}});return n};
// Atoms of x whose surroundings do not occur in y.
function odd(x,y,f=env){const pool=y.atoms.map((_,i)=>f(y,i));return x.atoms.flatMap((_,i)=>{const k=pool.indexOf(f(x,i));if(k<0)return[i];pool.splice(k,1);return[]})}
// First useful difference between an answer and the target, in words.
function explain(ans,goal,A,G){
  if(parts(ans)>1)return A+' is in separate pieces. Join them with a bond.';
  const cnt=m=>{const c={};m.atoms.forEach(a=>c[a.e]=(c[a.e]||0)+1);return c},a=cnt(ans),g=cnt(goal);
  for(const e of new Set([...Object.keys(g),...Object.keys(a)]))if((a[e]||0)!==(g[e]||0))return`${G} has ${g[e]||0} ${NAME[e]} atom${g[e]===1?'':'s'}; ${A.toLowerCase()} has ${a[e]||0}.`;
  const ring=m=>m.bonds.length-m.atoms.length+1,rs=n=>n===0?'no ring':n===1?'one ring':n+' rings';
  if(ring(ans)!==ring(goal))return`${G} has ${rs(ring(goal))}; ${A.toLowerCase()} has ${rs(ring(ans))}.`;
  const q=m=>m.atoms.reduce((t,x)=>t+x.q,0);
  if(q(ans)!==q(goal))return'The charge is different. Check the charged atom and its brackets.';
  const h=m=>m.atoms.reduce((t,x)=>t+x.h,0);
  if(h(ans)!==h(goal))return`${G} has ${h(goal)} hydrogens; ${A.toLowerCase()} has ${h(ans)}. Check the double and triple bonds.`;
  return'You have the right atoms, but something is attached in the wrong place.';
}
