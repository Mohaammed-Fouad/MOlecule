// ---- Start: load saved progress, then show the map ----
const start=d=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v){for(const k of ['stars','pass','seen','exams'])if(v[k])S[k]=v[k];
    if(v.passed)S.pass[0]=true;if(v.exam)S.exams[0]=v.exam}}catch(e){} // the last line reads progress saved before World 2 existed
  for(const w in S.exams)if(!S.exams[w]?.qs?.every(([i,n])=>WORLDS[w]?.pool[i]?.[n]))delete S.exams[w];
  if(d&&d.v===3&&d.P&&d.S){S={...d.S,stars:{...d.S.stars,...S.stars}};P=d.P;setWorld(S.w);try{return play()}catch(e){S.view='map'}}
  setWorld(d?.v===3?d.S.w:S.pass[0]?1:0);mapView()};
addEventListener('hashchange',()=>{if(S.view==='map')mapView()});
start();
