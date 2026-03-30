import { spawn } from "node:child_process";
import { mkdirSync, openSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const cwd = process.cwd();
const port = Number(process.argv[2] ?? process.env.PORT ?? 3000);

if (!Number.isFinite(port) || port <= 0) {
  console.error("Invalid port. Usage: node scripts/start-dev.mjs <port>");
  process.exit(1);
}

const logsDir = resolve(cwd);
mkdirSync(logsDir, { recursive: true });

const outPath = resolve(logsDir, `devserver-${port}.log`);
const errPath = resolve(logsDir, `devserver-${port}.err.log`);
const pidPath = resolve(logsDir, `devserver-${port}.pid`);

const nextBin = resolve(cwd, "node_modules", "next", "dist", "bin", "next");

const shouldAppendLogs = process.env.APPEND_LOGS === "1";
if (!shouldAppendLogs) {
  writeFileSync(outPath, "", "utf8");
  writeFileSync(errPath, "", "utf8");
}

const outFd = openSync(outPath, "a");
const errFd = openSync(errPath, "a");

const child = spawn(
  process.execPath,
  [nextBin, "dev", "-p", String(port)],
  {
    cwd,
    detached: true,
    stdio: ["ignore", outFd, errFd],
    env: { ...process.env, PORT: String(port) },
  },
);

child.unref();
writeFileSync(pidPath, String(child.pid), "utf8");

console.log(`Started Next.js dev server`);
console.log(`- URL: http://localhost:${port}`);
console.log(`- PID: ${child.pid}`);
console.log(`- Logs: ${outPath}`);
console.log(`- Errors: ${errPath}`);
