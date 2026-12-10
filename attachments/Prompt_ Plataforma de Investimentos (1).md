# Prompt: Plataforma de Investimentos (Spring Boot + Angular + PostgreSQL)

> Versão 2. Cole este arquivo inteiro no agente (Claude Code, Codex, Antigravity). Mantenha na raiz do projeto o `Dockerfile`, o `.dockerignore` e o `docker-compose.yml` já fornecidos.

## Papel

Você é um arquiteto e desenvolvedor sênior Java/Angular com foco em segurança. Construa a aplicação abaixo do zero, em um monorepo, com código limpo, simples (KISS) e orientado a SOLID. Trabalhe em etapas, rode os testes a cada etapa e só avance quando passarem. Não adicione bibliotecas, camadas ou features além das pedidas. O que estiver em "Fora do escopo" não deve ser implementado.

## Visão geral

1. **Calculadora pública (sem login):** diz quanto aportar por mês para atingir uma meta, com juros compostos. Não grava nada no banco.
2. **Conta de usuário (opcional):** quem quiser acompanhar a evolução real cria uma conta, salva a simulação como **plano** e registra todo mês o **aporte realizado** e o **saldo da carteira**.
3. **Acompanhamento:** a plataforma compara planejado x realizado e **recalcula quanto o usuário deve aportar daqui para frente**, usando o saldo real e a rentabilidade que a carteira dele entregou de fato.

## Entradas e saídas da calculadora

Entradas: `meta` (R$, > 0), `anos` (1 a 50), `taxaAnual` (% de 0 a 100), `saldoInicial` (R$, >= 0, padrão 0), `usaInflacao` + `inflacaoAnual` (% de 0 a 50) + `reajustarAporte` (boolean).

Saídas: aporte mensal necessário (do primeiro ano, se houver reajuste), totais (investido, juros, saldo final, % de juros, meta corrigida, saldo em valor de hoje) e a evolução mês a mês. Com inflação ligada, também o **efeito da inflação no aporte** (regra 8 abaixo).

Comportamento de UI: o cálculo **só acontece ao clicar em "Calcular"** (ou Enter). Se o usuário alterar um campo depois de calcular, mostrar o aviso "valores alterados, clique em Calcular". Resultado com: destaque do aporte, cards de totais, gráfico SVG de evolução e tabela alternando ano a ano / mês a mês.

## Regras de cálculo (fonte única de verdade: backend)

1. Taxa mensal equivalente: `r = (1 + taxaAnual)^(1/12) - 1`.
2. Aportes no **fim de cada mês**: `saldo = saldo * (1 + r) + aporte_do_mes`.
3. Com `reajustarAporte`: `aporte_do_mes = P * (1 + inflacao)^(ano - 1)`, onde `ano` é 1 nos meses 1 a 12, 2 nos meses 13 a 24, etc., contado desde o início do plano. Sem reajuste, `aporte_do_mes = P`.
4. Meta: se `usaInflacao`, `alvo = meta * (1 + inflacao)^anos`; senão `alvo = meta`. A meta informada vale em poder de compra de hoje.
5. Como o saldo final é linear em `P`: `P = max(0, (alvo - FV_inicial) / FV_unitario)`, onde `FV_inicial` é o saldo final simulando `P = 0` com o saldo de partida e `FV_unitario` é o saldo final simulando `P = 1` com saldo 0.
6. Saldo em valor de hoje no mês `m`: `saldo / (1 + inflacao)^(m/12)`.
7. Precisão: dinheiro em `BigDecimal` (`MathContext.DECIMAL128`), arredondando para 2 casas (`HALF_UP`) só na saída. A taxa mensal pode usar `Math.pow` e `BigDecimal.valueOf`.
8. **Efeito da inflação no aporte** (só quando `usaInflacao`): calcular o aporte necessário em três cenários com as mesmas premissas (taxa, prazo, saldo inicial) e devolver no campo `efeitoInflacao`:
   - `semInflacao`: aporte para atingir a `meta` nominal, ignorando a inflação.
   - `fixoCorrigido`: aporte constante para atingir o `alvo` corrigido (regra 4), sem reajuste.
   - `reajustado`: aporte do primeiro ano com reajuste anual pela inflação (regra 3) para atingir o `alvo`, mais o aporte do último ano. Para cada cenário corrigido, informar a diferença em R$ por mês e em % em relação a `semInflacao`. A diferença é "a mais" quando positiva e "a menos" quando negativa (possível no reajustado, que começa menor). A UI mostra três cards com esses valores, destaca o cenário escolhido em `reajustarAporte` e acrescenta ao resumo a frase "Corrigir a inflação exige R$ X a mais por mês".

**Teste de aceitação:** meta 1.000.000, 10 anos, 13% a.a., sem inflação e sem saldo inicial resulta em aporte de aproximadamente **R$ 4.275** (tolerância de R$ 10), com saldo final igual à meta.

