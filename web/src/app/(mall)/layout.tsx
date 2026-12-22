import { MallBar } from "@/components/mall/MallBar";

/** Shell for the Mall: app-style token surfaces under the site header. */
export default function MallLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-page pt-[var(--header-h)] text-fg">
      <MallBar />
      <div className="container-x py-6 md:py-10">{children}</div>
    </div>
  );
}
