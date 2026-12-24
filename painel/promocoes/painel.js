/* Promoções por loja. Dados em promo/ no Firebase (regras: /mnt/project-files/promocoes/fonte/regras.py).
   Dois acessos: administrador (login Google) e administrador cliente (senha master). Ninguém exclui: só desativa.
   ?demo=1 usa o próprio aparelho, sem banco; ?demo=1&cliente=1 mostra o que o cliente vê. */
const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),DEMO=Q.has('demo');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n||0).toLocaleString('pt-BR');
const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const TZ={timeZone:'America/Fortaleza'},dt=t=>new Date(t).toLocaleString('pt-BR',{...TZ,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(',',''),
  paraCampo=t=>new Date(t-108e5).toISOString().slice(0,16),doCampo=v=>Date.parse(v+':00-03:00');
const zap=w=>String(w).replace(/^55(\d\d)(\d+)(\d{4})$/,'($1) $2-$3'),AGORA={'.sv':'timestamp'};
const id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const LINK={sf:new URL('../../simplifique/',location.href).href};
let CID=(Q.get('c')||ls.g('promo-cid')||'sf').replace(/[^a-z0-9-]/g,''),DONO=false,C=null,PS={},PID='',LD={},ST={},LG={},COD='',aba='promo',aberto='',fil='todos',busca='',flj='',fpr='',maisId='';

/* ---------- onde os dados ficam ---------- */
let S;
if(DEMO){const K='promo-demo',le=()=>JSON.parse(ls.g(K)||'{}'),troca=v=>v&&v['.sv']?Date.now():v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,troca(x)])):v;
  S={async get(p){return p.split('/').reduce((o,k)=>o==null?null:o[k],le())??null;},async up(u){const r=le();for(const[p,v]of Object.entries(u)){const a=p.split('/'),f=a.pop();let o=r;for(const k of a)o=o[k]=o[k]||{};o[f]=troca(v);}ls.s(K,JSON.stringify(r));}};}
else S={get:p=>firebase.database().ref('promo/'+p).once('value').then(s=>s.val()),up:u=>firebase.database().ref('promo').update(u)};
const negado=e=>/permission/i.test((e&&(e.code||e.message))||'');
let tt;function toast(t,ruim){const e=$('toast');e.textContent=t;e.className=ruim?'ruim':'';e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,ruim?5000:2200);}
/* grava e deixa uma linha no histórico na mesma operação */
async function grava(u,txt,ok){try{const k='log/'+CID+'/'+id('');await S.up({...u,[k]:{t:AGORA,q:DONO?'adm':'cliente',p:PID||'',x:txt.slice(0,600)}});await le();if(ok)toast(ok);return true;}
  catch(e){toast(negado(e)?'O banco recusou esta mudança. Atualize a página e tente de novo.':'Não salvou. Confira a internet e tente de novo.',1);return false;}}

/* ---------- entrada ---------- */
const mostra=x=>{for(const s of['carrega','entrar','aviso','app'])$(s).hidden=s!==x;};
const normCod=t=>t.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,'').slice(0,8),fmtCod=c=>c?c.slice(0,4)+'-'+c.slice(4):'';
const novoCod=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(8))].map(b=>A[b%32]).join('');};
async function abre(){mostra('carrega');
  if(DEMO){DONO=!Q.has('cliente');if(!await S.get('cli/sf'))await ativa(true);}
  else{try{COD=(await S.get('cod/'+CID))||'';DONO=true;}catch(e){DONO=false;if(!negado(e))return falha('Não consegui carregar. Confira a internet e atualize a página.');}
    if(!DONO){const u=firebase.auth().currentUser;if(u&&!u.isAnonymous)return falha('Esta conta Google não tem acesso, ou falta colar as regras novas no Firebase.',true);let v=null;try{v=await S.get('adm/'+CID+'/'+u.uid);if(v)await S.get('p/'+CID);}catch(e){v=null;}if(!v)return mostra('entrar');}
    if(DONO&&!await S.get('cli/'+CID))return ativar();}
  $('volta').hidden=!DONO;$('sair').hidden=DEMO;ls.s('promo-cid',CID);if(DEMO){$('demo').hidden=false;$('demo').firstChild.textContent=DONO?'Demonstração, só neste aparelho. Você está vendo como administrador.':'Demonstração, só neste aparelho. Você está vendo como administrador cliente.';$('demoT').textContent=DONO?'Ver como cliente':'Ver como administrador';$('demoT').onclick=()=>location.search=DONO?'?demo=1&cliente=1':'?demo=1';}
  try{await le(true);mostra('app');}catch(e){falha(negado(e)?'Sem acesso a estes dados. Saia e entre de novo.':'Não consegui carregar. Confira a internet e atualize a página.');}}
