import fs from "node:fs/promises";
import path from "node:path";

/** Copia o template excluindo `template.json` (metadados só na raiz do factory). */
export async function copyTemplate(
  templateDir: string,
  destDir: string,
): Promise<void> {
  await fs.mkdir(destDir, { recursive: true });

  async function walk(src: string, dest: string): Promise<void> {
    const entries = await fs.readdir(src, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.name === "template.json") continue;
      const from = path.join(src, ent.name);
      const to = path.join(dest, ent.name);
      if (ent.isDirectory()) {
        await walk(from, to);
      } else {
        await fs.mkdir(path.dirname(to), { recursive: true });
        await fs.copyFile(from, to);
      }
    }
  }

  await walk(templateDir, destDir);
}
