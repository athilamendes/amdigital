/* Selfie Premiada (EITAH Live Games): base comum do jogo do time e do painel.
   Selfie na frente da empresa do cliente = 5 pontos. Selfie no cliente (ou o time do cliente) = 10 pontos.
   Semana de segunda 00h a domingo 23h59 (horário de São Paulo). Campeão sai sozinho na segunda às 8h.
   Modo demonstração (?demo=1): tudo fica só no aparelho. */
(function(){
'use strict';
const FB_CFG={apiKey:"AIzaSyD49KlB2KADnbM-1ZGErwHPo90vhnMT6fc",authDomain:"amdigital-ranking.firebaseapp.com",databaseURL:"https://amdigital-ranking-default-rtdb.firebaseio.com",
  projectId:"amdigital-ranking",storageBucket:"amdigital-ranking.firebasestorage.app",messagingSenderId:"310400905922",appId:"1:310400905922:web:481adc832514ce78c8815b"};
const FB_VER='10.12.2';
const R='selfie';
const SF={R,demo:false,BASE:(function(){try{return document.currentScript.src.replace(/comum\.js.*$/,'');}catch(e){return '';}})(),PTS:{e:5,c:10,r:5,n:50,x:50},HORA_APURA:8,PREMIO:'100 MENDESCOIN'};
SF.TIPO={e:'Selfie na frente da empresa',c:'Selfie no cliente',n:'Cliente novo',x:'Ponto extra',r:'Check-in da reunião',f:'Faltou o check-in',a:'Cliente novo (assistente)',h:'Home office',o:'Escritório',v:'Sem visita, home office ou escritório'};
SF.NOME='Champions Mendes';
SF.APROVA={n:1,x:1}; // só contam depois que o gestor confere
SF.CATS=['Home Center','Tinteiro','MRO','Atacado','Varejo','Outro'];

SF.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
SF.num=n=>Number(n||0).toLocaleString('pt-BR');
SF.slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'time';
SF.norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const pad=n=>String(n).padStart(2,'0');

/* ---------- horário de São Paulo (UTC-3, sem horário de verão) ---------- */
const SPO=3*3600e3;
SF.offset=0; // demonstração: avança dias
SF.agora=()=>Date.now()+SF.offset*864e5;
const iso=d=>d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
SF.dia=t=>iso(new Date(t-SPO));
SF.semana=t=>{const d=new Date(t-SPO);const back=(d.getUTCDay()+6)%7;return iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-back)));};
SF.ini=w=>Date.parse(w+'T00:00:00-03:00');
SF.fimSem=w=>SF.ini(w)+7*864e5;               // segunda seguinte, 00h
SF.APU=480; // minutos depois do fim da semana (segunda 00h): 480 = segunda às 8h. Configurável em camp.apu
SF.usaCamp=camp=>{const v=camp&&Number(camp.apu);SF.APU=Number.isFinite(v)&&v>=0&&v<7*1440?v:480;Object.assign(SF.PTS,SF.ptsEm(camp,SF.agora()));SF.usaRegras(camp);};
/* ➕ regras próprias (17/12, pedido do Áthila): camp.rg/<k> = {n,ic,d,p,ap,t}, k = 'k1', 'k2'... (x:true = apagada). Funcionam como foto no cliente:
   nome do cliente + GPS, 1 por pessoa por cliente por dia. ap = só vale depois do Ok do gestor. Desligar = colocar k em camp.off. */
SF.ICO={e:'🏪',c:'🤝',n:'🆕',x:'📍',r:'⏰'};
SF.ehRg=tp=>/^k[0-9]{1,3}$/.test(String(tp||''));
SF.regras=camp=>Object.keys((camp&&camp.rg)||{}).filter(SF.ehRg).map(k=>Object.assign({k},camp.rg[k])).filter(r=>r&&r.n).sort((a,b)=>(a.t||0)-(b.t||0));
SF.regrasVivas=camp=>SF.regras(camp).filter(r=>!r.x); /* x = apagada: some do painel e do jogo, mas as fotos antigas guardam o nome e os pontos */
/* ⏰ horário limite da regra própria (19/12, pedido do Áthila): r.h = "HH:MM-HH:MM" (um dos lados pode ficar vazio). Sem a regra h colada no Firebase, o painel grava no fim da explicação: "⏰ 07:00-08:30".
   Vale pela hora do ENVIO (hora do servidor, SP); o fim vale o minuto inteiro (até 08:30:59). Fora do horário: jogo não deixa enviar e a foto dá 0. */
SF.RG_HM=/⏰\s*(\d\d:\d\d)?\s*-\s*(\d\d:\d\d)?\s*$/;
SF.rgHora=r=>{if(!r)return null;let m=null;if(typeof r.h==='string')m=r.h.match(/^(\d\d:\d\d)?-(\d\d:\d\d)?$/);if(!m&&typeof r.d==='string')m=r.d.match(SF.RG_HM);if(!m||(!m[1]&&!m[2]))return null;return {de:m[1]||'',ate:m[2]||''};};
SF.rgDesc=r=>String((r&&r.d)||'').replace(SF.RG_HM,'').trim();
SF.rgHoraTxt=h=>!h?'':h.de&&h.ate?'das '+h.de+' às '+h.ate:h.ate?'até as '+h.ate:'a partir das '+h.de;
SF.rgNoHorario=(r,t)=>{const h=SF.rgHora(r);if(!h)return true;const x=SF.hora(t);return (!h.de||x>=h.de)&&(!h.ate||x<=h.ate);};
/* ✏️ regras de fábrica editáveis (19/12, pedido do Áthila): camp.rb/<c|n|x|r> = {n,ic,d,h,ap,x}. n/ic/d trocam nome, ícone e explicação; h = horário (igual às regras novas);
   ap = só vale com Ok (c/n/x); x:true = apagada (some do jogo e do painel; check-in apagado = desligado). Sem campo = como sempre foi. */
SF.BASE_K=['c','n','x','r'];SF.TIPO0=Object.assign({},SF.TIPO);SF.ICO0=null;SF.APROVA0=Object.assign({},SF.APROVA);
SF.DESC0={c:'com o cliente ou o time',n:'vendedor + assistente',x:'promotor',r:'print da reunião diária'};
SF.rb=(camp,k)=>((camp&&camp.rb)||{})[k]||{};
SF.regraDe=(camp,k)=>SF.ehRg(k)?(((camp&&camp.rg)||{})[k]||null):(SF.BASE_K.includes(k)?SF.rb(camp,k):null);
SF.usaRegras=camp=>{if(!SF.ICO0)SF.ICO0=Object.assign({},SF.ICO);for(const k of SF.BASE_K){const b=SF.rb(camp,k);SF.TIPO[k]=b.n||SF.TIPO0[k];SF.ICO[k]=b.ic||SF.ICO0[k];
    if(k!=='r'){if(typeof b.ap==='boolean'){if(b.ap)SF.APROVA[k]=1;else delete SF.APROVA[k];}else if(SF.APROVA0[k])SF.APROVA[k]=1;else delete SF.APROVA[k];}}
  for(const r of SF.regras(camp)){SF.TIPO[r.k]=r.n;SF.ICO[r.k]=r.ic||'⭐';if(r.ap)SF.APROVA[r.k]=1;else delete SF.APROVA[r.k];}};
/* pontos de cada regra (17/12, pedido do Áthila): o gestor aumenta ou diminui no painel. camp.pts/<id> = {t,e,c,n,x}.
   Cada mudança vale a partir da hora em que foi salva: fotos de antes continuam com o valor da época (semanas fechadas não mudam). */
SF.PTS0={e:5,c:10,n:50,x:50};SF.PTS_K=['e','c','n','x'];
SF.ptsHist=camp=>Object.values((camp&&camp.pts)||{}).filter(o=>o&&typeof o.t==='number').sort((a,b)=>a.t-b.t);
SF.ptsEm=(camp,t)=>{const P=Object.assign({},SF.PTS0);for(const r of SF.regras(camp)){const v=Number(r.p);P[r.k]=Number.isFinite(v)&&v>=0?v:0;}
  for(const o of SF.ptsHist(camp)){if(o.t>t)break;for(const k in o){if(k==='t'||!(SF.PTS_K.includes(k)||SF.ehRg(k)))continue;const v=Number(o[k]);if(Number.isFinite(v)&&v>=0)P[k]=v;}}return P;};
SF.apura=w=>SF.fimSem(w)+SF.APU*6e4;
SF.DIA_APU=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
SF.horaTxt=m=>{const h=Math.floor(m/60)%24,mi=m%60;return h+'h'+(mi?String(mi).padStart(2,'0'):'');};
SF.txtApura=()=>SF.DIA_APU[Math.floor(SF.APU/1440)]+' às '+SF.horaTxt(SF.APU%1440);
SF.txtApuraW=(w,T)=>{T=T||SF.agora();const a=SF.apura(w);return (SF.dia(a)===SF.dia(T)?'hoje':SF.DIA_APU[Math.floor(SF.APU/1440)])+' às '+SF.horaTxt(SF.APU%1440);};
SF.fechada=(w,T)=>(T||SF.agora())>=SF.apura(w);
SF.addSem=(w,n)=>SF.semana(SF.ini(w)+n*7*864e5+12*3600e3);
SF.fmtD=s=>{if(!s)return '';const [y,m,d]=String(s).split('-');return d+'/'+m;};
SF.pl=(n,a,b)=>n+' '+(Math.abs(n)===1?a:b);
SF.fmtSem=w=>SF.fmtD(w)+' a '+SF.fmtD(SF.dia(SF.fimSem(w)-1));
SF.hora=t=>{const d=new Date(t-SPO);return pad(d.getUTCHours())+':'+pad(d.getUTCMinutes());};
const SEM=['dom','seg','ter','qua','qui','sex','sáb'];
SF.quando=t=>{const d=new Date(t-SPO);return SEM[d.getUTCDay()]+' '+SF.fmtD(SF.dia(t))+' '+SF.hora(t);};
SF.falta=ms=>{if(ms<=0)return 'agora';const h=Math.floor(ms/3600e3),d=Math.floor(h/24);if(d>=1)return d+'d '+(h%24)+'h';const m=Math.floor(ms/6e4)%60;return h+'h '+pad(m)+'min';};

/* ---------- pontos ----------
   Cada foto vale pelo tipo (tg = tipo corrigido pelo gestor). Recusada (st='nao') vale 0.
   Por pessoa, por cliente, por dia: a fachada vale 1 vez (5) e a selfie no cliente vale 1 vez (10), mesmo com várias fotos.
   Desafio com bônus (camp.des): durante o horário do desafio, toda selfie no cliente conta e ganha +b, mesmo repetida. */
SF.tipo=f=>f.tg||f.tp;
SF.desafioEm=(camp,t)=>{const D=(camp&&camp.des)||{};for(const id in D){const d=D[id];if(d&&t>=d.ini&&t<d.fim)return Object.assign({id},d);}return null;};
SF.desafios=camp=>Object.keys((camp&&camp.des)||{}).map(id=>Object.assign({id},camp.des[id])).sort((a,b)=>b.ini-a.ini);
/* trava: foto de outra pessoa vinda do MESMO CELULAR no mesmo dia, ou do MESMO LUGAR (≤100 m) em poucos minutos (≤10), fica suspeita (⏳ até o gestor dar Ok). A primeira foto vale; as seguintes esperam. */
SF.SUSP_MIN=10;SF.SUSP_M=100;
SF.distM=(a,b)=>{const k=Math.PI/180,x=(b.lo-a.lo)*k*Math.cos((a.la+b.la)/2*k),y=(b.la-a.la)*k;return Math.round(Math.sqrt(x*x+y*y)*6371000);};
SF.suspeitas=L=>{const porDia={};for(const f of L){delete f.susp;const d=SF.dia(f.t),A=porDia[d]||(porDia[d]=[]);
    for(const g of A){if(g.u===f.u)continue;
      if(f.ap&&g.ap&&f.ap===g.ap){f.susp={m:'ap',u:g.u};break;}
      if(SF.tipo(f)!=='r'&&SF.tipo(g)!=='r'&&f.la!=null&&g.la!=null&&Math.abs(f.t-g.t)<=SF.SUSP_MIN*60e3){const m=SF.distM(f,g);if(m<=SF.SUSP_M){f.susp={m:'gps',u:g.u,d:m,min:Math.round(Math.abs(f.t-g.t)/60e3)};break;}}}
    A.push(f);}return L;};
SF.suspTxt=(f,time)=>{const s=f.susp;if(!s)return '';const n=((time||{})[s.u]||{}).n||'outra pessoa';return s.m==='ap'?'mesmo celular que '+n+' usou hoje':'mesmo lugar que '+n+' ('+s.d+' m, '+s.min+' min de diferença)';};
SF.aparelho=()=>{try{let a=localStorage.getItem('amd-selfie-ap');if(!a||!/^[a-z0-9]{6,16}$/.test(a)){a=Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-6);a=a.replace(/[^a-z0-9]/g,'').slice(0,16);localStorage.setItem('amd-selfie-ap',a);}return a;}catch(e){return '';}};
SF.MESMO_LUGAR=150;
SF.calcula=(fotos,camp)=>{SF.usaRegras(camp);const L=Object.keys(fotos||{}).map(id=>Object.assign({id},fotos[id])).sort((a,b)=>a.t-b.t);
  const ja={};SF.suspeitas(L);
  for(const f of L){f.pts=0;f.rep=false;f.bon=0;f.pend=false;f.reuOk=false;if(f.st==='nao')continue;const tp=SF.tipo(f),P=SF.ptsEm(camp,f.t);const k=f.u+'|'+SF.norm(f.cli)+'|'+SF.dia(f.t)+'|'+tp;
    if(tp==='r'){const R0=SF.reu(camp),d0=SF.dia(f.t),kk=f.u+'|'+d0+'|r';f.late=!(R0.on&&SF.ehDiaReu(camp,d0)&&f.t>=SF.reuAbre(camp,d0)&&f.t<SF.reuFecha(camp,d0));
      if(!f.late&&!ja[kk]){ja[kk]=1;f.reuOk=true;if(f.susp&&f.st!=='ok')f.pend=true;else f.pts=R0.p;}else f.rep=!f.late;continue;}
    if(tp==='h'||tp==='o'){f.just=true;f.virtual=true;continue;} /* justificativa do dia (sem foto) */
    if(f.la==null||f.lo==null){f.semGps=true;continue;}
    if(f.susp&&f.st!=='ok'){f.pend=true;continue;}
    {const rg=SF.regraDe(camp,tp);if(rg&&!SF.rgNoHorario(rg,f.t)){f.foraH=true;continue;}}
    if(SF.APROVA[tp]){const kn=tp==='n'?'n|'+SF.norm(f.cli):k;if(ja[kn]){f.rep=true;continue;}if(f.st!=='ok'){f.pend=true;continue;}ja[kn]=1;f.pts=P[tp];continue;}
    const d=tp==='c'?SF.desafioEm(camp,f.t):null;
    /* 17/12 (decisão do Áthila): fora do desafio, nome escrito diferente no MESMO LUGAR (até SF.MESMO_LUGAR m) e mesmo dia = repetida */
    const kl=f.u+'|'+SF.dia(f.t)+'|'+tp,perto=(ja[kl]||[]).some(q=>SF.distM(q,f)<=SF.MESMO_LUGAR);
    if(!ja[k]&&!perto){ja[k]=1;f.pts=P[tp]||0;(ja[kl]=ja[kl]||[]).push({la:f.la,lo:f.lo});}else{f.rep=true;if(!ja[k]&&perto)f.repLugar=true;}
    if(d){f.bon=Number(d.b)||0;f.pts=(P[tp]||0)+f.bon;f.rep=false;}}
  return L;};
/* ---------- check-in da reunião diária (print da tela até o horário + tolerância) ---------- */
/* 17/12 (pedido do Áthila): ninguém perde pontos por falta no check-in nem por dias sem visita, e não existe mais abono. Quem não faz só não ganha. */
SF.SEM_PERDA=true;
SF.reu=c=>{const r=Object.assign({on:false,h:'08:10',tol:6,ab:0,dias:'12345',p:5,pf:10,ini:'',sem:''},(c&&c.reu)||{});if(SF.SEM_PERDA)r.pf=0;if(c&&c.rb&&c.rb.r&&c.rb.r.x)r.on=false;return r;};
SF.ehDiaReu=(c,d)=>{const R0=SF.reu(c);const n=Math.round((SF.ini(d)-SF.ini(SF.semana(SF.ini(d)+12*3600e3)))/864e5)+1;
  return R0.dias.includes(String(n))&&!String(R0.sem||'').split(',').map(s=>s.trim()).includes(d);};
SF.reuHora=(c,d)=>Date.parse(d+'T'+SF.reu(c).h+':00-03:00');
SF.reuAbre=(c,d)=>SF.reuHora(c,d)-SF.reu(c).ab*6e4;
/* "até 08:16" vale o minuto 08:16 inteiro (até 08:16:59) */
SF.reuFecha=(c,d)=>SF.reuHora(c,d)+(SF.reu(c).tol+1)*6e4-1;
/* faltas: em cada dia de reunião (desde o início do check-in e desde que a pessoa entrou), sem check-in no horário = -p */
SF.faltas=(fotos,time,camp,T)=>{T=T||SF.agora();const R0=SF.reu(camp);if(!R0.on||!R0.ini||!R0.pf)return [];const out=[];
  const ok={};fotos.forEach(f=>{if(SF.tipo(f)==='r'&&(f.pts>0||f.reuOk))ok[f.u+'|'+SF.dia(f.t)]=1;});
  const hoje=SF.dia(T);
  for(const u in (time||{})){if(!SF.fazReu(time[u]))continue;let d=R0.ini;const ent=SF.dia(time[u].t||0);if(ent>d)d=ent;
    for(let i=0;i<400&&d<=hoje;i++){if(SF.ehDiaReu(camp,d)&&T>=SF.reuFecha(camp,d)&&!ok[u+'|'+d]&&!(ent===d&&(time[u].t||0)>SF.reuAbre(camp,d)))
        out.push({id:'falta-'+u+'-'+d,u,t:SF.reuFecha(camp,d),tp:'f',pts:-R0.pf,virtual:true});
      d=SF.dia(SF.ini(d)+36*3600e3);}}
  return out;};
/* ---------- disputas de quiz (camp.qz/<id>: {tit,m,n,p,ini,fim,qs}) ----------
   qs = JSON: catálogo [{k,o:[4 índices],c}] ou perguntas do time [{p,o:[4 textos],c}].
   Respostas em qr/<c>/<q>/<uid>: {st (início, hora do servidor), fim, a ('0'..'3' ou 'x' por pergunta)}.
   Pontos: p por acerto (na hora da resposta) + pódio quando a disputa fecha (1º +20, 2º +10, 3º +5). Desempate: menos tempo. */
SF.PODIO=[20,10,5];
/* disputa SÓ PRÊMIO (16/12): qs = {"pr":"M$ 50,00","Q":[...]} -> q.pr; não soma nem tira pontos, sem pódio de pontos; 1º lugar leva o prêmio (acertos, depois tempo) */
/* 🎮 JOGO como disputa (20/12): qs = {"jg":"pedido-gondola","Q":[]}; cada um joga 1 vez; a = pontos do jogo em base 4 (cabe na regra qr: só 0-3, até 40); ranking pelos pontos e depois pelo tempo; vale +p para quem termina + pódio */
SF.JOGOS={'pedido-gondola':{n:'Do Pedido à Gôndola',u:'jogos/pedido-gondola.html',img:'jogos/pg/capa.jpg',d:'Do aeroporto até o consumidor comprar: 11 etapas do nosso trabalho, uns 6 minutos.',e:'11 etapas'},
  'athilinha':{n:'Aventura do Athilinha',u:'../jogos/athilinha.html',img:'../cards/aventura-do-athilinha.jpg',d:'Plataforma com o Athilinha: 12 mundos das marcas, chefões e perguntas dos produtos. 5 vidas, sem limite de tempo.',e:'5 vidas'}};
SF.jgCod=n=>Math.max(0,Math.min(1e9,Math.round(Number(n)||0))).toString(4);SF.jgDec=a=>/^[0-3]{1,20}$/.test(String(a||''))?parseInt(a,4):0;
SF.qzQtd=q=>q.jg?'🎮 '+((SF.JOGOS[q.jg]||{}).n||'Jogo')+' · 1 chance':SF.pl(q.Q.length,'pergunta','perguntas');
SF.qzOk=(q,ok)=>q.jg?ok+' pts no jogo':SF.pl(ok,'certa','certas')+' de '+q.Q.length;
SF.ptsQuiz=(q,ok)=>q.jg?(q.pr?0:(Number(q.p)||10)):q.pr?0:ok*(Number(q.p)||10)-(q.Q.length-ok)*(Number(q.e)||0);
SF.quizzes=camp=>Object.keys((camp&&camp.qz)||{}).map(id=>{const q=Object.assign({id},camp.qz[id]);try{const j=JSON.parse(q.qs||'[]');if(Array.isArray(j))q.Q=j;else{q.Q=Array.isArray(j&&j.Q)?j.Q:[];if(j&&j.pr)q.pr=String(j.pr);if(j&&j.jg&&SF.JOGOS[j.jg])q.jg=String(j.jg);}}catch(e){q.Q=[];}return q;}).sort((a,b)=>b.ini-a.ini);
SF.quizNoAr=(camp,T)=>{T=T||SF.agora();return SF.quizzes(camp).filter(q=>T>=q.ini&&T<q.fim);};
SF.quizRank=(q,resp,time)=>{const R0=(resp&&resp[q.id])||{};time=time||{};
  const L=Object.keys(R0).filter(u=>R0[u]&&R0[u].fim&&time[u]&&!SF.obs(time[u])).map(u=>{const r=R0[u];let ok=0;if(q.jg)ok=SF.jgDec(r.a);else q.Q.forEach((x,i)=>{if(String(r.a||'')[i]===String(x.c))ok++;});return {u,n:time[u].n,l:time[u].l||'',ok,ms:r.fim-r.st,fim:r.fim};});
  L.sort((a,b)=>b.ok-a.ok||a.ms-b.ms);L.forEach((x,i)=>x.pos=i+1);return L;};
/* resultado de um desafio com bônus por pessoa (só fotos com bônus dentro do horário) */
SF.desRank=(d,lista,time)=>{const P={};time=time||{};(lista||[]).forEach(f=>{if(f.t>=d.ini&&f.t<d.fim&&f.bon&&time[f.u]){const x=P[f.u]||(P[f.u]={u:f.u,n:time[f.u].n||'?',l:time[f.u].l||'',f:0,b:0,p:0});x.f++;x.b+=f.bon;x.p+=f.pts||0;}});
  const L=Object.values(P).sort((a,b)=>b.p-a.p||b.f-a.f);L.forEach((x,i)=>x.pos=i+1);return L;};
SF.quizItens=(camp,resp,time,T)=>{T=T||SF.agora();const out=[];
  for(const q of SF.quizzes(camp)){if(q.pr)continue;const L=SF.quizRank(q,resp,time);const p=Number(q.p)||10;
    const e=Number(q.e)||0,ab=Number(q.ab)||0;
    L.forEach(x=>{const pts=q.jg?p:x.ok*p-(q.Q.length-x.ok)*e;if(pts)out.push({id:'qz-'+q.id+'-'+x.u,u:x.u,t:x.fim,tp:'q',pts,virtual:true,qz:q.tit,ok:x.ok,err:q.Q.length-x.ok});});
    if(ab&&T>=q.fim){const fez={};L.forEach(x=>fez[x.u]=1);for(const u in time){if(fez[u]||(time[u].t||0)>q.fim||SF.obs(time[u]))continue;out.push({id:'qa-'+q.id+'-'+u,u,t:q.fim,tp:'qa',pts:-ab,virtual:true,qz:q.tit});}}
    if(T>=q.fim)L.filter(x=>x.ok>0).slice(0,3).forEach((x,i)=>out.push({id:'qb-'+q.id+'-'+x.u,u:x.u,t:q.fim,tp:'qb',pts:SF.PODIO[i],virtual:true,qz:q.tit,pos:i+1}));}
  return out;};