A função de domínio deve ser **parametrizável pelo ponto de partida** (`saldoDePartida`, `mesInicial`, `mesesRestantes`), pois o recálculo do acompanhamento reutiliza a mesma lógica a partir de um mês qualquer do plano.

## Regras do acompanhamento (planejado x realizado)

Cada **plano** guarda as premissas (meta, anos, taxa, saldo inicial, inflação, reajuste), o mês de início e o **aporte planejado** calculado na criação (snapshot fixo, não muda se o usuário lançar valores).

Cada **lançamento mensal** tem: `competencia` (ano/mês, único por plano, não pode ser futura nem fora do período do plano), `aporte` (R$ >= 0) e `saldoFinal` (saldo da carteira no fim do mês, informado pelo usuário). A rentabilidade do mês é derivada: `(saldoFinal - saldoAnterior - aporte) / saldoAnterior` (nula quando não há mês anterior lançado).

O endpoint de acompanhamento calcula, com base no último lançamento (mês `k` do plano):

- **Planejado x realizado no mês `k`:** saldo planejado, saldo real, diferença em R$ e %, total investido planejado x real. Situação: `NO_CAMINHO` (diferença de saldo dentro de ±2%), `ADIANTADO` ou `ATRASADO`.
- **Rentabilidade realizada:** acumulada e anualizada, comparada com a taxa esperada do plano.
- **Aporte necessário a partir do próximo mês:** `P' = max(0, (alvo - saldoReal * (1 + r)^(n') ) / FV_unitario(n'))`, com `n' = mesesTotais - k`, saldo de partida igual ao último `saldoFinal` e `r` a taxa futura. Mostrar ao lado do aporte planejado para aquele mês e a diferença (quanto a mais ou a menos o usuário precisa aportar).
- **Taxa futura:** por padrão a taxa planejada. O usuário pode alternar para "usar minha rentabilidade realizada" (média anualizada dos meses lançados, exigindo ao menos 3 lançamentos com rentabilidade calculável).
- **Cenários de projeção do saldo final:** (a) mantendo o aporte planejado, (b) mantendo a média dos últimos 3 aportes reais, (c) aportando o valor recalculado `P'` (deve fechar na meta).
- Com inflação ligada, mostrar também os valores em poder de compra de hoje.
- Meses sem lançamento antes do último lançamento são exibidos como pendentes (sem rentabilidade calculável) e não quebram o cálculo.

## Autenticação e autorização

- **Cadastro:** nome, e-mail e senha. E-mail único (case-insensitive), senha com no mínimo 10 caracteres. Senhas com **BCrypt** (força 12). Resposta de cadastro/login sem revelar se um e-mail já existe (mensagens genéricas nos erros de login).
- **Login:** retorna um **access token JWT** de vida curta (15 min) e define um **refresh token** em cookie `HttpOnly`, `SameSite=Strict`, `Secure` (configurável por `COOKIE_SECURE`, `true` atrás de HTTPS/ngrok), com `Path=/api/auth`.
- **JWT:** use `spring-boot-starter-oauth2-resource-server` (Nimbus, HS256) em vez de biblioteca extra. Segredo em `JWT_SECRET` (mínimo 32 bytes; falhar na inicialização se ausente ou curto). Claims: `sub` (id do usuário), `roles`.
- **Refresh token:** valor aleatório de 256 bits, guardado **somente como hash (SHA-256)** no banco, validade de 7 dias, **rotação a cada uso** e detecção de reuso (token já usado revoga toda a cadeia do usuário). Logout revoga o token atual.
- **Papéis:** `USER` e `ADMIN`. O primeiro admin é criado na inicialização a partir de `ADMIN_EMAIL` e `ADMIN_PASSWORD` apenas se não existir nenhum admin (sem senha padrão no código).
- **Autorização (Spring Security 6, `SecurityFilterChain`):**
  - Públicos: `POST /api/simulacoes`, `POST /api/auth/register|login|refresh`, `/actuator/health`, arquivos estáticos.
  - Autenticados (`USER`): `/api/planos/**`, `/api/conta`.
  - Somente `ADMIN`: `/api/admin/**`.
  - **Propriedade dos dados:** todo acesso a plano e lançamento filtra pelo `usuarioId` do token. Recurso de outro usuário responde **404** (não 403, para não vazar existência). Cobrir com testes de integração.
