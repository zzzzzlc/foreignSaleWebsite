import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const cwd = process.cwd();
const port = Number(process.argv[2] ?? process.env.PORT ?? 3000);

if (!Number.isFinite(port) || port <= 0) {
  console.error("Invalid port. Usage: node scripts/stop-dev.mjs <port>");
  process.exit(1);
}

const pidPath = resolve(cwd, `devserver-${port}.pid`);

if (!existsSync(pidPath)) {
  console.error(`PID file not found: ${pidPath}`);
  process.exit(1);
}

const pid = Number(readFileSync(pidPath, "utf8").trim());
if (!Number.isFinite(pid) || pid <= 0) {
  console.error(`Invalid PID in ${pidPath}`);
  process.exit(1);
}

try {
  if (process.platform === "win32") {
    const result = spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" });
    if (result.status !== 0) {
      // Fallback: try a direct kill, which may succeed even if taskkill fails.
      process.kill(pid);
    }
  } else {
    process.kill(pid);
  }
  console.log(`Stopped dev server PID ${pid} on port ${port}`);
} catch (error) {
  console.error(`Failed to stop PID ${pid}: ${error?.message ?? String(error)}`);
  process.exit(1);
}
