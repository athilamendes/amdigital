/* Card do convite (1080x1350), usado pelo painel. Título convidativo em cima, dados reais do evento embaixo.
   CARDCONVITE({titulo,evento,quando,onde,aniv,amb},base) devolve um canvas. aniv/amb = fotos do criador; sem foto entra o Athilinha. filme = {fundo,aponta}: cenário de cena.js. */
window.CARDCONVITE=async function(d,base){
 const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=/^(data|blob):/.test(u)?u:new URL(u,base).href;}),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),FT=d.fonte||['Baloo 2','',800],W=FT[2]||800,fam=`"${FT[0]}",system-ui,sans-serif`;
 await Promise.all([W,'600'].map(p=>document.fonts.load(p+` 40px "${FT[0]}"`).catch(()=>{})));
 const cabe=(t,px,larg,peso=W)=>{do{x.font=`${peso} ${px}px ${fam}`;px-=2;}while(x.measureText(t).width>larg&&px>24);return px+2;};
 if(d.filme){const f=await CENA.foto(d.filme.fundo,d.aniv?null:d.filme.aponta);x.drawImage(f,0,0,1080,1920);const g=x.createLinearGradient(0,0,0,330);g.addColorStop(0,'rgba(28,14,34,.6)');g.addColorStop(1,'rgba(28,14,34,0)');x.fillStyle=g;x.fillRect(0,0,1080,330);}
 else{const f=await img(d.amb||'festa.jpg'),k=Math.max(1080/f.width,(d.amb?1350:1920)/f.height);const H=f.height*k,sobe=d.sem?Math.max(0,Math.min(H*.36-510,H-1350)):0; /* vídeo do dono: rosto entre o título e as placas */x.drawImage(f,(1080-f.width*k)/2,-sobe,f.width*k,H);}
 if(d.amb&&!d.filme){const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'rgba(7,42,45,.85)');g.addColorStop(1,'rgba(7,42,45,0)');x.fillStyle=g;x.fillRect(0,0,1080,520);}
 if(d.aniv){const a=await img(d.aniv),z=Math.min(680/a.height,680/a.width),w=a.width*z,h=a.height*z;x.drawImage(a,Math.min(720-w/2,1070-w),915-h,w,h);}
 else if(!d.filme&&!d.sem){const a=await img('aponta.webp'),h=1230,w=h*a.width/a.height;x.drawImage(a,320,250,w,h);}
 /* título: uma linha se couber grande, senão duas */
 x.textAlign='center';x.lineJoin='round';const T=d.titulo.trim()||'Você vem?',p=T.split(/\s+/);let L=[T];if(cabe(T,210,980)<120&&p.length>1){let m=1,melhor=1e9;for(let i=1;i<p.length;i++){const v=Math.abs(p.slice(0,i).join(' ').length-p.slice(i).join(' ').length);if(v<melhor){melhor=v;m=i;}}L=[p.slice(0,m).join(' '),p.slice(m).join(' ')];}
 const px=Math.min(...L.map(t=>cabe(t,L.length>1?140:210,980)));x.font=`${W} ${px}px ${fam}`;const y0=L.length>1?155:215;L.forEach((t,i)=>{const y=y0+i*px*.88;x.fillStyle='#0d4549';x.fillText(t,540,y+8);x.fillStyle='#fff';x.fillText(t,540,y);});
 const placa=(X,Y,w,h,cor,t,t2,g)=>{x.save();x.translate(X+w/2,Y+h/2);x.rotate(g);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=30;x.shadowOffsetY=12;x.fillStyle='#fff';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h*.18);x.fill();x.shadowColor='transparent';x.fillStyle=cor;const b=h*.05;x.beginPath();x.roundRect(-w/2+b,-h/2+b,w-2*b,h-2*b,h*.14);x.fill();x.fillStyle='#fff';x.font=`${W} ${t2}px ${fam}`;x.fillText(t,0,t2*.33);x.restore();};
 /* d.sem = quadro do vídeo do dono: as placas descem para não cobrir o rosto */
 if(d.tela){}else if(d.sem){placa(50,700,300,172,'#17a35b','SIM',116,-.1);placa(850,768,180,104,'#e8392d','NÃO',54,.1);}else{placa(50,430,330,190,'#17a35b','SIM',128,-.12);placa(120,680,180,104,'#e8392d','NÃO',54,.1);}
 /* caixa de baixo: só as linhas que existem (data e local são opcionais), sem buraco */
 const ln=[d.quando,d.onde].filter(Boolean),hb=118+ln.length*58+92,yb=1240-hb;
 x.fillStyle='rgba(255,255,255,.6)';x.font=`600 30px ${fam}`;x.fillText('@eitahlive',540,yb-22);
 x.fillStyle='#fff4dc';x.beginPath();x.roundRect(50,yb,980,hb,36);x.fill();x.save();x.clip();x.fillStyle='#ffc53d';x.fillRect(50,1148,980,92);x.restore();
 x.fillStyle='#10292b';cabe(d.evento,82,890);x.fillText(d.evento,540,yb+89);x.fillStyle='#33504f';ln.forEach((t,k)=>{cabe(t,46,890,600);x.fillText(t,540,yb+154+k*58);});x.fillStyle='#10292b';const fr=d.quando?'Clique no link e confirme presença':'Clique no link e assista';cabe(fr,54,890);x.fillText(fr,540,1211);
 x.fillStyle='#072a2d';x.fillRect(0,1264,1080,86);const l=await img('../marca/assinatura-video.svg'),h=74,w=h*l.width/l.height;x.drawImage(l,(1080-w)/2,1270,w,h);return c;};
