// Gera os carrosséis (1080 x 1350) a partir de posts.json. Rode: node gerar.js
// Troque "nome" e "arroba" em posts.json quando escolher o nome final e rode de novo.
// Usa o pacote @napi-rs/canvas (no PC: npm install @napi-rs/canvas).
const { createCanvas, GlobalFonts } = require(process.env.CANVAS || '@napi-rs/canvas');
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, 'fontes');
fs.readdirSync(F).filter(f => f.endsWith('.ttf')).forEach(f => GlobalFonts.registerFromPath(path.join(F, f), f.split('-')[0]));
const C = { petroleo: '#0E4D64', agua: '#2BB3C0', grafite: '#2B2F33', gelo: '#EEF2F4', tijolo: '#E07A3F', branco: '#FFFFFF' };
const W = 1080, H = 1350, M = 96;
const dados = JSON.parse(fs.readFileSync(path.join(__dirname, 'posts.json'), 'utf8'));

function quebrar(ctx, texto, largura) {
  const linhas = []; let atual = '';
  for (const p of texto.split(' ')) { const t = atual ? atual + ' ' + p : p; if (ctx.measureText(t).width > largura && atual) { linhas.push(atual); atual = p; } else atual = t; }
  if (atual) linhas.push(atual); return linhas;
}
function escrever(ctx, texto, x, y, largura, alt) { const l = quebrar(ctx, texto, largura); l.forEach((t, i) => ctx.fillText(t, x, y + i * alt)); return y + l.length * alt; }
function simbolo(ctx, x, y, s, corTubo, corRamal) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = corTubo; ctx.lineWidth = 0.1 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + s); ctx.stroke();
  ctx.strokeStyle = corRamal; ctx.lineWidth = 0.094 * s; ctx.beginPath();
  ctx.moveTo(x, y + 0.28 * s); ctx.lineTo(x + 0.25 * s, y + 0.12 * s); ctx.moveTo(x, y + 0.62 * s); ctx.lineTo(x - 0.25 * s, y + 0.46 * s); ctx.stroke();
}
function rodape(ctx, n, total, escuro) {
  ctx.fillStyle = escuro ? 'rgba(255,255,255,.75)' : C.petroleo; ctx.font = '600 30px Inter';
  simbolo(ctx, M + 14, H - 112, 52, C.agua, escuro ? C.branco : C.petroleo);
  ctx.fillText(dados.nome, M + 60, H - 74);
  ctx.textAlign = 'right'; ctx.fillText(n + '/' + total, W - M, H - 74); ctx.textAlign = 'left';
}
function desenhar(s, n, total, pauta) {
  const cv = createCanvas(W, H), ctx = cv.getContext('2d');
  const escuro = s.tipo === 'capa' || s.tipo === 'fim';
  ctx.fillStyle = escuro ? C.petroleo : C.branco; ctx.fillRect(0, 0, W, H);
  if (escuro) { // prumada grande ao fundo
    ctx.globalAlpha = .16; simbolo(ctx, W - 250, 140, 900, C.agua, C.branco); ctx.globalAlpha = 1;
    ctx.fillStyle = C.agua; ctx.font = '600 34px Inter'; ctx.fillText(s.tipo === 'capa' ? pauta : 'Gostou?', M, 190);
    ctx.fillStyle = C.branco; ctx.font = '800 86px Montserrat';
    let y = escrever(ctx, s.titulo, M, 320, W - 2 * M - 40, 100);
    ctx.fillStyle = '#cfe9ef'; ctx.font = '400 42px Inter'; escrever(ctx, s.sub || '', M, y + 50, W - 2 * M - 60, 58);
    if (s.tipo === 'capa') { ctx.fillStyle = C.agua; ctx.font = '600 34px Inter'; ctx.fillText('Arraste para o lado  →', M, H - 190); }
    else { ctx.fillStyle = C.agua; ctx.font = '600 38px Inter'; ctx.fillText(dados.arroba, M, H - 190); }
  } else if (s.tipo === 'comparar') {
    ctx.fillStyle = C.grafite; ctx.font = '800 76px Montserrat'; ctx.fillText(s.titulo, M, 220);
    const col = (x, cor, rot, itens) => {
      ctx.fillStyle = cor; ctx.fillRect(x, 300, (W - 2 * M - 40) / 2, 12);
      ctx.font = '800 54px Montserrat'; ctx.fillText(rot, x + 62, 410);
      ctx.strokeStyle = cor; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); // X ou V desenhado
      if (rot === 'Certo') { ctx.moveTo(x + 4, 388); ctx.lineTo(x + 18, 404); ctx.lineTo(x + 44, 368); } else { ctx.moveTo(x + 6, 368); ctx.lineTo(x + 40, 402); ctx.moveTo(x + 40, 368); ctx.lineTo(x + 6, 402); }
      ctx.stroke();
      ctx.font = '400 44px Inter'; let y = 520;
      itens.forEach(t => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x + 12, y - 14, 11, 0, 7); ctx.fill(); ctx.fillStyle = C.grafite; y = escrever(ctx, t, x + 42, y, (W - 2 * M - 40) / 2 - 50, 60) + 56; });
    };
    col(M, C.tijolo, 'Errado', s.errado); col(M + (W - 2 * M + 40) / 2, C.agua, 'Certo', s.certo);
  } else {
    ctx.fillStyle = C.gelo; ctx.fillRect(0, 0, 28, H);
    // mede o bloco para centralizar na altura
    ctx.font = '800 80px Montserrat'; const lt = quebrar(ctx, s.titulo, W - 2 * M).length;
    ctx.font = '400 50px Inter'; const li = s.itens.reduce((n, t) => n + quebrar(ctx, t, W - 2 * M - 44).length, 0);
    const alto = lt * 94 + 70 + li * 68 + (s.itens.length - 1) * 50;
    let y = Math.max(210, (H - 150 - alto) / 2 + 70);
    ctx.fillStyle = C.petroleo; ctx.font = '800 80px Montserrat';
    y = escrever(ctx, s.titulo, M, y, W - 2 * M, 94) + 70;
    ctx.font = '400 50px Inter';
    s.itens.forEach(t => { ctx.fillStyle = C.agua; ctx.fillRect(M, y - 34, 16, 16); ctx.fillStyle = C.grafite; y = escrever(ctx, t, M + 44, y, W - 2 * M - 44, 68) + 50; });
  }
  rodape(ctx, n, total, escuro);
  return cv.toBuffer('image/png');
}
for (const p of dados.posts) {
  const pasta = path.join(__dirname, 'saida', p.id); fs.mkdirSync(pasta, { recursive: true });
  p.slides.forEach((s, i) => fs.writeFileSync(path.join(pasta, String(i + 1).padStart(2, '0') + '.png'), desenhar(s, i + 1, p.slides.length, p.pauta)));
  console.log(p.id, p.slides.length, 'imagens');
}
