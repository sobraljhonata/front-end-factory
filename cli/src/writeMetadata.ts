import fs from "node:fs/promises";
import path from "node:path";

export type FrontendFactoryMetadata = {
  generator: "frontend-factory";
  generatorVersion: string;
  template: string;
  templateVersion: string;
  generatedAt: string;
};

export async function writeFrontendFactoryMetadata(
  destDir: string,
  data: FrontendFactoryMetadata,
): Promise<void> {
  const target = path.join(destDir, ".frontend-factory.json");
  await fs.writeFile(
    target,
    `${JSON.stringify(data, null, 2)}\n`,
    "utf8",
  );
}
