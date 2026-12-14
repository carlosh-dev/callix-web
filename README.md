# Callix Web — Lançamentos da SpaceX

Front-end em React + TypeScript que mostra os lançamentos da SpaceX: o próximo (com contagem regressiva), o último realizado e as listas paginadas de lançamentos futuros e passados. Os dados vêm da [Callix API](https://github.com/carlosh-dev/callix-api), que consome a [Launch Library 2](https://thespacedevs.com/llapi) e faz cache no Redis.

O app também roda um **teste A/B** com o PostHog e carrega a tag da **Contentsquare/Hotjar** para mapas de calor.

- **App em produção:** https://callix-web-kohl.vercel.app
- **API em produção:** https://callix.carlosh.dev.br

---

## Sumário

- [Stack](#stack)
- [Integrações](#integrações)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Busca de dados e cache no cliente](#busca-de-dados-e-cache-no-cliente)
- [Teste A/B (PostHog)](#teste-ab-posthog)
- [Mapa de calor (Contentsquare / Hotjar)](#mapa-de-calor-contentsquare--hotjar)
- [Outras decisões técnicas](#outras-decisões-técnicas)
- [Limitações conhecidas e próximos passos](#limitações-conhecidas-e-próximos-passos)

---

## Stack

| Camada          | Tecnologia                                                                          | Por quê                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| UI              | **React 19**                                                                        | Biblioteca de componentes padrão de mercado, com `StrictMode` ligado.                                   |
| Linguagem       | **TypeScript 6** (`strict`)                                                         | Tipagem do contrato da API (`Launch`, `Paginated<T>`), dos eventos de analytics e dos experimentos.     |
| Build / dev     | **Vite 8**                                                                          | Dev server com HMR instantâneo e build otimizado. Aceita o prefixo `CALLIX_` nas variáveis de ambiente. |
| Estilo          | **Tailwind CSS 4** (via `@tailwindcss/vite`)                                        | Estilo utilitário, tema por variáveis CSS e modo escuro com a classe `.dark`.                           |
| Componentes     | **shadcn/ui** (Radix UI + `class-variance-authority`)                               | Componentes acessíveis (dialog, tabs, paginação) copiados para o projeto e editáveis.                   |
| Ícones          | **lucide-react**                                                                    | Conjunto de ícones usado pelo shadcn/ui.                                                                |
| Dados remotos   | **TanStack Query 5**                                                                | Cache, estados de loading/erro, retry e paginação sem "piscar" a tela.                                  |
| Cliente HTTP    | **axios**                                                                           | Instância única com `baseURL` e timeout configurados.                                                   |
| Analytics / A/B | **PostHog** (`posthog-js` + `@posthog/react`)                                       | Feature flags, experimentos e eventos de produto num só SDK.                                            |
| Heatmaps        | **Contentsquare** (inclui o Hotjar)                                                 | Mapas de calor de clique, movimento e scroll.                                                           |
| Qualidade       | **ESLint** (typescript-eslint, react-hooks) + **Prettier** (com plugin do Tailwind) | Lint e formatação padronizados, com ordenação automática das classes do Tailwind.                       |
| Deploy          | **Vercel**                                                                          | Build e deploy automáticos a partir do GitHub.                                                          |

---

## Integrações

| Serviço                                                 | Para quê                              | Obrigatório? | Sem configuração…                                  |
| ------------------------------------------------------- | ------------------------------------- | ------------ | -------------------------------------------------- |
| [Callix API](https://github.com/carlosh-dev/callix-api) | Fonte dos dados de lançamentos        | Sim          | O app mostra o estado de erro com "Tentar de novo" |
| [PostHog](https://posthog.com/)                         | Teste A/B do CTA e eventos de produto | Não          | Nenhum evento é enviado e o CTA fica em `control`  |
| [Contentsquare / Hotjar](https://contentsquare.com/)    | Mapas de calor                        | Não          | A tag não é carregada                              |

---

## Como rodar localmente

### Pré-requisitos

- **Node.js 20.19+** ou **22.12+** (exigido pelo Vite 8; recomendado: LTS mais recente)
- **npm**
- A **Callix API** rodando localmente (veja o [README da API](https://github.com/carlosh-dev/callix-api#como-rodar-localmente)) **ou** a URL da API em produção

### Passo a passo

```bash
# 1. Instale as dependências
npm install

# 2. Crie o arquivo .env a partir do exemplo
cp .env.example .env

# 3. Aponte para a API (local ou produção)
#    CALLIX_API_URL=http://localhost:8080
#    CALLIX_API_URL=https://callix.carlosh.dev.br

# 4. Rode o app em modo dev
npm run dev
```

O app abre em `http://localhost:5173`. Essa é a origem que a API libera por padrão no CORS (`CORS_ORIGIN`), então as duas funcionam juntas sem configuração extra.

> Usando a API de produção a partir do `localhost`, o navegador vai bloquear as requisições por CORS, a não ser que `http://localhost:5173` esteja em `CORS_ORIGIN` na VPS. Para desenvolver, o caminho mais simples é rodar a API localmente.

### Scripts disponíveis

| Script                 | O que faz                                           |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Sobe o dev server do Vite com HMR                   |
| `npm run build`        | Checa os tipos (`tsc -b`) e gera o build em `dist/` |
| `npm run preview`      | Serve localmente o build de `dist/`                 |
| `npm run lint`         | ESLint                                              |
| `npm run lint:fix`     | ESLint corrigindo o que for automático              |
| `npm run format`       | Formata o código com Prettier                       |
| `npm run format:check` | Verifica a formatação sem alterar arquivos          |

### Rodando o build de produção

```bash
npm run build
npm run preview
```

### Deploy (Vercel)

O projeto está conectado à Vercel e cada push na `main` gera um deploy de produção (as branches geram _preview deployments_). A Vercel detecta o Vite sozinha: comando de build `npm run build` e saída em `dist/`.

As variáveis de ambiente são configuradas no painel da Vercel (**Settings → Environment Variables**) com os mesmos nomes do `.env`. Como o Vite injeta essas variáveis **no momento do build**, qualquer alteração exige um novo deploy.

Lembre de incluir a URL do front no `CORS_ORIGIN` da API.

---

## Variáveis de ambiente

O Vite só expõe ao navegador as variáveis com prefixo `VITE_`. O [`vite.config.ts`](vite.config.ts) adiciona o prefixo `CALLIX_` (`envPrefix`), e os tipos ficam em [`src/vite-env.d.ts`](src/vite-env.d.ts).

| Variável                      | Padrão                     | Descrição                                                                   |
| ----------------------------- | -------------------------- | --------------------------------------------------------------------------- |
| `CALLIX_API_URL`              | `http://localhost:8080`    | URL base da Callix API.                                                     |
| `CALLIX_POSTHOG_TOKEN`        | —                          | Token do projeto no PostHog (`phc_...`). Sem ele, o PostHog não é iniciado. |
| `CALLIX_POSTHOG_HOST`         | `https://us.i.posthog.com` | Host do PostHog (US ou EU).                                                 |
| `CALLIX_CONTENTSQUARE_TAG_ID` | —                          | Tag ID da Contentsquare. Sem ele, a tag de heatmap não é carregada.         |

> O padrão de `CALLIX_API_URL` só vale quando a variável **não existe** no `.env`. Se ela estiver presente e vazia (como no `.env.example`), as requisições vão para a própria origem do front. Preencha com a URL da API.

> Tudo que começa com `CALLIX_` vai para o bundle e fica público no navegador. Não coloque segredos nessas variáveis. O token do PostHog e o Tag ID da Contentsquare são chaves públicas por natureza.

---

## Funcionalidades

- **Próximo lançamento**: card em destaque com imagem, status, contagem regressiva ao vivo, data no horário local, plataforma e badge **"Ao vivo"** quando há transmissão.
- **Último lançamento**: card com o resultado do lançamento mais recente.
- **Listas paginadas**: abas **Próximos** e **Passados**, 8 lançamentos por página, paginação com reticências (`1 … 4 5 6 … 10`) e contador "Mostrando 1–8 de 100".
- **Detalhes**: diálogo com descrição da missão, foguete, plataforma, local e órbita.
- **Estados de interface**: skeletons no carregamento, alerta com "Tentar de novo" em caso de erro e estado vazio quando a lista não tem itens.
- **Tema claro/escuro**: alternância no cabeçalho (o padrão é escuro).
- **Acessibilidade**: componentes Radix (foco, teclado, `aria-*`), ícones decorativos com `aria-hidden` e o card inteiro clicável por um único `<button>`, sem aninhar elementos interativos.

---

## Arquitetura

```
src/
├── main.tsx                       # Bootstrap: providers do PostHog e do TanStack Query, tag da Contentsquare
├── App.tsx                        # Layout da página e estado do lançamento selecionado (diálogo)
├── index.css                      # Tailwind, tokens de tema (claro/escuro) do shadcn/ui
├── vite-env.d.ts                  # Tipos das variáveis CALLIX_*
├── services/
│   ├── api.ts                     # Instância do axios (baseURL, timeout)
│   └── launches.api.ts            # Um método por endpoint da API
├── lib/
│   ├── query-client.ts            # Configuração do TanStack Query
│   ├── analytics.ts               # Inicialização do PostHog e track() tipado
│   ├── experiments.ts             # useExperiment(): variantes tipadas com fallback para "control"
│   └── contentsquare.ts           # Injeção da tag de heatmap
├── components/
│   ├── ui/                        # Componentes do shadcn/ui
│   ├── load-error.tsx             # Alerta de erro com "Tentar de novo"
│   └── theme-toggle.tsx           # Alternância de tema
└── modules/launches/              # Módulo de lançamentos
    ├── launch.types.ts            # Espelho do LaunchDTO da API
    ├── launch.format.ts           # Formatação de data, título e local
    └── components/
        ├── next-launch.tsx        # Card do próximo lançamento + CTA do teste A/B
        ├── latest-launch.tsx      # Card do último lançamento
        ├── launch-list.tsx        # Abas, grid e paginação
        ├── launch-card.tsx        # Card da lista
        ├── launch-dialog.tsx      # Diálogo de detalhes
        ├── countdown.tsx          # Contagem regressiva
        ├── launch-image.tsx       # Imagem com placeholder
        └── status-badge.tsx       # Badge de status por cor e badge "Ao vivo"
```

A organização segue o mesmo padrão da API, **por módulo** (`modules/launches`), com cada camada numa responsabilidade:

- **services**: só HTTP. Sabe as rotas da API e devolve os dados tipados.
- **modules/launches**: tipos, formatação e componentes do domínio de lançamentos.
- **lib**: infraestrutura transversal (cache de dados, analytics, experimentos, heatmap), sem conhecer o domínio.
- **components/ui**: componentes visuais genéricos, sem regra de negócio.

O tipo `Launch` em [`launch.types.ts`](src/modules/launches/launch.types.ts) espelha o `LaunchDTO` da API. Como a API já normaliza o payload da LL2 (camelCase e `null` explícito), o front não precisa de um mapper próprio.

O fluxo de uma tela:

```
App
 ├─ NextLaunch   ──► useQuery(['launches','next'])            ──► GET /launches/next
 ├─ LatestLaunch ──► useQuery(['launches','latest'])          ──► GET /launches/latest
 ├─ LaunchList   ──► useQuery(['launches', kind, page])       ──► GET /launches/{upcoming|past}?page&limit=8
 └─ LaunchDialog ◄── lançamento selecionado (estado no App, sem nova requisição)
```

---

## Busca de dados e cache no cliente

- **Cada card busca o próprio dado.** `NextLaunch`, `LatestLaunch` e `LaunchList` têm queries independentes. Se uma falhar, só aquele bloco mostra o erro, e o restante da página continua funcionando.
- **`staleTime` de 60 segundos.** A API já mantém cache de 10 minutos no Redis, então refazer a busca a cada foco de janela ou remontagem não traria dado novo. Um minuto evita requisições repetidas e ainda mantém o dado razoavelmente fresco.
- **`retry: 1`.** Uma nova tentativa cobre falhas momentâneas de rede. Mais que isso só atrasaria a exibição do erro, já que a API tem sua própria cópia de reserva para quando a LL2 cai.
- **Paginação sem "piscar".** `placeholderData: keepPreviousData` mantém a página anterior na tela (com opacidade reduzida) enquanto a próxima carrega, em vez de voltar ao skeleton.
- **Chaves de cache por aba e página** (`['launches', kind, page]`): voltar para uma página já vista é instantâneo.
- **Detalhes sem requisição extra.** O diálogo usa o objeto que já está na tela.
- **Timeout de 10 s no axios**, alinhado com o timeout da API para chamadas à LL2.

---

## Teste A/B (PostHog)

O front roda um experimento simples com [PostHog Experiments](https://posthog.com/docs/experiments).

|                       |                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------ |
| **Feature flag**      | `next-launch-cta` (variantes `control` e `test`, 50/50)                              |
| **Hipótese**          | Um CTA mais convidativo no card "Próximo lançamento" aumenta a abertura dos detalhes |
| **`control`**         | Botão "Ver detalhes"                                                                 |
| **`test`**            | Botão "Explorar missão →"                                                            |
| **Métrica principal** | Evento `launch_details_opened` (propriedade `source` indica de onde veio o clique)   |

O evento `launch_details_opened` é disparado nos três pontos que abrem o diálogo, com `source` igual a `next_launch_cta`, `latest_launch` ou `launch_list`. Assim, dá para medir o efeito do CTA e também comparar de onde os usuários mais abrem detalhes.

### Configuração

1. Crie um projeto no PostHog e preencha o `.env`:
   ```bash
   CALLIX_POSTHOG_TOKEN=phc_...
   CALLIX_POSTHOG_HOST=https://us.i.posthog.com
   ```
2. Em **Experiments → New experiment**, use a flag `next-launch-cta` com as variantes `control` e `test`, e adicione `launch_details_opened` como métrica (filtrando `source = next_launch_cta` para medir só o CTA).
3. Para forçar uma variante localmente (com `npm run dev`), rode no console do navegador:
   ```js
   posthog.featureFlags.overrideFeatureFlags({
     flags: { 'next-launch-cta': 'test' },
   });
   ```

Sem `CALLIX_POSTHOG_TOKEN`, o PostHog não é inicializado: nenhum evento é enviado e o app exibe sempre a variante `control`.

### Decisões

- **Exposição precisa:** o hook do experimento fica no componente do botão (`NextLaunchCta`). Assim, `$feature_flag_called` só é registrado quando o usuário de fato vê o CTA, e não durante o loading ou em caso de erro.
- **Fallback seguro:** `useExperiment` ([`src/lib/experiments.ts`](src/lib/experiments.ts)) devolve `control` enquanto as flags carregam ou se a flag retornar um valor desconhecido. Os experimentos e suas variantes ficam tipados num só lugar.
- **Eventos tipados:** `track()` ([`src/lib/analytics.ts`](src/lib/analytics.ts)) só aceita eventos e propriedades declarados, o que evita erros de digitação nos nomes.
- **`window.posthog` só em dev:** o SDK é exposto no console apenas com `import.meta.env.DEV`, para permitir forçar variantes sem vazar isso em produção.
- **Trade-off:** o `posthog-js` aumenta o bundle (~420 kB → ~810 kB sem gzip). O _slim bundle_ do PostHog reduziria isso, mas ainda é experimental. Num produto real, valeria carregar o SDK de forma assíncrona ou usar o _bootstrap_ de flags para evitar o _flicker_ entre `control` e `test`.

---

## Mapa de calor (Contentsquare / Hotjar)

O front carrega a tag da [Contentsquare](https://contentsquare.com/) (que hoje inclui o Hotjar) para gerar heatmaps de clique, movimento e scroll.

### Configuração

1. No painel, em **Install Contentsquare on your site**, copie o **Tag ID** e preencha o `.env`:
   ```bash
   CALLIX_CONTENTSQUARE_TAG_ID=<seu-tag-id>
   ```
2. Rode o app e clique em **Verify installation** no painel.
3. Crie o heatmap usando a URL do app (ex.: a do deploy).

Sem `CALLIX_CONTENTSQUARE_TAG_ID`, a tag não é carregada.

### Decisões

- **Independente do PostHog:** a tag é carregada em [`src/lib/contentsquare.ts`](src/lib/contentsquare.ts), sem acoplamento com analytics ou experimentos, e só com o Tag ID definido.
- **Tag via env, não no `index.html`:** o snippet do painel vai no `<head>`. Aqui o script é injetado pelo próprio app para ficar opcional por ambiente, com o mesmo comportamento assíncrono do snippet.
- **Validação do Tag ID:** só valores hexadecimais são aceitos antes de montar a URL do script, para evitar injetar um endereço inesperado por um `.env` malformado.
- **Página única:** o app não tem rotas, então todos os cliques (inclusive no diálogo de detalhes) caem no heatmap da mesma URL. Com rotas, seria preciso enviar pageviews virtuais à Contentsquare a cada navegação.

---

## Outras decisões técnicas

- **Sem roteador:** o escopo é uma única tela. O diálogo de detalhes é controlado por estado no `App`, o que evita uma dependência a mais.
- **Sem gerenciador de estado global:** o estado do servidor fica com o TanStack Query e o estado de UI é local aos componentes. Não há estado compartilhado que justifique Redux ou Zustand.
- **Card clicável acessível:** na lista, o título é um `<button>` cujo `::after` cobre o card inteiro. A área de clique é o card todo, mas há um único elemento focável, com anel de foco visível.
- **Contagem regressiva isolada:** o `setInterval` de 1 s vive só no componente `Countdown`, então só ele re-renderiza a cada segundo, não o card inteiro.
- **Datas no horário local:** `Intl.DateTimeFormat('pt-BR')` formata o `net` (UTC) no fuso do navegador, e lançamentos sem data mostram "Data a definir".
- **Status por cor:** `Go`/`Success` em verde, `TBD`/`TBC`/`Hold` em âmbar, `In Flight` em azul e falhas em vermelho. Status desconhecidos caem em âmbar, e o nome completo aparece no `title` do badge.
- **Imagens:** `loading="lazy"` e um placeholder com ícone quando o lançamento não tem imagem.
- **Alias `@/`** para `src/`, configurado no Vite e no TypeScript, para evitar imports relativos longos.

---

## Limitações conhecidas e próximos passos

Pontos que conheço e que melhoraria numa evolução do projeto:

- **Testes automatizados**: unitários para `launch.format.ts` e para a paginação (`pageItems`), e de componente com Testing Library e a API mockada (MSW).
- **Estado na URL**: aba e página atuais em _query params_ (`?tab=past&page=3`), para permitir compartilhar o link e manter o estado ao recarregar.
- **Tema persistido**: hoje a escolha de tema se perde ao recarregar. Salvar em `localStorage` e respeitar `prefers-color-scheme` resolveria.
- **Flicker do experimento**: usar o _bootstrap_ de flags do PostHog (ou avaliar a flag no servidor) para o usuário da variante `test` não ver o `control` por um instante.
- **Bundle**: carregar o PostHog de forma assíncrona e dividir o código com `React.lazy` para reduzir o JavaScript inicial.
- **Contagem zerada**: quando o lançamento passa do horário, a contagem fica em `00:00:00:00` até o cache expirar. Daria para invalidar a query de `/next` nesse momento.
- **Indicar dado antigo**: se a API passar a sinalizar respostas vindas da cópia de reserva (ex.: `X-Cache: STALE`), o front poderia exibir um aviso discreto.
- **Consentimento (LGPD)**: PostHog e Contentsquare são carregados sem banner de consentimento. Em produção, seria preciso pedir consentimento antes de iniciar os SDKs.
