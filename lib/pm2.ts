import { execFile } from "node:child_process";
import { promisify } from "node:util";
const exec = promisify(execFile);
const pm2 = process.env.PM2_BIN || "pm2";
export const BOT_NAME = process.env.BOT_PROCESS_NAME || "vanxone";
export const BOT_DIR = process.env.BOT_DIR || "/home/boxd/vanxone";
export async function runPM2(args: string[]) {
  return exec(pm2, args, { timeout: 15000, maxBuffer: 1024 * 1024, cwd: BOT_DIR });
}
export async function getBotStatus() {
  try {
    const { stdout } = await runPM2(["jlist"]);
    const list = JSON.parse(stdout);
    const p = list.find((x: any) => x.name === BOT_NAME);
    if (!p) return { name: BOT_NAME, status: "not_found", pid: null, uptime: null, memory: 0, cpu: 0, restarts: 0 };
    return {
      name: p.name, status: p.pm2_env?.status || "unknown",
      pid: p.pid || null, uptime: p.pm2_env?.pm_uptime || null,
      memory: p.monit?.memory || 0, cpu: p.monit?.cpu || 0,
      restarts: p.pm2_env?.restart_time || 0
    };
  } catch (e: any) {
    return { name: BOT_NAME, status: "pm2_error", error: e.message, pid: null, uptime: null, memory: 0, cpu: 0, restarts: 0 };
  }
}
