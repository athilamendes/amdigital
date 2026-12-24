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
 /* escolha de itens com quantidade; só aparece quando ligada no criador. k = nome curto e fixo, d = desenho (itens.js) */
 itens:{texto:'Escolha os sabores',lista:[{k:'lagosta',n:'Lagosta',d:'lagosta'},{k:'camarao',n:'Camarão',d:'camarao'},{k:'queijo',n:'Queijo',d:'queijo'},{k:'carne',n:'Carne',d:'carne'}]},
 /* perguntas para escrever; n = quantas respostas cabem (1 a 3) */
 abertas:[{t:'O que não pode faltar?',n:1}],
 festa:{titulo:'Nome do seu evento',quando:'Sábado, 16 de janeiro de 2027, às 20h',onde:'Local do evento',inicio:'20270116T200000',fim:'20270117T000000',aviso:'Data e local de exemplo'},
 videos:[{id:'athilinha',nome:'Athilinha (modelo)',video:'video.mp4',bytes:4599810,capa_img:'capa.jpg',aniv:'aniversariante.webp',cenas:[
  {fase:'sim',fala:0,espera:6.417,fim:14.417,leg:[[0,"Ei! Você mesmo!"],[1.55,"Este convite é pra você,"],[3.25,"e tem um lugar com o seu nome!"],[5,"E aí... você vem?"]]},
  {fase:'baloes',fala:14.417,espera:19.25,fim:27.25,leg:[[0,"Eu sabia!"],[0.85,"Então me ajuda: estoura esses balões,"],[3.1,"pra gente começar!"]]},
  {fase:'pergunta',fala:27.25,espera:31.292,fim:39.292,leg:[[0,"Mandou bem!"],[0.85,"Agora, a pergunta que vale o seu ingresso!"]]},
  {fase:'abertas',fala:31.3,espera:31.4,fim:39.292,leg:[]},{fase:'itens',fala:31.3,espera:31.4,fim:39.292,leg:[]},{fase:'qtds',fala:31.3,espera:31.4,fim:39.292,leg:[]}, /* sem fala própria neste vídeo: repete a espera da pergunta */
  {fase:'ficha',fala:39.292,espera:44.167,fim:52.167,leg:[[0,"Acertou!"],[0.8,"Agora confirma aqui embaixo,"],[2.7,"que o seu lugar já está te esperando!"]]},
  {fase:'fim',fala:52.167,espera:55.167,fim:63.167,leg:[[0,"Presença confirmada!"],[1.6,"Nos vemos lá!"]]}]},
 {id:'reveillon',nome:'Athilinha: Réveillon e espetinhos',video:'reveillon.mp4',bytes:5064931,capa_img:'capa-reveillon.jpg',aniv:'aniversariante.webp',cenas:[
  {fase:'sim',fala:0,espera:4.417,fim:12.417,leg:[[0,"E aí, casais apaixonados, tudo bom?"],[2.7,"Vocês vêm para o Icapuí?"]]},
  {fase:'abertas',fala:12.417,espera:17.083,fim:25.083,leg:[[0,"Ótimo, que bom!"],[1.55,"Primeiro, três perguntas rápidas pra vocês!"]]},
  {fase:'itens',fala:25.083,espera:30.375,fim:38.375,leg:[[0,"Agora vamos descobrir quantos espetinhos separar pra vocês."],[3.5,"Escolham os sabores!"]]},
  {fase:'qtds',fala:38.375,espera:41.75,fim:49.75,leg:[[0,"Ótimo!"],[1,"Agora coloquem a quantidade de cada um."]]},
  {fase:'ficha',fala:49.75,espera:52.583,fim:60.583,leg:[[0,"Pra fechar,"],[0.8,"coloquem o nome e o WhatsApp."]]},
  {fase:'fim',fala:60.583,espera:63.625,fim:71.625,leg:[[0,"Fechado!"],[1.15,"Espero vocês no Icapuí!"]]}]}],
 /* convites já preenchidos: painel/convites/#novo=<nome> abre o formulário com estes dados */
 prontos:{reveillon:{video:'reveillon',fases:['sim','abertas','itens'],chamada:'Vocês vêm para o Icapuí?',pede:{zap:true,mail:false,qtd:true},
  abertas:[{t:'Quem você gostaria que cantasse no dia 30?',n:1},{t:'Onde será o Réveillon de 2027?',n:1},{t:'Quais os 3 destinos de viagem para 2027 em que vamos juntos?',n:3}],
  festa:{titulo:'Réveillon no Icapuí',onde:'Praia de Tremembé, Icapuí',data:'2026-12-30',hora:''}}}
};
