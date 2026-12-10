<div align="center">

# FG Consultoria — site institucional

**Site de uma consultoria de estratégia e M&A de Belo Horizonte, feito para o cliente.**
Página escura e tipográfica, com fundo WebGL animado, seções guiadas pelo scroll e uma suíte de testes
que cobre 6 navegadores e aparelhos, acessibilidade e desempenho.

[![Testes](https://github.com/vitorazevedop7/fg-consultoria/actions/workflows/test.yml/badge.svg)](https://github.com/vitorazevedop7/fg-consultoria/actions/workflows/test.yml)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-990000?logo=webgl&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)

[**Ver o site no ar**](https://fgconsultoria.fgconsultoria-site.workers.dev)

</div>

> **In English —** Marketing site for a strategy and M&A consulting firm, built for the client. A dark,
> typographic one-page site with a hand-written WebGL "liquid silk" background (no three.js), scroll-driven
> sections with GSAP, and a static Next.js 16 export hosted on Cloudflare for free. Quality is enforced by
> tests: Playwright end-to-end suites on Chrome, Firefox, Safari, Pixel 7, iPhone 14 and iPad, axe
> accessibility checks (WCAG 2.2 AA), keyboard navigation, SEO, and performance budgets (LCP < 2.5 s,
> CLS < 0.1), all running in CI.

![Abertura do site: título sobre o fundo WebGL](docs/media/hero.jpg)

| Manifesto guiado pelo scroll | Faixas de clientes |
|---|---|
| ![Manifesto: palavras passam de contorno para sólido](docs/media/manifesto.jpg) | ![Logos de clientes em movimento](docs/media/clientes.jpg) |

## Destaques

- **Fundo WebGL escrito à mão**, sem biblioteca 3D: ruído amostrado de textura, resolução adaptativa ao FPS
  e pausa quando o fundo não está visível (~1,5 ms por quadro numa GPU integrada).
- **Animações que não prendem a página**: tudo acompanha o scroll e termina antes de a seção chegar ao meio
  da tela, garantido por teste (`scrolling never stalls`).
- **Testes de ponta a ponta em 6 navegadores e aparelhos**, com acessibilidade (axe, WCAG 2.2 AA),
  teclado, SEO, erros de console e orçamento de desempenho.
- **Custo zero de hospedagem**: export estático do Next.js servido pelo Cloudflare Workers.
- **Funciona sem JavaScript e com movimento reduzido**: o conteúdo continua legível nos dois casos.

> Textos, logos e fotos pertencem à FG Consultoria; o código é meu.

## Stack

- **Next.js 16** (App Router) com **export estático** — `npm run build` gera a pasta `out/`, que pode
  ser publicada em qualquer hospedagem de arquivos (a hospedagem atual, Cloudflare Pages, Netlify, Vercel…)
- **Tailwind CSS 4**
- **GSAP + ScrollTrigger** para as animações guiadas pelo scroll e **Lenis** para o scroll suave (leve)
- **WebGL puro** (sem three.js) para o fundo animado
- Fontes **Inter** e **JetBrains Mono** via `next/font` (servidas pelo próprio site)

## Rodando

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # gera out/
npm run lint
```

## Testes

```bash
npx playwright install   # uma vez: baixa Chromium, Firefox e WebKit
npm test                 # unitários + build + ponta a ponta em 6 navegadores/aparelhos
npm run test:unit        # só os unitários (node --test, sem dependências)
npm run test:e2e -- --project=chromium   # um navegador só
BASE_URL=https://fgconsultoria.com npm run test:e2e:remote   # contra o site publicado
```

- **Unitários** ([`tests/unit`](tests/unit)): montagem da mensagem de contato e links de WhatsApp/e-mail,
  e consistência do conteúdo (tudo em inglês, âncoras e ids únicos, logos e fotos existentes).
- **Ponta a ponta** ([`tests/e2e`](tests/e2e), Playwright) em Chrome, Firefox, Safari (WebKit),
  Pixel 7, iPhone 14 e iPad:
  - conteúdo e SEO: idioma, título, Open Graph, canonical, JSON-LD, hierarquia de títulos,
    nenhum texto em português na página, robots.txt, sitemap, imagem de compartilhamento e 404;
  - navegação: links do menu, menu de serviços (mouse e teclado), menu mobile, link "pular para
    o conteúdo", voltar ao topo, links do rodapé, links externos seguros;
  - contato: abertura por todos os botões, validação, mensagem pronta no WhatsApp, tema do serviço,
    fechamento por Esc/botão/fundo, scroll travado com o diálogo aberto;
  - acessibilidade: axe (WCAG 2.2 AA) na página, no diálogo, no menu mobile e na 404; navegação
    completa por teclado com foco visível;
  - qualidade: nenhum erro de console ou requisição falha, todas as imagens carregam, fundo WebGL
    e o gradiente de reserva sem WebGL, sem rolagem horizontal de 320 a 2560 px, alvos de toque;
  - abertura (`intro.spec.ts`): o símbolo se desenha e pousa no cabeçalho, uma vez por sessão;
    rolar ou clicar no menu durante ela funciona e a encerra logo; sem JavaScript a página se
    libera em 4 s. O que acontece "durante" é anotado quadro a quadro na própria página, porque a
    abertura (~2 s) é mais curta que o atraso do Playwright com vários navegadores em paralelo.
    Os outros testes abrem a página como quem já viu a abertura (`gotoHome`), menos os de
    desempenho, que medem a primeira visita;
  - movimento reduzido e sem JavaScript: todo o conteúdo continua legível;
  - desempenho: orçamentos de JS/CSS/HTML/imagens, LCP < 2,5 s, CLS < 0,1 e sem tarefas longas.
    Esses testes ficam num projeto `perf` que só roda depois dos outros, com a CPU livre.
- **No Windows**, o Smart App Control bloqueia o Firefox do Playwright (não assinado), então lá
  ele fica de fora; para incluí-lo onde for permitido: `PW_FIREFOX=1 npm run test:e2e`.
- **CI** ([`.github/workflows/test.yml`](.github/workflows/test.yml)): a cada push na `main` e em
  pull requests, roda lint, tipos, unitários e a suíte completa em Linux, Firefox incluído.
- **Lighthouse** (manual): `npx lighthouse <url> --preset=desktop` e sem o preset para celular.

## Hospedagem

Export estático (`npm run build` gera `out/`) publicado no **Cloudflare Workers**, plano gratuito, com
`npm run deploy` (configuração em [`wrangler.jsonc`](wrangler.jsonc)).

## Estrutura da página

0. **Abertura** (só na primeira visita da sessão) — o símbolo FG se desenha sobre a cortina e voa
   até o cabeçalho; nunca trava a rolagem e sai da frente a qualquer toque
   (`src/components/BrandIntro.tsx`)
1. **Hero** — título fino + negrito, números-chave e grade de linhas sobre a seda
2. **Manifesto** — as palavras-chave passam de contorno para sólido enquanto o texto sobe na tela
3. **01 · Experiência comprovada** — duas faixas de logos em movimento
4. **02 · Quem somos** — "30" gigante que enche com o scroll
5. **03 · Método** — as 4 etapas + diagrama SVG que acende ao subir na tela (passe o cursor ou toque nos nós)
6. **04 · Atuação** — grade com as 6 frentes; cada card abre o contato já com o assunto
7. **05 · Projetos** — seis resultados em destaque com o número que importa, os demais por área e
   os projetos de software da FG Tech & Strategy Group, com links para a lista completa em
   fgtechgroup.com (de onde vêm os dados, com a mesma ressalva: experiência anterior da equipe)
8. **06 · Liderança** — Alessandro Fontenelle, bio e formação
9. **Chamada final + rodapé** — de volta à seda, com 4 colunas

## Acessibilidade e desempenho

- Nenhuma seção prende a página: as animações acompanham o conteúdo subindo na tela e terminam
  antes de ele chegar ao meio, então ninguém precisa esperar para continuar descendo (pedido do
  cliente; o teste "scrolling never stalls" em `tests/e2e/motion.spec.ts` garante isso)
- `prefers-reduced-motion`: sem scroll suave, tudo já preenchido, fundo renderizado em um quadro só
- O fundo WebGL usa ruído amostrado de textura, resolução reduzida e adaptativa ao FPS, e para de
  desenhar quando nenhuma área transparente está na tela (~1,5 ms por quadro numa GPU integrada Intel Iris Xe).
  Em telas de toque a seda não acompanha a rolagem (só deriva no tempo), a
  velocidade do scroll clareia pouco e o canvas tem `100vh`, então a barra de endereço do celular
  não estica nem desloca o desenho
- Sem JavaScript, o conteúdo continua visível (`<noscript>` desliga as animações de entrada)
- O formulário de contato não envia dados a nenhum servidor: abre o WhatsApp ou o e-mail do
  visitante com a mensagem pronta