function falha(t,regras){$('aviso').innerHTML=`<p class="err">${esc(t)}</p><div class="g2">${regras?'<a class="btn" href="../regras/">Abrir as regras</a>':'<button id="tn">Tentar de novo</button>'}<button class="gh" id="sa2">Sair</button></div>${regras?'<a class="btn gh" href="?demo=1">Ver a demonstração</a>':''}`;mostra('aviso');if($('tn'))$('tn').onclick=()=>location.reload();$('sa2').onclick=sai;}
function ativar(){$('aviso').innerHTML='<h1>Ativar promoções da Simplifique</h1><p>Cria as lojas de 1 a 11 e a senha master do cliente. A partir daí, o QR Code da Simplifique só abre o desafio com uma promoção no ar.</p><button id="at">Ativar</button>';mostra('aviso');$('at').onclick=async()=>{try{await ativa();abre();}catch(e){falha('Não consegui ativar.',true);}};}
async function ativa(ex){COD=novoCod();const u={'cli/sf/nome':'Simplifique Home Center','cod/sf':COD};for(let i=1;i<=11;i++)u['cli/sf/lojas/l'+i]={n:'Loja '+i,on:true};await S.up(u);if(ex)await S.up(nova(null,'Promoção de exemplo'));}
const sai=()=>DEMO?0:firebase.auth().signOut();$('sair').onclick=sai;
$('tema').onclick=()=>{const R=document.documentElement,c=R.dataset.tema!=='claro';if(c)R.dataset.tema='claro';else delete R.dataset.tema;ls.s('eitah-tema',c?'claro':'escuro');};
$('login').onclick=()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});firebase.auth().signInWithPopup(p).catch(e=>{if(e.code==='auth/popup-blocked')return firebase.auth().signInWithRedirect(p);if(!/closed|cancelled/.test(e.code))$('lerr').textContent='Não deu para entrar. Abra no Safari ou no Chrome e tente de novo.';});};
$('codTxt').onkeydown=e=>{if(e.key==='Enter')$('codVai').click();};
let errou=0;$('codVai').onclick=async()=>{const c=normCod($('codTxt').value),er=t=>$('lerr').textContent=t;er('');if(c.length!==8)return er('A senha tem 8 letras e números.');$('codVai').disabled=true;
  try{let u=firebase.auth().currentUser;if(!u)u=(await firebase.auth().signInAnonymously()).user;await firebase.database().ref(`promo/adm/${CID}/${u.uid}`).set(c);await abre();}catch(e){errou++;er(negado(e)?'Senha errada. Confira e tente de novo.':'Não deu para entrar. Confira a internet.');if(errou>2)await new Promise(o=>setTimeout(o,errou*1000));}$('codVai').disabled=false;};

/* ---------- leitura ---------- */
async function le(ini){[C,PS,LD,ST,LG]=(await Promise.all(['cli/','p/','lead/','st/','log/'].map(x=>S.get(x+CID)))).map(x=>x||{});if(DEMO&&DONO)COD=(await S.get('cod/sf'))||'';
  if(ini||!PS[PID])PID=C.vig&&PS[C.vig]?C.vig:Object.keys(PS)[0]||'';if(ini)fpr=PID;pinta();}
const nLoja=l=>(C.lojas[l]||{}).n||l,LJS=()=>Object.keys(C.lojas||{}).sort((a,b)=>a.slice(1)-b.slice(1)),ativas=()=>LJS().filter(l=>C.lojas[l].on),
  vale=(x,l)=>x.on&&(x.lj==='*'||x.lj.split(',').includes(l)),lst=o=>Object.entries(o||{}).sort((a,b)=>(a[1].o||0)-(b[1].o||0)||(a[0]<b[0]?-1:1)),
  nomes=lj=>lj==='*'?'Todas as lojas':lj.split(',').map(nLoja).join(', ');
const EST={ar:'No ar',agenda:'Agendada',venc:'Vencida',fora:'Fora do ar',arq:'Encerrada'};
function est(i){const p=PS[i],n=Date.now();if(!p)return'';if(i!==C.vig)return'arq';if(!p.on)return'fora';return n<p.ini?'agenda':n>p.fim?'venc':'ar';}

