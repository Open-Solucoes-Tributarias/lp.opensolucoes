# LP Open Soluções Tributárias

Este repositório contém as landing pages estáticas da **Open Soluções Tributárias**. 

A arquitetura do projeto foi desenhada para ser simples, extremamente rápida de carregar e de fácil manutenção, sem a necessidade de compiladores, pré-processadores ou dependências de runtime.

---

## 🛠️ Arquitetura do Projeto (Instruções para IAs e Desenvolvedores)

> [!IMPORTANT]
> **ESTRUTURA 100% ESTÁTICA (SEM NODE.JS):** 
> Este projeto **não utiliza** Node.js, Astro, Tailwind CLI, bundlers (Vite/Webpack) ou instaladores de pacotes (`npm`, `pnpm`, `yarn`).
>
> Todas as páginas são arquivos estáticos puros (**HTML, CSS e JavaScript Vanilla**). Qualquer biblioteca de terceiros (ex: fontes, ícones, scripts de analytics) **deve ser incluída via link de CDN** diretamente no HTML.

### 📁 Estrutura de Diretórios

Cada landing page deve ser organizada em sua **própria subpasta auto-contida**, sempre com `index.html` como arquivo principal. Isso garante URLs limpas e enxutas (ex: `/congresso`) sem barras finais desnecessárias e sem expor extensões de arquivo.

```text
lp.opensolucoes/
├── .htaccess                  # Configurações do servidor (URLs limpas, cache e redirecionamentos)
├── README.md                  # Este arquivo de documentação
├── .gitignore                 # Arquivos ignorados pelo Git
├── congresso/                 # → pagina.opensolucoestributarias.com.br/congresso
│   ├── index.html             # Código-fonte principal da página (SEMPRE index.html)
│   └── assets/                # Assets exclusivos desta página (imagens, CSS, ícones, etc.)
│       ├── logo.svg
│       └── hero.webp
└── curso/                     # Agrupador de páginas de cursos
    └── [nome-da-lp]/          # → pagina.opensolucoestributarias.com.br/curso/nome-da-lp
        ├── index.html
        └── assets/
```

> [!IMPORTANT]
> **Convenção obrigatória:** Toda nova landing page deve seguir o padrão `[categoria]/[nome]/index.html` + `[categoria]/[nome]/assets/`. **Nunca** criar arquivos `.html` avulsos nem pastas `_assets` com sufixo. Isso garante URLs limpas, portabilidade total e consistência no projeto.
>
> **`<base href>` obrigatório:** Como as URLs são servidas sem barra final (ex: `/congresso`), o browser não sabe que o diretório base é `/congresso/` — e os caminhos relativos quebrariam. Por isso, **toda página deve ter a tag `<base href>` logo após o `<meta charset>`**, apontando para o caminho absoluto da pasta da página (com barra final).

---

## 🖼️ Gerenciamento de Assets (Imagens, CSS e JS)

*   **Arquitetura Auto-contida (Colocação):** Todos os assets específicos de uma página devem ficar em `assets/` dentro da própria pasta da página (ex: `congresso/assets/logo.svg`).
*   **Caminhos Relativos:** Dentro do arquivo HTML, todas as referências a esses assets **devem ser caminhos relativos** (ex: `src="assets/hero.webp"`). 
    *   *Por que?* Isso torna a página 100% portátil. Ela pode ser movida, duplicada ou renomeada sem quebrar nenhum link de imagem ou recurso.
*   **Otimização de Imagens:** Sempre prefira formatos modernos como `.webp` ou `.svg`. Imagens grandes de fundo devem ser comprimidas e usar `loading="lazy"` (exceto acima da dobra, onde deve ser usado `fetchpriority="high"` ou pré-carregamento).

---

## 🌐 Configuração do Servidor Estático (Hostinger)

O subdomínio em produção é hospedado na Hostinger (servidor Apache/LiteSpeed). O roteamento e as URLs limpas são controlados pelo arquivo `.htaccess` na raiz:

1.  **Index de Diretório:** O servidor resolve automaticamente o arquivo `index.html` dentro de cada subpasta.
    *   Acesso físico: `/curso/cursos/index.html` -> URL visível: `meudominio.com/curso/cursos`
2.  **Remoção do `.html`:** Qualquer tentativa de acessar arquivos `.html` diretamente é interceptada e redirecionada (301) para a versão limpa, ou servida ocultando a extensão.
3.  **Redirecionamentos de Legado:** URLs antigas estruturadas na raiz (ex: `/curso-antigo.html`) são redirecionadas permanentemente (301) para suas respectivas novas pastas (ex: `/curso/reforma-tributaria`).

