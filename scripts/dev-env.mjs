import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(__dirname, "..");
const envFile = path.join(repoRoot, ".env.local");

function stripQuotes(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function loadEnvFile() {
  if (!fs.existsSync(envFile)) return {};

  const loaded = {};
  for (const rawLine of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const equalsIndex = line.indexOf("=");
    if (equalsIndex === -1) continue;
    const key = line.slice(0, equalsIndex).trim();
    const value = stripQuotes(line.slice(equalsIndex + 1).trim());
    if (key) loaded[key] = value;
  }
  return loaded;
}

export function getDevEnv(overrides = {}) {
  const fileEnv = loadEnvFile();
  return {
    ...process.env,
    ...fileEnv,
    ...overrides,
  };
}

export function requireEnv(name, env) {
  if (!env[name]) {
    throw new Error(
      `${name} is required. Add it to .env.local or set it in your shell.`,
    );
  }
}

function getPnpmCommand() {
  return process.platform === "win32" ? "pnpm.cmd" : "pnpm";
}

export function runPnpm(args, env) {
  const child = spawn(getPnpmCommand(), args, {
    cwd: repoRoot,
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });

  child.on("error", (error) => {
    console.error(error);
    process.exit(1);
  });
}

export function spawnPnpm(args, env) {
  return spawn(getPnpmCommand(), args, {
    cwd: repoRoot,
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}