/* ---------- telas ---------- */
const ABAS=()=>[['promo','Promoção'],['cont','Contatos'],['lojas','Lojas'],['hist','Histórico'],...(DONO?[['acesso','Acesso']]:[])];
function pinta(){$('cab').innerHTML=`<h1>${esc(C.nome)}</h1>`;
  $('abas').innerHTML=ABAS().map(([k,t])=>`<button role="tab" data-aba="${k}" aria-selected="${k===aba}">${t}</button>`).join('');$('corpo').innerHTML=({promo:tPromo,cont:tCont,lojas:tLojas,hist:tHist,acesso:tAcesso})[aba]();
  if(aba==='promo'&&$('qr')){const q=qrcode(0,'M');q.addData(LINK[CID]);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});}}
const chips=v=>`<div class="lj" data-v="${v}"><button type="button" data-l="*" aria-pressed="${v==='*'}">Todas</button>${LJS().filter(l=>C.lojas[l].on||v.split(',').includes(l)).map(l=>`<button type="button" data-l="${l}" aria-pressed="${v==='*'||v.split(',').includes(l)}">${esc(nLoja(l))}</button>`).join('')}</div>`;
const cp=(n,r,v,x='')=>`<label class="c">${r}<input name="${n}" value="${esc(v)}" ${x}></label>`;
const botoes=(novo,on)=>`<p class="err"></p><div class="g2"><button>Salvar</button>${novo?'<button type="button" class="gh" data-a="fecha">Cancelar</button>':`<button type="button" class="gh" data-a="liga">${on?'Desativar':'Ativar de novo'}</button>`}</div>`;
const TIPO={perg:{nome:'Pergunta',vazio:{q:'',a:'',b:'',c:'',lj:'*',on:true},tit:x=>x.q,form:x=>cp('q','Pergunta',x.q,'maxlength="160"')+cp('a','✅ Resposta certa',x.a,'maxlength="60"')+`<div class="g2">${cp('b','Resposta errada',x.b,'maxlength="60"')}${cp('c','Resposta errada',x.c,'maxlength="60"')}</div>`,obr:['q','a','b','c']},
  forn:{nome:'Fornecedor',vazio:{n:'',lg:'',lj:'*',on:true},tit:x=>x.n,form:x=>`<div class="g2">${cp('n','Nome do fornecedor',x.n,'maxlength="40"')}<label class="c">Logomarca (opcional)<span class="btn gh" style="position:relative">${x.lg?`<img alt="" src="${esc(x.lg)}">`:'Escolher'}<input type="file" accept="image/*" name="arq" style="position:absolute;inset:0;opacity:0;width:100%"></span></label></div><input type="hidden" name="lg" value="${esc(x.lg)}">`,obr:['n']},
  bri:{nome:'Brinde',vazio:{t:'ganhe um brinde',lj:'*',on:true},tit:x=>x.t,form:x=>cp('t','Apresente este cupom no caixa e…',x.t,'maxlength="60" placeholder="ganhe um brinde"'),obr:['t']}};