SF.fmtMs=ms=>{const s=Math.max(0,Math.round(ms/100)/10);return s<60?String(s).replace('.',',')+' s':Math.floor(s/60)+' min '+Math.round(s%60)+' s';};
/* sorteio com semente (mesmas perguntas para todos) */
SF.rnd=seed=>{let s=seed>>>0||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};};
SF.embaralha=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const duas=n=>SF.norm(n).split(' ').slice(0,2).join(' ');
SF.geraQuiz=(marca,n,seed)=>{const r=SF.rnd(seed),P=marca.prods,idx=SF.embaralha(P.map((_,i)=>i),r).slice(0,Math.min(n,P.length));
  return idx.map(k=>{const Pq=P[k][3];if(Array.isArray(Pq)&&Pq.length){const q=Pq[Math.floor(r()*Pq.length)];const o=SF.embaralha(q.o.slice(0,4),r);return {k,t:1,p:q.p,o,c:o.indexOf(q.o[0]),f:q.f||''};}
    const pool=SF.embaralha(P.map((_,i)=>i).filter(i=>i!==k&&duas(P[i][0])!==duas(P[k][0])),r);
    const mesma=pool.filter(i=>P[i][1]===P[k][1]),outra=pool.filter(i=>P[i][1]!==P[k][1]);const o=[];
    for(const i of mesma.concat(outra)){if(o.length>=3)break;if(o.some(j=>duas(P[j][0])===duas(P[i][0])))continue;o.push(i);}
    /* marca com nomes parecidos (ex.: todos começam com "WD-40 ..."): completa com os outros produtos para sempre ter 4 opções */
    if(o.length<3){const nm=i=>SF.norm(P[i][0]);for(const i of SF.embaralha(P.map((_,i)=>i).filter(i=>i!==k),r)){if(o.length>=3)break;if(o.includes(i)||nm(i)===nm(k)||o.some(j=>nm(j)===nm(i)))continue;o.push(i);}}
    const ops=SF.embaralha([k,...o],r);return {k,o:ops,c:ops.indexOf(k)};});};
/* perguntas do time escritas no painel: blocos separados por linha em branco; 1ª linha = pergunta; a certa começa com * */
/* QUEM É QUEM: cada pessoa responde sobre si (time/<c>/<uid>/eu) e o quiz pergunta "quem é?" com os nomes do time como opções */
SF.SOBRE=[['cidade','🏙️ Em que cidade você nasceu?',a=>'Quem nasceu em '+a+'?'],['filho','👶 Nome de um filho, filha ou pet',a=>'Quem tem um filho, filha ou pet chamado '+a+'?'],
  ['comida','🍽️ Sua comida favorita',a=>'De quem é a comida favorita: '+a+'?'],['apelido','😄 Um apelido seu (de infância ou de casa)',a=>'Quem tinha o apelido "'+a+'"?'],
  ['time','⚽ Seu time do coração',a=>'Quem torce para o '+a+'?'],['viagem','✈️ Um lugar que você sonha conhecer',a=>'Quem sonha em conhecer '+a+'?'],
  ['hobby','🎸 Uma mania ou hobby seu',a=>'De quem é esta mania ou hobby: '+a+'?'],['emprego','💼 O seu primeiro emprego',a=>'Quem teve como primeiro emprego: '+a+'?'],
  ['musica','🎵 Cantor, banda ou música favorita',a=>'De quem é o som favorito: '+a+'?'],['filme','🎬 Filme ou série favorita',a=>'Quem ama o filme ou série "'+a+'"?']];
SF.SEM_RESP=/^(nao tenho|nao tem|nenhum|nenhuma|nao|nao sei|nada|nao possuo|sem|ninguem|-)$/;
SF.SOBRE_RE=/^(cidade|filho|comida|apelido|time|viagem|hobby|emprego|musica|filme)$/;
SF.sobreN=p=>Object.values((p&&p.eu)||{}).filter(v=>{v=String(v||'').trim();return v&&v!=='-';}).length;
SF.sobreFalta=p=>SF.SOBRE.filter(([k])=>!((p&&p.eu)||{})[k]);
SF.quemEQuem=(time,n,seed)=>{const r=SF.rnd(seed),ids=Object.keys(time||{}),pool=[];
  ids.forEach(u=>{if(SF.obs(time[u]))return;const eu=(time[u]||{}).eu||{};SF.SOBRE.forEach(([k,,f])=>{const a=String(eu[k]||'').trim();if(a.length>=2&&!SF.SEM_RESP.test(SF.norm(a)))pool.push({u,k,a,f});});});
  const out=[];for(const x of SF.embaralha(pool,r)){if(out.length>=n)break;
    const outros=SF.embaralha(ids.filter(v=>v!==x.u&&SF.norm(((time[v]||{}).eu||{})[x.k])!==SF.norm(x.a)&&SF.norm(time[v].n)!==SF.norm(time[x.u].n)),r);
    const nomes=[time[x.u].n];for(const v of outros){if(nomes.length>=4)break;if(!nomes.some(m=>SF.norm(m)===SF.norm(time[v].n)))nomes.push(time[v].n);}
    if(nomes.length<2)continue;const ord=SF.embaralha(nomes.map((_,i)=>i),r);out.push({p:x.f(x.a),o:ord.map(i=>nomes[i]),c:ord.indexOf(0)});}
  return out;};
/* ===== QUIZ AO VIVO (todos juntos): ao/<c> {tit,n,d,pr,qs sem gabarito,st{i,k,f},t{i:hora servidor},cs{i:certa}}; ar/<c>/<i>/<uid> {a,t}; gabarito em aok/<c> (só gestor) ===== */
SF.srvOff=0;SF.srvAgora=()=>Date.now()+SF.srvOff;
SF.AO_TIT='Quiz Premiado de Natal · Garanta seu PERU!';
SF.AO_PR={p1:600,p2:400,p3:200,rl:'5,10,15,20',rv:100,rap:200,seq:200};
SF.aoPr=ao=>{let p={};try{p=JSON.parse((ao&&ao.pr)||'{}');}catch(e){}return Object.assign({},SF.AO_PR,p);};
SF.aoPts=(ok,dt,d)=>ok?Math.round(500+500*Math.max(0,1-dt/(d*1000))):0;
SF.aoCalc=(ao,ar,time)=>{const d=Number(ao&&ao.d)||20,cs=(ao&&ao.cs)||{},T0=(ao&&ao.t)||{},P={};time=time||{};
  const pega=u=>P[u]||(P[u]={u,n:(time[u]||{}).n||'?',pts:0,ac:0,tt:0,seq:0,s:0,ult:0});
  Object.keys((ar&&ar.lobby)||{}).forEach(pega);
  const idx=Object.keys(cs).map(Number).sort((a,b)=>a-b);
  for(const i of idx){const R0=(ar&&ar[i])||{};Object.values(P).forEach(p=>{p.ult=0;});
    for(const u in R0){const p=pega(u),a=R0[u],dt=Math.max(0,(a.t||0)-(T0[i]||0)),ok=Number(a.a)===Number(cs[i]);const v=SF.aoPts(ok,dt,d);p.pts+=v;p.ult=v;if(ok){p.ac++;p.tt+=dt;p.s++;p.seq=Math.max(p.seq,p.s);}else p.s=0;}
    Object.values(P).forEach(p=>{if(!R0[p.u])p.s=0;});}
  const L=Object.values(P).sort((a,b)=>b.pts-a.pts||a.tt-b.tt);L.forEach((p,i)=>{p.pos=i+1;});return L;};
SF.aoPremios=(ao,ar,time)=>{const pr=SF.aoPr(ao),L=SF.aoCalc(ao,ar,time),cs=(ao&&ao.cs)||{},T0=(ao&&ao.t)||{},out=[],n=Number(ao&&ao.n)||0;
  [[pr.p1,'🥇 1º lugar'],[pr.p2,'🥈 2º lugar'],[pr.p3,'🥉 3º lugar']].forEach(([v,t],i)=>{const p=L.filter(x=>x.pts>0)[i];if(p&&v>0)out.push({t,u:p.u,n:p.n,v:Number(v)});});
  String(pr.rl||'').split(/[^0-9]+/).filter(Boolean).map(Number).forEach(q=>{const i=q-1;if(cs[i]===undefined||!pr.rv)return;const R0=(ar&&ar[i])||{};let m=null;
    for(const u in R0){const a=R0[u];if(Number(a.a)!==Number(cs[i]))continue;const dt=(a.t||0)-(T0[i]||0);if(!m||dt<m.dt)m={u,dt};}
    if(m)out.push({t:'⚡ Relâmpago da pergunta '+q,u:m.u,n:(time[m.u]||{}).n||'?',v:Number(pr.rv),x:(m.dt/1000).toFixed(1).replace('.',',')+' s'});});
  const minAc=Math.max(2,Math.ceil(Object.keys(cs).length/3));const R=L.filter(p=>p.ac>=minAc).sort((a,b)=>a.tt/a.ac-b.tt/b.ac)[0];
  if(R&&pr.rap>0)out.push({t:'🚀 Mais rápido do quiz',u:R.u,n:R.n,v:Number(pr.rap),x:'média '+(R.tt/R.ac/1000).toFixed(1).replace('.',',')+' s'});
  const S=L.filter(p=>p.seq>=2).sort((a,b)=>b.seq-a.seq||a.tt-b.tt)[0];if(S&&pr.seq>0)out.push({t:'🔥 Maior sequência de acertos',u:S.u,n:S.n,v:Number(pr.seq),x:S.seq+' seguidas'});
  return out;};
SF.AO_COR=['#e5007e','#7a2cf0','#fb6a03','#14a06b'],SF.AO_IC=['🎄','⭐','🔔','🎁'];
/* 🔎 extrato de uma pessoa no período do ranking (tocar no nome): cada item que soma, com miniatura; a soma = total do ranking */
SF.CONTA_TP={f:1,a:1,qa:1,q:1,qb:1,v:1};
SF.itensPessoa=(lista,u,per)=>lista.filter(f=>f.u===u&&SF.noPeriodo(f.t,per)&&(SF.CONTA_TP[f.tp]?f.pts!==0:f.pts>0)).sort((a,b)=>a.t-b.t);
SF.rotItem=(f,time)=>{const t=SF.tipo(f);
  if(f.tp==='f')return ['❌','Sem check-in da reunião',''];
  if(f.tp==='v')return ['🚗','Dia sem visita, home office ou escritório',''];
  if(f.tp==='qa')return ['🚫','Não jogou a disputa',f.qz||''];
  if(f.tp==='q')return ['🧠','Disputa: '+(f.qz||''),(f.ok!=null?f.ok+' acerto'+(f.ok===1?'':'s'):'')+(f.err?' · '+f.err+' erro'+(f.err===1?'':'s'):'')];
  if(f.tp==='qb')return [['🥇','🥈','🥉'][(f.pos||1)-1]||'🏅','Pódio: '+(f.qz||''),''];
  if(f.tp==='a')return ['🆕','Cliente novo (assistente): '+(f.cli||''),'Com '+(((time||{})[f.de]||{}).n||'o vendedor')];
  if(t==='r')return ['⏰','Check-in da reunião',''];
  return [SF.ICO[t]||'📸',(SF.TIPO[t]||'Foto')+(f.cli?': '+f.cli:''),(f.cat||'')+(f.bon?(f.cat?' · ':'')+'⚡ +'+f.bon+' de bônus':'')];};
/* ---------- BONEQUINHO do jogador (pedido do Áthila 17/12): rosto da foto de perfil sobre a camisa do time, com a posição no peito ----------
   foto em selfie/av/<time>/<uid> (dataURL 240x240); sem foto = iniciais */
SF.AV={};SF.CB={};
SF.iniciais=n=>String(n||'?').replace(/\([^)]*\)/g,' ').replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()||'?';
SF.bncCss=()=>{if(document.getElementById('sfBncCss'))return;const st=document.createElement('style');st.id='sfBncCss';st.textContent=`.bnc{position:relative;display:inline-block;flex:none;width:var(--t,48px);height:calc(var(--t,48px)*1.18);vertical-align:middle}
.bnc svg{position:absolute;left:0;bottom:0;width:100%;height:100%;overflow:visible}
.bnc .fc{position:absolute;left:15%;top:-4%;width:70%;aspect-ratio:1;border-radius:50%;object-fit:cover;border:calc(var(--t,48px)*.05) solid var(--rg,#c9d3f5);background:#33427a;color:#fff;display:grid;place-items:center;font-weight:900;font-size:calc(var(--t,48px)*.22);box-sizing:border-box;box-shadow:0 2px 6px rgba(0,0,0,.35);font-family:inherit;letter-spacing:-.02em}
.bnc.p1{--rg:#ffc400}.bnc.p2{--rg:#d5d8e8}.bnc.p3{--rg:#e09a5b}
.bnc.cbc svg{left:10%;width:80%;height:auto;aspect-ratio:100/60}
.bnc.cbc .fc{border:0;box-shadow:none;background:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}
.bnc.cbc .cbI{left:-6%;top:-14%;width:112%;aspect-ratio:1;border-radius:0;object-fit:contain}
.bnc.cbc .cbO{left:8%;top:-5%;width:84%;aspect-ratio:.86;object-fit:cover;border-radius:50% 50% 47% 47%/56% 56% 44% 44%;outline:calc(var(--t,48px)*.03) solid var(--rg,transparent)}`;document.head.append(st);};
/* bonequinho masculino ou feminino: a escolha vai junto da foto de perfil (data:image/jpeg;cm=m|f;base64,…), sem campo novo no Firebase */
SF.sexo=u=>{const a=SF.AV&&SF.AV[u];return !a?'':/^data:image\/jpeg;cm=f[;,]/.test(a)?'f':/^data:image\/jpeg;cm=m[;,]/.test(a)?'m':'';};
SF.avSx=(du,sx)=>String(du||'').replace(/^data:image\/jpeg(;cm=[mf])?/,'data:image/jpeg'+(sx?';cm='+sx:''));
const BNC_CAB='#3b2418';
SF.bncSvg=(sx,num)=>{const fs=num.length>2?22:num.length>1?27:32;
  const fem=sx==='f'||sx==='fc',cab=sx==='f';
  return (cab?'<path d="M50 -9C27 -9 11 8 10 32C9 52 11 68 18 80L82 80C89 68 91 52 90 32C89 8 73 -9 50 -9z" fill="'+BNC_CAB+'"/>':'')+
    (fem?'<path d="M20 118V100L8 104L5 87C9 76 19 70 33 66l8-3c4 7 14 7 18 0l8 3c14 4 24 10 28 21l-3 17-12-4v18z" fill="#0d1b3e"/><path d="M5 92l3 12 12-4-1-9zM95 92l-3 12-12-4 1-9z" fill="#f5b800"/><path d="M41 62c4 9 14 9 18 0" fill="none" stroke="#f5b800" stroke-width="4" stroke-linecap="round"/>'+(cab?'<path d="M15 58C12 72 14 86 23 92L30 72z" fill="'+BNC_CAB+'"/><path d="M85 58C88 72 86 86 77 92L70 72z" fill="'+BNC_CAB+'"/>':'')
     :'<path d="M16 118V97L3 103L0 83C5 72 17 66 33 63l8-2c4 7 14 7 18 0l8 2c16 3 28 9 33 20l-3 20-13-6v21z" fill="#0d1b3e"/><path d="M1 92l2 11 13-6-1-9zM99 92l-2 11-13-6 1-9z" fill="#f5b800"/><path d="M41 61c4 9 14 9 18 0" fill="none" stroke="#f5b800" stroke-width="4" stroke-linecap="round"/>')+
    (num?'<text x="50" y="'+(108+(32-fs)/3)+'" text-anchor="middle" font-size="'+fs+'" font-weight="900" fill="#fff" font-family="Montserrat,Arial,sans-serif">'+num+'</text>':'');};
SF.boneco=(u,n,pos,t,sx)=>{SF.bncCss();const src=SF.AV[u],cb=SF.CB&&SF.CB[u],e=SF.esc,num=pos!=null?String(pos):'';sx=sx===undefined?SF.sexo(u):sx;
  /* cabeção (17/12, pedido do Áthila): cabeça recortada sem fundo (SF.CB) ou a foto de perfil em formato de cabeça, grande sobre a camisa */
  if(src||cb)return '<span class="bnc cbc'+(pos>=1&&pos<=3?' p'+pos:'')+'" style="--t:'+(t||48)+'px" aria-hidden="true"><svg viewBox="0 58 100 60">'+SF.bncSvg(sx==='f'?'fc':'m',num)+'</svg>'+
    (cb?'<img class="fc cbI" src="'+cb+'" alt="">':'<img class="fc cbO" src="'+src+'" alt="">')+'</span>';
  return '<span class="bnc'+(pos>=1&&pos<=3?' p'+pos:'')+'" style="--t:'+(t||48)+'px" aria-hidden="true"><svg viewBox="0 0 100 118">'+SF.bncSvg(sx,num)+'</svg>'+
    '<b class="fc">'+e(SF.iniciais(n))+'</b></span>';};
/* o bonequinho como imagem (para os cards): devolve dataURL PNG */
SF.bonecoImg=async(u,n,W)=>{W=W||520;const sx=SF.sexo(u),src=SF.AV&&SF.AV[u],cb=SF.CB&&SF.CB[u],e=SF.esc;const H=Math.round(W*1.3);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');const k=W/100;
  if(src||cb){/* cabeção: camisa embaixo e a cabeça grande por cima */
    const bw=W*.8,bh=bw*.6;const body=await SF.carregaImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 58 100 60" width="'+Math.round(bw)+'" height="'+Math.round(bh)+'">'+SF.bncSvg(sx==='f'?'fc':'m','')+'</svg>'));
    if(body)x.drawImage(body,(W-bw)/2,H-bh,bw,bh);
    const hd=await SF.carregaImg(cb||src);if(!hd)return null;x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=10*k/5;x.shadowOffsetY=4*k/5;
    if(cb){const hw=W*1.0;x.drawImage(hd,(W-hw)/2,H-bh+W*.12-hw*.9,hw,hw);}
    else{const hw=W*.84,hh=hw/.86,cx=W/2,top=H-bh-hh+W*.2;x.beginPath();x.ellipse(cx,top+hh*.5,hw/2,hh/2,0,0,7);x.closePath();x.fillStyle='#000';x.fill();x.shadowColor='transparent';x.clip();
      const sc=Math.max(hw/hd.width,hh/hd.height);x.drawImage(hd,cx-hd.width*sc/2,top+hh/2-hd.height*sc/2,hd.width*sc,hd.height*sc);}
    x.restore();return cv.toDataURL('image/png');}
  const face='<circle cx="50" cy="30.3" r="33" fill="#33427a"/><text x="50" y="41" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="Montserrat,Arial,sans-serif">'+e(SF.iniciais(n))+'</text>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 100 130" width="'+W+'" height="'+H+'">'+SF.bncSvg(sx,'')+face+'<circle cx="50" cy="30.3" r="33.5" fill="none" stroke="#ffd166" stroke-width="3.5"/></svg>';
  const im=await SF.carregaImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));if(!im)return null;x.drawImage(im,0,0,W,H);return cv.toDataURL('image/png');};
/* acha o rosto: FaceDetector (Android/Chrome) ou o centro dos tons de pele (iPhone); devolve centro e tamanho (fração da largura) */
SF.rostoAuto=async im=>{const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
  try{if(window.FaceDetector){const fs=await new FaceDetector({fastMode:true,maxDetectedFaces:3}).detect(im);if(fs&&fs.length){const b=fs.sort((a,b)=>b.boundingBox.width-a.boundingBox.width)[0].boundingBox;return {cx:(b.x+b.width/2)/W,cy:(b.y+b.height*.45)/H,s:Math.min(1,b.width*1.9/W)};}}}catch(e){}
  try{const w=60,h=Math.max(8,Math.round(60*H/W)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;let sx=0,sy=0,n=0,top=h;
    for(let y=0;y<Math.round(h*.75);y++)for(let q=0;q<w;q++){const i=(y*w+q)*4,R=d[i],G=d[i+1],B=d[i+2];if(R>95&&G>40&&B>20&&R>G&&R>B&&R-Math.min(G,B)>15&&Math.abs(R-G)>15){sx+=q;sy+=y;n++;if(y<top)top=y;}}
    if(n>w*h*.01){const xs=[],ys=[];for(let y=0;y<Math.round(h*.75);y++)for(let q=0;q<w;q++){const i=(y*w+q)*4,R=d[i],G=d[i+1],B=d[i+2];if(R>95&&G>40&&B>20&&R>G&&R>B&&R-Math.min(G,B)>15&&Math.abs(R-G)>15){xs.push(q);ys.push(y);}}
      xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);const pc=(A,p)=>A[Math.min(A.length-1,Math.floor(A.length*p))];const fw=(pc(xs,.92)-pc(xs,.08))/w,fh=(pc(ys,.92)-pc(ys,.08))/h*h/w;
      return {cx:sx/n/w,cy:Math.min(sy/n/h,(top/h)+.25),s:Math.max(.35,Math.min(1,Math.max(fw,fh)*1.45))};}}catch(e){}
  return {cx:.5,cy:.4,s:.7};};
SF.rostoLim=(r,W,H)=>{r.s=Math.max(.2,Math.min(r.s,1,H/W));const hx=r.s/2,hy=r.s*W/H/2;r.cx=Math.max(hx,Math.min(1-hx,r.cx));r.cy=Math.max(hy,Math.min(1-hy,r.cy));return r;};
/* recorta a cabeça SEM FUNDO a partir da selfie original (IA MediaPipe no próprio celular; sem internet para a IA = só o formato de cabeça) */
SF.IA_BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/';SF.IA_MODELO='https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';
let IA_SEG=null;
SF.iaSeg=async()=>{if(IA_SEG)return IA_SEG;IA_SEG=(async()=>{const m=await import(SF.IA_BASE+'vision_bundle.mjs');const fs=await m.FilesetResolver.forVisionTasks(SF.IA_BASE+'wasm');
  return await m.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:SF.IA_MODELO},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});})();
  try{return await IA_SEG;}catch(e){IA_SEG=null;throw e;}};
SF.cabecaCorta=async(im,R)=>{const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,F=Math.max(20,R.s*W);/* 19/12: o quadrado pode passar da borda da foto (selfie bem de perto): o que sobra fica transparente, então não corta cabelo nem barba */
  const S=F*3.2,x0=R.cx*W-S/2,y0=R.cy*H-S*0.5,N=Math.max(256,Math.min(512,Math.round(Math.min(S,Math.max(W,H)))));
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});const kk=N/S;x.drawImage(im,-x0*kk,-y0*kk,W*kk,H*kk);
  let m=null;try{const seg=await Promise.race([SF.iaSeg(),new Promise((_,no)=>setTimeout(()=>no(new Error('lento')),20000))]);const r=seg.segment(c);m=r.confidenceMasks[0].getAsFloat32Array();}catch(e){m=null;}
  const d=x.getImageData(0,0,N,N),sc=N/S,fy=(R.cy*H-y0)*sc,fx=(R.cx*W-x0)*sc,fr=F*sc/2,ocy=fy-fr*0.12,rx=fr*1.22,ryT=fr*1.45,ryB=fr*1.42;
  for(let i=0;i<N*N;i++){const yy=Math.floor(i/N),xx=i%N;let a=m?Math.min(1,Math.max(0,(m[i]-0.55)/0.2)):1;const dy=(yy-ocy)/(yy<ocy?ryT:ryB),dx=(xx-fx)/rx,ee=Math.sqrt(dx*dx+dy*dy);a*=Math.min(1,Math.max(0,(1-ee)/(m?0.07:0.04)));d.data[i*4+3]=Math.round(a*255);}
  x.putImageData(d,0,0);const B=fr*3.0;
  /* 19/12: o maior tamanho que cabe na regra (até 400 px), em vez de 200 fixo */
  const mx=Math.max(200,Math.min(400,Math.round(B*1.15)));let du='';
  for(const [t,q] of [[mx,.86],[Math.min(mx,360),.8],[Math.min(mx,320),.76],[Math.min(mx,280),.72],[200,.8],[200,.6]]){const o=document.createElement('canvas');o.width=o.height=t;const ox=o.getContext('2d');ox.imageSmoothingQuality='high';ox.drawImage(c,fx-B/2,fy-B*0.49,B,B,0,0,t,t);
    du=o.toDataURL('image/webp',q);if(!du.startsWith('data:image/webp'))du=o.toDataURL('image/png');if(du.length<=59000)break;}
  return {du,ia:!!m};};
/* cabeção a partir da foto de perfil que já existe (18/12, pedido do Áthila: ninguém precisa tirar outra) */
SF.cabecaDeAv=async du=>{const im=await SF.carregaImg(du);if(!im)throw new Error('foto');return SF.cabecaCorta(im,{cx:.5,cy:.52,s:.8});};
/* gera e grava o cabeção de quem tem foto e ainda não tem recorte (1 por vez; uids = lista de quem pode gravar) */
let CB_RODANDO=false;
SF.cabecaMigra=async(c,uids)=>{if(CB_RODANDO||SF.demo||SF.OFF||!c)return 0;CB_RODANDO=true;let n=0;
  try{for(const u of uids){if(!SF.AV[u]||SF.CB[u])continue;try{const r=await SF.cabecaDeAv(SF.AV[u]);await SF.S.set(R+'/cb/'+c+'/'+u,r.du);SF.CB[u]=r.du;n++;}catch(e){if(/permission/i.test((e&&(e.code||e.message))||''))break;}}}
  finally{CB_RODANDO=false;}return n;};
