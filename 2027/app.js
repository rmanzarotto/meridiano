/* Navegacao, gestos e quadro a quadro. */
const ABAS=[['agora','Agora'],['previsao','Previsão'],['radar','Radar'],['locais','Locais']];
const rola=$('#rola'), corpo=$('#corpo'), gav=$('#gaveta'), larga=()=>innerWidth>=900;
let rolagem=0, gavAberta=null, volta=null;
calmo=midia.matches||cfg.calmo||Q.has('calmo');

/* ---------- palco ---------- */
const G={cx:0,cy:0,R:0,o:1}, A={}; let H0=0;
const pega=document.createElementNS('http://www.w3.org/2000/svg','svg'); pega.setAttribute('class','pega'); pega.setAttribute('aria-hidden','true'); pega.innerHTML='<circle/>';
function mede(ja){
  const w=innerWidth,h=innerHeight,v=E.vista; H0=h;
  const alvoEl=larga()?$('#palco'):rola; if(pega.parentNode!==alvoEl) alvoEl.appendChild(pega);
  const t=$('.topo')?.offsetHeight||62;
  if(larga()){ A.R=Math.min(h*.345,w*.185); A.cx=w*.245; A.cy=h*.45; A.o=1; if(h<500){ A.R=Math.min(A.R,(h-130)/2.24); A.cy=(h-94)/2; } }
  else{
    const R=Math.min((w/2-26)/1.12,(h-t-(v==="radar"?330:(h<=700?292:325)+(v==="agora"&&cfg.dica?88:0)))/2.24); A.o=1;
    if(v==='agora'||v==='radar'){ A.R=Math.max(v==='agora'&&cfg.dica?74:92,R); A.cx=w/2; A.cy=t+A.R*1.12+24; const vao=$('.vao'); if(vao) vao.style.height=(A.R*2.24+58)+'px';
      /* celular deitado: esfera a direita, controles a esquerda */
      if(h<500){ A.R=Math.min(128,(h-130)/2.24); A.cx=w*.75; A.cy=(h-66)/2+6; if(vao) vao.style.height='0px'; } }
    if(v==='previsao'){ A.R=Math.min(92,w*.225); A.cx=w-A.R*1.12-26; A.cy=t+A.R*1.12+16; }
    if(v==='locais'){ A.R=86; A.cx=w*.62; A.cy=-A.R*1.5; }
  }
  if(ja||calmo) Object.assign(G,A);
  pega.style.height=(A.cy+A.R*1.3)+'px'; const c=pega.firstElementChild; c.setAttribute('cx',A.cx); c.setAttribute('cy',A.cy); c.setAttribute('r',A.R*1.12-8); c.setAttribute('stroke-width',78);
  pega.style.display=v==='agora'||(larga()&&v!=='radar')?'':'none';
}
const ang=h=>(h-12)/24*2*Math.PI;
let raioT=2.4,raioV=0,raioS=0,ultimo=0,mostrada=E.hora,velho='',parado=0;
/* aparelho lento: baixa a resolucao do ceu, nunca a do texto */
const tq=[]; function ritmo(ms){ if(calmo||ms>90||Q.has('dpr')) return; tq.push(ms); if(tq.length<50) return; tq.sort((a,b)=>a-b); if(tq[25]>23&&Ceu.dpr>1.1) Ceu.dpr=Math.max(1.1,Ceu.dpr-.3); tq.length=0; }
if(Q.has('dpr')) Ceu.dpr=+Q.get('dpr');
function quadro(t){ requestAnimationFrame(quadro); passo(t); }
function passo(t){
  const bruto=t-ultimo, dt=Math.min(.05,bruto/1000||.016); ultimo=t; ritmo(bruto);
  if(E.toca){ E.hora=(E.hora+dt*1.7)%24; atualiza(); }
  if(E.tocaR){ E.min+=dt*14; if(E.min>=120){E.min=120;paraR();} radarTexto(); }
  let dh=E.hora-mostrada; if(dh>12)dh-=24; if(dh<-12)dh+=24; mostrada=(mostrada+dh*(calmo?1:Math.min(1,dt*14))+24)%24;
  segue(alvo(),calmo?1:Math.min(1,dt*4.2));
  if(!calmo) for(const k in A) G[k]+=(A[k]-G[k])*Math.min(1,dt*7);
  if(U.cond==='storm'&&!calmo){ raioT-=dt; if(raioT<0){ raioT=2.6+Math.random()*4.5; raioV=1; raioS=Math.random()*1.6-.8; } raioV=Math.max(0,raioV-dt*1.9); U.raio=raioV*(raioV>.72||raioV<.5?1:.35); U.raioS=raioS; }
  if(Q.has('raio')){U.raio=+Q.get('raio');U.raioS=.2;}
  const s=larga()?0:rolagem, R=G.R, cy=G.cy-s;
  /* movimento reduzido: so redesenha quando algo muda */
  const ch=calmo?[R,cy,G.cx,mostrada,E.cid.id,E.vista,E.min,E.dia,innerWidth,innerHeight].join():''; if(calmo&&ch===velho&&parado++>3) return; if(ch!==velho) parado=0; velho=ch;
  Ceu.pinta(U,G.cx,cy,R,calmo?12:t/1000);
  const rad=E.vista==='radar', hh=atual().hh, a=ang(mostrada), as=$('#astro').style, x=G.cx+Math.sin(a)*R*1.12,y=cy-Math.cos(a)*R*1.12;
  as.transform=`translate(${x}px,${y}px) scale(${Math.min(1,R/150+.12)})`; as.opacity=1-U.radar;
  const ca=$('#cardeais'); ca.style.opacity=U.radar; if(U.radar>.01){ ca.style.transform=`translate(${G.cx}px,${cy}px)`; ca.style.setProperty('--r',R*1.12+'px'); }
  document.body.classList.toggle('noite',U.alt<-.03);
  const st=document.documentElement.style, f0=paraHex(U.fora[0]), fo=paraHex(mistura(U.fora[0],U.fora[1],.35).map(v=>v*.62));
  if(quadro.f!==f0+fo){ quadro.f=f0+fo; st.setProperty('--f0',f0); st.setProperty('--f1',paraHex(U.fora[1])); st.setProperty('--folha',fo); }
}