---

## 📈 Boas Práticas de SEO e Performance

Ao criar ou editar qualquer página neste repositório, certifique-se de seguir estes padrões:

### HTML Semântico e SEO:
*   **URLs Amigáveis (Slugs SEO):**
    *   **Use nomes descritivos com hífens:** IAs e desenvolvedores devem sempre indicar nomes descritivos para os caminhos. Evite barras em datas ou nomes compostos que gerem subpastas profundas (ex: em vez de `curso/reforma-tributaria/07/05/2026`, use `curso/reforma-tributaria-07-05-2026`). Isso é muito melhor para SEO.
    *   **URLs limpas sem extensão:** O Apache resolve automaticamente `[pasta]/index.html` como `[url]/[pasta]`. Não é necessário nenhuma regra especial no `.htaccess` — basta seguir o padrão de pastas com `index.html`.
*   Use apenas um único elemento `<h1>` por página (geralmente no título principal da dobra de destaque).
*   Use tags estruturais do HTML5 (`<header>`, `<main>`, `<section>`, `<footer>`).
*   Configure os metadados de SEO essenciais no `<head>` **nesta ordem**:
    ```html
    <meta charset="UTF-8">
    <base href="/categoria/nome-da-pagina/">  <!-- OBRIGATÓRIO: resolve assets relativos corretamente -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Título curto e chamativo com a palavra-chave</title>
    <meta name="description" content="Descrição chamativa de até 160 caracteres.">
    <link rel="canonical" href="https://pagina.opensolucoestributarias.com.br/categoria/nome-da-pagina">
    ```
    > ⚠️ O `<base href>` deve vir **antes de qualquer link, script ou src** para garantir que todos os caminhos relativos sejam resolvidos corretamente.
*   Sempre forneça a propriedade `alt` descritiva para imagens.

### Rodapé padrão (obrigatório em toda LP)
*   Toda LP usa o **mesmo rodapé do site** (`opensolucoestributarias.com.br`), com todos os links. Fonte única: `assets/footer/footer.html` + `assets/footer/footer.css` (escopado em `#footer`, em px, sem Tailwind e sem depender do CSS da página).
*   Em uma LP nova: crie a página com um `<footer></footer>` no fim do `<body>` e rode `node scripts/sync-footer.js`. O script troca o rodapé pelo padrão e liga o `footer.css?v=` no `<head>`. Para mudar o rodapé de todas as LPs, edite `footer.html`/`footer.css`, atualize o `VERSAO` em `scripts/sync-footer.js` e rode o script de novo.
*   `tests/footer-padrao.test.js` falha se alguma LP estiver com rodapé diferente do padrão.

### Performance e Acessibilidade:
*   Adicione atributos `width` e `height` em todas as tags `<img>` para evitar instabilidade de layout (CLS - Cumulative Layout Shift).
*   Carregue fontes de forma otimizada usando `font-display: swap` no CSS.
*   Scripts de rastreamento (GTM, Pixel, Analytics) devem ser carregados de forma assíncrona (`async` ou `defer`) ou injetados no final do body para não bloquear a renderização inicial da página.

---

## 🔌 Documentações de Integração

*   [Documentação da Integração com o RD Station Marketing](DOCS_RD_STATION.md): Guia prático de como funciona o disparo de conversões via API 1.3, payload, identificadores e snippet para novas LPs.

### Formulários das LPs

*   **`assets/js/lead-form.js`** (`window.OpenLeadForms`): envio ao RD com retry, Pixel/CAPI da Meta, validação de e-mail e de telefone com DDD (`normalizePhone`), máscara do telefone. Usado por todas as páginas com formulário.
*   **`assets/js/consultoria-form.js`** (`window.OpenConsultoriaForm.init({ identificador, formulario })`): formulário em 2 etapas das consultorias (`/consultoria`, `/consultoria/clinicas`, `/consultoria/zfm`). Botões com `data-open-modal` abrem o formulário na própria página.
*   **Eventos do GTM** (`dataLayer`): `formulario_aberto` (`formulario`, `cta_local`) ao abrir o formulário por um botão; `lead_enviado` (`formulario`) depois que o RD aceita o lead.
*   **E-mail para a equipe**: `enviar-lead.php` envia cada lead para os destinatários do `$DESTINOS` (chave = identificador do RD).
*   **Cache**: os JS/CSS são servidos com cache de 7 dias. Ao alterá-los, atualize o `?v=` em todas as páginas que os carregam (`tests/asset-versioning.test.js`).
*   **Testes**: `for f in tests/*.test.js; do node "$f"; done`

