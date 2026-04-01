import { getDevEnv, requireEnv, spawnPnpm } from "./dev-env.mjs";

const apiPort = process.env.API_PORT || "3001";
const webPort = process.env.WEB_PORT || "5173";

const apiEnv = getDevEnv({
  PORT: apiPort,
  SESSION_SECRET: process.env.SESSION_SECRET || "dev-secret",
  NODE_ENV: process.env.NODE_ENV || "development",
});
requireEnv("DATABASE_URL", apiEnv);

const webEnv = getDevEnv({
  PORT: webPort,
  BASE_PATH: process.env.BASE_PATH || "/",
  API_PROXY_TARGET:
    process.env.API_PROXY_TARGET || `http://127.0.0.1:${apiPort}`,
});

const children = [
  spawnPnpm(["--filter", "@workspace/api-server", "run", "dev"], apiEnv),
  spawnPnpm(["--filter", "@workspace/medicore", "run", "dev"], webEnv),
];

let exiting = false;

function shutdown(code = 0) {
  if (exiting) return;
  exiting = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

for (const child of children) {
  child.on("exit", (code) => {
    if (!exiting && code && code !== 0) shutdown(code);
  });
  child.on("error", () => shutdown(1));
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
