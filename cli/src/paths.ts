import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Resolve repository template directory from compiled CLI (`cli/dist/`).
 */
export function getTemplateRoot(templateId: string): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "..", "..", "templates", templateId);
}
