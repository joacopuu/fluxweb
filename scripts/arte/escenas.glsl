#version 300 es
precision highp float;
out vec4 O;
uniform vec2 R;        // tamaño
uniform int E;         // escena: el orden de `rubrosConEscena`
uniform int V;         // variante: 0 principal, 1 a 3 piezas
uniform int C;         // carácter: 0 sobria, 1 cálida, 2 atrevida, 3 exclusiva
uniform vec3 cF, cT, cA, cS, cH; // fondo, tinta, acento, suave, hondo (lineal)
uniform vec2 J;        // desvío de la muestra

#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float h,float rad,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(rad,h)+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-r;}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float tor(vec3 p,vec2 t){return length(vec2(length(p.xz)-t.x,p.y))-t.y;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float prism(vec3 p,float w,float h,float l){p.x=abs(p.x);vec2 n=normalize(vec2(h,w));return max(max(dot(p.xy-vec2(w,0.),n),-p.y),abs(p.z)-l);}
// Perfil girado: radio según la altura.
float lathe(vec3 p,float r,float y0,float y1){vec2 q=vec2(length(p.xz)-r,p.y);float dy=max(y0-q.y,q.y-y1);return max(q.x*.72,dy);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}

// Materiales: 1 piso, 2 claro, 3 acento, 4 hondo, 5 tinta, 6 vidrio encendido,
// 7 agua, 8 follaje, 9 rayas, 10 suave, 11 madera, 12 esmalte.

// ─── inmobiliaria ────────────────────────────────────────────
vec2 arbol(vec3 p,float h,float w){return vec2(ell(p-vec3(0,h*.55,0),vec3(w,h*.52,w))-.04*n2(p.xy*9.+p.z*5.),8.);}
vec2 mInmo(vec3 p){
  vec2 d=vec2(p.y+.12*sin(p.x*.35+1.)*smoothstep(3.,9.,length(p.xz)),1.);
  if(V==0){
    vec3 q=p-vec3(.4,0,0);
    d=U(d,vec2(box(q-vec3(0,.1,0),vec3(2.9,.1,1.5),.01),2.));
    d=U(d,vec2(box(q-vec3(.15,1.42,.0),vec3(3.1,.09,1.75),.01),2.));
    d=U(d,vec2(box(q-vec3(-1.9,.75,-.2),vec3(.75,.6,1.),.01),11.));
    d=U(d,vec2(box(q-vec3(.95,.75,-.75),vec3(2.1,.6,.3),.0),6.));
    for(int i=0;i<5;i++)d=U(d,vec2(box(q-vec3(-1.05+float(i),.75,-.42),vec3(.025,.6,.025),.0),5.));
    d=U(d,vec2(box(q-vec3(1.6,2.0,-.35),vec3(1.2,.5,.85),.01),2.));
    d=U(d,vec2(box(q-vec3(1.6,2.0,.51),vec3(.95,.3,.02),.0),6.));
    d=U(d,vec2(box(p-vec3(-.1,.0,3.1),vec3(2.6,.075,.95),.01),2.));
    d=U(d,vec2(box(p-vec3(-.1,.05,3.1),vec3(2.4,.06,.75),.0),7.));
    d=U(d,arbol(p-vec3(-3.9,0,-.6),3.4,.36));d=U(d,arbol(p-vec3(-4.7,0,.2),2.8,.33));d=U(d,arbol(p-vec3(-5.4,0,-1.2),3.7,.4));
    d=U(d,arbol(p-vec3(4.6,0,-1.8),3.1,.36));d=U(d,arbol(p-vec3(5.5,0,-.9),2.5,.33));
  } else if(V==1){
    vec3 q=p;q.xz*=rot(.55);
    d=U(d,vec2(box(q-vec3(0,.55,0),vec3(1.,.55,1.4),.01),11.));
    d=U(d,vec2(prism(q-vec3(0,1.02,0),1.22,1.5,1.6),5.));
    d=U(d,vec2(box(q-vec3(0,.62,1.41),vec3(.62,.5,.02),.0),6.));
    d=U(d,vec2(box(q-vec3(0,.62,1.44),vec3(.02,.5,.02),.0),5.));
    d=U(d,vec2(box(q-vec3(.55,2.1,-.6),vec3(.14,.5,.14),.01),2.));
    for(int i=0;i<7;i++){float f=float(i);d=U(d,arbol(p-vec3(-4.+f*1.35+h1(f)*.5,0,-2.4-h1(f+3.)*1.6),2.6+1.5*h1(f+9.),.38));}
  } else if(V==2){
    vec3 q=p;q.xz*=rot(.6);
    d=U(d,vec2(box(q-vec3(0,1.9,0),vec3(1.05,1.9,1.05),.01),2.));
    vec3 g=q-vec3(0,.45,0);float id=clamp(round(g.y/.62),0.,5.);g.y-=id*.62;float ix=clamp(round(g.x/.66),-1.,1.);vec3 g1=g;g1.x-=ix*.66;
    d=U(d,vec2(box(g1-vec3(0,0,1.05),vec3(.24,.21,.02),.0),h2(vec2(id,ix+5.))>.45?6.:5.));
    float iz=clamp(round(g.z/.66),-1.,1.);vec3 g2=g;g2.z-=iz*.66;
    d=U(d,vec2(box(g2-vec3(1.05,0,0),vec3(.02,.21,.24),.0),h2(vec2(id+9.,iz+5.))>.5?6.:5.));
    d=U(d,vec2(box(g-vec3(0,-.28,1.2),vec3(1.05,.03,.22),.0),3.));
    for(int i=0;i<5;i++){float f=float(i);d=U(d,arbol(p-vec3(-3.4+f*1.7,0,-2.2-h1(f)*1.),1.9+h1(f+2.),.36));}
  } else {
    d.x=min(d.x,p.y-.5*exp(-dot(p.xz*.35,p.xz*.35)));
    for(int i=0;i<4;i++){float a=float(i)*1.5708+.5;vec3 q=p-vec3(cos(a)*1.7,.35,sin(a)*1.1);d=U(d,vec2(cyl(q,.42,.035,.01),3.));}
    {vec3 q=p-vec3(.2,.45,-.4);d=U(d,vec2(cap(q,vec3(0),vec3(.05,1.1,0),.07),11.));float c=9.;for(int i=0;i<9;i++){float f=float(i);vec3 o=vec3(cos(f*2.4)*.62*h1(f+1.),1.45+.75*h1(f+4.),sin(f*2.4)*.5);c=smin(c,length(q-o)-(.36+.2*h1(f+7.)),.18);}d=U(d,vec2(c-.05*n2(p.xy*11.+p.z*7.),8.));}
    for(int i=0;i<6;i++){float f=float(i);d=U(d,arbol(p-vec3(-4.5+f*1.8,0,-3.-h1(f)),2.2+h1(f+4.),.34));}
  }
  return d;
}

