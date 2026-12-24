/* Vídeo do próprio dono, enviado pelo painel para a conta dele no Cloudinary (plano grátis: vídeo até 100 MB).
   A chave fica só neste aparelho (localStorage) e assina o envio aqui mesmo; nunca vai para o Firebase nem para o convite.
   c.meu = {u: endereço, b: tamanho, d: duração, p: pausas [[início,fim],...], q: a foto de fundo é um quadro do vídeo} */
window.MEUVIDEO=(()=>{const ONDE='amd-cloudinary',MAX=100,/* versão leve: até 1280 no lado maior, H.264 e som AAC */TR='c_limit,h_1280,w_1280/ac_aac,br_1600k,fps_30,vc_h264/mp4',
 conta=()=>{const m=/^cloudinary:\/\/(\d+):([\w-]+)@([\w-]+)$/.exec(localStorage.getItem(ONDE)||'');return m&&{chave:m[1],segredo:m[2],nuvem:m[3]};},
 guarda=(nuvem,chave,segredo)=>{const t=`cloudinary://${chave.trim()}:${segredo.trim()}@${nuvem.trim()}`;if(!/^cloudinary:\/\/\d{6,}:[\w-]{8,}@[\w-]+$/.test(t))return false;localStorage.setItem(ONDE,t);return true;},esquece=()=>localStorage.removeItem(ONDE),
 sha1=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join(''),espera=ms=>new Promise(r=>setTimeout(r,ms)),falha=t=>Object.assign(Error(t),{aviso:t});
async function envia(arq,diz){const K=conta(),mb=arq.size/1048576;if(!K)throw falha('Falta ligar a conta do Cloudinary.');if(mb>MAX)throw falha(`Este vídeo tem ${Math.round(mb)} MB e o limite é ${MAX} MB. Corte um pedaço ou grave em 1080p, e tente de novo.`);
 const P={eager:TR,eager_async:'true',folder:'convites',timestamp:Math.floor(Date.now()/1000)},f=new FormData();f.append('file',arq);for(const k in P)f.append(k,P[k]);f.append('api_key',K.chave);f.append('signature',await sha1(Object.keys(P).sort().map(k=>k+'='+P[k]).join('&')+K.segredo));
 const r=await new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('POST',`https://api.cloudinary.com/v1_1/${K.nuvem}/video/upload`);x.upload.onprogress=e=>e.lengthComputable&&diz(`Enviando o vídeo: ${Math.floor(e.loaded/e.total*100)}%. Não feche esta tela.`);x.onerror=()=>no(falha('A internet caiu durante o envio. Tente de novo.'));
  x.onload=()=>{let j={};try{j=JSON.parse(x.responseText);}catch(e){}if(x.status===200)return ok(j);no(falha(x.status===401?'O Cloudinary não aceitou a chave. Toque em Trocar a conta e cole de novo.':'O Cloudinary recusou o vídeo'+(j.error?': '+j.error.message:'.')));};x.send(f);});
 const u=r.eager[0].secure_url;/* a versão leve fica pronta em segundos ou minutos */
 for(let n=0,t0=Date.now();Date.now()-t0<6e5;n++){diz('Vídeo enviado. Preparando a versão leve para os convidados...');const q=await fetch(u,{cache:'no-store'}).catch(()=>null);if(q&&q.ok){const b=await q.blob();if(b.size>1000)return{u,blob:b};}await espera(Math.min(15000,3000+n*1500));}
 throw falha('O vídeo foi enviado, mas a versão leve está demorando. Tente de novo daqui a pouco.');}
/* pausas: trechos de 1,8 s ou mais em que o som fica perto do silêncio do próprio vídeo */
async function pausas(blob){const A=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,48000,48000),s=await blob.arrayBuffer().then(b=>new Promise((ok,no)=>{const p=A.decodeAudioData(b,ok,no);if(p)p.catch(no);})),x=s.getChannelData(0),J=Math.round(s.sampleRate*.05),E=[];
 for(let i=0;i+J<=x.length;i+=J){let e=0;for(let k=i;k<i+J;k++)e+=x[k]*x[k];E.push(Math.sqrt(e/J));}
 const o=[...E].sort((a,b)=>a-b),em=q=>o[Math.floor(o.length*q)]||0,lim=Math.max(.003,Math.min(em(.1)*3,em(.95)*.15)),R=[];let ini=-1,alto=0;
 /* um estalo curto (até 0,15 s) não quebra a pausa */
 E.push(1,1,1,1);E.forEach((v,i)=>{if(v<lim){if(ini<0)ini=i;alto=0;}else if(ini>=0&&++alto>3){const a=ini*.05,b=(i-alto+1)*.05;if(b-a>=1.8)R.push([+a.toFixed(2),+b.toFixed(2)]);ini=-1;alto=0;}});return R;}
/* encaixa cada desafio numa pausa. Sem pausas que bastem, tudo aparece no final do vídeo, com o som desligado enquanto repete */
function cenas(fases,m){const F=fases.filter(f=>f!=='qtds'),d=m.d-.1,P=(m.p||[]).filter(p=>p[0]<d).map(p=>[p[0],Math.min(p[1],d)]).filter(p=>p[1]-p[0]>=1.2);let G=[...P].sort((a,b)=>b[1]-b[0]-a[1]+a[0]).slice(0,F.length);const falta=F.length-G.length,semFim=!P.length||P.at(-1)[1]<d-.5;
 /* quem fala até o último segundo não deixa pausa para a despedida */
 if(falta===1&&semFim){G=[...P,[Math.max(P.at(-1)[1]+.3,d-1.2),d,1]];}else if(falta)G=null;else G.sort((a,b)=>a[0]-b[0]);
 const L=[],/* tudo no final: se o dono termina calado, repete a pausa inteira */fica=semFim?Math.max(0,d-2.5):P.at(-1)[0]+.15;F.forEach((f,i)=>{const n=x=>+x.toFixed(2);if(G){const g=G[i];L.push({fase:f,fala:i?n(G[i-1][1]):0,espera:n(g[0]+(g[2]?0:.15)),fim:n(g[1]-(g[2]?0:.1)),leg:[],...(g[2]?{mudo:1}:{})});}else{const e=fica;L.push({fase:f,fala:i?n(e):0,espera:n(e+(i?.05:0)),fim:n(d),leg:[],mudo:1});}
  if(f==='itens')L.push({...L.at(-1),fase:'qtds',fala:L.at(-1).espera,espera:n(L.at(-1).espera+.1)});});return{cenas:L,pausas:P.length,precisa:F.length,final:!G};}
/* quadro do vídeo para o card, a capa e o ingresso */
async function quadro(blob){const v=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(blob);await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no;v.load();});await new Promise(ok=>{v.onseeked=ok;v.currentTime=Math.min(.5,v.duration/2);setTimeout(ok,4000);});
 const k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);const d=v.duration,w=v.videoWidth,h=v.videoHeight;URL.revokeObjectURL(v.src);for(let q=.86;q>.2;q-=.1){const u=c.toDataURL('image/jpeg',q);if(u.length<390000)return{u,d,w,h};}throw 0;}
return{conta,guarda,esquece,envia,pausas,cenas,quadro};})();
