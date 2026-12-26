// ---- Map screen ----
const got=l=>LEVELS[l].items.map((_,i)=>S.stars[key(l,i)]).filter(x=>x!==undefined);
const full=l=>got(l).length===LEVELS[l].items.length;
function mapView(){
  document.title=BRAND.name;
  const xy=[[70,120],[160,70],[250,120],[340,70],[430,120],[520,70],[610,120],[700,70],[790,120]];
  const WD=WORLDS[S.w],passed=S.pass[S.w],last=S.w===WORLDS.length-1,nw='World '+(S.w+2);
  let g='';for(let i=0;i<8;i++){const[a,b]=xy[i],[c,d]=xy[i+1];g+=`<path d="M${a} ${b}L${c} ${d}" stroke="var(--ink)" stroke-width="6"/>`+(i%2?`<path d="M${a+14} ${b-6}L${c-14} ${d-20}" stroke="var(--ink)" stroke-width="4"/>`:'')}
  g+=`<path d="M790 120 880 70" stroke="var(--ink)" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round"/>`;
  xy.forEach(([x,y],i)=>{const all=full(i);
    g+=`<g data-lv="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="27" fill="${all?'var(--ink)':'var(--go)'}" stroke="var(--ink)" stroke-width="4"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="21" font-weight="800" style="fill:${all?'var(--bg)':'var(--goink)'}">${all?'✓':i+1}</text><text x="${x}" y="${y===70?28:y+52}" text-anchor="middle" font-size="17" font-weight="700">${LEVELS[i].short}</text></g>`});
  g+=`<g data-exam="1" style="cursor:pointer"><rect x="856" y="40" width="68" height="58" rx="12" fill="${passed?'var(--ok)':'var(--brand)'}" stroke="var(--ink)" stroke-width="4"/><path d="M878 66v-7a12 12 0 0 1 ${passed?'23 -4':'24 0v7'}" fill="none" stroke="#fff6ea" stroke-width="5"/><rect x="872" y="65" width="36" height="24" rx="5" fill="#fff6ea"/><text x="890" y="124" text-anchor="middle" font-size="17" font-weight="700">Exam</text></g>`;
  const ready=LEVELS.every((_,i)=>full(i)),ex=S.exams[S.w];
  app.innerHTML=`<div class="hero">${hex()}<div><h1><b>${esc(BRAND.name.slice(0,BRAND.gold))}</b>${esc(BRAND.name.slice(BRAND.gold))}</h1><p>${esc(BRAND.promise)}</p></div></div>
  <div class="row worlds" role="group" aria-label="Worlds">${WORLDS.map((w,i)=>`<button data-w="${i}" aria-pressed="${i===S.w}" ${openWorld(i)?'':'disabled'}>${w.name}: ${w.topic}${openWorld(i)?'':' (locked)'}</button>`).join('')}</div>
  <p>${esc(WD.line)}</p>
  <div class="scroll"><svg id="map" viewBox="0 0 950 190" style="min-width:680px" role="img" aria-label="Map: nine levels in a chain, ending in the exam">${g}</svg></div>
  <div class="card gate"><div><h2>${passed?'Exam passed':'The exam'}</h2><p>${passed?(last?'You have finished everything built so far. More worlds will follow.':`${nw} is open to you.`):`${EXAM} new problems, no hints, no time limit.${WD.calc?' A calculator is allowed and formulas are shown.':''} Get ${PASS} right to ${last?'finish this world':'open '+nw}.${ready?'':' Finish the nine levels first if the topics are new to you.'}`}</p></div><div class="row" style="flex:none">${passed&&!last?`<button class="main" data-w="${S.w+1}">Go to ${nw}</button>`:''}<button class="${passed&&!last?'':'main'}" data-exam="1">${ex?`Continue at problem ${ex.res.length+1}`:passed?'Take it again':'Take the exam'}</button></div></div>
  <div class="levels">${LEVELS.map((l,i)=>{const d=got(i),t=d.reduce((a,b)=>a+b,0),n=l.items.length;return`<div class="card"><h2>${i+1}. ${l.name}</h2><p>${l.about}</p><p class="small">${d.length} of ${n} solved${d.length?`, ${t} of ${3*n} stars`:''}</p><button class="${d.length===n?'':'main'}" data-lv="${i}">${d.length===n?'Play again':d.length?'Continue':'Start'}</button></div>`}).join('')}</div>
  <div class="foot"><a href="about.html">About this project</a><span class="small">Your progress is kept in this browser only.</span></div>
  ${Object.keys(S.stars).length||S.pass.length||ex?'<div class="row"><button id="reset">Clear my progress</button></div>':''}`;
  app.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const l=+b.dataset.lv;const n=LEVELS[l].items.findIndex((_,i)=>S.stars[key(l,i)]===undefined);open(l,n<0?0:n)});
  app.querySelectorAll('[data-exam]').forEach(b=>b.onclick=startExam);
  app.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{setWorld(+b.dataset.w);mapView();scrollTo(0,0)});
  const r=$('#reset');if(r)r.onclick=()=>{if(r.dataset.sure){S.stars={};S.pass=[];S.exams={};S.seen=[];setWorld(0);save();mapView()}else{r.dataset.sure=1;r.textContent='Tap again to clear everything'}};
}
const toMap=()=>{S.view='map';P=null;mapView();scrollTo(0,0)};
function fresh(it){
  P={hints:0,tries:0,done:false,say:'',mood:'',atoms:[],bonds:[],undo:[],tool:'C',text:it.bad||'',diag:it.t!=='fix',w:innerWidth<620?380:600,flag:[],figFlag:[],mark:-1,val:null,wrong:[],perm:[]};
  if(it.t==='pick')P.perm=mix(it.opts.length);
  if(it.t==='order'){P.val=[];do P.perm=mix(it.list.length);while(P.perm.every((x,i)=>x===i))}
  if(it.t==='match'){P.val=it.pairs.map(()=>-1);P.perm=mix(it.pairs.length)}
  if(it.t==='bits')P.val=FRAGS.map(()=>0);
  if(it.t==='matrix'||it.t==='calc')P.val={};
  if(it.t==='tap')P.val=[];
  if(it.t==='angle')P.val=100;
  play();scrollTo(0,0)}
