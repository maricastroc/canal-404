import { safeStorage } from "electron";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

const NAME = "c404_player";
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export class CookieJar {
  private token: string | null = null;

  constructor(private readonly file: string) {
    if (process.platform === "linux" && !safeStorage.isEncryptionAvailable()) safeStorage.setUsePlainTextEncryption(true);
    this.token = this.load();
  }

  header() {
    return this.token ? `${NAME}=${this.token}` : null;
  }

  absorb(setCookies: readonly string[]) {
    for (const line of setCookies) {
      const [pair, ...attributes] = line.split(";");
      const index = pair.indexOf("=");
      if (index < 0 || pair.slice(0, index).trim() !== NAME) continue;
      const value = pair.slice(index + 1).trim();
      const cleared = !value || attributes.some((attribute) => /^\s*max-age\s*=\s*0\s*$/i.test(attribute));
      if (cleared) this.set(null);
      else if (TOKEN.test(value)) this.set(value);
    }
  }

  private set(token: string | null) {
    if (token === this.token) return;
    this.token = token;
    this.save();
  }

  private load() {
    if (!existsSync(this.file) || !safeStorage.isEncryptionAvailable()) return null;
    try {
      const value = safeStorage.decryptString(readFileSync(this.file));
      return TOKEN.test(value) ? value : null;
    } catch {
      return null;
    }
  }

  private save() {
    if (!this.token) {
      rmSync(this.file, { force: true });
      return;
    }
    if (!safeStorage.isEncryptionAvailable()) return;
    const temp = `${this.file}.tmp`;
    writeFileSync(temp, safeStorage.encryptString(this.token), { mode: 0o600 });
    renameSync(temp, this.file);
  }
}
