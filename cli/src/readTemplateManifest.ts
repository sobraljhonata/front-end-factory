import fs from "node:fs/promises";
import path from "node:path";

export type TemplateManifest = {
  id: string;
  version: string;
};

export async function readTemplateManifest(
  templateDir: string,
): Promise<TemplateManifest> {
  const raw = await fs.readFile(
    path.join(templateDir, "template.json"),
    "utf8",
  );
  const json = JSON.parse(raw) as Partial<TemplateManifest>;
  if (!json.id || !json.version) {
    throw new Error("template.json deve conter id e version.");
  }
  return { id: json.id, version: json.version };
}
