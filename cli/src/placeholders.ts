import fs from "node:fs/promises";
import path from "node:path";

const TEXT_EXT = new Set([
  ".ts",
  ".tsx",
  ".json",
  ".md",
  ".html",
  ".css",
  ".mjs",
  ".cjs",
  ".txt",
  ".svg",
]);

function isProbablyText(file: string): boolean {
  const ext = path.extname(file).toLowerCase();
  return TEXT_EXT.has(ext);
}

export type PlaceholderValues = {
  PACKAGE_NAME: string;
  TITLE: string;
};

export async function replacePlaceholdersInDir(
  dir: string,
  values: PlaceholderValues,
): Promise<void> {
  async function walk(current: string): Promise<void> {
    const entries = await fs.readdir(current, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(current, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === "node_modules") continue;
        await walk(full);
        continue;
      }
      if (!ent.isFile() || !isProbablyText(full)) continue;
      let content = await fs.readFile(full, "utf8");
      const next = content
        .replaceAll("{{PACKAGE_NAME}}", values.PACKAGE_NAME)
        .replaceAll("{{TITLE}}", values.TITLE);
      if (next !== content) {
        await fs.writeFile(full, next, "utf8");
      }
    }
  }
  await walk(dir);
}

const PLACEHOLDER_RE = /\{\{([A-Z0-9_]+)\}\}/g;

export async function assertNoUnresolvedPlaceholders(dir: string): Promise<void> {
  const bad: string[] = [];

  async function walk(current: string): Promise<void> {
    const entries = await fs.readdir(current, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(current, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === "node_modules") continue;
        await walk(full);
        continue;
      }
      if (!ent.isFile() || !isProbablyText(full)) continue;
      const content = await fs.readFile(full, "utf8");
      const matches = [...content.matchAll(PLACEHOLDER_RE)];
      if (matches.length > 0) {
        const tokens = [...new Set(matches.map((m) => m[0]))];
        bad.push(`${full}: ${tokens.join(", ")}`);
      }
    }
  }

  await walk(dir);

  if (bad.length > 0) {
    throw new Error(
      `Placeholders não resolvidos no projeto gerado:\n${bad.join("\n")}`,
    );
  }
}
