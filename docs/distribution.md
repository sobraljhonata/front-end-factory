# Modelo de distribuição — Frontend Factory (V1.0.1)

Documento **operacional** para mantenedores e equipas de adopção. Define **como** o gerador é hoje consumido e **que riscos** existem se o modelo mudar para pacote npm isolado.

---

## 1. Modelo actual (oficial para o piloto V1.0.1)

### Monorepo + clone local

- O **Frontend Factory** vive num **monorepo** com, no mínimo:
  - `cli/` — pacote `@frontend-factory/cli` compilado para `cli/dist/`;
  - `templates/web-react-vite/` — árvore do template (incl. `template.json` com `id` e `version`).
- A CLI resolve o caminho do template em tempo de execução **relativamente** ao ficheiro compilado em `cli/dist/` (sobe até à raiz do repositório e entra em `templates/<id>/`).
- **Adopção suportada:** clone (ou `git pull`) do repositório; `npm install` na raiz; `npm run build:cli`; invocar `node cli/dist/cli.js create …` (ou `npx` / `npm exec` a partir do workspace, conforme convénio interno).

**Consequência:** quem **não** tiver a pasta `templates/` ao lado do `cli/dist/` (por exemplo, instalar apenas um tarball npm da CLI) **não** consegue gerar projectos com o código actual.

---

## 2. O que **não** está no escopo do piloto

- Publicação no **npmjs.org** (ou registo privado) **sem** desenho explícito de embalagem.
- Instalação global `npm i -g @frontend-factory/cli` **sem** documentar dependência dos templates.

---

## 3. Risco futuro: `npm publish` só com o pacote `cli/`

Se no futuro se publicar **apenas** o pacote `cli/` (campo `files` ou tarball limitado a `dist/`):

| Risco | Impacto |
|-------|---------|
| `templates/` ausente no pacote instalado | `create` falha em runtime (directório de template inexistente) ou gera output incompleto. |
| Versão do template desalinhada | Consumidores podem instalar CLI nova com expectativa de template antigo se o versionamento não for atomizado. |
| Tamanho e política de registo | Templates completos aumentam o tarball; ignorá-los quebra o produto. |

**Mitigações possíveis (para quando houver decisão de publish, fora da V1.0.1):**

- Embutir `templates/` no pacote publicado (`files` em `cli/package.json` + cópia em build); **ou**
- Publicar **dois** artefactos coordenados (CLI + tarball de templates) com variável de ambiente `FRONTEND_FACTORY_TEMPLATES_ROOT`; **ou**
- Manter **apenas** o modelo monorepo até existir sponsor e desenho de packaging.

Até lá, tratar **monorepo + clone local** como **único caminho suportado** para o piloto.

---

## 4. Leitura cruzada

- [adoption-playbook.md](adoption-playbook.md) — passos do piloto interno.
- [versioning-policy.md](versioning-policy.md) — analogia `generatorVersion` × `templateVersion` (origem: project-factory).
- [lessons-learned.md](lessons-learned.md) — honestidade sobre limites do produto.