function item(tp,k,x,n){const T=TIPO[tp],ab=aberto===tp+'/'+k,novo=k==='novo';return`<div class="it${ab?' ab':''}${x.on?'':' des'}" data-it="${tp}/${k}"><button type="button" data-a="abre" aria-expanded="${ab}"><i>${x.lg?`<img alt="" src="${esc(x.lg)}">`:n}</i><span><b>${novo?(tp==='perg'?'Nova ':'Novo ')+T.nome.toLowerCase():esc(T.tit(x))}</b><span class="sub">${x.on?'':'Desativado · '}${esc(nomes(x.lj))}</span></span></button>${ab?`<form>${T.form(x)}<span class="sub">Vale para:</span>${chips(x.lj)}${botoes(novo,x.on)}</form>`:''}</div>`;}
function bloco(tp,tit,ajuda,edita){const L=lst(PS[PID][tp]);return`<section class="box"><div class="topo"><h2>${tit}</h2>${edita?`<button data-novo="${tp}" class="gh">+ Adicionar</button>`:''}</div>${L.length||aberto===tp+'/novo'?'':`<p class="sub">${ajuda}</p>`}${aberto===tp+'/novo'?item(tp,'novo',TIPO[tp].vazio,'+'):''}${L.map(([k,x],i)=>item(tp,k,x,i+1)).join('')}</section>`;}
function tPromo(){const p=PS[PID],nv=C.vig&&['ar','agenda'].includes(est(C.vig));
  if(!p)return`<section class="box"><h2>Nenhuma promoção ainda</h2><p>Comece com um nome. As perguntas de exemplo já vêm prontas para você mudar.</p>${cp('nn','Nome da promoção','','id="nn" maxlength="60" placeholder="Ex.: Verão Simplifique"')}<button data-a="criar">Criar promoção</button></section>`;
  const e=est(PID),ed=e!=='arq',outras=Object.keys(PS).sort((a,b)=>PS[b].criado-PS[a].criado);
  const res=ativas().map(l=>{const n=lst(p.perg).filter(([,x])=>vale(x,l)).length,f=lst(p.forn).filter(([,x])=>vale(x,l)).map(([,x])=>x.n),b=lst(p.bri).find(([,x])=>vale(x,l)),t=n+!!p.insta+!!p.fase+!!p.crono;return`<div><b>${esc(nLoja(l))}</b><b class="${t?'':'err'}">${t?t+(t>1?' desafios':' desafio'):'Sem desafio'}</b><span>${n} ${n===1?'pergunta':'perguntas'} · ${f.length?esc(f.join(', ')):'sem fornecedor'} · ${b?esc(b[1].t):'sem brinde'}</span></div>`;}).join('');
  return`<div class="col"><section class="box"><div class="topo"><span><h2>${esc(p.nome)}</h2><span class="sub">${dt(p.ini)} até ${dt(p.fim)}</span></span><span class="est ${e}">${EST[e]}</span></div>
   ${outras.length>1?`<label class="c">Promoções guardadas<select id="qual">${outras.map(i=>`<option value="${i}"${i===PID?' selected':''}>${esc(PS[i].nome)} · ${EST[est(i)]}</option>`).join('')}</select></label>`:''}
   ${ed?`<form id="fper">${cp('nome','Nome da promoção',p.nome,'maxlength="60"')}<div class="g2 dts" style="margin-top:8px">${cp('ini','Começa em',paraCampo(p.ini),'type="datetime-local"')}${cp('fim','Termina em',paraCampo(p.fim),'type="datetime-local"')}</div><div style="margin-top:8px">${cp('vale','Cupom vale até (opcional)',p.vale,'type="date"')}</div><p class="err"></p><div class="g2" style="margin-top:8px"><button>Salvar</button><button type="button" class="gh" data-a="onoff">${p.on?'Tirar do ar':'Colocar no ar'}</button></div></form>`:'<p class="sub">Esta promoção já foi encerrada. Ela fica guardada aqui só para consulta.</p>'}
   ${nv?'':'<button class="gh" data-a="copiar">+ Nova promoção a partir desta</button>'}${nv&&ed?'<p class="sub">Seu plano tem 1 promoção vigente por vez. Para criar outra, espere esta terminar ou tire do ar.</p>':''}</section>
  ${ed?`<section class="box"><h2>QR Code das lojas</h2><div class="qr"><div id="qr"></div><div><a class="btn" target="_blank" rel="noopener" href="${LINK[CID]}${DEMO?'?demo=1':'?teste=1'}">▶ ${DEMO?'Fazer o desafio':'Testar o desafio'}</a><button class="gh" data-a="baixaqr">Baixar QR Code</button><button class="gh" data-a="link">Copiar link</button></div></div><p class="sub">É o mesmo em todas as lojas.${DEMO?' Na demonstração, use o botão laranja: o QR abre o desafio que está no ar hoje.':' No teste nada é gravado.'}</p></section>`:''}</div>
  <div class="col">${bloco('perg','Perguntas','Nenhuma pergunta. O desafio fica só com as etapas ligadas ao lado.',ed)}<div style="display:grid;gap:10px">${bloco('forn','Fornecedores parceiros','Nenhum fornecedor. A logomarca dele aparece no desafio e no cupom.',ed)}${bloco('bri','Brinde','Nenhum brinde. O cupom só agradece a participação.',ed)}
   <section class="box"><h2>Outros desafios</h2>${[['insta','Seguir no Instagram'],['fase','Fase da obra'],['crono','Cronômetro: pare no 5']].map(([k,t])=>`<label class="sw"><input type="checkbox" data-liga="${k}"${p[k]?' checked':''}${ed?'':' disabled'}>${t}</label>`).join('')}</section></div></div>
  <section class="box"><h2>Como fica em cada loja</h2><div class="res lista2">${res}</div></section>`;}
