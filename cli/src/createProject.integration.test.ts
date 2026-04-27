import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import type { FrontendFactoryMetadata } from "./writeMetadata.js";
import { createProject } from "./createProject.js";

describe("createProject", () => {
  it("gera projeto com metadata e sem placeholders", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ff-cli-test-"));
    try {
      await createProject(
        {
          dest: dir,
          yes: true,
          packageName: "cli-test-app",
          title: "CLI Test App",
          debug: false,
        },
        "0.1.1",
      );

      expect(existsSync(join(dir, "package.json"))).toBe(true);
      expect(existsSync(join(dir, ".frontend-factory.json"))).toBe(true);

      const meta = JSON.parse(
        readFileSync(join(dir, ".frontend-factory.json"), "utf8"),
      ) as FrontendFactoryMetadata;
      expect(meta.generator).toBe("frontend-factory");
      expect(meta.generatorVersion).toBe("0.1.1");
      expect(meta.template).toBe("web-react-vite");
      expect(meta.templateVersion).toBe("1.0.2");
      expect(Date.parse(meta.generatedAt)).not.toBeNaN();

      const pkg = JSON.parse(
        readFileSync(join(dir, "package.json"), "utf8"),
      ) as { name: string };
      expect(pkg.name).toBe("cli-test-app");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