/* ---------- texto que muda com a hora ---------- */
let chave='';
const poe=(s,v)=>{const e=$(s); if(e&&e.textContent!==v) e.textContent=v;};
function atualiza(){
  const a=atual(),{d,i,hh,c}=a,t=entre('t',a);
  poe('#horaV',hm(E.hora)); poe('#horaL',quandoH()); poe('#graus',gr(t)); poe('#cond',COND[c].label);
  poe('#sens',`Sensação de ${gr(sensacao(t,hh))}. ${E.dia?nomeDia(d,E.dia):'Hoje'} vai de ${gr(d.tMin)} a ${gr(d.tMax)}.`);
  const r=$('#horaR'); if(r){ r.value=E.hora; r.setAttribute('aria-valuetext',`${hm(E.hora)}, ${COND[c].label}, ${gr(t)}`); }
  document.querySelectorAll('[data-v]').forEach(e=>{const v=valor(e.dataset.v,a); if(!v)return; const n=e.firstChild; if(n.nodeValue!==String(v[0])) n.nodeValue=v[0]; const s=e.nextElementSibling; if(s.textContent!==v[2]) s.textContent=v[2]; });
  const k=i+'|'+E.dia+E.cid.id; if(k!==chave){ chave=k; const hs=$('#horas'); if(hs){ hs.querySelectorAll('.h').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.hora===i)); hs.scrollTo({left:i*76-hs.clientWidth/2+48,behavior:calmo||!hs.dataset.ok?'instant':'smooth'}); hs.dataset.ok=1; } }
  if(gavAberta&&valor(gavAberta)){ const g=$('#gavR'); if(g){ g.value=E.hora; g.setAttribute('aria-valuetext',hm(E.hora)); $('#agulha').style.left=E.hora/24*100+'%'; const v=valor(gavAberta,a); if(gavAberta!=='sol') poe('#detV',String(v[0])); if(gavAberta!=='sol') poe('#detH',hm(E.hora)+', '+quandoH());
      const f={vento:[T_VE,hh.wind],ar:[T_AR,hh.aqi],uv:[T_UV,hh.uv],umidade:[T_UM,hh.hum],visao:[T_VI,hh.vis]}[gavAberta]; if(f){const x=faixa(...f); poe('#detF',x[1]+'. '+x[2]);}
      if(gavAberta==='mare') poe('#detF',v[2].startsWith('Sub')?'A água está subindo. Na esfera, a linha do mar sobe junto.':'A água está descendo. Na esfera, a linha do mar desce junto.'); } }
}
function vaiHora(h){ para(); E.hora=((h%24)+24)%24; atualiza(); }
function para(){ if(!E.toca)return; E.toca=false; botao('#play',false,'Percorrer'); }
function paraR(){ E.tocaR=false; botao('#playR',false,'Avançar'); }
function botao(s,on,t){ const b=$(s); if(!b)return; b.setAttribute('aria-pressed',on); b.innerHTML=ic(on?'pausa':'play')+`<span>${t}</span>`; }

