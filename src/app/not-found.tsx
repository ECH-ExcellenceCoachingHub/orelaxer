import Link from "next/link";
import { ReflectionBars } from "@/components/ui/Brand";

export default function NotFound() {
  return (
    <section className="pattern-diamond-sand grid min-h-[80svh] place-items-center pt-[var(--header-h)]">
      <div className="container-x py-20">
        <div className="mx-auto max-w-xl bg-mist/95 px-8 py-12 text-center">
          <ReflectionBars className="mx-auto" />
          <p className="t-label mt-6 text-teal">Page not found</p>
          <h1 className="t-heading mt-5">This path leads off the map.</h1>
          <p className="t-body mt-5 text-stone">The page you were looking for has moved or doesn&rsquo;t exist. Let&rsquo;s get you back on the road.</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary">Back to home</Link>
            <Link href="/discover" className="btn btn-outline">Discover Rwanda</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
