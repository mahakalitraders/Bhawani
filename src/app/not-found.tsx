import Link from "next/link";
import { ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { MaharaniMascot } from "@/components/mascot/maharani-mascot";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
      <div className="h-36 w-36">
        <MaharaniMascot variant="searching" />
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
