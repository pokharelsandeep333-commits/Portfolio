// Eight things, one per project, as distance fields in roughly a unit box.
export default /* glsl */`
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cyl(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float slab(float d,float z,float h,float k){vec2 w=vec2(d,abs(z)-h)+k;return min(max(w.x,w.y),0.)+length(max(w,0.))-k;}

float server(vec3 p){
  float d=1e3;
  for(int i=0;i<3;i++){vec3 q=p-vec3(0.,float(i-1)*.56,0.);
    float b=box(q,vec3(.92,.235,.62),.05);
    b=max(b,-box(q-vec3(-.16,0.,.62),vec3(.6,.13,.045),.03));
    for(int j=0;j<4;j++) b=min(b,box(q-vec3(-.6+float(j)*.29,0.,.6),vec3(.115,.1,.03),.02));
    b=max(b,-(length(q-vec3(.62,.0,.63))-.045)); b=max(b,-(length(q-vec3(.78,.0,.63))-.045));
    d=min(d,b);}
  return min(d,box(p,vec3(.8,.75,.5),.05));
}
float shield2(vec2 p){p.x=abs(p.x);
  float d=length(p-vec2(-.62,.42))-1.52; d=smax(d,p.y-.86+.12*p.x*p.x-.1*cos(p.x*3.4),.08); d=smax(d,p.x-.84,.1);
  return d;}
float shield(vec3 p){p.y-=.06;
  float s=shield2(p.xy); p.z+=.22*p.x*p.x; float d=slab(s,p.z,.17,.07);
  d=max(d,-slab(abs(s+.17)-.03,p.z-.17,.05,.015));
  vec2 q=p.xy-vec2(0.,.02);
  float e=length(vec2(length(q)-.3,p.z-.16))-.055; e=min(e,length(p-vec3(q*0.,.1)-vec3(0.,.02,.0))-.17);
  return min(d,e);}
float clock(vec3 p){
  float d=cyl(p,.95,.2,.07); d=max(d,-cyl(p-vec3(0.,0.,.2),.8,.09,.03));
  float a=atan(p.y,p.x),n=6.2831853/12.; float k=mod(a+n*.5,n)-n*.5; vec2 q=length(p.xy)*vec2(cos(k),sin(k));
  d=min(d,box(vec3(q-vec2(.67,0.),p.z-.12),vec3(.065,.02,.03),.012));
  d=min(d,cap(p,vec3(0.,0.,.16),vec3(-.3,.27,.16),.036)); d=min(d,cap(p,vec3(0.,0.,.2),vec3(.23,.5,.2),.027));
  return min(d,cyl(p-vec3(0.,0.,.18),.075,.06,.02));}
float lens(vec3 p){
  float d=1e3;
  for(int i=0;i<3;i++){float f=float(i);vec3 q=p-vec3(-.2+f*.05,-.02,-.36+f*.16);q.xy*=rot(-.1+f*.07);
    float s=box(q,vec3(.62,.8,.04),.02);
    if(i==2) for(int j=0;j<5;j++) s=max(s,-box(q-vec3(j==4?-.16:0.,.5-float(j)*.25,.045),vec3(j==4?.28:.44,.035,.02),.01));
    d=min(d,s);}
  vec3 q=p-vec3(.26,.08,.34);
  d=min(d,length(vec2(length(q.xy)-.46,q.z))-.075);
  d=min(d,cap(q,vec3(.36,-.36,0.),vec3(.8,-.8,0.),.1));
  return d;}
float lock(vec3 p){
  float d=box(p-vec3(0.,-.3,0.),vec3(.72,.58,.28),.13);
  d=max(d,-cyl(p-vec3(0.,-.2,.3),.13,.12,.02)); d=max(d,-box(p-vec3(0.,-.42,.3),vec3(.055,.2,.12),.02));
  vec3 q=p-vec3(0.,.4,0.); q.y=max(q.y,0.)+min(0.,q.y+.3)*1.;
  return min(d,length(vec2(length(q.xy)-.45,q.z))-.12);}
float laptop(vec3 p){p.y+=.42; p.z-=.1;
  float d=box(p,vec3(1.,.055,.68),.045);
  d=max(d,-box(p-vec3(0.,.06,-.14),vec3(.84,.025,.32),.02));
  vec3 k=p-vec3(0.,.045,-.14); vec2 c=vec2(.153,.155); vec2 id=clamp(floor(k.xz/c),vec2(-5.,-2.),vec2(4.,1.)); vec2 m=k.xz-(id+.5)*c;
  d=min(d,box(vec3(m.x,k.y,m.y),vec3(.062,.018,.062),.014));
  d=max(d,-box(p-vec3(0.,.06,.43),vec3(.26,.016,.14),.01));
  vec3 q=p-vec3(0.,.04,-.68); q.yz*=rot(-.24); q.y-=.66;
  float s=box(q,vec3(1.,.66,.045),.04); s=max(s,-box(q-vec3(0.,.02,.05),vec3(.92,.57,.03),.02));
  return min(d,s);}
float graph(vec3 p){
  vec3 a=vec3(0.,.05,.1),b=vec3(-.78,.5,-.1),c=vec3(.72,.62,-.25),e=vec3(.8,-.45,.2),f=vec3(-.62,-.62,.15),g=vec3(.05,-.88,-.3);
  float d=length(p-a)-.34;
  d=min(d,length(p-b)-.21);d=min(d,length(p-c)-.25);d=min(d,length(p-e)-.2);d=min(d,length(p-f)-.26);d=min(d,length(p-g)-.15);
  float r=.04,k=.07;
  d=smin(d,cap(p,a,b,r),k);d=smin(d,cap(p,a,c,r),k);d=smin(d,cap(p,a,e,r),k);d=smin(d,cap(p,a,f,r),k);
  d=smin(d,cap(p,f,g,r),k);d=smin(d,cap(p,e,g,r),k);d=smin(d,cap(p,b,f,r),k);
  return d;}
float window(vec3 p){
  float d=box(p,vec3(1.,.74,.075),.06);
  d=max(d,-box(p-vec3(0.,-.1,.08),vec3(.92,.56,.045),.03));
  for(int i=0;i<3;i++) d=max(d,-(length(p-vec3(-.86+float(i)*.12,.6,.09))-.036));
  d=min(d,box(p-vec3(-.42,-.02,.1),vec3(.38,.36,.06),.03));
  d=min(d,box(p-vec3(.46,.24,.09),vec3(.36,.06,.05),.02)); d=min(d,box(p-vec3(.38,.06,.09),vec3(.28,.04,.04),.02)); d=min(d,box(p-vec3(.42,-.07,.09),vec3(.32,.04,.04),.02));
  d=min(d,box(p-vec3(.25,-.27,.12),vec3(.15,.075,.08),.04));
  return d;}
float thing(vec3 p,int i){
  if(i==0)return server(p); if(i==1)return shield(p); if(i==2)return clock(p); if(i==3)return lens(p);
  if(i==4)return lock(p); if(i==5)return laptop(p); if(i==6)return graph(p); return window(p);}
`
