const $=s=>document.querySelector(s), midia=matchMedia('(prefers-reduced-motion:reduce)'); let calmo=midia.matches;
const Q=new URLSearchParams(location.search);
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const mistura=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const paraHex=c=>'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join('');
const E={cid:CITIES.find(c=>c.id===(Q.get('cidade')||'rio'))||CITIES[0],dia:0,hora:Q.has('hora')?+Q.get('hora'):new Date().getHours()+new Date().getMinutes()/60,cond:Q.get('tempo'),toca:false,vista:'agora',min:0};
const agoraReal=()=>new Date().getHours()+new Date().getMinutes()/60;

/* ---------- cor da hora: quadros por altura do sol, manha e tarde ---------- */
const K=(a,f0,f1,d0,d1,d2,s,l,o)=>({a,v:[f0,f1,d0,d1,d2,s,l,o].map(hex)});
const NOITE=K(-1,'#050a1c','#10224c','#040919','#0c1d48','#23457e','#0a0f22','#8a9dcc','#2c3c6a');
const NOITE2=K(-.34,'#070d24','#182a5c','#060c22','#15295c','#34548f','#1a1a3a','#8d9dcd','#30406f');
const MANHA=[NOITE,NOITE2,
  K(-.10,'#1b2560','#5e3a7c','#1b2a66','#75589c','#e39a9a','#c86a5a','#c9a6bd','#3a3a70'),
  K(.06,'#2c3f86','#a8475c','#3f5fae','#e79a9f','#ffdba0','#ff9a5a','#ffe0c4','#7d6a9c'),
  K(.26,'#1f5299','#3a6fa8','#3d7fd0','#9cc8ee','#ffeccb','#ffc988','#fff4e4','#8fa3c6'),
  K(.50,'#0a4c9c','#1a70b4','#1c69cc','#5cb0f2','#d6eefd','#fff0cf','#ffffff','#93abc9'),
  K(1,'#08489a','#1670b8','#0f5cc4','#46a4f0','#cdeafc','#fff4da','#ffffff','#94adcc')];
const TARDE=[NOITE,NOITE2,
  K(-.10,'#17205a','#7a3468','#1c2464','#8a4a8c','#ef7d6a','#d8503a','#b98aa8','#33305f'),
  K(.06,'#432a6c','#b43d30','#453a8c','#e2607a','#ffb25e','#ff6a34','#ffc9a0','#74477c'),
  K(.26,'#254b8f','#a65230','#3f6db8','#e8b08c','#ffd690','#ff9a48','#ffe6c2','#93809c'),
  K(.50,'#0a4c9c','#1a70b4','#1f6ac8','#66b3ee','#e2effa','#ffeabf','#ffffff','#93abc9'),MANHA[6]];
const CINZA={partly:[.04,0],cloudy:[.55,.10],drizzle:[.62,.16],rain:[.68,.26],storm:[.72,.46],snow:[.50,.02],fog:[.72,.06],wind:[.08,0],clear:[0,0]};
const FORCA={ /* ralas densas chuva neve nevoa vento chao incl */
  clear:[.10,0,0,0,0,.15,0,0],partly:[.95,0,0,0,0,.25,0,0],cloudy:[.55,.94,0,0,.04,.3,0,0],drizzle:[.3,.95,.34,0,.20,.2,0,.15],
  rain:[.2,1,.8,0,.12,.45,0,.45],storm:[.1,1,1,0,.06,.8,0,.8],snow:[.4,.80,0,1,.16,.25,1,0],fog:[.3,.25,0,0,1,.1,0,0],wind:[1,.10,0,0,0,1,0,0]};
const luma=c=>c[0]*.3+c[1]*.59+c[2]*.11;

function alturaSol(h,d){ const r=d.sunrise,s=d.sunset;
  if(h>=r&&h<=s) return Math.sin((h-r)/(s-r)*Math.PI);
  const n=24-(s-r); let x=h>s?h-s:h+24-s; return -Math.sin(x/n*Math.PI); }
