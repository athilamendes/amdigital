/* Convite modelo (demonstração) e a lista de vídeos que o painel oferece.
   Cada convite criado no painel fica no Firebase (convites/ev/<id>) e troca o que está aqui.
   Vídeo novo: ponha o arquivo nesta pasta e acrescente em "videos". Tempos em segundos:
   fala = começa a falar; espera = o desafio aparece; fim = volta para "espera" enquanto a pessoa não responde. */
window.CONVITE={
 teste:true, id:'modelo',
 fases:['sim','baloes','pergunta'],
 pede:{zap:true,mail:true,qtd:false}, /* o que o convidado preenche, além do nome */
 whats:'', /* número de quem convida, com 55 e DDD; '' = a pessoa escolhe o contato; null = sem botão */
 agenda:true, ingresso:true, foto:true, baloes:10,
 porta:'https://athilamendes.github.io/amdigital/painel/convites/', /* o QR Code abre aqui; só o dono entra */
 pergunta:{texto:'O que não pode faltar na minha festa?',opcoes:['O bolo','O presente','Você!'],certa:2,erros:['Quase! Tenta outra!','Ainda não é essa!']},
 festa:{titulo:'Festa de aniversário',quando:'Sábado, 16 de janeiro de 2027, às 20h',onde:'Local da festa',inicio:'20270116T200000',fim:'20270117T000000',aviso:'Data e local de exemplo'},
 videos:[{id:'athilinha',nome:'Athilinha (modelo)',video:'video.mp4',bytes:4664511,capa_img:'capa.jpg',aniv:'aniversariante.webp',cenas:[
  {fase:'sim',fala:0,espera:6.417,fim:14.417,leg:[[0,'Ei! Você mesmo!'],[1.5,'Vai ter festa de aniversário,'],[3.3,'e este convite é pra você!'],[4.9,'E aí... você vem?']]},
  {fase:'baloes',fala:14.417,espera:19.375,fim:27.375,leg:[[0,'Eu sabia!'],[.9,'Então me ajuda: estoura esses balões,'],[3.1,'pra gente abrir a festa!']]},
  {fase:'pergunta',fala:27.375,espera:32.5,fim:40.5,leg:[[0,'Mandou bem!'],[.9,'Agora a pergunta que vale a entrada:'],[2.8,'o que não pode faltar na minha festa?']]},
  {fase:'ficha',fala:40.5,espera:45.625,fim:53.625,leg:[[0,'Acertou! É você!'],[1.6,'Agora confirma aqui embaixo,'],[3.1,'que eu tô te esperando!']]},
  {fase:'fim',fala:53.625,espera:56.958,fim:64.958,leg:[[0,'Presença confirmada!'],[1.6,'Nos vemos na festa!']]}]}]
};
