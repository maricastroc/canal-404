import { app, BrowserWindow, Menu, protocol, session, shell, type MenuItemConstructorOptions } from "electron";
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { proxyApi } from "./api-proxy";
import { loadConfig } from "./config";
import { CookieJar } from "./cookie-jar";
import { registerIpc } from "./ipc";
import { APP_ORIGIN, APP_SCHEME, isAppUrl } from "./origin";
import { serveStatic } from "./static-files";

protocol.registerSchemesAsPrivileged([{ scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);

if (!app.isPackaged && process.env.CANAL404_USER_DATA) app.setPath("userData", process.env.CANAL404_USER_DATA);

if (!app.requestSingleInstanceLock()) app.quit();

const logDir = () => join(app.getPath("userData"), "logs");

function writeLog(kind: string, entry: Record<string, unknown>) {
  try {
    mkdirSync(logDir(), { recursive: true });
    appendFileSync(join(logDir(), "desktop.log"), `${JSON.stringify({ at: new Date().toISOString(), kind, ...entry })}\n`);
  } catch {}
}

function openOutside(url: string) {
  try {
    if (new URL(url).protocol === "https:") void shell.openExternal(url);
  } catch {}
}

function startLocale() {
  return app.getPreferredSystemLanguages().some((tag) => tag.toLowerCase().startsWith("pt")) ? "pt-BR" : "en";
}

function buildMenu(win: BrowserWindow) {
  const toggle = () => win.setFullScreen(!win.isFullScreen());
  const view: MenuItemConstructorOptions[] = [{ label: "Tela cheia", accelerator: process.platform === "darwin" ? "Ctrl+Cmd+F" : "F11", click: toggle }];
  if (!app.isPackaged) view.push({ role: "reload" }, { role: "toggleDevTools" });
  const template: MenuItemConstructorOptions[] = [];
  if (process.platform === "darwin") template.push({ role: "appMenu" });
  template.push({ label: "Exibir", submenu: view });
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    show: false,
    backgroundColor: "#140f26",
    autoHideMenuBar: true,
    title: "Canal 404",
    webPreferences: {
      preload: join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
      autoplayPolicy: "no-user-gesture-required",
      devTools: !app.isPackaged,
    },
  });
  buildMenu(win);
  win.once("ready-to-show", () => win.show());
  win.webContents.on("render-process-gone", (_event, details) => writeLog("renderer-gone", { reason: details.reason, exitCode: details.exitCode }));
  win.webContents.on("unresponsive", () => writeLog("unresponsive", {}));
  void win.loadURL(`${APP_ORIGIN}/${startLocale()}/`);
  return win;
}

app.on("web-contents-created", (_event, contents) => {
  contents.on("will-navigate", (event, url) => {
    if (isAppUrl(url)) return;
    event.preventDefault();
    openOutside(url);
  });
  contents.on("will-redirect", (event, url) => {
    if (!isAppUrl(url)) event.preventDefault();
  });
  contents.on("will-attach-webview", (event) => event.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: "deny" };
  });
});

app.on("child-process-gone", (_event, details) => writeLog("child-gone", { type: details.type, reason: details.reason }));

app.on("second-instance", () => {
  const [win] = BrowserWindow.getAllWindows();
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.on("window-all-closed", () => app.quit());

void app.whenReady().then(() => {
  const config = loadConfig();
  const jar = new CookieJar(join(app.getPath("userData"), "player.bin"));
  const client = `desktop/${app.getVersion()}/${process.platform}`;
  const ses = session.defaultSession;
  ses.webRequest.onBeforeRequest({ urls: ["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"] }, (details, callback) => {
    writeLog("blocked", { url: details.url.slice(0, 200) });
    callback({ cancel: true });
  });
  ses.setPermissionRequestHandler((contents, permission, callback) => callback(permission === "fullscreen" && isAppUrl(contents.getURL())));
  ses.setPermissionCheckHandler((_contents, permission, origin) => permission === "fullscreen" && isAppUrl(origin));
  ses.protocol.handle(APP_SCHEME, (request) => {
    const url = new URL(request.url);
    if (url.host !== new URL(APP_ORIGIN).host) return new Response("Not found", { status: 404 });
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return proxyApi(request, config.apiOrigin, jar, client, (entry) => writeLog("api", entry));
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    return serveStatic(url, config.webRoot);
  });
  registerIpc((entry) => {
    if (!entry.accepted) writeLog("ipc-rejected", entry);
  });
  writeLog("start", { version: app.getVersion(), api: config.apiOrigin ?? "none", packaged: app.isPackaged });
  createWindow();
});
