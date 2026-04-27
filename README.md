# Frontend Factory

Gerador pragmático de projetos **React + Vite + TypeScript**, alinhado ao contrato HTTP do **Project Factory** ([`web-core-contract.md`](docs/web-core-contract.md)).

## Piloto interno (V1.0.1 — fechado)

- **Adopção:** [docs/adoption-playbook.md](docs/adoption-playbook.md) — fluxo oficial, CI no app gerado, drift manual.
- **Distribuição:** [docs/distribution.md](docs/distribution.md) — monorepo + clone local; riscos de `npm publish` sem `templates/`.
- **Alterações:** [CHANGELOG.md](CHANGELOG.md).

## Requisitos

- Node **>= 20** (alinhado ao CI / `engines`)

## CI (mantenedores)

No GitHub Actions (`.github/workflows/ci.yml`): **`npm ci`** → **`build:cli`** → **`test:cli`** → **`smoke`**.

## Desenvolvimento local

```bash
npm install
npm run build:cli
npm run test:cli
npm run smoke
```

## Uso da CLI

```bash
node cli/dist/cli.js create ./meu-app --yes --package-name meu-app --title "Meu App"
```

Após `npm run build:cli`, o binário empacotado expõe o comando `frontend-factory` (ver `cli/package.json`).

## Depois de gerar

No directório do projecto criado:

1. **`npm install`** — instalar dependências.
2. Copie **`.env.example`** para **`.env`** na raiz do app.
3. Configure **`VITE_API_BASE_URL`** no `.env` com a URL base da API (ex.: `http://localhost:4000`). Pode deixar vazio para pedidos à **mesma origem** que o dev server do Vite (útil com proxy, se configurar mais tarde).
4. **`npm run dev`** — arrancar o Vite em modo desenvolvimento.

Integração HTTP (envelopes de erro/sucesso, `correlationId`): ver [docs/frontend-core-contract.md](docs/frontend-core-contract.md) e o backend [docs/web-core-contract.md](docs/web-core-contract.md).

## Documentação

- [docs/adoption-playbook.md](docs/adoption-playbook.md) — playbook do piloto (Frontend Factory)
- [docs/distribution.md](docs/distribution.md) — como distribuir / clonar hoje
- [docs/frontend-core-contract.md](docs/frontend-core-contract.md) — contrato do cliente HTTP
- [docs/lessons-learned.md](docs/lessons-learned.md) — aprendizados do project-factory relevantes para este produto
- [docs/README.md](docs/README.md) — índice de toda a documentação do repositório

## Estado (V1.0.1)

- Comando **`create`** com `--yes`, `--package-name`, `--title`, `--debug` (validação explícita de valores das flags)
- Cliente **`apiRequest`**: `Content-Type: application/json` só quando há corpo; GET/HEAD sem corpo não enviam esse header
- Template único **`web-react-vite`** (`templateVersion` 1.0.2); CLI **0.1.1**
- **Sem** Next.js, TanStack Query, Storybook, Playwright, `doctor`/`inspect` completos (roadmap posterior)
# front-end-factory
