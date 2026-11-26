import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-navy-dark px-4 text-center text-white">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-red sm:text-8xl">404</p>
        <h1 className="mt-4 font-display text-3xl font-extrabold">Page not found</h1>
        <p className="mt-3 text-slate-300">The page you are looking for does not exist or has moved.</p>
        <Link href="/" className="btn-red mt-8">
          <ArrowLeft className="size-4" /> Back to Home
        </Link>
      </div>
    </main>
  );
}
