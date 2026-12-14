export type Trick = "lob" | "lady" | "kids";

function asked() {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("lab");
}

export function labTricks(): Record<Trick, boolean> {
  const list = asked();
  const on = (trick: Trick) => list === null || list.split(",").includes(trick);
  return { lob: on("lob"), lady: on("lady"), kids: on("kids") };
}
