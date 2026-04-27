import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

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

const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: "utf8",
    stdio: opts.silent ? "pipe" : "inherit",
    cwd: opts.cwd ?? root,
    env: { ...process.env, ...opts.env },
  });
  if (r.status !== 0) {
    if (opts.silent && r.stdout) process.stderr.write(r.stdout);
    if (opts.silent && r.stderr) process.stderr.write(r.stderr);
    process.exit(r.status ?? 1);
  }
  return r;
}

function assertFrontendFactoryMetadata(outDir) {
  const raw = readFileSync(join(outDir, ".frontend-factory.json"), "utf8");
  const meta = JSON.parse(raw);
  if (meta.generator !== "frontend-factory") {
    console.error("[smoke] fail: .frontend-factory.json generator inesperado", meta.generator);
    process.exit(1);
  }
  if (meta.template !== "web-react-vite") {
    console.error("[smoke] fail: template inesperado", meta.template);
    process.exit(1);
  }
  if (typeof meta.templateVersion !== "string" || !/^\d+\.\d+\.\d+/.test(meta.templateVersion)) {
    console.error("[smoke] fail: templateVersion inválido", meta.templateVersion);
    process.exit(1);
  }
  if (typeof meta.generatorVersion !== "string" || !meta.generatorVersion.length) {
    console.error("[smoke] fail: generatorVersion em falta");
    process.exit(1);
  }
  if (typeof meta.generatedAt !== "string" || Number.isNaN(Date.parse(meta.generatedAt))) {
    console.error("[smoke] fail: generatedAt inválido", meta.generatedAt);
    process.exit(1);
  }
  console.log("[smoke] .frontend-factory.json ok");
}

function collectPlaceholderHits(dir, hits = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules") continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      collectPlaceholderHits(p, hits);
      continue;
    }
    const dot = name.lastIndexOf(".");
    const ext = dot >= 0 ? name.slice(dot).toLowerCase() : "";
    if (!TEXT_EXT.has(ext)) continue;
    const content = readFileSync(p, "utf8");
    if (PLACEHOLDER_RE.test(content)) {
      hits.push(p);
    }
  }
  return hits;
}

function assertNoPlaceholders(outDir) {
  const hits = collectPlaceholderHits(outDir);
  if (hits.length > 0) {
    console.error("[smoke] fail: placeholders não resolvidos em:\n", hits.join("\n"));
    process.exit(1);
  }
  console.log("[smoke] sem placeholders {{...}} ok");
}

console.log("[smoke] build cli");
run("npm", ["run", "build:cli"], { cwd: root });

const outDir = mkdtempSync(join(tmpdir(), ".tmp-smoke-"));
const pkgName = "smoke-generated-app";
const cliEntry = join(root, "cli", "dist", "cli.js");

console.log("[smoke] create", outDir);
run(process.execPath, [cliEntry, "create", outDir, "--yes", "--package-name", pkgName, "--title", "Smoke App"], {
  cwd: root,
});

assertFrontendFactoryMetadata(outDir);
assertNoPlaceholders(outDir);

console.log("[smoke] npm install");
run("npm", ["install", "--no-fund", "--no-audit"], { cwd: outDir });

console.log("[smoke] npm run check");
run("npm", ["run", "check"], { cwd: outDir });

console.log("[smoke] npm run build");
run("npm", ["run", "build"], { cwd: outDir });

try {
  rmSync(outDir, { recursive: true, force: true });
} catch {
  // ignore cleanup errors on CI
}

console.log("[smoke] ok");
