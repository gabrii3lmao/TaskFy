<h1 align="center">TaskFy</h1>

<p align="center">
  Plataforma full-stack para organizar projetos, equipes e tarefas em um só lugar.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-em%20desenvolvimento-yellow?style=flat-square" alt="Status: Em Desenvolvimento" />
  <img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node >=22.12" />
  <img src="https://img.shields.io/badge/vue-3-4FC08D?style=flat-square&logo=vue.js&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/express-5-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/postgresql-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

## Sobre

O **TaskFy** é uma aplicação web para gestão do fluxo de trabalho de equipes. Ela centraliza
projetos, tarefas, prazos e pessoas, oferecendo uma visão clara do que está atrasado, do que
vence hoje e de como a carga de trabalho está distribuída.

O repositório é um monorepo com dois pacotes independentes: `backend/` (API REST) e
`frontend/` (SPA).

## Funcionalidades

- **Autenticação** — cadastro e login com senha hasheada (bcrypt), access token JWT de curta
  duração e refresh token persistido no banco.
- **Dashboard** — resumo de tarefas atrasadas, com vencimento hoje, futuras e concluídas.
- **Projetos** — criação, listagem, detalhes e acompanhamento de progresso por projeto.
- **Equipes** — criação de times, adição/remoção de membros e papéis (`admin`, `supervisor`,
  `member`), com proteção do último administrador.
- **Tarefas** — CRUD, subtarefas, múltiplos responsáveis, status, prazo e status de prazo
  (`on_time`, `delayed`, `ahead`).
- **Rastreamento de tempo** — temporizador por tarefa com registro de horas trabalhadas.
- **Workload** — visualização da carga de trabalho por membro, considerando as horas
  disponíveis de cada usuário.
- **Notificações** — alertas de atribuição, atraso, prazo próximo e conclusão, com contagem de
  não lidas e atualização automática.
- **Interface** — tema claro/escuro com preferência persistida e layout responsivo.

## Tech stack

| Camada    | Tecnologias                                                                              |
| --------- | ---------------------------------------------------------------------------------------- |
| Frontend  | Vue 3 (Composition API), Vite, TypeScript, Pinia, Vue Router, TanStack Query, Axios, Tailwind CSS |
| Backend   | Node.js, Express 5, TypeScript, Zod, Drizzle ORM, PostgreSQL, JWT, bcrypt                 |
| Qualidade | Vitest, ESLint, Oxlint, Prettier, vue-tsc                                                 |

## Arquitetura

```
Browser (Vue SPA)
   │  Axios (JWT + refresh automático)
   ▼
Express 5  ── /api ──►  routes ─► controllers ─► services ─► Drizzle ORM ─► PostgreSQL
```

### Backend

- **Organização por módulo** (`auth`, `dashboard`, `projects`, `tasks`, `teams`, `users`,
  `notifications`). Cada módulo segue o padrão
  `{module}.routes.ts → {module}.controller.ts → {module}.service.ts`, com schemas de
  validação em `{module}.schema.ts`.
- **Camadas bem separadas**: rotas montam endpoints e middlewares; controllers traduzem
  HTTP; services concentram regra de negócio e acesso ao banco. Controllers retornam sempre
  `{ status: "success", data }`.
- **Validação com Zod** aplicada por um middleware `validate()`, garantindo entrada tipada
  antes de chegar ao controller.
- **Erros centralizados**: `HttpException`/`NotFoundException` são capturadas pelo
  `errorMiddleware`, que responde no formato `{ status: "error", statusCode, message }`.
- **Banco com Drizzle ORM**: schema tipado e dividido por módulo, reexportado em
  `src/core/db.ts`. O modelo usa enums do PostgreSQL, chaves estrangeiras com `cascade`,
  `restrict` ou `set null` conforme a relação e chave composta para associações N:N.
- **Autenticação em duas camadas**: access token JWT (15 min) validado pelo middleware
  `requireAuth`, que injeta `req.user.id`; refresh token opaco (7 dias) armazenado apenas como
  hash no banco, permitindo revogação.
- **Schema de dados** cobre usuários, equipes e membros, projetos, tarefas, subtarefas,
  responsáveis, registros de tempo e notificações.

### Frontend

- **Vue 3 + Composition API** com organização por feature em `src/modules/`.
- **Separação de responsabilidades**: componentes de tela em `modules/`, chamadas HTTP em
  `services/`, estado e cache em `composables/` e `stores/`.
- **TanStack Query para estado do servidor**: cache, invalidação, loading/erro e mutations.
  As chaves de query ficam centralizadas em `src/query/queryKeys.ts`.
- **Pinia apenas para estado global de cliente**: autenticação e tema. A sessão é persistida
  em `localStorage` via `pinia-plugin-persistedstate`.
- **Axios com interceptor de refresh**: ao receber `401`, renova o access token e reenfileira
  as requisições concorrentes, evitando múltiplos refreshes simultâneos.
- **Rotas protegidas** por guard no Vue Router (`requiresAuth` / `requiresGuest`) e code
  splitting com imports dinâmicos.

## Como rodar

Pré-requisitos: **Node.js >= 22.12** e uma instância do **PostgreSQL**.

### Backend

```bash
cd backend
npm install
```

Crie o `backend/.env`:

```env
DATABASE_URL=postgresql://usuario:senha@localhost:5432/taskfy
JWT_SECRET=sua-chave-secreta
PORT=3000
FRONTEND_URL=http://localhost:5173
```

```bash
npm run db:push   # sincroniza o schema com o banco
npm run dev       # API em http://localhost:3000/api
```

### Frontend

```bash
cd frontend
npm install
```

Crie o `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

```bash
npm run dev       # app em http://localhost:5173
```

### Scripts úteis

| Backend             | Frontend               |
| ------------------- | ---------------------- |
| `npm run dev`       | `npm run dev`          |
| `npm run build`     | `npm run build`        |
| `npm test`          | `npm run lint`         |
| `npm run test:ui`   | `npm run type-check`   |
| `npm run db:studio` | `npm run format`       |

## Estrutura

```text
TaskFy/
├── backend/
│   ├── src/
│   │   ├── core/          # conexão e schema do banco, erros
│   │   ├── middlewares/   # auth, validação, tratamento de erros
│   │   ├── modules/       # auth, dashboard, projects, tasks, teams, users, notifications
│   │   ├── routes/        # router central
│   │   └── index.ts
│   └── tests/
├── frontend/
│   └── src/
│       ├── composables/   # queries e mutations por domínio
│       ├── modules/       # telas e componentes por feature
│       ├── services/      # cliente Axios e serviços HTTP
│       ├── stores/        # Pinia (auth, tema)
│       ├── router/
│       └── layout/
└── features/              # documentação das features implementadas
```

## Documentação

Cada feature implementada é registrada em `features/` com o nome
`feat_<YYYYMMDD_HHMMSS>.md`, incluindo contexto, arquivos alterados, decisões e passos de
verificação. Consulte esses documentos antes de alterar uma área já existente.
