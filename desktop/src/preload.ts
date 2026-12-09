import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld(
  "canal404Desktop",
  Object.freeze({
    platform: "desktop",
    os: process.platform,
    info: () => ipcRenderer.invoke("app:info"),
    quit: () => ipcRenderer.invoke("app:quit"),
    toggleFullscreen: () => ipcRenderer.invoke("app:toggle-fullscreen"),
  }),
);
