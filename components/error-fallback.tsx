import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

interface ErrorFallbackProps {
  title?: string;
  description?: string;
  onRetry: () => void;
}

export function ErrorFallback({
  title = "Something went wrong",
  description = "We hit a wrong note loading this page. Please try again.",
  onRetry,
}: ErrorFallbackProps) {
  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center px-6 py-24">
      <div className="flex flex-col items-center gap-6 text-center max-w-2xl">
        <h1 className="font-display text-2xl md:text-4xl font-bold text-foreground uppercase tracking-[0.2em]">
          {title}
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl max-w-md">{description}</p>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Button size="lg" onClick={onRetry}>
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
