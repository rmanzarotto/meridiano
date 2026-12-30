/* O ceu do Meridiano: um unico shader desenha o fundo, o tempo dentro da
   esfera, a casca de vidro e o anel. Vidro, metal, lua e nuvens sao imagens
   feitas no Figma; o que se move entre elas e calculado aqui. */
const Ceu = (() => {
  const VERT = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `#version 300 es
  precision highp float;
  out vec4 cor;
  uniform vec2 uTam, uC; uniform float uR, uT, uDpr;
  uniform vec3 uFora[2], uDentro[3], uSolCor, uLuz, uSombra;
  uniform vec2 uSol, uLua; uniform float uDia, uFase;
  uniform float uRalas, uDensas, uChuva, uNeve, uNevoa, uVento, uRaio, uRaioS, uMar, uAurora, uChao, uIncl;
  uniform float uNasce, uPoe, uLat, uRadar; uniform vec4 uCel[8]; uniform vec2 uDes;
  uniform sampler2D tCasca, tAnel, tRalas, tDensas, tLua;
  #define PI 3.14159265
  float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
  float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+7.1; a*=.5; } return s; }

  vec3 gradiente(float e){
    e=clamp(e,0.,1.25);
    vec3 c=mix(uDentro[2],uDentro[1],smoothstep(0.,.42,e));
    return mix(c,uDentro[0],smoothstep(.3,1.15,e));
  }
  /* so ceu, sem chao: usado tambem para o reflexo na agua */
  vec3 ceu(vec2 q, float hz, bool detalhe){
    float e=q.y-hz;
    vec3 c=gradiente(e);
    /* estrelas */
    if(uDia<.6 && detalhe){
      vec2 g=q*17.; vec2 id=floor(g); vec2 f=fract(g)-.5; float r=h2(id);
      vec2 o=vec2(h2(id+3.1),h2(id+9.7))*.6-.3;
      float b=smoothstep(.085,.0,length(f-o))*step(.62,r);
      b*=.55+.45*sin(uT*(1.+r*3.)+r*40.);
      c+=b*(1.-uDia/.6)*(1.-uDensas)*(1.-uNevoa)*smoothstep(.02,.35,e)*vec3(.95,.97,1.1)*1.5;
    }
    /* aurora */
    if(uAurora>.01){
      float x=q.x*1.6+fbm(vec2(q.x*1.7,uT*.06))*1.3;
      float faixa=exp(-pow((e-.52-.16*sin(x*1.8+uT*.13))*3.6,2.));
      float raios=.45+.55*ruido(vec2(x*9.+uT*.25,uT*.12));
      c+=uAurora*faixa*raios*mix(vec3(.12,.95,.55),vec3(.45,.3,.95),smoothstep(.45,.95,e))*.95;
    }
    /* sol */
    vec2 ds=q-uSol; float d=length(ds);
    float vis=(1.-.93*uDensas)*(1.-.75*uNevoa);
    float alto=smoothstep(-.16,.02,uSol.y-hz);
    c+=uSolCor*(exp(-d*2.8)*.34+exp(-d*7.)*.5)*alto*mix(.35,1.,vis);
    if(e>-.01&&detalhe) c=mix(c,mix(uSolCor,vec3(1.,.98,.9),.72)*1.18,smoothstep(.142,.128,d)*vis*alto);
    /* lua */
    vec2 dl=(q-uLua)/.17; float l=length(dl);
    if(uDia<.75){
      float vl=(1.-.96*uDensas)*(1.-.8*uNevoa)*(1.-uDia/.75);
      c+=vec3(.42,.52,.8)*exp(-l*1.05)*.55*vl;
      if(l<1. && vl>.01){
        vec3 t=texture(tLua,vec2(.5+dl.x*.40,.5-dl.y*.40)).rgb;
        float zz=sqrt(max(0.,1.-l*l)); float a=uFase*2.*PI;
        float ilum=smoothstep(-.12,.2,dot(vec3(dl,zz),vec3(sin(a),0.,-cos(a))));
        c=mix(c,t*t*1.75*mix(.10,1.,ilum)+c*.25,smoothstep(1.,.95,l)*vl);
      }
    }
    return c;
  }
  vec3 nuvens(vec2 q, float hz, vec3 c){
    float e=q.y-hz; if(e<.0) return c;
    float v=.012+uVento*.05;
    if(uRalas>.01){
      for(int i=0;i<3;i++){
        float k=float(i);
        float esc=mix(.30,.52,k/2.);
        vec2 uv=vec2(q.x*esc+uT*v*(.35+k*.32)+k*.37, .52-(q.y-hz)*esc*1.25+k*.29);
        float L=texture(tRalas,uv).r;
        float dens=smoothstep(.12,.55,L)*uRalas*(1.-.55*smoothstep(.34,.08,length(q-uSol)))*smoothstep(0.,.14,e);
        float perto=exp(-length(q-uSol)*1.9);
        vec3 n=mix(uSombra,uLuz,smoothstep(.16,.82,L));
        n=mix(n,mix(n*uSolCor*1.25,uSolCor,.35),perto*.8*(1.-smoothstep(.35,.95,L)*.6))*step(.02,uDia);
        c=mix(c,n,dens*mix(.62,.96,k/2.));
      }
    }
    if(uDensas>.01){
      /* teto em perspectiva: as nuvens passam por cima de quem olha */
      float z=1./(e*.85+.20);
      vec2 uv=vec2(.5+q.x*z*.17+uT*v*.25,z*.21-uT*v*.55);
      float a=texture(tDensas,uv).r, b=texture(tDensas,uv*1.9+vec2(.31,.17)-uT*v*.2).r;
      float L=mix(a,b,.33);
      vec3 n=mix(uSombra*.62,uLuz,smoothstep(.12,.74,L));
      float clar=uRaio*exp(-length((q-vec2(uRaioS*.4,hz+.75))*vec2(1.,1.3))*1.5);
      n+=vec3(.8,.85,1.25)*clar*(.35+L*2.);
      n=mix(uDentro[2],n,smoothstep(.0,.34,e));
      c=mix(c,n,uDensas*smoothstep(.0,.10,e)*mix(.9,1.,L));
    }
    return c;
  }
  float raio(vec2 q, float hz){
    float y=(q.y-hz)/.78; if(y<0.||y>1.) return 0.;
    float s=uRaioS*7.+3.; float x=uRaioS*.4;
    x+=(ruido(vec2(y*5.,s))-.5)*.34+(ruido(vec2(y*17.,s+4.))-.5)*.11+(ruido(vec2(y*46.,s+8.))-.5)*.035;
    float d=abs(q.x-x); float r=.0045/(d+.0015)*.75+exp(-d*24.)*.45;
    float yb=clamp((.62-y)/.45,0.,1.);
    if(y<.62){ float xb=uRaioS*.4+(ruido(vec2(.62*5.,s))-.5)*.34+yb*.3*sign(.5-h1(s))+(ruido(vec2(y*19.,s+2.))-.5)*.13*yb;
      r+=.0025/(abs(q.x-xb)+.002)*.5*(1.-yb); }
    return min(r,2.5);
  }
  float chuva(vec2 q){
    float s=0.;
    for(int i=0;i<4;i++){
      float k=float(i); float esc=5.+k*3.6;
      vec2 u=q; u.x+=u.y*(.10+uIncl*.45); u*=vec2(esc*1.7,esc*.34);
      float col=floor(u.x); u.y+=uT*(2.7+h1(col+k*31.)*1.1)*(1.-k*.08)+h1(col*1.7+k)*9.;
      vec2 id=vec2(col,floor(u.y)); vec2 f=fract(u);
      float r=h2(id+k*17.); 
      float w=smoothstep(.10,.0,abs(f.x-.5-(r-.5)*.5));
      float comp=smoothstep(0.,.1,f.y)*smoothstep(.55,.12,f.y);
      s+=w*comp*step(1.-uChuva*.72,r)*(1.-k*.17);
    }
    return s;
  }
  float neve(vec2 q){
    float s=0.;
    for(int i=0;i<5;i++){
      float k=float(i); float esc=3.2+k*2.1;
      vec2 u=q*esc; u.y+=uT*(.42+.07*k); u.x+=sin(uT*.5+k*2.+q.y*2.)*.35+uT*uVento*.6;
      vec2 id=floor(u),f=fract(u)-.5; float r=h2(id+k*13.);
      vec2 o=vec2(h2(id+5.),h2(id+8.))*.6-.3;
      s+=smoothstep(.11-.012*k,.02,length(f-o))*step(.38,r)*(1.-k*.13);
    }
    return s;
  }
  vec3 chao(vec2 q, float hz, vec3 c){
    float prof=hz-q.y;
    if(uMar>.5){
      if(prof<0.) return c;
      float z=.22/(prof+.018);
      vec2 w=vec2(q.x*z*2.2,z*3.2);
      float amp=.35+uVento*.7+uDensas*.25;
      float n1=ruido(w*vec2(1.6,2.6)+vec2(uT*.35,uT*1.15))-.5, n2=ruido(w*vec2(4.1,6.3)-vec2(uT*.5,-uT*1.7))-.5;
      float n=(n1+n2*.55)*amp;
      vec2 rq=vec2(q.x+n*.10,hz+prof*1.05+abs(n)*.34+.01);
      vec3 rf=ceu(rq,hz,false); rf=nuvens(rq,hz,rf);
      vec3 fundo=mix(uDentro[0]*.42,uDentro[1]*.5,.35);
      float fr=mix(.88,.34,smoothstep(0.,.62,prof));
      vec3 m=mix(fundo,rf,fr);
      float trilha=exp(-pow((q.x-uSol.x)*(3.3-prof*1.6),2.))*uDia*(1.-uDensas*.95)*(1.-uNevoa*.8);
      m+=uSolCor*trilha*smoothstep(.14,.42,n+.06)*1.15;
      float tl=exp(-pow((q.x-uLua.x)*3.8,2.))*(1.-uDia)*(1.-uDensas);
      m+=vec3(.6,.7,.95)*tl*smoothstep(.12,.42,n+.05)*.75;
      m+=vec3(1.)*smoothstep(.55,.85,n2+n1+uVento*.32)*uVento*.35*mix(.25,1.,uDia);
      m=mix(m,uDentro[2],exp(-prof*26.)*.55);
      return m;
    }
    /* terra: tres linhas de serra que clareiam com a distancia */
    for(int i=0;i<3;i++){
      float k=float(i);
      float x=q.x*(1.1+k*.55)+k*4.7+uLat;
      float topo=hz+.15-k*.17+(fbm(vec2(x*1.25,k*3.))-.5)*(.42-k*.06);
      float m=smoothstep(topo+.006,topo-.006,q.y);
      vec3 base=mix(vec3(.10,.20,.19),vec3(.16,.27,.18),k*.5);
      base=mix(base,vec3(.80,.86,.93),uChao*(.55+.45*smoothstep(.0,-.16,q.y-topo)));
      base*=mix(.10,.95,uDia)*(1.-.35*uDensas);
      vec3 t=mix(base,uDentro[2]*mix(.7,.86,uDia),.66-k*.24);
      t+=uSolCor*.22*smoothstep(-.05,.0,q.y-topo)*uDia*exp(-abs(q.x-uSol.x)*1.6)*(1.-uDensas);
      if(uDia<.5){ vec2 g=q*vec2(46.,52.)+k*7.; vec2 id=floor(g); float r=h2(id);
        float lz=step(.86,r)*smoothstep(.42,.1,length(fract(g)-.5))*smoothstep(-.02,-.07,q.y-topo)*step(.5,k);
        t+=lz*vec3(1.,.72,.38)*(1.-uDia*2.)*.95; }
      c=mix(c,t,m);
    }
    return c;
  }
  vec3 radar(vec2 q){
    float r=length(q);
    vec2 g=q*1.5+uDes+uLat;
    float t=fbm(g*1.15)+.35*fbm(g*3.7);
    float costa=uMar>.5?.66:.18;
    float terra=smoothstep(costa,costa+.012,t);
    vec3 c=mix(vec3(.030,.105,.215),vec3(.085,.185,.255),terra);
    c+=vec3(.10,.20,.26)*exp(-abs(t-costa)*90.)*.8;
    c+=vec3(.02,.04,.05)*terra*(fbm(g*9.)-.5);
    float f=0.; for(int i=0;i<8;i++){ vec2 d=q-uCel[i].xy; f+=uCel[i].w*exp(-dot(d,d)/(uCel[i].z*uCel[i].z)); }
    float n=fbm(q*4.6-uCel[0].xy*3.+3.)*1.25+.32*fbm(q*13.);
    f*=mix(1.,n*1.35,smoothstep(.02,.22,r));
    vec3 k=vec3(.36,.78,1.);
    k=mix(k,vec3(.16,.46,1.),smoothstep(.30,.36,f)); k=mix(k,vec3(1.,.80,.25),smoothstep(.56,.62,f)); k=mix(k,vec3(1.,.36,.30),smoothstep(.80,.86,f));
    c=mix(c,k,smoothstep(.11,.15,f)*.86);
    float an=0.; for(int i=1;i<=3;i++) an+=smoothstep(.006,.0,abs(r-float(i)*.27));
    c+=vec3(.5,.62,.75)*an*.38;
    return c;
  }
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uTam.y-gl_FragCoord.y);
    vec2 p=(px-uC)/uR; p.y=-p.y; float r=length(p); float aa=1.5/uR;
    float yy=px.y/uTam.y;
    vec3 f=mix(uFora[0],uFora[1],smoothstep(.0,.95,yy));
    /* a esfera ilumina o ar em volta */
    f+=uDentro[1]*exp(-max(r-1.,0.)*2.7)*.13;
    f*=1.-.20*exp(-pow(length((p-vec2(.05,-1.12))*vec2(.9,2.6)),2.)*2.2);
    vec3 c=f;
    if(r<1.02){
      float z=sqrt(max(0.,1.-r*r));
      vec2 q=p*(1.02+.62*pow(1.-z,1.6));           /* a borda grossa comprime a cena */
      float hz=uMar>.5?uMar-1.42:-.34;
      vec3 d=ceu(q,hz,true);
      d=nuvens(q,hz,d);
      d=chao(q,hz,d);
      if(uRaio>.01) d+=vec3(.86,.9,1.3)*raio(q,hz)*uRaio;
      if(uNevoa>.01){
        float n=fbm(vec2(q.x*1.3+uT*.05,q.y*3.4-uT*.012)), n2=fbm(vec2(q.x*2.1-uT*.035,q.y*5.+4.));
        d=mix(d,uDentro[2]*1.02,uNevoa*clamp(.40+n*.62+n2*.25-(q.y-hz)*.36,0.,.97));
      }
      if(uChuva>.01) d+=mix(vec3(.45,.55,.72),vec3(.85,.92,1.),uDia)*chuva(q)*.50;
      if(uNeve>.01) d=mix(d,mix(vec3(.72,.8,.95),vec3(1.),uDia),clamp(neve(q)*uNeve,0.,1.));
      if(uRadar>.001) d=mix(d,radar(p),uRadar);
      /* absorcao do vidro e luz que a casca devolve */
      d*=1.-.40*smoothstep(.72,1.,r);
      d=mix(d,f*.55+uDentro[1]*.35,smoothstep(.875,.985,r)*.62);
      vec2 ct=vec2(510.+p.x*407.,497.-p.y*407.)/1024.;
      vec3 v=texture(tCasca,ct).rgb;
      float refl=smoothstep(.90,.86,r);
      v*=mix(1.,.42+.18*uDia,refl);
      v*=mix(vec3(1.),uDentro[2]+.2,.35)*mix(.80,.86,uDia);
      d=1.-(1.-clamp(d,0.,1.))*(1.-clamp(v*v*.55+v*.42,0.,1.));
      c=mix(f,d,smoothstep(1.+aa,1.-aa,r));
    }
    /* anel do meridiano, 24 horas: meio-dia em cima */
    if(r>1.05&&r<1.2){
      float m=smoothstep(1.075-aa,1.075+aa,r)*smoothstep(1.165+aa,1.165-aa,r);
      float rr=mix(398.,430.5,(r-1.075)/.09);
      vec2 dir=p/r; vec3 a=texture(tAnel,vec2(509.+dir.x*rr,495.5-dir.y*rr)/1024.).rgb;
      float h=mod(atan(dir.x,dir.y)/(2.*PI)*24.+12.,24.);
      float s=.05; float dia=smoothstep(uNasce-s,uNasce+s,h)*smoothstep(uPoe+s,uPoe-s,h);
      vec3 noite=a*vec3(.40,.50,.76)*.80, clara=pow(a,vec3(.82))*vec3(1.10,1.0,.86)*1.12;
      vec3 k=mix(noite,clara,dia); k=mix(k,a*vec3(.80,.86,.95)*.95,uRadar);
      c=mix(c,k,m);
      c*=1.-.28*(smoothstep(1.0,1.075,r)*(1.-smoothstep(1.075,1.085,r)))*.7;
    }
    c+=(h2(gl_FragCoord.xy)-.5)/255.*1.5;
    cor=vec4(clamp(c,0.,1.),1.);
  }`;

  let gl, prog, tela, loc={}, ok=false, t0=performance.now();
  const nomes=['uTam','uC','uR','uT','uFora','uDentro','uSolCor','uLuz','uSombra','uSol','uLua','uDia','uFase','uRalas','uDensas','uChuva','uNeve','uNevoa','uVento','uRaio','uRaioS','uMar','uAurora','uChao','uIncl','uNasce','uPoe','uLat','uRadar','uCel','uDes','tCasca','tAnel','tRalas','tDensas','tLua'];
  function sh(t,s){ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function textura(un,src,rep){
    return new Promise(done=>{
      const i=new Image(); i.onload=()=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+un);
        gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        const w=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); done(); };
      i.onerror=done; i.src=src; });
  }
  async function inicia(cv){
    tela=cv; gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:false});
    if(!gl) return false;
    prog=gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,VERT)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const n of nomes) loc[n]=gl.getUniformLocation(prog,n);
    await Promise.all([textura(0,'img/casca.webp'),textura(1,'img/anel.webp'),textura(2,'img/t-ralas.webp',1),textura(3,'img/t-densas.webp',1),textura(4,'img/lua.webp')]);
    ['tCasca','tAnel','tRalas','tDensas','tLua'].forEach((n,i)=>gl.uniform1i(loc[n],i));
    return ok=true;
  }
  function pinta(u,cx,cy,R,seg){
    if(!ok) return;
    const w=tela.clientWidth,h=tela.clientHeight,d=Ceu.dpr;
    const W=Math.round(w*d),H=Math.round(h*d);
    if(tela.width!==W||tela.height!==H){ tela.width=W; tela.height=H; }
    gl.viewport(0,0,W,H);
    gl.uniform2f(loc.uTam,W,H); gl.uniform2f(loc.uC,cx*d,cy*d); gl.uniform1f(loc.uR,R*d); gl.uniform1f(loc.uT,seg);
    gl.uniform3fv(loc.uFora,u.fora.flat()); gl.uniform3fv(loc.uDentro,u.dentro.flat());
    gl.uniform3fv(loc.uSolCor,u.solCor); gl.uniform3fv(loc.uLuz,u.luz); gl.uniform3fv(loc.uSombra,u.sombra);
    gl.uniform2fv(loc.uSol,u.sol); gl.uniform2fv(loc.uLua,u.lua);
    gl.uniform4fv(loc.uCel,u.cel); gl.uniform2fv(loc.uDes,u.des);
    for(const k of ['radar','dia','fase','ralas','densas','chuva','neve','nevoa','vento','raio','raioS','mar','aurora','chao','incl','nasce','poe','lat'])
      gl.uniform1f(loc['u'+k[0].toUpperCase()+k.slice(1)],u[k]);
    gl.drawArrays(gl.TRIANGLES,0,3); if(Ceu.mede){gl.finish();const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);}
  }
  return {inicia,pinta,dpr:Math.min(2,window.devicePixelRatio||1)};
})();
