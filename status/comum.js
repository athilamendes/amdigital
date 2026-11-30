/* Status do WhatsApp Premiado: base comum (dados, datas, pontos, imagens).
   Modelo multi-cliente: cada cliente tem sua campanha em campanhas/clientes/<id>.
   Modo demonstração (?c=demo ou ?demo=1): tudo fica só no aparelho, para testar. */
(function(){
'use strict';
const FB_CFG={apiKey:"AIzaSyD49KlB2KADnbM-1ZGErwHPo90vhnMT6fc",authDomain:"amdigital-ranking.firebaseapp.com",databaseURL:"https://amdigital-ranking-default-rtdb.firebaseio.com",
  projectId:"amdigital-ranking",storageBucket:"amdigital-ranking.firebasestorage.app",messagingSenderId:"310400905922",appId:"1:310400905922:web:481adc832514ce78c8815b"};
const FB_VER='10.12.2';
const R='campanhas';
const ST={R, demo:false};

/* ---------- utilidades ---------- */
ST.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
ST.num=n=>Number(n||0).toLocaleString('pt-BR');
ST.ek=email=>String(email||'').trim().toLowerCase().replace(/\./g,',');
ST.slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'cliente';
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dparse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12);};
ST.addDias=(s,n)=>{const d=dparse(s);d.setDate(d.getDate()+n);return dstr(d);};
ST.difDias=(a,b)=>Math.round((dparse(a)-dparse(b))/864e5); // a-b
ST.fmt=s=>{if(!s)return '';const [y,m,d]=s.split('-');return d+'/'+m;};
const SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
ST.fmtLongo=s=>SEM[dparse(s).getDay()]+', '+ST.fmt(s);
ST.hora=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes());};
/* "agora" (no demo dá para avançar dias) */
ST.offset=0;
ST.agora=()=>Date.now()+ST.offset*864e5;
ST.hoje=()=>dstr(new Date(ST.agora()));
ST.dias=(a,b)=>{const out=[];for(let d=a;d<=b;d=ST.addDias(d,1))out.push(d);return out;};

/* fase da campanha: antes, ativa (postar), fechamento (dia seguinte ao fim: só informar visualizações), encerrada */
ST.fase=(c,T)=>{T=T||ST.hoje();if(!c)return 'nada';if(c.enc)return 'encerrada';if(T<c.ini)return 'antes';if(T<=c.fim)return 'ativa';if(T===ST.addDias(c.fim,1))return 'fechamento';return 'encerrada';};

/* ---------- pontos ---------- */
ST.vis=d=>d?(typeof d.va==='number'?d.va:d.v):undefined;
ST.pontosDia=(d,bonus)=>{if(!d||!d.p||d.st==='nao')return 0;const v=ST.vis(d);return typeof v==='number'?v+(Number(bonus)||0):0;};
/* situação de um dia para a pessoa */
ST.situacao=(d,dia,T)=>{T=T||ST.hoje();
  if(!d||!d.p)return dia<T?'faltou':'nao';
  if(d.st==='nao')return 'recusado';
  if(typeof d.v==='number')return d.st==='ok'?'aprovado':'conferir';
  if(dia>=ST.addDias(T,-1))return 'aguardando';
  return 'perdido';};
