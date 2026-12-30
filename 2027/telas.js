/* Textos e telas. Tudo sai do modelo local em dados.js. */
const cfg=Object.assign({f:false,ms:false,calmo:false,fav:['rio','sp','lis','rey','mao','sfo'],dica:true},JSON.parse(localStorage.getItem('meridiano27')||'{}'));
const grava=()=>{try{localStorage.setItem('meridiano27',JSON.stringify(cfg))}catch(e){}};
const ic=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const img=(n,alt='')=>`<img src="img/${n}.webp" alt="${alt}" width="512" height="512">`;
const ICO=(c,dia)=>({clear:dia?'sol':'lua',partly:dia?'parcial':'parcial-noite',cloudy:'nuvem',drizzle:'chuva',rain:'chuva',storm:'tempestade',snow:'neve',fog:'nevoa',wind:'vento'})[c];
const gr=v=>Math.round(cfg.f?v*9/5+32:v)+'°', vel=v=>cfg.ms?(v/3.6).toFixed(1).replace('.',','):Math.round(v), uv=()=>cfg.ms?'m/s':'km/h';
const hm=h=>{const m=Math.round((h+24)%24*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const n1=v=>v.toFixed(1).replace('.',',');
const ROSA=['norte','nordeste','leste','sudeste','sul','sudoeste','oeste','noroeste'], rosa=g=>ROSA[Math.round(g/45)%8];
const faixa=(t,v)=>t.find(x=>v<=x[0])||t[t.length-1];
const T_AR=[[50,'Boa','Dá para ficar ao ar livre sem cuidado especial.'],[100,'Moderada','Quem tem asma pode sentir em exercício longo.'],[150,'Ruim para sensíveis','Crianças, idosos e quem tem asma devem reduzir o esforço na rua.'],[999,'Ruim','Prefira ficar em ambiente fechado.']];
const T_UV=[[2,'Baixo','Não precisa de proteção.'],[5,'Moderado','Protetor se for ficar mais de meia hora.'],[7,'Alto','Protetor, boné e sombra perto do meio-dia.'],[99,'Muito alto','Evite o sol direto nesta hora.']];
const T_VE=[[5,'Calmaria','A fumaça sobe reta.'],[19,'Brisa','Folhas se mexem o tempo todo.'],[38,'Vento moderado','Levanta poeira e papel solto.'],[61,'Vento forte','Difícil usar guarda-chuva.'],[999,'Ventania','Risco de queda de galho.']];
const T_UM=[[30,'Ar seco','Beba água e evite exercício à tarde.'],[60,'Confortável','Faixa boa para a maioria das pessoas.'],[80,'Úmido','A roupa demora mais para secar.'],[100,'Muito úmido','O suor evapora devagar e o calor pesa.']];
const T_VI=[[1,'Muito baixa','Na estrada, farol baixo e mais distância.'],[5,'Baixa','O horizonte some.'],[12,'Boa','Dá para ver bairros vizinhos.'],[99,'Ótima','Dá para ver longe.']];

const atual=()=>{const D=dataFor(E.cid),d=D.days[E.dia],i=Math.floor(E.hora)%24;return{D,d,i,hh:d.hours[i],nx:d.hours[(i+1)%24],c:E.cond||d.hours[i].c}};
const entre=(k,a=atual())=>a.hh[k]+(a.nx[k]-a.hh[k])*(E.hora%1);
const sensacao=(t,hh)=>t+(hh.hum>70&&t>22?2.4:0)-(hh.wind>25&&t<22?2:0);
const quandoH=()=>E.dia?`${E.dia===1?'amanhã':WEEK[atual().d.date.getDay()].toLowerCase()}`:Math.abs(E.hora-agoraReal())<.5?'agora':E.hora<agoraReal()?'mais cedo':'mais tarde';
const nomeDia=(d,k)=>k===0?'Hoje':k===1?'Amanhã':WEEK[d.date.getDay()];

function aviso(d){ const de=E.dia?0:Math.floor(agoraReal()), x=d.hours.find(h=>h.h>=de&&(h.c==='storm'||h.gust>=60)); if(!x) return '';
  return `<button class="aviso" type="button" data-abre="${x.c==='storm'?'chuva':'vento'}">${ic('alerta')}<span><b>${x.c==='storm'?'Tempestade com raios':'Rajadas de '+vel(x.gust)+' '+uv()}</b> por volta das ${x.h}h</span></button>`; }

const topo=(t,s)=>`<header class="topo"><button class="lugar" type="button" data-vai="locais" aria-label="${E.cid.n}, trocar de cidade"><span class="lugar-n">${t||E.cid.n}</span><span class="lugar-r">${s||(E.cid.r===E.cid.c?E.cid.r:E.cid.r+', '+E.cid.c)}</span></button><button class="redondo" type="button" data-abre="busca" aria-label="Buscar cidade">${ic('busca')}</button></header>`;
const comando=()=>`<div class="hora" role="group" aria-label="Hora do dia"><button class="redondo" type="button" data-h="-1" aria-label="Uma hora antes">${ic('esq')}</button><div class="hora-v"><b id="horaV"></b><span id="horaL"></span><input id="horaR" type="range" min="0" max="23.75" step="0.25" aria-label="Hora do dia"></div><button class="redondo" type="button" data-h="1" aria-label="Uma hora depois">${ic('dir')}</button><button class="percorre" type="button" id="play" aria-pressed="false">${ic('play')}<span>Percorrer</span></button></div>`;

const horasHTML=d=>`<div class="horas" id="horas">${d.hours.map(x=>`<button class="h" type="button" data-hora="${x.h}">${String(x.h).padStart(2,'0')}h${img(ICO(E.cond||x.c,x.isDay),COND[E.cond||x.c].label)}<b>${gr(x.t)}</b><i>${x.pop>12?x.pop+'%':''}</i></button>`).join('')}</div>`;

const PECAS=[['vento','Vento','vento'],['mare','Maré','mare'],['chuva','Chuva','chuva'],['sol','Sol','sol'],['lua','Lua','lua'],['ar','Qualidade do ar','ar'],['uv','Índice UV','parcial'],['umidade','Umidade','gota'],['pressao','Pressão','pressao'],['visao','Visibilidade','nevoa']];
function valor(k,a=atual()){ const {d,hh}=a, m=mareDa(E.cid,d,E.hora);
  switch(k){
    case'vento':return[vel(entre('wind',a)),uv(),`De ${rosa(hh.dir)}, rajadas de ${vel(hh.gust)}`];
    case'mare':return m?[n1(m.h),'m',`${m.subindo?'Subindo':'Descendo'}, ${m.prox.alta?'cheia':'seca'} às ${hm(m.prox.t)}`]:null;
    case'chuva':return[Math.round(entre('pop',a)),'%',d.mm>0?`${n1(d.mm)} mm no dia todo`:"Sem chuva no dia"];
    case'sol':return[hm(d.sunset),'',`Nasceu às ${hm(d.sunrise)}`];
    case'lua':return[Math.round((1-Math.cos(2*Math.PI*d.moon))*50),'%',moonName(d.moon)];
    case'ar':return[Math.round(entre('aqi',a)),'',faixa(T_AR,hh.aqi)[1]];
    case'uv':return[hh.uv,'',faixa(T_UV,hh.uv)[1]];
    case'umidade':return[Math.round(entre('hum',a)),'%',faixa(T_UM,hh.hum)[1]];
    case'pressao':return[Math.round(entre('press',a)),'hPa',a.nx.press>hh.press?'Subindo':a.nx.press<hh.press?'Caindo':'Estável'];
    case'visao':return[n1(entre('vis',a)),'km',faixa(T_VI,hh.vis)[1]];
  } }
const pecasHTML=()=>PECAS.map(([k,n,i],j)=>{const v=valor(k);return v?`<button class="peca p-${k}" type="button" data-abre="${k}">${img(i)}<h3>${n}</h3><p data-v="${k}">${v[0]}<small> ${v[1]}</small></p><span data-s="${k}">${v[2]}</span></button>`:''}).join('');

const TELAS={
agora(){ const {d}=atual(); return topo()+`<section class="agora" aria-label="Tempo agora"><div class="vao"></div>${comando()}
  <div class="medida"><p class="graus" id="graus"></p><div class="diz"><h1 class="cond" id="cond"></h1><p class="sens" id="sens"></p></div></div></section>
  <div class="folha">${cfg.dica?`<div class="dica"><p>Arraste o sol pelo anel para ver outra hora. As setas e o botão Percorrer fazem o mesmo.</p><button type="button" data-dica>Entendi</button></div>`:''}${aviso(d)}<section><h2>Hora a hora</h2>${horasHTML(d)}</section>
  <section><h2>Dentro da esfera</h2><div class="pecas">${pecasHTML()}</div></section>
  <p class="nota">Os números saem de um modelo simulado que roda no aparelho. Não use para decisões de segurança.</p></div>`; },
previsao(){ const {D,d}=atual(), lo=Math.min(...D.days.map(x=>x.tMin)),hi=Math.max(...D.days.map(x=>x.tMax)),am=hi-lo;
  return topo()+`<section class="lado"><h1>${nomeDia(d,E.dia)}</h1><p class="data">${d.date.getDate()} de ${MES[d.date.getMonth()]}</p><p class="mm"><b>${gr(d.tMax)}</b> <span>${gr(d.tMin)}</span></p><p class="lado-c">${COND[d.cond].label}</p></section>
  <div class="folha"><section><h2>Dez dias</h2><ol class="dias">${D.days.map((x,k)=>{const l=(x.tMin-lo)/am*100,w=Math.max(8,(x.tMax-x.tMin)/am*100),ab=k===E.dia;return `<li class="${ab?'aberto':''}"><button type="button" data-dia="${k}" aria-expanded="${ab}" aria-label="${nomeDia(x,k)}, ${COND[x.cond].label}, mínima ${gr(x.tMin)}, máxima ${gr(x.tMax)}"><b>${k?WEEK_S[x.date.getDay()]:'Hoje'}<small>${x.date.getDate()}</small></b>${img(ICO(x.cond,true))}<span>${gr(x.tMin)}</span><i class="faixa"><i style="left:${l}%;width:${w}%;--bg:${100/w*100}%;--bp:${w<99?l/(100-w)*100:0}%"></i></i><b>${gr(x.tMax)}</b></button>${ab?`<div class="dentro">${horasHTML(x)}<dl><div><dt>Chuva</dt><dd>${n1(x.mm)} mm</dd></div><div><dt>Vento</dt><dd>${vel(Math.max(...x.hours.map(h=>h.wind)))} ${uv()}</dd></div><div><dt>Sol</dt><dd>${hm(x.sunrise)} às ${hm(x.sunset)}</dd></div></dl></div>`:''}</li>`}).join('')}</ol></section></div>`; },
radar(){ return topo()+`<section class="agora" aria-label="Radar de chuva"><div class="vao"></div>
  <div class="hora" role="group" aria-label="Minutos à frente"><button class="redondo" type="button" data-min="-10" aria-label="Dez minutos antes">${ic('esq')}</button><div class="hora-v"><b id="minV"></b><span id="minL"></span></div><button class="redondo" type="button" data-min="10" aria-label="Dez minutos depois">${ic('dir')}</button><button class="percorre" type="button" id="playR" aria-pressed="false">${ic('play')}<span>Avançar</span></button></div>
  <input class="regua" id="minR" type="range" min="0" max="120" step="5" aria-label="Minutos à frente"></section>
  <div class="folha"><section><h2 id="radT"></h2><p class="texto" id="radS"></p><div class="barras" id="radB" role="img"></div><div class="eixo"><span>agora</span><span>1 hora</span><span>2 horas</span></div></section>
  <section><h2>Como ler</h2><ul class="legenda"><li><i style="background:#5cc7ff"></i>Garoa, até 1 mm por hora</li><li><i style="background:#2975ff"></i>Chuva, de 1 a 5 mm por hora</li><li><i style="background:#ffcc40"></i>Chuva forte, de 5 a 15 mm por hora</li><li><i style="background:#ff5c4d"></i>Temporal, acima de 15 mm por hora</li></ul><p class="texto">Cada círculo do mapa fica 25 km mais longe da cidade. O norte está em cima.</p></section></div>`; },
locais(){ const L=cfg.fav.map(i=>CITIES.find(c=>c.id===i)).filter(Boolean);
  return `<header class="topo"><h1 class="lugar-n grande">Locais</h1><div class="par"><button class="redondo" type="button" data-abre="ajustes" aria-label="Ajustes">${ic('ajuste')}</button><button class="redondo" type="button" data-abre="busca" aria-label="Buscar cidade">${ic('busca')}</button></div></header>
  <section class="cidades" aria-label="Cidades salvas">${L.length?L.map(cartao).join(''):`<div class="vazio">${img('nuvem')}<h2>Nenhuma cidade salva</h2><p>Busque uma cidade e toque em salvar para ela aparecer aqui.</p><button class="percorre" type="button" data-abre="busca">${ic('busca')}<span>Buscar cidade</span></button></div>`}</section>
  <section class="cidades" aria-label="Explorar por tempo"><h2>Onde está assim às ${Math.floor(E.hora)}h</h2><div class="fichas" role="group" aria-label="Escolher o tempo">${['clear','partly','rain','storm','snow','fog','wind'].map(c=>`<button type="button" data-filtro="${c}" aria-pressed="${E.filtro===c}">${img(ICO(c,true))}${({clear:'Limpo',partly:'Sol e nuvem',rain:'Chuva',storm:'Raios',snow:'Neve',fog:'Névoa',wind:'Vento'})[c]}</button>`).join('')}</div>${explora()}</section>`; }
};
var MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function pele(c){ const g0=E.cid,d0=E.dia; E.cid=c;E.dia=0; const a=alvo(); E.cid=g0;E.dia=d0; return `background:linear-gradient(180deg,${paraHex(a.fora[0])},${paraHex(a.fora[1])})`; }
function cartao(c){ const hh=dataFor(c).days[0].hours[Math.floor(E.hora)%24], on=c.id===E.cid.id;
  return `<button class="cidade" type="button" data-cidade="${c.id}" style="${pele(c)}"${on?' aria-current="true"':''}>${img(ICO(hh.c,hh.isDay))}<span class="ci-n">${c.n}</span><span class="ci-r">${on?'Aberta agora':COND[hh.c].label}</span><b>${gr(hh.t)}</b></button>`; }
function explora(){ const f=E.filtro||'clear', L=CITIES.filter(c=>c.id!==E.cid.id&&dataFor(c).days[0].hours[Math.floor(E.hora)%24].c===f).slice(0,8);
  return L.length?L.map(cartao).join(''):`<p class="texto semlado">Nenhuma das ${CITIES.length} cidades está assim nesta hora. Mude a hora na tela Agora ou escolha outro tempo.</p>`; }

/* ---------- graficos ---------- */
function curva(vals,{min,max,cor='#fff',barra=false}={}){ vals=[...vals,vals[vals.length-1]]; const W=320,H=120,lo=min??Math.min(...vals),hi=max??Math.max(...vals),y=v=>H-8-(v-lo)/((hi-lo)||1)*(H-22),x=i=>i/(vals.length-1)*W;
  if(barra) vals=vals.slice(0,-1); if(barra) return `<svg class="graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${vals.map((v,i)=>{const w=W/vals.length;return `<rect x="${i*w+1.5}" y="${Math.min(y(v),H-10)}" width="${w-3}" height="${Math.max(3,H-7-y(v))}" rx="4" fill="${cor}"/>`}).join('')}</svg>`;
  let p=`M0 ${y(vals[0])}`; const k=i=>vals[clamp(i,0,vals.length-1)]; for(let i=1;i<vals.length;i++){const a=x(i-1),b=x(i),d=(b-a)/3,g1=(y(k(i))-y(k(i-2)))/2,g2=(y(k(i+1))-y(k(i-1)))/2;p+=`C${a+d} ${y(k(i-1))+g1/3} ${b-d} ${y(k(i))-g2/3} ${b} ${y(k(i))}`}
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${p}V${H}H0Z" fill="${cor}" opacity=".16"/><path d="${p}" fill="none" stroke="${cor}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`; }
const regua=()=>`<div class="graf-c">@@<i class="agulha" id="agulha"></i><input id="gavR" class="sobre" type="range" min="0" max="23.75" step="0.25" aria-label="Hora do dia"></div><div class="eixo"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>`;
const fatos=L=>`<dl class="fatos">${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

function detalhe(k){ const a=atual(),{d,hh}=a,H=d.hours,P=PECAS.find(p=>p[0]===k),m=mareDa(E.cid,d,E.hora),s=(f,o)=>regua().replace('@@',curva(H.map(f),o));
  const pico=(f)=>H.reduce((x,y)=>f(y)>f(x)?y:x), v=valor(k)||['','','']; let frase='',graf='',F=[];
  if(k==='vento'){ const t=faixa(T_VE,hh.wind),p=pico(x=>x.gust); frase=t[1]+'. '+t[2]; graf=s(x=>x.wind,{min:0,cor:'#9fe6ea'}); F=[['Rajada mais forte',`${vel(p.gust)} ${uv()} às ${p.h}h`],['Vem de',rosa(hh.dir)]]; }
  if(k==='mare'){ const alt=m.pontos.filter(p=>p.alta),bx=m.pontos.filter(p=>!p.alta); frase=m.subindo?'A água está subindo. Na esfera, a linha do mar sobe junto.':'A água está descendo. Na esfera, a linha do mar desce junto.'; graf=regua().replace('@@',curva(m.serie,{min:0,cor:'#5fd9d3'})); F=[['Cheias',alt.map(p=>`${hm(p.t)}, ${metro(p.v)}`).join('<br>')],['Secas',bx.map(p=>`${hm(p.t)}, ${metro(p.v)}`).join('<br>')],['Força da maré',m.sizigia>1.1?'Viva, perto da lua nova ou cheia':m.sizigia<.9?'Morta, perto dos quartos':'Média']]; }
  if(k==='chuva'){ const p=pico(x=>x.pop),mol=H.filter(x=>x.mm>0); frase=p.pop>40?`O momento mais provável é por volta das ${p.h}h.`:'Dia seco. Pode deixar o guarda-chuva em casa.'; graf=s(x=>x.pop,{min:0,max:100,cor:'#8fc4ff',barra:true}); F=[['Soma do dia',n1(d.mm)+' mm'],['Horas com chuva',String(mol.length)]]; }
  if(k==='sol'){ const L=d.sunset-d.sunrise; frase=`São ${Math.floor(L)} horas e ${Math.round(L%1*60)} minutos de luz. É o trecho dourado do anel.`; graf=s(x=>alturaSol(x.h,d),{min:-1,max:1,cor:'#ffc27a'}); F=[['Nasce',hm(d.sunrise)],['Meio do dia',hm((d.sunrise+d.sunset)/2)],['Se põe',hm(d.sunset)],['Luz dourada',`${hm(d.sunset-.9)} às ${hm(d.sunset)}`]]; }
  if(k==='lua'){ const ch=((.5-d.moon+1)%1)*29.53, nv=((1-d.moon)%1)*29.53; frase=moonName(d.moon)+'. '+(d.moon<.5?'A parte iluminada cresce a cada noite.':'A parte iluminada diminui a cada noite.'); F=[['Próxima cheia',ch<1?'hoje':`em ${Math.round(ch)} dias`],['Próxima nova',nv<1?'hoje':`em ${Math.round(nv)} dias`],['Efeito na maré',Math.abs(Math.cos(2*Math.PI*d.moon))>.7?'Marés mais altas e mais baixas':'Marés mais fracas']]; graf=`<div class="fases">${atual().D.days.slice(0,7).map((x,i)=>`<div><span class="fase" style="--f:${x.moon}"><canvas width="96" height="96" data-fase="${x.moon}"></canvas></span>${i?WEEK_S[x.date.getDay()]:'Hoje'}</div>`).join('')}</div>`; }
  if(k==='ar'){ const t=faixa(T_AR,hh.aqi),p=pico(x=>-x.aqi); frase=t[1]+'. '+t[2]; graf=s(x=>x.aqi,{min:0,max:Math.max(110,...H.map(x=>x.aqi)),cor:'#8ee6ae'}); F=[['Melhor hora para sair',`${p.h}h, índice ${p.aqi}`],['Escala','0 a 50 é boa, acima de 150 é ruim']]; }
  if(k==='uv'){ const t=faixa(T_UV,hh.uv),p=pico(x=>x.uv),al=H.filter(x=>x.uv>=6); frase=t[1]+'. '+t[2]; graf=s(x=>x.uv,{min:0,max:12,cor:'#ffc27a',barra:true}); F=[['Pico do dia',`${p.uv} às ${p.h}h`],['Sombra recomendada',al.length?`das ${al[0].h}h às ${al[al.length-1].h+1}h`:'não precisa hoje']]; }
  if(k==='umidade'){ const t=faixa(T_UM,hh.hum); frase=t[1]+'. '+t[2]; graf=s(x=>x.hum,{min:0,max:100,cor:'#8fc4ff'}); F=[['Mais seco',`${pico(x=>-x.hum).hum}% às ${pico(x=>-x.hum).h}h`],['Mais úmido',`${pico(x=>x.hum).hum}% às ${pico(x=>x.hum).h}h`]]; }
  if(k==='pressao'){ frase=a.nx.press<hh.press?'Caindo. Quando cai depressa, costuma vir chuva.':'Estável ou subindo. Costuma vir tempo firme.'; graf=s(x=>x.press,{cor:'#f1dfb8'}); F=[['Mais alta',`${pico(x=>x.press).press} hPa`],['Mais baixa',`${pico(x=>-x.press).press} hPa`]]; }
  if(k==='visao'){ const t=faixa(T_VI,hh.vis); frase=t[1]+'. '+t[2]; graf=s(x=>x.vis,{min:0,max:20,cor:'#dfe8f2'}); F=[['Pior hora',`${n1(pico(x=>-x.vis).vis)} km às ${pico(x=>-x.vis).h}h`]]; }
  return cab(P[1])+`<div class="det"><div class="det-o">${img(P[2])}</div><p class="det-v"><b id="detV">${v[0]}</b> ${v[1]}</p><p class="det-h" id="detH">${k==='lua'||k==='sol'?nomeDia(d,E.dia):hm(E.hora)+', '+quandoH()}</p><p class="det-f" id="detF">${frase}</p>${graf}${fatos(F)}</div>`; }
const cab=t=>`<header class="gav-t"><h2 id="gt" tabindex="-1">${t}</h2><button class="redondo" type="button" data-fecha aria-label="Fechar">${ic('fecha')}</button></header>`;
const semA=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function achados(q){ const k=semA(q.trim()), L=k?CITIES.filter(c=>semA(c.n+' '+c.r+' '+c.c).includes(k)).sort((a,b)=>semA(b.n).startsWith(k)-semA(a.n).startsWith(k)):CITIES.slice(0,12);
  return L.length?`<ul class="lista">${L.slice(0,30).map(c=>{const hh=dataFor(c).days[0].hours[Math.floor(E.hora)%24],f=cfg.fav.includes(c.id);return `<li><button type="button" class="li-c" data-cidade="${c.id}">${img(ICO(hh.c,hh.isDay),COND[hh.c].label)}<span><b>${c.n}</b>${c.r===c.c?c.r:c.r+', '+c.c}</span><i>${gr(hh.t)}</i></button><button class="redondo salva" type="button" data-salva="${c.id}" aria-pressed="${f}" aria-label="${f?'Remover':'Salvar'} ${c.n}">${ic('guarda')}</button></li>`}).join('')}</ul>`:`<div class="vazio">${img('nevoa')}<h2>Nada com esse nome</h2><p>Tente só o começo do nome. São ${CITIES.length} cidades nesta edição.</p></div>`; }
const GAVETAS={
  busca:()=>cab('Buscar cidade')+`<label class="campo">${ic('busca')}<input id="q" type="search" placeholder="Nome da cidade ou país" autocomplete="off" enterkeyhint="search" aria-label="Nome da cidade ou país"></label><div id="ach">${achados('')}</div>`,
  ajustes:()=>cab('Ajustes')+`<div class="ajustes">${[['f','Temperatura em Fahrenheit','30° vira 86°'],['ms','Vento em metros por segundo','Em vez de quilômetros por hora'],['calmo','Menos movimento','O céu para e as trocas ficam diretas']].map(([k,t,s])=>`<label><span><b>${t}</b>${s}</span><input type="checkbox" role="switch" data-cfg="${k}"${cfg[k]?' checked':''}></label>`).join('')}<p class="texto semlado">O Meridiano não pede localização, não tem cadastro e não envia nada para fora do aparelho. Os números são simulados.</p></div>`
};