const cor=(k,x)=>!x.zap?'verm':((ST[x.p]||{})[k]||{}).f?'br':'verde';
function leads(){const r=[];for(const[p,o]of Object.entries(LD))for(const[k,x]of Object.entries(o))r.push({...x,k,p});return r.sort((a,b)=>b.s-a.s);}
const base=()=>leads().filter(x=>(!fpr||x.p===fpr)&&(!flj||x.lj===flj)&&(!busca||(x.n+' '+x.w+' '+x.cod+' '+zap(x.w)).toLowerCase().includes(busca)));
function linhas(){const B=base(),L=B.filter(x=>fil==='todos'||cor(x.k,x)===fil),n=c=>B.filter(x=>cor(x.k,x)===c).length;
  return{f:[['todos','Todos',B.length,''],['verde','Falta falar',n('verde'),'v'],['br','Já falei',n('br'),''],['verm','Não quer',n('verm'),'r']].map(([k,t,q,c])=>`<button data-fil="${k}" class="${c}" aria-pressed="${fil===k}"><b>${num(q)}</b>${t}</button>`).join(''),
   l:L.slice(0,300).map(x=>{const c=cor(x.k,x),ab=maisId===x.k+x.p;let r=[];try{r=JSON.parse(x.resp||'[]');}catch(e){}return`<div class="ct ${c}" data-k="${x.k}" data-p="${x.p}"><button class="nm" data-a="mais" aria-expanded="${ab}"><b>${esc(x.n)}</b><span class="sub">${esc(x.ln)} · ${num(x.pts)} pts · ${dt(x.s)}</span></button>${c==='verm'?'<span class="btn zp">Não quer contato</span>':`<a class="btn zp" data-a="zap" target="_blank" rel="noopener" href="https://wa.me/${x.w}?text=${encodeURIComponent(`Olá, ${x.n.split(' ')[0]}! Aqui é da ${C.nome}. Obrigado por participar da nossa promoção!`)}">${esc(zap(x.w))}</a>`}
    ${ab?`<div class="mais"><span>Cupom <b style="display:inline">${esc(x.cod)}</b>${x.bri?' · '+esc(x.bri):''}</span>${x.fase?`<span>Fase da obra: ${esc(x.fase)}</span>`:''}${r.map(a=>`<span>${a[2]?'✅':'❌'} ${esc(a[0])} <b style="display:inline">${esc(a[1])}</b></span>`).join('')}${x.crono!=null?`<span>Cronômetro: ${num(x.crono)} s</span>`:''}${x.forn?`<span>Fornecedor: ${esc(x.forn)}</span>`:''}${c==='verm'?`<span class="err">Não autorizou contato pelo WhatsApp. Número: ${esc(zap(x.w))}</span>`:`<button class="gh" data-a="falei">${c==='br'?'Marcar como não falei':'Marcar como já falei'}</button>`}</div>`:''}</div>`;}).join('')||'<p class="sub">Nenhum contato aqui ainda.</p>',mais:L.length>300?`<p class="sub">Mostrando os 300 mais novos de ${num(L.length)}. A planilha leva todos.</p>`:'',q:L.length};}
function tCont(){const z=linhas();return`<section class="box"><div class="g2"><label class="c">Loja<select id="flj"><option value="">Todas as lojas</option>${LJS().map(l=>`<option value="${l}"${l===flj?' selected':''}>${esc(nLoja(l))}</option>`).join('')}</select></label><label class="c">Promoção<select id="fpr"><option value="">Todas</option>${Object.keys(PS).map(i=>`<option value="${i}"${i===fpr?' selected':''}>${esc(PS[i].nome)}</option>`).join('')}</select></label></div>
  <input id="busca" type="search" placeholder="Buscar nome, WhatsApp ou cupom" aria-label="Buscar" value="${esc(busca)}"><div class="fil" id="fil">${z.f}</div><div class="g2"><button data-a="excel">⬇ Exportar para Excel</button><button class="gh" data-a="atualiza">↻ Atualizar</button></div></section><div class="lista2" id="lct">${z.l}</div><div id="lmais">${z.mais}</div>`;}