SF.rostoCorta=(im,r,lado)=>{SF.rostoLim(r,im.naturalWidth||im.width,im.naturalHeight||im.height);lado=lado||240;const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,L=Math.max(20,r.s*W);
  const c=document.createElement('canvas');c.width=c.height=lado;const x=c.getContext('2d');x.fillStyle='#33427a';x.fillRect(0,0,lado,lado);
  x.drawImage(im,r.cx*W-L/2,r.cy*H-L/2,L,L,0,0,lado,lado);return SF._jpeg(c,30000,.82);};
SF.abreExtrato=({lista,time,u,per,periodo,mini,big})=>{const p=(time||{})[u]||{},L=SF.itensPessoa(lista,u,per),tot=L.reduce((s,f)=>s+(f.pts||0),0),e=SF.esc;
  let d=document.getElementById('sfExt');if(d)d.remove();
  if(!document.getElementById('sfExtCss')){const st=document.createElement('style');st.id='sfExtCss';st.textContent=`#sfExt{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.55);display:grid;place-items:end center}
#sfExt .in{background:var(--card,#fff);color:var(--ink,#111);width:min(640px,100%);max-height:88dvh;overflow:auto;border-radius:22px 22px 0 0;padding:16px 16px 24px;box-shadow:0 -10px 40px rgba(0,0,0,.35)}
#sfExt .hd{display:flex;gap:10px;align-items:center;position:sticky;top:-16px;background:var(--card,#fff);padding:4px 0 10px;margin-top:-4px}#sfExt .hd div{flex:1;min-width:0}#sfExt .hd b{font-size:20px;display:block}#sfExt .hd em{font-style:normal;color:var(--muted,#777);font-size:14px}
#sfExt .es{width:auto!important;flex:none;padding:.5em .8em;font-size:14px;white-space:nowrap}#sfExt .x{width:44px!important;height:44px;border-radius:50%;padding:0;flex:none;font-size:20px}
#sfExt .it{display:grid;grid-template-columns:54px 1fr auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line,#ddd)}
#sfExt .ic{width:54px;height:54px;border-radius:12px;background:var(--card2,#eee);display:grid;place-items:center;font-size:26px;overflow:hidden}#sfExt .ic img{width:100%;height:100%;object-fit:cover}
#sfExt .tx b{display:block;font-size:15px;line-height:1.25}#sfExt .tx em{font-style:normal;font-size:13px;color:var(--muted,#777)}
#sfExt .pt{font-weight:900;font-size:18px;color:var(--ok,#19c37d)}#sfExt .pt.neg{color:var(--bad,#e33)}
#sfExt .tot{display:flex;justify-content:space-between;font-weight:900;font-size:20px;padding-top:12px}`;document.head.append(st);}
  d=document.createElement('div');d.id='sfExt';
  d.innerHTML='<div class="in" role="dialog" aria-label="Extrato de '+e(p.n||'')+'"><div class="hd">'+SF.boneco(u,p.n,null,46)+'<div><b>'+e(p.n||'(saiu do time)')+'</b><em>'+e(periodo||'')+' · '+L.length+' ite'+(L.length===1?'m':'ns')+'</em></div>'+(big&&L.some(f=>!f.virtual&&!SF.CONTA_TP[f.tp])?'<button class="gh es" type="button">☑️ Escolher</button>':'')+'<button class="gh x" aria-label="Fechar">✕</button></div>'+
    (L.length?L.map(f=>{const [ic,t1,t2]=SF.rotItem(f,time),foto=!f.virtual&&!SF.CONTA_TP[f.tp];return '<div class="it"'+(foto&&big?' data-sel data-f="'+e(f.id)+'"':'')+'><span class="ic"'+(foto?' data-m="'+e(f.id)+'"':'')+'>'+ic+'</span><span class="tx"><b>'+e(t1)+'</b><em>'+SF.quando(f.t)+(t2?' · '+e(t2):'')+'</em></span><span class="pt'+(f.pts<0?' neg':'')+'">'+(f.pts>0?'+':'')+f.pts+'</span></div>';}).join(''):'<p class="sub">Nada pontuou neste período.</p>')+
    '<div class="tot"><span>Total</span><span>'+tot+'</span></div></div>';
  const byId={};L.forEach(f=>byId[f.id]=f);const MN={};const pm=id=>MN[id]||(MN[id]=Promise.resolve(mini?mini(id):'').catch(()=>''));
  const pb=id=>Promise.resolve(big?big(id):null).then(x=>x||pm(id)).catch(()=>pm(id));
  const nomeF=f=>{const [,t1]=SF.rotItem(f,time);return SF.dia(f.t)+'_'+(p.n||'')+'_'+(f.cli||t1||'foto')+'_'+String(f.id).slice(-4);};
  const itF=f=>SF.itemFoto(f,time,()=>pb(f.id),'');
  const fotosL=()=>[...d.querySelectorAll('[data-f]')].map(x=>byId[x.dataset.f]).filter(Boolean);
  const SEL=big?SF.selecao(d.querySelector('.in'),el=>itF(byId[el.dataset.f]).arq('f'),()=>{const b=d.querySelector('.es');if(b)b.textContent='☑️ Escolher';d.querySelector('.in').style.paddingBottom='';}):null;
  const fecha=()=>{if(SEL&&SEL.ativo)SEL.off();d.remove();document.removeEventListener('keydown',esc);},esc=ev=>{if(ev.key==='Escape'&&!document.getElementById('sfFv'))fecha();};
  d.onclick=ev=>{if(ev.target===d||ev.target.closest('.x')){fecha();return;}
    if(ev.target.closest('.es')){if(SEL.ativo)SEL.off();else{SEL.on();ev.target.closest('.es').textContent='✕ Cancelar';d.querySelector('.in').style.paddingBottom='150px';}return;}
    const r=ev.target.closest('[data-f]');if(!r||!big)return;if(SEL.ativo){SEL.toca(r);return;}
    const L2=fotosL(),k=L2.findIndex(f=>f.id===r.dataset.f),its=L2.map(itF);const im=r.querySelector('img');if(im)its[k].src=im.src;
    L2.forEach((f,j)=>{if(j!==k)pm(f.id).then(s=>{its[j].src=its[j].src||s;});});SF.fotoVer(its,k);};document.addEventListener('keydown',esc);document.body.append(d);
  if(mini){const fila=[...d.querySelectorAll('[data-m]')];const vai=async()=>{while(fila.length){const el=fila.shift();const s=await SF.miniArte(byId[el.dataset.m]||{},time,await pm(el.dataset.m));if(s&&el.isConnected)el.innerHTML='<img alt="" src="'+s+'">';}};vai();vai();vai();}
  return tot;};
SF.aoCss=()=>{if(document.getElementById('aoCss'))return;const st=document.createElement('style');st.id='aoCss';st.textContent=`
.aoT{position:fixed;inset:0;z-index:45;background:radial-gradient(ellipse at 50% 30%,#3a1660 0%,#181311 62%);color:#fff;display:flex;flex-direction:column;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(env(safe-area-inset-bottom,0px) + 12px)}
.aoT .aoTop{display:flex;justify-content:space-between;align-items:center;gap:8px}.aoT .aoTop img{height:34px}.aoT .aoTop b{font-weight:900;font-size:clamp(14px,2.4vw,22px);text-align:center;flex:1}
.aoT .aoMid{flex:1;display:flex;flex-direction:column;justify-content:center;gap:clamp(10px,2vh,22px);max-width:1100px;width:100%;margin:0 auto;padding:10px 0}
.aoT h1{font-size:clamp(26px,5vw,64px);line-height:1.1;margin:0;text-align:center;font-weight:900}.aoT h2{font-size:clamp(20px,3.4vw,40px);margin:0;text-align:center;font-weight:900}
.aoT .aoQ{font-size:clamp(22px,4vw,48px);font-weight:900;text-align:center;line-height:1.15}
.aoT .aoSub{text-align:center;color:#d9cfc9;font-weight:700;font-size:clamp(14px,2vw,22px)}
.aoT .aoOps{display:grid;grid-template-columns:1fr 1fr;gap:clamp(8px,1.4vw,16px)}
.aoT .aoOp{border:0;border-radius:18px;padding:clamp(14px,2.4vh,28px) 14px;font:900 clamp(17px,2.6vw,32px) Montserrat,system-ui,sans-serif;color:#fff;display:flex;align-items:center;gap:10px;text-align:left;min-height:clamp(70px,12vh,140px);cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.25)}
.aoT .aoOp i{font-style:normal;font-size:1.3em}.aoT .aoOp.off{opacity:.28}.aoT .aoOp.cert{outline:5px solid #fff;transform:scale(1.02)}.aoT .aoOp em{margin-left:auto;font-style:normal;font-size:.8em;background:rgba(0,0,0,.25);padding:2px 10px;border-radius:99px}
.aoT .aoTimer{font:900 clamp(40px,8vw,96px) Montserrat,system-ui,sans-serif;text-align:center;color:#ffd166;line-height:1}
.aoT .aoPl{display:grid;gap:8px}.aoT .aoPl div{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.09);border-radius:14px;padding:10px 14px;font-weight:800;font-size:clamp(16px,2.2vw,26px)}
.aoT .aoPl div.eu{outline:3px solid #fb6a03}.aoT .aoPl b{margin-left:auto;color:#ffd166}.aoT .aoPl small{color:#2fd36d;font-weight:900}
.aoT .aoPr{display:grid;gap:8px}.aoT .aoPr div{display:flex;justify-content:space-between;gap:10px;background:rgba(255,196,0,.14);border:2px solid rgba(255,196,0,.5);border-radius:14px;padding:10px 14px;font-weight:800;font-size:clamp(15px,2vw,24px)}.aoT .aoPr b{color:#ffd166;white-space:nowrap}
.aoT .aoBtns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.aoT .aoBtns button{font:900 clamp(15px,2vw,22px) Montserrat,system-ui,sans-serif;border:0;border-radius:14px;padding:.75em 1.2em;background:#fb6a03;color:#fff;cursor:pointer}.aoT .aoBtns button.gh{background:transparent;border:2px solid rgba(255,255,255,.4)}
.aoT .aoChips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.aoT .aoChips span{background:rgba(255,255,255,.12);border-radius:99px;padding:6px 14px;font-weight:800;font-size:clamp(14px,1.8vw,22px)}
.aoT .aoPod{display:flex;justify-content:center;align-items:flex-end;gap:clamp(8px,2vw,24px)}.aoT .aoPod div{text-align:center;display:grid;gap:6px;opacity:0;transform:translateY(30px);transition:all .8s}.aoT .aoPod div.vem{opacity:1;transform:none}
.aoT .aoPod i{font-style:normal;font-size:clamp(36px,6vw,80px)}.aoT .aoPod b{font-size:clamp(16px,2.6vw,32px)}.aoT .aoPod span{background:linear-gradient(#ffd166,#fb6a03);border-radius:14px 14px 0 0;width:clamp(80px,16vw,200px);display:flex;align-items:flex-start;justify-content:center;padding-top:8px;font:900 clamp(20px,3vw,40px) Montserrat;color:#181311}
.aoT .aoBar{height:12px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden}.aoT .aoBar i{display:block;height:100%;background:linear-gradient(90deg,#7a2cf0,#e5007e,#fb6a03);transition:width .9s linear}
.aoT .aoRod{text-align:center;font-weight:900;color:#fb6a03;font-size:15px}
.aoT .neve{position:fixed;top:-20px;pointer-events:none;animation:aoNeve linear forwards;font-size:22px;z-index:46}@keyframes aoNeve{to{transform:translateY(110vh) rotate(360deg)}}
@media (max-width:560px){.aoT .aoOps{grid-template-columns:1fr}}`;document.head.appendChild(st);};
SF.aoPlHtml=(L,max,eu,ult)=>'<div class="aoPl">'+L.slice(0,max||5).map(p=>'<div class="'+(p.u===eu?'eu':'')+'"><span>'+p.pos+'º</span><span>'+SF.boneco(p.u,p.n,null,30)+' '+SF.esc(p.n)+'</span>'+(ult&&p.ult?'<small>+'+p.ult+'</small>':'')+'<b>'+SF.num(p.pts)+'</b></div>').join('')+'</div>';
SF.aoPrHtml=L=>L.length?'<div class="aoPr">'+L.map(x=>'<div><span>'+x.t+(x.n?': <span style="color:#fff">'+SF.esc(x.n)+'</span>':'')+(x.x?' <small style="color:#d9cfc9">('+x.x+')</small>':'')+'</span><b>M$ '+SF.num(x.v)+'</b></div>').join('')+'</div>':'';
SF.aoNeve=()=>{for(let i=0;i<30;i++){const d=document.createElement('div');d.className='neve';d.textContent=['❄️','🎉','⭐','🎄','🦃'][i%5];d.style.left=Math.random()*100+'vw';d.style.animationDuration=(2+Math.random()*2.5)+'s';document.body.append(d);setTimeout(()=>d.remove(),5000);}};
SF.lePerguntas=txt=>{const B=String(txt||'').split(/\n\s*\n/).map(b=>b.split('\n').map(s=>s.trim()).filter(Boolean)).filter(b=>b.length>=3);
  return B.map(b=>{const p=b[0],ops=b.slice(1,5);const c=ops.findIndex(o=>o.startsWith('*'));return {p,o:ops.map(o=>o.replace(/^\*\s*/,'')),c};}).filter(q=>q.c>=0&&q.o.length>=2);};
/* imagem da disputa: upload (q.img), "-" = sem imagem, senão logo da marca escolhida */
SF.LOGO_ESCURO={nh:1};
SF.qzImg=q=>{if(!q)return null;if(q.img==='-')return null;if(q.img)return {src:q.img,foto:1};if(q.jg&&SF.JOGOS[q.jg])return {src:SF.BASE+SF.JOGOS[q.jg].img,foto:1};if(q.m&&q.m!=='time'&&q.m!=='jogo')return {src:SF.BASE+'quiz/logo/'+q.m+'.png',dark:!!SF.LOGO_ESCURO[q.m]};return null;};
SF.qzImgHtml=(q,tam)=>{const i=SF.qzImg(q);if(!i)return '';tam=tam||44;
  return '<span class="qzimg" style="flex:none;display:inline-grid;place-items:center;width:'+tam+'px;height:'+tam+'px;border-radius:'+Math.round(tam/4)+'px;overflow:hidden;background:'+(i.foto?'#0000':i.dark?'#241c19':'#fff')+';border:1px solid rgba(128,128,128,.25)"><img src="'+SF.esc(i.src)+'" alt="" style="width:100%;height:100%;object-fit:'+(i.foto?'cover':'contain')+';'+(i.foto?'':'padding:'+Math.round(tam/9)+'px;box-sizing:border-box')+'"></span>';};
SF.marcaCache={};
SF.marca=async id=>{if(SF.marcaCache[id])return SF.marcaCache[id];const base=(document.currentScript&&document.currentScript.src)||'';
  const r=await fetch(SF.BASE+'quiz/'+id+'.json');const j=await r.json();SF.marcaCache[id]=j;return j;};

/* tudo que conta ponto: fotos + faltas do check-in */
/* LOGIN: nome + 4 números = conta Firebase e-mail/senha (mesma conta em qualquer celular). e-mail sintético por time; gestor "zera" criando versão nova (rz) */
SF.slug=n=>SF.norm(n).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
SF.emailLogin=(c,lg,v)=>('cm-'+c+'-'+lg+(v?'.'+v:'')+'@champions-mendes.app').toLowerCase();
SF.senhaLogin=(c,pin)=>'cm'+pin+'#'+c;
SF.loginNome=async(c,n,pin)=>{const lg=SF.slug(n);if(!lg)throw {code:'nome'};
  let rz=null;try{rz=await SF.S.get(SF.R+'/rz/'+c+'/'+lg);}catch(e){}
  const v=rz&&rz.n||0,email=SF.emailLogin(c,lg,v),pass=SF.senhaLogin(c,pin),u0=SF.auth.currentUser;
  if(u0&&u0.isAnonymous){try{await u0.linkWithCredential(firebase.auth.EmailAuthProvider.credential(email,pass));return {uid:u0.uid,lg,novo:true,de:rz&&rz.u||null,dl:rz&&rz.l||'',ant:null};}
    catch(e){if(!/email-already-in-use|credential-already-in-use/.test(e.code||''))throw e;}}
  let ant=null;if(u0&&u0.isAnonymous){try{const t=await SF.S.get(SF.R+'/time/'+c+'/'+u0.uid);if(t){await SF.S.update(SF.R+'/time/'+c+'/'+u0.uid,{pj:lg});ant=u0.uid;}}catch(e){}}
  try{const r=await SF.auth.signInWithEmailAndPassword(email,pass);return {uid:r.user.uid,lg,novo:false,ant};}
  catch(e){if(!/wrong-password|invalid-credential|invalid-login|user-not-found/.test(e.code||''))throw e;
    /* ainda não existe login com esse nome (ex.: o gestor zerou os 4 números e o celular estava em outra conta): cria agora */
    try{const r=await SF.auth.createUserWithEmailAndPassword(email,pass);return {uid:r.user.uid,lg,novo:true,de:rz&&rz.u||null,dl:rz&&rz.l||'',ant};}
    catch(e2){if(/email-already-in-use/.test(e2.code||''))throw {code:'nome-em-uso'};throw e2;}}};
/* junta entradas: j = "esta entrada foi juntada em X" (gestor ou a própria pessoa ao entrar); de = conta nova depois de zerar os números */
SF.junta=(time,fotos,resp)=>{const T0=time||{},al={};
  for(const u in T0){const p=T0[u]||{};if(p.j&&p.j!==u)al[u]=p.j;if(p.de&&p.de!==u)al[p.de]=u;}
  const fim=u=>{let k=0;while(al[u]&&k++<10)u=al[u];return u;};for(const u in al)al[u]=fim(u);
  const tm={};for(const u in T0)if(!al[u]&&!/^pre-/.test(u))tm[u]=T0[u]; /* pre-<nome> = convidado pelo gestor que ainda não entrou (não conta em nada) */
  /* 17/12 (pedido do Áthila): respostas do "Quem é quem?" da conta antiga valem na nova (não pergunta de novo a quem já respondeu) */
  for(const u in al){const t=al[u],ve=(T0[u]||{}).eu;if(!tm[t]||!ve)continue;tm[t]=Object.assign({},tm[t],{eu:Object.assign({},ve,tm[t].eu||{})});}
  if(!Object.keys(al).length)return {time:tm,fotos:fotos||{},resp:resp||{},alias:al};
  const fo={};for(const id in (fotos||{})){const f=fotos[id];fo[id]=(al[f.u]||(f.as&&al[f.as]))?Object.assign({},f,al[f.u]?{u:al[f.u]}:{},f.as&&al[f.as]?{as:al[f.as]}:{}):f;}
  const rs={};for(const q in (resp||{})){rs[q]={};const R0=resp[q]||{};for(const u in R0){const t=al[u]||u;if(!rs[q][t]||(R0[u].st||0)<(rs[q][t].st||0))rs[q][t]=R0[u];}}
  return {time:tm,fotos:fo,resp:rs,alias:al};};
SF.tudo=(fotosObj,time,camp,T,resp)=>{SF.usaCamp(camp);const L=SF.calcula(fotosObj,camp);
  const A=L.filter(f=>SF.tipo(f)==='n'&&f.pts>0&&f.as&&f.as!==f.u).map(f=>({id:'as-'+f.id,u:f.as,t:f.t,tp:'a',pts:SF.ptsEm(camp,f.t).n,cli:f.cli,de:f.u,virtual:true}));
  const out=L.concat(A,SF.faltas(L,time,camp,T),SF.semVisita(L,time,camp,T),SF.quizItens(camp,resp,time,T)).sort((a,b)=>a.t-b.t);
  out.forEach(f=>{if(time&&time[f.u]&&SF.obs(time[f.u])){f.pts=0;f.bon=0;f.obs=true;}});return out;};
/* 🚗 visita do vendedor (pedido do Áthila 17/12): todo dia útil o vendedor registra visita (foto e/c/n/x) OU marca 🏠 home office OU 🏢 escritório.
   Sem nenhum dos três até 23h59 = −sv.p (100) automático, sem abono. camp.sv {on,p,ini} */
SF.sv=c=>{const v=Object.assign({on:false,p:100,ini:''},(c&&c.sv)||{});v.p=Number(v.p);if(!Number.isFinite(v.p))v.p=100;return v;};
SF.fazSv=p=>SF.papel(p)==='v'&&!SF.obs(p);
SF.diaVis=(lista,u,d)=>{let r=null;for(const f of lista){if(f.u!==u||SF.dia(f.t)!==d||f.st==='nao')continue;const tp=SF.tipo(f);if(tp==='e'||tp==='c'||tp==='n'||tp==='x'||SF.ehRg(tp))return 'vis';if(tp==='h'||tp==='o')r=tp;}return r;};
SF.semVisita=(lista,time,camp,T)=>{T=T||SF.agora();const V=SF.sv(camp);if(!V.on||!V.ini||!V.p)return [];const out=[],hoje=SF.dia(T);
  for(const u in (time||{})){if(!SF.fazSv(time[u]))continue;let d=V.ini;const ent=SF.dia(time[u].t||0);if(ent>d)d=ent;
    for(let i=0;i<400&&d<hoje;i++,d=SF.prox(d)){if(!SF.diaUtil(camp,d))continue;if(SF.diaVis(lista,u,d))continue;
      out.push({id:'sv-'+u+'-'+d,u,t:SF.ini(SF.prox(d))-1,tp:'v',pts:-V.p,virtual:true});}}
  return out;};
SF.mes=t=>SF.dia(t).slice(0,7);
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
SF.nomeMes=m=>MESES[Number(m.slice(5,7))-1]+(m.slice(0,4)!==SF.mes(SF.agora()).slice(0,4)?' de '+m.slice(0,4):'');
SF.ehAssist=p=>/assist/i.test(SF.norm(p&&p.l));
SF.metaVal=c=>Number(c&&c.meta)||1000;
/* tipos de foto desligados pelo gestor (17/12, pedido do Áthila: liga/desliga com 1 toque). camp.off = "n,x"; antes da regra nova, guarda em camp.pass como "off:n,x" */
SF.TIPOS_FOTO=[['c','Selfie no cliente'],['n','Cliente novo'],['x','Ponto extra']];
/* 19/12 (pedido do Áthila): acabou a selfie na fachada; fica só a "Selfie no cliente" (vale 1 vez por cliente por dia; no desafio com bônus vale repetida). Fotos antigas de fachada continuam valendo. */
SF.SEM_FACHADA=true;
SF.tpOff=c=>{const v=c?(c.off!=null?String(c.off):(/^off:/.test(c.pass||'')?String(c.pass).slice(4):'')):'';const o=new Set(v.split(',').filter(Boolean));if(SF.SEM_FACHADA)o.add('e');for(const k of ['c','n','x'])if(SF.rb(c,k).x)o.add(k);return o;};
SF.premioAssist=c=>(c&&c.pass)||'100,00 MENDESCOIN';
/* meta do time no mês: soma dos pontos de vendas e promotores (assistentes não contam) */
SF.metaMes=(lista,time,m)=>lista.reduce((s,f)=>s+(SF.mes(f.t)===m&&!SF.ehAssist((time||{})[f.u])?f.pts:0),0);
SF.metasBatidas=(lista,time,camp)=>{const ms=[...new Set(lista.map(f=>SF.mes(f.t)))].filter(m=>m<SF.mes(SF.agora())).sort().reverse();
  return ms.map(m=>({m,pts:SF.metaMes(lista,time,m)})).filter(x=>x.pts>=SF.metaVal(camp));};
SF.FRASES=['Mandou bem! Cliente visitado é cliente lembrado. 💪','Isso é presença! O time agradece. 🙌','Foto no cliente, ponto no bolso! 📸','Visita registrada. Bora para a próxima! 🚀',
  'Quem é visto, é lembrado. Parabéns! ⭐','Relacionamento é tudo. Continue assim! 🤝','Mais uma! O ranking sentiu essa. 🔥','Que visita! Você está fazendo a diferença. 👏'];
SF.FRASES_C=['Selfie no cliente: pontos garantidos. Você é fera! 🤝🔥','Cliente do lado, pontos em dobro! 🏆','Isso é parceria de verdade. Parabéns! 💥'];
SF.frase=tp=>{const L=tp==='c'?SF.FRASES_C.concat(SF.FRASES):SF.FRASES;return L[Math.floor(Math.random()*L.length)];};

