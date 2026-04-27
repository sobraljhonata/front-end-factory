import { describe, expect, it } from "vitest";

import { parseCreateArgs } from "./parseCreateArgs.js";

describe("parseCreateArgs", () => {
  it("aceita --package-name e --title com valores", () => {
    const p = parseCreateArgs([
      "create",
      "./out",
      "--yes",
      "--package-name",
      "meu-app",
      "--title",
      "Meu App",
    ]);
    expect(p.command).toBe("create");
    expect(p.dest).toBe("./out");
    expect(p.yes).toBe(true);
    expect(p.packageName).toBe("meu-app");
    expect(p.title).toBe("Meu App");
  });

  it("rejeita --package-name sem valor", () => {
    expect(() =>
      parseCreateArgs(["create", "./out", "--yes", "--package-name"]),
    ).toThrow(/--package-name requer um valor/);
  });

  it("rejeita --package-name quando o valor é outra flag", () => {
    expect(() =>
      parseCreateArgs([
        "create",
        "./out",
        "--yes",
        "--package-name",
        "--title",
      ]),
    ).toThrow(/--package-name requer um valor/);
  });

  it("rejeita --title sem valor", () => {
    expect(() =>
      parseCreateArgs([
        "create",
        "./out",
        "--yes",
        "--package-name",
        "x",
        "--title",
      ]),
    ).toThrow(/--title requer um valor/);
  });
});