// ─── producto ────────────────────────────────────────────────
vec2 botella(vec3 p){
  float r=.5*(1.-smoothstep(1.35,1.75,p.y)*.66);
  vec2 d=vec2(lathe(p,r,.0,1.95)-.03,12.);
  d=U(d,vec2(cyl(p-vec3(0,2.2,0),.27,.2,.04),3.));
  return U(d,vec2(max(abs(length(p.xz)-.535)-.006,abs(p.y-.75)-.36),2.));
}
vec2 frasco(vec3 p){
  vec2 d=vec2(cyl(p-vec3(0,.45,0),.45,.72,.1),12.);
  d=U(d,vec2(cyl(p-vec3(0,1.08,0),.18,.74,.05),3.));
  return U(d,vec2(max(abs(length(p.xz)-.725)-.006,abs(p.y-.42)-.2),2.));
}
vec2 cajita(vec3 p){
  p.xz*=rot(.5);vec2 d=vec2(box(p-vec3(0,.95,0),vec3(.62,.95,.36),.02),3.);
  return U(d,vec2(box(p-vec3(0,1.05,.36),vec3(.4,.42,.008),.0),2.));
}
vec2 mProd(vec3 p){
  vec2 d=vec2(C==2?p.y:smin(p.y,p.z+2.6,2.2),1.);
  if(V==0){
    d=U(d,vec2(cyl(p-vec3(0,.3,0),.3,1.25,.03),2.));
    d=U(d,vec2(cyl(p-vec3(1.15,.14,.75),.14,.8,.03),10.));
    d=U(d,botella(p-vec3(-.18,.6,0)));
    d=U(d,frasco((p-vec3(1.2,.28,.75))/.72)*vec2(.72,1.));
    if(C!=2)d=U(d,vec2(max(length(p.xy-vec2(-.1,2.05))-1.75,abs(p.z+2.0)-.06),10.));
    d=U(d,vec2(length(p-vec3(-1.45,.26,.75))-.26,3.));
  } else if(V==1){d=U(d,vec2(cyl(p-vec3(0,.2,0),.2,1.1,.03),2.));d=U(d,botella(p-vec3(0,.4,0)));}
  else if(V==2){d=U(d,vec2(box(p-vec3(0,.25,0),vec3(1.1,.25,.9),.02),2.));d=U(d,frasco(p-vec3(0,.5,0)));}
  else {d=U(d,cajita(p));d=U(d,vec2(length(p-vec3(1.05,.28,.6))-.28,3.));}
  return d;
}