function open(l,n){S.view='play';S.lv=l;S.n=n;fresh(LEVELS[l].items[n])}

// ---- Exam: one problem per level plus three more, unseen ones first ----
function startExam(){
  if(!S.exams[S.w]){const take=(id,not)=>{const all=mix(POOL[id].length).filter(i=>!not.includes(id+i));return all.find(i=>!S.seen.includes(id+i))??all[0]};
    const ids=Object.keys(POOL),extra=mix(6).slice(0,3).map(i=>WORLDS[S.w].extra[i]),qs=[];
    for(const id of ids)for(let k=0;k<(extra.includes(id)?2:1);k++){const i=take(id,qs.map(q=>q[0]+q[1]));qs.push([id,i])}
    S.exams[S.w]={qs,res:[]};const now=qs.map(q=>q[0]+q[1]);
    // Forget old sightings once a topic has run out, so later retakes rotate too
    S.seen=[...S.seen.filter(k=>!now.includes(k)&&(POOL[k.replace(/\d+$/,'')]||[0]).some((_,i)=>![...S.seen,...now].includes(k.replace(/\d+$/,'')+i))),...now];save()}
  S.view='exam';S.n=S.exams[S.w].res.length;fresh(cur())}
function examNext(ok){S.exams[S.w].res.push(ok?1:0);
  if(S.exams[S.w].res.length<S.exams[S.w].qs.length){save();S.n++;fresh(cur());return}
  const {qs,res}=S.exams[S.w],sc=res.reduce((a,b)=>a+b,0),ok2=sc>=PASS,more=S.w<WORLDS.length-1;if(ok2)S.pass[S.w]=true;delete S.exams[S.w];save();S.view='map';P=null;
  const by={};qs.forEach(([id],i)=>{(by[id]??=[]).push(res[i])});
  app.innerHTML=`<div class="card" style="text-align:center;padding-block:32px"><div style="width:130px;margin:auto">${hex(ok2?'yes':'no',ok2?'hop':'')}</div><h1>${ok2?'You passed':'Not yet'}</h1><p style="margin-inline:auto">${sc} of ${qs.length} right. ${ok2?(more?`World ${S.w+2} is open to you.`:'You have finished this world.'):`You need ${PASS}. Replay the levels marked below, then try again with other problems.`}</p>
   <div class="res">${LEVELS.map((l,i)=>{const r=by[l.id],g=r.reduce((a,b)=>a+b,0);return`<div><span><b>${l.name}</b><br><span class="small">${g} of ${r.length} right</span></span>${g<r.length?`<button data-lv="${i}">Replay</button>`:'<span aria-hidden="true">✓</span>'}</div>`}).join('')}</div>
   <div class="row" style="justify-content:center">${ok2&&more?`<button class="main" id="nw">Go to World ${S.w+2}</button>`:''}<button class="${ok2&&more?'':'main'}" id="back">Map</button></div></div>`;
  $('#back').onclick=toMap;if($('#nw'))$('#nw').onclick=()=>{setWorld(S.w+1);toMap()};app.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>open(+b.dataset.lv,0));scrollTo(0,0)}

// ---- Problem types: title, side (left), work (right), wire, grade, solve ----
const cur=()=>S.view==='exam'?POOL[S.exams[S.w].qs[S.n][0]][S.exams[S.w].qs[S.n][1]]:LEVELS[S.lv].items[S.n];
const wrongN=(n,all,what)=>`${all-n} of ${all} ${what} right. The others are outlined in red.`;
const truth=it=>{const m=goalOf(it.mol),n=m.atoms.length,A=Array.from({length:n},()=>Array(n).fill(0));
  if(it.k!=='dist'){m.bonds.forEach(b=>{A[b.a][b.b]=A[b.b][b.a]=it.k==='adj'?1:b.o});return A}
  for(let i=0;i<n;i++){const d=Array(n).fill(-1);d[i]=0;const q=[i];while(q.length){const k=q.shift();for(const j of nbr(m,k))if(d[j]<0){d[j]=d[k]+1;q.push(j)}}A[i]=d}return A};
