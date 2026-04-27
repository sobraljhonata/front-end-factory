# Changelog

Todas as alterações notáveis ao **Frontend Factory** (CLI + template `web-react-vite`) serão documentadas neste ficheiro.

O formato é inspirado em [Keep a Changelog](https://keepachangelog.com/pt-PT/1.0.0/), sem rigidez excessiva. Versões da **CLI** seguem `cli/package.json`; versões do **template** seguem `templates/web-react-vite/template.json`.

---

## [1.0.2] — 2026-04-24

### Piloto real (integração com API)

- **Documentação:** `frontend-core-contract.md` §3.1 — `/health` / `/ready` fora do envelope `{ data }`; orientação para não usar `apiRequest` nesses probes.
- **Template:** README do `web-react-vite` — secção `/health` vs `apiRequest`.
- **Roadmap:** secção «frontend factory» actualizada (piloto no repo `front-end-factory`).
- **`.gitignore`:** `pilot-generated/` para pastas de teste local.

---

## [1.0.1] — 2026-04-24

### Piloto interno (fecho operacional)

- **CI:** workflow GitHub Actions (`.github/workflows/ci.yml`) com `npm ci`, `build:cli`, `test:cli` e `smoke` em Node 20.x.
- **Documentação:** [docs/distribution.md](docs/distribution.md) — modelo actual (monorepo / clone local) e risco de `npm publish` sem `templates/`.
- **Documentação:** [docs/adoption-playbook.md](docs/adoption-playbook.md) — playbook do piloto Frontend Factory; playbook do project-factory renomeado para [docs/adoption-playbook-project-factory.md](docs/adoption-playbook-project-factory.md).
- **README:** ligações ao playbook, distribuição, CHANGELOG e adopção piloto.

### Já incluído na linha 1.0.1 (template + CLI)

- CLI `0.1.1`: validação de valores para `--package-name` / `--title`; mensagens mais claras; `parseCreateArgs` testável.
- Template `web-react-vite` `1.0.1`: `apiRequest` com `Content-Type` apenas quando há corpo; smoke valida `.frontend-factory.json` e ausência de placeholders `{{…}}`; README e HomePage com ponte ao contrato HTTP.

---

## [1.0.0] — 2026-04-24 (baseline inicial)

- Primeira entrega pública interna: monorepo com `cli/`, `templates/web-react-vite/`, `create`, metadata `.frontend-factory.json`, contrato `frontend-core-contract.md`, Vitest + smoke mínimo.
