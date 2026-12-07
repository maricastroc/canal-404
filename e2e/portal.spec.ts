import { expect, test } from "./fixtures";

const SECTIONS = [
  { link: "Jogos", heading: "Catálogo de jogos", path: "/games" },
  { link: "Recordes", heading: "Fliperama de recordes", path: "/records" },
  { link: "Personagens", heading: "Personagens do canal", path: "/characters" },
  { link: "Extras", heading: "Extras", path: "/extras" },
  { link: "Sobre", heading: "Sobre o canal", path: "/about" },
];

test("opens the broadcast room and every section from the top navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Abrir a caixa de pizza" })).toBeVisible();
  await page.goto("/games");
  const nav = page.getByRole("navigation", { name: "Principal" });
  for (const section of SECTIONS) {
    await nav.getByRole("link", { name: section.link, exact: true }).click();
    await expect(page).toHaveURL(section.path);
    await expect(page.getByRole("heading", { level: 1, name: section.heading })).toBeVisible();
  }
});

test("keeps secrets and achievements after a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir a caixa de pizza" }).press("Enter");
  await expect(page.getByText("Pizza Arqueológica")).toBeVisible();
  await page.goto("/extras");
  await expect(page.getByRole("progressbar", { name: "Segredos encontrados" })).toHaveAttribute("aria-valuenow", "1");
  await page.reload();
  await expect(page.getByRole("progressbar", { name: "Segredos encontrados" })).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("progressbar", { name: "Conquistas" })).toHaveAttribute("aria-valuenow", "1");
});

const RATINGS = {
  from: "2026-11-15",
  cutover: "2026-12-07",
  updatedAt: "2026-12-07T23:00:00.000Z",
  methodology: "https://github.com/maricastroc/canal-404/blob/main/docs/metrics.md",
  totals: { visitors: 347, players: 81, starts: 233, finishes: 160, conversion: 0.233 },
  games: [{ game: "downhill-derby", players: 27, starts: 47, finishes: 32 }],
  daily: [{ day: "2026-12-07", source: "site", visitors: 120, newVisitors: 110, players: 14, newPlayers: 12, starts: 40, finishes: 31 }],
};

test("shows the channel ratings from the public numbers and survives them being down", async ({ page, problems }) => {
  problems.allow(/\/api\/metrics/);
  problems.allow(/status of 503/);
  let up = true;
  await page.route("**/api/metrics", (route) => (up ? route.fulfill({ json: RATINGS }) : route.fulfill({ status: 503, json: {} })));
  await page.goto("/about");
  await page.getByRole("navigation", { name: "Rodapé" }).getByRole("link", { name: "Audiência" }).click();
  await expect(page).toHaveURL("/audience");
  await expect(page.getByRole("heading", { level: 1, name: "Audiência do canal" })).toBeVisible();
  const room = page.getByRole("region", { name: "Sala de controle com os números da audiência" });
  await expect(room).toContainText("347");
  await expect(room).toContainText("69%");
  await expect(page.getByRole("radio", { checked: true })).toHaveAccessibleName(/14 jogadores, 40 partidas, 120 visitantes/);
  up = false;
  await page.reload();
  await expect(room).toContainText("Problemas técnicos");
  await expect(page.getByRole("heading", { name: "Como o canal conta" })).toBeVisible();
});