/* ---------- metadados da foto (EXIF): data/hora em que foi tirada e GPS, quando o celular grava ---------- */
SF.exif=async file=>{try{const buf=await file.slice(0,262144).arrayBuffer();const v=new DataView(buf);if(v.getUint16(0)!==0xFFD8)return null;
  let o=2;while(o+4<v.byteLength){const m=v.getUint16(o);if((m&0xFF00)!==0xFF00)break;const len=v.getUint16(o+2);
    if(m===0xFFE1&&v.getUint32(o+4)===0x45786966){const T=o+10;const le=v.getUint16(T)===0x4949;const u16=x=>v.getUint16(x,le),u32=x=>v.getUint32(x,le);
      const ifd=(off,cb)=>{const p=T+off;const n=u16(p);for(let i=0;i<n;i++){const e=p+2+i*12;cb(u16(e),u16(e+2),u32(e+4),e+8);}};
      const str=(vo,c)=>{let s='';for(let i=0;i<c-1;i++)s+=String.fromCharCode(v.getUint8(T+vo+i));return s;};
      const rat=(vo,c)=>{const r=[];for(let i=0;i<c;i++){const a=u32(T+vo+i*8),b=u32(T+vo+i*8+4);r.push(b?a/b:0);}return r;};
      const out={};let exifP=0,gpsP=0;
      ifd(u32(T+4),(tag,ty,c,vp)=>{if(tag===0x8769)exifP=u32(vp);if(tag===0x8825)gpsP=u32(vp);if(tag===0x0132&&!out.dt)out.dt=str(u32(vp),c);});
      if(exifP)ifd(exifP,(tag,ty,c,vp)=>{if(tag===0x9003||(tag===0x9004&&!out.dto))out.dto=str(u32(vp),c);});
      if(gpsP){const g={};ifd(gpsP,(tag,ty,c,vp)=>{if(tag===1||tag===3)g[tag]=String.fromCharCode(v.getUint8(vp));if(tag===2||tag===4)g[tag]=rat(u32(vp),3);});
        if(g[2]&&g[4]){const dms=a=>a[0]+a[1]/60+a[2]/3600;out.la=+(dms(g[2])*(g[1]==='S'?-1:1)).toFixed(5);out.lo=+(dms(g[4])*(g[3]==='W'?-1:1)).toFixed(5);if(!out.la&&!out.lo){delete out.la;delete out.lo;}}}
      const d=(out.dto||out.dt||'').match(/^(\d{4}):(\d{2}):(\d{2})(?: (\d{2}):(\d{2}):(\d{2}))?/);if(d){out.dia=d[1]+'-'+d[2]+'-'+d[3];if(d[4])out.ts=new Date(+d[1],d[2]-1,+d[3],+d[4],+d[5],+d[6]).getTime();}
      return out;}
    o+=2+len;}
  return {};}catch(e){return null;}};
/* a foto é de hoje? (pelos metadados; sem metadados, pela data do arquivo) */
SF.checaFoto=async file=>{const ex=await SF.exif(file);const hoje=SF.dia(SF.agora());const d=new Date();const hojeLocal=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  if(ex&&ex.dia&&ex.dia!==hoje&&ex.dia!==hojeLocal)return {ok:false,msg:'FOTO FORA DO PRAZO para envio! Essa foto é de '+SF.fmtD(ex.dia)+'. Só vale foto de hoje, tirada na hora.',ex};
  if(ex&&ex.ts&&Date.now()-ex.ts>SF.MAX_IDADE)return {ok:false,msg:SF.FORA,ex};
  if(!SF.ehDaHora(file))return {ok:false,msg:SF.FORA,ex};
  return {ok:true,ex};};

/* ---------- METAS DE GRUPO (placar do time, separado do ranking individual) ----------
   camp.grp = {on, ini 'AAAA-MM-DD', vis (perda por dia sem visita), dias (dias úteis seguidos), reu (check-in da semana +/-), meta (pontos do time na semana), pv (M$ para a conta do time)}
   gx/<time> = {abn:{id:{u,de,ate,m}} (abonos), cx:{id:{t,v,d}} (usos da conta do time)} */
SF.GRP_DEF={on:true,ini:'2026-12-14',vis:300,dias:2,reu:300,rf:100,meta:500,mm:2000,pv:500};
/* meta SEMANAL do time desligada por decisão dele (11/12): prêmio só pela meta do mês. Para religar: SF.GRP_SEMANA=true */
SF.GRP_SEMANA=false;
SF.grp=c=>{const g=Object.assign({},SF.GRP_DEF,(c&&c.grp)||{});['vis','dias','reu','rf','meta','mm','pv'].forEach(k=>{g[k]=Number(g[k]);if(!Number.isFinite(g[k]))g[k]=SF.GRP_DEF[k];});if(!SF.GRP_SEMANA)g.meta=0;if(SF.SEM_PERDA){g.rf=0;g.vis=0;}return g;};
SF.moeda=v=>'M$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
/* função "Teste (não pontua)": vê tudo como jogador, mas nada conta (ranking, metas, disputas, check-in, visitas) */
SF.obs=p=>/^teste/.test(SF.norm(p&&p.l));
SF.papel=p=>{const l=SF.norm(p&&p.l);return /televend/.test(l)?'tv':/vend/.test(l)?'v':/promot/.test(l)?'p':/assist/.test(l)?'a':'o';};
SF.GRP_VIS={v:1,p:1};SF.GRP_REU={v:1,a:1};
/* check-in da reunião (individual e de grupo): só Vendas e Assistentes. Promotor, gerência e outros não fazem */
SF.fazReu=p=>!!SF.GRP_REU[SF.papel(p)]&&!SF.obs(p);
SF.feriados=c=>String(SF.reu(c).sem||'').split(',').map(s=>s.trim()).filter(Boolean);
SF.diaSem=d=>new Date(SF.ini(d)+12*3600e3).getUTCDay();
SF.diaUtil=(c,d)=>{const n=SF.diaSem(d);return n>=1&&n<=5&&!SF.feriados(c).includes(d);};
SF.prox=d=>SF.dia(SF.ini(d)+30*3600e3);
SF.NOME_DIA=['dom','seg','ter','qua','qui','sex','sáb'];
SF.fmtDia=d=>SF.NOME_DIA[SF.diaSem(d)]+' '+SF.fmtD(d);
SF.abonado=(gx,u,d)=>Object.values((gx&&gx.abn)||{}).some(a=>a&&a.u===u&&d>=a.de&&d<=a.ate);
/* todos os ganhos e perdas de grupo desde o início + quem está pendente hoje */
SF.grupoEventos=(lista,time,camp,gx,T)=>{T=T||SF.agora();time=time||{};const G=SF.grp(camp),ev=[],pend={vis:[],reu:[],reuAte:0};
  if(!G.on||!G.ini)return {ev,pend};const hoje=SF.dia(T);if(hoje<G.ini)return {ev,pend};
  const nome=u=>(time[u]||{}).n||'Alguém';
  /* visitas: Vendas e Promotor; N dias úteis seguidos sem visita = perde G.vis por dia, até voltar a registrar */
  const vis={};for(const f of lista){if(!f.virtual&&f.st!=='nao'&&'ecnx'.includes(SF.tipo(f)))vis[f.u+'|'+SF.dia(f.t)]=1;}
  for(const u in time){if(!SF.GRP_VIS[SF.papel(time[u])])continue;let d=SF.prox(SF.dia(time[u].t||0));if(d<G.ini)d=G.ini;let st=0;
    for(let i=0;i<500&&d<hoje;i++,d=SF.prox(d)){if(!SF.diaUtil(camp,d)||SF.abonado(gx,u,d))continue;
      if(vis[u+'|'+d]){st=0;continue;}st++;
      if(st>=G.dias&&G.vis)ev.push({t:SF.ini(SF.prox(d))-1,d,pts:-G.vis,k:'vis',u,txt:nome(u)+' ficou '+st+' dias úteis sem registrar visita'});}
    if(d===hoje&&SF.diaUtil(camp,hoje)&&!SF.abonado(gx,u,hoje)&&!vis[u+'|'+hoje]&&st+1>=G.dias&&G.vis)pend.vis.push(u);}
  /* check-in da reunião: Vendas e Assistentes; cada dia em que alguém faltou/atrasou = −G.rf (1 vez por dia); semana inteira com todos no horário = +G.reu */
  const R0=SF.reu(camp);
  if(R0.on&&(G.reu||G.rf)){const ok={};for(const f of lista){if(SF.tipo(f)==='r'&&(f.pts>0||f.reuOk))ok[f.u+'|'+SF.dia(f.t)]=1;}
    const ini=R0.ini&&R0.ini>G.ini?R0.ini:G.ini;
    for(let w=SF.semana(SF.ini(ini)+12*3600e3);w<=SF.semana(T);w=SF.dia(SF.fimSem(w)+12*3600e3)){
      const falta=[];let cont=0,todos=true,ult=0;
      for(let k=0;k<7;k++){const d=SF.dia(SF.ini(w)+k*864e5+12*3600e3);if(d<ini||!SF.ehDiaReu(camp,d))continue;const fe=SF.reuFecha(camp,d);
        const quem=Object.keys(time).filter(u=>{if(!SF.GRP_REU[SF.papel(time[u])])return false;const ent=SF.dia(time[u].t||0);if(ent>d)return false;if(ent===d&&(time[u].t||0)>SF.reuAbre(camp,d))return false;return !SF.abonado(gx,u,d);});
        if(T<fe){todos=false;if(d===hoje){pend.reu=quem.filter(u=>!ok[u+'|'+d]);pend.reuAte=fe;}continue;}
        ult=fe;for(const u of quem){if(ok[u+'|'+d])cont++;else falta.push({u,d});}}
      if(falta.length){if(G.rf)[...new Set(falta.map(x=>x.d))].forEach(d=>{const F=falta.filter(x=>x.d===d);
          ev.push({t:SF.reuFecha(camp,d),d,pts:-G.rf,k:'reu',u:F[0].u,txt:'Check-in da reunião: '+F.map(x=>nome(x.u)).join(', ')+' não '+(F.length>1?'fizeram':'fez')+' no horário'});});}
      else if(G.reu&&todos&&cont&&ult)ev.push({t:ult,d:SF.dia(ult),pts:G.reu,k:'reu',txt:'Todo mundo fez o check-in da reunião na semana'});}}
  ev.sort((a,b)=>a.t-b.t);return {ev,pend};};
/* placar do time na semana w = pontos de todas as pessoas + ganhos e perdas de grupo */
SF.placarTime=(lista,time,camp,gx,w,T,GE)=>{T=T||SF.agora();time=time||{};const G=SF.grp(camp);GE=GE||SF.grupoEventos(lista,time,camp,gx,T);
  const doTime=f=>time[f.u]&&SF.semana(f.t)===w;const soma=lista.reduce((s,f)=>s+(doTime(f)?(f.pts||0):0),0);
  const ev=GE.ev.filter(e=>SF.semana(e.t)===w);const ganho=ev.reduce((s,e)=>s+(e.pts>0?e.pts:0),0),perda=ev.reduce((s,e)=>s+(e.pts<0?e.pts:0),0);
  const total=soma+ganho+perda;const conta=G.on&&w>=SF.semana(SF.ini(G.ini)+12*3600e3);
  const dias=[];const fim=SF.dia(Math.min(T,SF.fimSem(w)-1));
  for(let d=w;d<=fim;d=SF.prox(d)){const pp=lista.reduce((s,f)=>s+(time[f.u]&&SF.dia(f.t)===d?(f.pts||0):0),0);const e=ev.filter(x=>SF.dia(x.t)===d);if(pp||e.length)dias.push({d,pp,ev:e,tot:pp+e.reduce((s,x)=>s+x.pts,0)});}
  return {w,soma,ganho,perda,total,meta:G.meta,pv:G.pv,bateu:G.meta>0&&total>=G.meta,fechada:T>=SF.fimSem(w),conta,dias:dias.reverse(),ev};};
/* conta do time: M$ das semanas fechadas com meta batida − usos registrados pelo gestor */
/* prêmio do time é MENSAL: M$ pv uma vez por mês se (a) bater G.meta em TODAS as semanas do mês ou (b) somar G.mm pontos no mês.
   A semana entra no mês onde cai a quinta-feira dela (onde está a maior parte dos dias). O total do mês conta dia a dia (do dia 1 ao último dia). */
SF.semMes=w=>SF.mes(SF.ini(w)+3*864e5+12*3600e3);
SF.fimMes=m=>{const [y,mo]=m.split('-').map(Number);return Date.parse((mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0'))+'-01T00:00:00-03:00');};
SF.mesTime=(lista,time,camp,gx,m,T,GE)=>{T=T||SF.agora();time=time||{};const G=SF.grp(camp);GE=GE||SF.grupoEventos(lista,time,camp,gx,T);
  const w0=SF.semana(SF.ini(G.ini)+12*3600e3),ws=[];
  for(let w=SF.semana(SF.ini(m+'-01')+12*3600e3-7*864e5);SF.ini(w)<SF.fimMes(m)+7*864e5;w=SF.addSem(w,1)){if(w>=w0&&SF.semMes(w)===m)ws.push(SF.placarTime(lista,time,camp,gx,w,T,GE));}
  const ok=d=>SF.mes(SF.ini(d)+12*3600e3)===m&&d>=G.ini;
  const total=lista.reduce((s,f)=>s+(time[f.u]&&ok(SF.dia(f.t))?(f.pts||0):0),0)+GE.ev.reduce((s,e)=>s+(ok(SF.dia(e.t))?e.pts:0),0);
  const sOk=ws.filter(x=>x.fechada&&x.bateu).length,todas=G.meta>0&&ws.length>0&&ws.every(x=>x.fechada&&x.bateu),algumaPerdida=G.meta>0&&ws.some(x=>x.fechada&&!x.bateu);
  const fim=Math.max(SF.fimMes(m),ws.length?SF.fimSem(ws[ws.length-1].w):0);
  return {m,ws,nW:ws.length,sOk,todas,algumaPerdida,total,mm:G.mm,meta:G.meta,pv:G.pv,bateuMes:total>=G.mm,ganhou:todas||total>=G.mm,fechado:T>=fim,como:todas?'semanas':total>=G.mm?'mes':''};};
/* conta do time: M$ dos meses fechados com o prêmio − usos registrados pelo gestor */
SF.contaTime=(lista,time,camp,gx,T)=>{T=T||SF.agora();const G=SF.grp(camp);const ent=[];
  if(G.on&&G.ini){const GE=SF.grupoEventos(lista,time,camp,gx,T);
    for(let m=SF.mes(SF.ini(G.ini)+12*3600e3);SF.fimMes(m)<=T;m=SF.mes(SF.fimMes(m)+12*3600e3)){const M=SF.mesTime(lista,time,camp,gx,m,T,GE);if(M.fechado&&M.ganhou)ent.push({m,v:G.pv,pts:M.total,como:M.como,sOk:M.sOk,nW:M.nW});}}
  const sai=Object.keys((gx&&gx.cx)||{}).map(id=>Object.assign({id},gx.cx[id])).sort((a,b)=>b.t-a.t);
  const saldo=ent.reduce((s,x)=>s+x.v,0)-sai.reduce((s,x)=>s+(Number(x.v)||0),0);return {ent:ent.reverse(),sai,saldo};};
/* frase do progresso do mês */
SF.txtMes=M=>!(M.meta>0)?'Somando <b>'+SF.num(M.mm)+' pontos no mês</b>, <b>'+SF.moeda(M.pv)+'</b> vão para a conta do time. Faltam '+SF.num(Math.max(0,M.mm-M.total))+'.':'Prêmio do mês ('+SF.moeda(M.pv)+' na conta do time, 1 por mês): bater '+SF.num(M.meta)+' em todas as semanas do mês ('+M.sOk+' de '+M.nW+' batidas'+(M.algumaPerdida?', uma já ficou abaixo':'')+') <b>ou</b> somar '+SF.num(M.mm)+' no mês ('+SF.num(M.total)+' até agora).';
SF.sinal=n=>(n>0?'+':n<0?'−':'')+SF.num(Math.abs(n));
SF.extratoHtml=P=>{const cor=n=>n>0?'var(--ok)':n<0?'var(--bad)':'var(--muted)';
  const L=(ic,tx,n)=>'<div style="display:grid;grid-template-columns:26px 1fr auto;gap:8px;align-items:start;padding:6px 0;border-top:1px solid var(--line)"><span>'+ic+'</span><span style="min-width:0;overflow-wrap:anywhere">'+tx+'</span><b style="color:'+cor(n)+';white-space:nowrap">'+SF.sinal(n)+'</b></div>';
  let h='<div style="display:grid;gap:2px;background:var(--card2);border-radius:14px;padding:10px 12px;margin:6px 0">'+'<b style="padding-bottom:4px">Semana '+SF.fmtSem(P.w)+(P.fechada?'':' (até agora)')+'</b>'+
    L('👥','Pontos das pessoas',P.soma)+L('✅','Ganhos de grupo',P.ganho)+L('❌','Perdas de grupo',P.perda)+
    '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;padding:8px 0 0;border-top:2px solid var(--line);font-weight:900"><span>🤝 Placar do time</span><span style="white-space:nowrap">'+SF.num(P.total)+(P.meta>0?' / '+SF.num(P.meta):'')+'</span></div></div>';
  if(!P.dias.length)return h+'<p class="sub">Nada nesta semana ainda.</p>';
  for(const D of P.dias){h+='<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px;font-weight:900"><span>'+SF.fmtDia(D.d)+'</span><span style="color:'+cor(D.tot)+';white-space:nowrap">'+SF.sinal(D.tot)+'</span></div>'+
    (D.pp?L('👥','Pontos das pessoas no dia',D.pp):'')+D.ev.map(e=>L(e.pts>0?'✅':e.k==='vis'?'🚶':'⏰',SF.esc(e.txt),e.pts)).join('')+'</div>';}
  return h;};
/* placar de um período: w = semana 'AAAA-MM-DD' (padrão), ou {dia:'AAAA-MM-DD'} ou {mes:'AAAA-MM'} */
SF.quinzena=t=>{const d=SF.dia(t);return d.slice(0,7)+(Number(d.slice(8))<=15?'-1':'-2');};
SF.nomeQuinz=q=>(q.endsWith('-1')?'1ª':'2ª')+' quinzena de '+SF.nomeMes(q.slice(0,7));
SF.noPeriodo=(t,w)=>typeof w==='string'?SF.semana(t)===w:w.ini!=null?t>=w.ini&&t<w.fim:w.dia?SF.dia(t)===w.dia:w.q?SF.quinzena(t)===w.q:SF.mes(t)===w.mes;
SF.placar=(lista,time,w)=>{time=time||{};const P={};
  for(const f of lista){if(!SF.noPeriodo(f.t,w))continue;const p=P[f.u]||(P[f.u]={u:f.u,pts:0,fotos:0,com:0,bon:0,reu:0,falta:0,novo:0,extra:0,ult:0});
    if(f.tp==='f'){p.pts+=f.pts;p.falta++;continue;}
    if(f.tp==='v'){p.pts+=f.pts;p.sv=(p.sv||0)+1;continue;}
    if(f.tp==='a'){p.pts+=f.pts;p.novo++;p.ult=Math.max(p.ult,f.t);continue;}
    if(f.tp==='qa'){p.pts+=f.pts;p.aus=(p.aus||0)+1;continue;}
    if(f.tp==='q'||f.tp==='qb'){p.pts+=f.pts;p.quiz=(p.quiz||0)+(f.tp==='q'?1:0);p.ult=Math.max(p.ult,f.t);continue;}
    if(f.pts>0){p.pts+=f.pts;const ty=SF.tipo(f);if(ty==='r')p.reu++;else if(ty==='n')p.novo++;else if(ty==='x')p.extra++;else{p.fotos++;if(SF.tipo(f)==='c')p.com++;}p.bon+=f.bon||0;p.ult=Math.max(p.ult,f.t);}}
  const L=Object.values(P).filter(p=>p.pts!==0&&time[p.u]&&!SF.obs(time[p.u])).map(p=>Object.assign(p,{n:time[p.u].n,l:time[p.u].l||''}));
  L.sort((a,b)=>b.pts-a.pts||(a.ult||9e15)-(b.ult||9e15)||String(a.n).localeCompare(b.n));
  let pos=0,prev=null;L.forEach((x,i)=>{if(x.pts!==prev){pos=i+1;prev=x.pts;}x.pos=pos;});
  return L;};
SF.descr=p=>[p.sv?'🚗 '+p.sv+' dia'+(p.sv>1?'s':'')+' sem visita':'',p.aus?'🚫 '+p.aus+' disputa'+(p.aus>1?'s':'')+' sem jogar':'',p.quiz?'🧠 '+p.quiz+' disputa'+(p.quiz>1?'s':''):'',p.novo?'🆕 '+p.novo+' cliente'+(p.novo>1?'s':'')+' novo'+(p.novo>1?'s':''):'',p.extra?'📍 '+p.extra+' ponto'+(p.extra>1?'s':'')+' extra':'',p.fotos?p.fotos+' foto'+(p.fotos>1?'s':''):'',p.com?p.com+' com cliente':'',p.reu?'⏰ '+p.reu+' check-in':'',p.falta?'❌ '+p.falta+' falta':''].filter(Boolean).join(' · ');
/* campeões das semanas já apuradas (a mais nova primeiro). Empate: quem chegou primeiro na pontuação. */
SF.campeoes=(lista,time,T)=>{T=T||SF.agora();const ws=[...new Set(lista.map(f=>SF.semana(f.t)))].filter(w=>SF.fechada(w,T)).sort().reverse();
  return ws.map(w=>{const p=SF.placar(lista,time,w).filter(x=>x.pts>0);return p.length?{w,c:p[0],seg:p[1]||null}:null;}).filter(Boolean);};

/* ---------- foto: só da câmera, na hora ---------- */
SF.MAX_IDADE=15*60e3; // foto tirada há mais de 15 min não pode mais ser enviada
SF.FORA='FOTO FORA DO PRAZO para envio! Só vale foto tirada nos últimos 15 minutos.';
SF.ehDaHora=file=>!file.lastModified||Math.abs(Date.now()-file.lastModified)<SF.MAX_IDADE;
SF.comprimir=(file,maxL,lim,q0)=>new Promise((ok,no)=>{
  const url=URL.createObjectURL(file);const im=new Image();
  im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,maxL/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
    URL.revokeObjectURL(url);let q=q0||.7,out=cv.toDataURL('image/jpeg',q);while(out.length>lim&&q>.2){q-=.08;out=cv.toDataURL('image/jpeg',q);}
    if(out.length>lim){no(new Error('A foto ficou pesada demais. Tente de novo.'));return;}ok(out);};
  im.onerror=()=>{URL.revokeObjectURL(url);no(new Error('Não consegui abrir a foto. Tente de novo.'));};
  im.src=url;});
/* 17/12 (erro do Ramon, Android): lê a foto UMA vez, logo que ela chega (o Android às vezes perde o acesso ao arquivo depois),
   decodifica uma vez só (menos memória) e tira dela a foto (960 px) e a miniatura (240 px). */
SF._jpeg=(cv,lim,q)=>{let out=cv.toDataURL('image/jpeg',q);while(out.length>lim&&q>.2){q-=.08;out=cv.toDataURL('image/jpeg',q);}if(out.length>lim)throw new Error('A foto ficou pesada demais. Tente de novo.');return out;};
SF._decod=async blob=>{if(window.createImageBitmap){try{return await createImageBitmap(blob);}catch(e){}}
  return await new Promise((ok,no)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{ok(im);setTimeout(()=>URL.revokeObjectURL(u),1000);};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('Não consegui abrir a foto. Tire de novo, por favor.'));};im.src=u;});};
SF.prepara=async(file,q)=>{let blob=file;try{const buf=await file.arrayBuffer();blob=new Blob([buf],{type:file.type||'image/jpeg'});}catch(e){}
  let im;try{im=await SF._decod(blob);}catch(e){await new Promise(r=>setTimeout(r,400));im=await SF._decod(blob);}
  const W0=im.naturalWidth||im.width,H0=im.naturalHeight||im.height,mk=(maxL)=>{const k=Math.min(1,maxL/Math.max(W0,H0)),w=Math.round(W0*k),h=Math.round(H0*k);const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);return [cv,x,w,h];};
  const [cv,x,w,h]=mk(960);x.drawImage(im,0,0,w,h);if(im.close)try{im.close();}catch(e){}
  const img=SF._jpeg(cv,200000,q||.72);const k2=Math.min(1,240/Math.max(w,h)),c2=document.createElement('canvas');c2.width=Math.round(w*k2);c2.height=Math.round(h*k2);c2.getContext('2d').drawImage(cv,0,0,c2.width,c2.height);
  const mi=SF._jpeg(c2,24000,.6);cv.width=cv.height=0;return {img,mi};};
SF.geoErro=0; // 1 = negou a localização, 2 = sem sinal, 3 = demorou, 9 = celular sem GPS
SF.local=()=>new Promise(ok=>{if(!navigator.geolocation){SF.geoErro=9;ok(null);return;}let feito=false;const fim=(v,e)=>{if(!feito){feito=true;SF.geoErro=v?0:(e||3);ok(v);}};
  setTimeout(()=>fim(null,3),9000);
  navigator.geolocation.getCurrentPosition(p=>fim({la:+p.coords.latitude.toFixed(5),lo:+p.coords.longitude.toFixed(5),ac:Math.round(p.coords.accuracy||0)}),e=>fim(null,(e&&e.code)||2),{enableHighAccuracy:true,timeout:8500,maximumAge:120000});});
