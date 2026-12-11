# Horizonte — Horizon Invest

Aplicação web para planejar metas financeiras de longo prazo e acompanhar, mês a mês, se os aportes reais estão mantendo o plano no caminho certo.

O Horizonte responde a uma pergunta simples: **quanto é preciso guardar por mês para atingir uma meta**, considerando saldo inicial, rentabilidade anual, prazo e, opcionalmente, inflação. Depois da simulação, o resultado pode ser salvo como um plano e acompanhado com lançamentos mensais de aporte e saldo.

**Aplicação publicada:** https://horizon-invest-gamma.vercel.app

![Calculadora do Horizonte](screenshots/calculo.png)

## O que o projeto faz

- Calcula o aporte mensal necessário para atingir uma meta financeira.
- Considera saldo inicial, prazo de 1 a 50 anos e taxa de rentabilidade anual.
- Permite corrigir a meta pela inflação e comparar aporte fixo com aporte reajustado anualmente.
- Mostra total investido, juros acumulados, saldo final, meta corrigida e saldo em valor de hoje.
- Exibe a evolução do plano em gráfico e tabela mês a mês.
- Permite criar conta e salvar até 5 planos ativos.
- Registra aporte e saldo real de cada mês.
- Compara o realizado com o planejado e classifica o plano como adiantado, atrasado ou no caminho.
- Recalcula projeções e o aporte necessário para os próximos meses a partir dos lançamentos reais.
- Mantém o cálculo financeiro separado da interface, em módulos TypeScript testáveis.

## Exemplo

Para uma meta de **R$ 1.000.000 em 10 anos**, com rentabilidade de **13% ao ano**, sem saldo inicial e sem correção pela inflação, o aporte mensal calculado é de aproximadamente **R$ 4.275,03**.

> As simulações são projeções matemáticas baseadas nas premissas informadas. Elas não garantem rentabilidade futura e não constituem recomendação de investimento.

## Como o cálculo funciona

A taxa anual é convertida para uma taxa mensal equivalente:

```text
taxa mensal = (1 + taxa anual) ^ (1 / 12) - 1
```

Os aportes são simulados ao final de cada mês. Quando a inflação é considerada, a meta nominal é corrigida pelo período do plano e o usuário pode optar por reajustar o aporte uma vez por ano.

O motor de cálculo fica em `src/lib/calculo/` e é dividido em responsabilidades pequenas:

- `calculadora.ts` — premissas, simulação, resolução do aporte e efeito da inflação.
- `acompanhamento.ts` — comparação entre planejado e realizado, rentabilidade e novas projeções.
- `dinheiro.ts` — arredondamento e formatação em reais.
- `meses.ts` — competências mensais no formato ano-mês.

## Tecnologias

- **React 19** e **TypeScript**
- **TanStack Start**, **TanStack Router** e **TanStack Query**
- **Vite** e **Nitro**
- **Tailwind CSS 4**, componentes no padrão **shadcn/ui** e **Radix UI**
- **Recharts** para visualização da evolução
- **Better Auth** para autenticação
- **PostgreSQL** em produção, com **PGlite** como banco embarcado para desenvolvimento e preview
- **Kysely** e **node-postgres (`pg`)**
- **Zod** para validação
- **Vercel** para publicação e deploy contínuo a partir do GitHub

## Estrutura do projeto

```text
horizon-invest/
├── migrations/              # Schema de autenticação, planos e lançamentos
├── public/                  # Favicon e imagem de compartilhamento
├── screenshots/             # Capturas usadas na documentação
├── scripts/                 # Build, migração e verificações
├── src/
│   ├── components/          # Interface, gráficos e componentes reutilizáveis
│   ├── lib/
│   │   ├── auth/            # Autenticação e sessão
│   │   ├── calculo/         # Regras financeiras e testes
│   │   └── planos.functions.ts
│   └── routes/              # Calculadora, conta, login, cadastro e planos
├── package.json
├── vercel.json
└── vite.config.ts
```

## Executando localmente

Pré-requisitos:

- Node.js 22
- npm

Instale as dependências e inicie o ambiente de desenvolvimento:

```bash
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:8080`.

Sem `DATABASE_URL`, o projeto usa o PGlite embarcado. Esse modo é conveniente para desenvolvimento e demonstração, mas os dados ficam apenas no processo em execução. Para persistência real, configure um banco PostgreSQL.

## Variáveis de ambiente

| Variável | Obrigatória em produção | Finalidade |
| --- | --- | --- |
| `DATABASE_URL` | Sim, para persistência | Conexão com o PostgreSQL que guarda usuários, planos e lançamentos. |
| `BETTER_AUTH_SECRET` | Sim | Segredo usado para assinar sessões e tokens de autenticação. |
| `BETTER_AUTH_URL` | Sim | URL pública da aplicação, usada como origem da autenticação. |
| `VITE_AUTH_ENABLED` | Não | Define se a interface de autenticação fica habilitada. Use `true` em produção. |

Exemplo de configuração:

```env
DATABASE_URL=postgresql://usuario:senha@host:5432/horizon_invest
BETTER_AUTH_SECRET=um-segredo-longo-e-aleatorio
BETTER_AUTH_URL=https://horizon-invest-gamma.vercel.app
VITE_AUTH_ENABLED=true
```

Nunca versione credenciais reais no repositório.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento na porta 8080. |
| `npm run build` | Gera o build de produção e aplica migrações pendentes quando há `DATABASE_URL`. |
| `npm run preview` | Serve localmente o build gerado. |
| `npm run typecheck` | Verifica os tipos com o TypeScript. |
| `npm run test` | Executa os testes automatizados. |
| `npm run lint` | Executa o ESLint. |
| `npm run format` | Formata o código com o Prettier. |
| `npm run db:migrate` | Aplica as migrações SQL pendentes. |

## Banco de dados

As migrações ficam em `migrations/` e criam as tabelas de usuários, sessões, contas, verificação, planos e lançamentos. Cada migração aplicada é registrada na tabela `_migrations`, permitindo execuções repetidas com segurança durante o deploy.

Os planos pertencem a um usuário autenticado. Cada lançamento é único por plano e competência mensal, evitando duplicidade no acompanhamento.

## Deploy

O projeto está conectado ao GitHub e publicado na Vercel. Novos commits enviados para a branch `main` geram um novo deploy de produção automaticamente.

Para publicar uma nova instância:

1. Importe o repositório na Vercel.
2. Configure as variáveis de ambiente listadas acima.
3. Faça o deploy usando as configurações detectadas do projeto.

O arquivo `vercel.json` define a instalação das dependências de produção durante o build.

## Qualidade e testes

As regras financeiras possuem testes automatizados para a calculadora e para o acompanhamento dos planos. Antes de publicar alterações, execute:

```bash
npm run test
npm run typecheck
npm run build
```

## Autor

Desenvolvido por **Eliezer Moraes Silva** como projeto de portfólio profissional, reunindo desenvolvimento full-stack, modelagem de regras financeiras, autenticação, persistência de dados, testes automatizados e deploy contínuo.

