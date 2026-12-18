/* LP Retenções na Fonte 2027: comportamento da página (mesmo do site da Open, em JS puro) */
(function () {
  var raiz = document.querySelector('.revelar-module__27ktgG__raiz');

  /* --- Entrada ao rolar: só esconde o que está abaixo da dobra e anima quando a seção se aproxima --- */
  if (raiz && 'IntersectionObserver' in window) {
    var porGatilho = new Map();
    raiz.querySelectorAll('[data-rv]').forEach(function (item) {
      var gatilho = item.closest('[data-rv-gatilho], .rv-gatilho') || raiz;
      if (gatilho === item.parentElement && gatilho === raiz) gatilho = raiz;
      if (!porGatilho.has(gatilho)) porGatilho.set(gatilho, []);
      porGatilho.get(gatilho).push(item);
    });
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        (porGatilho.get(e.target) || []).forEach(function (i) { i.setAttribute('data-rv-estado', 'ativo'); });
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 10% 0px' });
    requestAnimationFrame(function () {
      porGatilho.forEach(function (itens, gatilho) {
        if (gatilho.getBoundingClientRect().top < window.innerHeight * 1.1) return;
        itens.forEach(function (i) { i.setAttribute('data-rv-estado', 'oculto'); });
        obs.observe(gatilho);
      });
    });
    raiz.addEventListener('animationend', function (e) {
      if (e.target.getAttribute('data-rv-estado') === 'ativo') e.target.setAttribute('data-rv-estado', 'fim');
    });
  }

  /* --- Rodapé: mantém a proporção de fonte das demais páginas (anula a escala do restante da LP) --- */
  function escalaRodape() {
    var raiz = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    document.documentElement.style.setProperty('--zf', String(16 / raiz));
  }
  escalaRodape();
  window.addEventListener('resize', escalaRodape);

  /* --- Barra do topo: escura sobre seções escuras, clara sobre as claras --- */
  var barra = document.getElementById('navbarBarra');
  var logo = document.getElementById('navbarLogo');
  var ESCURA = ['bg-white/5', 'border-white/15'];
  var CLARA = ['bg-pure-white/80', 'lg:bg-pure-white/50', 'lg:rounded-xl', 'lg:shadow-card-main', 'border-white/70'];
  function corDaBarra() {
    if (!barra) return;
    var y = barra.getBoundingClientRect().top + barra.offsetHeight / 2;
    var escura = Array.prototype.some.call(document.querySelectorAll('[data-navbar-theme="dark"]'), function (s) {
      var r = s.getBoundingClientRect();
      return y >= r.top && y <= r.bottom;
    });
    ESCURA.forEach(function (c) { barra.classList.toggle(c, escura); });
    CLARA.forEach(function (c) { barra.classList.toggle(c, !escura); });
    if (logo) { logo.classList.toggle('brightness-0', escura); logo.classList.toggle('invert', escura); }
    var nav = document.getElementById('navbar');
    if (nav) nav.setAttribute('data-tema', escura ? 'escuro' : 'claro');
  }

  /* --- Barra fixa do celular: aparece entre o fim dos botões do topo e a seção de investimento --- */
  var fixa = document.getElementById('barraFixa');
  var acoesTopo = document.querySelector('#topo .curso-module__rLfhLG__acoes');
  var agenda = document.getElementById('agenda-in2356');
  var modalAberto = false;
  function barraFixa() {
    if (!fixa || !acoesTopo || !agenda) return;
    var mostrar = !modalAberto && acoesTopo.getBoundingClientRect().bottom < 0 && agenda.getBoundingClientRect().top > window.innerHeight;
    fixa.classList.toggle('lp-oculta', !mostrar);
  }
  /* Cabeçalho: some ao rolar para baixo e volta ao rolar para cima (só uma classe, sem biblioteca) */
  var navEl = document.getElementById('navbar');
  var ultimoY = window.pageYOffset;
  function cabecalho() {
    var y = window.pageYOffset;
    if (!navEl) return;
    var dentro = navEl.contains(document.activeElement);
    if (y < 80 || y < ultimoY - 4 || dentro || modalAberto) navEl.classList.remove('lp-nav-oculta');
    else if (y > ultimoY + 4) navEl.classList.add('lp-nav-oculta');
    ultimoY = y;
  }
  function aoRolar() { corDaBarra(); barraFixa(); cabecalho(); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', aoRolar);
  aoRolar();

  /* --- Biografia dos professores: pop-up (mesmo conteúdo do site) --- */
  var bioAberta = null, bioOrigem = null;
  function abrirBio(botao) {
    var ov = document.querySelector('[data-bio-overlay="' + botao.getAttribute('data-bio') + '"]');
    if (!ov) return;
    bioOrigem = botao; bioAberta = ov;
    ov.hidden = false;
    document.body.style.overflow = 'hidden';
    var d = ov.querySelector('[role="dialog"]');
    if (d) d.focus({ preventScroll: true });
  }
  function fecharBio() {
    if (!bioAberta) return;
    bioAberta.hidden = true; bioAberta = null;
    document.body.style.overflow = '';
    if (bioOrigem) bioOrigem.focus();
  }
  document.querySelectorAll('[data-bio]').forEach(function (b) { b.addEventListener('click', function () { abrirBio(b); }); });
  document.querySelectorAll('[data-bio-overlay]').forEach(function (ov) {
    ov.addEventListener('click', function (e) { if (e.target === ov) fecharBio(); });
    var x = ov.querySelector('button[aria-label="Fechar biografia"]');
    if (x) x.addEventListener('click', fecharBio);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bioAberta) fecharBio();
    if (e.key === 'Tab' && bioAberta) {
      var f = bioAberta.querySelectorAll('button, [href], [tabindex="-1"]');
      var dlg = bioAberta.querySelector('[role="dialog"]');
      if (dlg && !dlg.contains(document.activeElement)) { e.preventDefault(); dlg.focus(); }
    }
  });

  /* --- Carrossel de professores no celular: indicador de posição --- */
  var lista = document.querySelector('ul[aria-label="Professores do curso"]');
  if (lista) {
    var pontos = lista.parentNode.querySelectorAll('[aria-hidden="true"] > span');
    lista.addEventListener('scroll', function () {
      var primeiro = lista.firstElementChild;
      var passo = primeiro.offsetWidth + (parseFloat(getComputedStyle(lista).columnGap) || 0);
      var max = lista.scrollWidth - lista.clientWidth;
      var i = lista.scrollLeft >= max - 2 ? pontos.length - 1 : Math.round(lista.scrollLeft / passo);
      pontos.forEach(function (p, j) {
        p.classList.toggle('w-6', j === i); p.classList.toggle('bg-(--curso-acento)', j === i);
        p.classList.toggle('w-2', j !== i); p.classList.toggle('bg-pure-white/30', j !== i);
      });
    }, { passive: true });
  }

  /* --- Conteúdo programático: sumário à esquerda, módulo escolhido à direita --- */
  var abas = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][aria-controls="painel-programa"]'));
  function escolher(i, focar) {
    var mods = window.LP_PROGRAMA || [];
    var painel = document.getElementById('painel-programa');
    if (!painel || !mods[i]) return;
    abas.forEach(function (aba, j) {
      aba.setAttribute('aria-selected', j === i ? 'true' : 'false');
      aba.tabIndex = j === i ? 0 : -1;
    });
    var novo = painel.cloneNode(false);
    novo.setAttribute('aria-labelledby', 'aba-programa-' + i);
    var h3 = document.createElement('h3'); h3.textContent = mods[i].titulo; novo.appendChild(h3);
    var ul = document.createElement('ul');
    mods[i].itens.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    novo.appendChild(ul);
    painel.parentNode.replaceChild(novo, painel);
    if (focar) abas[i].focus();
  }
  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () { escolher(i); });
    aba.addEventListener('keydown', function (e) {
      var n = abas.length, d = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') d = (i + 1) % n;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') d = (i - 1 + n) % n;
      else if (e.key === 'Home') d = 0;
      else if (e.key === 'End') d = n - 1;
      if (d === null) return;
      e.preventDefault();
      escolher(d, true);
    });
  });

  /* --- Formulário (o envio ao RD Station é feito pelo /assets/js/lead-form.js) --- */
  var overlay = document.getElementById('modalOverlay');
  var cartao = document.getElementById('modalCartao');
  var titulo = document.getElementById('modalTitulo');
  var sub = document.getElementById('modalSub');
  var form = document.getElementById('leadForm');
  var formWrap = document.getElementById('modalForm');
  var success = document.getElementById('formSuccess');
  var origem = null;
  function abrir(botao) {
    origem = botao;
    var proposta = botao.getAttribute('data-cta') === 'proposta';
    window.LP_RD_ID = proposta ? 'lp-retencoes-na-fonte-2027-in-2356-proposta' : 'lp-retencoes-na-fonte-2027-in-2356';
    titulo.textContent = proposta ? 'Proposta para minha instituição' : 'Tenho interesse';
    sub.textContent = proposta
      ? 'Preencha seus dados e nossa equipe envia uma proposta para a sua instituição.'
      : 'Preencha seus dados e nossa equipe envia as informações da primeira turma.';
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    modalAberto = true; barraFixa();
    cartao.focus();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'formulario_aberto', formulario: 'lp-retencoes-na-fonte-2027-in-2356', cta_local: (botao.getAttribute('data-cta') || '') + ':' + ((botao.closest('section') || {}).id || (botao.closest('nav') ? 'cabecalho' : 'barra-fixa')) });
  }
  function fechar() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    formWrap.style.display = '';
    success.classList.remove('show');
    form.reset();
    modalAberto = false; barraFixa();
    if (origem) origem.focus();
  }
  /* Evento do GTM quando o RD aceita o lead (o lead-form.js mostra a tela de sucesso) */
  new MutationObserver(function () {
    if (success.classList.contains('show')) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lead_enviado', formulario: 'lp-retencoes-na-fonte-2027-in-2356' });
    }
  }).observe(success, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('[data-open-modal]').forEach(function (b) {
    b.addEventListener('click', function () { abrir(b); });
  });
  document.getElementById('modalClose').addEventListener('click', fechar);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) fechar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) fechar(); });
})();
