import { describe, expect, it, vi } from "vitest";
import { inAppBrowser } from "@/lib/platform";
import { errorOrigin, isOwnScriptError, reportError, scriptOrigin } from "@/lib/telemetry";

const own = (path: string) => `${window.location.origin}${path}`;

describe("error origin", () => {
  it("tells the site's bundles from everything else", () => {
    expect(scriptOrigin(own("/_next/static/chunks/app.js"))).toBe("self");
    expect(scriptOrigin(own("/play/food-fight"))).toBe("page");
    expect(scriptOrigin("")).toBe("none");
    expect(scriptOrigin("chrome-extension://abc/inject.js")).toBe("chrome-extension");
  });

  it("keeps only the host of another site's script", () => {
    expect(scriptOrigin("https://cloud.umami.is/script.js?id=secret#x")).toBe("cloud.umami.is");
  });

  it("falls back to the stack when the browser gives no file", () => {
    const error = new Error("boom");
    error.stack = `Error: boom\n    at step (${own("/_next/static/chunks/game.js")}:1:200)`;
    expect(errorOrigin("", error)).toBe("self");
  });
});

describe("game crashes", () => {
  it("ends a run only for errors thrown by the site's own bundles", () => {
    expect(isOwnScriptError(own("/_next/static/chunks/game.js"), new Error("x"))).toBe(true);
    expect(isOwnScriptError("", null)).toBe(false);
    expect(isOwnScriptError("https://cloud.umami.is/script.js", new Error("x"))).toBe(false);
    expect(isOwnScriptError(own("/"), new Error("Error invoking postMessage: Java object is gone"))).toBe(false);
  });
});

describe("client_error", () => {
  it("sends coarse context without query strings", () => {
    const send = vi.fn();
    window.umami = { track: send };
    reportError("window", new Error("context check"), { file: "https://cloud.umami.is/script.js?token=abc", line: 3, col: 9 });
    expect(send).toHaveBeenCalledTimes(1);
    const [name, data] = send.mock.calls[0];
    expect(name).toBe("client_error");
    expect(data).toMatchObject({ source: "window", script: "cloud.umami.is", line: 3, col: 9, app: "none", view: "visible" });
    expect(typeof data.age).toBe("number");
    expect(JSON.stringify(data)).not.toContain("abc");
    delete window.umami;
  });
});

describe("in-app browsers", () => {
  it("names the app that opened the page", () => {
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; wv) Instagram 350.0")).toBe("instagram");
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14; wv) [FB_IAB/FB4A;FBAV/450.0;]")).toBe("facebook");
    expect(inAppBrowser("Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36")).toBeNull();
  });
});