ST.SIT={nao:['Ainda não postou','#b5a69d'],faltou:['Não postou','#ff9a9d'],recusado:['Recusado','#ff6b70'],aprovado:['Aprovado ✔','#3ddc84'],conferir:['Fechado (a conferir)','#fb6a03'],aguardando:['Postou: falta informar visualizações','#7fd3ff'],perdido:['Visualizações não informadas','#ff9a9d']};
/* placar: lista ordenada [{uid,n,l,pts,fechados,pend,ultimo}] */
ST.placar=(c,time,posts)=>{time=time||{};posts=posts||{};const bonus=c&&c.bonus;
  const L=Object.keys(time).map(uid=>{const p=posts[uid]||{};let pts=0,fech=0,pend=0,ult=0;
    for(const dia in p){const d=p[dia];pts+=ST.pontosDia(d,bonus);if(typeof d.v==='number'&&d.st!=='nao'){fech++;if(d.st!=='ok')pend++;ult=Math.max(ult,d.vt||0);}}
    return {uid,n:time[uid].n,l:time[uid].l||'',pts,fechados:fech,pend,ultimo:ult||9e15};});
  L.sort((a,b)=>b.pts-a.pts||a.ultimo-b.ultimo||String(a.n).localeCompare(b.n));
  let pos=0,prev=null;L.forEach((x,i)=>{if(x.pts!==prev){pos=i+1;prev=x.pts;}x.pos=pos;});
  return L;};
ST.faixas=c=>((c&&c.faixas)||[]).filter(f=>f&&f.p>0).slice().sort((a,b)=>a.p-b.p);
ST.faixaDe=(c,pts)=>{const F=ST.faixas(c);let atual=null,prox=null;for(const f of F){if(pts>=f.p)atual=f;else{prox=f;break;}}return {atual,prox};};
ST.NOMES_FAIXA=['Bronze','Prata','Ouro','Diamante','Platina'];

/* ---------- imagens (prints) ---------- */
ST.comprimir=(file,maxW=720,maxH=1500)=>new Promise((ok,no)=>{
  const url=URL.createObjectURL(file);const im=new Image();
  im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,maxW/w,maxH/h);w=Math.round(w*k);h=Math.round(h*k);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
    URL.revokeObjectURL(url);let q=.62,out=cv.toDataURL('image/jpeg',q);while(out.length>240000&&q>.25){q-=.08;out=cv.toDataURL('image/jpeg',q);}
    ok(out);};
  im.onerror=()=>{URL.revokeObjectURL(url);no(new Error('Não consegui abrir essa imagem. Tente outra foto ou print.'));};
  im.src=url;});

/* logo do cliente: mantém transparência (PNG) quando dá; máx. 480x240 */
ST.comprimirLogo=file=>new Promise((ok,no)=>{const url=URL.createObjectURL(file);const im=new Image();
  im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,480/w,240/h);w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);
    let out=cv.toDataURL('image/png');
    if(out.length>200000){const w2=cv.toDataURL('image/webp',.85);if(w2.startsWith('data:image/webp')&&w2.length<out.length)out=w2;}
    if(out.length>200000){const c2=document.createElement('canvas');c2.width=w;c2.height=h;const y=c2.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,w,h);y.drawImage(cv,0,0);out=c2.toDataURL('image/jpeg',.82);}
    if(out.length>230000){no(new Error('A logo ficou pesada demais. Tente uma imagem menor.'));return;}ok(out);};
  im.onerror=()=>{URL.revokeObjectURL(url);no(new Error('Não consegui abrir essa imagem. Use PNG ou JPG.'));};im.src=url;});

/* logo clara (ex.: branca com fundo transparente) precisa de caixa escura */
ST.logoClara=im=>{try{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(im,0,0,48,48);
  const d=x.getImageData(0,0,48,48).data;let n=0,l=0,tr=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<40){tr++;continue;}n++;l+=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;}
  return tr>100&&n>0&&l/n>.78;}catch(e){return false;}};
ST.caixaLogo=(im,box)=>{const f=()=>{const cl=ST.logoClara(im);box.style.background=cl?'#2a211e':'#fff';box.style.border=cl?'1px solid rgba(255,255,255,.18)':'0';};if(im.complete&&im.naturalWidth)f();else im.addEventListener('load',f,{once:true});};

