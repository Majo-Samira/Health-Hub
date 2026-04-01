import { getDevEnv, requireEnv, runPnpm } from "./dev-env.mjs";

const env = getDevEnv();
requireEnv("DATABASE_URL", env);

runPnpm(["--filter", "@workspace/db", "run", "push"], env);
