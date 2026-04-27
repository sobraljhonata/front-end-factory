# {{TITLE}}

Projecto gerado com **Frontend Factory** — template **`web-react-vite`**.

- **Pacote npm:** `{{PACKAGE_NAME}}`
- **Stack:** React 18, Vite, TypeScript, React Router, CSS Modules, Vitest + Testing Library

## Arranque rápido

1. **`npm install`**
2. Copie **`.env.example`** para **`.env`**
3. Defina **`VITE_API_BASE_URL`** (URL da API `api-node-express`, ex.: `http://localhost:4000`) ou deixe vazio para a mesma origem do front
4. **`npm run dev`** — interface em `http://localhost:5173` (porta por defeito do Vite)

## Onde está o quê

| Pasta / ficheiro | Função |
|------------------|--------|
| `src/app/routes.tsx` | Rotas (costura explícita) |
| `src/features/` | Funcionalidades por fatia (ex.: `home`) |
| `src/shared/api/httpClient.ts` | Função **`apiRequest`** — pedidos alinhados ao envelope do backend |
| `src/shared/env/` | Validação de variáveis `VITE_*` (Zod) |
| `src/shared/styles/tokens.css` | Tokens CSS globais |

## Contrato HTTP

- Cliente (este repo gerado): leia o doc do factory **`frontend-core-contract.md`** (no repositório **frontend-factory**).
- Servidor (project-factory): **`web-core-contract.md`** — envelopes de erro/sucesso, `correlationId`, códigos `VALIDATION_ERROR` vs `INVALID_QUERY`.

### `/health` e `apiRequest`

O **`apiRequest`** do template espera respostas de sucesso com **`data`** (envelope `http-resource`). O **`GET /health`** típico do `api-node-express` **não** segue esse envelope — para verificar a API com `/health`, use **`fetch`** directamente ou um endpoint de negócio que devolva `{ "data": … }`. Ver **§3.1** em `docs/frontend-core-contract.md` no repositório do **Frontend Factory**.

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Typecheck + build de produção |
| `npm run preview` | Pré-visualizar o build |
| `npm run test` | Vitest |
| `npm run typecheck` | Typecheck apenas |
| `npm run check` | Typecheck + testes (recomendado antes de PR) |

Metadados da geração: **`.frontend-factory.json`** na raiz (`generatorVersion`, `templateVersion`).
