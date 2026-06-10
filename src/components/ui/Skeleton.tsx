import { cn } from "@/lib/utils";

export interface SkeletonProps {
  className?: string;
}

/** Animated placeholder used while data is loading. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-surface-overlay",
        className,
      )}
      aria-hidden="true"
    />
  );
}
