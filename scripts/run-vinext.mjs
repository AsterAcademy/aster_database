import { spawn } from "node:child_process";
import { join } from "node:path";
import process from "node:process";

const cli = join(process.cwd(), "node_modules", "vinext", "dist", "cli.js");
const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: {
    ...process.env,
    WRANGLER_LOG_PATH: ".wrangler/wrangler.log",
  },
});

const terminate = () => {
  if (!child.killed) child.kill("SIGTERM");
};

process.on("SIGINT", terminate);
process.on("SIGTERM", terminate);

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
