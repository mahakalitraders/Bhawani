import Link from "next/link";
import { SearchX } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <SearchX className="h-7 w-7" aria-hidden />
      </div>
      <h1 className="mt-4 font-display text-2xl font-extrabold text-ink-900">Page not found</h1>
      <p className="mt-2 text-sm text-ink-500">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href={ROUTES.home} className="mt-6">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
