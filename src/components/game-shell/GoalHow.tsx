import { KeyText } from "@/components/ui/KeyText";
import type { GoalHint } from "@/games/types";
import { useTouchScreen } from "@/lib/device";
import { useInputDevice } from "@/lib/input-device";

export function GoalHow({ how, className = "" }: { how: GoalHint; className?: string }) {
  const touch = useTouchScreen();
  const last = useInputDevice();
  const device = last === "pad" ? "pad" : touch ? "touch" : "keys";
  return (
    <span className={`block font-normal ${className}`}>
      <KeyText text={typeof how === "string" ? how : how[device]} />
    </span>
  );
}
