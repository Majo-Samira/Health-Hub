import { getDevEnv, runPnpm } from "./dev-env.mjs";

const apiPort = process.env.API_PORT || "3001";

const env = getDevEnv({
  PORT: process.env.WEB_PORT || process.env.PORT || "5173",
  BASE_PATH: process.env.BASE_PATH || "/",
  API_PROXY_TARGET:
    process.env.API_PROXY_TARGET || `http://127.0.0.1:${apiPort}`,
});

runPnpm(["--filter", "@workspace/medicore", "run", "dev"], env);