function repinta(){const z=linhas();$('fil').innerHTML=z.f;$('lct').innerHTML=z.l;$('lmais').innerHTML=z.mais;}
const tLojas=()=>`<section class="box"><h2>Nome das lojas</h2><p class="sub">É o nome que o cliente vê ao escolher a loja. Desmarque a loja que não participa.</p><form id="flojas" style="display:grid;gap:10px"><div class="lista2">${LJS().map(l=>`<div style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center"><label class="sw" style="min-height:44px"><input type="checkbox" name="on_${l}"${C.lojas[l].on?' checked':''} aria-label="${esc(nLoja(l))} participa"></label><input name="${l}" value="${esc(nLoja(l))}" maxlength="40" aria-label="Nome da loja ${l.slice(1)}"></div>`).join('')}</div><p class="err"></p><div class="g2"><button>Salvar lojas</button><button type="button" class="gh" data-a="maisloja">+ Nova loja</button></div></form></section>`;
const tHist=()=>`<section class="box"><h2>Tudo que mudou</h2><p class="sub">Nada é excluído. Cada mudança fica guardada aqui.</p>${Object.values(LG).sort((a,b)=>b.t-a.t).slice(0,200).map(x=>`<div class="lg"><b>${dt(x.t)} · ${x.q==='adm'?'Administrador':'Cliente'}</b>${PS[x.p]?` <span class="sub">· ${esc(PS[x.p].nome)}</span>`:''}<br>${esc(x.x)}</div>`).join('')||'<p class="sub">Nenhuma mudança ainda.</p>'}</section>`;
const linkCli=()=>new URL('?c='+CID,location.href.split(/[?#]/)[0]).href;
const tAcesso=()=>`<section class="box"><h2>Acesso do administrador cliente</h2><p class="sub">Ele cria e edita a promoção dele e vê os contatos. Não exclui nada e não vê outros clientes.</p><div class="cod">${fmtCod(COD)}</div><div class="g2"><button data-a="convite">Copiar link e senha</button><button class="gh" data-a="trocacod">Trocar a senha</button></div><p class="sub">Ao trocar, quem entrou com a senha antiga perde o acesso.</p></section>`;

/* ---------- ações ---------- */
const PADRAO=[['O que você encontra na Simplifique?','Tudo para a obra, do piso à tinta','Só móveis para escritório','Só material escolar'],['Como pedir orçamento na Simplifique sem sair de casa?','Mandando a foto da lista no WhatsApp','Só por carta','Não tem como']];
function nova(de,nome){const i=id('p'),b=`p/${CID}/${i}/`,p=de&&PS[de],n=Date.now(),u={},cinco=Math.floor(n/3e5)*3e5;
  Object.assign(u,{[b+'nome']:nome,[b+'ini']:cinco,[b+'fim']:Date.parse(new Date(n+30*864e5-108e5).toISOString().slice(0,10)+'T23:59:00-03:00'),[b+'on']:true,[b+'criado']:AGORA,[b+'insta']:p?p.insta:true,[b+'fase']:p?p.fase:true,[b+'crono']:p?p.crono:true,[b+'vale']:''});
  if(p)for(const t of['perg','forn','bri'])for(const[k,x]of Object.entries(p[t]||{}))if(x.on)u[b+t+'/'+k]=x;
  if(!p){PADRAO.forEach((q,o)=>u[b+'perg/q'+(o+1)]={q:q[0],a:q[1],b:q[2],c:q[3],lj:'*',on:true,o});u[b+'bri/b1']={...TIPO.bri.vazio,o:0};}
  u[`cli/${CID}/vig`]=i;return u;}
const copia=(t,ok)=>navigator.clipboard.writeText(t).then(()=>toast(ok||'Copiado'),()=>prompt('Copie:',t));
let cert=null;function certeza(b,t,f){if(cert===b){cert=null;return f();}cert=b;const o=b.textContent;b.textContent=t;setTimeout(()=>{if(cert===b){cert=null;b.textContent=o;}},4000);}
function baixa(bl,n){const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000);}
async function entrega(bl,n){const f=new File([bl],n,{type:bl.type});if(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){try{return await navigator.share({files:[f]});}catch(e){if(e.name==='AbortError')return;}}baixa(bl,n);}
function excel(){const L=base().filter(x=>fil==='todos'||cor(x.k,x)===fil),R=L.map(x=>{try{return JSON.parse(x.resp||'[]');}catch(e){return[];}}),mx=Math.max(0,...R.map(r=>r.length));if(!L.length)return toast('Nenhum contato para exportar',1);
  const cab=['Data','Nome','WhatsApp','Pode falar no WhatsApp?','Situação','Loja','Promoção','Pontos','Cupom','Brinde','Fornecedor','Fase da obra','Seguiu no Instagram','Cronômetro (s)'];for(let i=1;i<=mx;i++)cab.push('Pergunta '+i,'Resposta '+i,'Acertou '+i+'?');cab.push('Link do WhatsApp','Autorização LGPD');
  const verm=new Set(),lin=L.map((x,i)=>{const c=cor(x.k,x);if(c==='verm')verm.add(i);const r=[dt(x.s),x.n,zap(x.w),x.zap?'SIM':'NÃO AUTORIZOU',c==='verm'?'Não falar':c==='br'?'Já falei':'Falta falar',x.ln,(PS[x.p]||{}).nome||'',x.pts,x.cod,x.bri||'',x.forn||'',x.fase||'',x.insta==null?'':x.insta?'Sim':'Não',x.crono??''];for(let j=0;j<mx;j++){const a=R[i][j];r.push(a?a[0]:'',a?a[1]:'',a?(a[2]?'Sim':'Não'):'');}r.push(x.zap?'https://wa.me/'+x.w:'',x.autorizou);return r;});
  entrega(PLANILHA('Contatos',cab,lin,verm),`contatos-${CID}-${new Date(Date.now()-108e5).toISOString().slice(0,10)}.xlsx`);}
function baixaQr(){const q=qrcode(0,'M');q.addData(LINK[CID]);q.make();const n=q.getModuleCount(),m=32,L=(n+8)*m,c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,L,L);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*m,(r+4)*m,m,m);c.toBlob(b=>entrega(b,'qr-code-'+CID+'.png'),'image/png');}
/* logo: reduz para caber em 420 x 200; PNG mantém a transparência */
const logo=f=>new Promise((o,n)=>{const u=URL.createObjectURL(f),i=new Image();i.onerror=n;i.onload=()=>{let w=420;const tenta=()=>{const k=Math.min(1,w/i.naturalWidth,w/2/i.naturalHeight),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const d=c.toDataURL('image/png');if(d.length>115000&&w>120){w*=.75;return tenta();}URL.revokeObjectURL(u);o(d);};tenta();};i.src=u;});
document.addEventListener('click',async e=>{const b=e.target.closest('button,a,[data-liga]');if(!b)return;const d=b.dataset,it=b.closest('[data-it]'),p=PS[PID];
  if(d.aba){aba=d.aba;aberto='';return pinta();}
  if(d.fil){fil=d.fil;return repinta();}
  if(d.novo){aberto=d.novo+'/novo';pinta();const f=document.querySelector('.it.ab input');if(f)f.focus();return;}
  if(d.l){const g=b.parentNode,todos=[...g.children].slice(1);let v=g.dataset.v==='*'?[]:g.dataset.v.split(',').filter(Boolean);
    if(d.l==='*')v=g.dataset.v==='*'?[]:'*';else{v=v.includes(d.l)?v.filter(x=>x!==d.l):[...v,d.l];if(v.length===todos.length&&todos.length>1)v='*';}
    g.dataset.v=v==='*'?'*':v.sort((x,y)=>x.slice(1)-y.slice(1)).join(',');g.firstChild.setAttribute('aria-pressed',v==='*');todos.forEach(x=>x.setAttribute('aria-pressed',v==='*'||v.includes(x.dataset.l)));return;}
  if(d.liga){const n={insta:'Seguir no Instagram',fase:'Fase da obra',crono:'Cronômetro'}[d.liga];return grava({[`p/${CID}/${PID}/${d.liga}`]:b.checked},`${n}: ${b.checked?'ligado':'desligado'}`,'Salvo').then(ok=>ok||pinta());}
  switch(d.a){
   case'abre':aberto=aberto===it.dataset.it?'':it.dataset.it;return pinta();
   case'fecha':aberto='';return pinta();
   case'liga':{const[tp,k]=it.dataset.it.split('/'),x=p[tp][k];return grava({[`p/${CID}/${PID}/${tp}/${k}`]:{...x,on:!x.on}},`${TIPO[tp].nome} ${(x.on?'desativad':'ativad')+(tp==='perg'?'a':'o')}${x.on?'':' de novo'}: ${TIPO[tp].tit(x)}`,x.on?'Desativado':'Ativado');}
   case'onoff':{const f=()=>grava({[`p/${CID}/${PID}/on`]:!p.on},p.on?'Promoção tirada do ar':'Promoção colocada no ar',p.on?'Fora do ar':'No ar');return p.on?certeza(b,'Toque de novo para tirar',f):f();}
   case'criar':{const n=$('nn').value.trim();if(!n)return $('nn').focus();const u=nova(null,n);PID=u[`cli/${CID}/vig`];fpr=PID;return grava(u,'Promoção criada: '+n,'Promoção criada');}
   case'copiar':{const u=nova(PID,(p.nome+' (nova)').slice(0,60)),i=u[`cli/${CID}/vig`],v=PID;PID=i;fpr=i;if(!await grava(u,'Nova promoção criada a partir de '+p.nome,'Promoção criada. Ajuste o nome e o período.')){PID=fpr=v;pinta();}return;}
   case'baixaqr':return baixaQr();case'link':return copia(LINK[CID],'Link copiado');case'excel':return excel();case'atualiza':return le().then(()=>toast('Atualizado'),()=>toast('Sem internet',1));
   case'mais':{const c=b.closest('.ct'),k=c.dataset.k+c.dataset.p;maisId=maisId===k?'':k;return repinta();}
   case'zap':case'falei':{const c=b.closest('.ct'),{k,p:pp}=c.dataset,f=d.a==='zap'?true:!((ST[pp]||{})[k]||{}).f;(ST[pp]=ST[pp]||{})[k]={f,t:Date.now()};S.up({[`st/${CID}/${pp}/${k}`]:{f,t:Date.now()}}).catch(()=>toast('Não salvou a marca. Confira a internet.',1));setTimeout(repinta,d.a==='zap'?400:0);return;}
   case'maisloja':{const n=Math.max(0,...LJS().map(l=>+l.slice(1)))+1;return grava({[`cli/${CID}/lojas/l${n}`]:{n:'Loja '+n,on:true}},'Loja '+n+' adicionada','Loja adicionada');}
   case'convite':return copia(`Painel de promoções ${C.nome}\n${linkCli()}\nSenha master: ${fmtCod(COD)}`,'Link e senha copiados');
   case'trocacod':return certeza(b,'Toque de novo para trocar',async()=>{const n=novoCod();if(await grava({['cod/'+CID]:n},'Senha master trocada','Senha trocada')){COD=n;pinta();}});}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,v=n=>(f.elements[n].value||'').replace(/\s+/g,' ').trim(),er=t=>f.querySelector('.err').textContent=t,p=PS[PID];er('');
  if(f.id==='fper'){const ini=doCampo(v('ini')),fim=doCampo(v('fim'));if(!v('nome'))return er('Escreva o nome.');if(!ini||!fim)return er('Preencha o começo e o fim.');if(fim<=ini)return er('O fim precisa ser depois do começo.');const b=`p/${CID}/${PID}/`;
    return grava({[b+'nome']:v('nome'),[b+'ini']:ini,[b+'fim']:fim,[b+'vale']:v('vale')},`Dados da promoção. Antes: ${p.nome}, ${dt(p.ini)} até ${dt(p.fim)}. Agora: ${v('nome')}, ${dt(ini)} até ${dt(fim)}`,'Salvo');}
  if(f.id==='flojas'){const u={},m=[];for(const l of LJS()){const n=v(l),on=f.elements['on_'+l].checked,o=C.lojas[l];if(!n)return er('Toda loja precisa de um nome.');if(n!==o.n||on!==o.on){u[`cli/${CID}/lojas/${l}`]={n,on};m.push(`${o.n} → ${n}${on===o.on?'':on?' (participa)':' (não participa)'}`);}}if(!m.length)return toast('Nada mudou');return grava(u,'Lojas: '+m.join('; '),'Lojas salvas');}
  const it=f.closest('[data-it]');if(!it)return;let[tp,k]=it.dataset.it.split('/');const T=TIPO[tp],novo=k==='novo',velho=novo?null:p[tp][k],x={...(velho||T.vazio)};for(const c of T.obr){x[c]=v(c);if(!x[c]){f.elements[c].focus();return er('Preencha este campo.');}}
  if(tp==='perg'&&new Set([x.a,x.b,x.c].map(t=>t.toLowerCase())).size<3)return er('As três respostas precisam ser diferentes.');if(tp==='forn')x.lg=f.elements.lg.value;
  x.lj=f.querySelector('.lj').dataset.v;if(!x.lj)return er('Escolha pelo menos uma loja.');if(novo){k=id(tp[0]);x.o=Date.now();}
  const r=y=>T.obr.map(c=>y[c]).join(' / ')+' ['+nomes(y.lj)+']',ab=aberto;aberto='';if(!await grava({[`p/${CID}/${PID}/${tp}/${k}`]:x},novo?`${T.nome} ${tp==='perg'?'nova':'novo'}: ${r(x)}`:`${T.nome}. Antes: ${r(velho)}. Agora: ${r(x)}`,'Salvo'))aberto=ab;});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='qual'){PID=t.value;aberto='';return pinta();}if(t.id==='flj'){flj=t.value;return repinta();}if(t.id==='fpr'){fpr=t.value;return repinta();}
  if(t.name==='arq'&&t.files[0]){try{const d=await logo(t.files[0]);t.form.elements.lg.value=d;const s=t.parentNode;let i=s.querySelector('img');if(!i){s.firstChild.remove();i=new Image();i.alt='';s.prepend(i);}i.src=d;}catch(x){toast('Não consegui abrir esta imagem',1);}}});
document.addEventListener('input',e=>{if(e.target.id==='busca'){busca=e.target.value.trim().toLowerCase();repinta();}});

if(DEMO)abre();else{firebase.initializeApp({apiKey:"AIzaSyD49KlB2KADnbM-1ZGErwHPo90vhnMT6fc",authDomain:"amdigital-ranking.firebaseapp.com",databaseURL:"https://amdigital-ranking-default-rtdb.firebaseio.com",projectId:"amdigital-ranking",appId:"1:310400905922:web:481adc832514ce78c8815b"});
  firebase.auth().onAuthStateChanged(u=>u?abre():mostra('entrar'));}
