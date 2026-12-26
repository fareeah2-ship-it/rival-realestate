// Interactive villa: WebGL2, light baked into light.webp, geometry in villa-data.js. No libraries.
(()=>{const $=i=>document.getElementById(i),root=document.documentElement,cv=$('gl'),flat=()=>{root.classList.add('flat')};
if(root.classList.contains('flat')||!window.VILLA)return flat();
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return flat();
const stage=$('home'),D=window.VILLA,bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),span=(a,b,x)=>ease((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));['aP','aT','aN','aM'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
const FLOOR='-1.0';
const VS=`in vec3 aP;in vec2 aT;in vec3 aN;in uint aM;uniform mat4 M;uniform vec4 lift;uniform float mir;out vec3 w;out vec3 o;out vec2 t;out vec3 n;flat out int m;flat out int g;
void main(){o=aP/512.;g=int(aM>>5);m=int(aM&31u);w=o;w.y+=lift[g];n=aN;t=aT;vec3 q=w;if(mir<0.)q.y=2.*${FLOOR}-q.y;gl_Position=M*vec4(q,1);}`;
const FS=`in vec3 w;in vec3 o;in vec2 t;in vec3 n;flat in int m;flat in int g;uniform sampler2D LM,NZ;uniform vec3 eye;uniform vec3 col[24];uniform vec4 em[24];uniform float mir,cut,time,glass;uniform vec4 dim;out vec4 C;
float N(vec2 p){return texture(NZ,p*.0625).r;}float F(vec2 p){return N(p)*.55+N(p*2.1)*.27+N(p*4.3)*.18;}
float J(float a,float s,float k){float f=fract(a/s)*s,d=fwidth(a);return 1.-smoothstep(k,k+d*1.5,f)*(1.-smoothstep(s-d,s,f));}
vec3 env(vec3 r){float a=clamp(r.y,0.,1.);return mix(vec3(.17,.105,.07),vec3(.035,.03,.032),1.-exp(-a*4.));}
void main(){if(o.y>cut)discard;if(mir<0.&&w.y<${FLOOR})discard;vec3 b=col[m],nn=normalize(n),v=normalize(w-eye),a=abs(nn);if(mir<0.)v.y=-v.y;float f=1.;bool top=a.y>.7;vec2 s=top?o.xz:a.x>.7?o.zy:o.xy;float far=smoothstep(70.,25.,length(w-eye));
if(m==0){f=.76+.5*F(vec2(s.x*.7,s.y*4.));float r=floor(s.y/.8);f*=1.-.42*max(J(s.y,.8,.012),J(s.x+mod(r,2.)*.8,1.6,.012));}
else if(m==3){f=.68+.62*F(vec2(s.x*7.,s.y*.8));}else if(m==4){f=(.8+.25*N(vec2(floor(o.z/.22)*7.3,floor(o.x/2.2)*3.1)))*(.75+.5*F(vec2(o.x,o.z*11.)))*(1.-.4*J(o.z,.22,.008));}
else if(m==14||m==7||m==22)f=.86+.28*F(s*1.6);else if(m==9||m==15||m==10)f=.5+N(s*7.);else if(m==5){f=.8+.4*F(s*.9);f*=1.-.42*max(J(o.x,1.2,.014),J(o.z,1.2,.014));}else if(m==17||m==8)f=.75+.5*N(s*19.);
vec3 L=texture(LM,t).rgb;L=L*L*6.;vec3 c=b*f*L+em[m].rgb;vec3 r=reflect(v,nn);float cs=abs(dot(v,nn)),fr=.04+.96*pow(1.-cs,5.);
if(m==1||m==5||m==4||m==13||m==18)c+=env(r)*fr*.55;if(m==16)c=b*(env(r)*1.6+L*.9);
if(m==6){vec2 q=o.xz;float a1=N(q*1.7+time*.10)+N(q*vec2(2.6,2.1)-time*.08)-1.;vec3 k=normalize(vec3(a1*.24,1.,(N(q*2.2+time*.09)-.5)*.24));r=reflect(v,k);float h=pow(1.-abs(dot(v,k)),4.);float line=pow(1.-abs(a1),14.);c=vec3(.012,.085,.092)*(.8+L*1.6)+env(r)*(h+.05)+vec3(1.,.62,.3)*L*(.10+.5*line*.35)*smoothstep(10.5,5.8,o.z);}
float al=1.;if(glass>.5){c=env(r)*1.5*fr+vec3(.012,.011,.01);al=clamp(fr*.9+.05,0.,.75);c/=max(al,.05);}
c*=mix(.16,1.,dim[g]);if(cut<40.){float e=smoothstep(.5,0.,cut-o.y);c+=vec3(1.4,.8,.35)*e*e;}
if(mir<0.){float d=w.y-(${FLOOR});float k=exp(-d*.16)*.34;c*=k;}
c*=1.25*.62;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));C=vec4(c,al);}`;
const QV=`out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.9999,1);}`;
const BG=`in vec2 u;uniform vec2 ctr;uniform float asp;out vec4 C;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 d=(u-ctr)*vec2(asp,1.35);float r=length(d);vec3 c=mix(vec3(.335,.245,.178),vec3(.128,.103,.088),smoothstep(0.,.95,r));c=mix(c,vec3(.088,.073,.064),smoothstep(.45,1.25,r));C=vec4(c+(h(gl_FragCoord.xy)-.5)/110.,1);}`;
const BL=`in vec2 u;uniform sampler2D T;uniform vec2 d;uniform float thr;out vec4 C;void main(){vec3 s=vec3(0);float z=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=max(texture(T,u+d*float(i)).rgb-thr,0.)*k;z+=k;}C=vec4(s/z,1);}`;
const FN=`in vec2 u;uniform sampler2D T,B;uniform float go;out vec4 C;void main(){vec3 c=texture(T,u).rgb+texture(B,u).rgb*vec3(1.2,.86,.55)*1.1;C=vec4(c*go,1);}`;
const LV=`in vec3 aP;in float aN;uniform mat4 M;uniform vec4 lift;out float y;void main(){vec3 p=aP/512.;y=p.y;p.y+=lift[int(aN+.5)];gl_Position=M*vec4(p,1);}`,LF=`in float y;uniform float a,cut;out vec4 C;void main(){if(y>cut)discard;C=vec4(.85,.70,.50,a);}`;
let P;try{P={v:prog(VS,FS),b:prog(QV,BG),l:prog(QV,BL),f:prog(QV,FN),n:prog(LV,LF)}}catch(e){console.error(e);return flat()}
const mk=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
const va=gl.createVertexArray();gl.bindVertexArray(va);mk(gl.ARRAY_BUFFER,bin(D.mesh));for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);
gl.vertexAttribPointer(0,3,gl.SHORT,false,16,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,16,8);gl.vertexAttribPointer(2,3,gl.BYTE,true,16,12);gl.vertexAttribIPointer(3,1,gl.UNSIGNED_BYTE,16,15);
const nq=(D.opaque+D.glass)/4,ix=new Uint16Array(nq*6);for(let i=0;i<nq;i++)ix.set([0,1,2,0,2,3].map(k=>k+i*4),i*6);mk(gl.ELEMENT_ARRAY_BUFFER,ix);
const vl=gl.createVertexArray();gl.bindVertexArray(vl);mk(gl.ARRAY_BUFFER,bin(D.plan));gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(0,3,gl.SHORT,false,8,0);gl.vertexAttribPointer(2,1,gl.SHORT,false,8,6);gl.bindVertexArray(null);
const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
// tileable value noise
const nz=tex(gl.LINEAR_MIPMAP_LINEAR),nd=new Uint8Array(256*256),g0=new Float32Array(256);let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<256;i++)g0[i]=rnd();
for(let y=0;y<256;y++)for(let x=0;x<256;x++){const X=x/16,Y=y/16,i=X|0,j=Y|0,u=ease(X-i),v=ease(Y-j),q=(a,b)=>g0[(a&15)+(b&15)*16];nd[y*256+x]=255*mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)}
gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,nd);gl.generateMipmap(gl.TEXTURE_2D);
const lm=tex(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const col=new Float32Array(72),em=new Float32Array(96);[[.62,.54,.44],[.06,.052,.046],[1,1,1],[.36,.22,.13],[.42,.29,.19],[.40,.36,.31],[0,0,0],[.70,.65,.58],[.46,.35,.25],[.10,.155,.055],[.22,.155,.1],[0,0,0],[0,0,0],[.03,.03,.03],[.66,.60,.52],[.10,.145,.05],[.8,.58,.32],[.42,.34,.27],[.05,.044,.04],[0,0,0],[.5,.36,.22],[0,0,0],[.16,.14,.125]].forEach((c,i)=>col.set(c,i*3));
[[11,5.5,3.3,1.5],[12,3.2,2.15,1.2],[19,3.2,2,1],[21,1.6,1,.55]].forEach(e=>em.set(e.slice(1),e[0]*4));
let W,H,fb,rb,db,sc,st,b1,b2,q=Math.min(devicePixelRatio||1,innerWidth<800?1.6:1.75),MS=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
const target=(w,h)=>{const t=tex(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
const size=()=>{const r=cv.getBoundingClientRect(),w=Math.max(2,Math.round(r.width*q)),h=Math.max(2,Math.round(r.height*q));if(w==W&&h==H)return;W=cv.width=w;H=cv.height=h;[sc,b1,b2].forEach(o=>{if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}});if(fb){gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb);gl.deleteRenderbuffer(db)}
 sc=target(W,H);b1=target(W>>2,H>>2);b2=target(W>>2,H>>2);fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db)};