// ─── marca ───────────────────────────────────────────────────
float florero(vec3 p){float y=p.y;float r=.34+.36*exp(-pow((y-.75)/.48,2.))-.16*exp(-pow((y-1.62)/.22,2.))+.1*smoothstep(1.7,1.95,y);return max(lathe(p,r,0.,1.95),-lathe(p-vec3(0,.2,0),r-.06,1.2,2.4))-.015;}
float jarra(vec3 p){float y=p.y;float r=.5+.12*sin(y*2.2);float d=max(lathe(p,r,0.,1.1),-lathe(p-vec3(0,.12,0),r-.06,.0,2.))-.015;vec3 q=(p-vec3(.66,.58,0)).xzy;return smin(d,max(tor(q,vec2(.3,.06)),-p.x+.4),.08);}
float bol(vec3 p,float s){float d=abs(length(p-vec3(0,s,0))-s)-.03;d=max(d,p.y-s*.8);d=max(d,-p.y+.06);return min(d,cyl(p-vec3(0,.04,0),.05,s*.45,.02));}
vec2 mMarca(vec3 p){
  vec2 d=vec2(C==2?p.y:smin(p.y,p.z+2.6,2.2),1.);
  if(V==0){
    d=U(d,vec2(box(p-vec3(-.75,.35,-.2),vec3(.85,.35,.75),.02),10.));
    d=U(d,vec2(box(p-vec3(.95,.16,.35),vec3(1.,.16,.8),.02),2.));
    d=U(d,vec2(florero(p-vec3(-.8,.7,-.2)),12.));
    d=U(d,vec2(jarra(p-vec3(.75,.32,.2)),3.));
    d=U(d,vec2(bol(p-vec3(1.75,.0,1.15),.42),12.));
    for(int i=0;i<3;i++){float f=float(i);vec3 a=vec3(-.8,2.4,-.2);vec3 b=a+vec3(-.5+f*.55,1.35-.2*f,.1);d=U(d,vec2(cap(p,a,b,.014),5.));for(int k=0;k<5;k++){float t=.35+float(k)*.16;vec3 c=mix(a,b,t)+vec3(.09*(mod(float(k),2.)*2.-1.),.03,0);d=U(d,vec2(ell(p-c,vec3(.1,.045,.05)),8.));}}
  } else if(V==1){d=U(d,vec2(florero(p),12.));d=U(d,vec2(bol(p-vec3(1.05,0,.5),.34),3.));}
  else if(V==2){d=U(d,vec2(jarra(p),3.));}
  else {for(int i=0;i<4;i++){float f=float(i);d=U(d,vec2(bol(p-vec3(.03*sin(f*4.),f*.3,0.),.72-f*.05),mod(f,2.)<.5?12.:3.));}}
  return d;
}

// ─── profesional ─────────────────────────────────────────────
vec2 silla(vec3 p){
  vec2 d=vec2(box(p-vec3(0,.62,0),vec3(.62,.15,.58),.1),3.);
  vec3 q=p-vec3(0,1.15,-.55);q.yz*=rot(-.16);d=U(d,vec2(box(q,vec3(.62,.58,.12),.1),3.));
  for(int i=0;i<4;i++){vec3 s=vec3(i<2?-1.:1.,0.,mod(float(i),2.)<.5?-1.:1.);d=U(d,vec2(cap(p,vec3(.5*s.x,.5,.45*s.z),vec3(.6*s.x,0.,.56*s.z),.032),11.));}
  d=U(d,vec2(box(p-vec3(-.7,.9,.02),vec3(.05,.035,.55),.03),11.));
  return U(d,vec2(box(p-vec3(.7,.9,.02),vec3(.05,.035,.55),.03),11.));
}
vec2 libros(vec3 p){vec2 d=vec2(9.,0.);float y=0.;for(int i=0;i<4;i++){float f=float(i);float h=.07+.04*h1(f+2.);vec3 q=p-vec3(.04*sin(f*5.),y+h,0.);q.xz*=rot(.22*sin(f*3.));d=U(d,vec2(box(q,vec3(.46-.03*f,h,.32),.012),mod(f,3.)<.5?3.:(mod(f,3.)<1.5?2.:4.)));y+=2.*h;}return d;}
vec2 lampara(vec3 p){vec2 d=vec2(cyl(p-vec3(0,.04,0),.04,.3,.02),5.);d=U(d,vec2(cap(p,vec3(0),vec3(0,1.25,0),.022),5.));return U(d,vec2(max(length(p-vec3(0,1.2,0))-.5,-(p.y-1.2)),6.));}
vec2 planta(vec3 p){vec2 d=vec2(cyl(p-vec3(0,.28,0),.28,.28,.04),2.);for(int i=0;i<9;i++){float a=float(i)*2.4;float l=.75+.5*h1(float(i));vec3 b=vec3(cos(a)*.5,.55+l,sin(a)*.5);d=U(d,vec2(cap(p,vec3(0,.5,0),b,.012),8.));vec3 q=p-b;q.xz*=rot(a);q.xy*=rot(-.5);d=U(d,vec2(ell(q,vec3(.3,.03,.13)),8.));}return d;}
vec2 mProf(vec3 p){
  vec2 d=vec2(C==2?p.y:min(p.y,p.z+1.9),1.);
  if(V==0){
    if(C!=2)d=U(d,vec2(box(p-vec3(0,.06,-1.87),vec3(9.,.07,.04),.0),2.));
    vec3 q=p-vec3(.35,0,-.1);q.xz*=rot(-.42);d=U(d,silla(q));
    d=U(d,vec2(cyl(p-vec3(-1.45,.72,-.35),.03,.5,.015),11.));d=U(d,vec2(cyl(p-vec3(-1.45,.36,-.35),.36,.035,.01),5.));d=U(d,vec2(cyl(p-vec3(-1.45,.02,-.35),.02,.32,.01),5.));
    d=U(d,libros((p-vec3(-1.5,.75,-.35))/.62)*vec2(.62,1.));
    d=U(d,planta(p-vec3(1.95,0,-.9)));
  } else if(V==1){d=U(d,libros(p/1.5)*vec2(1.5,1.));d=U(d,vec2(length(p-vec3(.1,1.08,0))-.22,3.));}
  else if(V==2){d=U(d,lampara(p/1.15)*vec2(1.15,1.));d=U(d,libros((p-vec3(.9,0,.3))/.9)*vec2(.9,1.));}
  else {d=U(d,planta(p/1.1)*vec2(1.1,1.));}
  return d;
}

