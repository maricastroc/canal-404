export function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function embeddedFonts(variables: string[]) {
  const names = new Map<string, string>();
  for (const variable of variables) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    if (value) names.set(value.split(",")[0].trim().replace(/['"]/g, ""), `${variable}:${value}`);
  }
  const faces: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      if (!names.has(rule.style.getPropertyValue("font-family").trim().replace(/['"]/g, ""))) continue;
      const match = /url\(["']?([^"')]+)["']?\)/.exec(rule.style.getPropertyValue("src"));
      if (!match) continue;
      const url = new URL(match[1], sheet.href ?? document.baseURI).href;
      const data = await fetch(url)
        .then((r) => r.blob())
        .then(blobToDataUrl)
        .catch(() => null);
      if (data) faces.push(rule.cssText.replace(match[0], `url("${data}")`));
    }
  }
  return `<style>svg{${[...names.values()].join(";")}}${faces.join("")}</style>`;
}

const inlined = new Map<string, Promise<string | null>>();

function inline(href: string) {
  let data = inlined.get(href);
  if (!data) {
    data = fetch(href)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => (blob ? blobToDataUrl(blob) : null))
      .catch(() => null);
    inlined.set(href, data);
  }
  return data;
}

export async function svgToPng(svg: SVGSVGElement, size: { width: number; height: number }, fontVariables: string[]) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(size.width));
  copy.setAttribute("height", String(size.height));
  copy.removeAttribute("class");
  const images = Array.from(copy.querySelectorAll("image"));
  await Promise.all(
    images.map(async (image) => {
      const href = image.getAttribute("href") ?? "";
      if (!href || href.startsWith("data:")) return;
      const data = await inline(new URL(href, document.baseURI).href);
      if (data) image.setAttribute("href", data);
    }),
  );
  const fonts = await embeddedFonts(fontVariables);
  const xml = new XMLSerializer().serializeToString(copy).replace(/^(<svg[^>]*>)/, `$1${fonts}`);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(img, 0, 0, size.width, size.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) throw new Error("no image");
  return blob;
}
