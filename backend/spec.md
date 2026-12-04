# Especificação Técnica: Gerenciamento e Exclusão de Equipes (TaskFy)

## 1. Visão Geral
Implementar as funcionalidades de **remoção de membros** e **exclusão de equipes** no sistema TaskFy, garantindo controle rigoroso de permissões no backend (`@backend/src/modules/teams`) e feedback imediato e detalhado de erros na interface do frontend.

---

## 2. Stack Tecnológica
* **Backend:** Express.js, TypeScript, Drizzle ORM, PostgreSQL, Zod, bcryptjs
* **Frontend:** Vue 3, TypeScript, TanStack Query, Axios, PrimeIcons (seguindo o Design System existente do TaskFy)

---

## 3. Requisitos Funcionais e Regras de Negócio

### RF01 — Controle de Permissões (RBAC por Equipe)
* Apenas usuários com papel de **Admin** ou **Supervisor** da respectiva equipe podem:
  * Adicionar novos membros;
  * Remover membros existentes;
  * Deletar a equipe (exclusivo de Admin).
* **Membros comuns** possuem permissão apenas de leitura/visualização e não devem conseguir executar mutações via API nem visualizar ações destrutivas habilitadas na UI.
* **Regra de Integridade (Último Admin):** Impedir que o único/último administrador da equipe seja removido sem antes transferir a administração ou deletar a equipe inteira.

### RF02 — Remoção de Membros
* Endpoint dedicado para desvincular um usuário específico de uma equipe (`DELETE /teams/:teamId/members/:userId` ou equivalente ao padrão de rotas do módulo).
* Deve validar se a equipe existe, se o usuário alvo pertence à equipe e se o requisitante possui cargo `admin` ou `supervisor` nela.

### RF03 — Exclusão de Equipe
* Endpoint dedicado para apagar uma equipe (`DELETE /teams/:teamId`).
* Deve garantir a limpeza íntegra dos vínculos no PostgreSQL via Drizzle ORM (remoção em cascata ou transação removendo registros da tabela pivô de membros antes/junto da exclusão da equipe).

### RF04 — Tratamento e Exibição Imediata de Erros
* **Backend:** Retornar status HTTP semânticos (`403 Forbidden`, `404 Not Found`, `400 Bad Request`) com payload padronizado contendo mensagem clara e específica sobre a causa/origem do erro (ex.: `"Você não tem permissão para excluir membros desta equipe."`).
* **Frontend:** Interceptar erros nas mutações do TanStack Query (`onError`) e exibir imediatamente um alerta/toast/feedback visual na tela detalhando exatamente o motivo informado pela API, sem falhas silenciosas.

---

## 4. Especificação Backend (`@backend/src/modules/teams`)

### 4.1. Validação com Zod (`teams.schema.ts` / DTOs)
Criar/atualizar schemas Zod para validar parâmetros de rota (`params`):
* `removeMemberParamsSchema`:
  * `teamId`: string/UUID válido (ou número, conforme schema do Drizzle).
  * `userId`: string/UUID válido (ou número, conforme schema do Drizzle).
* `deleteTeamParamsSchema`:
  * `teamId`: string/UUID válido.

### 4.2. Camada de Serviço / Repositório (`teams.service.ts`)
1. **`removeMember(requesterId, teamId, targetUserId)`**:
   * Buscar vínculo do `requesterId` na equipe `teamId`. Se não existir ou `role` não estiver em `['admin', 'supervisor']`, lançar erro `403`: *"Você não tem permissão para remover membros desta equipe."*
   * Verificar se `targetUserId` está vinculado à equipe. Caso contrário, lançar erro `404`: *"Membro não encontrado nesta equipe."*
   * Verificar se `targetUserId` é o último `admin` da equipe. Se for, lançar erro `400`: *"Não é possível remover o único administrador da equipe. Promova outro membro ou exclua a equipe."*
   * Executar `db.delete(...)` na tabela de relacionamento `team_members`.
2. **`deleteTeam(requesterId, teamId)`**:
   * Verificar se a equipe existe (`404`: *"Equipe não encontrada."*).
   * Verificar se `requesterId` possui `role` em `['admin', 'supervisor']` na equipe. Caso contrário, lançar erro `403`: *"Você não tem permissão para excluir esta equipe."*
   * Executar exclusão dentro de `db.transaction(...)` removendo os vínculos de membros (e dependências diretas, se não houver `ON DELETE CASCADE`) e removendo o registro da tabela `teams`.

### 4.3. Rotas e Controllers (`teams.routes.ts` / `teams.controller.ts`)
* `DELETE /:teamId/members/:userId` -> Middleware de autenticação + validação Zod + `removeMember`.
* `DELETE /:teamId` -> Middleware de autenticação + validação Zod + `deleteTeam`.
* Garantir que o middleware global de erros do Express serialize `statusCode` e `message` de forma consistente no JSON de resposta.

---

## 5. Especificação Frontend (Vue 3 + TanStack Query)

### 5.1. Camada de API e Hooks (`services/teams` & `composables/useTeams`)
* Criar funções no serviço Axios:
  * `removeTeamMember(teamId: string, userId: string)`
  * `deleteTeam(teamId: string)`
* Criar mutations com `@tanstack/vue-query`:
  * `useRemoveTeamMemberMutation()`: invalida a query de detalhes/membros da equipe (`['team', teamId]`) no `onSuccess` e dispara notificação imediata no `onError` extraindo `error.response?.data?.message`.
  * `useDeleteTeamMutation()`: invalida a lista de equipes (`['teams']`) no `onSuccess`, redireciona/fecha o painel da equipe e dispara notificação imediata no `onError`.

### 5.2. Interface de Gerenciamento de Equipes
* **Atualizar/Criar tela de detalhes e gerenciamento da equipe** seguindo o Design System atual do TaskFy e ícones do `primeicons`:
  * **Lista de Membros:** Exibir nome, e-mail e badge de cargo (`Admin`, `Supervisor`, `Membro`).
  * **Ação de Remover Membro:** Botão com ícone `pi pi-user-minus` ou `pi pi-trash` ao lado de cada membro. Exibir/habilitar apenas quando o usuário logado for `admin` ou `supervisor`. Solicitar confirmação antes de executar.
  * **Zona de Perigo / Excluir Equipe:** Botão para deletar a equipe (`pi pi-trash`) visível/habilitado apenas para `admin` ou `supervisor`, exigindo confirmação explícita (modal ou diálogo de confirmação) antes de disparar a requisição.
  * **Feedback de Erro em Tempo Real:** Banner inline ou Toast notification imediatamente visível caso a API retorne erro (ex.: falta de permissão, falha de rede ou regra de último admin), mostrando a mensagem exata do erro e onde ocorreu.

---

## 6. Critérios de Aceitação
* [ ] Um usuário com papel `admin` ou `supervisor` consegue remover um membro comum de sua equipe e a lista atualiza automaticamente via TanStack Query.
* [ ] Um usuário com papel `admin` ou `supervisor` consegue deletar a equipe, removendo-a do banco de dados e da listagem no frontend.
* [ ] Uma requisição feita por um membro comum para `DELETE /teams/:teamId` ou `DELETE /teams/:teamId/members/:userId` é bloqueada pelo backend com status `403` e mensagem explicativa.
* [ ] No frontend, botões de exclusão de equipe e remoção de membros ficam ocultos ou desabilitados para membros comuns.
* [ ] Qualquer erro retornado pelo backend (permissão negada, equipe inexistente, tentativa de remover último admin) é exibido instantaneamente na tela para o usuário com a descrição exata do problema.