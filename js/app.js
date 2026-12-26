
// ---- State ----
const KEY='molquest1',$=q=>document.querySelector(q),app=$('#app'); // KEY holds players' saved stars: keep it when renaming
const PASS=9,EXAM=12;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let S={stars:{},pass:[],seen:[],exams:{},view:'map',w:0,lv:0,n:0};
let LEVELS,POOL;const setWorld=w=>{S.w=w;LEVELS=WORLDS[w].levels;POOL=WORLDS[w].pool};setWorld(0);
const openWorld=w=>w===0||S.pass[w-1]||location.hash==='#preview'; // #preview opens every world, for reviewing
let P=null; // the problem in play
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({stars:S.stars,pass:S.pass,seen:S.seen,exams:S.exams}))}catch(e){}};
const goalOf=s=>{const m=MOLS[s];return finish(m.a.map((a,i)=>({e:a[0],x:a[1],y:a[2],q:a[3],h:a[3]===-1?0:a[3]===1?4-m.b.reduce((t,[p,r,o])=>t+(p===i||r===i?o:0),0):null})),m.b.map(([a,b,o,w])=>({a,b,o,w})))};
const key=(l,i)=>LEVELS[l].id+i;
const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