/* ---------- lembrete na agenda (.ics), funciona em qualquer celular ---------- */
ST.lembrete=(c,link)=>{const T=ST.hoje();let a=c.ini>T?c.ini:T;const b=ST.addDias(c.fim,1);if(a>b)a=b;
  const ics=s=>s.replace(/[,;\\]/g,m=>'\\'+m);const d0=a.replace(/-/g,'');const until=b.replace(/-/g,'')+'T235900';
  const txt='Informe as visualizações do status de ontem (com o print) e poste o status de hoje. '+link;
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EITAH Live Games//Status Premiado//PT','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:status-'+c.id+'-'+Date.now()+'@amdigital','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',
    'DTSTART:'+d0+'T090000','DTEND:'+d0+'T091500','RRULE:FREQ=DAILY;UNTIL='+until,
    'SUMMARY:'+ics('📲 Status do WhatsApp Premiado: missão do dia'),'DESCRIPTION:'+ics(txt),'URL:'+link,
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ics('Missão do dia: visualizações + novo status'),'TRIGGER:PT0M','END:VALARM',
    'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const blob=new Blob([body],{type:'text/calendar'});const u=URL.createObjectURL(blob);const el=document.createElement('a');
  el.href=u;el.download='lembrete-status-premiado.ics';document.body.appendChild(el);el.click();setTimeout(()=>{URL.revokeObjectURL(u);el.remove();},4000);};

/* ---------- carregar scripts do Firebase ---------- */
function js(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Sem internet ou bloqueado: '+src));document.head.appendChild(s);});}
async function carregaFirebase(){if(window.firebase&&firebase.database)return;
  const b='https://www.gstatic.com/firebasejs/'+FB_VER+'/';await js(b+'firebase-app-compat.js');await Promise.all([js(b+'firebase-auth-compat.js'),js(b+'firebase-database-compat.js')]);}

/* ---------- armazenamento: Firebase ou demonstração ---------- */
function fbStore(){const db=firebase.database();return {
  get:p=>db.ref(p).once('value').then(s=>s.val()),
  update:(p,o)=>db.ref(p).update(o),
  set:(p,v)=>db.ref(p).set(v),
  remove:p=>db.ref(p).remove()};}

const DKEY='amd-status-demo';
function demoStore(){let tree;try{tree=JSON.parse(localStorage.getItem(DKEY)||'null');}catch(e){}
  if(!tree)tree={};
  const save=()=>{try{localStorage.setItem(DKEY,JSON.stringify(tree));}catch(e){console.warn('demo: sem espaço',e);}};
  const parts=p=>String(p).split('/').filter(Boolean);
  const get=p=>{let o=tree;for(const k of parts(p)){if(o==null||typeof o!=='object')return null;o=o[k];}return o===undefined?null:JSON.parse(JSON.stringify(o));};
  const set=(p,v)=>{const ks=parts(p);let o=tree;for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null||typeof o[ks[i]]!=='object')o[ks[i]]={};o=o[ks[i]];}
    if(v===null||v===undefined)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=JSON.parse(JSON.stringify(v));};
  return {tree:()=>tree,
    get:async p=>get(p),
    update:async(p,o)=>{for(const k in o)set(p+'/'+k,o[k]);save();},
    set:async(p,v)=>{set(p,v);save();},
    remove:async p=>{set(p,null);save();},
    reset:()=>{tree={};save();}};}

/* demonstração: um cliente de exemplo com equipe e dias já jogados */
function printFalso(txt,cor,views){const cv=document.createElement('canvas');cv.width=360;cv.height=640;const x=cv.getContext('2d');
  x.fillStyle=cor;x.fillRect(0,0,360,640);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,360,56);
  x.fillStyle='#fff';x.font='bold 20px sans-serif';x.textAlign='center';x.fillText('PRINT DE EXEMPLO',180,36);
  x.font='bold 30px sans-serif';const ln=txt.split('\n');ln.forEach((l,i)=>x.fillText(l,180,280+i*40));
  if(views!=null){x.fillStyle='#fff';x.fillRect(0,520,360,120);x.fillStyle='#222';x.font='bold 26px sans-serif';x.fillText('👁 Visto por '+views,180,590);}
  return cv.toDataURL('image/jpeg',.5);}
