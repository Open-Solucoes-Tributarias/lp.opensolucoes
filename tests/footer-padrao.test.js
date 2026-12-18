const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// Rodape padrao de todas as LPs: o mesmo do site opensolucoestributarias.com.br.
// Fonte unica: assets/footer/footer.html (+ footer.css). Para aplicar nas paginas: node scripts/sync-footer.js
// (Substitui o antigo "rodape enxuto" do pedido do marketing; a politica de privacidade segue nos formularios.)
const PRIVACY = 'https://opentreinamentos.com.br/politica-de-privacidade/';
const PADRAO = fs.readFileSync(path.join(ROOT, 'assets/footer/footer.html'), 'utf8').replace(/\r\n/g, '\n').trim();

function paginas(dir) {
  let out = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (['node_modules', 'tests', 'docs', 'assets', 'scripts', '.git'].includes(e.name)) return;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(paginas(p));
    else if (e.name === 'index.html') out.push(p);
  });
  return out;
}

const PAGES = paginas(ROOT);
assert.ok(PAGES.length >= 10, 'deveria achar todas as LPs do repositorio (achou ' + PAGES.length + ')');

PAGES.forEach(function (file) {
  const dir = path.relative(ROOT, file);
  const html = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const start = html.indexOf('<footer');
  const end = html.indexOf('</footer>', start);
  assert.ok(start > -1 && end > start, dir + ': rodape nao encontrado');
  assert.strictEqual(html.slice(start, end + '</footer>'.length), PADRAO, dir + ': rodape diferente do padrao (rode node scripts/sync-footer.js)');
  assert.strictEqual(html.split('<footer').length - 1, 1, dir + ': deve ter um unico rodape');
  assert.ok(/<link rel="stylesheet" href="\/assets\/footer\/footer\.css\?v=[^"]+">/.test(html), dir + ': falta o CSS do rodape padrao (assets/footer/footer.css?v=)');
  assert.ok(!html.includes('href="/politica-de-privacidade"'), dir + ': link antigo da politica (404) deve sair');
});

['consultoria', 'consultoria/clinicas', 'consultoria/zfm'].forEach(function (dir) {
  const html = fs.readFileSync(path.join(ROOT, dir, 'index.html'), 'utf8');
  const lgpd = html.match(/<span class="lgpd-text">[\s\S]*?<\/span>/);
  assert.ok(lgpd, dir + ': texto do aceite LGPD');
  assert.ok(lgpd[0].includes('href="' + PRIVACY + '" target="_blank" rel="noopener"'), dir + ': aceite LGPD aponta para a politica de privacidade');
});

// Todas as paginas usam a mesma versao do CSS do rodape (cache de 7 dias)
const versoes = new Set(PAGES.map(function (f) { return fs.readFileSync(f, 'utf8').match(/footer\.css\?v=([^"]+)/)[1]; }));
assert.strictEqual(versoes.size, 1, 'todas as paginas devem usar a mesma versao do footer.css: ' + [...versoes].join(', '));

console.log('footer-padrao tests passed');
