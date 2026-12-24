/* Perguntas do convite, usadas pelo convidado e pelo painel.
   c.perguntas = [{id:'a', t:'texto', tipo:'uma'|'varias'|'texto', n: quantas respostas escritas, ops:[{k:'1',t:'resposta'}], certa:'1'}]
   id e k têm um caractere e não mudam quando o dono edita: a resposta de cada pessoa continua ligada à pergunta certa.
   A resposta vai para conf/<convite>/<pessoa>/a, que tem 3 pedaços de 140 letras: "~" e uma linha por pergunta (a:13 = marcou 1 e 3; b:texto | texto). */
window.PERG=(()=>{const LETRAS='abcdefghijklmnopqrstuvwxyz',NUM='123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',CABE=420,LETRA=40,
 /* convite antigo: a pergunta com resposta certa e as de escrever ficavam separadas */
 doQuiz=P=>P&&P.texto?[{id:'z',t:P.texto,tipo:'uma',ops:P.opcoes.map((t,i)=>({k:NUM[i],t})),certa:NUM[P.certa]}]:[],
 doTexto=A=>(A||[]).map((x,i)=>({id:LETRAS[i],t:x.t,tipo:'texto',n:x.n})),
 /* fase = 'pergunta' ou 'abertas'; no convite novo a lista é uma só */
 lista=(c,fase)=>c.perguntas||[...(!fase||fase==='pergunta')&&c.fases.includes('pergunta')?doQuiz(c.pergunta):[],...(!fase||fase==='abertas')&&c.fases.includes('abertas')?doTexto(c.abertas):[]],
 limpa=t=>t.replace(/[\ud800-\udfff\ufe0f\u200d]/g,'').replace(/[|\s]+/g,' ').trim(),
 junta=R=>{const s='~'+Object.entries(R).map(([k,v])=>k+':'+v).join('\n');return Object.fromEntries((s.match(/[\s\S]{1,140}/g)||[]).slice(0,3).map((x,i)=>[i,x]));},
 /* respostas de uma pessoa a uma pergunta, já em palavras */
 le=(p,q)=>{const a=p.a||{},s=[0,1,2].map(i=>a[i]||'').join('');let v='';if(s[0]==='~'){const l=s.slice(1).split('\n').find(x=>x.startsWith(q.id+':'));v=l?l.slice(2):'';}else if(q.tipo==='texto')v=a[LETRAS.indexOf(q.id)]||'';
  return q.tipo==='texto'?v.split('|').map(x=>x.trim()).filter(Boolean):[...v].map(k=>(q.ops.find(o=>o.k===k)||{}).t).filter(Boolean);},
 /* pior caso em letras, para nunca cortar uma resposta */
 tamanho=L=>1+L.reduce((s,q)=>s+3+(q.tipo==='texto'?q.n*(LETRA+3):q.tipo==='varias'?q.ops.length:1),0);
 /* id e k que já têm resposta gravada não são usados de novo, mesmo que a pergunta tenha sido tirada */
 const usados=(pessoas,id)=>pessoas.flatMap(p=>{const a=p.a||{},s=[0,1,2].map(i=>a[i]||'').join('');if(s[0]!=='~')return id?[]:Object.keys(a).map(i=>LETRAS[i]);const l=s.slice(1).split('\n');return id?l.filter(x=>x.startsWith(id+':')).flatMap(x=>[...x.slice(2)]):l.map(x=>x[0]);});
 return{usados,LETRAS,NUM,CABE,LETRA,lista,limpa,junta,le,tamanho};})();
