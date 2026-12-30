/* Dados do Meridiano: 79 cidades e modelo local deterministico (nenhuma chamada de rede). */
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const COND = {
  clear:   {label:'Céu limpo',            short:'limpo'},
  partly:  {label:'Parcialmente nublado', short:'sol entre nuvens'},
  cloudy:  {label:'Nublado',              short:'nublado'},
  drizzle: {label:'Garoa',                short:'garoa'},
  rain:    {label:'Chuva',                short:'chuva'},
  storm:   {label:'Tempestade com raios', short:'tempestade'},
  snow:    {label:'Neve',                 short:'neve'},
  fog:     {label:'Névoa densa',          short:'névoa'},
  wind:    {label:'Ventania',             short:'vento forte'}
};
const CITIES = [
  {id:'sp',  n:'São Paulo',      r:'SP',           c:'Brasil',    lat:-23.5, base:21, amp:9,  seed:71,
   mix:{partly:.3,cloudy:.24,rain:.2,drizzle:.12,storm:.1,clear:.04}},
  {id:'rio', n:'Rio de Janeiro', r:'RJ',           c:'Brasil',    lat:-22.9, base:27, amp:7,  seed:12, mare:1.3,
   mix:{clear:.34,partly:.28,storm:.14,rain:.14,cloudy:.1}},
  {id:'cwb', n:'Curitiba',       r:'PR',           c:'Brasil',    lat:-25.4, base:17, amp:10, seed:303,
   mix:{fog:.2,cloudy:.24,drizzle:.2,rain:.16,partly:.14,clear:.06}},
  {id:'fln', n:'Florianópolis',  r:'SC',           c:'Brasil',    lat:-27.6, base:22, amp:8,  seed:48, mare:1.2,
   mix:{clear:.3,partly:.26,wind:.18,rain:.14,storm:.12}},
  {id:'rec', n:'Recife',         r:'PE',           c:'Brasil',    lat:-8.05, base:28, amp:5,  seed:91, mare:2.2,
   mix:{clear:.32,partly:.3,rain:.2,storm:.12,cloudy:.06}},
  {id:'mao', n:'Manaus',         r:'AM',           c:'Brasil',    lat:-3.1,  base:31, amp:6,  seed:155,
   mix:{storm:.3,rain:.26,partly:.22,cloudy:.14,clear:.08}},
  {id:'poa', n:'Porto Alegre',   r:'RS',           c:'Brasil',    lat:-30.0, base:19, amp:11, seed:220,
   mix:{clear:.26,partly:.24,wind:.18,rain:.16,storm:.1,fog:.06}},
  {id:'ccj', n:'Calicut',        r:'Kerala',       c:'Índia',     lat:11.25, base:29, amp:6,  seed:17, mare:1.6,
   mix:{clear:.3,partly:.3,rain:.2,storm:.12,cloudy:.08}},
  {id:'lis', n:'Lisboa',         r:'Portugal',     c:'Europa',    lat:38.7,  base:18, amp:10, seed:64, mare:3.5,
   mix:{clear:.36,partly:.26,wind:.14,cloudy:.12,rain:.12}},
  {id:'lon', n:'Londres',        r:'Inglaterra',   c:'Europa',    lat:51.5,  base:11, amp:7,  seed:130, mare:6.6,
   mix:{drizzle:.26,cloudy:.26,rain:.18,fog:.14,partly:.12,clear:.04}},
  {id:'rey', n:'Reykjavík',      r:'Islândia',     c:'Europa',    lat:64.1,  base:2,  amp:5,  seed:808, mare:3.8,
   mix:{snow:.3,wind:.24,cloudy:.2,rain:.12,clear:.08,fog:.06}},
  {id:'zur', n:'Zurique',        r:'Suíça',        c:'Europa',    lat:47.4,  base:5,  amp:8,  seed:411,
   mix:{snow:.26,fog:.2,cloudy:.2,clear:.16,partly:.12,drizzle:.06}},
  {id:'nyc', n:'Nova York',      r:'NY',           c:'EUA',       lat:40.7,  base:13, amp:10, seed:777, mare:1.5,
   mix:{clear:.26,partly:.24,rain:.16,snow:.14,cloudy:.12,storm:.08}},
  {id:'sfo', n:'São Francisco',  r:'CA',           c:'EUA',       lat:37.8,  base:15, amp:7,  seed:99, mare:1.8,
   mix:{fog:.34,partly:.24,clear:.2,cloudy:.14,wind:.08}},
  {id:'dxb', n:'Dubai',          r:'Emirados',     c:'Ásia',      lat:25.2,  base:36, amp:9,  seed:28, mare:1.6,
   mix:{clear:.62,partly:.2,wind:.14,cloudy:.04}},
  {id:'tyo', n:'Tóquio',         r:'Japão',        c:'Ásia',      lat:35.7,  base:17, amp:9,  seed:333, mare:1.8,
   mix:{clear:.3,partly:.26,rain:.2,storm:.1,cloudy:.1,snow:.04}},
  {id:'ush', n:'Ushuaia',        r:'Patagônia',    c:'Argentina', lat:-54.8, base:-1, amp:6,  seed:512, mare:1.2,
   mix:{snow:.34,wind:.26,cloudy:.18,fog:.1,clear:.12}},
  {id:'cpt', n:'Cidade do Cabo', r:'África do Sul',c:'África',    lat:-33.9, base:20, amp:9,  seed:260, mare:1.6,
   mix:{wind:.3,clear:.28,partly:.2,cloudy:.12,rain:.1}},

  /* As 50 abaixo entraram em 8 dez 2026, junto com o filtro por clima. O
     critério não foi "cidade grande": foi COBERTURA. O filtro só vale a pena se
     cada uma das nove condições tiver cidades de sobra para achar, e se a
     latitude varrer dos trópicos ao círculo polar — é a latitude que dá o arco
     solar, e um app de tempo sem Iacútsk no inverno não mostra o que sabe. */
  {id:'bsb', n:'Brasília',       r:'DF',            c:'Brasil',          lat:-15.8,  base:22, amp:11, seed:1001,
   mix:{clear:.30,partly:.26,storm:.20,cloudy:.14,rain:.10}},
  {id:'ssa', n:'Salvador',       r:'BA',            c:'Brasil',          lat:-12.97, base:26, amp:5,  seed:1002, mare:2.0,
   mix:{partly:.30,clear:.26,rain:.20,storm:.14,cloudy:.10}},
  {id:'for', n:'Fortaleza',      r:'CE',            c:'Brasil',          lat:-3.72,  base:27, amp:6,  seed:1003, mare:2.8,
   mix:{clear:.34,partly:.28,wind:.16,rain:.14,storm:.08}},
  {id:'bel', n:'Belém',          r:'PA',            c:'Brasil',          lat:-1.46,  base:27, amp:7,  seed:1004, mare:3.4,
   mix:{storm:.34,rain:.28,partly:.20,cloudy:.12,clear:.06}},
  {id:'cgb', n:'Cuiabá',         r:'MT',            c:'Brasil',          lat:-15.6,  base:27, amp:12, seed:1005,
   mix:{clear:.32,partly:.26,storm:.22,cloudy:.12,rain:.08}},
  {id:'bue', n:'Buenos Aires',   r:'Argentina',     c:'América do Sul',  lat:-34.6,  base:17, amp:10, seed:1006, mare:1.0,
   mix:{clear:.28,partly:.26,rain:.16,cloudy:.14,storm:.10,fog:.06}},
  {id:'scl', n:'Santiago',       r:'Chile',         c:'América do Sul',  lat:-33.45, base:15, amp:14, seed:1007,
   mix:{clear:.44,partly:.22,fog:.14,cloudy:.12,rain:.08}},
  {id:'lim', n:'Lima',           r:'Peru',          c:'América do Sul',  lat:-12.05, base:19, amp:7,  seed:1008, mare:1.1,
   mix:{fog:.36,cloudy:.26,partly:.2,drizzle:.12,clear:.06}},
  {id:'bog', n:'Bogotá',         r:'Colômbia',      c:'América do Sul',  lat:4.71,   base:14, amp:10, seed:1009,
   mix:{cloudy:.28,drizzle:.24,rain:.18,partly:.16,storm:.08,clear:.06}},
  {id:'mex', n:'Cidade do México',r:'México',       c:'América do Norte',lat:19.43,  base:17, amp:12, seed:1010,
   mix:{partly:.3,clear:.24,storm:.2,cloudy:.16,rain:.1}},
  {id:'hav', n:'Havana',         r:'Cuba',          c:'América do Norte',lat:23.11,  base:25, amp:8,  seed:1011, mare:0.5,
   mix:{clear:.3,partly:.28,storm:.18,rain:.14,cloudy:.1}},
  {id:'mia', n:'Miami',          r:'FL',            c:'EUA',             lat:25.76,  base:25, amp:7,  seed:1012, mare:0.8,
   mix:{storm:.3,partly:.26,clear:.2,rain:.16,cloudy:.08}},
  {id:'den', n:'Denver',         r:'CO',            c:'EUA',             lat:39.74,  base:10, amp:15, seed:1013,
   mix:{clear:.38,partly:.2,snow:.18,wind:.12,cloudy:.08,storm:.04}},
  {id:'chi', n:'Chicago',        r:'IL',            c:'EUA',             lat:41.88,  base:10, amp:11, seed:1014,
   mix:{wind:.28,cloudy:.22,snow:.18,clear:.14,rain:.12,storm:.06}},
  {id:'yyz', n:'Toronto',        r:'Ontário',       c:'América do Norte',lat:43.65,  base:9,  amp:10, seed:1015,
   mix:{snow:.26,cloudy:.24,partly:.18,rain:.16,clear:.1,wind:.06}},
  {id:'yvr', n:'Vancouver',      r:'Colúmbia Brit.',c:'América do Norte',lat:49.28,  base:11, amp:8,  seed:1016, mare:3.3,
   mix:{rain:.3,drizzle:.24,cloudy:.2,partly:.14,clear:.08,fog:.04}},
  {id:'anc', n:'Anchorage',      r:'AK',            c:'EUA',             lat:61.22,  base:2,  amp:8,  seed:1017, mare:9.2,
   mix:{snow:.36,cloudy:.24,fog:.14,clear:.12,wind:.1,rain:.04}},
  {id:'par', n:'Paris',          r:'França',        c:'Europa',          lat:48.86,  base:12, amp:9,  seed:1018,
   mix:{cloudy:.28,partly:.22,drizzle:.18,rain:.14,clear:.12,fog:.06}},
  {id:'ber', n:'Berlim',         r:'Alemanha',      c:'Europa',          lat:52.52,  base:10, amp:9,  seed:1019,
   mix:{cloudy:.28,partly:.2,snow:.16,rain:.14,clear:.12,wind:.1}},
  {id:'ams', n:'Amsterdã',       r:'Países Baixos', c:'Europa',          lat:52.37,  base:10, amp:7,  seed:1020, mare:1.4,
   mix:{wind:.3,drizzle:.24,cloudy:.2,rain:.14,partly:.08,clear:.04}},
  {id:'dub', n:'Dublin',         r:'Irlanda',       c:'Europa',          lat:53.35,  base:10, amp:7,  seed:1021, mare:3.8,
   mix:{drizzle:.3,wind:.24,cloudy:.2,rain:.14,partly:.08,clear:.04}},
  {id:'mad', n:'Madri',          r:'Espanha',       c:'Europa',          lat:40.42,  base:15, amp:13, seed:1022,
   mix:{clear:.48,partly:.22,cloudy:.12,rain:.1,storm:.08}},
  {id:'bcn', n:'Barcelona',      r:'Espanha',       c:'Europa',          lat:41.39,  base:17, amp:9,  seed:1023, mare:0.2,
   mix:{clear:.42,partly:.26,rain:.12,storm:.1,cloudy:.1}},
  {id:'rom', n:'Roma',           r:'Itália',        c:'Europa',          lat:41.9,   base:16, amp:11, seed:1024, mare:0.4,
   mix:{clear:.4,partly:.26,rain:.14,cloudy:.12,storm:.08}},
  {id:'ath', n:'Atenas',         r:'Grécia',        c:'Europa',          lat:37.98,  base:19, amp:11, seed:1025, mare:0.1,
   mix:{clear:.5,partly:.2,wind:.14,rain:.1,storm:.06}},
  {id:'ist', n:'Istambul',       r:'Turquia',       c:'Europa',          lat:41.01,  base:15, amp:9,  seed:1026, mare:0.2,
   mix:{partly:.26,cloudy:.22,clear:.18,rain:.16,wind:.12,snow:.06}},
  {id:'osl', n:'Oslo',           r:'Noruega',       c:'Europa',          lat:59.91,  base:6,  amp:9,  seed:1027, mare:0.3,
   mix:{snow:.34,cloudy:.22,clear:.16,rain:.12,fog:.1,partly:.06}},
  {id:'hel', n:'Helsinque',      r:'Finlândia',     c:'Europa',          lat:60.17,  base:5,  amp:9,  seed:1028, mare:0.2,
   mix:{snow:.36,cloudy:.24,fog:.14,clear:.12,rain:.08,wind:.06}},
  {id:'mos', n:'Moscou',         r:'Rússia',        c:'Europa',          lat:55.75,  base:5,  amp:10, seed:1029,
   mix:{snow:.38,cloudy:.24,clear:.14,fog:.1,rain:.1,wind:.04}},
  {id:'cai', n:'Cairo',          r:'Egito',         c:'África',          lat:30.04,  base:23, amp:12, seed:1030,
   mix:{clear:.56,partly:.18,wind:.14,fog:.08,cloudy:.04}},
  {id:'cmn', n:'Casablanca',     r:'Marrocos',      c:'África',          lat:33.57,  base:18, amp:9,  seed:1031, mare:2.9,
   mix:{clear:.34,fog:.2,partly:.2,cloudy:.12,rain:.1,wind:.04}},
  {id:'lag', n:'Lagos',          r:'Nigéria',       c:'África',          lat:6.52,   base:27, amp:7,  seed:1032, mare:1.1,
   mix:{storm:.3,rain:.24,partly:.22,cloudy:.14,clear:.1}},
  {id:'nbo', n:'Nairóbi',        r:'Quênia',        c:'África',          lat:-1.29,  base:19, amp:11, seed:1033,
   mix:{partly:.28,storm:.22,cloudy:.2,rain:.16,clear:.14}},
  {id:'jnb', n:'Joanesburgo',    r:'África do Sul', c:'África',          lat:-26.2,  base:17, amp:12, seed:1034,
   mix:{clear:.32,storm:.24,partly:.22,cloudy:.12,rain:.1}},
  {id:'thr', n:'Teerã',          r:'Irã',           c:'Ásia',            lat:35.69,  base:17, amp:13, seed:1035,
   mix:{clear:.46,partly:.2,snow:.14,cloudy:.1,wind:.1}},
  {id:'del', n:'Déli',           r:'Índia',         c:'Ásia',            lat:28.61,  base:25, amp:13, seed:1036,
   mix:{fog:.28,clear:.26,partly:.18,storm:.14,rain:.1,cloudy:.04}},
  {id:'bom', n:'Mumbai',         r:'Índia',         c:'Ásia',            lat:19.08,  base:28, amp:7,  seed:1037, mare:3.7,
   mix:{storm:.3,rain:.26,partly:.2,clear:.14,cloudy:.1}},
  {id:'ktm', n:'Katmandu',       r:'Nepal',         c:'Ásia',            lat:27.72,  base:18, amp:13, seed:1038,
   mix:{fog:.26,clear:.24,partly:.2,storm:.16,rain:.14}},
  {id:'bkk', n:'Bangkok',        r:'Tailândia',     c:'Ásia',            lat:13.76,  base:29, amp:8,  seed:1039, mare:2.6,
   mix:{storm:.32,partly:.26,clear:.18,rain:.16,cloudy:.08}},
  {id:'sin', n:'Singapura',      r:'Singapura',     c:'Ásia',            lat:1.35,   base:28, amp:6,  seed:1040, mare:2.3,
   mix:{storm:.34,rain:.24,partly:.22,cloudy:.14,clear:.06}},
  {id:'jkt', n:'Jacarta',        r:'Indonésia',     c:'Ásia',            lat:-6.21,  base:28, amp:7,  seed:1041, mare:0.9,
   mix:{storm:.32,rain:.26,partly:.2,cloudy:.14,clear:.08}},
  {id:'hkg', n:'Hong Kong',      r:'China',         c:'Ásia',            lat:22.32,  base:23, amp:6,  seed:1042, mare:1.6,
   mix:{partly:.26,storm:.22,fog:.18,rain:.16,clear:.12,wind:.06}},
  {id:'sha', n:'Xangai',         r:'China',         c:'Ásia',            lat:31.23,  base:17, amp:8,  seed:1043, mare:3.1,
   mix:{cloudy:.26,partly:.22,rain:.2,clear:.14,storm:.12,snow:.06}},
  {id:'pek', n:'Pequim',         r:'China',         c:'Ásia',            lat:39.9,   base:13, amp:11, seed:1044,
   mix:{clear:.34,wind:.2,partly:.16,snow:.14,fog:.1,cloudy:.06}},
  {id:'sel', n:'Seul',           r:'Coreia do Sul', c:'Ásia',            lat:37.57,  base:13, amp:10, seed:1045,
   mix:{clear:.28,partly:.22,snow:.18,rain:.16,cloudy:.1,storm:.06}},
  {id:'yak', n:'Iacútsk',        r:'Sibéria',       c:'Ásia',            lat:62.03,  base:-18,amp:8,  seed:1046,
   mix:{snow:.42,fog:.24,clear:.2,cloudy:.1,wind:.04}},
  {id:'uln', n:'Ulan Bator',     r:'Mongólia',      c:'Ásia',            lat:47.89,  base:-1, amp:14, seed:1047,
   mix:{clear:.36,snow:.24,wind:.2,cloudy:.12,fog:.08}},
  {id:'syd', n:'Sydney',         r:'Austrália',     c:'Oceania',         lat:-33.87, base:18, amp:8,  seed:1048, mare:1.4,
   mix:{clear:.34,partly:.26,rain:.16,storm:.12,wind:.08,cloudy:.04}},
  {id:'mel', n:'Melbourne',      r:'Austrália',     c:'Oceania',         lat:-37.81, base:15, amp:10, seed:1049, mare:0.8,
   mix:{wind:.28,partly:.22,rain:.18,cloudy:.14,clear:.12,drizzle:.06}},
  {id:'akl', n:'Auckland',       r:'Nova Zelândia', c:'Oceania',         lat:-36.85, base:15, amp:8,  seed:1050, mare:2.6,
   mix:{rain:.26,wind:.24,partly:.2,cloudy:.16,clear:.1,drizzle:.04}},

  /* ===== o litoral =====
     As 68 anteriores são capitais e metrópoles, e é a lista que todo app de
     tempo tem. Mas a tábua de maré é o instrumento mais específico que este
     app carrega, e até aqui ela só existia para quem consultava uma CAPITAL —
     onde quase ninguém entra no mar. Quem usa maré é quem surfa, pesca,
     mergulha ou navega, e essa gente consulta Maresias, não São Paulo.
     Daí estas onze: todas com `mare`, todas com o grau de latitude certo, e
     escolhidas pelo mar que têm, não pelo tamanho que têm. É a mesma lógica
     das 50 anteriores — cobertura, não população. */
  {id:'mar',  n:'Maresias',            r:'SP', c:'Brasil', lat:-23.79, base:24, amp:7, seed:1051, mare:1.4,
   mix:{clear:.30,partly:.26,storm:.16,rain:.16,cloudy:.12}},
  {id:'uba',  n:'Ubatuba',             r:'SP', c:'Brasil', lat:-23.43, base:25, amp:7, seed:1052, mare:1.4,
   mix:{rain:.28,storm:.22,partly:.20,cloudy:.16,clear:.14}},
  {id:'ilb',  n:'Ilhabela',            r:'SP', c:'Brasil', lat:-23.78, base:25, amp:7, seed:1053, mare:1.4,
   mix:{partly:.26,rain:.22,storm:.18,clear:.18,cloudy:.16}},
  {id:'gua',  n:'Guarujá',             r:'SP', c:'Brasil', lat:-23.99, base:24, amp:7, seed:1054, mare:1.4,
   mix:{partly:.28,clear:.24,rain:.20,cloudy:.16,storm:.12}},
  {id:'saq',  n:'Saquarema',           r:'RJ', c:'Brasil', lat:-22.92, base:25, amp:7, seed:1055, mare:1.3,
   mix:{clear:.32,partly:.26,wind:.18,rain:.14,cloudy:.10}},
  {id:'buz',  n:'Búzios',              r:'RJ', c:'Brasil', lat:-22.75, base:26, amp:7, seed:1056, mare:1.3,
   mix:{clear:.38,partly:.26,wind:.16,cloudy:.12,rain:.08}},
  {id:'ita',  n:'Itacaré',             r:'BA', c:'Brasil', lat:-14.28, base:27, amp:5, seed:1057, mare:2.1,
   mix:{rain:.26,partly:.24,clear:.20,storm:.18,cloudy:.12}},
  {id:'nor',  n:'Fernando de Noronha', r:'PE', c:'Brasil', lat:-3.85,  base:28, amp:4, seed:1058, mare:3.2,
   mix:{clear:.40,partly:.28,rain:.16,wind:.10,cloudy:.06}},
  {id:'jeri', n:'Jericoacoara',        r:'CE', c:'Brasil', lat:-2.79,  base:29, amp:5, seed:1059, mare:2.9,
   mix:{wind:.36,clear:.34,partly:.18,cloudy:.08,rain:.04}},
  {id:'ros',  n:'Praia do Rosa',       r:'SC', c:'Brasil', lat:-28.13, base:21, amp:8, seed:1060, mare:1.1,
   mix:{partly:.26,wind:.22,clear:.20,rain:.18,cloudy:.14}},
  {id:'pip',  n:'Pipa',                r:'RN', c:'Brasil', lat:-6.23,  base:28, amp:5, seed:1061, mare:2.6,
   mix:{clear:.36,partly:.28,wind:.16,rain:.12,cloudy:.08}}
];

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
  t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function pickWeighted(mix, r){
  const keys = Object.keys(mix); let total = 0;
  for(const k of keys) total += mix[k];
  let x = r*total;
  for(const k of keys){ x -= mix[k]; if(x<=0) return k; }
  return keys[0];
}

