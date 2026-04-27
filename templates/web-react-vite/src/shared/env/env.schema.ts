import { z } from "zod";

/**
 * Variáveis de ambiente expostas ao browser (prefixo VITE_).
 * Alinhado ao padrão de validação explícita (frontend factory / project-factory).
 */
export const clientEnvSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .optional()
    .transform((v) => (v ?? "").trim())
    .superRefine((val, ctx) => {
      if (val === "") return;
      try {
        const u = new URL(val);
        if (u.protocol !== "http:" && u.protocol !== "https:") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "VITE_API_BASE_URL deve usar http: ou https:",
          });
        }
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "VITE_API_BASE_URL não é uma URL válida",
        });
      }
    }),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