- **Proteções:** bloqueio temporário de login após 5 falhas seguidas (15 min), rate limit nos endpoints de auth (ex.: 10 req/min por IP) e no cálculo público (\~30 req/min por IP), cabeçalhos de segurança (CSP restritiva, `X-Content-Type-Options`, `Referrer-Policy`, `Frame-Options: DENY`, HSTS quando HTTPS), erros em `ProblemDetail` sem stack trace.
- **Atrás do ngrok/proxy:** `server.forward-headers-strategy=framework` para respeitar `X-Forwarded-Proto` e gerar cookies e redirecionamentos corretos.
- **LGPD básica:** coletar o mínimo (nome, e-mail), `GET /api/conta` (meus dados), `DELETE /api/conta` (exclui usuário, planos, lançamentos e tokens) e nunca registrar senha ou tokens em log.

### Fora do escopo (documentar como fase 2 no README)

Verificação de e-mail, recuperação de senha, login social, MFA, múltiplos perfis além de `USER`/`ADMIN`, integração com corretoras e importação automática de saldo.

## Arquitetura

Monorepo:

```
/backend    Spring Boot 3, Java 21, Maven
/frontend   Angular (última LTS), standalone components
Dockerfile, .dockerignore, docker-compose.yml, .env.example, README.md
```

Em produção é **um único container**: o Spring Boot serve o build do Angular como estáticos e a API em `/api` (mesma origem, sem CORS). Fallback de rotas do Angular para `index.html` (exceto `/api` e `/actuator`).

### Backend (pacote base `com.exemplo.plataforma`)

Organizar **por funcionalidade**, com camadas internas e dependências apontando para dentro (`web → application → domain`; `infrastructure` implementa as portas):

- `calculo`: domínio puro (sem Spring/JPA) com `CalculadoraAportes` e os `record`s de entrada/saída. Usado pela calculadora pública e pelo acompanhamento.
- `usuario`: entidade, serviço de cadastro, repositório.
- `auth`: login, refresh, logout, emissão e validação de JWT, política de senha, bloqueio por falhas, rate limit.
- `plano`: planos e lançamentos, serviço de acompanhamento (usa `calculo`), repositórios.
- `admin`: listar e desativar usuários (mínimo necessário).
- `web` (dentro de cada funcionalidade): controllers e DTOs (`record`) com Bean Validation; `GlobalExceptionHandler` único.

SOLID pragmático: serviços dependem de interfaces (portas) quando há ganho real de teste ou troca (`UsuarioRepository`, `PlanoRepository`, `TokenEmitter`); sem hierarquias desnecessárias. KISS: sem Lombok, sem MapStruct, sem CQRS, sem eventos, mapeamento manual.

### API REST

| Método | Rota | Acesso |
| --- | --- | --- |
| POST | `/api/simulacoes` | público, calcula sem persistir |
| POST | `/api/auth/register`, `/login`, `/refresh`, `/logout` | público (logout exige refresh cookie) |
| GET / DELETE | `/api/conta` | USER |
| POST / GET | `/api/planos` | USER (criar a partir de uma simulação, listar os meus; máx. 5 ativos) |
| GET / PUT / DELETE | `/api/planos/{id}` | USER, dono |
| PUT | `/api/planos/{id}/lancamentos/{AAAA-MM}` | USER, dono (cria ou atualiza o mês) |
| GET / DELETE | `/api/planos/{id}/lancamentos[/{AAAA-MM}]` | USER, dono |
| GET | `/api/planos/{id}/acompanhamento?taxaFutura=PLANEJADA\|REALIZADA` | USER, dono |
| GET / PATCH | `/api/admin/usuarios[/{id}]` | ADMIN |
| GET | `/actuator/health` | público |

### Banco (PostgreSQL já existente em container Docker)

- Migrations **Flyway** (`V1__usuario_e_token.sql`, `V2__plano_e_lancamento.sql`), `ddl-auto=validate`.
- Tabelas: `usuario` (id uuid, nome, email único em minúsculas, senha_hash, papel, ativo, falhas_login, bloqueado_ate, criado_em), `refresh_token` (id, usuario_id, token_hash único, expira_em, usado_em, revogado_em, substituido_por), `plano` (id, usuario_id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao, inflacao_anual, reajustar_aporte, mes_inicio, aporte_planejado, status, criado_em), `lancamento` (id, plano_id, competencia, aporte, saldo_final, criado_em; único em `plano_id + competencia`).
- Chaves estrangeiras com `ON DELETE CASCADE` a partir de `usuario`, índices em `usuario_id`, `plano_id` e `token_hash`.
- Conexão só por variáveis de ambiente. Nada de credenciais no código ou na imagem. Usuário do banco da aplicação sem privilégio de superusuário.

### Frontend (Angular)