// ─── comercio ────────────────────────────────────────────────
vec2 cajon(vec3 p,float s){vec2 d=vec2(max(box(p-vec3(0,.28,0),vec3(.8,.28,.5),.01),-box(p-vec3(0,.36,0),vec3(.74,.3,.44),.0)),11.);
  for(int i=0;i<15;i++){float f=float(i);vec3 c=vec3(-.56+mod(f,5.)*.28,.5+.05*h1(f+s),-.28+floor(f/5.)*.28);d=U(d,vec2(length(p-c)-.145,h1(f+s)>.35?3.:8.));}return d;}
vec2 tarro(vec3 p,float m){vec2 d=vec2(cyl(p-vec3(0,.42,0),.42,.34,.07),m);d=U(d,vec2(cyl(p-vec3(0,.92,0),.09,.33,.03),5.));return U(d,vec2(max(abs(length(p.xz)-.345)-.006,abs(p.y-.42)-.17),2.));}
vec2 bolsa(vec3 p){p.xz*=rot(.4);float w=.6+.03*sin(p.y*9.);vec2 d=vec2(box(p-vec3(0,.8,0),vec3(w,.8,.34-.12*smoothstep(.9,1.7,p.y)),.02)*.8,10.);return U(d,vec2(box(p-vec3(0,.75,.345),vec3(.26,.26,.008),.0),3.));}
vec2 mCom(vec3 p){
  vec2 d=vec2(C==2||V==0?p.y:smin(p.y,p.z+2.4,1.6),1.);
  if(V==0){
    d=U(d,vec2(max(box(p-vec3(0,2.6,-1.3),vec3(9.,2.6,.2),.01),-box(p-vec3(-.75,1.32,-1.2),vec3(1.55,.92,.5),.0)),2.));
    d=U(d,vec2(box(p-vec3(-.75,1.32,-1.46),vec3(1.6,1.,.02),.0),6.));
    d=U(d,vec2(box(p-vec3(-.75,1.32,-1.14),vec3(.025,.92,.03),.0),5.));
    d=U(d,vec2(box(p-vec3(-.75,.38,-1.0),vec3(1.65,.06,.16),.01),11.));
    d=U(d,vec2(box(p-vec3(1.85,1.12,-1.1),vec3(.52,1.12,.05),.01),4.));d=U(d,vec2(box(p-vec3(1.85,1.45,-1.04),vec3(.36,.6,.01),.0),6.));
    d=U(d,vec2(length(p-vec3(1.45,1.,-.98))-.045,3.));
    d=U(d,vec2(box(p-vec3(-.75,1.28,-1.36),vec3(1.5,.02,.08),.0),5.));
    for(int i=0;i<8;i++){float f=float(i);d=U(d,vec2(cyl(p-vec3(-2.05+f*.37,1.48+.06*h1(f),-1.35),.17+.06*h1(f),.11,.03),h1(f+5.)>.5?3.:4.));}
    for(int i=0;i<7;i++){float f=float(i);d=U(d,vec2(cyl(p-vec3(-2.+f*.42,.62+.05*h1(f+1.),-1.32),.2,.14,.04),h1(f+8.)>.5?4.:3.));}
    vec3 q=p-vec3(0,2.62,-.55);q.yz*=rot(.5);
    d=U(d,vec2(box(q,vec3(2.75,.025,.75),.01)*.9,9.));
    float sc=.11*abs(cos(p.x*6.28318));vec3 w=p-vec3(0,2.2-sc*.5,.11);d=U(d,vec2(box(w,vec3(2.75,.06+sc*.5,.012),.0)*.6,9.));
    d=U(d,cajon(p-vec3(-1.35,0,-.25),0.));d=U(d,cajon(p-vec3(.42,0,-.05),4.));
    d=U(d,planta((p-vec3(2.75,0,-.4))/.95)*vec2(.95,1.));
  } else if(V==1){d=U(d,cajon(p/1.35,2.)*vec2(1.35,1.));}
  else if(V==2){d=U(d,tarro((p-vec3(-.42,0,0))/1.25,3.)*vec2(1.25,1.));d=U(d,tarro((p-vec3(.55,0,.35))/.95,4.)*vec2(.95,1.));d=U(d,tarro((p-vec3(.5,0,-.65))/1.5,12.)*vec2(1.5,1.));}
  else {d=U(d,bolsa(p));}
  return d;
}

