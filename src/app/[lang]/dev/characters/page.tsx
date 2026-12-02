import { notFound } from "next/navigation";
import { CharacterCatalog } from "@/characters/catalog/CharacterCatalog";

export const metadata = { title: "Catálogo de personagens", robots: { index: false, follow: false } };

export default function CharacterCatalogPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <CharacterCatalog />;
}
