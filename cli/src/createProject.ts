import fs from "node:fs/promises";
import path from "node:path";
import readline from "node:readline/promises";

import { copyTemplate } from "./copyTemplate.js";
import { isValidPackageName } from "./packageName.js";
import {
  assertNoUnresolvedPlaceholders,
  replacePlaceholdersInDir,
} from "./placeholders.js";
import { getTemplateRoot } from "./paths.js";
import { readTemplateManifest } from "./readTemplateManifest.js";
import { writeFrontendFactoryMetadata } from "./writeMetadata.js";

const TEMPLATE_ID = "web-react-vite";

export type CreateOptions = {
  dest: string;
  yes: boolean;
  packageName?: string;
  title?: string;
  debug: boolean;
};

export type CliVersionProvider = () => string;

function defaultTitle(packageName: string): string {
  const base = packageName.includes("/")
    ? packageName.split("/")[1] ?? packageName
    : packageName;
  return base
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function promptInteractivePackageAndTitle(
  rl: readline.Interface,
): Promise<{ packageName: string; title: string }> {
  const packageName = (await rl.question("Nome do pacote npm (ex.: meu-app): "))
    .trim();
  if (!isValidPackageName(packageName)) {
    throw new Error(
      "Nome de pacote inválido. Formatos aceites: `meu-app`, `minha-api` ou `@empresa/nome-app` (minúsculas, números e hífens no scope e no nome).",
    );
  }
  const titleDefault = defaultTitle(packageName);
  const titleRaw = await rl.question(`Título da app [${titleDefault}]: `);
  const title = titleRaw.trim() || titleDefault;
  return { packageName, title };
}

export async function createProject(
  opts: CreateOptions,
  generatorVersion: string,
): Promise<void> {
  const dest = path.resolve(opts.dest);

  try {
    const st = await fs.stat(dest);
    if (!st.isDirectory()) {
      throw new Error(`Destino existe e não é pasta: ${dest}`);
    }
    const entries = await fs.readdir(dest);
    if (entries.length > 0) {
      throw new Error(
        `Pasta destino deve estar vazia (ou não existir): ${dest}`,
      );
    }
  } catch (e: unknown) {
    const err = e as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      await fs.mkdir(dest, { recursive: true });
    } else {
      throw e;
    }
  }

  let packageName = opts.packageName?.trim();
  let title = opts.title?.trim();

  if (opts.yes) {
    if (!packageName) {
      throw new Error(
        "Com --yes é obrigatório passar --package-name <nome> (ex.: --package-name meu-app).",
      );
    }
    if (!isValidPackageName(packageName)) {
      throw new Error(
        "Nome de pacote inválido. Use minúsculas, números e hífens (ex.: `meu-app`) ou scoped `@empresa/nome-app`.",
      );
    }
    if (!title) {
      title = defaultTitle(packageName);
    }
  } else {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      const p = await promptInteractivePackageAndTitle(rl);
      packageName = p.packageName;
      title = p.title;
    } finally {
      rl.close();
    }
  }

  const templateDir = getTemplateRoot(TEMPLATE_ID);
  if (opts.debug) {
    process.stderr.write(`[debug] templateDir=${templateDir}\n`);
    process.stderr.write(`[debug] dest=${dest}\n`);
  }

  await copyTemplate(templateDir, dest);
  await replacePlaceholdersInDir(dest, {
    PACKAGE_NAME: packageName!,
    TITLE: title!,
  });
  await assertNoUnresolvedPlaceholders(dest);

  const manifest = await readTemplateManifest(templateDir);
  await writeFrontendFactoryMetadata(dest, {
    generator: "frontend-factory",
    generatorVersion,
    template: manifest.id,
    templateVersion: manifest.version,
    generatedAt: new Date().toISOString(),
  });

  if (opts.debug) {
    process.stderr.write("[debug] geração concluída.\n");
  }
}
