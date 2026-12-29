"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MaharaniMascot } from "@/components/mascot/maharani-mascot";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="h-36 w-36">
        <MaharaniMascot variant="sad" />
      </div>
      <h1 className="mt-4 font-display text-2xl font-extrabold text-ink-900">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-ink-500" role="alert">
        We couldn&apos;t load this page. Please try again.
      </p>
      <Button onClick={reset} className="mt-6">
        Try again
      </Button>
    </div>
  );
}
