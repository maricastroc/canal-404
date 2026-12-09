import { app, BrowserWindow, ipcMain, type IpcMainInvokeEvent } from "electron";
import { isAppUrl } from "./origin";

export const CHANNELS = { info: "app:info", quit: "app:quit", fullscreen: "app:toggle-fullscreen" } as const;

export type IpcLog = (entry: { channel: string; accepted: boolean; reason?: string }) => void;

function trusted(event: IpcMainInvokeEvent) {
  const frame = event.senderFrame;
  if (!frame || frame !== event.sender.mainFrame) return "frame";
  if (!isAppUrl(frame.url)) return "origin";
  if (!BrowserWindow.fromWebContents(event.sender)) return "window";
  return null;
}

function handle<T>(channel: string, log: IpcLog, run: (event: IpcMainInvokeEvent) => T) {
  ipcMain.handle(channel, (event, ...args: unknown[]) => {
    const reason = args.length ? "arguments" : trusted(event);
    log({ channel, accepted: !reason, ...(reason ? { reason } : {}) });
    if (reason) throw new Error("rejected");
    return run(event);
  });
}

export function registerIpc(log: IpcLog) {
  handle(CHANNELS.info, log, () => ({ version: app.getVersion(), os: process.platform }));
  handle(CHANNELS.quit, log, () => {
    app.quit();
  });
  handle(CHANNELS.fullscreen, log, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  });
}