// ─── estudio creativo ────────────────────────────────────────
vec2 mEst(vec3 p){
  vec2 d=vec2(C==2?p.y:smin(p.y,p.z+2.8,1.6),1.);
  if(V==0){
    for(int i=0;i<5;i++){float f=float(i);d=U(d,vec2(box(p-vec3(-1.75+f*.36,.16+f*.16,-.5),vec3(.18,.16+f*.16,.75),.005),2.));}
    vec3 q=p-vec3(.95,0.,-.55);float a=max(box(q-vec3(0,1.2,0),vec3(.95,1.2,.38),.01),-min(box(q-vec3(0,.55,0),vec3(.5,.75,2.),.0),length(q.xy-vec2(0,1.3))-.5));d=U(d,vec2(a,3.));
    d=U(d,vec2(length(p-vec3(-.28,2.02,-.5))-.4,4.));
    d=U(d,vec2(length(p-vec3(.95,.34,.1))-.34,10.));
    vec3 c=p-vec3(-1.1,0.,.75);d=U(d,vec2(max(dot(vec2(length(c.xz),c.y-1.),normalize(vec2(1.,.5))),-c.y)*.9,4.));
    vec3 t=p-vec3(2.15,.42,.55);t.xy*=rot(1.2);t.yz*=rot(.5);d=U(d,vec2(tor(t,vec2(.32,.11)),5.));
    d=U(d,vec2(cyl(p-vec3(.95,2.75,-.55),.35,.3,.01),10.));
  } else if(V==1){vec3 q=p;q.xz*=rot(.5);d=U(d,vec2(max(box(q-vec3(0,.95,0),vec3(.95,.95,.4),.01),-length(q.xy-vec2(0,.95))+.55),3.));d=U(d,vec2(length(p-vec3(0,.95,0))-.4,4.));}
  else if(V==2){for(int i=0;i<4;i++){float f=float(i);vec3 q=p-vec3(0,.24+f*.48,0);q.xz*=rot(f*.42+.3);d=U(d,vec2(box(q,vec3(.72-.1*f,.24,.72-.1*f),.01),mod(f,2.)<.5?2.:4.));}}
  else {vec3 t=p-vec3(0,.95,0);t.yz*=rot(1.25);t.xy*=rot(.4);d=U(d,vec2(tor(t,vec2(.66,.27)),3.));d=U(d,vec2(length(p-vec3(1.05,.3,.5))-.3,4.));}
  return d;
}

// ─── turnos ──────────────────────────────────────────────────
vec2 mTur(vec3 p){
  vec2 d=vec2(p.y,1.);
  if(V==0){
    // Un mes: siete columnas por cinco filas, y el día que se reserva, en alto.
    vec3 q=p;vec2 id=vec2(clamp(round(q.x/.72),-3.,3.),clamp(round(q.z/.72),-2.,2.));q.xz-=id*.72;
    float h=.09+.04*h2(id+3.);bool off=h2(id*1.7+1.)>.74;
    if(id.x==1.&&id.y==0.)h=.02;
    d=U(d,vec2(box(q-vec3(0,h,0),vec3(.31,h,.31),min(h,.08)),off?4.:2.));
    d=U(d,vec2(box(p-vec3(.72,.62,0),vec3(.31,.62,.31),.08),3.));
    d=U(d,vec2(length(p-vec3(.72,1.5,0))-.27,2.));
  } else if(V==1){
    d=U(d,vec2(cyl(p-vec3(0,.08,0),.08,1.02,.04),5.));vec3 q=p-vec3(0,.2,0);float b=max(length(q*vec3(1.,1.12,1.))-.86,-q.y);d=U(d,vec2(b*.9-.02,3.));d=U(d,vec2(cyl(p-vec3(0,1.1,0),.1,.07,.02),5.));d=U(d,vec2(ell(p-vec3(0,1.24,0),vec3(.2,.09,.2)),2.));
  } else if(V==2){
    vec3 q=p-vec3(0,1.02,0);q.xz*=rot(.35);vec3 k=q.xzy;d=U(d,vec2(cyl(k,.16,1.,.06),3.));d=U(d,vec2(cyl(k-vec3(0,.15,0),.03,.86,.01),2.));
    vec3 a=q-vec3(0,0,.2);vec3 m=a;m.xy*=rot(-.9);d=U(d,vec2(box(m-vec3(0,.3,0),vec3(.03,.32,.012),.01),5.));m=a;m.xy*=rot(.95);d=U(d,vec2(box(m-vec3(0,.2,.01),vec3(.04,.22,.012),.01),5.));
    float an=atan(q.y,q.x);float s=round(an/.5236)*.5236;vec3 t=a;t.xy*=rot(s);d=U(d,vec2(box(t-vec3(.72,0,-.01),vec3(.05,.014,.01),.0),5.));
  } else {for(int i=0;i<5;i++){float f=float(i);vec3 q=p-vec3(-.1+f*.06,.12+f*.2,-.1);q.xz*=rot(.3+f*.13);d=U(d,vec2(box(q,vec3(.92,.045,.62),.03),i==4?3.:(mod(f,2.)<.5?2.:10.)));}}
  return d;
}