- Standalone components, **signals**, `ReactiveFormsModule`, `HttpClient`. **Bootstrap 5** via npm, sem outra biblioteca de UI. Gráficos em SVG feitos à mão.
- Rotas: `/` (calculadora pública), `/entrar`, `/cadastro`, `/planos` (lista), `/planos/:id` (acompanhamento), `/admin` (somente ADMIN). `authGuard` e `roleGuard` funcionais.
- **Token de acesso apenas em memória** (signal no `AuthService`), nunca em `localStorage`. Ao recarregar a página, chamar `/api/auth/refresh` para restaurar a sessão.
- `HttpInterceptor` anexa o `Authorization: Bearer`; em 401 tenta **um** refresh (com fila para requisições simultâneas) e, se falhar, redireciona para `/entrar`.
- Calculadora: depois de calcular, botão "Salvar como plano" (se deslogado, convida a criar conta e preserva os valores digitados).
- Tela de acompanhamento: resumo com situação (no caminho, adiantado, atrasado), **destaque do "aporte necessário a partir do próximo mês" x planejado**, formulário de lançamento do mês (aporte e saldo final), gráfico planejado x realizado x projeção, tabela mensal com rentabilidade do mês, alternador de taxa futura (planejada ou realizada) e cenários de projeção.
- Formatação pt-BR (moeda BRL, datas), validações espelhando o backend, mensagens claras em português, tema claro/escuro por `prefers-color-scheme`, acessibilidade (rótulos, foco visível).
- Nome do projeto Angular: `calculadora` (build em `dist/calculadora/browser`, usado pelo Dockerfile).

## Testes

- **Unitários** (JUnit 5, sem Spring): `CalculadoraAportes` (teste de aceitação, inflação, efeito da inflação com os três cenários e `fixoCorrigido > semInflacao`, reajuste, saldo inicial, taxa 0%, meta já atingida, recálculo a partir de um mês intermediário); regras de acompanhamento (situação, rentabilidade derivada, cenários, `P'` fechando na meta); política de senha; hash e rotação do refresh token.
- **Integração** (`*IT`, Testcontainers PostgreSQL, só em `mvn verify`): cadastro, login, refresh com rotação e detecção de reuso, bloqueio por falhas, **isolamento entre usuários (404)**, acesso de `USER` a `/api/admin` (403), fluxo de plano e lançamentos, migrations. Os `*IT` **não** rodam no `mvn package` (o Dockerfile roda só os unitários).
- **Frontend:** `AuthService` (restauração por refresh), interceptor (um único refresh), guards, formulário da calculadora (botão Calcular e aviso de valores alterados).

## Configuração (`.env.example`)

```
DB_URL=jdbc:postgresql://postgres:5432/calculadora
DB_USER=calculadora
DB_PASSWORD=troque-esta-senha
POSTGRES_NETWORK=postgres_net
JWT_SECRET=gere-com-openssl-rand-base64-48
COOKIE_SECURE=true
ADMIN_EMAIL=admin@exemplo.com
ADMIN_PASSWORD=troque-esta-senha-forte
```

README com: criar banco e usuário no Postgres, `cp .env.example .env`, gerar o `JWT_SECRET` com `openssl rand -base64 48`, `docker compose up -d --build`, abrir `http://localhost:8080` e expor com `ngrok http 8080`.

## Execução local com ngrok (fase de teste)

- O ngrok entrega HTTPS, então `COOKIE_SECURE=true` funciona pelo domínio público. Para testar em `http://localhost:8080` sem HTTPS, use `COOKIE_SECURE=false` apenas localmente.
- Como a URL será pública, proteja o túnel (ex.: `--basic-auth` do ngrok) enquanto houver dados reais, e use dados de teste.
- Nunca publicar a porta 5432. O Postgres é acessível só pela rede Docker interna.

## Preparação para deploy futuro (Hostgator)

Deixe a aplicação pronta para um servidor Linux com Docker, sem depender do ngrok:

- Tudo por variáveis de ambiente (12-factor), imagem única e `docker-compose.yml` reutilizável.
- Documentar no README o deploy em **VPS com acesso root** e Docker: proxy reverso (Nginx ou Caddy) com HTTPS (Let's Encrypt), Postgres em container sem porta publicada, `restart: unless-stopped`, volume do Postgres e **backup diário com `pg_dump`** (cron).
- Se for hospedagem compartilhada, o README deve avisar que ela normalmente não executa Java nem Docker, e que será necessário um plano VPS.

## Entregáveis e critérios de pronto

1. Projeto completo em `/backend` e `/frontend`, compilando sem warnings relevantes.
2. `docker compose up -d --build` sobe a aplicação em `http://localhost:8080`.
3. Teste de aceitação (R$ 4.275) passando; cadastro, login, plano, lançamentos e acompanhamento funcionando de ponta a ponta no Postgres.
4. Usuário A nunca enxerga dados do usuário B (coberto por teste).
5. `mvn verify` e `ng test` passando; README curto e objetivo.

Antes de codar, apresente em poucas linhas o plano de pastas e a ordem das etapas: 1. domínio de cálculo e testes, 2. usuário, autenticação e autorização, 3. planos, lançamentos e acompanhamento, 4. frontend, 5. Docker e README. Depois execute etapa por etapa.