SF.GEO_AJUDA='<b>📍 A foto só vale com a localização liberada.</b><br><b>iPhone:</b> Ajustes › Privacidade e Segurança › Serviços de Localização (ligado) › Safari (ou Chrome) › <b>Durante o Uso</b>. Depois volte e atualize a página.<br><b>Android:</b> toque no cadeado ao lado do endereço › Permissões › <b>Localização › Permitir</b>. Confira também se a Localização do celular está ligada.';
SF.mapa=f=>'https://www.google.com/maps?q='+f.la+','+f.lo;
SF.titulo=c=>(c&&c.tit)||(SF.NOME+(c&&c.nome?' · '+c.nome:''));
SF.premio=c=>(c&&c.premio)||SF.PREMIO;

/* ---------- Firebase ou demonstração ---------- */
function js(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Sem internet'));document.head.appendChild(s);});}
async function carregaFirebase(){if(window.firebase&&firebase.database)return;
  const b='https://www.gstatic.com/firebasejs/'+FB_VER+'/';await js(b+'firebase-app-compat.js');await Promise.all([js(b+'firebase-auth-compat.js'),js(b+'firebase-database-compat.js')]);}
function fbStore(){const db=firebase.database();try{db.ref('.info/serverTimeOffset').on('value',x=>{SF.srvOff=Number(x.val())||0;});}catch(e){}return {
  get:p=>db.ref(p).once('value').then(s=>{const v=s.val();try{offRegistra(p,v);}catch(e){}return v;}),
  /* deixa o caminho "ouvido": o SDK guarda os dados no aparelho e as próximas leituras só baixam o que mudou (antes cada leitura baixava tudo de novo) */
  segue:p=>{SEG=SEG||{};if(SEG[p])return;SEG[p]=1;try{db.ref(p).on('value',()=>{},()=>{delete SEG[p];});}catch(e){delete SEG[p];}},
  update:(p,o)=>db.ref(p).update(o),
  set:(p,v)=>db.ref(p).set(v),
  remove:p=>db.ref(p).remove(),
  chave:()=>db.ref().push().key,
  ts:()=>firebase.database.ServerValue.TIMESTAMP};}
const DKEY='amd-selfie-demo';
let SEG=null;
function demoStore(){let tree;try{tree=JSON.parse(localStorage.getItem(DKEY)||'null');}catch(e){}if(!tree)tree={};
  const save=()=>{try{localStorage.setItem(DKEY,JSON.stringify(tree));}catch(e){console.warn('demo: sem espaço',e);}};
  const parts=p=>String(p).split('/').filter(Boolean);
  const get=p=>{let o=tree;for(const k of parts(p)){if(o==null||typeof o!=='object')return null;o=o[k];}return o===undefined?null:JSON.parse(JSON.stringify(o));};
  const set=(p,v)=>{const ks=parts(p);let o=tree;for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null||typeof o[ks[i]]!=='object')o[ks[i]]={};o=o[ks[i]];}
    if(v===null||v===undefined)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=JSON.parse(JSON.stringify(v));};
  let n=0;const fx=v=>v&&typeof v==='object'?(v.__ts?SF.agora():Object.fromEntries(Object.entries(v).map(([a,b])=>[a,fx(b)]))):v;
  return {segue:()=>{},get:async p=>get(p),update:async(p,o)=>{for(const k in o)set(p+'/'+k,fx(o[k]));save();},set:async(p,v)=>{set(p,fx(v));save();},remove:async p=>{set(p,null);save();},
    chave:()=>'d'+Date.now().toString(36)+(n++),ts:()=>({__ts:1}),reset:()=>{tree={};save();}};}
function fotoFalsa(txt,cor,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,cor);g.addColorStop(1,'#181311');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#fff';x.textAlign='center';x.font='bold '+Math.round(w/9)+'px sans-serif';x.fillText('📸',w/2,h*.42);
  x.font='bold '+Math.round(w/16)+'px sans-serif';txt.split('\n').forEach((l,i)=>x.fillText(l,w/2,h*.6+i*w/13));return cv.toDataURL('image/jpeg',.6);}
async function semeiaDemo(S){if(await S.get(R+'/camp/demo'))return;
  await S.set(R+'/camp/demo',{nome:'Empresa Exemplo',tit:'Champions Mendes · Empresa Exemplo',reu:{on:true,h:'08:10',tol:6,ab:0,dias:'12345',p:5,ini:SF.addSem(SF.semana(SF.agora()),-1),sem:''},grp:{on:true,ini:SF.addSem(SF.semana(SF.agora()),-1),meta:500,pv:500,reu:300,dias:2,vis:300},premio:SF.PREMIO,ativo:true,t:Date.now()});
  await S.set(R+'/tcod/demo','1234');await S.set(R+'/idx/1234','demo');await S.set(R+'/cod/demo','DEMO2026');
  const gente=[['Ana Paula','Vendas'],['Bruno','Vendas'],['Carla','Vendas'],['Diego','Promotor'],['Elaine','Assistente']];
  const clis=[['Loja do Zé','Loja'],['Atacadão Central','Atacado'],['Metalúrgica Forte','Indústria'],['Casa & Obra','Loja'],['Distribuidora Norte','Distribuidor'],['Mercadão Sul','Atacado']];
  const cores=['#7a2cf0','#fb6a03','#e5007e','#139a4c','#1565c0'];
  const T=SF.agora(),w=SF.semana(T),wp=SF.addSem(w,-1);
  const plano=[[wp,[[0,'c'],[0,'e'],[1,'c'],[1,'c'],[2,'e'],[3,'c'],[4,'e'],[4,'e'],[1,'e']]],[w,[[0,'c'],[1,'e'],[2,'c'],[3,'e'],[0,'e'],[4,'c']]]];
  for(let i=0;i<gente.length;i++)await S.set(R+'/time/demo/ex'+i,{n:gente[i][0]+' (exemplo)',l:gente[i][1],k:'1234',t:Date.now()});
  let k=0;for(const [sem,lista] of plano){for(const [p,tp] of lista){const c=clis[k%clis.length];
      const t=Math.min(T-3600e3,SF.ini(sem)+(9+k%8)*3600e3+Math.floor(k/2)*864e5*0.9);const id='ex'+(k++);
      await S.set(R+'/fotos/demo/'+id,{u:'ex'+p,t,tp,cli:c[0],cat:c[1],la:-3.73+k/1000,lo:-38.52+k/1000,ac:12});
      const txt=(tp==='c'?'Com o cliente\n':'Na frente da\n')+c[0];
      await S.set(R+'/mini/demo/'+id,fotoFalsa(txt,cores[p],180,240));await S.set(R+'/img/demo/'+id,fotoFalsa(txt,cores[p],540,720));}}
  const hoje=SF.dia(T);for(let k2=0;k2<10;k2++){const d=SF.dia(T-k2*864e5);if(!SF.ehDiaReu({reu:{dias:'12345'}},d))continue;
    for(let i=0;i<gente.length;i++){if((i+k2)%3===0)continue;const t=SF.reuHora({reu:{h:'08:10'}},d)-(5-i)*60e3;if(t>T)continue;const id='rx'+k2+'-'+i;
      await S.set(R+'/fotos/demo/'+id,{u:'ex'+i,t,tp:'r'});await S.set(R+'/mini/demo/'+id,fotoFalsa('Print da\nreunião',cores[i],180,240));}}
  await S.set(R+'/fotos/demo/nv1',{u:'ex1',t:T-5*3600e3,tp:'n',cli:'Ferragens Nova Era',cat:'Loja',as:'ex4',st:'ok'});await S.set(R+'/mini/demo/nv1',fotoFalsa('Cliente novo\nNova Era',cores[1],180,240));
  try{const mk=await SF.marca('3m');const Q=SF.geraQuiz(mk,5,777);await S.set(R+'/camp/demo/qz/dq1',{tit:'Quem conhece a 3M?',m:'3m',n:5,p:10,ini:T-600e3,fim:T+3*3600e3,qs:JSON.stringify(Q)});
    const Q2=[{p:'Qual o prazo para lançar o pedido de um cliente novo?',o:['24 horas','48 horas','Uma semana','Não tem prazo'],c:0}];await S.set(R+'/camp/demo/qz/dq0',{tit:'Processos da empresa',m:'time',n:1,p:10,ini:T-2*864e5,fim:T-2*864e5+3600e3,qs:JSON.stringify(Q2)});
    for(let i=0;i<3;i++)await S.set(R+'/qr/demo/dq0/ex'+i,{st:T-2*864e5+60e3*i,fim:T-2*864e5+60e3*i+8000+i*3000,a:i===2?'1':'0'});
    for(let i=1;i<4;i++)await S.set(R+'/qr/demo/dq1/ex'+i,{st:T-500e3,fim:T-500e3+40000+i*5000,a:Q.map((q,j)=>j<5-i?String(q.c):'x').join('')});}catch(e){}
  await S.set(R+'/fotos/demo/px1',{u:'ex3',t:T-4*3600e3,tp:'x',cli:'Mercadão Sul',cat:'Atacado'});await S.set(R+'/mini/demo/px1',fotoFalsa('Ponto extra\nMercadão Sul',cores[3],180,240));}


/* ---------- CONSULTA SEM INTERNET (17/12, pedido do Áthila: ver tudo no avião) ----------
   Com internet: cada leitura de time/fotos/camp/qr/gx/av/pg/tcod/mini do time vai para uma cópia no aparelho (IndexedDB, 1 por time).
   Sem internet: SF.S passa a ler dessa cópia (só consulta: gravar dá erro) e a tela mostra a faixa "Sem internet · dados de …". */
SF.OFF=false;SF.OFF_T=0;
const OFF_K=['time','fotos','camp','qr','gx','av','pg','tcod','cb'];
function offDb(){return new Promise((ok,no)=>{try{const r=indexedDB.open('amd-cm-off',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);}catch(e){no(e);}});}
SF.offLe=async k=>{try{const d=await offDb();return await new Promise(ok=>{const q=d.transaction('s').objectStore('s').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null);});}catch(e){return null;}};
SF.offTodos=async()=>{try{const d=await offDb();return await new Promise(ok=>{const q=d.transaction('s').objectStore('s').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([]);});}catch(e){return [];}};
SF.offGrava=async(k,v)=>{try{const d=await offDb();await new Promise(ok=>{const t=d.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=ok;t.onerror=ok;t.onabort=ok;});}catch(e){}};
const OFFS={},OFFP={},OFFT={};
const offSnap=c=>OFFP[c]||(OFFP[c]=SF.offLe('c:'+c).then(v=>{OFFS[c]=v&&v.d?v:{c,t:0,d:{mini:{}}};OFFS[c].d.mini=OFFS[c].d.mini||{};return OFFS[c];}));
function offSalva(c){clearTimeout(OFFT[c]);OFFT[c]=setTimeout(()=>{const s=OFFS[c];if(!s)return;
  const fo=s.d.fotos;if(fo&&s.d.mini)for(const id in s.d.mini)if(!fo[id])delete s.d.mini[id];SF.offGrava('c:'+c,s);},1500);}
function offRegistra(p,v){if(SF.demo||SF.OFF)return;const a=String(p).split('/');if(a[0]!==R)return;
  if(a.length===2&&a[1]==='camp'&&v&&typeof v==='object'){for(const c in v)offSnap(c).then(s=>{s.d.camp=v[c];offSalva(c);});return;}
  if(a.length===3&&OFF_K.includes(a[1])){const c=a[2];offSnap(c).then(s=>{s.d[a[1]]=v;if(a[1]==='fotos'||a[1]==='time')s.t=Date.now();offSalva(c);});return;}
  if(a.length===4&&a[1]==='mini'&&v){const c=a[2];offSnap(c).then(s=>{s.d.mini[a[3]]=v;offSalva(c);});}}
/* baixa aos poucos (1 por vez, só as que faltam) as miniaturas das fotos, para o extrato ter foto sem internet */
SF.offMinis=async(c,fotos)=>{if(SF.demo||SF.OFF||!c||!fotos)return;const s=await offSnap(c);const falta=Object.keys(fotos).filter(id=>!s.d.mini[id]);
  for(const id of falta){if(SF.OFF||navigator.onLine===false)return;try{await SF.S.get(R+'/mini/'+c+'/'+id);}catch(e){return;}await new Promise(ok=>setTimeout(ok,120));}};
function offStore(tree){const parts=p=>String(p).split('/').filter(Boolean);
  const get=p=>{const a=parts(p);if(a[0]!==R)return null;let o=tree;for(const k of a.slice(1)){if(o==null||typeof o!=='object')return null;o=o[k];}return o===undefined?null:o;};
  const nao=async()=>{const e=new Error('Sem internet: aqui é só para consultar. Conecte para enviar.');e.code='offline';throw e;};
  return {off:true,segue:()=>{},get:async p=>get(p),update:nao,set:nao,remove:nao,chave:()=>'off'+Date.now().toString(36),ts:()=>Date.now()};}
/* liga o modo consulta com todas as cópias do aparelho; false se não tem cópia nenhuma */
SF.offLiga=async()=>{const L=(await SF.offTodos()).filter(x=>x&&x.d&&x.c);if(!L.length)return false;const tree={mini:{}};let t=0;
  for(const s of L){for(const k of OFF_K){if(s.d[k]!=null)(tree[k]=tree[k]||{})[s.c]=s.d[k];}tree.mini[s.c]=s.d.mini||{};t=Math.max(t,s.t||0);}
  SF.OFF=true;SF.OFF_T=t;SF.OFF_TS=Object.fromEntries(L.map(s=>[s.c,s.t||0]));SF.S=offStore(tree);document.documentElement.classList.add('cmOff');return true;};
SF.offFaixa=c=>{let d=document.getElementById('offTag');if(!d){d=document.createElement('div');d.id='offTag';document.body.prepend(d);
    const st=document.createElement('style');st.textContent='#offTag{position:relative;z-index:60;background:#37474f;color:#fff;font:800 13.5px/1.25 Montserrat,system-ui,sans-serif;text-align:center;padding:7px 10px}#offTag button{all:unset;cursor:pointer;text-decoration:underline;margin-left:6px}.cmOff .soOn{display:none!important}';document.head.append(st);}
  const t=(c&&SF.OFF_TS&&SF.OFF_TS[c])||SF.OFF_T;d.innerHTML='📴 Sem internet · só consulta · dados de '+(t?SF.fmtD(SF.dia(t))+' às '+SF.hora(t):'?')+'<button type="button" onclick="try{sessionStorage.removeItem(\'amd-cm-forcaoff\')}catch(e){}location.reload()">Tentar conectar</button>';};
/* chave para entrar sem internet: só um resumo (hash) do código + nome + 4 números, nunca os números em si */
SF.offHash=async(cod,n,pin)=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cm-off|'+cod+'|'+SF.slug(n)+'|'+pin));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');};
SF.offChaves=()=>{try{return JSON.parse(localStorage.getItem('amd-cm-offk')||'[]');}catch(e){return [];}};
SF.offGuardaChave=async(cod,n,pin,c,u)=>{if(SF.demo)return;try{const h=await SF.offHash(cod,n,pin);const L=SF.offChaves().filter(x=>x.h!==h&&!(x.c===c&&x.u===u));L.unshift({h,c,u,t:Date.now()});localStorage.setItem('amd-cm-offk',JSON.stringify(L.slice(0,6)));}catch(e){}};
SF.offSw=()=>{try{if('serviceWorker' in navigator&&!SF.demo&&(!/[?&]db=/.test(location.search)||localStorage.getItem('e2e-sw')))navigator.serviceWorker.register(SF.BASE+'sw.js',{scope:SF.BASE}).catch(()=>{});}catch(e){}};
SF.inicia=async(opt)=>{SF.demo=!!opt.demo;
  if(!SF.demo){SF.offSw();let fo=false;try{fo=!!sessionStorage.getItem('amd-cm-forcaoff');}catch(e){}if((navigator.onLine===false||fo)&&await SF.offLiga())return SF.S;}
  if(SF.demo){SF.S=demoStore();try{SF.offset=Number(localStorage.getItem(DKEY+'-dias')||0);}catch(e){}await semeiaDemo(SF.S);return SF.S;}
  try{await carregaFirebase();}catch(e){if(await SF.offLiga())return SF.S;throw e;}if(!firebase.apps.length)firebase.initializeApp(FB_CFG);
  const q=new URLSearchParams(location.search);if(q.get('db'))firebase.database().useEmulator('127.0.0.1',9000);
  SF.auth=firebase.auth();if(q.get('db'))SF.auth.useEmulator('http://127.0.0.1:9099');SF.S=fbStore();return SF.S;};
SF.avancaDia=n=>{SF.offset+=n;try{localStorage.setItem(DKEY+'-dias',String(SF.offset));}catch(e){}};
SF.zeraDemo=()=>{try{localStorage.removeItem(DKEY);localStorage.removeItem(DKEY+'-dias');localStorage.removeItem('amd-selfie-eu-demo');localStorage.removeItem('amd-selfie-demo-uid');}catch(e){}};
SF.entrarAnonimo=()=>{if(SF.OFF){let u='';try{u=sessionStorage.getItem('amd-sf-off-uid')||'';}catch(e){}return u?Promise.resolve(u):Promise.reject(new Error('offline'));}if(SF.demo){let id='voce';try{id=localStorage.getItem('amd-selfie-demo-uid')||'';if(!id){id='voce'+Date.now().toString(36);localStorage.setItem('amd-selfie-demo-uid',id);}}catch(e){id='voce';}return Promise.resolve(id);}
  return new Promise((ok,no)=>{const off=SF.auth.onAuthStateChanged(u=>{off();if(u)ok(u.uid);else SF.auth.signInAnonymously().then(r=>ok(r.user.uid)).catch(no);});});};

/* tema claro/escuro (igual em todas as telas EITAH Live Games) */
SF.tema=()=>{const r=document.documentElement;let c=false;try{c=localStorage.getItem('eitah-tema')==='claro';}catch(e){}
  if(c)r.setAttribute('data-tema','claro');else r.removeAttribute('data-tema');
  const b=document.getElementById('tema');if(b){b.textContent=c?'🌙 Escuro':'☀️ Claro';b.onclick=()=>{try{localStorage.setItem('eitah-tema',c?'escuro':'claro');}catch(e){}SF.tema();};}};
window.SF=SF;
})();


/* ---------- card do ranking (imagem 1080x1350 para o WhatsApp) ---------- */
SF.carregaImg=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
/* 19/12 (pedido do Áthila): cada período tem a sua cor no card, para ninguém confundir hoje/semana/quinzena/mês */
SF.TEMAS={dia:{bg:'#0c1a14',g:['rgba(22,193,114,.45)','rgba(0,210,200,.28)','rgba(120,220,60,.24)'],ac:'#22d37f',nm:'HOJE'},
  sem:{bg:'#181311',g:['rgba(122,44,240,.42)','rgba(251,106,3,.30)','rgba(229,0,94,.28)'],ac:'#FB6A03',nm:'SEMANA'},
  q:{bg:'#0b1430',g:['rgba(47,128,255,.48)','rgba(0,200,255,.28)','rgba(90,60,255,.26)'],ac:'#3d9bff',nm:'QUINZENA'},
  mes:{bg:'#1f0a0d',g:['rgba(230,30,60,.45)','rgba(255,140,0,.26)','rgba(160,0,90,.30)'],ac:'#ff4d5e',nm:'MÊS'}};
SF.cardRanking=async({P,titulo,periodo,final,premio,atual,todos,un,tema})=>{const TM=SF.TEMAS[tema]||SF.TEMAS.sem;
  try{await Promise.all(['900 80px Montserrat','800 40px Montserrat','600 30px Montserrat'].map(f=>document.fonts.load(f)));}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');const F=(w,s)=>w+' '+s+'px Montserrat, system-ui, sans-serif';
  x.fillStyle=TM.bg;x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);};
  glow(540,520,640,TM.g[0]);glow(1040,40,420,TM.g[1]);glow(40,1320,460,TM.g[2]);if(tema){x.fillStyle=TM.ac;x.fillRect(0,0,W,16);x.fillRect(0,H-16,W,16);}
  x.strokeStyle='rgba(255,255,255,.045)';x.lineWidth=2;for(let i=0;i<=W;i+=72){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}for(let j=0;j<=H;j+=72){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke();}
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();};
  const corta=(t,max)=>{if(x.measureText(t).width<=max)return t;while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);return t+'…';};
  x.textAlign='center';x.textBaseline='alphabetic';
  const logo=await SF.carregaImg(SF.BASE+'../marca/eitah-live-games.svg');if(logo){const lw=300,lh=lw*logo.height/logo.width;x.drawImage(logo,(W-lw)/2,52,lw,lh);}
  // selo
  const selo=(final?'🏆 RESULTADO FINAL':'⏱ PARCIAL')+(tema?' · '+TM.nm:'');x.font=F(900,34);const sw=x.measureText(selo).width+80;rr((W-sw)/2,196,sw,66,33);x.fillStyle=final?'#ffc400':tema?TM.ac:'#fa285c';x.fill();
  x.fillStyle=final||tema==='dia'?'#181311':'#fff';x.fillText(selo,W/2,241);
  x.font=F(900,82);x.fillStyle='#fff';x.fillText(corta(titulo,W-100),W/2,352);
  x.font=F(800,40);x.fillStyle=TM.ac;x.fillText(corta(periodo,W-120),W/2,412);
  // linhas
  const L=P.filter(p=>todos||p.pts!==0).slice(0,8),top=456,rowH=Math.min(132,Math.floor(700/Math.max(L.length,1)));
  if(!L.length){x.font=F(800,44);x.fillStyle='#fff';x.fillText('Ninguém pontuou ainda.',W/2,640);x.font=F(600,32);x.fillStyle='#cdbfe0';x.fillText('Bora pra cima, time! 🚀',W/2,700);}
  const MED=['#ffc400','#d5d8e8','#e09a5b'];const FAC={};await Promise.all(L.map(async p=>{if(p.u&&SF.AV&&SF.AV[p.u]){const im=await SF.carregaImg(SF.AV[p.u]);if(im)FAC[p.u]=im;}}));
  L.forEach((p,i)=>{const y=top+i*rowH,h=rowH-14;rr(80,y,W-160,h,26);x.fillStyle=i===0?'rgba(255,196,0,.16)':'rgba(255,255,255,.07)';x.fill();if(i===0){x.strokeStyle='#ffc400';x.lineWidth=3;x.stroke();}
    const cy=y+h/2,r=Math.min(30,h/2-8);x.beginPath();x.arc(80+28+r,cy,r,0,7);x.fillStyle=MED[i]||'rgba(255,255,255,.18)';x.fill();
    if(FAC[p.u]){const fr=r-4;x.save();x.beginPath();x.arc(80+28+r,cy,fr,0,7);x.clip();x.drawImage(FAC[p.u],80+28+r-fr,cy-fr,2*fr,2*fr);x.restore();
      const br=Math.max(13,r*.42),bx=80+28+2*r-br*.55,by=cy+r-br*.55;x.beginPath();x.arc(bx,by,br,0,7);x.fillStyle=MED[i]||'#33427a';x.fill();x.textAlign='center';x.fillStyle=i<3?'#181311':'#fff';x.font=F(900,Math.round(br*1.05));x.fillText(String(p.pos),bx,by+br*.38);}
    else{x.textAlign='center';x.fillStyle=i<3?'#181311':'#fff';x.font=F(900,Math.round(r*0.95));x.fillText(p.pos+'º',80+28+r,cy+r*0.34);}
    x.textAlign='left';const nx=80+28+2*r+24;x.fillStyle='#fff';x.font=F(800,Math.round(h*0.36));x.fillText(corta(p.n,560),nx,cy+(p.l?-2:h*0.12));
    if(p.l){x.font=F(600,Math.round(h*0.24));x.fillStyle='#b9aca5';x.fillText(corta(p.l,520),nx,cy+h*0.32);}
    x.textAlign='right';x.font=F(900,Math.round(h*0.44));x.fillStyle=p.pts<0?'#ff8a8d':TM.ac;x.fillText(String(p.pts),W-110,cy+h*0.16);x.font=F(700,22);x.fillStyle='#b9aca5';x.fillText(un||'pts',W-110,cy+h*0.40);});
  x.textAlign='center';let y2=top+Math.max(L.length,1)*rowH+(L.length?20:140);
  const resto=P.filter(p=>todos||p.pts!==0).length-L.length;if(resto>0){x.font=F(600,28);x.fillStyle='#b9aca5';x.fillText('+ '+resto+' no ranking',W/2,y2);y2+=48;}
  if(premio){x.font=F(800,32);x.fillStyle='#fff';x.fillText(corta((final?'🏆 Levou ':'🏆 Campeão da semana leva ')+premio,W-120),W/2,Math.min(y2+10,1190));}
  x.font=F(600,24);x.fillStyle='#b9aca5';x.fillText(atual,W/2,1238);
  const pe=await SF.carregaImg(SF.BASE+'../marca/assinatura-games.svg');if(pe)x.drawImage(pe,W/2-345,1258,457,80);x.textAlign='left';x.font=F(900,36);x.fillStyle='#fff';x.fillText('@eitahlive',W/2+136,1324);x.textAlign='center';
  return new Promise(ok=>cv.toBlob(b=>ok(b),'image/png'));};