vec2 map(vec3 p){
  if(E==0)return mProd(p);
  if(E==1)return mInmo(p);
  if(E==2)return mMarca(p);
  if(E==3)return mProf(p);
  if(E==4)return mCom(p);
  if(E==5)return mEst(p);
  return mTur(p);
}
bool exterior(){return E==1||(E==4&&V==0);}
bool conVentana(){return !(exterior()||E==6||C==2);}

vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec2 march(vec3 o,vec3 r,float far){float t=0.;vec2 h;for(int i=0;i<230;i++){h=map(o+r*t);if(h.x<.0006*t+.0003||t>far)break;t+=h.x*.82;}return t>far?vec2(-1.,0.):vec2(t,h.y);}
float shadow(vec3 o,vec3 l,float k){float s=1.,t=.02;for(int i=0;i<90;i++){float h=map(o+l*t).x;s=min(s,.5+.5*k*h/t);if(s<0.)break;t+=clamp(h*.7,.012,.35);if(t>16.)break;}s=max(s,0.);return s*s*(3.-2.*s);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=6;i++){float d=.07*float(i)*float(i)*.45+.01;a+=w*(d-map(p+n*d).x);w*=.62;}return sat(1.-1.15*a);}

// Cielo y sierras, para las escenas de exterior.
vec3 cielo(vec3 r){
  float y=r.y,x=atan(r.x,-r.z);
  vec3 up,lo,m0,m1,sunc;
  if(C==0){up=mix(cS,vec3(.62,.72,.78),.55);lo=vec3(.86,.9,.89);m0=vec3(.62,.71,.7);m1=cA*1.5;sunc=vec3(1.);}
  else if(C==1){up=vec3(.95,.55,.3);lo=vec3(1.,.83,.58);m0=vec3(.86,.5,.3);m1=vec3(.28,.1,.06);sunc=vec3(1.,.93,.72);}
  else if(C==2){up=cF;lo=cS;m0=mix(cF,cS,.5);m1=cH;sunc=cA;}
  else {up=vec3(.006,.011,.015);lo=vec3(.09,.085,.075);m0=vec3(.035,.042,.043);m1=vec3(.006,.009,.009);sunc=vec3(.9,.8,.6);}
  vec3 c=mix(lo,up,pow(sat(y*2.1),.65));
  float s=length(vec2((x-.2)*sqrt(max(1.-y*y,.01)),y-.3));
  if(C==2)c=mix(c,sunc,smoothstep(.105,.103,s));
  else if(C==1)c=mix(c+vec3(.35,.2,.06)*exp(-s*4.),sunc,smoothstep(.06,.056,s));
  else if(C==3){c+=vec3(.12,.1,.07)*exp(-s*5.);c=mix(c,sunc,smoothstep(.033,.030,s));c+=.5*step(.9985,h2(floor(vec2(x,y)*420.)))*smoothstep(.12,.4,y);}
  for(int i=0;i<5;i++){float f=float(i);float h=.2-.034*f+.17*(fbm(vec2(x*(1.3+f*.6)+f*9.3,f*3.7))-.5)*(1.-.08*f);
    float k=smoothstep(h+.0016,h-.0016,y);vec3 mc=mix(m0,m1,pow(f/4.,1.2)*.8);if(C!=2)mc=mix(mc,lo,.3*exp(-max(y-(h-.12),0.)*14.)*(1.-f/5.));c=mix(c,mc,k);}
  return c;
}