const T15=Math.tan(15*Math.PI/180);
const camera=(az,el,d,ty,sx,sy)=>{const a=W/H,e=[d*Math.sin(az)*Math.cos(el),ty+d*Math.sin(el),d*Math.cos(az)*Math.cos(el)],f=[-e[0]/d,(ty-e[1])/d,-e[2]/d],l=Math.hypot(f[0],f[2]),s=[-f[2]/l,0,f[0]/l],u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]],n=2,F=260,k=1/T15,A=(F+n)/(n-F),B=2*F*n/(n-F),dt=v=>-(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]),r=[[...s,dt(s)],[...u,dt(u)],[...f,dt(f)]],M=new Float32Array(16);
 for(let i=0;i<4;i++){M[i*4]=k/a*r[0][i]+sx*r[2][i];M[i*4+1]=k*r[1][i]+sy*r[2][i];M[i*4+2]=-A*r[2][i]+(i==3?B:0);M[i*4+3]=r[2][i]}return{M,e}};
const quad=()=>gl.drawArrays(gl.TRIANGLES,0,3),em0=gl.createVertexArray();
let p=0,mx=0,my=0,tx=0,ty=0,spin=0,vs=0,drag=null,t0=0,ready=false,slow=0,frames=0,lastT=0,cutT=1;
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(drag!==null){vs=(e.clientX-drag)*-.006;spin+=vs;drag=e.clientX}});['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>drag=null));
const s1=$('s1'),s2=$('s2'),s3=$('s3'),real=$('real'),rows=[...$('lv').children],lead=$('lead'),hint=$('hint'),vis=(e,o)=>{e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible'};
const anchors=[[4.6,9.6,.4,3],[8.9,5.4,5.6,2],[4,2.4,4.2,1],[6,0,7,0]];
const frame=now=>{requestAnimationFrame(frame);const r=stage.getBoundingClientRect();if(r.bottom<0||document.hidden||!ready){lastT=0;return}
 const dt=lastT?Math.min(80,now-lastT):16;if(lastT){frames++;if(now-t0>5200){slow=slow*.94+(now-lastT)*.06;if(slow>38&&frames>90){frames=0;slow=16;if(q>.8){q=Math.max(.75,q*.72)}}}}lastT=now;size();
 const goal=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));p+=(goal-p)*(1-Math.exp(-dt/130));mx+=(tx-mx)*.05;my+=(ty-my)*.05;if(drag===null){spin+=vs;vs*=.94;if(p>.12)spin*=.96}
 const t=(now-t0)/1000,small=innerWidth<=800,a=W/H,ex=span(.17,.34,p)*(1-span(.62,.76,p)),en=span(.72,.88,p),intro=ease(t/4.2);
 const need=(small?10.5:15)/(T15*a),d0=Math.max(small?40:43,need),d=mix(mix(d0,Math.max(small?74:80,need*1.15),ex),d0*.56,en)*mix(1.25,1,intro);
 const az=mix(mix(.62+Math.sin(t*.16)*.16,.80-p*.5,ex),.30,en)+spin+mx*.22+(1-intro)*-.9,el=mix(mix(.20,.40,ex),.09,en)+my*.09+(1-intro)*.12;
 const L=[0,ex*3.4,ex*9.2,ex*15.4],cam=camera(az,el,d,mix(mix(3.4,small?10.5:11.6,ex),3.6,en),small?0:-mix(.45,.38,ex)*(1-en*.2),small?mix(-.36,-.02,ex):mix(-.03,0,ex));
 const line=span(.0,1.7,t)*12-1.2,cut=t<4.3?span(.9,4.0,t)*12.4-1.1:99,la=(1-span(3.1,4.6,t))*.75+ex*.10;
 const act=ex>.6?Math.min(3,Math.max(0,Math.floor((p-.33)/.075))):-1;const dm=[0,1,2,3].map(g=>act<0?1:anchors[act][3]==g?1:.36);cam.dm=cam.dm||0;D.d=(D.d||[1,1,1,1]).map((v,i)=>v+(dm[i]-v)*.08);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthMask(false);
 gl.useProgram(P.b.p);gl.bindVertexArray(em0);gl.uniform2f(P.b.u.ctr,small?.5:.34,small?.36:.42);gl.uniform1f(P.b.u.asp,a);quad();gl.depthMask(true);
 const u=P.v.u;gl.useProgram(P.v.p);gl.bindVertexArray(va);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lm);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,nz);gl.uniform1i(u.LM,0);gl.uniform1i(u.NZ,1);
 gl.uniformMatrix4fv(u.M,false,cam.M);gl.uniform4fv(u.lift,L);gl.uniform3fv(u.eye,cam.e);gl.uniform3fv(u.col,col);gl.uniform4fv(u.em,em);gl.uniform1f(u.cut,cut);gl.uniform1f(u.time,t);gl.uniform4fv(u.dim,D.d);
 const no=D.opaque/4*6,ng=D.glass/4*6;if(!small||q>1){gl.uniform1f(u.glass,0);gl.uniform1f(u.mir,-1);gl.drawElements(gl.TRIANGLES,no,gl.UNSIGNED_SHORT,0);gl.clear(gl.DEPTH_BUFFER_BIT)}
 gl.uniform1f(u.glass,0);gl.uniform1f(u.mir,1);gl.drawElements(gl.TRIANGLES,no,gl.UNSIGNED_SHORT,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(u.glass,1);gl.drawElements(gl.TRIANGLES,ng,gl.UNSIGNED_SHORT,no*2);
 if(la>.02){gl.useProgram(P.n.p);gl.bindVertexArray(vl);gl.uniformMatrix4fv(P.n.u.M,false,cam.M);gl.uniform4fv(P.n.u.lift,L);gl.uniform1f(P.n.u.a,la);gl.uniform1f(P.n.u.cut,line);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.LINES,0,D.lines)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,sc.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindVertexArray(em0);gl.useProgram(P.l.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(P.l.u.T,0);const bl=(s,o,x,y,th)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(P.l.u.d,x/o.w,y/o.h);gl.uniform1f(P.l.u.thr,th);quad()};bl(sc,b1,1,0,.74);bl(b1,b2,0,1,0);bl(b2,b1,2.4,0,0);bl(b1,b2,0,2.4,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(P.f.p);gl.bindTexture(gl.TEXTURE_2D,sc.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b2.t);gl.uniform1i(P.f.u.T,0);gl.uniform1i(P.f.u.B,1);gl.uniform1f(P.f.u.go,1);quad();
 vis(s1,1-span(.07,.16,p));s1.style.transform=`translateY(${-p*260}px)`;vis(s2,span(.26,.33,p)*(1-span(.62,.68,p)));vis(s3,span(.86,.94,p));vis(hint,1-span(.01,.05,p));
 const ph=span(.78,.90,p);real.style.opacity=ph;real.style.transform=`scale(${1.16-.16*ph})`;rows.forEach((e,i)=>{e.classList.toggle('on',i==act);if(small)e.style.opacity=i==act?1:0});
 if(!small&&act>=0&&s2.style.visibility!='hidden'){const q=anchors[act],w=[q[0],q[1]+L[q[3]],q[2],1],m=cam.M,c=[0,1,3].map(i=>m[i]*w[0]+m[i+4]*w[1]+m[i+8]*w[2]+m[i+12]*w[3]),X=(c[0]/c[2]*.5+.5)*innerWidth,Y=(.5-c[1]/c[2]*.5)*r.width*(H/W),b=rows[act].getBoundingClientRect(),y=b.top+28-(r.top>0?r.top:0),x=b.left-14;lead.firstChild.setAttribute('d',`M${x} ${y}H${Math.max(X+20,x-70)}L${X} ${Y}`);lead.lastChild.setAttribute('cx',X);lead.lastChild.setAttribute('cy',Y);lead.style.opacity=s2.style.opacity}else lead.style.opacity=0};
const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,lm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);ready=true;t0=performance.now();cv.classList.add('ok')};im.onerror=flat;im.src='light.webp';
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;flat()});
if(location.search=='?t')window.__v={set:(P2,T)=>{p=P2;t0=performance.now()-T*1000}};
requestAnimationFrame(frame)})();
