import { expect, openGame, simTime, stage, test } from "./fixtures";

test("navigates with the menu drawer", async ({ page }) => {
  await page.goto("/games");
  const openMenu = page.getByRole("button", { name: "Abrir menu" });
  const menu = page.getByRole("dialog", { name: "Menu do canal" });
  await expect(async () => {
    if (await openMenu.isVisible()) await openMenu.click();
    await expect(menu).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: simTime(10_000) });
  await menu.getByRole("link", { name: /Personagens/ }).click();
  await expect(page).toHaveURL("/characters");
  await expect(menu).toBeHidden();
});

test("plays a game on a phone", async ({ page }) => {
  const intro = await openGame(page, "food-fight", "Guerra de Lanche");
  const box = await intro.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  await intro.getByRole("button", { name: "Jogar", exact: true }).tap();
  await expect(intro).toBeHidden();
  await expect(stage(page).locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Pausar" }).tap();
  await expect(page.getByRole("dialog", { name: "Jogo pausado" })).toBeVisible();
});
