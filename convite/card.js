/* Card do convite (1080x1350), usado pelo painel. Título convidativo em cima, dados reais do evento embaixo.
   CARDCONVITE({titulo,evento,quando,onde,aniv,amb},base) devolve um canvas. aniv/amb = fotos do criador; sem foto entra o Athilinha. filme = {fundo,aponta}: cenário de cena.js. */
window.CARDCONVITE=async function(d,base){
 const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=/^(data|blob):/.test(u)?u:new URL(u,base).href;}),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),FT=d.fonte||['Baloo 2','',800],W=FT[2]||800,fam=`"${FT[0]}",system-ui,sans-serif`;
 await Promise.all([W,'600'].map(p=>document.fonts.load(p+` 40px "${FT[0]}"`).catch(()=>{})));
 const cabe=(t,px,larg,peso=W)=>{do{x.font=`${peso} ${px}px ${fam}`;px-=2;}while(x.measureText(t).width>larg&&px>24);return px+2;};
 if(d.filme){const f=await CENA.foto(d.filme.fundo,d.aniv?null:d.filme.aponta);x.drawImage(f,0,0,1080,1920);const g=x.createLinearGradient(0,0,0,330);g.addColorStop(0,'rgba(28,14,34,.6)');g.addColorStop(1,'rgba(28,14,34,0)');x.fillStyle=g;x.fillRect(0,0,1080,330);}
 else{const f=await img(d.amb||'festa.jpg'),k=Math.max(1080/f.width,(d.amb?1350:1920)/f.height);const H=f.height*k,sobe=d.sem?Math.max(0,Math.min(H*.36-510,H-1350)):0; /* vídeo do dono: rosto entre o título e as placas */x.drawImage(f,(1080-f.width*k)/2,-sobe,f.width*k,H);}
 if(d.amb&&!d.filme&&!d.capa){const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'rgba(7,42,45,.85)');g.addColorStop(1,'rgba(7,42,45,0)');x.fillStyle=g;x.fillRect(0,0,1080,520);}
 if(d.aniv){const a=await img(d.aniv),z=Math.min(680/a.height,680/a.width),w=a.width*z,h=a.height*z;x.drawImage(a,Math.min(720-w/2,1070-w),915-h,w,h);}
 else if(!d.filme&&!d.sem){const a=await img('aponta.webp'),h=1230,w=h*a.width/a.height;x.drawImage(a,320,250,w,h);}
 /* d.capa = card igual à abertura do vídeo (o que foi editado no painel): título, frase e botão de abrir embaixo, sobre a foto */
 if(d.capa){const K=d.capa,E=2.1,fa=K.fa?`"${K.fa[0]}",${fam}`:fam,pa=K.fa?(K.fa[2]||700):W;const g=x.createLinearGradient(0,1264*.42,0,1264*.74);g.addColorStop(0,'rgba(7,42,45,0)');g.addColorStop(1,'rgba(7,42,45,.94)');x.fillStyle=g;x.fillRect(0,0,1080,1264);x.fillStyle='rgba(255,255,255,.6)';x.font=`600 30px ${fam}`;x.textAlign='center';
  await Promise.all([[pa,K.fa&&K.fa[0]],[K.bf&&K.bf[2]||800,K.bf&&K.bf[0]]].filter(q=>q[1]).map(q=>document.fonts.load(`${q[0]} 40px "${q[1]}"`).catch(()=>{})));
  const quebra=(t,f,larg)=>{x.font=f;const o=[];let l='';for(const p of String(t).split(/\s+/)){const n=l?l+' '+p:p;if(l&&x.measureText(n).width>larg){o.push(l);l=p;}else l=n;}if(l)o.push(l);return o;};
  x.textAlign='center';x.textBaseline='alphabetic';let y=1264-20*E;const gap=(K.cg==null?12:+K.cg)*E;
  if(K.cb){const n=K.n,fs=n?n.fs*E:26*E,ff=n?`"${K.bf[0]}",${fam}`:fam,pw=n?(K.bf[2]||800):800,t=n&&n.up?K.cb.toUpperCase():K.cb;x.font=`${pw} ${fs}px ${ff}`;try{x.letterSpacing=(n&&n.ls?n.ls*E:0)+'px';}catch(e){}const tw=x.measureText(t).width;
   let bw,bh;if(!n){bw=1080-40*E;bh=66*E;}else if(n.t){bw=tw;bh=fs*1.15;}else if(n.rd){bw=bh=fs*6.6;}else{bw=n.w?1080*n.w/100:Math.min(1080-40*E,tw+fs*(n.h?1:1.6));if(n.w&&n.w<100)bw=Math.min(bw,1080);bh=n.h?fs*1.1+2*fs*n.h/100:Math.max(fs*2.6,fs*1.9);}
   const bx=(1080-bw)/2,by=y-bh;if(!n){x.fillStyle='#fff';x.beginPath();x.roundRect(bx,by,bw,bh,bh/2);x.fill();x.fillStyle='#10292b';}
   else{if(!n.t){const c=parseInt(n.bg.slice(1),16),r=n.rd?bh/2:n.r*E;x.save();if(n.sh){x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=24;x.shadowOffsetY=8;}x.fillStyle=`rgba(${c>>16},${c>>8&255},${c&255},${n.op/100})`;x.beginPath();x.roundRect(bx,by,bw,bh,r);x.fill();x.restore();if(n.bw){x.strokeStyle=n.bd;x.lineWidth=n.bw*E;x.beginPath();x.roundRect(bx+n.bw*E/2,by+n.bw*E/2,bw-n.bw*E,bh-n.bw*E,Math.max(0,r-n.bw*E/2));x.stroke();}}x.fillStyle=n.tx;}
   x.textBaseline='middle';x.fillText(t,540,by+bh/2+fs*.04,n&&!n.t&&!n.rd?bw-fs*.4:1060);x.textBaseline='alphabetic';try{x.letterSpacing='0px';}catch(e){}y=by-gap;}
  if(K.cs){const f=`600 ${16*E}px ${fa}`,L=quebra(K.cs,f,1080-40*E);x.fillStyle='#fff';for(let i=L.length-1;i>=0;i--){x.fillText(L[i],540,y-6);y-=16*E*1.25;}y-=gap-16*E*.25;}
  if(K.ct){const px=39*E,f=`${pa} ${px}px ${fa}`,L=quebra(K.ct,f,1080-40*E);x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=18;for(let i=L.length-1;i>=0;i--){x.fillText(L[i],540,y-px*.12);y-=px;}x.shadowColor='transparent';}
  x.fillStyle='rgba(255,255,255,.6)';x.font=`600 30px ${fam}`;x.textAlign='center';
  x.fillStyle='#072a2d';x.fillRect(0,1264,1080,86);const l=await img('../marca/assinatura-iguais.svg'),w=900,h=w*l.height/l.width;x.drawImage(l,(1080-w)/2,1264+(86-h)/2,w,h);return c;}
 /* título: uma linha se couber grande, senão duas */
 x.textAlign='center';x.lineJoin='round';const T=d.titulo.trim()||'Você vem?',p=T.split(/\s+/);let L=[T];if(cabe(T,210,980)<120&&p.length>1){let m=1,melhor=1e9;for(let i=1;i<p.length;i++){const v=Math.abs(p.slice(0,i).join(' ').length-p.slice(i).join(' ').length);if(v<melhor){melhor=v;m=i;}}L=[p.slice(0,m).join(' '),p.slice(m).join(' ')];}
 const px=Math.min(...L.map(t=>cabe(t,L.length>1?140:210,980)));x.font=`${W} ${px}px ${fam}`;const y0=L.length>1?155:215;L.forEach((t,i)=>{const y=y0+i*px*.88;x.fillStyle='#0d4549';x.fillText(t,540,y+8);x.fillStyle='#fff';x.fillText(t,540,y);});
 const placa=(X,Y,w,h,cor,t,t2,g)=>{x.save();x.translate(X+w/2,Y+h/2);x.rotate(g);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=30;x.shadowOffsetY=12;x.fillStyle='#fff';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h*.18);x.fill();x.shadowColor='transparent';x.fillStyle=cor;const b=h*.05;x.beginPath();x.roundRect(-w/2+b,-h/2+b,w-2*b,h-2*b,h*.14);x.fill();x.fillStyle='#fff';x.font=`${W} ${t2}px ${fam}`;x.fillText(t,0,t2*.33);x.restore();};
 /* d.sem = quadro do vídeo do dono: as placas descem para não cobrir o rosto */
 /* placas SIM e NÃO tiradas de todos os cards (pedido do Áthila, 24/12) */
 /* caixa de baixo: só as linhas que existem (data e local são opcionais), sem buraco */
 const ln=[d.quando,d.onde].filter(Boolean),hb=40+84+ln.length*58+62+26,yb=1240-hb;
 x.fillStyle='rgba(255,255,255,.6)';x.font=`600 30px ${fam}`;x.fillText('@eitahlive',540,yb-22);
 x.save();x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=24;x.shadowOffsetY=8;x.fillStyle='#fff4dc';x.beginPath();x.roundRect(50,yb,980,hb,36);x.fill();x.restore();
 x.fillStyle='#10292b';cabe(d.evento,80,890);x.fillText(d.evento,540,yb+104);x.fillStyle='#33504f';ln.forEach((t,k)=>{cabe(t,46,890,600);x.fillText(t,540,yb+166+k*58);});x.fillStyle='#c2410c';const fr=(d.quando?'Clique no link e confirme presença':'Clique no link e assista')+'  ▶';cabe(fr,44,890);x.fillText(fr,540,yb+hb-34);
 x.fillStyle='#072a2d';x.fillRect(0,1264,1080,86);const l=await img('../marca/assinatura-iguais.svg'),w=900,h=w*l.height/l.width;x.drawImage(l,(1080-w)/2,1264+(86-h)/2,w,h);return c;};
