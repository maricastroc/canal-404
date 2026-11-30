import { localized } from "@/i18n/copy";
import type { CartId } from "./sim/carts";

export const CART_NAMES = localized<Record<CartId, string>>({
  "pt-BR": { deco: "Relâmpago de Madeira", lina: "Turbina da Vovó", bruno: "Plano B", mila: "Banheira" },
  en: { deco: "Wooden Lightning", lina: "Grandma's Turbo", bruno: "Plan B", mila: "The Tub" },
});