/* card de convite/aviso 1080x1350 (estilo EITAH): selo, imagem, título, linhas "rótulo … valor", caixa com código/QR */
SF.cardInfo=async({selo,cor,img,imgFundo,imgMax,titulo,sub,linhas,caixa,rodape})=>{
  try{await Promise.all(['900 80px Montserrat','800 40px Montserrat','600 30px Montserrat'].map(f=>document.fonts.load(f)));}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');const F=(w,s)=>w+' '+s+'px Montserrat, system-ui, sans-serif';
  x.fillStyle='#181311';x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,c)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);};
  glow(540,560,660,'rgba(122,44,240,.45)');glow(1040,40,420,'rgba(251,106,3,.30)');glow(40,1320,460,'rgba(229,0,94,.28)');
  x.strokeStyle='rgba(255,255,255,.045)';x.lineWidth=2;for(let i=0;i<=W;i+=72){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}for(let j=0;j<=H;j+=72){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke();}
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();};
  const corta=(t,max)=>{t=String(t);if(x.measureText(t).width<=max)return t;while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);return t+'…';};
  const quebra=(t,max,n)=>{const ps=String(t).split(/\s+/),L=[];let l='';for(const p of ps){const tt=l?l+' '+p:p;if(x.measureText(tt).width<=max||!l)l=tt;else{L.push(l);l=p;}}if(l)L.push(l);if(L.length>n){L.length=n;L[n-1]=corta(L[n-1]+'…',max);}return L.map(s=>corta(s,max));};
  x.textAlign='center';x.textBaseline='alphabetic';
  const logo=await SF.carregaImg(SF.BASE+'../marca/eitah-live-games.svg');if(logo){const lw=280,lh=lw*logo.height/logo.width;x.drawImage(logo,(W-lw)/2,46,lw,lh);}
  x.font=F(900,40);const sw=x.measureText(selo).width+90;rr((W-sw)/2,178,sw,76,38);x.fillStyle=cor||'#fa285c';x.fill();x.fillStyle='#fff';x.fillText(selo,W/2,230);
  const L=linhas||[],rowH0=96,boxH=caixa?190:0,boxTop=H-110-boxH;
  x.font=F(900,74);const TL=quebra(titulo,W-120,2);
  const im=img?await SF.carregaImg(img):null;
  const fixo=290+TL.length*84+(sub?54:0)+30+L.length*Math.min(rowH0,78)+30;let ih=im?Math.max(0,Math.min(imgMax||250,boxTop-fixo-30)):0;if(ih<110)ih=0;
  let y=286;
  if(im&&ih){let iw=ih*im.width/im.height;if(iw>W-300){iw=W-300;ih=iw*im.height/im.width;}
    if(imgFundo){const p=24;rr((W-iw)/2-p,y-p/2,iw+2*p,ih+p,28);x.fillStyle='#fff';x.fill();}
    x.drawImage(im,(W-iw)/2,y,iw,ih);y+=ih+(imgFundo?40:28);}
  y+=70;x.font=F(900,74);x.fillStyle='#fff';TL.forEach(t=>{x.fillText(t,W/2,y);y+=84;});y-=84;
  if(sub){y+=54;x.font=F(700,34);x.fillStyle='#d9cfc9';x.fillText(corta(sub,W-140),W/2,y);}
  y+=36;const esp=boxTop-24-y,rowH=L.length?Math.min(128,esp/L.length):0;if(L.length)y+=Math.max(0,(esp-rowH*L.length)/2);
  L.forEach(([rot,val],i)=>{const yy=y+i*rowH,h=rowH-14;rr(70,yy,W-140,h,22);x.fillStyle='rgba(255,255,255,.08)';x.fill();
    let fs=Math.round(Math.min(46,h*0.44));const cabe=()=>{x.font=F(900,fs);const a=x.measureText(val||'').width;x.font=F(700,Math.round(fs*0.86));return a+x.measureText(rot).width+40<=W-140-68;};while(fs>24&&!cabe())fs-=2;x.textBaseline='middle';x.textAlign='right';x.font=F(900,fs);x.fillStyle='#FB6A03';const vv=corta(val||'',420);x.fillText(vv,W-104,yy+h/2+2);const vw=x.measureText(vv).width;
    x.textAlign='left';x.font=F(700,Math.round(fs*0.86));x.fillStyle='#fff';x.fillText(corta(rot,W-140-68-vw-40),104,yy+h/2+2);x.textBaseline='alphabetic';x.textAlign='center';});
  if(caixa){rr(70,boxTop,W-140,boxH,30);x.fillStyle='rgba(122,44,240,.30)';x.fill();x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=3;x.stroke();
    const qr=caixa.qr?await SF.carregaImg(caixa.qr):null,qs=boxH-40,cx=qr?(70+(W-140-qs-30)/2):W/2;
    if(qr){rr(W-70-qs-20,boxTop+20,qs,qs,16);x.fillStyle='#fff';x.fill();x.imageSmoothingEnabled=false;x.drawImage(qr,W-70-qs-12,boxTop+28,qs-16,qs-16);x.imageSmoothingEnabled=true;}
    x.font=F(800,32);x.fillStyle='#d9cfc9';x.fillText(caixa.rot,cx,boxTop+62);x.font=F(900,84);x.fillStyle='#fff';x.fillText(corta(caixa.val,qr?W-140-qs-60:W-180),cx,boxTop+150);}
  x.font=F(600,26);x.fillStyle='#b9aca5';if(rodape)x.fillText(corta(rodape,W-120),W/2,H-80);
  const pe=await SF.carregaImg(SF.BASE+'../marca/assinatura-games.svg');if(pe)x.drawImage(pe,W/2-285,H-68,343,60);x.textAlign='left';x.font=F(900,34);x.fillStyle='#fff';x.fillText('@eitahlive',W/2+82,H-18);x.textAlign='center';
  return new Promise(ok=>cv.toBlob(b=>ok(b),'image/png'));};
/* card "PRÊMIO PAGO" para mandar ao ganhador (pedido do Áthila 17/12: abre sozinho ao marcar como pago) */
SF.avRedondo=async(src,ini)=>{const S=420,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
  x.fillStyle='#ffd166';x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.fill();x.save();x.beginPath();x.arc(S/2,S/2,S/2-16,0,7);x.clip();
  const im=src?await SF.carregaImg(src):null;if(im){const k=Math.max((S-32)/im.width,(S-32)/im.height);x.drawImage(im,S/2-im.width*k/2,S/2-im.height*k/2,im.width*k,im.height*k);}
  else{x.fillStyle='#0d1b3e';x.fillRect(0,0,S,S);x.fillStyle='#fff';x.font='900 150px Montserrat, system-ui, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ini||'💰',S/2,S/2+8);}
  x.restore();return cv.toDataURL('image/png');};
SF.cardPago=async({x,camp})=>{const n=x.n||'',pn=n.split(/\s+/)[0]||n,time=n==='Conta do time';
  const img=time?await SF.avRedondo(null,'🤝'):(await SF.bonecoImg(x.u,n).catch(()=>null))||await SF.avRedondo(x.u&&SF.AV&&SF.AV[x.u],SF.iniciais(n));const pt=x.pt||SF.agora();
  const blob=await SF.cardInfo({selo:'💰 PRÊMIO PAGO!',cor:'#139a4c',img,imgMax:360,titulo:time?'Parabéns, time!':'Parabéns, '+pn+'!',sub:x.o,
    linhas:[['📅 Ganho em',SF.fmtD(SF.dia(x.t))],['✅ Pago em',SF.fmtD(SF.dia(pt))]],caixa:{rot:'Valor pago',val:SF.moeda(x.v)},rodape:SF.titulo(camp)});
  const txt='💰 *PRÊMIO PAGO!*\n\nParabéns, *'+n+'*! 🎉\n🏆 '+x.o+'\n💵 *'+SF.moeda(x.v)+'* pago em '+SF.fmtD(SF.dia(pt))+'.\n\nContinue assim! 🚀\n\n'+SF.titulo(camp)+' · @eitahlive';
  return {blob,txt,nome:'premio-pago-'+SF.slug(n||'time')+'.png'};};
SF.compartilhaImg=async(blob,nome,txt)=>{const f=new File([blob],nome,{type:'image/png'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){try{await navigator.share({files:[f],text:txt});return 'share';}catch(e){if(e&&e.name==='AbortError')return 'cancel';}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();
  try{await navigator.clipboard.writeText(txt);}catch(e){}return 'download';};
SF.periodoTxt=(PER,T,w)=>PER==='dia'?'Hoje, '+SF.fmtD(SF.dia(T)):PER==='mes'?'Mês de '+SF.nomeMes(SF.mes(T)):PER==='q'?SF.nomeQuinz(SF.quinzena(T)).replace(/^./,c=>c.toUpperCase()):'Semana '+SF.fmtSem(w);
SF.geraCard=async({P,camp,PER,w,link})=>{const T=SF.agora(),final=PER==='sem'&&SF.fechada(w,T),periodo=SF.periodoTxt(PER,T,w);
  const blob=await SF.cardRanking({P,tema:PER||'sem',titulo:SF.titulo(camp).split(' · ')[0],periodo,final,premio:PER==='sem'?SF.premio(camp):'',atual:(final?'Apurado em ':'Atualizado em ')+(t=>SF.fmtD(SF.dia(t))+' às '+SF.hora(t))(final?SF.apura(w):T)});
  const txt=(final?'🏆 *Resultado final*':'⏱ *Ranking parcial*')+' · *'+SF.titulo(camp)+'*\n'+periodo+'\n\n'+P.filter(p=>p.pts!==0).slice(0,3).map((p,i)=>['🥇','🥈','🥉'][i]+' '+p.n+' · '+p.pts+' pts').join('\n')+(final?'\n\nParabéns, campeões! 👏':'\n\nAinda dá tempo de virar o jogo! 🚀')+(link?'\n\nJogue: '+link:'')+'\n\n@eitahlive';
  return SF.compartilhaImg(blob,'ranking-'+(PER==='sem'?w:PER)+'.png',txt);};
/* card do campeão de um desafio com bônus (pedido do Áthila 17/12) */
SF.cardDesafio=async({d,lista,time,camp,link})=>{const T=SF.agora(),final=T>=d.fim,L=SF.desRank(d,lista,time);
  const P=L.map(x=>({u:x.u,n:x.n,l:SF.pl(x.f,'foto','fotos')+' com bônus',pts:x.p,pos:x.pos}));const periodo='⚡ '+SF.fmtD(SF.dia(d.ini))+' · '+SF.hora(d.ini)+' às '+SF.hora(d.fim);
  const blob=await SF.cardRanking({P,titulo:d.tit,periodo,final,premio:'',atual:(final?'Encerrado em ':'Atualizado em ')+(t=>SF.fmtD(SF.dia(t))+' às '+SF.hora(t))(final?d.fim:T)});
  const g=L[0];const txt=(final?'🏆 *Campeão do desafio '+d.tit+'*':'⏱ *Desafio '+d.tit+' · parcial*')+'\n'+SF.titulo(camp)+' · '+periodo+'\n\n'+L.slice(0,3).map((p,i)=>['🥇','🥈','🥉'][i]+' '+p.n+' · '+p.p+' pts ('+SF.pl(p.f,'foto','fotos')+')').join('\n')+(final&&g?'\n\nParabéns, '+g.n+'! 👏':'\n\nAinda dá tempo! 🚀')+(link?'\n\nJogue: '+link:'')+'\n\n@eitahlive';
  return SF.compartilhaImg(blob,'desafio-'+SF.slug(d.tit)+'.png',txt);};
/* card do ranking de uma disputa de quiz (pedido do Áthila 17/12) */
SF.cardQuiz=async({q,resp,time,camp,link})=>{const T=SF.agora(),final=T>=q.fim,L=SF.quizRank(q,resp,time);
  const P=L.map(x=>({u:x.u,n:x.n,l:SF.qzOk(q,x.ok)+' · '+SF.fmtMs(x.ms),pts:q.pr||q.jg?x.ok:SF.ptsQuiz(q,x.ok),pos:x.pos}));
  const periodo='🧠 '+SF.fmtD(SF.dia(q.ini))+' · '+SF.hora(q.ini)+' às '+SF.hora(q.fim);
  const blob=await SF.cardRanking({P,todos:true,un:q.pr?'certas':'pts',titulo:q.tit,periodo,final,premio:q.pr?q.pr+' para o 1º':'',atual:(final?'Encerrada em ':'Atualizado em ')+(t=>SF.fmtD(SF.dia(t))+' às '+SF.hora(t))(final?q.fim:T)});
  const g=L[0];const txt=(final?'🏆 *Resultado da disputa '+q.tit+'*':'⏱ *Disputa '+q.tit+' · parcial*')+'\n'+SF.titulo(camp)+' · '+periodo+'\n\n'+L.slice(0,3).map((p,i)=>['🥇','🥈','🥉'][i]+' '+p.n+' · '+(q.jg?p.ok+' pts':SF.pl(p.ok,'certa','certas'))+' · '+SF.fmtMs(p.ms)).join('\n')+(q.pr&&final&&g?'\n\n🏆 '+g.n+' leva '+q.pr+'!':'')+(final&&g?'\n\nParabéns, '+g.n+'! 👏':'\n\nAinda dá tempo! 🚀')+(link?'\n\nJogue: '+link:'')+'\n\n@eitahlive';
  return SF.compartilhaImg(blob,'disputa-'+SF.slug(q.tit)+'.png',txt);};
/* ---------- 💰 PRÊMIOS (pedido do Áthila 17/12): tudo que foi ganho e pago, visível para o time; só o gestor/dono marca como pago ----------
   automáticos (calculados): campeão de cada semana fechada, meta do time no mês, disputa "só prêmio" encerrada.
   gravados em selfie/pg/<time>/<id> {t,o,v,st:'pago'|'pend',n,u?,k?,pt?}: id = k do automático (marcar pago) ou chave (prêmio lançado à mão) */
SF.valorTxt=t=>{const m=String(t||'').replace(/\.(?=\d{3})/g,'').match(/(\d+(?:,\d+)?)/);return m?Number(m[1].replace(',','.')):0;};
SF.premiosLista=({lista,time,camp,resp,gx,pg,T,ao,ar})=>{T=T||SF.agora();time=time||{};pg=pg||{};const out=[],ja={};
  const add=o=>{const g=pg[o.k];if(g){o.st=g.st||'pend';if(g.pt)o.pt=g.pt;if(g.v!=null)o.v=Number(g.v)||0;}else o.st='pend';out.push(o);ja[o.k]=1;};
  const pv=SF.valorTxt(SF.premio(camp));
  if(pv)SF.campeoes(lista,time,T).forEach(h=>add({k:'sem-'+h.w,auto:1,t:SF.apura(h.w),u:h.c.u,n:h.c.n,o:'🏆 Campeão da semana '+SF.fmtSem(h.w),v:pv}));
  try{SF.contaTime(lista,time,camp,gx,T).ent.forEach(x=>add({k:'mes-'+x.m,auto:1,t:SF.fimMes(x.m),n:'Conta do time',o:'🤝 Meta do time · '+SF.nomeMes(x.m),v:Number(x.v)||0}));}catch(e){}
  SF.quizzes(camp).forEach(q=>{if(!q.pr||T<q.fim)return;const g=SF.quizRank(q,resp,time)[0];if(!g)return;add({k:'qz-'+q.id,auto:1,t:q.fim,u:g.u,n:g.n,o:'🧠 Disputa '+q.tit,v:SF.valorTxt(q.pr)});});
  /* 21/12 (pedido do Áthila): prêmios do Quiz AO VIVO entram sozinhos quando o quiz termina */
  try{if(ao&&ao.st&&(ao.st.f==='fim'||ao.st.f==='off')&&ar&&Object.keys(ar).length){const ti=ao.tit||'Quiz AO VIVO',t0=Number(ao.t0)||T;SF.aoPremios(ao,ar,time).forEach((x,i)=>{if(x.u&&x.v>0)add({k:'ao-'+t0+'-'+i,auto:1,t:t0,u:x.u,n:x.n,o:'🎄 '+ti+' · '+x.t,v:Number(x.v)||0});});}}catch(e){}
  /* prêmio automático já gravado (pago ou não) continua na lista mesmo se a origem sumiu (ex.: sala do quiz ao vivo reaberta) */
  for(const id in pg){if(ja[id])continue;const g=pg[id];if(!g)continue;if(g.k){out.push({k:id,auto:1,t:g.t||g.pt||T,u:g.u||null,n:g.n||'',o:g.o||'',v:Number(g.v)||0,st:g.st||'pend',pt:g.pt});continue;}out.push({k:id,man:1,t:g.t,u:g.u||null,n:g.n||'',o:g.o||'',v:Number(g.v)||0,st:g.st||'pend',pt:g.pt});}
  return out.sort((a,b)=>(a.st==='pago')-(b.st==='pago')||b.t-a.t);};
SF.premiosHtml=(L,adm)=>{const e=SF.esc,T=SF.agora(),m=SF.mes(T),pago=L.filter(x=>x.st==='pago'),pend=L.filter(x=>x.st!=='pago');const som=A=>A.reduce((s,x)=>s+(x.v||0),0);
  const tot='<div class="pgTot"><div><em>Pago em '+SF.nomeMes(m)+'</em><b>'+SF.moeda(som(pago.filter(x=>SF.mes(x.pt||x.t)===m)))+'</b></div><div><em>Pago no total</em><b>'+SF.moeda(som(pago))+'</b></div><div class="pd"><em>A pagar</em><b>'+SF.moeda(som(pend))+'</b></div></div>';
  const lin=x=>'<div class="pgI'+(x.st==='pago'?' ok':'')+'">'+(x.u?SF.boneco(x.u,x.n,null,40):'<span class="pgIc">'+(x.n==='Conta do time'?'🤝':'💰')+'</span>')+'<span><b>'+e(x.n||'—')+'</b><em>'+e(x.o)+'</em><em>'+(x.st==='pago'?'✅ Pago'+(x.pt?' '+SF.fmtD(SF.dia(x.pt)):''):'⏳ A pagar')+' · ganho '+SF.fmtD(SF.dia(x.t))+'</em></span><span class="pgV"><strong>'+SF.moeda(x.v)+'</strong>'+
    (adm?(x.st==='pago'?'<button type="button" class="gh sm" data-pg="'+e(x.k)+'" data-st="pend">↩️ Voltar a pagar</button>':'<button type="button" class="sm" data-pg="'+e(x.k)+'" data-st="pago">✅ Marcar pago</button>')+(x.man?'<button type="button" class="gh sm" data-pgx="'+e(x.k)+'">Apagar</button>':''):'')+'</span></div>';
  return tot+(L.length?'<div class="pgL">'+L.map(lin).join('')+'</div>':'<p class="sub">Nenhum prêmio ainda.</p>');};
SF.pgCss=()=>{if(document.getElementById('sfPgCss'))return;const st=document.createElement('style');st.id='sfPgCss';st.textContent=`.pgTot{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 12px}.pgTot div{background:var(--card2);border-radius:14px;padding:10px;text-align:center;display:grid;gap:2px}.pgTot em{font-style:normal;font-size:12.5px;color:var(--muted);font-weight:700}.pgTot b{font-size:clamp(14px,4.2vw,18px);white-space:nowrap;font-weight:900;color:var(--ok,#2fd36d)}.pgTot .pd b{color:var(--signal,#FB6A03)}
.pgL{display:grid;gap:6px}.pgI{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;background:var(--card2);border-radius:12px;padding:8px 10px;border-left:5px solid var(--signal,#FB6A03)}.pgI.ok{border-left-color:var(--ok,#2fd36d)}
.pgI b{display:block}.pgI em{display:block;font-style:normal;font-size:13px;color:var(--muted)}.pgI strong{font-size:17px;font-weight:900;white-space:nowrap}.pgIc{font-size:28px;text-align:center}.pgI>span:nth-child(2){min-width:0}.pgV{display:grid;gap:5px;justify-items:end;align-content:center}.pgV button{width:auto!important;margin:0!important;padding:7px 10px!important;font-size:12.5px!important;white-space:nowrap}`;document.head.append(st);};
/* página velha guardada no celular: confere a versão e recarrega sozinha */
SF.checaVersao=()=>{const v=document.querySelector('meta[name="sf-v"]');if(!v)return;
  const busca=()=>fetch(location.pathname+'?sfv='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/name="sf-v" content="([^"]+)"/);return m&&m[1]!==v.content?m[1]:null;}).catch(()=>null);
  busca().then(nv=>{if(!nv)return;const k='sf-rl-'+nv;try{if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,1);location.reload();}}catch(e){}});
  /* página aberta há muito tempo: confere de tempos em tempos e mostra o aviso para atualizar */
  const aviso=()=>{if(document.getElementById('sfNova'))return;const d=document.createElement('button');d.id='sfNova';d.type='button';d.textContent='🔄 Tem versão nova. Toque aqui para atualizar';
    d.style.cssText='position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:99;padding:14px;border:0;border-radius:14px;background:#7a2cf0;color:#fff;font:900 16px Montserrat,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)';
    d.onclick=()=>location.reload();document.body.appendChild(d);};
  const confere=()=>busca().then(nv=>{if(nv)aviso();});
  setInterval(confere,5*60e3);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')confere();});};
/* logo enviada com muita borda branca: corta a sobra para a logo aparecer grande */
SF.aparaLogo=src=>new Promise(ok=>{const im=new Image();im.onload=()=>{try{const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
  let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=(y*w+i)*4;if(d[p+3]>24&&(d[p]<235||d[p+1]<235||d[p+2]<235)){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y;}}
  if(x1<0){ok(src);return;}const pad=Math.round(Math.max(x1-x0,y1-y0)*.06);x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
  if((x1-x0)*(y1-y0)>w*h*.9){ok(src);return;}const c2=document.createElement('canvas');c2.width=x1-x0+1;c2.height=y1-y0+1;const x2=c2.getContext('2d');x2.fillStyle='#fff';x2.fillRect(0,0,c2.width,c2.height);x2.drawImage(cv,x0,y0,c2.width,c2.height,0,0,c2.width,c2.height);ok(c2.toDataURL('image/png'));}catch(e){ok(src);}};im.onerror=()=>ok(src);im.src=src;});
/* logo do time sem fundo: tira o branco (fica transparente) e faz uma versão clara para o tema escuro */
SF.logoTime=src=>SF.aparaLogo(src).then(s2=>new Promise(ok=>{const im=new Image();im.onload=()=>{try{const w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(im,0,0);
  const D=x.getImageData(0,0,w,h),d=D.data;let esc=0,tot=0;
  for(let p=0;p<d.length;p+=4){const r=d[p],g=d[p+1],b=d[p+2],mn=Math.min(r,g,b);
    if(mn>200){const a=Math.max(0,Math.min(1,(255-mn)/55));d[p+3]=Math.round(d[p+3]*a);}
    if(d[p+3]>60){tot++;const mx=Math.max(r,g,b);if(mx<90&&mx-mn<40)esc++;}}
  x.putImageData(D,0,0);const claro=cv.toDataURL('image/png');
  const E=x.getImageData(0,0,w,h),e=E.data;for(let p=0;p<e.length;p+=4){const r=e[p],g=e[p+1],b=e[p+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<45&&mx<170){const v=255-mx*0.35;e[p]=e[p+1]=e[p+2]=v;}}
  x.putImageData(E,0,0);ok({claro,escuro:tot&&esc/tot>0.15?cv.toDataURL('image/png'):claro});}catch(err){ok({claro:s2,escuro:s2});}};im.onerror=()=>ok({claro:s2,escuro:s2});im.src=s2;}));

/* ---------- foto grande + 📤 compartilhar / ⬇️ salvar, uma ou várias (17/12, pedido do Áthila) ---------- */
SF.mobile=()=>/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
SF.nomeArq=s=>String(s||'foto').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9._-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'foto';
SF.srcArq=async(src,nome)=>{const b=await (await fetch(src)).blob();return new File([b],SF.nomeArq(nome).replace(/\.jpe?g$/i,'')+'.jpg',{type:b.type||'image/jpeg'});};
SF.baixaArq=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},6000);};
/* devolve 'ok', 'denovo' (o navegador pediu um toque novo) ou 'baixou' */
SF.compArq=async(files,salvar)=>{const pode=navigator.canShare&&navigator.share&&(()=>{try{return navigator.canShare({files});}catch(e){return false;}})();
  if(pode&&(!salvar||SF.mobile())){try{await navigator.share({files});}catch(e){if(e&&e.name==='NotAllowedError')return 'denovo';}return 'ok';}
  files.forEach((f,i)=>setTimeout(()=>SF.baixaArq(f),i*500));return 'baixou';};