function radarTexto(){
  if(E.vista!=='radar') return; const {d}=atual(), cel=Radar.celulas(E.cid,d,E.hora), I=[...Array(25)].map((_,k)=>Radar.centro(cel,k*5/60)), h=E.hora, lim=.13;
  const nomeI=v=>v<lim?'sem chuva':v<.33?'garoa':v<.59?'chuva':v<.83?'forte':'temporal';
  const m=Math.round(E.min/5)*5; poe('#minV',m?`+${m} min`:'Agora'); poe('#minL',`${hm(h+m/60)}, ${nomeI(I[Math.min(24,m/5)])}`);
  const r=$('#minR'); if(r){ r.value=m; r.setAttribute('aria-valuetext',`${m} minutos à frente, ${nomeI(I[Math.min(24,m/5)])}`); }
  const ini=I.findIndex(v=>v>=lim), fim=I.findIndex((v,k)=>k>0&&v<lim), de=rosa(atual().hh.dir);
  let T,S; if(ini<0){T='Sem chuva nas próximas duas horas';S=`As nuvens vêm do ${de} e passam longe da cidade.`}
  else if(ini>0){T=`A chuva chega às ${hm(h+ini*5/60)}`;S=`Vem do ${de}. Faltam cerca de ${ini*5} minutos.`}
  else if(fim>0){T=`A chuva para às ${hm(h+fim*5/60)}`;S=`Ela segue para o ${rosa((atual().hh.dir+180)%360)}. Faltam cerca de ${fim*5} minutos.`}
  else{T='Chove pelas próximas duas horas';S=`As nuvens vêm do ${de}, uma atrás da outra.`}
  poe('#radT',T);poe('#radS',S);
  const cor=v=>v<lim?'rgba(255,255,255,.22)':v<.33?'#5cc7ff':v<.59?'#2975ff':v<.83?'#ffcc40':'#ff5c4d', B=$('#radB');
  if(B){ B.setAttribute('aria-label',T+'. '+S); B.innerHTML=I.map((v,k)=>`<i class="${k===Math.round(m/5)?'on':''}" style="height:${Math.max(5,Math.min(100,v*88))}%;background:${cor(v)}"></i>`).join(''); }
}

