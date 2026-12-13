# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Teste A/B (PostHog)

O front roda um experimento simples com [PostHog Experiments](https://posthog.com/docs/experiments).

|                       |                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------ |
| **Feature flag**      | `next-launch-cta` (variantes `control` e `test`, 50/50)                              |
| **Hipótese**          | Um CTA mais convidativo no card "Próximo lançamento" aumenta a abertura dos detalhes |
| **`control`**         | Botão "Ver detalhes"                                                                 |
| **`test`**            | Botão "Explorar missão →"                                                            |
| **Métrica principal** | Evento `launch_details_opened` (propriedade `source` indica de onde veio o clique)   |

### Configuração

1. Crie um projeto no PostHog e preencha o `.env` (veja `.env.example`):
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
- **Fallback seguro:** `useExperiment` (`src/lib/experiments.ts`) devolve `control` enquanto as flags carregam ou se a flag retornar um valor desconhecido. Os experimentos e suas variantes ficam tipados num só lugar.
- **Eventos tipados:** `track()` (`src/lib/analytics.ts`) só aceita eventos e propriedades declarados, o que evita erros de digitação nos nomes.
- **Trade-off (PostHog):** o `posthog-js` aumenta o bundle (~420 kB → ~810 kB sem gzip). O _slim bundle_ do PostHog reduziria isso, mas ainda é experimental. Num produto real, valeria carregar o SDK de forma assíncrona ou usar o _bootstrap_ de flags para evitar o _flicker_ entre `control` e `test`.

## Mapa de calor (Contentsquare / Hotjar)

O front carrega a tag da [Contentsquare](https://contentsquare.com/) (que hoje inclui o Hotjar) para gerar heatmaps de clique, movimento e scroll.

### Configuração

1. No painel, em **Install Contentsquare on your site**, copie o **Tag ID** e preencha o `.env`:
   ```bash
   CALLIX_CONTENTSQUARE_TAG_ID=634f5f81bb80f
   ```
2. Rode o app e clique em **Verify installation** no painel.
3. Crie o heatmap usando a URL do app (ex.: a do deploy).

Sem `CALLIX_CONTENTSQUARE_TAG_ID`, a tag não é carregada.

### Decisões

- **Independente do PostHog:** a tag é carregada em `src/lib/contentsquare.ts`, sem acoplamento com analytics ou experimentos, e só com o Tag ID definido.
- **Tag via env, não no `index.html`:** o snippet do painel vai no `<head>`; aqui o script é injetado pelo próprio app para ficar opcional por ambiente (mesmo comportamento do snippet, que já é carregado de forma assíncrona).
- **Página única:** o app não tem rotas, então todos os cliques (inclusive no diálogo de detalhes) caem no heatmap da mesma URL. Com rotas, seria preciso enviar pageviews virtuais à Contentsquare a cada navegação.