vec3 mat(float m,vec3 p,vec3 n){
  vec3 claro=C==3?vec3(.2,.19,.18):(C==1?vec3(.93,.86,.76):vec3(.9));
  if(C==2)claro=mix(vec3(.97),cS,.12);
  if(m<1.5){
    if(E==1){vec3 g=C==0?vec3(.46,.53,.42):C==1?vec3(.62,.42,.2):C==2?cH:vec3(.03,.036,.03);return g*(.82+.36*fbm(p.xz*2.6));}
    if(E==4&&V==0)return C==3?vec3(.045,.03,.03):mix(cS,vec3(.5),.15)*(.9+.1*step(.02,fract(p.x*.8))*step(.02,fract(p.z*.8)));
    return C==3?cS*1.4+.004:(C==0?mix(cF,cS,.55):cS);
  }
  if(m<2.5)return E==4&&V==0?(C==0?vec3(.86,.85,.81):C==1?vec3(.95,.82,.55):C==2?cF:cS*2.2):claro;
  if(m<3.5)return C==2?(E==3?vec3(.97):E==2?vec3(1.,.9,.84):E==4?vec3(1.,.82,.1):E==1?cA:cH):cA;
  if(m<4.5)return C==2?(E==0||E==6?vec3(.98):E==4?vec3(.95,.2,.08):E==5?vec3(1.,.9,.1):cH):(C==3?mix(cA,vec3(.5),.4)*.5:cH);
  if(m<5.5)return C==3?vec3(.03):(C==2?(dot(cT,vec3(.33))>.5?cH:cT):mix(cT,vec3(.05),.5));
  if(m<6.5)return vec3(1.,.8,.5);
  if(m<7.5)return C==0?vec3(.2,.42,.42):C==1?vec3(.12,.3,.3):C==2?cA:vec3(.01,.02,.022);
  if(m<8.5)return (C==3?vec3(.028,.045,.034):C==2?(E==1?vec3(.03,.05,.3):E==3?cH:vec3(.02,.2,.1)):C==1?vec3(.2,.2,.07):vec3(.12,.2,.13))*(.75+.5*n2(p.xy*14.));
  if(m<9.5)return mod(floor(p.x/.5+.5),2.)<.5?(C==2?vec3(1.,.95,.8):vec3(.93,.9,.84)*(C==3?.55:1.)):(C==2?vec3(.95,.2,.08):cA);
  if(m<10.5)return C==3?cS*3.2+.01:(C==2?mix(cS,vec3(1),.25):mix(cS,vec3(1),.12));
  if(m<11.5){vec3 w=C==3?vec3(.1,.055,.03):C==0?vec3(.55,.42,.3):vec3(.52,.28,.13);return w*(.8+.3*n2(vec2(p.x*2.,p.y*26.+p.z*22.)));}
  if(E==0)return C==2?vec3(.98,.98,.95):C==3?vec3(.05,.07,.09):mix(cA,vec3(1),.72);
  // Esmalte en dos baños, con el borde irregular.
  vec3 a=C==3?vec3(.16,.14,.13):C==2?vec3(.98):vec3(.9,.87,.82);vec3 b=C==2?cT:mix(cA,cS,.35);
  return mix(a,b,smoothstep(.0,.02,p.y-(E==2?1.55:1.)+.05*sin(atan(p.z,p.x)*3.)));
}

// La luz de los interiores entra por una ventana, con hojas delante.
float ventana(vec3 p,vec3 l){
  if(!conVentana())return 1.;
  float t=(6.-p.z)/l.z;vec2 q=(p+l*t).xy;
  vec2 c=q-vec2(l.x/l.z*6.+(E==3?.4:.1),l.y/l.z*6.+1.75);
  vec2 g=abs(mod(c+vec2(1.,1.1),vec2(1.15,1.5))-vec2(.575,.75));float w=smoothstep(.04,.14,.575-g.x)*smoothstep(.04,.14,.75-g.y);
  float lim=smoothstep(1.85,1.7,abs(c.x))*smoothstep(2.5,2.3,abs(c.y));
  float hojas=1.-.75*smoothstep(.56,.66,fbm(c*1.6+vec2(3.,1.)));
  return w*lim*(C==3?1.:hojas);
}