function alvo(){
  const d=dataFor(E.cid).days[E.dia], h=E.hora, hh=d.hours[Math.floor(h)%24], cond=E.cond||hh.c;
  const alt=alturaSol(h,d), meio=(d.sunrise+d.sunset)/2, qs=h<meio&&h>meio-12?MANHA:TARDE;
  let i=0; while(i<qs.length-2&&alt>qs[i+1].a) i++;
  const t=clamp((alt-qs[i].a)/(qs[i+1].a-qs[i].a),0,1), v=qs[i].v.map((c,k)=>mistura(c,qs[i+1].v[k],t));
  const [cz,esc]=CINZA[cond];
  const c=v.map((x,k)=>{ const g=luma(x), alvoC=k<2?[g*.86,g*1.0,g*1.18]:[g*.92,g*1.0,g*1.10]; return mistura(x,alvoC,cz).map(z=>z*(1-esc*(k<2?.75:k===5?1:.9))); });
  const dia=clamp((alt+.16)/.34,0,1), f=FORCA[cond], mare=mareDa(E.cid,d,h);
  let nivel=mare?clamp((mare.h/(E.cid.mare*1.28+.25)),0,1):0;
  const hz=mare?1.02+nivel*.22-1.42:-.34;
  const pd=(h-d.sunrise)/(d.sunset-d.sunrise);
  const la=((h-12)/24-d.moon)*2*Math.PI;
  return {fora:[c[0],c[1]],dentro:[c[2],c[3],c[4]],solCor:c[5],luz:c[6],sombra:c[7],
    sol:[clamp(-Math.cos(clamp(pd,-.15,1.15)*Math.PI),-1,1)*.60,hz+(alt>0?alt*.86:alt*.8)+.02],
    lua:[Math.sin(la)*.55,hz+Math.cos(la)*.80],dia,fase:d.moon,
    ralas:f[0],densas:f[1],chuva:f[2],neve:f[3],nevoa:f[4],vento:Math.max(f[5],clamp(hh.wind/60,0,1)*.6),chao:Math.max(f[6],Math.abs(E.cid.lat)>62?.5:0),incl:f[7],
    mar:mare?1.02+nivel*.22:0,aurora:Math.abs(E.cid.lat)>60&&(cond==='clear'||cond==='partly'||cond==='wind')?clamp((-alt-.12)/.2,0,1)*(cond==='clear'?1:.7):0,
    radar:E.vista==='radar'?1:0,cel:Radar.em(Radar.celulas(E.cid,d,h),E.vista==='radar'?E.min/60:0),des:[E.cid.seed*.731%9,E.cid.seed*.377%7],nasce:d.sunrise,poe:d.sunset,lat:E.cid.lat%10,raio:0,raioS:0,cond,alt};
}
let U=null; const SALTA=['cond','mar','lat','fase','nasce','poe','raio','raioS','cel','des'];
function segue(a,k){ if(!U||k>=1){U={...a};return;}
  for(const n in a){ if(SALTA.includes(n)) U[n]=a[n];
    else if(n==='sol'||n==='lua') U[n]=mistura(U[n],a[n],Math.min(1,k*2.4));
    else if(Array.isArray(a[n][0])) U[n]=U[n].map((c,i)=>mistura(c,a[n][i],k));
    else if(Array.isArray(a[n])) U[n]=mistura(U[n],a[n],k); else U[n]+=(a[n]-U[n])*k; } }

/* ---------- radar: celulas de chuva que andam com o vento ---------- */
const Radar=(()=>{ const memo={};
  function celulas(cid,d,h){ const k=cid.id+d.date.getDate()+Math.floor(h); if(memo[k]) return memo[k];
    const rnd=mulberry32(cid.seed*97+Math.floor(h)*13+d.date.getDate()), hh=d.hours[Math.floor(h)%24], c=E.cond||hh.c;
    const molha={storm:1,rain:.8,drizzle:.42,snow:.5}[c]||0, dir=(hh.dir+180)*Math.PI/180, v=.10+hh.wind/60*.5;
    const vx=Math.sin(dir)*v, vy=Math.cos(dir)*v, L=[];
    for(let i=0;i<8;i++){ const a=rnd()*6.28, dist=molha?rnd()*.9:.55+rnd()*.7, r=.10+rnd()*.15;
      let x=Math.cos(a)*dist,y=Math.sin(a)*dist,f=(molha?.35+rnd()*.75*molha:.22+rnd()*.35);
      if(i===0&&molha){ const s=(c==='storm'?.1:0)+rnd()*.6; x=-vx*s; y=-vy*s; f=.3+molha*.42; }
      if(!molha&&c==='clear') f=i<2?f*.8:0;
      L.push([x,y,r,f]); }
    const o={L,vx,vy}; if(molha){ const teto={storm:.98,rain:.66,drizzle:.27,snow:.42}[c]; let m=0; for(let t=0;t<=2;t+=.1) m=Math.max(m,centro(o,t)); L.forEach(q=>q[3]*=teto/m); }
    return memo[k]=o; }
  const em=(c,t)=>c.L.flatMap(([x,y,r,f])=>[x+c.vx*t,y+c.vy*t,r,f]);
  const centro=(c,t)=>{ let s=0; const a=em(c,t); for(let i=0;i<32;i+=4) s+=a[i+3]*Math.exp(-(a[i]**2+a[i+1]**2)/a[i+2]**2); return s; };
  return {celulas,em,centro}; })();
