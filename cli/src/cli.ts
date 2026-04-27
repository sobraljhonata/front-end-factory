#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createProject } from "./createProject.js";
import { parseCreateArgs } from "./parseCreateArgs.js";

function readGeneratorVersion(): string {
  const pkgPath = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "package.json",
  );
  const raw = fs.readFileSync(pkgPath, "utf8");
  const json = JSON.parse(raw) as { version?: string };
  if (!json.version) throw new Error("cli/package.json sem version.");
  return json.version;
}

function printHelp(): void {
  process.stdout.write(`frontend-factory — V1.0.1 (create apenas)

Uso:
  frontend-factory create <destino> [opções]

Opções:
  --yes                Modo não interactivo (exige --package-name)
  --package-name <nm>  Nome npm do projeto gerado
  --title <string>     Título humano (HTML/README); default derivado do nome
  --debug              Logs adicionais no stderr
  -h, --help           Esta ajuda

Exemplo:
  frontend-factory create ./meu-app --yes --package-name meu-app --title "Meu App"
`);
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  let parsed: ReturnType<typeof parseCreateArgs>;
  try {
    parsed = parseCreateArgs(argv);
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    process.exit(1);
    return;
  }

  if (parsed.help || argv.length === 0) {
    printHelp();
    process.exit(parsed.help || argv.length === 0 ? 0 : 0);
    return;
  }

  if (!parsed.command || !parsed.dest) {
    process.stderr.write(
      "Comando inválido. Use: frontend-factory create <destino>\n" +
        "Ver ajuda: frontend-factory --help\n",
    );
    process.exit(1);
    return;
  }

  try {
    await createProject(
      {
        dest: parsed.dest,
        yes: parsed.yes,
        packageName: parsed.packageName,
        title: parsed.title,
        debug: parsed.debug,
      },
      readGeneratorVersion(),
    );
    process.stdout.write(
      `Projeto criado em ${path.resolve(parsed.dest)}\n`,
    );
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    process.exit(1);
  }
}

await main();
