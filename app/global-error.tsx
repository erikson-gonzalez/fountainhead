"use client";

import "./globals.css";
import { ErrorFallback } from "@/components/error-fallback";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <ErrorFallback onRetry={reset} />
      </body>
    </html>
  );
}
