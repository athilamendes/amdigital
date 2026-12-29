/* Convite modelo (demonstração) e a lista de vídeos que o painel oferece.
   Cada convite criado no painel fica no Firebase (convites/ev/<id>) e troca o que está aqui.
   Vídeo novo: ponha o arquivo nesta pasta e acrescente em "videos". Tempos em segundos:
   fala = começa a falar; espera = o desafio aparece; fim = volta para "espera" enquanto a pessoa não responde. */
window.CONVITE={
 teste:true, id:'modelo', chamada:'Você vem?', /* título do card e do primeiro desafio */
 fases:['sim','baloes','pergunta'],
 pede:{zap:true,mail:true,qtd:false}, /* o que o convidado preenche, além do nome */
 whats:'', /* número de quem convida, com 55 e DDD; '' = a pessoa escolhe o contato; null = sem botão */
 agenda:true, ingresso:true, foto:true, baloes:10,
 porta:'https://athilamendes.github.io/amdigital/painel/convites/', /* o QR Code abre aqui; só o dono entra */
 pergunta:{texto:'O que não pode faltar neste dia?',opcoes:['Comida boa','Música','Você!'],certa:2,erros:['Quase! Tenta outra!','Ainda não é essa!']},
 /* escolha de itens com quantidade; só aparece quando ligada no criador. k = nome curto e fixo, d = desenho (itens.js), p = preço em reais (opcional: com preço, aparece o valor previsto) */
 itens:{texto:'Escolha os sabores',lista:[{k:'lagosta',n:'Lagosta',d:'lagosta'},{k:'camarao',n:'Camarão',d:'camarao'},{k:'queijo',n:'Queijo',d:'queijo'},{k:'carne',n:'Carne',d:'carne'}]},
 /* perguntas para escrever; n = quantas respostas cabem (1 a 3). Convite feito no painel usa "perguntas", explicado em perguntas.js */
 abertas:[{t:'O que não pode faltar?',n:1}],
 festa:{titulo:'Nome do seu evento',quando:'Sábado, 16 de janeiro de 2027, às 20h',onde:'Local do evento',inicio:'20270116T200000',fim:'20270117T000000',aviso:'Data e local de exemplo'},
 /* cenários para o vídeo com fundo trocável (filme:true); os campos estão explicados em cena.js. largo = o que muda na tela deitada do computador */
 fundos:[
  {id:'havai',nome:'Praia do Havaí',img:'fundos/havai.jpg',luz:[.86,.68,.66],borda:[1,.46,.22],de:[.12,-.9],som:.62,mar:[.425,.545],ar:1,fogo:[0,.36,.42,.5],largo:{img:'fundos/havai-largo.jpg',mar:[.47,.70],fogo:[0,.36,.24,.58]}},
  {id:'falesia',nome:'Praia com falésia',img:'fundos/falesia.jpg',luz:[1,.86,.70],borda:[1,.62,.22],de:[-.62,-.6],som:.6,mar:[.415,.52],ar:0,largo:{img:'fundos/falesia-largo.jpg',mar:[.42,.56]}},
  {id:'havai-desenho',nome:'Havaí em desenho',img:'fundos/havai-desenho.jpg',luz:[1.02,.9,.80],borda:[1,.62,.25],de:[.1,-.9],som:.5,mar:[.43,.58],ar:.8,largo:{img:'fundos/havai-desenho-largo.jpg',mar:[.44,.58]}},
  {id:'reveillon',nome:'Réveillon à noite',img:'fundos/reveillon.jpg',luz:[.88,.78,.76],borda:[.75,.55,.45],de:[.35,-.8],som:.55,mar:[.455,.575],ar:.8,largo:{img:'fundos/reveillon-largo.jpg',mar:[.485,.65]}}],
 /* perg = em qual fala do vídeo entram as perguntas */
 videos:[{id:'athilinha',nome:'Athilinha (modelo)',perg:'pergunta',video:'video.mp4',bytes:4599810,capa_img:'capa.jpg',aniv:'aniversariante.webp',cenas:[
  {fase:'sim',fala:0,espera:6.417,fim:14.417,leg:[[0,"Ei! Você mesmo!"],[1.55,"Este convite é pra você,"],[3.25,"e tem um lugar com o seu nome!"],[5,"E aí... você vem?"]]},
  {fase:'baloes',fala:14.417,espera:19.25,fim:27.25,leg:[[0,"Eu sabia!"],[0.85,"Então me ajuda: estoura esses balões,"],[3.1,"pra gente começar!"]]},
  {fase:'pergunta',fala:27.25,espera:31.292,fim:39.292,leg:[[0,"Mandou bem!"],[0.85,"Agora, a pergunta que vale o seu ingresso!"]]},
  {fase:'abertas',fala:31.3,espera:31.4,fim:39.292,leg:[]},{fase:'itens',fala:31.3,espera:31.4,fim:39.292,leg:[]},{fase:'qtds',fala:31.3,espera:31.4,fim:39.292,leg:[]}, /* sem fala própria neste vídeo: repete a espera da pergunta */
  {fase:'ficha',fala:39.292,espera:44.167,fim:52.167,leg:[[0,"Acertou!"],[0.8,"Agora confirma aqui embaixo,"],[2.7,"que o seu lugar já está te esperando!"]]},
  {fase:'fim',fala:52.167,espera:55.167,fim:63.167,leg:[[0,"Presença confirmada!"],[1.6,"Nos vemos lá!"]]}]},
 {id:'reveillon',nome:'Athilinha na praia: Réveillon e espetinhos',filme:true,perg:'abertas',video:'praia.mp4',bytes:5642419,acena:'praia-acena.jpg',aponta:'praia-aponta.jpg',aniv:'praia-joinha.webp',
  /* aparelho sem WebGL: vídeo antigo, já com o fundo pronto (mesmos tempos) */ reserva:{filme:false,video:'reveillon-2.mp4',bytes:5580128,capa_img:'capa-reveillon.jpg',aniv:'aniversariante.webp'},cenas:[
  {fase:'sim',fala:0,espera:5.5,fim:13.5,leg:[[0,"E aí, casais apaixonados, tudo bom?"],[3,"Vocês vêm para o Icapuí?"]]},
  {fase:'abertas',fala:13.5,espera:19.25,fim:27.25,leg:[[0,"Ótimo, que bom!"],[1.8,"Primeiro, três perguntas rápidas pra vocês!"]]},
  {fase:'itens',fala:27.25,espera:36.583,fim:44.583,leg:[[0,"Agora vamos descobrir quantos espetinhos separar pra vocês."],[6.6,"Escolham os sabores!"]]},
  {fase:'qtds',fala:44.583,espera:49.75,fim:57.75,leg:[[0,"Ótimo!"],[0.85,"Agora coloquem a quantidade de cada um."]]},
  {fase:'ficha',fala:57.75,espera:61.167,fim:69.167,leg:[[0,"Pra fechar,"],[1.45,"coloquem o nome e o WhatsApp."]]},
  {fase:'fim',fala:69.167,espera:71.875,fim:79.875,leg:[[0,"Fechado!"],[0.75,"Espero vocês no Icapuí!"]]}]}],
 /* convites já preenchidos: painel/convites/#novo=<nome> abre o formulário com estes dados */
 /* vídeo do dono em que ele aponta para os botões. Tempos em segundos: s = entra o SIM, n = entra o NÃO, f = a ficha pode subir. sim/nao = centro do botão no quadro (0 a 1) */
 miras:{'almoco-nilo.mp4':{s:8.9,n:11.4,f:13.1,sim:[.2,.205],nao:[.83,.25],/* no modelo perguntas na tela: onde ele diz "marca aqui" */bts:[[8.9,[.2,.205]],[11.4,[.8,.25]],[13.1,[.45,.76]]]}},
 /* meu = vídeo do dono já nesta pasta (campos em meu-video.js); amb = quadro dele, usado no card e na capa */
 /* palavras da tela final; cada convite pode trocar as suas (campo tx) */
 textos:{t:'Tudo certo, {nome}!',c1:'EU ESTAREI LÁ!',c2:'EU CONFIRMEI',bf:'Eu já estou lá! Pôr minha foto',f1:'EU JÁ ESTOU LÁ!',bi:'Salvar ingresso',ba:'Pôr na agenda',bw:'Avisar no WhatsApp',s:'Pronto, até lá!',ct:'Você recebeu um convite',cs:'Ligue o som e toque nos botões do vídeo.',cb:'Abrir o convite',ln:'Nome',lw:'WhatsApp com DDD',kc:'Seu card está pronto',kb:'Mandar no grupo',kp:'Toque e escolha o grupo no WhatsApp.',dq:'Quando',dn:'Onde',fx:'Concluir e sair',sq:'Se quiser, você ainda pode:',co:'Continuar ›',sp:'Sua presença está confirmada.',sv:'Ver o convite de novo',nt:'Que pena!',ns:'Se mudar de ideia, o convite continua valendo.',nf:'Ok, até a próxima!',nb:'Mudei de ideia: eu vou!',nd:'Obrigado! Até a próxima.',ft:'Confirme sua presença',fb:'Confirmar: eu vou!',fn:'Não vou conseguir ir',fl:'Autorizo o uso destes dados só para falar comigo sobre este evento.'},
 /* vídeos que têm página própria de link (convite/v/<chave>/), com a capa como miniatura no WhatsApp. Gerar com provisorio/gera-previa-video.js */
 capas:['teste-de-uso','almoco-nilo','cerimonialista','athila-cerimonial','wladson','eitah-video-2912'],
 prontos:{almoconilo:{modo:'tela',video:'meu',meu:{u:'almoco-nilo.mp4',b:5247242,d:22.45,p:[[14.8,22.4]],q:true},amb:'capa-almoco-nilo.jpg',
  fases:[],chamada:'Você vem para o almoço?',pede:{zap:true,mail:false,qtd:false},
  festa:{titulo:'Almoço na Nilo Distribuidora',onde:'Nilo Distribuidora',data:'2026-12-28',hora:'11:30'}},
 testedeuso:{nome:'Vídeo novo: teste de uso',modo:'tela',video:'meu',meu:{u:'teste-de-uso.mp4',b:9918632,d:56.5,p:[[54.5,56.4]],q:true},amb:'capa-teste-de-uso.jpg',
  fases:[],chamada:'Você vem?',pede:{zap:true,mail:false,qtd:false},festa:{titulo:'',onde:'',data:'',hora:''}},
 cerimonialista:{nome:'Vídeo novo: cerimonialista',modo:'tela',video:'meu',meu:{u:'cerimonialista.mp4',b:6141073,d:33.08,p:[[31.1,33]],q:true},amb:'capa-cerimonialista.jpg',
  fases:[],chamada:'Você vem?',pede:{zap:true,mail:false,qtd:false},festa:{titulo:'',onde:'',data:'',hora:''}},
 athilacerimonial:{nome:'Vídeo novo: Áthila cerimonial',modo:'tela',video:'meu',meu:{u:'athila-cerimonial.mp4',b:4854939,d:26.77,p:[[24.8,26.7]],q:true},amb:'capa-athila-cerimonial.jpg',
  fases:[],chamada:'Você vem?',pede:{zap:true,mail:false,qtd:false},festa:{titulo:'',onde:'',data:'',hora:''}},
 wladson:{nome:'Vídeo novo: Wladson',modo:'tela',video:'meu',meu:{u:'wladson.mp4',b:5447782,d:30.18,p:[[28.2,30.1]],q:true},amb:'capa-wladson.jpg',
  fases:[],chamada:'Você vem?',pede:{zap:true,mail:false,qtd:false},festa:{titulo:'',onde:'',data:'',hora:''}},
 eitahvideo2912:{nome:'Vídeo novo: EITAH vídeo 29.12',modo:'tela',video:'meu',meu:{u:'eitah-video-2912.mp4',b:6165835,d:33.64,p:[[31.6,33.5]],q:true},amb:'capa-eitah-video-2912.jpg',
  fases:[],chamada:'Você vem?',pede:{zap:true,mail:false,qtd:false},festa:{titulo:'',onde:'',data:'',hora:''}},
 reveillon:{video:'reveillon',fundo:'havai',
  itens:{texto:'Escolha os sabores',lista:[{k:'lagosta',n:'Lagosta',d:'lagosta',p:16},{k:'camarao',n:'Camarão',d:'camarao',p:14},{k:'queijo',n:'Queijo',d:'queijo',p:10},{k:'carne',n:'Carne',d:'carne',p:12}]},
  fases:['sim','abertas','itens'],chamada:'Vocês vêm para o Icapuí?',pede:{zap:true,mail:false,qtd:false},
  abertas:[{t:'Quem você gostaria que cantasse no dia 30?',n:1},{t:'Onde será o Réveillon de 2027?',n:1},{t:'Quais os 3 destinos de viagem para 2027 em que vamos juntos?',n:3}],
  festa:{titulo:'Réveillon no Icapuí',onde:'Praia de Tremembé, Icapuí',data:'2026-12-30',hora:''}}}
};