/* ---------- telas ---------- */
function monta(foco){
  corpo.innerHTML=TELAS[E.vista](); chave=''; document.body.dataset.vista=E.vista;
  $('#barra').innerHTML=ABAS.map(([k,n])=>`<button type="button" data-vai="${k}"${k===E.vista?' aria-current="page"':''}>${ic(k)}${n}</button>`).join('');
  mede(); atualiza(); radarTexto(); if(foco) corpo.focus({preventScroll:true});
}
function mostra(v,empurra=true){
  if(v===E.vista&&!gavAberta){ rola.scrollTo({top:0,behavior:calmo?'instant':'smooth'}); return; }
  para(); if(E.tocaR) paraR(); E.vista=v; if(v!=='previsao'&&v!=='agora'&&E.dia){E.dia=0;} E.min=0; rolagem=0; rola.scrollTop=0; monta(true);
  if(!calmo) corpo.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(empurra) history.pushState({v},'','#/'+v); $('#fala').textContent=ABAS.find(a=>a[0]===v)[1];
}
function abre(k,empurra=true){
  para(); if(!gavAberta) volta=document.activeElement; gavAberta=k; gav.innerHTML=GAVETAS[k]?GAVETAS[k]():detalhe(k); gav.dataset.tipo=k; gav.hidden=false; $('#fundo').hidden=false; rola.inert=$('#barra').inert=true; gav.scrollTop=0;
  atualiza(); luas(); (k==='busca'&&matchMedia('(hover:hover)').matches?$('#q'):$('#gt')).focus({preventScroll:true});
  if(!calmo){ gav.animate(larga()?[{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}]:[{transform:'translateY(100%)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.85,.2,1)'}); $('#fundo').animate([{opacity:0},{opacity:1}],{duration:240}); const o=gav.querySelector('.det-o img'); if(o) o.animate([{transform:'translateY(40px) scale(.8) rotate(-8deg)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:120,fill:'backwards',easing:'cubic-bezier(.2,1.2,.3,1)'}); }
  if(empurra) history.pushState({v:E.vista,g:k},'','#/'+E.vista+'/'+k);
}
function fechaJa(){ if(!gavAberta)return; gavAberta=null; const fim=()=>{ gav.getAnimations().forEach(a=>a.cancel()); if(gavAberta) return; gav.hidden=true; $('#fundo').hidden=true; gav.style.transform=''; };
  rola.inert=$('#barra').inert=false; if(E.vista==='locais') { const s=rola.scrollTop; monta(); rola.scrollTop=s; }
  if(volta&&volta.isConnected) volta.focus({preventScroll:true}); else corpo.focus({preventScroll:true});
  if(calmo) fim(); else { $('#fundo').animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=e=>e.target.cancel(); gav.animate([{transform:gav.style.transform||'none',opacity:1},larga()?{transform:'translateX(60px)',opacity:0}:{transform:'translateY(100%)',opacity:1}],{duration:220,easing:'ease-in',fill:'forwards'}); setTimeout(fim,215); } }
const fecha=()=>{ if(!gavAberta) return; if(history.state&&history.state.g) history.back(); else fechaJa(); };
addEventListener('popstate',e=>{ const p=location.hash.match(/^#\/(\w+)(?:\/(\w+))?/)||[], s=e.state||{v:TELAS[p[1]]?p[1]:"agora",g:p[2]}; if(s.g){ if(s.v!==E.vista) mostra(s.v,false); abre(s.g,false); return; } if(gavAberta) fechaJa(); if(s.v!==E.vista) mostra(s.v,false); });
function cidade(id){ E.cid=CITIES.find(c=>c.id===id); E.dia=0; const g=gavAberta; if(g){ gavAberta=null; gav.hidden=true; $('#fundo').hidden=true; rola.inert=$('#barra').inert=false; history.replaceState({v:'agora'},'','#/agora'); E.vista='x'; mostra('agora',false); } else mostra('agora'); $('#fala').textContent=E.cid.n; }
function luas(){ gav.querySelectorAll('[data-fase]').forEach(c=>{ const x=c.getContext('2d'),i=new Image(),f=+c.dataset.fase; i.onload=()=>{ x.drawImage(i,-9,-9,114,114); const D=x.getImageData(0,0,96,96),a=f*2*Math.PI; for(let y=0;y<96;y++)for(let z=0;z<96;z++){ const u=(z-47.5)/46,v=(y-47.5)/46,w=Math.sqrt(Math.max(0,1-u*u-v*v)),l=u*Math.sin(a)-w*Math.cos(a),k=.16+.84*clamp((l+.12)/.3,0,1),o=(y*96+z)*4; D.data[o]*=k;D.data[o+1]*=k;D.data[o+2]*=k; } x.putImageData(D,0,0); }; i.src='img/lua.webp'; }); }

document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b){ if(e.target.id==='fundo') fecha(); return; } const s=b.dataset;
  if(s.vai) mostra(s.vai); else if(s.abre) abre(s.abre); else if('fecha' in s) fecha();
  else if(s.h) vaiHora(s.h<0?Math.ceil(E.hora)-1:Math.floor(E.hora)+1); else if(s.hora) vaiHora(+s.hora);
  else if(b.id==='play'){ if(E.toca) para(); else { E.toca=true; botao('#play',true,'Pausar'); } }
  else if(b.id==='playR'){ if(E.tocaR) paraR(); else { if(E.min>=120)E.min=0; E.tocaR=true; botao('#playR',true,'Pausar'); } }
  else if(s.min){ paraR(); E.min=clamp(Math.round(E.min/10)*10+ +s.min,0,120); radarTexto(); }
  else if('dica' in s){ cfg.dica=false; grava(); b.closest('.dica').remove(); mede(); corpo.focus({preventScroll:true}); }
  else if(s.dia){ const k=+s.dia; E.dia=k; E.hora=k?13:agoraReal(); const p=rola.scrollTop, y=b.getBoundingClientRect().top; monta(); rola.scrollTop=p; const n=$(`[data-dia="${k}"]`); rola.scrollTop+=n.getBoundingClientRect().top-y; n.focus({preventScroll:true}); $('#fala').textContent=b.getAttribute('aria-label'); }
  else if(s.cidade) cidade(s.cidade);
  else if(s.salva){ const i=cfg.fav.indexOf(s.salva); i<0?cfg.fav.push(s.salva):cfg.fav.splice(i,1); grava(); b.setAttribute('aria-pressed',i<0); b.setAttribute('aria-label',(i<0?'Remover ':'Salvar ')+CITIES.find(c=>c.id===s.salva).n); $('#fala').textContent=i<0?'Cidade salva':'Cidade removida'; }
  else if(s.filtro){ E.filtro=s.filtro; const p=rola.scrollTop,f=$('.fichas').scrollLeft; monta(); rola.scrollTop=p; $('.fichas').scrollLeft=f; $(`[data-filtro="${s.filtro}"]`).focus({preventScroll:true}); }
});
document.addEventListener('input',e=>{ const t=e.target;
  if(t.id==='horaR'||t.id==='gavR') vaiHora(+t.value); else if(t.id==='minR'){ paraR(); E.min=+t.value; radarTexto(); }
  else if(t.id==='q') $('#ach').innerHTML=achados(t.value);
  else if(t.dataset.cfg){ cfg[t.dataset.cfg]=t.checked; grava(); if(t.dataset.cfg==='calmo') calmo=midia.matches||cfg.calmo; } });
midia.addEventListener('change',()=>calmo=midia.matches||cfg.calmo);
document.addEventListener('keydown',e=>{ if(!gavAberta) return; if(e.key==='Escape'){ e.preventDefault(); fecha(); }
  if(e.key==='Tab'){ const f=[...gav.querySelectorAll('button,input')].filter(x=>x.offsetParent), a=document.activeElement; if(e.shiftKey&&(a===f[0]||a.id==='gt')){e.preventDefault();f[f.length-1].focus();} else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus();} } });
rola.addEventListener('scroll',()=>rolagem=rola.scrollTop,{passive:true});

/* arrastar o sol pelo anel */
{ const c=pega.firstElementChild; let on=false;
  /* com o anel na mao, nada mais rola: nem a area por baixo, nem o embalo de uma rolagem anterior */
  const trava=v=>{ on=v; rola.classList.toggle('presa',v); }, segura=e=>{ if(e.cancelable&&e.touches.length<2) e.preventDefault(); };
  c.addEventListener('touchstart',segura,{passive:false}); c.addEventListener('touchmove',segura,{passive:false});
  const poeH=e=>{ const cy=A.cy-(larga()?0:rolagem); vaiHora(Math.round((Math.atan2(e.clientX-A.cx,cy-e.clientY)/(2*Math.PI)*24+12)*4)/4); };
  c.addEventListener('pointerdown',e=>{ if(e.button)return; trava(true); c.setPointerCapture(e.pointerId); poeH(e); }); c.addEventListener('pointermove',e=>on&&poeH(e));
  for(const n of ['pointerup','pointercancel','lostpointercapture']) c.addEventListener(n,()=>trava(false)); }
/* puxar a gaveta para baixo pelo cabecalho; o botao Fechar faz o mesmo */
{ let y0=null,dy=0; gav.addEventListener('pointerdown',e=>{ if(larga()||e.target.closest('button')||!e.target.closest('.gav-t'))return; y0=e.clientY; dy=0; gav.setPointerCapture(e.pointerId); });
  gav.addEventListener('pointermove',e=>{ if(y0===null)return; dy=Math.max(0,e.clientY-y0); gav.style.transform=`translateY(${dy}px)`; });
  const f=()=>{ if(y0===null)return; y0=null; if(dy>110) fecha(); else gav.style.transform=''; }; gav.addEventListener('pointerup',f); gav.addEventListener('pointercancel',f); }
/* a pagina nunca rola: so as areas que rolam, a pinca e os controles recebem o dedo */
document.addEventListener('touchmove',e=>{ if(e.touches.length>1||(visualViewport&&visualViewport.scale>1.01)) return; if(e.target.closest('.rola,.gaveta,input')) return; e.preventDefault(); },{passive:false});

let ra; addEventListener('resize',()=>{ cancelAnimationFrame(ra); ra=requestAnimationFrame(()=>mede(true)); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) para(); });
{ const [,v,g]=(location.hash.match(/^#\/(\w+)(?:\/(\w+))?/)||[]); if(TELAS[v]) E.vista=v; if(Q.has('dia')) E.dia=+Q.get('dia'); history.replaceState({v:E.vista},'','#/'+E.vista); if(Q.has('semdica')) cfg.dica=false; if(Q.has('min')) E.min=+Q.get('min'); if(Q.has('filtro')) E.filtro=Q.get('filtro');
  monta(); mede(true);
  if(g&&(GAVETAS[g]||PECAS.some(p=>p[0]===g))) abre(g);
  if(Q.has('busca')){ $('#q').value=Q.get('busca'); $('#ach').innerHTML=achados($('#q').value); }
  if(Q.has('rola')) setTimeout(()=>rola.scrollTop=+Q.get('rola'),60); }
const semGL=()=>{ $('#ceu').hidden=true; $('#semgl').hidden=false; Ceu.pinta=(u,x,y,R)=>{ const s=$('#semgl').style; s.setProperty('--x',x+'px'); s.setProperty('--y',y+'px'); s.setProperty('--R',R+'px'); $('#semgl img').src='img/'+ICO(u.cond,u.dia>.4)+'.webp'; }; };
(Q.has('semgl')?Promise.resolve(false):Ceu.inicia($('#ceu'))).then(ok=>{ if(!ok) semGL(); }).catch(e=>{ console.error(e); semGL(); }).finally(()=>requestAnimationFrame(quadro));
