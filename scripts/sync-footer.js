// Aplica o rodape padrao (assets/footer/footer.html) em todas as LPs do repositorio.
// Uso: node scripts/sync-footer.js   (idempotente; o teste tests/footer-padrao.test.js confere o resultado)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const VERSAO = '2026-12-18';
const LINK = '<link rel="stylesheet" href="/assets/footer/footer.css?v=' + VERSAO + '">';
const FOOTER = fs.readFileSync(path.join(ROOT, 'assets/footer/footer.html'), 'utf8').trim();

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

paginas(ROOT).forEach(function (file) {
  let html = fs.readFileSync(file, 'utf8');
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  html = html.replace(/\r\n/g, '\n');
  const ini = html.indexOf('<footer');
  const fim = html.indexOf('</footer>', ini);
  if (ini === -1 || fim === -1) { console.log('sem rodape: ' + path.relative(ROOT, file)); return; }
  html = html.slice(0, ini) + FOOTER + html.slice(fim + '</footer>'.length);
  html = html.replace(/<link rel="stylesheet" href="\/assets\/footer\/footer\.css[^"]*">\n?/, '');
  html = html.replace('</head>', LINK + '\n</head>');
  fs.writeFileSync(file, html.replace(/\n/g, eol));
  console.log('ok: ' + path.relative(ROOT, file));
});