vec4 pinta(vec2 uv){
  vec3 ro,ta;float fl=2.4;float asp=R.x/R.y;bool pieza=V>0;
  if(E==1){ro=vec3(-1.6,1.35,11.);ta=vec3(.1,1.7,0);fl=2.25;if(asp<1.){ro=vec3(-3.2,1.3,12.);ta=vec3(.75,2.05,0);fl=2.45;} if(pieza){ro=vec3(.6,1.5,9.5);ta=vec3(0,1.45,0);fl=2.75;}}
  else if(E==0){ro=vec3(.5,2.2,9.);ta=vec3(0,1.55,0);fl=asp>1.?3.7:4.1;if(pieza){ta=vec3(.1,1.15,0);ro=vec3(.3,2.4,9.);fl=3.9;}}
  else if(E==2){ro=vec3(.3,2.3,9.);ta=vec3(.35,1.75,0);fl=asp>1.?3.5:3.7;if(pieza){ta=vec3(.12,.85,0);ro=vec3(.3,2.8,9.);fl=4.1;}}
  else if(E==3){ro=vec3(.1,1.7,9.);ta=vec3(.25,1.25,0);fl=asp>1.?4.1:3.7;if(pieza){ta=vec3(.1,.85,0);ro=vec3(.5,2.5,9.);fl=4.1;}}
  else if(E==4){ro=vec3(-1.1,1.5,10.5);ta=vec3(.12,1.62,0);fl=asp>1.?4.1:3.5;if(pieza){ta=vec3(0,.75,0);ro=vec3(.6,3.6,9.);fl=4.2;}}
  else if(E==5){ro=vec3(.6,2.6,9.5);ta=vec3(.2,1.45,0);fl=asp>1.?3.8:3.7;if(pieza){ta=vec3(.1,.95,0);ro=vec3(.6,2.8,9.);fl=3.9;}}
  else {ro=vec3(3.4,5.6,7.4);ta=vec3(.15,.35,.0);fl=asp>1.?3.6:3.3;if(pieza){ta=vec3(.05,.65,0);ro=vec3(.7,3.6,8.5);fl=3.9;}}
  // En la apaisada oscura, la escena va a la derecha y el texto a la izquierda.
  if(asp>1.2&&C==3&&E!=4&&E!=1&&E!=6){ta.x-=.95;ro.x-=.95;}
  vec3 f=normalize(ta-ro),s=normalize(cross(f,vec3(0,1,0))),u=cross(s,f);
  vec3 rd=normalize(f*fl+s*uv.x+u*uv.y);
  vec3 L,lc,amb;float k;
  if(C==0){L=normalize(vec3(-.55,.95,.75));lc=vec3(1.,.985,.96)*2.1;k=5.;amb=vec3(.62,.66,.7)*(exterior()?.78:1.12);}
  else if(C==1){L=normalize(vec3(-.85,.5,.7));lc=vec3(1.,.72,.42)*3.1;k=12.;amb=vec3(.72,.5,.42)*.62;}
  else if(C==2){L=normalize(vec3(-.7,1.,.62));lc=vec3(1.)*.72;k=80.;amb=vec3(.45);}
  else {L=normalize(vec3(-.95,.62,.12));lc=mix(vec3(1.),cA*1.6,.45)*6.2;k=14.;amb=vec3(.1,.105,.115);if(exterior())lc*=.25;}
  float far=E==1?60.:30.;
  vec2 h=march(ro,rd,far);
  if(h.x<0.)return E==1?vec4(cielo(rd),1.):vec4(cF,C==2?0.:1.);
  vec3 p=ro+rd*h.x,n=nor(p);vec3 al=mat(h.y,p,n);
  float nl=max(dot(n,L),0.);float sh=nl>0.?shadow(p+n*.004,L,k):0.;float win=ventana(p,L);
  float a=ao(p,n);float lit=nl*sh;float fill=max(dot(n,normalize(vec3(.8,.2,.6))),0.);
  if(conVentana())lit*=mix(C==3?.07:.18,1.,win);
  vec3 col=al*(amb*(.775+.225*n.y)*a+lc*lit+fill*amb*.35*a);
  vec3 hv=normalize(L-rd);bool liso=h.y>11.5||(h.y>2.5&&h.y<3.5);
  float sp=pow(max(dot(n,hv),0.),liso?90.:30.);float fr=pow(1.-max(dot(n,-rd),0.),5.);
  float gl=h.y>11.5?.55:(h.y>2.5&&h.y<4.5?.28:.05);
  if(C!=2)col+=lc*sp*gl*lit*.6+amb*fr*gl*1.4*a;else col+=sp*gl*.5*sh;
  if(h.y>5.5&&h.y<6.5){
    vec3 ec=C==2?vec3(1.,.93,.6):vec3(1.,.74,.4);
    col=ec*(C==3?1.5:C==1?1.25:C==2?1.:.62)*(.75+.3*n2(p.xy*2.3));
    if(C==0)col=mix(vec3(.55,.66,.68),col,.45);
    if(E==3)col=ec*(C==0?1.1:1.5);
  }
  if(h.y>6.5&&h.y<7.5){
    vec3 rr=reflect(rd,normalize(n+vec3(.02*sin(p.x*9.+p.z*4.),0,.02*sin(p.z*11.))));vec2 q=march(p+n*.01,rr,40.);vec3 rc=cielo(rr);
    if(q.x>0.){vec3 pp=p+rr*q.x;rc=mat(q.y,pp,nor(pp))*(amb+lc*(C==3?.1:.35));if(q.y>5.5&&q.y<6.5)rc=vec3(1.,.74,.4)*(C==3?1.5:.9);}
    col=mix(al*.5,rc,.35+.6*fr);
  }
  if(E==1){float fog=1.-exp(-max(h.x-11.,0.)*.055);col=mix(col,cielo(normalize(vec3(rd.x,.06,rd.z))),fog);}
  if(C==3&&E!=1)col*=mix(.3,1.,smoothstep(8.,2.2,length(p.xy-ta.xy)));
  // En las oscuras, el fondo cae en el color de la página y hay un resplandor detrás.
  if(C==3&&!exterior()&&h.y<1.5){col=col*.6+cF*.42+mix(cS,cA,.06)*.8*exp(-dot(uv-vec2(.1,.1),uv-vec2(.1,.1))*1.3);}
  float alpha=1.;
  if(h.y<1.5&&C==2&&!exterior()){ // atrevida: sin fondo, queda solo la sombra
    float sombra=1.-sh*step(.0001,nl);alpha=sat(sombra*.42+(1.-a)*.5)*smoothstep(13.,7.,length(p.xz));col=vec3(0.);
  }
  return vec4(col,alpha);
}
vec3 tono(vec3 c){ // curva suave; en las atrevidas los colores van planos
  if(C==2)return min(c,1.);
  vec3 x=max(c*(C==3?1.15:.82),0.);return (x*(2.2*x+.05))/(x*(2.*x+.62)+.14);
}
void main(){
  vec2 uv=(2.*(gl_FragCoord.xy+J)-R)/min(R.x,R.y);
  vec4 c=pinta(uv);O=vec4(tono(c.rgb)*c.a,c.a);
}
