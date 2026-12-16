import { Pool } from "pg";
import type { Env } from "./env.ts";

// One small pool per request. Hyperdrive does the real pooling in front of Neon,
// so opening a connection here is cheap and close to the Worker.
export function createPool(env: Env): Pool {
  return new Pool({
    connectionString: env.HYPERDRIVE.connectionString,
    max: 2,
    // Workers forbid sockets that outlive the request.
    idleTimeoutMillis: 0,
  });
}
