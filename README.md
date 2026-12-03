# Track Your Pace

[![CI](https://github.com/dudaclw/track-your-pace/actions/workflows/ci.yml/badge.svg)](https://github.com/dudaclw/track-your-pace/actions/workflows/ci.yml)

Acompanhe hobbies e atividades pessoais sem pressão. Você define em que dias quer praticar cada hobby, marca o que fez no diário, registra o tempo e acompanha a sequência e a evolução no histórico.

**🔗 [track-your-pace.vercel.app](https://track-your-pace.vercel.app)**

![Tela inicial do Track Your Pace](docs/screenshot.png)

## Funcionalidades

- **Hobbies com rotina:** cada hobby tem tipo, prioridade, cor, ícone, dias da semana e metas semanais opcionais.
- **Diário semanal:** toque num dia para planejar e toque de novo para registrar o tempo e o tipo de sessão. Segure para desmarcar.
- **Resumo do dia:** progresso dos hobbies previstos para hoje, minutos do dia, sequência e última atividade.
- **Histórico:** tempo total, sessões, maior sequência e um mapa de calor dos últimos 35 dias, por semana, mês ou ano.
- **Perfil:** nome, foto, preferências, metas globais e tema claro ou escuro.
- **Sem conta e sem servidor:** os dados ficam no navegador (`localStorage`).

## Stack

React 18 · Vite · TypeScript (strict) · Tailwind CSS · shadcn/ui · date-fns · Vitest · ESLint · GitHub Actions · Vercel

## Origem do projeto

O protótipo nasceu no [Lovable](https://lovable.dev), gerado por IA a partir das minhas instruções. Depois eu revisei o código e levei o projeto a um padrão que eu assinaria:

- **Corrigi bugs de regra de negócio** que o protótipo tinha (detalhes abaixo), cada um num commit próprio e com testes.
- **Tirei a lógica das telas** e coloquei em funções puras em [`src/lib/stats.ts`](src/lib/stats.ts), cobertas por testes em Vitest.
- **Limpei o que sobrava do template:** removi 46 arquivos e 31 dependências que nada usava. O CSS final caiu de 71 para 37 kB.
- **Liguei o modo strict do TypeScript** e a regra de variáveis não usadas no ESLint. O lint passa sem erros nem avisos.
- **Acessibilidade:** todo botão só com ícone tem nome para leitor de tela, e os botões de alternância informam o estado com `aria-pressed`.
- **CI:** lint, typecheck, testes e build rodam a cada push e pull request.

## Decisões técnicas

### Atividade concluída

Marcar um dia no diário cria uma sessão **planejada**. Ela só conta como **concluída** quando ganha um tempo registrado. O protótipo usava regras diferentes em cada tela: o progresso do dia exigia tempo, mas a sequência e o histórico contavam qualquer marcação, inclusive planejamentos para dias futuros. Agora existe uma regra só, `isCompletedSession`, usada em todo o app.

### Sequência que respeita a rotina

A sequência contava dias corridos. Assim, um hobby praticado só às segundas e quartas nunca passava de 2 dias, mesmo com a rotina cumprida à risca. Agora:

- sem dias de rotina, cada dia conta, e um dia sem prática quebra a sequência;
- com dias de rotina, só faltar num dia da rotina quebra a sequência, e praticar fora da rotina também soma;
- hoje ainda está em andamento, então não ter praticado hoje não quebra nada.

### Última atividade

O card ordenava as sessões pela data do registro e mostrava "agora" para uma atividade de ontem registrada há pouco. Além disso, alterava a lista original com `.sort()`. Agora usa a data da atividade, sem mexer na lista, e mostra "hoje", "ontem" ou "há N dias".

### Foto de perfil no `localStorage`

O navegador reserva cerca de 5 MB para o `localStorage`. A foto era guardada inteira em base64, então uma foto grande passava da cota e o erro ia só para o console. O perfil parecia salvo, mas não era. Agora a foto é recortada em quadrado e reduzida para 256 px em JPEG (cerca de 30 KB), e uma falha ao salvar mostra um aviso na tela.

## Estrutura

```text
src/
├── lib/stats.ts        regras de negócio puras (sequência, conclusão, datas) e seus testes
├── hooks/              estado e persistência (hobbies, sessões, perfil, tema)
├── types/              tipos e rótulos do domínio
├── components/
│   ├── views/          as quatro abas: Resumo, Diário, Histórico e Perfil
│   ├── hobby/          formulário de hobby e seletor de ícone
│   ├── activity/       edição de sessão (tempo, tipo e notas)
│   ├── profile/        seções do perfil e foto
│   ├── layout/         cabeçalho e navegação inferior
│   └── ui/             componentes do shadcn/ui usados pelo app
└── pages/Index.tsx     composição das abas
```

## Rodando localmente

```bash
npm install
npm run dev        # http://localhost:8080
```

| Script              | O que faz                     |
| ------------------- | ----------------------------- |
| `npm run dev`       | servidor de desenvolvimento   |
| `npm test`          | testes com Vitest             |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | checagem de tipos (strict)    |
| `npm run build`     | build de produção em `dist/`  |

## Próximos passos

- Exportar e importar os dados em JSON, já que hoje tudo fica só no navegador.
- Teste de ponta a ponta com Playwright para criar um hobby e registrar uma atividade.
