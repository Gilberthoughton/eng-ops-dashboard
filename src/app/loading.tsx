import { Spinner } from "@/components/ui/Spinner";

/** Route-level loading UI shown during navigation/streaming. */
export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner className="h-8 w-8" label="Loading dashboard" />
    </div>
  );
}
