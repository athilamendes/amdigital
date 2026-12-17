/**
 * Champions Mendes → Google Drive
 * Copia sozinho, a cada 10 minutos, TODAS as fotos do jogo (visitas e prints do check-in) para uma pasta do seu Drive.
 * As fotos ficam no Drive para sempre, mesmo depois que o jogo apaga (35 dias) ou depois do "Zerar tudo".
 * Só lê: não muda nada no jogo. Para parar: rode a função "parar".
 *
 * 1) O painel já copia este código com o seu link preenchido (Painel → 📸 Fotos → 📁 Fotos no Drive).
 * 2) Escolha a função "instalar" e toque em ▶ Executar. Autorize com a sua conta Google.
 */
const LINK_DAS_FOTOS = 'COLE_AQUI_O_LINK_DAS_FOTOS';
const NOME_PASTA = 'Champions Mendes - Fotos do time';

const API_KEY = 'AIzaSyD49KlB2KADnbM-1ZGErwHPo90vhnMT6fc';
let DB = 'https://amdigital-ranking-default-rtdb.firebaseio.com', NS = '';
let ID_URL = 'https://identitytoolkit.googleapis.com', TK_URL = 'https://securetoken.googleapis.com';
const FUSO = 'America/Sao_Paulo', MAX_POR_VEZ = 60, DIAS = 40;
const TIPO = {c: 'Selfie com o cliente', e: 'Fachada do cliente', n: 'Cliente novo', x: 'Ponto extra', r: 'Print do check-in'};

function instalar() {
  parar();
  ScriptApp.newTrigger('buscarFotos').timeBased().everyMinutes(10).create();
  const r = buscarFotos();
  Logger.log('✅ Instalado. A cada 10 minutos as fotos novas caem na pasta: ' + pasta_().getUrl() + ' (' + r + ')');
}
function parar() { ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'buscarFotos') ScriptApp.deleteTrigger(t); }); }

function link_() {
  const c = (LINK_DAS_FOTOS.match(/[?&]c=([^&#]+)/) || [])[1], k = (LINK_DAS_FOTOS.match(/#k=([A-Za-z0-9]+)/) || [])[1];
  if (!c || !k) throw new Error('Cole o link das fotos do painel em LINK_DAS_FOTOS (linha 10).');
  return {c: decodeURIComponent(c), k: k};
}
function post_(url, payload, form) {
  const r = UrlFetchApp.fetch(url, form ? {method: 'post', payload: payload, muteHttpExceptions: true}
                                        : {method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true});
  const j = JSON.parse(r.getContentText() || '{}'); if (r.getResponseCode() >= 300) throw new Error('Login: ' + r.getContentText()); return j;
}
function db_(caminho, tok, metodo, corpo) {
  const url = DB + '/selfie/' + caminho + '.json?auth=' + tok + NS;
  const r = UrlFetchApp.fetch(url, {method: metodo || 'get', contentType: 'application/json', payload: corpo === undefined ? undefined : JSON.stringify(corpo), muteHttpExceptions: true});
  if (r.getResponseCode() === 401 || r.getResponseCode() === 403) throw new Error('O link das fotos não vale mais (foi trocado no painel). Cole o link novo em LINK_DAS_FOTOS.');
  if (r.getResponseCode() >= 300) throw new Error('Firebase: ' + r.getContentText());
  return JSON.parse(r.getContentText() || 'null');
}
function token_(L) {
  const P = PropertiesService.getScriptProperties();
  let rf = P.getProperty('rf'), tok, uid;
  if (rf) { try { const j = post_(TK_URL + '/v1/token?key=' + API_KEY, {grant_type: 'refresh_token', refresh_token: rf}, true); tok = j.id_token; uid = j.user_id; P.setProperty('rf', j.refresh_token); } catch (e) { rf = null; } }
  if (!rf) { const j = post_(ID_URL + '/v1/accounts:signUp?key=' + API_KEY, {returnSecureToken: true}); tok = j.idToken; uid = j.localId; P.setProperty('rf', j.refreshToken); }
  db_('gal/' + L.c + '/' + uid, tok, 'put', L.k);   // apresenta a chave do link (o dono pode trocar a qualquer hora)
  return tok;
}
function pasta_() { const it = DriveApp.getFoldersByName(NOME_PASTA); return it.hasNext() ? it.next() : DriveApp.createFolder(NOME_PASTA); }
function sub_(p, nome) { const it = p.getFoldersByName(nome); return it.hasNext() ? it.next() : p.createFolder(nome); }
function slug_(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }

function buscarFotos() {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(1000)) return 'já rodando';
  try {
    const L = link_(), tok = token_(L);
    const fotos = db_('fotos/' + L.c, tok) || {}, time = db_('time/' + L.c, tok) || {};
    const raiz = pasta_(), limite = Date.now() - DIAS * 864e5, temos = {}, pastas = {};
    const mesDe = t => Utilities.formatDate(new Date(t), FUSO, 'yyyy-MM');
    const meses = {}; Object.keys(fotos).forEach(id => { if (fotos[id].t >= limite) meses[mesDe(fotos[id].t)] = 1; });
    const le = p => { const fs = p.getFiles(); while (fs.hasNext()) { const f = fs.next(), id = (f.getName().match(/__([^\/]+)\.jpg$/) || [])[1]; if (id) temos[id] = f; } };
    Object.keys(meses).forEach(m => { const p = sub_(raiz, m); pastas[m] = p; le(p); const pr = sub_(p, 'Prints do check-in'); pastas[m + 'r'] = pr; le(pr); });
    let novas = 0, tiradas = 0;
    const ids = Object.keys(fotos).filter(id => fotos[id].t >= limite).sort((a, b) => fotos[a].t - fotos[b].t);
    for (const id of ids) {
      const f = fotos[id], tp = f.tg || f.tp;
      if (tp === 'h' || tp === 'o') continue;   // home office / escritório: não tem foto
      if (f.st === 'nao') { if (temos[id]) { temos[id].setTrashed(true); tiradas++; } continue; }   // recusada pelo gestor sai da pasta
      if (temos[id] || novas >= MAX_POR_VEZ) continue;
      const img = db_('img/' + L.c + '/' + id, tok); if (!img) continue;
      const pes = (time[f.u] || {}).n || 'pessoa', quando = Utilities.formatDate(new Date(f.t), FUSO, "yyyy-MM-dd_HH'h'mm");
      const nome = quando + '_' + (slug_(pes) || 'pessoa') + '_' + (slug_(f.cli) || (tp === 'r' ? 'checkin' : 'cliente')) + '__' + id + '.jpg';
      const blob = Utilities.newBlob(Utilities.base64Decode(img.split(',')[1]), 'image/jpeg', nome);
      pastas[mesDe(f.t) + (tp === 'r' ? 'r' : '')].createFile(blob).setDescription(pes + ' · ' + (f.cli || '') + (f.cat ? ' (' + f.cat + ')' : '') + ' · ' + (TIPO[tp] || tp) + ' · ' + Utilities.formatDate(new Date(f.t), FUSO, 'dd/MM/yyyy HH:mm'));
      novas++;
    }
    return novas + ' foto(s) nova(s)' + (tiradas ? ', ' + tiradas + ' recusada(s) tirada(s)' : '');
  } finally { lock.releaseLock(); }
}
