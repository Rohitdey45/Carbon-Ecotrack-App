import { Leaf } from "lucide-react";

import { cn } from "@/lib/utils";

const sizeMap = {
  sm: "size-9",
  md: "size-12",
  lg: "size-16",
};

type BrandMarkProps = {
  className?: string;
  size?: keyof typeof sizeMap;
};

export function BrandMark({ className, size = "md" }: BrandMarkProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-primary shadow-glow",
        sizeMap[size],
        className,
      )}
      aria-hidden="true"
    >
      <Leaf className="h-1/2 w-1/2" />
    </div>
  );
}