SF.fvCss=()=>{if(document.getElementById('sfFvCss'))return;const st=document.createElement('style');st.id='sfFvCss';st.textContent=`
#sfFv{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.95);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 60px) 14px calc(env(safe-area-inset-bottom,0px) + 16px)}
#sfFv .vx{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;width:auto;border:1px solid #555;background:#222;color:#fff;border-radius:12px;font-weight:900;font-size:16px;padding:.5em .9em;cursor:pointer}
#sfFv .nr{position:absolute;top:calc(env(safe-area-inset-top,0px) + 20px);right:16px;font-weight:800;color:#bbb}
#sfFv img{max-width:100%;max-height:56vh;max-height:56dvh;border-radius:12px;object-fit:contain;-webkit-touch-callout:default;touch-action:pan-y}
#sfFv p{margin:0;font-weight:700;text-align:center;line-height:1.3}#sfFv p small{display:block;color:#bbb;font-weight:600}
#sfFv .vs{display:flex;gap:6px;background:#222;border-radius:12px;padding:4px}#sfFv .vs button{width:auto;border:0;background:transparent;color:#ccc;font-weight:800;font-size:14px;border-radius:9px;padding:.45em .9em;cursor:pointer}#sfFv .vs button.on{background:#fff;color:#111}
#sfFv .sl{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;align-items:center;max-width:420px}#sfFv .sl b{font-size:13px;color:#bbb;margin-right:2px}#sfFv .sl em{width:100%;text-align:center;font-style:normal;font-size:12.5px;font-weight:800;color:#f5c000}
#sfFv .sl button{width:46px;height:40px;flex:none;border:2px solid #333;background:#0d1b3e;border-radius:9px;padding:3px;cursor:pointer;display:flex;align-items:center;justify-content:center}#sfFv .sl button.on{border-color:#f5c000;box-shadow:0 0 0 2px rgba(245,192,0,.35)}
#sfFv .sl img{max-width:100%;max-height:100%;width:auto;height:auto;border-radius:0;object-fit:contain}
#sfFv .bt{display:flex;gap:8px;justify-content:center;flex-wrap:nowrap;align-items:center;max-width:100%}
#sfFv .bt button{width:auto;flex:none;border:0;background:#fb6a03;color:#fff;font-weight:900;font-size:16px;border-radius:14px;padding:.8em 1em;cursor:pointer;white-space:nowrap}
#sfFv .bt button.sv{background:transparent;border:2px solid #666}#sfFv .bt button.ar{background:#222;border:1px solid #555;padding:.8em 1em}#sfFv .bt button:disabled{opacity:.5}
.sfSelBar{position:fixed;left:0;right:0;bottom:0;z-index:9400;display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 12px);background:#181311;color:#fff;box-shadow:0 -6px 24px rgba(0,0,0,.4)}
.sfSelBar b{width:100%;text-align:center;font-size:15px}.sfSelBar button{width:auto;border:0;background:#fb6a03;color:#fff;font-weight:900;font-size:16px;border-radius:12px;padding:.7em 1.1em;cursor:pointer}
.sfSelBar button.sv{background:transparent;border:2px solid #666}.sfSelBar button.gh{background:#2e2420;border:1px solid #555}.sfSelBar button:disabled{opacity:.5}
.sfSelOn [data-sel]{cursor:pointer}.sfSelOn [data-sel]{position:relative}.sfSelOn [data-sel]::after{content:'';position:absolute;top:6px;left:6px;width:26px;height:26px;border-radius:50%;border:3px solid #fff;background:rgba(0,0,0,.35);box-shadow:0 1px 4px rgba(0,0,0,.5)}
.sfSelOn [data-sel].sel::after{content:'✓';background:#fb6a03;color:#fff;font:900 17px/20px system-ui;text-align:center}
.sfSelOn [data-sel].sel{outline:3px solid #fb6a03;outline-offset:-3px}`;document.head.append(st);};
/* itens: [{src (prévia), big: async()=>src grande, arq: async()=>File, tit, sub}] */
SF.fotoVer=(itens,i)=>{SF.fvCss();let d=document.getElementById('sfFv');if(d)d.remove();d=document.createElement('div');d.id='sfFv';
  d.innerHTML='<button class="vx" type="button">‹ Voltar</button><span class="nr"></span><img alt=""><p></p><div class="vs" hidden><button type="button" data-v="f" class="on">Feed 4:5</button><button type="button" data-v="s">Story 9:16</button></div><div class="sl" hidden><b>Valor:</b>'+SF.SELOS.map((x,k)=>'<button type="button" data-s="'+k+'" title="'+SF.esc(x[1])+'" aria-label="'+SF.esc(x[1])+'"><img alt="" src="'+SF.seloSrc(k)+'"></button>').join('')+'<em></em></div><div class="bt"><button class="ar ant" type="button" aria-label="Anterior">‹</button><button class="cp" type="button">📤 Compartilhar</button><button class="sv" type="button">⬇️ Salvar</button><button class="ar prx" type="button" aria-label="Próxima">›</button></div>';
  document.body.append(d);const im=d.querySelector('img'),P=d.querySelector('p'),cp=d.querySelector('.cp'),sv=d.querySelector('.sv'),VS=d.querySelector('.vs'),SL=d.querySelector('.sl'),ARQ={};let V='f';
  const arq=k=>{const kk=k+'|'+V+'|'+(itens[k].selo?itens[k].selo.de():''),v=V;return ARQ[kk]||(ARQ[kk]=Promise.resolve().then(()=>itens[k].arq(v)).catch(e=>{delete ARQ[kk];throw e;}));};
  SL.onclick=e=>{const b=e.target.closest('[data-s]'),it=itens[i];if(!b||!it.selo)return;it.selo.poe(+b.dataset.s);pinta();};
  VS.onclick=e=>{const b=e.target.closest('[data-v]');if(!b||b.dataset.v===V)return;V=b.dataset.v;VS.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));pinta();};
  const pinta=()=>{const it=itens[i];im.src=it.src||'';P.innerHTML=SF.esc(it.tit||'')+(it.sub?'<small>'+SF.esc(it.sub)+'</small>':'');d.querySelector('.nr').textContent=itens.length>1?(i+1)+' de '+itens.length:'';
    d.querySelector('.ant').hidden=d.querySelector('.prx').hidden=itens.length<2;cp.disabled=sv.disabled=false;cp.textContent='📤 Compartilhar';sv.textContent='⬇️ Salvar';
    VS.hidden=!it.vers;SL.hidden=!it.selo;if(it.selo){const sk=it.selo.de();SL.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s===sk));SL.querySelector('em').textContent=SF.SELOS[sk][1];}const g=it.vers?it.vers[V]:it.big;const k=i,v0=V;if(g)Promise.resolve(g()).then(s=>{if(s&&k===i&&v0===V&&d.isConnected)im.src=s;}).catch(()=>{});arq(k).catch(()=>{});};
  const vai=n=>{i=(i+n+itens.length)%itens.length;pinta();};
  const fecha=()=>{d.remove();document.removeEventListener('keydown',tk);},tk=e=>{if(e.key==='Escape')fecha();else if(e.key==='ArrowLeft')vai(-1);else if(e.key==='ArrowRight')vai(1);};
  document.addEventListener('keydown',tk);d.querySelector('.vx').onclick=fecha;d.querySelector('.ant').onclick=()=>vai(-1);d.querySelector('.prx').onclick=()=>vai(1);
  let x0=null;im.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});im.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50&&itens.length>1)vai(dx<0?1:-1);});
  const age=async(b,salvar)=>{const txt=b.textContent;b.disabled=true;b.textContent='Preparando…';
    try{const r=await SF.compArq([await arq(i)],salvar);if(r==='denovo'){b.textContent=salvar?'⬇️ Toque de novo':'📤 Toque de novo';b.disabled=false;return;}if(r==='baixou'&&SF.toast)SF.toast('⬇️ Foto baixada');}
    catch(e){if(SF.toast)SF.toast('Não deu para preparar a foto agora. Tente de novo.');}
    b.disabled=false;b.textContent=txt;};
  cp.onclick=()=>age(cp,false);sv.onclick=()=>age(sv,true);pinta();return d;};
/* seleção de várias fotos: raiz = onde ficam os [data-sel]; arq(el) => Promise<File> */
SF.selecao=(raiz,arq,aoSair)=>{SF.fvCss();const S={ativo:false,bar:null,cache:new Map()};
  const sel=()=>[...raiz.querySelectorAll('[data-sel].sel')];
  const pega=el=>{if(!S.cache.has(el))S.cache.set(el,Promise.resolve().then(()=>arq(el)).catch(e=>{S.cache.delete(el);throw e;}));return S.cache.get(el);};
  const conta=()=>{if(!S.bar)return;const n=sel().length;S.bar.querySelector('b').textContent=n?n+' foto'+(n>1?'s':'')+' escolhida'+(n>1?'s':''):'Toque nas fotos para escolher';
    S.bar.querySelectorAll('.cp,.sv').forEach(b=>b.disabled=!n);S.bar.querySelector('.cp').textContent='📤 Compartilhar'+(n?' ('+n+')':'');S.bar.querySelector('.sv').textContent='⬇️ Salvar'+(n?' ('+n+')':'');};
  const age=async(b,salvar)=>{const L=sel();if(!L.length)return;const txt=b.textContent;b.disabled=true;let pr=0;b.textContent='Preparando 0 de '+L.length+'…';
    try{const files=await Promise.all(L.map(el=>pega(el).then(f=>{pr++;b.textContent='Preparando '+pr+' de '+L.length+'…';return f;})));
      const r=await SF.compArq(files,salvar);if(r==='denovo'){b.textContent=(salvar?'⬇️':'📤')+' Toque de novo';b.disabled=false;return;}if(r==='baixou'&&SF.toast)SF.toast('⬇️ '+files.length+' foto'+(files.length>1?'s baixadas':' baixada'));}
    catch(e){if(SF.toast)SF.toast('Não deu para preparar as fotos agora. Tente de novo.');}
    b.disabled=false;b.textContent=txt;conta();};
  S.on=()=>{S.ativo=true;raiz.classList.add('sfSelOn');S.bar=document.createElement('div');S.bar.className='sfSelBar';
    S.bar.innerHTML='<b></b><button class="gh tds" type="button">Todas</button><button class="cp" type="button">📤 Compartilhar</button><button class="sv" type="button">⬇️ Salvar</button><button class="gh ok" type="button">Pronto</button>';
    document.body.append(S.bar);S.bar.querySelector('.cp').onclick=e=>age(e.currentTarget,false);S.bar.querySelector('.sv').onclick=e=>age(e.currentTarget,true);
    S.bar.querySelector('.ok').onclick=()=>S.off();S.bar.querySelector('.tds').onclick=()=>{const all=[...raiz.querySelectorAll('[data-sel]')],tudo=all.every(x=>x.classList.contains('sel'));all.forEach(x=>{x.classList.toggle('sel',!tudo);if(!tudo)pega(x).catch(()=>{});});conta();};conta();};
  S.off=()=>{S.ativo=false;raiz.classList.remove('sfSelOn');raiz.querySelectorAll('[data-sel].sel').forEach(x=>x.classList.remove('sel'));if(S.bar)S.bar.remove();S.bar=null;if(aoSair)aoSair();};
  S.toca=el=>{el.classList.toggle('sel');if(el.classList.contains('sel'))pega(el).catch(()=>{});conta();};
  return S;};
/* ---------- fotos EDITADAS no lugar das originais (17/12, pedido do Áthila: "recebe a bruta, edita e substitui") ----------
   A lista vem de selfie/editadas.json (pasta do Drive onde o Muse salva). Casamento editada ↔ original:
   1) código da foto no nome (id inteiro ou os 4 últimos), 2) data + tipo + hora HHMM + nome da pessoa + nome do cliente. */
SF.edImg=(id,w)=>'https://lh3.googleusercontent.com/d/'+id+'=w'+w;
SF.ED={l:null,m:{},t:0};
SF.edTk=s=>SF.norm(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
SF.edPerto=(a,b)=>{if(a===b)return true;if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1)return false;
  const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=0;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);}
  return d[m][n]<=(a.length>=7?2:1);};
SF.ED_FORA=new Set(['de','da','do','das','dos','e','loja','mendes','cliente','fachada','ponto','extra','novo','feed','story','jpg','com','time']);
SF.edCasa=(fotos,time,eds)=>{const out={};if(!eds||!eds.length)return out;
  const U={};eds.forEach(e=>{const m=String(e.n||'').match(/^(\d{4}-\d{2}-\d{2})_(feed|story)_(.+?)(?:\.[a-z]+)?$/i);if(!m)return;const k=m[1]+'|'+m[3].toLowerCase();
    const u=U[k]||(U[k]={dia:m[1],tk:SF.edTk(m[3]),f:[],s:[],t:e.t||0});(m[2].toLowerCase()==='feed'?u.f:u.s).push(e);u.t=Math.min(u.t||e.t,e.t||u.t);});
  const unid=[];Object.values(U).forEach(u=>{const n=Math.max(u.f.length,u.s.length);u.f.sort((a,b)=>a.t-b.t);u.s.sort((a,b)=>a.t-b.t);
    for(let i=0;i<n;i++){const tk=u.tk;unid.push({dia:u.dia,tk,f:u.f[i]||u.f[0],s:u.s[i]||u.s[0],t:(u.f[i]||u.s[i]||{}).t||0,
      tp:tk.includes('fachada')?'e':tk.includes('extra')?'x':tk.includes('novo')?'n':tk.includes('cliente')?'c':'',hh:tk.find(x=>/^\d{4}$/.test(x))||''});}});
  const orig=(fotos||[]).filter(f=>!f.virtual&&f.st!=='nao'&&(['e','c','x','n'].includes(SF.tipo(f))||SF.ehRg(SF.tipo(f))));
  const par=[];unid.forEach((u,ui)=>{orig.forEach(o=>{if(SF.dia(o.t)!==u.dia)return;const tp=SF.tipo(o);if(u.tp&&u.tp!==tp)return;
    const id=String(o.id).toLowerCase();let sc=0;if(u.tk.includes(id)||u.tk.includes(id.slice(-4)))sc=100;
    else{if(u.hh){const hm=SF.hora(o.t).split(':'),dm=Math.abs((+u.hh.slice(0,2)*60+ +u.hh.slice(2))-(+hm[0]*60+ +hm[1]));if(dm<=2)sc+=10-dm;else return;}
      const pn=SF.edTk((time&&time[o.u]||{}).n).filter(x=>!SF.ED_FORA.has(x)),ct=SF.edTk(o.cli).filter(x=>!SF.ED_FORA.has(x)&&x.length>=2);
      const resto=u.tk.filter(x=>!SF.ED_FORA.has(x)&&!/^\d{4}$/.test(x));
      if(pn[0]&&resto.includes(pn[0]))sc+=4;
      let cc=0;ct.forEach(c=>{if(resto.some(r=>SF.edPerto(r,c)))cc++;});if(!cc&&!sc)return;sc+=cc*3;if(!cc&&sc<10)return;
      if(!u.tp)sc-=1;}
    par.push({ui,o,sc});});});
  par.sort((a,b)=>b.sc-a.sc||a.o.t-b.o.t||unid[a.ui].t-unid[b.ui].t);
  const usada=new Set();par.forEach(p=>{if(usada.has(p.ui)||out[p.o.id])return;usada.add(p.ui);out[p.o.id]={f:unid[p.ui].f,s:unid[p.ui].s};});
  return out;};
SF.edCarrega=async(forca)=>{if(!SF.ED.l){try{SF.ED.l=JSON.parse(localStorage.getItem('amd-ed-lista')||'null');}catch(e){}}
  if(forca||Date.now()-SF.ED.t>5*60e3){SF.ED.t=Date.now();try{const r=await fetch(SF.BASE+'editadas.json?v='+Date.now(),{cache:'no-store'});const j=await r.json();if(j&&Array.isArray(j.fotos)){SF.ED.l=j.fotos;try{localStorage.setItem('amd-ed-lista',JSON.stringify(j.fotos));}catch(e){}}}catch(e){}}
  return SF.ED.l||[];};
SF.edPrepara=async(fotos,time)=>{const l=await SF.edCarrega();SF.ED.m=SF.edCasa(fotos,time,l);return SF.ED.m;};
SF.edDe=id=>(SF.ED.m||{})[id]||null;
/* prévia e foto grande: editada (feed) se existir, senão a original */
SF.edMini=id=>{const e=SF.edDe(id);return e&&e.f?SF.edImg(e.f.id,400):e&&e.s?SF.edImg(e.s.id,400):null;};
SF.edBig=id=>{const e=SF.edDe(id);return e&&e.f?SF.edImg(e.f.id,1600):e&&e.s?SF.edImg(e.s.id,1600):null;};
/* item do visualizador para uma foto do jogo (usa a editada quando existir) */
SF.itemFoto=(f,time,big,src)=>{const p=(time||{})[f.u]||{},[,t1]=SF.rotItem(f,time),ed=SF.editavel(f);
  const nome=v=>SF.dia(f.t)+'_'+(p.n||'')+'_'+(f.cli||t1||'foto')+'_'+String(f.id).slice(-4)+(ed?(v==='s'?'_story':'_feed'):'');
  const arte=v=>async()=>{const r=await big();return ed&&r?SF.arteUrl(f,time,r,v,1080):r;};
  return {src:src||'',big:arte('f'),vers:ed?{f:arte('f'),s:arte('s')}:null,selo:ed?{de:()=>SF.seloDe(f),poe:k=>SF.seloPoe(f.id,k)}:null,arq:async v=>SF.srcArq(await arte(v||'f')(),nome(v||'f')),tit:t1,sub:(p.n||'')+' · '+SF.quando(f.t)};};
/* miniatura com a arte (feed) */
SF.miniArte=async(f,time,raw)=>raw&&SF.editavel(f)?SF.arteUrl(f,time,raw,'f',360):raw;
/* ---------- ARTE "Time Áthila Mendes em campo" feita no próprio aparelho (17/12, pedido do Áthila: tirar a edição do Muse) ----------
   Mesmo layout das editadas do Muse: foto em cima, faixa azul-escura, selo Dividir = Crescer e rodapé Áthila Mendes | @athilamendes.
   A foto bruta continua guardada; a arte é desenhada na hora (miniatura, foto grande, compartilhar), então vale também para as fotos antigas. */
SF.EDITA_TP={e:1,c:1,x:1,n:1};
/* 18/12 (pedido do Áthila): os 6 valores se alternam nas artes (cada foto o seu, fixo) e dá para trocar na foto aberta antes de compartilhar/salvar. Arquivos em arte/valores/ (selos transparentes do Drive "Valores Áthila Mendes", clareados para a faixa azul). */
SF.SELOS=[['dividir-crescer','Dividir = Crescer'],['visao-longo-prazo','Visão de longo prazo'],['lucratividade','Lucratividade'],['inovacao-criatividade','Inovação e criatividade'],['proatividade','Proatividade'],['autorresponsabilidade','Autorresponsabilidade']];
SF._seloEsc=()=>{try{return JSON.parse(localStorage.getItem('amd-cm-selo')||'{}')||{};}catch(e){return {};}};
SF.seloDe=f=>{const id=String((f&&f.id)||''),e=SF._seloEsc()[id];if(e!=null&&SF.SELOS[e])return +e;let h=7;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return h%SF.SELOS.length;};
SF.seloPoe=(id,k)=>{const m=SF._seloEsc();m[id]=k;try{localStorage.setItem('amd-cm-selo',JSON.stringify(m));}catch(e){}};
SF._seloImg={};SF.seloSrc=k=>SF.BASE+'arte/valores/'+SF.SELOS[k][0]+'.webp';
SF.seloImg=k=>SF._seloImg[k]||(SF._seloImg[k]=SF._img(SF.seloSrc(k)).catch(()=>{delete SF._seloImg[k];return null;}));
SF.editavel=f=>!!(f&&!f.virtual&&SF.EDITA_TP[SF.tipo(f)]);
SF.arteFrase=(f)=>{const c=String(f.cli||'').trim(),tp=SF.tipo(f);return tp==='e'?c:tp==='c'?'Cliente: '+c:tp==='x'?'Ponto extra: '+c:tp==='n'?'Cliente novo: '+c:c;};
SF._img=src=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src;});
SF._arteAssets=null;
SF.arteAssets=()=>SF._arteAssets||(SF._arteAssets=Promise.all([SF._img(SF.BASE+'arte/logo-athila-branca.png').catch(()=>null),SF._img(SF.BASE+'arte/dividir-crescer.webp').catch(()=>null),
  (window.FontFace&&document.fonts?Promise.all([500,700,800].map(w=>new FontFace('ArteMont','url('+SF.BASE+'arte/mont-'+w+'.woff2)',{weight:String(w)}).load().then(ff=>document.fonts.add(ff)))).catch(()=>{}):Promise.resolve())]));
SF._linhas=(x,t,max)=>{const w=String(t).split(/\s+/);const L=[];let a='';w.forEach(p=>{const b=a?a+' '+p:p;if(x.measureText(b).width>max&&a){L.push(a);a=p;}else a=b;});if(a)L.push(a);return L;};
SF._espaco=(x,t,px,y,ls)=>{let cx=px;for(const ch of t){x.fillText(ch,cx,y);cx+=x.measureText(ch).width+ls;}};
SF._borrado=(x,im,W,H,y0)=>{const t=document.createElement('canvas');t.width=24;t.height=Math.max(8,Math.round(24*H/W));const tx=t.getContext('2d');
  const r=Math.max(t.width/im.width,t.height/im.height),w=im.width*r,h=im.height*r;tx.drawImage(im,(t.width-w)/2,(t.height-h)/2,w,h);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(t,0,y0,W,H);};
/* k: 'f' feed 1080x1350, 's' story 1080x1920; larg = largura final em px */
/* faixa vertical (0..1) onde estão as pessoas: rostos (FaceDetector, quando o celular tem) ou tons de pele */
SF.PESSOAS=new WeakMap();
SF._pessoas=async im=>{if(SF.PESSOAS.has(im))return SF.PESSOAS.get(im);let r=null;const H0=im.naturalHeight||im.height,W0=im.naturalWidth||im.width;
  try{if(window.FaceDetector){const fs=await new FaceDetector({fastMode:true,maxDetectedFaces:10}).detect(im);if(fs&&fs.length){let t=1,b=0;fs.forEach(f=>{const bb=f.boundingBox;t=Math.min(t,(bb.y-bb.height*.6)/H0);b=Math.max(b,(bb.y+bb.height*2.2)/H0);});let cy=0;fs.forEach(f=>{cy+=(f.boundingBox.y+f.boundingBox.height*.5)/H0;});cy/=fs.length;r={t:Math.max(0,t),b:Math.min(1,b),rosto:1,cy:Math.min(1,cy+.08),ft:t};}}}catch(e){}
  if(!r){try{const w=48,h=Math.max(8,Math.round(48*H0/W0)),c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.drawImage(im,0,0,w,h);const d=cx.getImageData(0,0,w,h).data,lin=new Array(h).fill(0);let tot=0;
    for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4,R=d[i],G=d[i+1],B=d[i+2],Y=.299*R+.587*G+.114*B,Cb=128-.169*R-.331*G+.5*B,Cr=128+.5*R-.419*G-.081*B;if(Y>45&&Cb>=77&&Cb<=127&&Cr>=137&&Cr<=173&&R>G&&R>B){lin[y]++;tot++;}}
    if(tot>w*h*.01){let a=0,t=0,b=h-1;const lim=tot*.04;for(let y=0;y<h;y++){a+=lin[y];if(a>=lim){t=y;break;}}a=0;for(let y=h-1;y>=0;y--){a+=lin[y];if(a>=lim){b=y;break;}}
      let cs=0;for(let y=0;y<h;y++)cs+=y*lin[y];const tt=t/h,bb=(b+1)/h,alt=bb-tt;r={t:Math.max(0,tt-alt*.10),b:Math.min(1,bb+alt*.06),cy:(cs/tot+.5)/h};}}catch(e){}}
  SF.PESSOAS.set(im,r);return r;};
/* retângulo da foto na área W x FH: preenche a largura se as pessoas couberem; senão encolhe só o necessário */
SF._encaixa=(w0,h0,W,FH,bx)=>{/* 17/12 (padrão dele): sempre preenche a largura (sem faixa azul); centro das pessoas um pouco abaixo do meio para sobrar espaço acima das cabeças */
  const r=Math.max(W/w0,FH/h0),w=w0*r,h=h0*r;const cy=bx&&bx.cy!=null?bx.cy:0.45;
  let y=FH*.55-cy*h;if(bx&&bx.rosto&&bx.ft!=null&&bx.ft*h+y<0)y=-bx.ft*h;y=Math.min(0,Math.max(FH-h,y));return {x:(W-w)/2,y,w,h};};
