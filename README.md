# Áthila Mendes Digital

Portal com 22 jogos rápidos para PDV: `index.html` (instalável, funciona offline). Tem os jogos das marcas (Roco, 3M, Mundial Prime, Novo Horizonte) e os jogos sem marca.

@athilamendes

## Status do WhatsApp Premiado (`status/`)

Campanha "Sua audiência vale pontos", um modelo para vários clientes.
- `status/?c=<cliente>`: o jogo da equipe (entra sem senha, posta o status, no dia seguinte informa as visualizações com print). Demonstração: `status/?c=demo`.
- `status/painel/`: painel com login Google. O Áthila cria clientes e libera o e-mail de cada um; o cliente confere prints, vê o ranking e a apuração. Demonstração: `status/painel/?demo=1`.
- Dados no Firebase `amdigital-ranking`, em `campanhas/`. Regras em `jogos-nilo-maia/ranking/regras-firebase.json` (pasta do projeto).
