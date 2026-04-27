# Playbook de adopção — Frontend Factory (piloto interno V1.0.1)

Guia **curto** para a primeira adopção do gerador **React + Vite** (`web-react-vite`). Complementa o [README principal](../README.md), [frontend-core-contract.md](frontend-core-contract.md) e [distribution.md](distribution.md) (modelo de distribuição).

**Âmbito V1.0.1:** comando `create` apenas; **sem** `doctor`, **sem** `inspect`, **sem** upgrade automático. O piloto assume **clone local do monorepo** com `templates/` presente (ver [distribution.md](distribution.md)).

---

## 1. Critério de sucesso do piloto

- Pelo menos **um** repositório de aplicação gerado a partir deste factory, com **CI verde** (`npm run check` + `build` no app gerado).
- Equipa a conseguir repetir o fluxo **sem** suporte 1:1 (usando este playbook + README).

---

## 2. Novo app (fluxo oficial)

1. **Clone** do repositório `front-end-factory` (ou cópia interna) com pastas `cli/` e `templates/web-react-vite/` intactas.
2. Na **raiz do monorepo:** `npm install`, `npm run build:cli`.
3. Gerar o projecto (modo não interactivo):
   ```bash
   node cli/dist/cli.js create ./meu-front --yes --package-name meu-front --title "Meu Front"
   ```
4. `cd meu-front`, `npm install`.
5. Copiar `.env.example` → `.env`; definir `VITE_API_BASE_URL` conforme a API ([README](../README.md) — secção «Depois de gerar»).
6. `npm run dev` localmente; `npm run check` e `npm run build` antes de abrir PR no repo do app.

---

## 3. Integração com a API (project-factory)

- **Servidor:** [web-core-contract.md](web-core-contract.md) — envelopes de erro/sucesso, `correlationId`, CORS (incl. 429 após CORS).
- **Cliente:** [frontend-core-contract.md](frontend-core-contract.md) — uso de `apiRequest` em `src/shared/api/httpClient.ts`.

---

## 4. Drift e versões (manual na V1)

1. No **app gerado**, ler `.frontend-factory.json`: `templateVersion`, `generatorVersion`, `generatedAt`.
2. No **factory**, comparar com `templates/web-react-vite/template.json` (`version`) e `cli/package.json` (`version`).
3. **Não** existe `upgrade` aplicável: evolução = merge manual de alterações do template ou nova geração em pasta limpa + cópia selectiva (ver [lessons-learned.md](lessons-learned.md)).

---

## 5. CI recomendado no **repositório do factory** (mantenedores)

O workflow em `.github/workflows/ci.yml` executa `build:cli`, `test:cli` e `smoke`. Replicar ou exigir estes passos antes de merge na branch principal do monorepo.

---

## 6. CI mínimo no **repositório gerado** (piloto)

| Passo | Comando | Objectivo |
|--------|---------|-----------|
| Qualidade | `npm run check` | Typecheck + testes (Vitest + RTL). |
| Build | `npm run build` | Artefacto de produção válido. |

**Opcional:** `npm run preview` em pipeline de staging (fora do escopo mínimo).

---

## 7. Onde pedir ajuda

- Canal ou issues acordados com o **time dono do Frontend Factory** / plataforma frontend.
- Limites do produto V1: [README principal](../README.md) — secção «Estado (V1.0.1)».

---

## 8. Leitura cruzada

| Documento | Conteúdo |
|-----------|-----------|
| [distribution.md](distribution.md) | Monorepo / clone local vs risco de `npm publish` sem `templates/` |
| [lessons-learned.md](lessons-learned.md) | Heurísticas herdadas do project-factory |
| [adoption-playbook-project-factory.md](adoption-playbook-project-factory.md) | Playbook do gerador **backend** (doctor, inspect, upgrade dry-run) |
