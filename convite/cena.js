/* Cenário do convite: o personagem (vídeo com cor à esquerda e máscara à direita) entra em cima de uma foto real,
   com a luz, a sombra na areia e o mar se mexendo. Tudo desenhado no aparelho, então o fundo pode ser trocado.
   fundo = {img, luz:[r,g,b] tinta do ambiente, borda:[r,g,b] contraluz, de:[x,y] de onde vem a luz, som: força da sombra, mar:[y0,y1] faixa de água, ar: palmeiras nas laterais, zona:[x,y,tamanho] recorte da foto, fogo:[x0,y0,x1,y1] onde as luzes tremem} */
window.CENA=(()=>{
const LW=720,LH=1280,V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',
F=`precision highp float;uniform sampler2D B,P;uniform vec2 tam,de,mar,bt;uniform vec3 qd;uniform vec3 luz,borda,zona;uniform vec4 fogo;uniform float t,som,ar,so;
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec4 pes(vec2 f){vec2 u=vec2(f.x/720.,f.y/1280.);if(u.x<.003||u.x>.997||u.y<0.||u.y>1.)return vec4(0.);float m=clamp((texture2D(P,vec2(.5+u.x*.5,u.y)).r-.04)/.9,0.,1.);return vec4(texture2D(P,vec2(u.x*.5,u.y)).rgb,m);}
float mas(vec2 f){return pes(f).a;}
void main(){vec2 px=vec2(gl_FragCoord.x,tam.y-gl_FragCoord.y),f=px/qd.z+qd.xy,z=f; /* f = posição no quadro do personagem (720x1280) */
 vec2 cam=vec2(sin(t*.37)*2.6+sin(t*.83)*1.1,sin(t*.51+1.)*2.2);f=vec2(360.,700.)+(f-vec2(360.,700.))/(1.012+.006*sin(t*.23))+cam;
 vec2 u=(px+(f-z)*qd.z)/tam,q=u;
 /* água e folhas se mexem */
 if(mar.y>mar.x){float k=smoothstep(mar.x,mar.x+.012,u.y)*(1.-smoothstep(mar.y-.03,mar.y,u.y)),pr=(u.y-mar.x)/(mar.y-mar.x);q.y+=k*(.0008+.0034*pr)*sin(t*1.5-pr*9.+u.x*7.+sin(u.x*19.+t*.6));q.x+=k*.0022*sin(t*1.1+u.y*160.);}
 if(ar>0.){float k=ar*(1.-smoothstep(.36,.46,u.y))*smoothstep(.12,.5,abs(u.x-.5));q+=k*vec2(.0032*sin(t*.95+u.y*9.)+.0012*sin(t*2.3+u.y*25.),.0016*sin(t*1.2+u.x*12.));}
 q=zona.xy+q*zona.z;vec3 c=texture2D(B,clamp((q-.5)*bt+.5,0.,1.)).rgb;
 float lu=dot(c,vec3(.3,.6,.1));vec2 fg=smoothstep(fogo.xy-.03,fogo.xy+.03,u)*(1.-smoothstep(fogo.zw-.03,fogo.zw+.03,u));c*=1.+fg.x*fg.y*smoothstep(.45,.8,lu)*(.10*sin(t*7.3)*sin(t*4.1+1.)+.05*sin(t*13.));
 if(mar.y>mar.x)c+=smoothstep(mar.x,mar.x+.01,u.y)*(1.-smoothstep(mar.y-.05,mar.y,u.y))*smoothstep(.45,.8,lu)*.10*sin(t*2.2+u.y*420.+u.x*60.);
 /* sombra: escura junto dos pés e comprida na direção contrária à luz */
 if(so>0.){float yf=1066.,d=f.y-yf,s=0.,e=0.;
  if(d>-14.){float h=max(d+14.,0.);for(int i=0;i<9;i++){float a=float(i)-4.;s+=mas(vec2(f.x+(de.x*h*.9)+a*(1.5+h*.07),yf-4.-h*3.1+a*h*.05));}s=s/9.*(1.-smoothstep(20.,230.,h))*.62;}
  for(int i=0;i<9;i++){float a=(float(i)-4.)*5.;e+=mas(vec2(f.x+a,yf-20.))+mas(vec2(f.x+a,yf-48.))*.5;}e=e/9.*exp(-pow((f.y-yf+6.)/17.,2.));
  c*=1.-som*clamp(max(s,e),0.,1.)*vec3(.92,1.,.96);}
 vec4 p=pes(f);
 if(p.a>0.){vec2 l=normalize(de+vec2(.0001));
  float r=0.;for(int i=1;i<8;i++)r+=clamp(p.a-mas(f+l*float(i)*2.6),0.,1.)*(1.2-float(i)*.1);r/=5.6;
  vec3 k=p.rgb/max(p.a,.05);float g=dot(k,vec3(.3,.59,.11));k=mix(vec3(g),k,.93);
  k*=luz*(1.+.10*smoothstep(900.,250.,f.y));k=mix(k,k*vec3(1.04,.94,.86),smoothstep(700.,1070.,f.y)*.6); /* a areia devolve luz quente */
  k+=borda*r*(.3+g*.9);k=mix(k,luz*vec3(.36,.30,.30),.055);
  p.a*=1.-smoothstep(1066.,1078.,f.y)*.55;c=mix(c,k,p.a);}
 vec2 w=u-.5;c*=1.-dot(w,w)*.28;c+=(h1(floor(f)+fract(t)*91.)-.5)*.035;gl_FragColor=vec4(c,1.);}`;
const img=u=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u;});
/* foto enviada: tira a cor média para a luz combinar com o lugar */
function luzDe(i){const c=document.createElement('canvas');c.width=c.height=12;const x=c.getContext('2d');x.drawImage(i,0,0,12,12);const d=x.getImageData(0,0,12,12).data,m=[0,0,0];let e=0,D=0;for(let k=0;k<144;k++){const l=d[k*4]+d[k*4+1]+d[k*4+2];for(let j=0;j<3;j++)m[j]+=d[k*4+j]/144;if(k%12<6)e+=l;else D+=l;}
 const M=Math.max(...m,1),b=(m[0]+m[1]+m[2])/765;return{luz:m.map(v=>(.62+.38*v/M)*Math.min(1.04,.72+b*.6)),borda:m.map(v=>.35*v/M),de:[e>D?-.5:.5,-.8],som:.5};}
