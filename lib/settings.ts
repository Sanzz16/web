import fs from "node:fs/promises";
import path from "node:path";
const settingsPath = process.env.BOT_SETTINGS_FILE || path.join(process.env.BOT_DIR || "/home/boxd/vanxone", "settings.js");
const allowed = ["botname", "prefix", "footer", "logChat", "uiMode", "menuLoading", "menuWithAudio"] as const;
type Key = typeof allowed[number];
function parseValue(raw: string): any {
  const v = raw.trim().replace(/,\s*$/, "");
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) return v.slice(1,-1).replace(/\\(['"\\])/g, "$1");
  return null;
}
export async function readSettings() {
  const source = await fs.readFile(settingsPath, "utf8");
  const result: Record<string, any> = {};
  for (const key of allowed) {
    const re = new RegExp(`^\\s*global\\.${key}\\s*=\\s*(.*?)(?:\\s*//.*)?$`, "m");
    const m = source.match(re);
    if (m) result[key] = parseValue(m[1]);
  }
  return result;
}
export async function writeSettings(input: Record<string, unknown>) {
  const entries = Object.entries(input);
  if (!entries.length || entries.some(([k]) => !allowed.includes(k as Key))) throw new Error("Ada pengaturan yang tidak diizinkan");
  let source = await fs.readFile(settingsPath, "utf8");
  for (const [key, value] of entries) {
    if (["logChat","menuLoading","menuWithAudio"].includes(key)) {
      if (typeof value !== "boolean") throw new Error(`${key} harus boolean`);
    } else {
      if (typeof value !== "string" || value.length > 300) throw new Error(`${key} harus teks maksimal 300 karakter`);
      if (key === "prefix" && value.length > 5) throw new Error("Prefix maksimal 5 karakter");
    }
    const encoded = typeof value === "string" ? JSON.stringify(value) : String(value);
    const re = new RegExp(`^(\\s*global\\.${key}\\s*=\\s*)(.*?)(\\s*//.*)?$`, "m");
    if (!re.test(source)) throw new Error(`Pengaturan ${key} tidak ditemukan di settings.js`);
    source = source.replace(re, (_all, before, _old, comment = "") => `${before}${encoded}${comment}`);
  }
  const backup = `${settingsPath}.panel-backup-${Date.now()}`;
  await fs.copyFile(settingsPath, backup);
  await fs.writeFile(settingsPath, source, "utf8");
  return { updated: entries.map(([k]) => k), backup: path.basename(backup) };
}
