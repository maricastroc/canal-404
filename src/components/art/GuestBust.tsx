import { FOLK_INFO, FolkBust, type FolkId } from "@/components/characters/ResortFolks";

function isFolk(id: string | undefined): id is FolkId {
  return Boolean(id && id in FOLK_INFO);
}

export function guestCardClass(id: string) {
  if (isFolk(id)) return FOLK_INFO[id].card;
  return "bg-cream";
}

export function GuestBust({ id, className }: { id: string; className?: string }) {
  if (isFolk(id)) return <FolkBust id={id} mood="happy" className={className} clip />;
  return null;
}
