# Especificação Técnica: Unificação da Identidade Visual (Nova Logo TaskFy)

## 1. Visão Geral

Este documento especifica a próxima atualização do TaskFy: substituir todas as logos
antigas da aplicação pela nova identidade visual `taskfy_azul.svg`.

O objetivo é garantir que a marca seja consistente em todos os pontos do produto,
eliminando referências ao antigo ícone `taskfyIcon.png` e ao antigo logotipo
`taskfy-logo.svg`, além de remover assets obsoletos que não são mais utilizados.

As telas de **Login** e **Cadastro** já foram migradas para a nova logo na atualização
anterior. Esta atualização deve cobrir os pontos restantes da aplicação.

---

## 2. Stack Tecnológica

A implementação deve respeitar a stack atual do projeto:

* **Framework:** Vue 3 (Composition API com `<script setup lang="ts">`)
* **Linguagem:** TypeScript
* **Build:** Vite (assets públicos em `frontend/public/`)
* **Estilização:** Tailwind CSS com os tokens do Design System existente
* **Iconografia:** PrimeIcons, quando aplicável
* **Sem bibliotecas de UI externas**

---

## 3. Requisitos Funcionais e Visuais

### 3.1. Fonte única da verdade

* A nova logo oficial do aplicativo é `frontend/public/taskfy_azul.svg`.
* Todas as referências visuais à marca devem apontar para `/taskfy_azul.svg`.
* O arquivo `taskfy_azul.svg` não deve ser alterado, recolorido ou distorcido.
* A logo possui fundo transparente e formato quadrado (viewBox `2048x2048`), portanto
  deve ser dimensionada mantendo a proporção original.

### 3.2. Substituição das logos antigas

| Local | Referência atual | Nova referência |
| --- | --- | --- |
| `frontend/index.html` | `/taskfyIcon.png` | `/taskfy_azul.svg` |
| `frontend/src/layout/MainLayout.vue` | `/taskfy-logo.svg` | `/taskfy_azul.svg` |
| `frontend/src/modules/auth/AuthVue.vue` | `/taskfy_azul.svg` | Manter (já migrado) |

* `taskfyIcon.png` está **depreciado** e não deve ser referenciado em nenhum arquivo.
* `taskfy-logo.svg` está **depreciado** e não deve ser referenciado em nenhum arquivo.
* `taskfy_branco.png` não possui referências no código; deve ser removido juntamente com
  os demais assets antigos após a confirmação de que não é usado externamente.

### 3.3. Favicon

* Atualizar `frontend/index.html` para usar a nova logo como favicon:

```html
<link rel="icon" href="/taskfy_azul.svg" type="image/svg+xml" />
```

* Não reutilizar `taskfyIcon.png` como fallback.
* O favicon deve ser exibido corretamente em navegadores modernos que suportam SVG.

### 3.4. Sidebar / Layout principal

* Em `frontend/src/layout/MainLayout.vue`, substituir a imagem atual por:

```html
<img src="/taskfy_azul.svg" alt="TaskFy" class="h-14 w-14 shrink-0 select-none" draggable="false" />
```

* A logo deve ocupar o espaço do ícone ao lado do wordmark “TaskFy”, sem aumentar
  excessivamente a altura do cabeçalho da sidebar.
* Manter o wordmark e o subtítulo “Gestão de tarefas” existentes.
* Garantir alinhamento vertical e espaçamento consistentes com o Design System.
* A logo deve permanecer visível e legível nos temas claro e escuro.

### 3.5. Telas de autenticação

* As telas de Login e Cadastro já utilizam `/taskfy_azul.svg`.
* Apenas validar que as referências continuam corretas e que não há regressões visuais.
* Não alterar o layout ou a lógica de autenticação nesta atualização.

### 3.6. Limpeza de assets obsoletos

Após remover todas as referências, excluir de `frontend/public/`:

* `taskfyIcon.png`
* `taskfy-logo.svg`
* `taskfy_branco.png`
* `favicon.ico` (caso não seja referenciado por nenhum arquivo ou configuração)

> Antes de excluir, executar uma busca global por cada nome de arquivo para confirmar
> que não há referências em código, HTML, README, configurações ou documentação.

### 3.7. Busca global obrigatória

Executar busca por todos os nomes antigos antes de concluir:

```bash
grep -rn "taskfyIcon\|taskfy-logo\|taskfy_branco" \
  --exclude-dir=node_modules \
  --exclude-dir=dist \
  --exclude-dir=.git .
```

O resultado esperado é **nenhuma referência** aos assets removidos.

---

## 4. Detalhamento das Alterações

### 4.1. `frontend/index.html`

* Substituir o `<link rel="icon" ...>` atual.
* Adicionar o atributo `type="image/svg+xml"`.
* Manter o restante do `<head>` inalterado.

### 4.2. `frontend/src/layout/MainLayout.vue`

* Alterar apenas o `src` e as classes de dimensionamento da imagem da sidebar.
* Não alterar navegação, logout, tema ou estrutura do layout.
* Preservar `alt="TaskFy"` para acessibilidade.
* Evitar `w-auto` com altura fixa caso isso possa causar variação de largura; como a
  logo é quadrada, usar `h-14 w-14` garante proporção e previsibilidade.

### 4.3. `frontend/src/modules/auth/AuthVue.vue`

* Nenhuma alteração obrigatória.
* Verificar que as duas referências (`painel esquerdo` e `cabeçalho mobile`) continuam
  apontando para `/taskfy_azul.svg`.

### 4.4. `frontend/public/`

* Manter `taskfy_azul.svg`.
* Remover os assets antigos listados na seção 3.6 após a busca global.
* Não adicionar novos assets de logo sem necessidade.

---

## 5. Critérios de Aceitação (Definition of Done)

- [ ] **Favicon atualizado:** `frontend/index.html` referencia `/taskfy_azul.svg` com
      `type="image/svg+xml"`.
- [ ] **Sidebar atualizada:** `MainLayout.vue` exibe `/taskfy_azul.svg` com tamanho
      adequado, sem distorção e alinhada ao wordmark.
- [ ] **Telas de autenticação:** Login e Cadastro continuam usando `/taskfy_azul.svg`.
- [ ] **Nenhuma referência antiga:** não há ocorrências de `taskfyIcon.png`,
      `taskfy-logo.svg` ou `taskfy_branco.png` no código, HTML ou documentação.
- [ ] **Assets obsoletos removidos:** os arquivos antigos foram excluídos de
      `frontend/public/` após confirmação de que não são referenciados.
- [ ] **Consistência visual:** a nova logo é exibida sem distorções, com dimensões
      adequadas em desktop e mobile, nos temas claro e escuro.
- [ ] **Acessibilidade:** imagens possuem `alt` descritivo (`TaskFy`).
- [ ] **Sem regressões:** layout da sidebar, navegação, login e cadastro permanecem
      funcionando.
- [ ] **Integridade técnica:** `npm run lint`, `npm run type-check` e `npm run build`
      executam sem erros.

---

## 6. Fora de Escopo

* Redesign de layout, cores, tipografia ou componentes.
* Alterações em fluxos de autenticação, regras de negócio ou chamadas de API.
* Criação de novas variações da marca (versões monocromáticas, temas alternativos etc.).
* Alterações no backend.

---

## 7. Validação

Executar em `frontend/`:

```bash
npm run lint
npm run type-check
npm run build
```

Além disso, validar visualmente:

1. Favicon na aba do navegador.
2. Sidebar em desktop e mobile.
3. Telas de Login e Cadastro.
4. Alternância entre tema claro e escuro.
5. Busca global sem referências aos assets antigos.
