import { notFound } from "next/navigation";
import { CharacterCatalog } from "@/characters/catalog/CharacterCatalog";

export const metadata = { title: "Catálogo de personagens", robots: { index: false, follow: false } };

export default async function CharacterCatalogPage({ searchParams }: PageProps<"/[lang]/dev/characters">) {
  if (process.env.NODE_ENV === "production") notFound();
  const { p } = await searchParams;
  return <CharacterCatalog initial={typeof p === "string" ? p : undefined} />;
}