async function semeiaDemo(S){if(await S.get(R+'/clientes/demo'))return;
  const T=ST.hoje();const ini=ST.addDias(T,-3),fim=ST.addDias(T,3);
  await S.set(R+'/clientes/demo',{nome:'Loja Exemplo',camp:'Status do WhatsApp Premiado',slogan:'Sua audiência vale pontos',ini,fim,bonus:50,ativo:true,t:Date.now(),
    ori:'Poste a oferta do dia da Loja Exemplo (foto do produto + preço) no seu status.',
    faixas:[{p:400,pr:'Vale-compras de R$ 50'},{p:800,pr:'Vale-compras de R$ 100'},{p:1200,pr:'Vale-compras de R$ 200'}],
    top:['Fone Bluetooth','Caixa de som','Kit churrasco']});
  await S.set(R+'/acesso/demo',{[ST.ek('gerente@lojaexemplo.com.br')]:true});
  const gente=[['Ana Paula','Caixa',[180,210,240]],['Bruno','Vendas',[320,290,350]],['Carla','Vendas',[95,120,140]],['Diego','Estoque',[60,null,80]],['Elaine','Gerência',[150,170,190]]];
  const cores=['#2e7d32','#1565c0','#6a1b9a','#c62828','#ef6c00'];
  for(let i=0;i<gente.length;i++){const [n,l,vs]=gente[i];const uid='ex'+(i+1);
    await S.set(R+'/time/demo/'+uid,{n:n+' (exemplo)',l,t:Date.now()});
    for(let k=0;k<3;k++){const dia=ST.addDias(ini,k);const v=vs[k];if(v===null)continue;
      const d={p:dparse(dia).getTime()+3600e3*(-2+i)};
      const last=k===2;// ontem: postou, ainda falta informar (para alguns)
      if(!(last&&i%2===1)){d.v=v;d.vt=d.p+20*3600e3;if(k<1)d.st='ok';}
      await S.set(R+'/posts/demo/'+uid+'/'+dia,d);
      await S.set(R+'/prints/demo/'+uid+'/'+dia,Object.assign({a:printFalso('Status postado\n'+n,cores[i])},d.v!=null?{b:printFalso('Visualizações\n'+n,cores[i],v)}:{}));}
    // hoje alguns já postaram
    if(i<2){await S.set(R+'/posts/demo/'+uid+'/'+T,{p:ST.agora()-3600e3});await S.set(R+'/prints/demo/'+uid+'/'+T,{a:printFalso('Status postado\n'+n,cores[i])});}}
}

/* inicia: {demo:true|false, modo:'time'|'painel'} → ST.S (armazenamento) */
ST.inicia=async(opt)=>{ST.demo=!!opt.demo;
  if(ST.demo){ST.S=demoStore();try{ST.offset=Number(localStorage.getItem(DKEY+'-dias')||0);}catch(e){}await semeiaDemo(ST.S);return ST.S;}
  await carregaFirebase();if(!firebase.apps.length)firebase.initializeApp(FB_CFG);ST.auth=firebase.auth();ST.S=fbStore();return ST.S;};
ST.avancaDia=n=>{ST.offset+=n;try{localStorage.setItem(DKEY+'-dias',String(ST.offset));}catch(e){}};
ST.zeraDemo=()=>{try{localStorage.removeItem(DKEY);localStorage.removeItem(DKEY+'-dias');localStorage.removeItem('amd-status-eu-demo');}catch(e){}};

/* participante anônimo (sem login para a equipe) */
ST.entrarAnonimo=()=>{if(ST.demo)return Promise.resolve('voce');
  return new Promise((ok,no)=>{const off=ST.auth.onAuthStateChanged(u=>{off();if(u)ok(u.uid);else ST.auth.signInAnonymously().then(r=>ok(r.user.uid)).catch(no);});});};

window.ST=ST;
})();
