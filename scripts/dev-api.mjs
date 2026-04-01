import { getDevEnv, requireEnv, runPnpm } from "./dev-env.mjs";

const env = getDevEnv({
  PORT: process.env.API_PORT || process.env.PORT || "3001",
  SESSION_SECRET: process.env.SESSION_SECRET || "dev-secret",
  NODE_ENV: process.env.NODE_ENV || "development",
});

requireEnv("DATABASE_URL", env);

runPnpm(["--filter", "@workspace/api-server", "run", "dev"], env);
