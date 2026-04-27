# Frontend Core Contract — cliente do template `web-react-vite`

Documentação **normativa** para o código gerado pelo **Frontend Factory** que consome APIs do **project-factory** (`api-node-express`).  
Complementa o [Web Core Contract](./web-core-contract.md) do servidor: aqui define-se apenas o que o **browser** precisa respeitar ao interpretar pedidos e respostas.

**Público:** revisão de PRs no template, alinhamento com o gerador, equipas que integram SPA com a API gerada.

---

## 1. Âmbito (V1)

- Cliente HTTP baseado em **`fetch`** (`src/shared/api/httpClient.ts`).
- **Sem** TanStack Query, **sem** SDK OpenAPI gerado, **sem** camada de “domain errors” enterprise.
- Variáveis de ambiente expostas ao browser validadas em **`src/shared/env`** (Zod).

---

## 2. Envelope de **erro** (alinhamento obrigatório)

Igual ao servidor ([Web Core Contract §5](./web-core-contract.md)):

```json
{
  "error": {
    "code": "STRING_EM_MAIÚSCULAS_OU_SNAKE",
    "message": "mensagem legível",
    "details": {}
  },
  "meta": {
    "correlationId": "…"
  }
}
```

- **`details`**: opcional; quando não há payload extra, o servidor **não** deve enviar a chave — o cliente aceita ambos.
- Em respostas **`!ok`**, o cliente tenta `JSON.parse` e valida `error` + `meta.correlationId`; caso contrário lança `ApiHttpError` com `body: null`.

---

## 3. Envelope de **sucesso** (alinhamento obrigatório)

Conforme [Web Core Contract §6](./web-core-contract.md):

```json
{
  "data": {},
  "links": {},
  "meta": {}
}
```

- **`links`** e **`meta`** são opcionais no tipo; o cliente não deve assumir presença.
- **`204 No Content`** ou corpo vazio: o cliente devolve `{ data: undefined }` tipado como `T` (uso com cautela).

### 3.1 Rotas operacionais (`/health`, `/ready`)

No **api-node-express** gerado pelo project-factory, **`GET /health`** e **`GET /ready`** são registados ao nível da `app` (ver [Web Core Contract §1](./web-core-contract.md)) e, na prática, **costumam devolver JSON simples** (ex.: estado do processo), **fora** do envelope `{ data, links?, meta? }` usado por `http-resource` nas rotas de negócio.

- **`apiRequest`** exige o campo **`data`** nas respostas **2xx** com corpo JSON (§3). Por isso **não** use `apiRequest` para probes em `/health` / `/ready` se a API devolver corpo sem `data`.
- **Recomendação V1:** use **`fetch` nativo** (ou um helper mínimo local) para liveness/readiness, **ou** chame um endpoint de negócio que já devolva o envelope documentado.

---

## 4. Dois tipos de **400** no servidor

- **`VALIDATION_ERROR`**: corpo / validação de input.
- **`INVALID_QUERY`**: query string (Zod em `validateQuery`).

São semanticamente distintos no backend ([lessons-learned](./lessons-learned.md) §3). O cliente expõe `error.code` em `ApiHttpError.body` — **não** colapsar em UI sem mostrar o código quando o suporte depender disso.

---

## 5. CORS e erros no browser

Respostas **429** e cabeçalhos **CORS** no servidor estão documentadas em [Web Core Contract §4](./web-core-contract.md). O cliente **não** mascara erros de rede ou CORS: tratam-se como falhas de `fetch` ou `ApiHttpError` sem envelope.

---

## 6. Cabeçalhos e autenticação (V1)

- Por defeito o cliente envia **`Accept: application/json`** em `apiRequest`.
- **`Content-Type: application/json`** é enviado **apenas** quando o pedido tem **corpo** (e o método não é `GET` nem `HEAD`); pedidos `GET`/`HEAD` sem corpo **não** incluem `Content-Type`, para reduzir preflight CORS desnecessário no browser.
- **`Authorization`**: não é adicionado automaticamente na V1. Quando existir módulo opcional de auth no Frontend Factory, a costura deve ser **explícita** (como `auth-jwt` no servidor — [Web Core §3](./web-core-contract.md)).

---

## 7. Compatibilidade

Novos campos opcionais em `meta` / `links` **não** devem quebrar o cliente. Remoções ou alterações de forma são **MAJOR** do template (`template.json`).

---

## 8. Leitura cruzada

| Documento | Conteúdo |
|-----------|-----------|
| [web-core-contract.md](./web-core-contract.md) | Contrato HTTP normativo do `api-node-express` |
| [lessons-learned.md](./lessons-learned.md) | Heurísticas do factory (contrato cedo, drift, honestidade) |
| [versioning-policy.md](./versioning-policy.md) | `generatorVersion` vs `templateVersion` |