const wireAll=(q,f)=>app.querySelectorAll(q).forEach(e=>f(e));
const lineAns=it=>typeof it.a==='string'?ANS[it.a]:it.a;
const smilesWork=()=>`<label for="ans">Your SMILES</label><input id="ans" value="${esc(P.text)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" ${P.done?'readonly':''}>
  ${P.done?'':`<div class="row keys" style="margin-top:8px" role="group" aria-label="Symbols">${['(',')','=','#','[',']','+','-','1','c','C','N','O','H'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div>`}${P.mark>=0?`<p class="mono" style="font-size:20px;margin:12px 0 0" aria-label="Problem position">${marked(P.text,P.mark)}</p>`:''}`;
const wireSmiles=()=>{const a=$('#ans');if(!a)return;a.oninput=()=>{P.text=a.value};
  wireAll('[data-key]',b=>b.onclick=()=>{const p=a.selectionStart??a.value.length,q=a.selectionEnd??p;a.value=a.value.slice(0,p)+b.dataset.key+a.value.slice(q);P.text=a.value;a.focus();a.setSelectionRange(p+1,p+1)})};
const gradeSmiles=it=>{
  P.text=P.text.trim();if(!P.text)return{blank:'Type a SMILES string first.'};
  const goal=goalOf(it.s);let ans;try{ans=readSmiles(P.text)}catch(e){P.mark=e.pos;return{msg:(e.kind==='syntax'?'<b>Syntax.</b> ':'<b>Chemistry.</b> ')+esc(e.message)}}
  if(same(ans,goal))return{ok:true,more:P.text===it.s?'':`Another spelling of the same molecule is <b>${esc(it.s)}</b>.`};
  let f=odd(goal,ans,env0);if(!f.length)f=odd(goal,ans);P.figFlag=f.length<goal.atoms.length?f:[];
  return{msg:explain(ans,goal,'Your string','The drawing')+(P.figFlag.length?' The circled part of the drawing is not in your string yet.':'')}};
// Everything that can stand beside a question
const tableHtml=t=>`<div class="scroll"><table class="tb"><tr>${t[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr>${t.slice(1).map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
const rowsHtml=t=>`<div class="scroll"><table class="fp">${t.map(([n,b])=>`<tr><th scope="row">${esc(n)}</th>${[...b].map(x=>`<td class="${x==='1'?'on':''}">${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
const scree=v=>{const m=Math.max(...v),w=300/v.length;return`<svg class="fig" viewBox="-6 -6 326 212" role="img" aria-label="Scree plot: ${v.map((x,i)=>`PC${i+1} ${x}%`).join(', ')}">${v.map((x,i)=>{const h=140*x/m;return`<rect x="${i*w+5}" y="${170-h}" width="${w-10}" height="${h}" rx="4" fill="var(--go)"/><text x="${i*w+w/2}" y="${162-h}" text-anchor="middle" font-size="14" font-weight="700" style="fill:var(--ink)">${x}%</text><text x="${i*w+w/2}" y="190" text-anchor="middle" font-size="13" style="fill:var(--ink)">PC${i+1}</text>`}).join('')}<path d="M0 171H306" stroke="var(--ink)" stroke-width="2"/></svg>`};
// An arrow from the centre; its label sits past the tip, or outside the circle of radius R
const arrow=(x,y,s,n,R=0)=>{const X=x*s,Y=-y*s,L=Math.hypot(X,Y),u=X/L,v=Y/L,D=Math.max(L,R)+7;return`<path d="M0 0L${X} ${Y}M${X-u*9-v*5} ${Y-v*9+u*5}L${X} ${Y}L${X-u*9+v*5} ${Y-v*9-u*5}" fill="none" stroke="var(--red)" stroke-width="2.5"/><text x="${u*D}" y="${v*D+(v>.5?12:v<-.5?-1:5)}" text-anchor="${u>.5?'start':u<-.5?'end':'middle'}" font-size="15" font-weight="700" style="fill:var(--ink)">${esc(n)}</text>`};
const axes=(r,x,y)=>`<path d="M${-r} 0H${r}M0 ${-r}V${r}" stroke="var(--mute)" stroke-dasharray="4 4"/><text x="${x}" y="${y}" font-size="14" style="fill:var(--mute)">across: PC1, up: PC2</text>`;
const circle=v=>`<svg class="fig" viewBox="-185 -138 370 292" role="img" aria-label="Correlation circle: ${v.map(([n,x,y])=>`${n} at ${x}, ${y}`).join('; ')}"><circle r="112" fill="none" stroke="var(--ink)" stroke-width="2"/>${axes(112,-160,150)}${v.map(([n,x,y])=>arrow(x,y,112,n,112)).join('')}</svg>`;
// A repeatable cloud of points: centre, long and short spread, angle
const cloud=(n,cx,cy,l,s,deg,seed)=>{let k=seed;const rnd=()=>(k=(k*16807)%2147483647)/2147483647,g=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd()),t=deg*Math.PI/180;return Array.from({length:n},()=>{const a=Math.max(-2,Math.min(2,g()))*l,b=Math.max(-2,Math.min(2,g()))*s;return[cx+a*Math.cos(t)-b*Math.sin(t),cy+a*Math.sin(t)+b*Math.cos(t)]})};
const dots=(p,c)=>p.map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${(-y).toFixed(1)}" r="5" fill="${c}" stroke="var(--card)"/>`).join('');
const biplot=()=>`<svg class="fig" viewBox="-175 -128 350 270" role="img" aria-label="Molecules on PC1 and PC2. A coloured group lies far to the right. Arrows: weight and logP point right, donors points up.">${axes(118,-160,138)}${dots(cloud(34,-55,-14,34,28,20,77),'var(--mute)')}${dots(cloud(13,132,-22,14,12,0,5),'var(--go)')}${arrow(.62,.2,112,'Weight')}${arrow(.6,-.52,112,'logP')}${arrow(-.05,.85,112,'Donors')}</svg>`;
const chart=it=>it.scree?scree(it.scree):it.circle?circle(it.circle):it.biplot?biplot():'';
const beside=it=>[it.mol&&it.t!=='tap'?figure(it.mol,[],it.num):'',it.mols?`<div class="mols">${it.mols.map(([n,s])=>`<div>${figure(s)}<p class="small" style="text-align:center;margin:0">${n}</p></div>`).join('')}</div>`:'',it.table?tableHtml(it.table):'',it.rows?rowsHtml(it.rows):'',it.file?fileView(it.file):'',it.f?`<p class="formula">${esc(it.f)}</p>`:''].join('');
// The angle puzzle: the true answer is the main axis of the covariance matrix
const CLOUDS=[cloud(40,0,0,62,17,30,11),cloud(40,0,0,58,16,140,23)].map(p=>{const mx=p.reduce((t,a)=>t+a[0],0)/p.length,my=p.reduce((t,a)=>t+a[1],0)/p.length;return p.map(([x,y])=>[x-mx,y-my])});
const mainAxis=p=>{let a=0,b=0,c=0;p.forEach(([x,y])=>{a+=x*x;b+=y*y;c+=x*y});return((Math.atan2(2*c,a-b)/2*180/Math.PI)+180)%180};
const anglePlot=(p,deg)=>{const t=deg*Math.PI/180,u=Math.cos(t),v=Math.sin(t);return`<path d="M${-170*u} ${170*v}L${170*u} ${-170*v}" stroke="var(--red)" stroke-width="3"/>${p.map(([x,y])=>{const d=x*u+y*v;return`<path d="M${x.toFixed(1)} ${(-y).toFixed(1)}L${(d*u).toFixed(1)} ${(-d*v).toFixed(1)}" stroke="var(--mute)" stroke-width="1"/>`}).join('')}${dots(p,'var(--go)')}${p.map(([x,y])=>{const d=x*u+y*v;return`<circle cx="${(d*u).toFixed(1)}" cy="${(-d*v).toFixed(1)}" r="3" fill="var(--red)"/>`}).join('')}`};
const readNum=s=>{s=String(s??'').trim().replace(',','.').replace(/[−–]/g,'-');return/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)?+s:NaN};
const near=(x,a)=>Math.abs(x-a)<=(Number.isInteger(a)?.0051:.0101);
const shown=a=>String(a).replace('-','−');
const TYPES={
draw:{title:()=>'Draw this molecule',side:it=>`<p class="mono">${esc(it.s)}</p>`,
  work:it=>`<div class="row" role="group" aria-label="Drawing tools" style="margin-bottom:8px">${[['C','C'],['O','O'],['N','N'],...(it.ring?[['ring','Ring of 6']]:[]),['del','Erase']].map(([k,t])=>`<button data-tool="${k}" aria-pressed="${P.tool===k}">${t}</button>`).join('')}<button id="undo">Undo</button><button id="clear">Clear</button></div>
   <svg id="pad" viewBox="0 0 ${P.w} 380" role="application" aria-label="Drawing pad"></svg><p class="small" style="margin:8px 0 0">Tap an empty spot to place an atom. Tap an atom to grow from it, or drag from it to choose a direction or join two atoms. Tap a bond to change single, double, triple.</p>`,
  wire:()=>pad(),solve:it=>place(it.s),
  grade:it=>{if(!P.atoms.length)return{blank:'The pad is empty. Tap it to place your first atom.'};
    const goal=goalOf(it.s);let ans;try{ans=finish(P.atoms.map(a=>({...a,q:0,h:null})),P.bonds.map(b=>({...b})))}catch(e){P.flag=[e.atom];return{msg:esc(e.message)}}
    if(same(ans,goal))return{ok:true};
    let f=odd(ans,goal,env0);if(!f.length)f=odd(ans,goal);P.flag=f.length<ans.atoms.length?f:[];
    return{msg:explain(ans,goal,'Your drawing','The string')+(P.flag.length?' Start with the circled atom'+(P.flag.length>1?'s.':'.'):'')}}},
write:{title:it=>`Write a SMILES string for ${it.name}`,side:it=>figure(it.s,P.figFlag),work:smilesWork,wire:wireSmiles,grade:gradeSmiles,solve:it=>{P.text=it.s}},
fix:{title:it=>P.diag?`Fix the string so it gives ${it.name}`:'What is wrong with this string?',
  side:it=>`<p class="mono">${marked(it.bad,P.badMark??-1)}</p>`+(P.diag?figure(it.s,P.figFlag):''),
  work:()=>P.diag?smilesWork():`<div class="opts"><button data-diag="syntax"><b>Syntax:</b> it cannot be read</button><button data-diag="chemistry"><b>Chemistry:</b> it can be read, but the molecule is impossible</button></div>`,
  wire:it=>{wireSmiles();wireAll('[data-diag]',b=>b.onclick=()=>{const right=b.dataset.diag===it.k;
    if(S.view==='exam'){P.diag=true;P.diagOk=right;return play()}
    if(right){let e;try{readSmiles(it.bad)}catch(x){e=x}P.diag=true;P.badMark=e.pos;tell('Yes. '+esc(e.message)+' Now repair it.','')}
    else{P.tries++;tell(it.k==='syntax'?'Look again. Can you read this string to the end without breaking a writing rule?':'Look again. Every symbol here follows the writing rules, so the fault is in the molecule itself.','no')}play()})},
  grade:it=>{const r=gradeSmiles(it);if(S.view==='exam'&&!P.diagOk)r.ok=false;return r},solve:it=>{P.text=it.s}},
pick:{title:it=>it.q,side:beside,
  work:it=>`${chart(it)}<div class="opts" role="group" aria-label="Answers">${P.perm.map(i=>`<button data-o="${i}" class="${P.done&&i===0?'good':P.wrong.includes(i)?'bad':''}" aria-pressed="${P.val===i}" ${P.done||P.wrong.includes(i)?'disabled':''}>${esc(it.opts[i][0])}</button>`).join('')}</div>`,
  wire:()=>wireAll('[data-o]',b=>b.onclick=()=>{P.val=+b.dataset.o;wireAll('[data-o]',x=>x.setAttribute('aria-pressed',x===b))}),
  grade:it=>{if(P.val===null)return{blank:'Choose an answer first.'};if(P.val===0)return{ok:true};const w=it.opts[P.val][1]||'';P.wrong.push(P.val);P.val=null;return{msg:'Not that one. '+esc(w)}},solve:()=>{P.val=0}},
match:{title:it=>it.q,side:beside,
  work:it=>P.perm.map(i=>`<div class="pair"><label for="m${i}" style="margin:0">${esc(it.pairs[i][0])}</label><select id="m${i}" data-m="${i}" class="${P.wrong.includes(i)?'bad':''}" ${P.done?'disabled':''}><option value="-1">Choose…</option>${it.opts.map((o,k)=>`<option value="${k}" ${P.val[i]===k?'selected':''}>${esc(o)}</option>`).join('')}</select></div>`).join(''),
  wire:()=>wireAll('[data-m]',s=>s.onchange=()=>{P.val[+s.dataset.m]=+s.value;s.className=''}),
  grade:it=>{if(P.val.includes(-1))return{blank:'Choose an answer for every row.'};P.wrong=it.pairs.flatMap((p,i)=>p[1]===P.val[i]?[]:[i]);return P.wrong.length?{msg:wrongN(P.wrong.length,it.pairs.length,'rows are')}:{ok:true}},solve:it=>{P.val=it.pairs.map(p=>p[1])}},
order:{title:it=>it.q,side:()=>'',
  work:it=>`<p class="small">Tap them in order. Tap one again to take it back.</p><div class="opts">${P.perm.map(i=>{const k=P.val.indexOf(i);return`<button data-o="${i}" aria-pressed="${k>=0}" ${P.done?'disabled':''}>${k>=0?`<b>${k+1}.</b> `:''}${esc(it.list[i])}</button>`}).join('')}</div>`,
  wire:()=>wireAll('[data-o]',b=>b.onclick=()=>{const i=+b.dataset.o,k=P.val.indexOf(i);if(k>=0)P.val=P.val.slice(0,k);else P.val.push(i);play();$(`[data-o="${i}"]`)?.focus({preventScroll:true})}),
  grade:it=>{if(P.val.length<it.list.length)return{blank:'Put every item in order first.'};const k=P.val.findIndex((x,i)=>x!==i);if(k<0)return{ok:true};P.val=P.val.slice(0,k);return{msg:k?`The first ${k===1?'one is':k+' are'} right. Look again at place ${k+1}.`:'Look again at which one comes first.'}},solve:it=>{P.val=it.list.map((_,i)=>i)}},
num:{title:it=>it.q,side:beside,
  work:it=>`${chart(it)}<label for="nm">Your answer</label><input id="nm" inputmode="numeric" value="${esc(P.text)}" autocomplete="off" ${P.done?'readonly':''} style="max-width:160px">`,
  wire:()=>{const a=$('#nm');a.oninput=()=>{P.text=a.value}},
  grade:it=>{if(!/^\d+$/.test(P.text.trim()))return{blank:'Type a whole number first.'};return+P.text===lineAns(it)?{ok:true}:{msg:`It is not ${+P.text}. Go through it again step by step.`}},solve:it=>{P.text=String(lineAns(it))}},
matrix:{title:it=>it.sum?'Fill in the distances and add them up':({adj:'Fill in the adjacency matrix',bond:'Fill in the bond matrix',dist:'Fill in the distance matrix'})[it.k],side:it=>beside({...it,num:1}),
  work:it=>{const n=goalOf(it.mol).atoms.length,r=[...Array(n).keys()];return`<p class="small">Fill in the white cells. ${it.k==='adj'?'1 if bonded, 0 if not.':it.k==='bond'?'The bond order, or 0 for no bond.':'The number of bonds on the shortest path.'}</p><div class="scroll"><table class="mx"><tr><td></td>${r.map(j=>`<th scope="col">${j+1}</th>`).join('')}</tr>${r.map(i=>`<tr><th scope="row">${i+1}</th>${r.map(j=>i<j?`<td><input id="x${i}-${j}" data-x="${i}-${j}" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Atoms ${i+1} and ${j+1}" class="${P.wrong.includes(i+'-'+j)?'bad':''}" value="${esc(P.val[i+'-'+j]??'')}" ${P.done?'readonly':''}></td>`:`<td class="off" data-y="${j}-${i}">${i===j?0:esc(P.val[j+'-'+i]??'')}</td>`).join('')}</tr>`  ).join('')}</table></div>${it.sum?`<div class="pair"><label for="xs" style="margin:0">Wiener index, W</label><input id="xs" inputmode="numeric" autocomplete="off" class="${P.wrong.includes('sum')?'bad':''}" value="${esc(P.val.sum??'')}" ${P.done?'readonly':''}></div>`:''}`},
  wire:()=>{const xs=$('#xs');if(xs)xs.oninput=()=>{P.val.sum=xs.value;xs.className=''};const all=[...app.querySelectorAll('[data-x]')];all.forEach((a,k)=>{a.onfocus=()=>a.select();a.oninput=()=>{a.value=a.value.replace(/\D/g,'');a.className='';P.val[a.dataset.x]=a.value;$(`[data-y="${a.dataset.x}"]`).textContent=a.value;if(a.value)(all[k+1]||xs)?.focus()}})},
  grade:it=>{const T=truth(it),c=[];T.forEach((r,i)=>r.forEach((v,j)=>i<j&&c.push([i+'-'+j,v])));if(it.sum)c.push(['sum',it.sum]);if(c.some(([k])=>!P.val[k]))return{blank:'Fill in every white cell. Write 0 where there is nothing.'};
    P.wrong=c.filter(([k,v])=>+P.val[k]!==v).map(x=>x[0]);return P.wrong.length?{msg:wrongN(P.wrong.length,c.length,'cells are')}:{ok:true}},
  solve:it=>{truth(it).forEach((r,i)=>r.forEach((v,j)=>{if(i<j)P.val[i+'-'+j]=String(v)}));if(it.sum)P.val.sum=String(it.sum);P.wrong=[]}},
calc:{title:it=>it.q,side:beside,
  work:it=>it.fields.map(([l],i)=>`<div class="pair"><label for="f${i}" style="margin:0">${esc(l)}</label><input id="f${i}" data-f="${i}" inputmode="text" autocomplete="off" class="${P.wrong.includes(i)?'bad':''}" value="${esc(P.val[i]??'')}" ${P.done?'readonly':''}></div>`).join(''),
  wire:()=>wireAll('[data-f]',a=>a.oninput=()=>{P.val[a.dataset.f]=a.value;a.className=''}),
  grade:it=>{const v=it.fields.map((_,i)=>readNum(P.val[i]));if(v.some(Number.isNaN))return{blank:'Write a number in every box.'};
    P.wrong=v.flatMap((x,i)=>near(x,it.fields[i][1])?[]:[i]);return P.wrong.length?{msg:it.fields.length>1?wrongN(P.wrong.length,it.fields.length,'values are'):'Not yet. Check each step of the calculation.'}:{ok:true}},
  solve:it=>{it.fields.forEach(([,a],i)=>P.val[i]=shown(a))}},
tap:{title:it=>it.q,side:()=>'',
  work:it=>{const m=goalOf(it.mol),k=54,xs=m.atoms.map(a=>a.x*k),ys=m.atoms.map(a=>a.y*k);m.atoms.forEach(a=>{a.x*=k;a.y*=k});const x=Math.min(...xs)-46,y=Math.min(...ys)-40,w=Math.max(...xs)-x+46,h=Math.max(...ys)-y+40;
    return`<svg class="fig tapfig" viewBox="${x} ${y} ${w} ${h}" role="group" aria-label="Structure drawing with atoms to tap">${m.atoms.map((a,i)=>P.val.includes(i)?`<circle cx="${a.x}" cy="${a.y}" r="19" fill="var(--guide)" opacity=".45"/>`:'').join('')}${drawMol(m,{num:it.num,flag:P.wrong})}${m.atoms.map((a,i)=>`<circle data-at="${i}" cx="${a.x}" cy="${a.y}" r="25" fill="transparent" ${P.done?'':`tabindex="0" role="button" style="cursor:pointer"`} aria-pressed="${P.val.includes(i)}" aria-label="Atom ${i+1}, ${NAME[a.e]}${a.h?` with ${a.h} H`:''}"/>`).join('')}</svg><p class="small">${P.val.length} selected. Tap an atom again to let it go.</p>`},
  wire:()=>{if(!P.done)wireAll('[data-at]',c=>{const go=()=>{const i=+c.dataset.at;P.val=P.val.includes(i)?P.val.filter(x=>x!==i):[...P.val,i];P.wrong=[];play();$(`[data-at="${i}"]`)?.focus({preventScroll:true})};c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})},
  answer:it=>{if(!it.ball)return TAP[it.mol+'|'+it.sm];const row=truth({mol:it.mol,k:'dist'})[it.ball[0]-1];return row.flatMap((d,i)=>d<=it.ball[1]?[i]:[])},
  grade:it=>{if(!P.val.length)return{blank:'Tap at least one atom first.'};const a=TYPES.tap.answer(it),extra=P.val.filter(i=>!a.includes(i)),miss=a.filter(i=>!P.val.includes(i)).length;if(!extra.length&&!miss)return{ok:true};
    P.wrong=extra;return{msg:[extra.length?`${extra.length===1?'The circled atom does':'The circled atoms do'} not belong.`:'',miss?`${miss} ${miss===1?'atom is':'atoms are'} still missing.`:''].join(' ')}},
  solve:it=>{P.val=[...TYPES.tap.answer(it)]}},
angle:{title:it=>it.q,side:()=>'',
  work:it=>`<svg class="fig" id="ap" viewBox="-180 -135 360 270" role="img" aria-label="Cloud of points with a line you can turn">${anglePlot(CLOUDS[it.data],P.val)}</svg><label for="an">Turn the line</label><input type="range" id="an" min="0" max="179" value="${P.val}" ${P.done?'disabled':''}>`,
  wire:it=>{const a=$('#an');a.oninput=()=>{P.val=+a.value;P.moved=true;$('#ap').innerHTML=anglePlot(CLOUDS[it.data],P.val)}},
  grade:it=>{if(!P.moved)return{blank:'Move the slider first.'};const t=mainAxis(CLOUDS[it.data]),d=Math.abs(P.val-t),e=Math.min(d,180-d);return e<=7?{ok:true}:{msg:e<=20?'Close. The red points can still spread out a little more.':'The red points are bunched together. Turn the line towards the long direction of the cloud.'}},
  solve:it=>{P.val=Math.round(mainAxis(CLOUDS[it.data]));P.moved=true}},
line:{title:it=>it.q,side:()=>'',
  work:it=>fileView(it.file,true),
  wire:()=>wireAll('[data-ln]',b=>b.onclick=()=>{if(P.done)return;P.val=+b.dataset.ln;wireAll('[data-ln]',x=>x.setAttribute('aria-pressed',x===b))}),
  grade:it=>{if(P.val===null)return{blank:'Tap a line first.'};return P.val===lineAns(it)?{ok:true}:{msg:`Line ${P.val+1} is ${lineKind(it.file,P.val)}.`+' Try another line.'}},solve:it=>{P.val=lineAns(it)}},
bits:{title:it=>`Write the fingerprint of ${it.name}`,side:it=>figure(it.mol),
  work:()=>`<p class="small">Tap a bit to switch it between 0 and 1.</p><div class="bits">${FRAGS.map((f,i)=>`<button data-b="${i}" aria-pressed="${!!P.val[i]}" class="${P.wrong.includes(i)?'bad':''}" ${P.done?'disabled':''}><b>${P.val[i]}</b>${f}</button>`).join('')}</div><p class="strip" id="strip">${P.val.join('')}</p>`,
  wire:()=>wireAll('[data-b]',b=>b.onclick=()=>{const i=+b.dataset.b;P.val[i]=1-P.val[i];b.setAttribute('aria-pressed',!!P.val[i]);b.className='';b.firstChild.textContent=P.val[i];$('#strip').textContent=P.val.join('')}),
  grade:it=>{P.wrong=BITS[it.mol].flatMap((v,i)=>v===P.val[i]?[]:[i]);return P.wrong.length?{msg:wrongN(P.wrong.length,8,'bits are')}:{ok:true}},solve:it=>{P.val=[...BITS[it.mol]]}}};
// Says what a line of a MOL or SDF file is
function lineKind(f,i){const L=FILES[f];let k=0;for(let j=0;j<i;j++)if(L[j]==='$$$$')k=j+1;const r=i-k,l=L[i],n=+L[k+3].slice(0,3),b=+L[k+3].slice(3,6);
  return r<3?'a header line':r===3?'the counts line':r<4+n?`the line of atom ${r-3}`:r<4+n+b?`a bond line (atoms ${+l.slice(0,3)} and ${+l.slice(3,6)}, type ${+l.slice(6,9)})`:l.startsWith('M  CHG')?'the charge line':l==='M  END'?'the end of the molfile':l==='$$$$'?'the end of a record':'part of a data field'}
const fileView=(f,tap)=>`<div class="scroll file">${FILES[f].map((l,i)=>tap?`<button data-ln="${i}" aria-pressed="${P.val===i}" aria-label="Line ${i+1}: ${esc(l)||'blank'}">${esc(l)||' '}</button>`:`<button tabindex="-1" style="cursor:default">${esc(l)||' '}</button>`).join('')}</div>`;

// ---- Problem screen ----
function tell(t,mood){P.say=t;P.mood=mood}
function marked(s,p){return p<0||p>=s.length?esc(s):esc(s.slice(0,p))+'<mark>'+esc(s[p])+'</mark>'+esc(s.slice(p+1))}
function play(){
  const it=cur(),T=TYPES[it.t],exam=S.view==='exam',n=exam?S.exams[S.w].qs.length:LEVELS[S.lv].items.length,wide=it.t==='line';
  const pips=[...Array(n).keys()].map(i=>`<i class="${i===S.n?'now':(exam?i<S.n:S.stars[key(S.lv,i)]!==undefined)?'done':''}"></i>`).join('');
  const say=exam?(P.say?`<div class="bub no"><p>${P.say}</p></div>`:''):`<div class="say" aria-live="polite">${hex(P.mood,P.mood==='yes'?'hop':'')}<div class="bub ${P.mood}"><p>${P.say||it.teach}</p>${P.mood==='yes'&&P.say?`<p>${it.teach}</p>`:''}${P.hints?`<p><b>Hint:</b> ${it.hints.slice(0,P.hints).map(esc).join(' ')}</p>`:''}</div></div>`;
  const acts=exam?(P.diag?'<button class="main" id="check">Submit answer</button>':''):P.done?`<button class="main" id="next">${S.n<n-1?'Next puzzle':'Finish level'}</button>${S.stars[key(S.lv,S.n)]<3?'<button id="again">Try again for 3 stars</button>':''}`
    :(P.diag?`<button class="main" id="check">Check</button>`:'')+(P.hints<2?`<button id="hint">Hint</button>`:P.diag?`<button id="show">Show me the answer</button>`:'');
  app.innerHTML=`<div class="top"><button id="back">Map</button><div class="row"><b>${exam?`Exam, problem ${S.n+1} of ${n}`:LEVELS[S.lv].name}</b><div class="pips" role="img" aria-label="Problem ${S.n+1} of ${n}">${pips}</div></div></div>
   <div class="play two pic"><div class="card task"><h2>${esc(T.title(it))}</h2>${T.side(it)}</div>
   <div class="card work">${T.work(it)}</div>
   <div class="card talk">${say}<div class="row" style="margin-top:${say?14:0}px">${acts}</div></div></div>`;
  const on=(q,f)=>{const e=$(q);if(e)e.onclick=f};
  on('#back',toMap);on('#check',check);on('#hint',()=>{P.hints++;play();$('#hint,#show')?.focus({preventScroll:true})});on('#again',()=>open(S.lv,S.n));
  on('#next',()=>S.n<n-1?open(S.lv,S.n+1):finishView());
  on('#show',()=>{T.solve(it);P.flag=[];P.figFlag=[];P.mark=-1;P.wrong=[];P.done=true;tell('Here is a correct answer. Work out why each part is there, then try it again yourself.','');const k=key(S.lv,S.n);S.stars[k]=S.stars[k]||0;save();play()});
  T.wire(it);
  wireAll('.work input:not([type=range])',a=>a.onkeydown=e=>{if(e.key==='Enter'&&!P.done){e.preventDefault();check()}});
}
function check(){
  const it=cur();P.flag=[];P.figFlag=[];P.mark=-1;if(it.t!=='pick')P.wrong=[];
  const r=TYPES[it.t].grade(it);
  if(S.view==='exam'){if(r.blank){tell(r.blank,'no');play();return}return examNext(r.ok)}
  if(r.blank)tell(r.blank,'no');
  else if(r.ok){const k=key(S.lv,S.n),st=Math.max(1,3-P.hints-P.tries);S.stars[k]=Math.max(S.stars[k]||0,st);save();P.done=true;tell(`<span class="stars" aria-label="${st} of 3 stars">${starText(st)}</span> Correct. ${r.more||''}`,'yes')}
  else{P.tries++;tell(r.msg,'no')}
  play();($('#next')||$('#check'))?.focus({preventScroll:true});$('.talk').scrollIntoView({block:'nearest'})}
function finishView(){S.view='map';const l=S.lv,s=LEVELS[l].items.map((_,i)=>S.stars[key(l,i)]||0),t=s.reduce((a,b)=>a+b,0),weak=s.flatMap((x,i)=>x<3?[i]:[]);P=null;
  app.innerHTML=`<div class="card" style="text-align:center;padding-block:32px"><div style="width:130px;margin:auto">${hex('yes','hop')}</div><h1>${LEVELS[l].name}: done</h1><p style="margin-inline:auto">You earned ${t} of ${3*s.length} stars.${weak.length?' Replay these to make them stick:':' Every puzzle right first time.'}</p>
   <div class="row" style="justify-content:center;margin-bottom:18px">${weak.map(i=>`<button data-re="${i}">Puzzle ${i+1} <span class="stars" aria-label="${s[i]} of 3 stars">${starText(s[i])}</span></button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="main" id="nl">${l<LEVELS.length-1?'Next level':'Take the exam'}</button><button id="back">Map</button></div></div>`;
  $('#back').onclick=toMap;$('#nl').onclick=()=>l<LEVELS.length-1?open(l+1,0):startExam();wireAll('[data-re]',b=>b.onclick=()=>open(l,+b.dataset.re));scrollTo(0,0)}

