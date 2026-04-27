import { clientEnvSchema, type ClientEnv } from "@/shared/env/env.schema";

let cached: ClientEnv | null = null;

/**
 * Lê e valida env do cliente (Vite `import.meta.env`).
 * Falha de forma explícita se a configuração for inválida.
 */
export function getEnv(): ClientEnv {
  if (cached) return cached;
  const parsed = clientEnvSchema.safeParse({
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  });
  if (!parsed.success) {
    const msg = parsed.error.errors.map((e) => e.message).join("; ");
    throw new Error(`Configuração de ambiente inválida: ${msg}`);
  }
  cached = parsed.data;
  return parsed.data;
}
