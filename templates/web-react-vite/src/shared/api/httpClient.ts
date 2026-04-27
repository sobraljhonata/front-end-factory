import type { ApiErrorEnvelope, ApiSuccessEnvelope } from "@/shared/api/apiTypes";
import { ApiHttpError } from "@/shared/api/apiTypes";
import { getEnv } from "@/shared/env/env";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function readJsonBody(res: Response): Promise<unknown | null> {
  const text = await res.text();
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isApiErrorEnvelope(value: unknown): value is ApiErrorEnvelope {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  const err = o.error;
  const meta = o.meta;
  if (!err || typeof err !== "object") return false;
  if (!meta || typeof meta !== "object") return false;
  const e = err as Record<string, unknown>;
  const m = meta as Record<string, unknown>;
  return (
    typeof e.code === "string" &&
    typeof e.message === "string" &&
    typeof m.correlationId === "string"
  );
}

function joinUrl(base: string, path: string): string {
  const normalizedBase = base.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!normalizedBase) return normalizedPath;
  return `${normalizedBase}${normalizedPath}`;
}

function hasRequestBody(body: RequestInit["body"]): boolean {
  return body != null && body !== "";
}

/**
 * `Content-Type: application/json` só quando há corpo — evita preflight CORS
 * desnecessário em GET/HEAD sem payload.
 */
function shouldSetJsonContentType(
  method: string,
  body: RequestInit["body"],
): boolean {
  if (!hasRequestBody(body)) return false;
  const m = method.toUpperCase();
  if (m === "GET" || m === "HEAD") return false;
  if (body instanceof FormData) return false;
  return true;
}

function buildHeaders(
  init: RequestInit & { method?: HttpMethod },
  method: string,
): Headers {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (shouldSetJsonContentType(method, init.body) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

/**
 * Cliente HTTP mínimo para APIs geradas pelo project-factory.
 * Espera envelope de erro/sucesso conforme `frontend-core-contract.md`.
 */
export async function apiRequest<T>(
  path: string,
  init: RequestInit & { method?: HttpMethod } = {},
): Promise<ApiSuccessEnvelope<T>> {
  const { VITE_API_BASE_URL } = getEnv();
  const url = joinUrl(VITE_API_BASE_URL, path);
  const method = init.method ?? "GET";
  const headers = buildHeaders(init, method);

  const res = await fetch(url, {
    ...init,
    method,
    headers,
  });

  const json = await readJsonBody(res);

  if (!res.ok) {
    if (json && isApiErrorEnvelope(json)) {
      throw new ApiHttpError(res.status, json.error.message, json);
    }
    throw new ApiHttpError(
      res.status,
      res.statusText || "Erro HTTP sem envelope JSON",
      null,
    );
  }

  if (res.status === 204 || json === null) {
    return { data: undefined as T };
  }

  if (!json || typeof json !== "object" || !("data" in json)) {
    throw new ApiHttpError(
      res.status,
      "Resposta de sucesso sem campo data (ver web-core-contract)",
      null,
    );
  }

  return json as ApiSuccessEnvelope<T>;
}