SF.arteFoto=async(src,f,nome,k,larg)=>{const [[logo,selo0],im,selo1]=await Promise.all([SF.arteAssets(),SF._img(src),SF.seloImg(SF.seloDe(f))]);const selo=selo1||selo0;
  /* medidas: foto maior (pessoas em destaque) e faixa de texto mais compacta (17/12) */
  const M=k==='s'?{H:1920,FY:1320,bar:28,tf:39,tl:2.4,nf:64,nw:650,sf:34,sl:44,sx:771,sy:130,ss:254,ry:1770,lh:46,af:40}
                 :{H:1350,FY:940,bar:22,tf:34,tl:2,nf:56,nw:640,sf:30,sl:38,sx:816,sy:48,ss:200,ry:1282,lh:40,af:35};
  const W=1080,H=M.H,FY=M.FY,s=(larg||W)/W;const cv=document.createElement('canvas');cv.width=Math.round(W*s);cv.height=Math.round(H*s);const x=cv.getContext('2d');x.scale(s,s);
  x.fillStyle='#0d1b3e';x.fillRect(0,0,W,H);
  /* foto: pessoas em destaque, o mínimo de faixa lateral, sem cortar cabeças (17/12, pedido do Áthila) */
  {const bx=await SF._pessoas(im),R=SF._encaixa(im.width,im.height,W,FY,bx);
   if(R.w<W-2){SF._borrado(x,im,W,FY,0);x.fillStyle='rgba(13,27,62,.55)';x.fillRect(0,0,W,FY);}
   x.save();x.beginPath();x.rect(0,0,W,FY);x.clip();x.drawImage(im,R.x,R.y,R.w,R.h);x.restore();}
  /* faixa */
  x.save();x.beginPath();x.rect(0,FY,W,H-FY);x.clip();SF._borrado(x,im,W,H-FY,FY);x.fillStyle='rgba(13,27,62,.80)';x.fillRect(0,FY,W,H-FY);
  let g=x.createRadialGradient(W*.88,FY+40,10,W*.88,FY+40,520);g.addColorStop(0,'rgba(90,30,70,.55)');g.addColorStop(1,'rgba(90,30,70,0)');x.fillStyle=g;x.fillRect(0,FY,W,H-FY);
  g=x.createLinearGradient(0,FY,0,H);g.addColorStop(0,'rgba(13,27,62,0)');g.addColorStop(.55,'rgba(13,27,62,.35)');g.addColorStop(1,'rgba(13,27,62,.95)');x.fillStyle=g;x.fillRect(0,FY,W,H-FY);x.restore();
  const L=64,y0=FY+M.bar;x.fillStyle='#f5c000';x.fillRect(L,y0,96,10);
  x.textBaseline='alphabetic';x.font='800 '+M.tf+'px ArteMont, Montserrat, Arial, sans-serif';x.fillStyle='#f5c000';const ty=y0+M.tf*2;SF._espaco(x,'TIME ÁTHILA MENDES EM CAMPO',L,ty,M.tl);
  /* nome */
  let fs=M.nf,ln;for(;fs>=40;fs-=4){x.font='700 '+fs+'px ArteMont, Montserrat, Arial, sans-serif';ln=SF._linhas(x,(nome||'Time')+' em campo.',M.nw);if(ln.length<=2)break;}
  x.fillStyle='#fff';let y=ty+fs*1.2;ln.slice(0,3).forEach(t=>{x.fillText(t,L,y);y+=fs*1.18;});
  x.font='500 '+M.sf+'px ArteMont, Montserrat, Arial, sans-serif';x.fillStyle='rgba(235,238,245,.92)';const fr=SF._linhas(x,SF.arteFrase(f),M.nw+10).slice(0,2);y+=-fs*1.18+M.sl+4;fr.forEach(t=>{x.fillText(t,L,y);y+=M.sl;});
  /* selo */
  if(selo){const rx=M.sx+M.ss,bw=Math.min(M.ss*1.3,rx-(L+M.nw)-16),bh=M.ss,q=Math.min(bw/selo.width,bh/selo.height),w=selo.width*q,h=selo.height*q;x.drawImage(selo,rx-w,FY+M.sy+(bh-h)/2,w,h);}
  /* rodapé */
  if(logo){const lh=M.lh,lw=logo.width*lh/logo.height;x.drawImage(logo,L,M.ry,lw,lh);x.fillStyle='#f5c000';x.fillRect(L+lw+22,M.ry+5,4,lh-10);
    x.font='800 '+M.af+'px ArteMont, Montserrat, Arial, sans-serif';x.fillText('@athilamendes',L+lw+46,M.ry+lh*.86);}
  return cv;};
SF.ARTE=new Map();
/* devolve URL (blob) da arte; cache por foto/formato/tamanho */
SF.arteUrl=(f,time,src,k,larg)=>{const key=f.id+'|'+k+'|'+larg+'|'+(src||'').length+'|'+SF.seloDe(f);if(SF.ARTE.has(key))return SF.ARTE.get(key);
  const p=(async()=>{if(!src)return '';const cv=await SF.arteFoto(src,f,((time||{})[f.u]||{}).n||'',k,larg);const b=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',larg>=1000?.9:.8));return URL.createObjectURL(b);})().catch(()=>src);
  SF.ARTE.set(key,p);return p;};
/* ---------- ÁLBUM DO TIME (18/12, pedido do Áthila): figurinha de cada jogador (estilo cromo de álbum de Copa, desenho próprio) e FOTO DO TIME posada como time de futebol ---------- */
SF.albumMembros=time=>Object.entries(time||{}).filter(([u,p])=>p&&p.n&&!/^pre-/.test(u)&&!p.j&&!SF.obs(p)).map(([u,p])=>({u,n:p.n,l:p.l||''}));
SF._alb={rr:(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();},
  F:(w,s)=>w+' '+s+'px Montserrat, system-ui, sans-serif',
  fit:(x,t,w0,s,max)=>{let f=s;x.font=SF._alb.F(w0,f);while(f>14&&x.measureText(t).width>max){f-=2;x.font=SF._alb.F(w0,f);}return f;},
  fontes:async()=>{try{await Promise.all(['900 80px Montserrat','800 40px Montserrat','700 30px Montserrat','600 30px Montserrat'].map(f=>document.fonts.load(f)));}catch(e){}},
  escudo:async(x,cx,cy,r,camp)=>{const A=SF._alb;x.save();x.beginPath();x.moveTo(cx-r,cy-r*.9);x.lineTo(cx+r,cy-r*.9);x.lineTo(cx+r,cy+r*.15);x.quadraticCurveTo(cx+r*.9,cy+r*.85,cx,cy+r*1.15);x.quadraticCurveTo(cx-r*.9,cy+r*.85,cx-r,cy+r*.15);x.closePath();
    x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=14;x.fill();x.shadowColor='transparent';x.lineWidth=r*.09;x.strokeStyle='#f5c000';x.stroke();x.clip();
    const lg=camp&&camp.logo?await SF.carregaImg(camp.logo):null;
    if(lg){const s=Math.min(r*1.6/lg.width,r*1.5/lg.height);x.drawImage(lg,cx-lg.width*s/2,cy-lg.height*s/2+r*.05,lg.width*s,lg.height*s);}
    else{x.fillStyle='#0d1b3e';x.fillRect(cx-r,cy-r,r*2,r*.55);x.fillStyle='#f5c000';x.font=A.F(900,r*.32);x.textAlign='center';x.fillText('★ ★ ★',cx,cy-r*.55);x.fillStyle='#0d1b3e';x.font=A.F(900,r*.72);x.fillText('CM',cx,cy+r*.55);}
    x.restore();},
  pontinhos:(x,a,b,w,h,c)=>{x.save();x.fillStyle=c;for(let j=b;j<b+h;j+=22)for(let i=a+((j/22)%2?11:0);i<a+w;i+=22){x.beginPath();x.arc(i,j,3.2,0,7);x.fill();}x.restore();}};
/* p: {u,n,l,pos,pts,fotos,com}  -> canvas 1080x1350 */
/* faixa no pé da imagem com a assinatura das 3 marcas EITAH (24/12) */
SF.rodape3=async cv=>{const pe=await SF.carregaImg(SF.BASE+'../marca/assinatura-games.svg');if(!pe)return cv;const f=104,c=document.createElement('canvas');c.width=cv.width;c.height=cv.height+f;const x=c.getContext('2d');
  x.fillStyle='#181311';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);const y=cv.height+(f-80)/2,m=c.width/2;x.drawImage(pe,m-345,y,457,80);x.font=SF._alb.F(900,36);x.textAlign='left';x.fillStyle='#fff';x.fillText('@eitahlive',m+136,y+66);return c;};
SF.cardFigurinha=async({p,camp,ano})=>{const A=SF._alb;await A.fontes();const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.textAlign='center';
  ano=ano||String(new Date(SF.agora()).getFullYear());
  x.fillStyle='#ece6da';x.fillRect(0,0,W,H);A.rr(x,24,24,W-48,H-48,44);x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=24;x.fill();x.shadowColor='transparent';
  const I=58,IW=W-I*2,IH=H-I*2;x.save();A.rr(x,I,I,IW,IH,30);x.clip();
  let g=x.createLinearGradient(0,I,0,I+IH);g.addColorStop(0,'#1f3a8a');g.addColorStop(.62,'#0d1b3e');g.addColorStop(1,'#0a1430');x.fillStyle=g;x.fillRect(I,I,IW,IH);
  x.save();x.translate(W/2,520);x.rotate(-.32);x.fillStyle='#f5c000';x.fillRect(-900,-150,1800,300);x.fillStyle='#e5005e';x.fillRect(-900,150,1800,40);x.restore();
  A.pontinhos(x,I,I,IW,860,'rgba(255,255,255,.07)');
  const gl=x.createRadialGradient(W/2,560,40,W/2,560,520);gl.addColorStop(0,'rgba(255,255,255,.28)');gl.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(I,I,IW,IH);
  /* jogador */
  const bi=await SF.bonecoImg(p.u,p.n,700);const im=bi?await SF.carregaImg(bi):null;const PY=968;
  if(im){x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=30;x.shadowOffsetY=12;x.drawImage(im,(W-700)/2,PY-910+10,700,910);x.restore();}
  /* número na camisa */
  if(p.pos){x.font=A.F(900,92);x.fillStyle='#f5c000';x.strokeStyle='#0d1b3e';x.lineWidth=8;x.strokeText(String(p.pos),W/2,PY-34);x.fillText(String(p.pos),W/2,PY-34);}
  /* topo: selo e escudo */
  x.textAlign='left';x.fillStyle='#fff';x.font=A.F(900,34);x.fillText('CHAMPIONS',I+34,I+66);x.fillText('MENDES',I+34,I+104);x.fillStyle='#f5c000';x.font=A.F(800,30);x.fillText(ano,I+34,I+142);
  await A.escudo(x,W-I-96,I+104,66,camp);x.textAlign='center';
  /* placa do nome */
  const PL=PY;x.fillStyle='#fff';x.fillRect(I,PL,IW,150);x.fillStyle='#e5005e';x.fillRect(I,PL,IW,10);
  const nm=String(p.n||'').toUpperCase();A.fit(x,nm,900,78,IW-80);x.fillStyle='#0d1b3e';x.fillText(nm,W/2,PL+92);
  x.font=A.F(800,32);x.fillStyle='#e5005e';x.fillText(String(p.l||'Jogador').toUpperCase()+' · '+(camp&&camp.nome?String(camp.nome).toUpperCase():'TIME'),W/2,PL+136);
  /* números */
  const st=[['PONTOS NO MÊS',p.pts],['POSIÇÃO',p.pos?p.pos+'º':'—'],['FOTOS',p.fotos||0],['COM CLIENTE',p.com||0]],bw=(IW-60-3*14)/4,by=PL+178;
  st.forEach(([t,v],i)=>{const bx=I+30+i*(bw+14);A.rr(x,bx,by,bw,118,18);x.fillStyle='rgba(255,255,255,.09)';x.fill();x.strokeStyle='rgba(245,192,0,.55)';x.lineWidth=2;x.stroke();
    x.fillStyle='#f5c000';x.font=A.F(900,48);x.fillText(String(v==null?0:v),bx+bw/2,by+60);x.fillStyle='rgba(255,255,255,.8)';A.fit(x,t,700,19,bw-14);x.fillText(t,bx+bw/2,by+96);});
  x.restore();
  x.fillStyle='#9a8f7f';x.font=A.F(700,22);x.fillText('FIGURINHA OFICIAL DO TIME · @eitahlive',W/2,H-30);
  return SF.rodape3(cv);};
/* foto do time posada: até 3 fileiras, a de trás em pé e maior. L = [{u,n,l,pos}] */
SF.cardFotoTime=async({L,camp,ano,titulo})=>{const A=SF._alb;await A.fontes();const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');x.textAlign='center';
  ano=ano||String(new Date(SF.agora()).getFullYear());
  /* arquibancada + gramado */
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1430');g.addColorStop(.45,'#1f3a8a');g.addColorStop(.46,'#2f8f3a');g.addColorStop(1,'#1d6b2a');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.05)';for(let r=0;r<9;r++){const y=250+r*30;x.fillRect(0,y,W,14);}
  for(let i=0;i<70;i++){x.fillStyle=['#f5c000','#e5005e','#fff','#7a2cf0'][i%4];x.globalAlpha=.25;x.beginPath();x.arc((i*157)%W,255+((i*61)%260),6,0,7);x.fill();}x.globalAlpha=1;
  const sp=(cx)=>{const r=x.createRadialGradient(cx,0,10,cx,0,420);r.addColorStop(0,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,W,H);};sp(120);sp(W-120);
  for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(0,0,0,.05)';x.beginPath();const y0=621+i*90;x.moveTo(0,y0);x.lineTo(W,y0);x.lineTo(W,y0+90);x.lineTo(0,y0+90);x.fill();}
  /* título */
  x.fillStyle='#fff';const tt=String(titulo||(camp&&camp.nome)||'Nosso time').toUpperCase();A.fit(x,tt,900,76,W-120);x.fillText(tt,W/2,112);
  x.fillStyle='#f5c000';x.font=A.F(800,32);x.fillText('FOTO OFICIAL · CHAMPIONS MENDES '+ano,W/2,160);
  await A.escudo(x,W/2,215,34,camp);
  /* fileiras: a da frente (melhores do mês) maior e embaixo; as de trás sobem e diminuem um pouco */
  const n=L.length,porFila=n<=5?n:n<=12?Math.ceil(n/2):Math.ceil(n/3),filas=[];for(let i=0;i<n;i+=porFila)filas.push(L.slice(i,i+porFila));
  const NF=filas.length,imgs=await Promise.all(L.map(p=>SF.bonecoImg(p.u,p.n,400).then(s=>s?SF.carregaImg(s):null)));const idx=new Map(L.map((p,i)=>[p,i]));
  const geo=[];let y=1110;filas.forEach((fl,f)=>{const bw=Math.min(340*(1-f*.1),(W-40)/fl.length*1.42),bh=bw*1.3;geo.push({fl,bw,bh,y});y-=bh*(NF>2?.42:.52);});
  for(let f=NF-1;f>=0;f--){const {fl,bw,bh,y}=geo[f],esp=fl.length>1?Math.min(bw*.8,(W-40-bw)/(fl.length-1)):0,x0=W/2-esp*(fl.length-1)/2;
    fl.forEach((p,i)=>{const cx=x0+i*esp,im=imgs[idx.get(p)];x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(cx,y+2,bw*.34,bw*.06,0,0,7);x.fill();if(im)x.drawImage(im,cx-bw/2,y-bh,bw,bh);});}
  /* bola na frente */
  x.fillStyle='#fff';x.font='64px system-ui, "Apple Color Emoji","Segoe UI Emoji",sans-serif';x.fillText('⚽',W/2,1165);
  /* legenda com os nomes, como nas fotos oficiais */
  const nomes=fl=>fl.map(p=>(p.pos===1?'⭐ ':'')+String(p.n||'').split(/\s+/)[0]).join(' · ');
  const leg=NF===1?[['',nomes(filas[0])]]:filas.map((fl,f)=>[f===0?'Frente: ':f===NF-1?'Atrás: ':'Meio: ',nomes(fl)]).reverse();
  const LH=40,LY=H-30-leg.length*LH-24;A.rr(x,40,LY,W-80,leg.length*LH+30,18);x.fillStyle='rgba(10,20,48,.82)';x.fill();
  leg.forEach(([r,t],i)=>{const tx=r+t;A.fit(x,tx,700,27,W-130);x.fillStyle='#fff';x.fillText(tx,W/2,LY+44+i*LH);});
  return SF.rodape3(cv);};
/* itens do visualizador: 1º a foto do time, depois uma figurinha por jogador (ordem do ranking do mês) */
SF.albumItens=({lista,time,camp})=>{const T=SF.agora(),P=SF.placar(lista||[],time,{mes:SF.mes(T)}),M=new Map(P.map(p=>[p.u,p]));
  const L=SF.albumMembros(time).map(m=>Object.assign({},m,M.get(m.u)||{pts:0,fotos:0,com:0})).sort((a,b)=>(a.pos||999)-(b.pos||999)||String(a.n).localeCompare(b.n));
  const cache={};const url=(k,fn)=>cache[k]||(cache[k]=fn().then(cv=>new Promise(ok=>cv.toBlob(b=>ok(URL.createObjectURL(b)),'image/jpeg',.92))));
  const it=[{src:'',big:()=>url('time',()=>SF.cardFotoTime({L,camp})),arq:async()=>SF.srcArq(await url('time',()=>SF.cardFotoTime({L,camp})),'foto-do-time'),tit:'📸 Foto do time',sub:L.length+' jogadores · arraste para ver as figurinhas'}];
  L.forEach(p=>it.push({src:'',big:()=>url(p.u,()=>SF.cardFigurinha({p,camp})),arq:async()=>SF.srcArq(await url(p.u,()=>SF.cardFigurinha({p,camp})),'figurinha_'+p.n),tit:'🃏 Figurinha: '+p.n,sub:(p.l||'')+(p.pos?' · '+p.pos+'º no mês':'')}));
  return it;};

/* ---------- TROCAR FOTO DO JOGADOR (19/12, pedido do Áthila): foto da galeria ou câmera, ajusta o rosto, recorta o cabeção maior. Painel: qualquer jogador; jogo: a própria ---------- */
SF.trocaFoto=({u,n,c,R})=>new Promise(fim=>{const e=SF.esc;let d=document.getElementById('sfTf');if(d)d.remove();
  if(!document.getElementById('sfTfCss')){const st=document.createElement('style');st.id='sfTfCss';st.textContent=`#sfTf{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:12px}
#sfTf .in{background:var(--card,#fff);color:inherit;border-radius:20px;padding:16px;width:min(420px,100%);max-height:96dvh;overflow:auto;display:grid;gap:10px;text-align:center}
#sfTf h3{margin:0;font-size:19px}#sfTf .sub{margin:0;font-size:14px;opacity:.8}
#sfTf .pv{display:grid;place-items:center;min-height:170px}#sfTf .cr{position:relative;width:220px;height:220px;border-radius:50%;overflow:hidden;border:6px solid #ffc400;background:#33427a;touch-action:none;cursor:grab}
#sfTf .cr img{position:absolute;max-width:none;user-select:none;-webkit-user-drag:none;pointer-events:none}
#sfTf .bt2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sfTf .bt2>*{margin:0;width:100%;display:flex;align-items:center;justify-content:center;border-radius:12px;font-weight:900;padding:.75em .4em;cursor:pointer;font-size:15px;border:0}
#sfTf .gal{background:#fb6a03;color:#fff}#sfTf .cam{background:#2e2420;color:#fff}#sfTf .sx button{background:#eee;color:#111}#sfTf .sx button.on{background:#7a2cf0;color:#fff}
#sfTf .ok{background:#16a34a;color:#fff}#sfTf .no{background:transparent;border:2px solid #999!important;color:inherit}#sfTf input[type=range]{width:100%}#sfTf .err{color:#e11d48;font-weight:800;margin:0;min-height:1em}`;document.head.append(st);}
  d=document.createElement('div');d.id='sfTf';let SX=SF.sexo(u)||'',IM=null,R0=null;
  d.innerHTML='<div class="in" role="dialog" aria-label="Trocar foto"><h3>📷 Trocar foto de '+e(n||'')+'</h3><p class="sub">Use uma foto nítida, de frente e com boa luz. O cabeção é recortado sozinho.</p>'+
   '<div class="pv"><span class="bo">'+SF.boneco(u,n,1,150)+'</span><div class="cr" hidden><img alt=""></div></div>'+
   '<label class="zl" hidden>🔍 Aproximar<input type="range" min="30" max="110" value="68"></label><p class="sub dc" hidden>Arraste a foto para o rosto ficar no meio do círculo.</p>'+
   '<div class="bt2"><label class="gal">🖼️ Da galeria<input type="file" accept="image/*" hidden></label><label class="cam">📸 Tirar agora<input type="file" accept="image/*" capture="user" hidden></label></div>'+
   '<div class="bt2 sx"><button type="button" data-sx="m" class="'+(SX==='m'?'on':'')+'">👨 Masculino</button><button type="button" data-sx="f" class="'+(SX==='f'?'on':'')+'">👩 Feminino</button></div>'+
   '<div class="bt2"><button type="button" class="ok" disabled>✅ Salvar</button><button type="button" class="no">Cancelar</button></div><p class="err"></p></div>';
  document.body.append(d);const q=s=>d.querySelector(s),cr=q('.cr'),im=q('.cr img'),er=q('.err'),ok=q('.ok');
  const fecha=v=>{d.remove();fim(v);};q('.no').onclick=()=>fecha(false);d.onclick=ev=>{if(ev.target===d)fecha(false);};
  const pinta=()=>{if(!IM)return;const W=IM.naturalWidth||IM.width,H=IM.naturalHeight||IM.height;SF.rostoLim(R0,W,H);const box=cr.clientWidth||220,sc=box/(R0.s*W);
    im.style.width=(W*sc)+'px';im.style.height=(H*sc)+'px';im.style.left=(box/2-R0.cx*W*sc)+'px';im.style.top=(box/2-R0.cy*H*sc)+'px';};
  d.querySelectorAll('input[type=file]').forEach(inp=>inp.onchange=async ev=>{const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;er.textContent='';
    try{const bm=await SF._decod(new Blob([await f.arrayBuffer()],{type:f.type||'image/jpeg'})),W0=bm.naturalWidth||bm.width,H0=bm.naturalHeight||bm.height,k=Math.min(1,1600/Math.max(W0,H0)),cv=document.createElement('canvas');cv.width=Math.round(W0*k);cv.height=Math.round(H0*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);if(bm.close)try{bm.close();}catch(x){}
      const P={img:cv.toDataURL('image/jpeg',.92)};IM=await new Promise((a,b)=>{const i=new Image();i.onload=()=>a(i);i.onerror=b;i.src=P.img;});R0=await SF.rostoAuto(IM);
      im.src=P.img;cr.hidden=false;q('.bo').hidden=true;q('.zl').hidden=false;q('.dc').hidden=false;q('.zl input').value=Math.round((1.3-R0.s)*100);ok.disabled=false;pinta();}
    catch(err){er.textContent='Não consegui abrir a foto. Tente outra.';}});
  q('.zl input').oninput=ev=>{if(R0){R0.s=1.3-Number(ev.target.value)/100;pinta();}};
  {let dr=null;cr.onpointerdown=ev=>{if(!R0)return;dr={x:ev.clientX,y:ev.clientY,cx:R0.cx,cy:R0.cy};try{cr.setPointerCapture(ev.pointerId);}catch(x){}};
   cr.onpointermove=ev=>{if(!dr||!IM)return;const W=IM.naturalWidth,H=IM.naturalHeight,sc=cr.clientWidth/(R0.s*W);R0.cx=Math.max(0,Math.min(1,dr.cx-(ev.clientX-dr.x)/sc/W));R0.cy=Math.max(0,Math.min(1,dr.cy-(ev.clientY-dr.y)/sc/H));pinta();};
   cr.onpointerup=cr.onpointercancel=()=>{dr=null;};}
  d.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>{SX=b.dataset.sx;d.querySelectorAll('[data-sx]').forEach(y=>y.classList.toggle('on',y===b));if(!IM)q('.bo').innerHTML=SF.boneco(u,n,1,150,SX);er.textContent='';});
  ok.onclick=async()=>{if(!IM)return;if(!SX){er.textContent='Escolha: masculino ou feminino.';return;}ok.disabled=true;ok.textContent='✂️ Recortando…';
    try{const du=SF.avSx(SF.rostoCorta(IM,R0),SX);let cb=null;try{cb=(await SF.cabecaCorta(IM,R0)).du;}catch(x){}
      ok.textContent='Salvando…';await SF.S.set(R+'/av/'+c+'/'+u,du);SF.AV[u]=du;if(cb){await SF.S.set(R+'/cb/'+c+'/'+u,cb);SF.CB[u]=cb;}
      if(SF.toast)SF.toast('⚽ Foto nova salva!');fecha(true);}
    catch(err){er.textContent='Não salvou: '+((err&&(err.message||err.code))||err);ok.disabled=false;ok.textContent='✅ Salvar';}};});
