import { Spinner } from "@/components/ui/spinner";

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center pt-32">
      <Spinner className="size-8 text-primary" />
    </div>
  );
}