const COND_T = {clear:2.2, partly:.8, cloudy:-1.2, drizzle:-2.2, rain:-3.4, storm:-5, snow:-5.5, fog:-2.4, wind:-1.6};
const NEIGH = {clear:['partly'], partly:['clear','cloudy'], cloudy:['partly','drizzle'],
  drizzle:['rain','cloudy'], rain:['drizzle','storm'], storm:['rain'], snow:['cloudy'],
  fog:['cloudy'], wind:['partly','cloudy']};

function sunTimes(lat, doy){
  const decl = -23.44*Math.cos(2*Math.PI*(doy+10)/365) * Math.PI/180;
  const la = lat*Math.PI/180;
  const cos = -Math.tan(la)*Math.tan(decl);
  if(cos > 1)  return {rise:11.9, set:12.1};
  if(cos < -1) return {rise:0.1,  set:23.9};
  const ha = Math.acos(cos)*12/Math.PI;
  return {rise:12-ha, set:12+ha};
}

const WEEK = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const WEEK_S = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MONTH_S = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];

const cache = new Map();
function dataFor(city){
  if(cache.has(city.id)) return cache.get(city.id);
  const rnd = mulberry32(city.seed);
  const today = new Date(); today.setHours(0,0,0,0);
  const doy = Math.floor((today - new Date(today.getFullYear(),0,0))/864e5);
  const days = [];
  let prev = null;

  for(let d=0; d<10; d++){
    let cond;
    if(prev && rnd() < .42){
      const ns = NEIGH[prev] || [prev];
      cond = rnd() < .6 ? prev : ns[Math.floor(rnd()*ns.length)];
    } else cond = pickWeighted(city.mix, rnd());
    prev = cond;

    const date = new Date(today.getTime() + d*864e5);
    const st = sunTimes(city.lat, doy + d);
    const drift = Math.sin((d + city.seed%7)/3.1)*2.4;
    const tMax = city.base + city.amp/2 + drift + COND_T[cond] + (rnd()*3.4-1.7);
    const tMin = tMax - (city.amp*0.62 + rnd()*3.4 + (cond==='clear'?1.6:0));

    const hours = [];
    for(let h=0; h<24; h++){
      const p = ((h-4+24)%24)/24;
      const f = Math.pow(Math.sin(p*Math.PI), 1.15);
      const t = tMin + (tMax-tMin)*f + (rnd()*1.1-.55);
      let hc = cond;
      if(rnd() < .16){ const ns = NEIGH[cond]||[cond]; hc = ns[Math.floor(rnd()*ns.length)]; }
      /* a temperatura manda: neve so perto de zero, e chuva abaixo de zero vira neve */
      if(hc==='snow' && t>2) hc = 'rain'; else if((hc==='rain'||hc==='drizzle') && t<=0) hc = 'snow';
      const isDay = h >= st.rise && h <= st.set;
      const wet = hc==='rain'||hc==='storm'||hc==='snow'||hc==='drizzle';
      const sunAlt = isDay ? Math.sin(((h-st.rise)/(st.set-st.rise))*Math.PI) : 0;
      hours.push({
        h, t, c:hc, isDay,
        pop: wet ? Math.round(45 + rnd()*52) : (hc==='cloudy'? Math.round(rnd()*22) : Math.round(rnd()*9)),
        mm: wet ? +((hc==='storm'?3.5:hc==='rain'?1.6:hc==='snow'?1.1:0.3)*(0.4+rnd())).toFixed(1) : 0,
        hum: Math.round(clamp((wet?78:hc==='fog'?92:56) + rnd()*16 - 8 - f*12, 18, 99)),
        wind: Math.round(clamp((hc==='wind'?34:hc==='storm'?28:11) + rnd()*14 - 5, 2, 92)),
        gust: 0,
        dir: Math.round((city.seed*13 + d*27 + h*6 + rnd()*40) % 360),
        uv: Math.round(clamp(sunAlt*(hc==='clear'?11:hc==='partly'?7.5:hc==='cloudy'?3.5:2), 0, 12)),
        press: Math.round(1013 + (hc==='storm'?-14:hc==='clear'?6:0) + Math.sin(h/4+d)*4 + rnd()*4-2),
        vis: +clamp(hc==='fog'? .3+rnd()*1.4 : hc==='storm'? 3+rnd()*4 : wet? 6+rnd()*5 : 13+rnd()*7, .2, 25).toFixed(1),
        aqi: Math.round(clamp((city.id==='sp'?68:city.id==='dxb'?92:city.id==='mao'?44:city.id==='rey'?14:38)
             + rnd()*26 - 13 + (wet?-14:0), 5, 190))
      });
    }
    for(const hh of hours) hh.gust = Math.round(hh.wind*(1.3 + rnd()*.5));

    days.push({
      date, cond: cond==='snow' && hours.filter(x=>x.c==='snow').length<6 ? 'rain' : cond, tMax:Math.max(...hours.map(x=>x.t)), tMin:Math.min(...hours.map(x=>x.t)),
      sunrise:st.rise, sunset:st.set, hours,
      pop: Math.max(...hours.map(x=>x.pop)),
      mm: +hours.reduce((a,b)=>a+b.mm,0).toFixed(1),
      moon: ((d + city.seed) % 30)/30
    });
  }

  const trend = [];
  for(let i=0;i<30;i++) trend.push(+(Math.sin(i/4.4 + city.seed)*3.2 + rnd()*2.6 - 1.3).toFixed(1));
  const minute = [];
  const nowH = new Date().getHours();
  for(let i=0;i<=60;i+=5)
    minute.push(clamp(days[0].hours[nowH].mm*(0.3+rnd()*1.5)*((Math.sin(i/14+city.seed)+1.2)/2), 0, 8));

  const out = {days, trend, minute};
  cache.set(city.id, out);
  return out;
}
const M2 = 12.4206;                       // período da maré lunar, em horas
function mareDa(city, d, hh){
  if(!city.mare) return null;
  // trânsito da lua: ao meio-dia na lua nova, à meia-noite na cheia
  const transito = (12 + 24*d.moon) % 24;
  // intervalo do porto: constante local, estável por cidade
  const ivl = (city.seed % 12) + (city.seed % 7)/7;
  const preamar = (transito + ivl) % M2;
  // sizígia nas luas nova e cheia, quadratura nos quartos
  const sizigia = .72 + .56*Math.abs(Math.cos(2*Math.PI*d.moon));
  const amp = city.mare*sizigia/2;
  const nivel = t => amp*Math.cos(2*Math.PI*(t - preamar)/M2) + city.mare/2 + .25;
  const h = nivel(hh);
  const subindo = nivel(hh + .1) > h;
  /* os quatro extremos do dia: cada meia-onda tem um, então basta andar de
     M2/2 em M2/2 a partir da primeira preamar antes da meia-noite */
  const pontos = [];
  for(let t = preamar - M2; t < 26; t += M2/2){
    if(t >= -0.01 && t < 24.01){
      const alta = Math.abs(((t - preamar)/M2) % 1) < .25 || Math.abs(((t - preamar)/M2) % 1) > .75;
      pontos.push({t, alta, v: nivel(t)});
    }
  }
  const prox = pontos.find(p => p.t > hh) || pontos[0];
  return {h, amp: amp*2, subindo, pontos, prox, sizigia,
          serie: Array.from({length:24}, (_,i)=> nivel(i))};
}
const metro = v => v.toFixed(1).replace('.',',') + ' m';
function moonName(p){
  if(p<.04||p>.96) return 'Nova'; if(p<.21) return 'Crescente côncava';
  if(p<.29) return 'Quarto crescente'; if(p<.46) return 'Crescente gibosa';
  if(p<.54) return 'Cheia'; if(p<.71) return 'Minguante gibosa';
  if(p<.79) return 'Quarto minguante'; return 'Minguante côncava';
}
