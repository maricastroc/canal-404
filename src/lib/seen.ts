export function pageSeen() {
  const page = document as Document & { prerendering?: boolean };
  return !page.prerendering && document.visibilityState === "visible";
}

export function whenSeen(run: () => void) {
  if (pageSeen()) {
    run();
    return () => {};
  }
  const stop = () => {
    document.removeEventListener("visibilitychange", check);
    document.removeEventListener("prerenderingchange", check);
    window.removeEventListener("pointerdown", seen, { capture: true });
  };
  const seen = () => {
    stop();
    run();
  };
  const check = () => {
    if (pageSeen()) seen();
  };
  document.addEventListener("visibilitychange", check);
  document.addEventListener("prerenderingchange", check);
  window.addEventListener("pointerdown", seen, { capture: true });
  return stop;
}
