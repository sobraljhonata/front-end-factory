export type ParsedCreateArgs = {
  command?: "create";
  dest?: string;
  yes: boolean;
  packageName?: string;
  title?: string;
  debug: boolean;
  help: boolean;
};

function takeOptionValue(
  argv: string[],
  flagIndex: number,
  flagLabel: string,
): { value: string; nextIndex: number } {
  const value = argv[flagIndex + 1];
  if (value === undefined || value === "") {
    throw new Error(
      `${flagLabel} requer um valor na linha de comandos (nada foi passado a seguir à flag).`,
    );
  }
  if (value.startsWith("-")) {
    throw new Error(
      `${flagLabel} requer um valor; recebeu-se outra flag (${value}) em vez do valor.`,
    );
  }
  return { value, nextIndex: flagIndex + 1 };
}

/**
 * Parse mínimo para `frontend-factory create` (V1).
 */
export function parseCreateArgs(argv: string[]): ParsedCreateArgs {
  const out: ParsedCreateArgs = { yes: false, debug: false, help: false };
  const rest: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      out.help = true;
      continue;
    }
    if (a === "--yes") {
      out.yes = true;
      continue;
    }
    if (a === "--debug") {
      out.debug = true;
      continue;
    }
    if (a === "--package-name") {
      const { value, nextIndex } = takeOptionValue(argv, i, "--package-name");
      out.packageName = value;
      i = nextIndex;
      continue;
    }
    if (a === "--title") {
      const { value, nextIndex } = takeOptionValue(argv, i, "--title");
      out.title = value;
      i = nextIndex;
      continue;
    }
    if (a.startsWith("-")) {
      throw new Error(`Flag desconhecida: ${a}`);
    }
    rest.push(a);
  }

  if (rest[0] === "create" && rest[1]) {
    out.command = "create";
    out.dest = rest[1];
  }

  return out;
}