function nova(cv,w,h){cv.width=w;cv.height=h;const g=cv.getContext('webgl',{preserveDrawingBuffer:true,alpha:false,antialias:false});if(!g)return null;const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw g.getShaderInfoLog(o);return o;},p=g.createProgram();
 try{g.attachShader(p,sh(g.VERTEX_SHADER,V));g.attachShader(p,sh(g.FRAGMENT_SHADER,F));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);}catch(e){console.warn(e);return null;}
 g.useProgram(p);const U=n=>g.getUniformLocation(p,n),b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 const tx=n=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array(3));};tx(0);tx(1);
 g.uniform1i(U('B'),0);g.uniform1i(U('P'),1);
 /* cx = onde o personagem fica na largura (0 a 1); vazio = quadro em pé, como no celular */
 let R=LW/LH;const tamanho=(w,h,cx)=>{cv.width=w;cv.height=h;g.viewport(0,0,w,h);R=w/h;g.uniform2f(U('tam'),w,h);if(cx===undefined)g.uniform3f(U('qd'),0,LH-h*LW/w,w/LW);else{const e=h/1180;g.uniform3f(U('qd'),360-cx*w/e,85,e);}};tamanho(w,h);
 const poe=(n,s)=>{g.activeTexture(g.TEXTURE0+n);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,s);};
 return{tamanho,fundo(i,f){poe(0,i);const o=f.luz?f:{...f,...luzDe(i)},r=(i.width/i.height)/R;g.uniform2f(U('bt'),r>1?1/r:1,r>1?1:r);g.uniform3f(U('luz'),...o.luz);g.uniform3f(U('borda'),...(o.borda||[0,0,0]));g.uniform2f(U('de'),...(o.de||[0,-1]));g.uniform1f(U('som'),o.som??.6);g.uniform2f(U('mar'),...(o.mar||[0,0]));g.uniform1f(U('ar'),o.ar||0);g.uniform4f(U('fogo'),...(o.fogo||[2,2,2,2]));g.uniform3f(U('zona'),...(o.zona||[0,0,1]));},
  quadro(s){poe(1,s);},desenha(t,sem){g.uniform1f(U('t'),t);g.uniform1f(U('so'),sem?0:1);g.drawArrays(g.TRIANGLES,0,3);}};}
return{nova,img,
 /* imagem parada (capa, card e ingresso): fundo + personagem num quadro só. h corta por cima */
 async foto(f,quadro,h=LH*1.5){const c=document.createElement('canvas'),e=nova(c,1080,h),i=await img(f.img);if(!e)return i;e.fundo(i,f);if(quadro)e.quadro(await img(quadro));e.desenha(0,!quadro);return c;}};})();
