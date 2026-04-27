/**
 * Validação mínima de nome de pacote npm (V1 — sem todas as regras de pub).
 */
export function isValidPackageName(name: string): boolean {
  if (!name || name.length > 214) return false;
  if (name.startsWith(".") || name.includes("..")) return false;

  if (name.startsWith("@")) {
    const slash = name.indexOf("/");
    if (slash <= 1) return false;
    const scope = name.slice(1, slash);
    const rest = name.slice(slash + 1);
    if (!scope || !rest) return false;
    return /^[a-z0-9-]+$/.test(scope) && /^[a-z0-9-]+$/.test(rest);
  }

  return /^[a-z0-9-]+$/.test(name);
}
