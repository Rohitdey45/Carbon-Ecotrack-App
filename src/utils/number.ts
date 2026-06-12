import { clamp } from "@/lib/utils";

export function toSafeRatio(numerator: number, denominator: number) {
  if (denominator === 0) {
    return 0;
  }

  return clamp(numerator / denominator);
}
