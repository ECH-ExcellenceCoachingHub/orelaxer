import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Button, EmptyState, Skeleton } from "@/components/orx";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { getMe } from "@/lib/mall/account";
import { adminText, fill, localPhone } from "@/lib/mall/text";

const t = adminText();

export const metadata: Metadata = {
  title: { template: `%s | ${t.title}`, default: t.title },
  robots: { index: false, follow: false },
};

/** Admin dashboard shell. Only admin accounts see the sections; the API checks the role again on every call. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-page pt-[var(--header-h)] text-fg">
      <div className="container-x py-6 md:py-10">
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </div>
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  if (!me) return <SignInPrompt next="/admin" title={t.access.signInTitle} hint={t.access.signInHint} />;
  if (me.role !== "admin") {
    return (
      <EmptyState icon="info" title={t.access.deniedTitle} action={<Button href="/shop">{t.access.backToShop}</Button>}>
        {fill(t.access.deniedBody, { who: me.name ?? localPhone(me.phone) })}
      </EmptyState>
    );
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
      <AdminNav
        label={t.nav.label}
        items={[
          { href: "/admin", label: t.nav.overview },
          { href: "/admin/web-orders", label: t.nav.webOrders },
          { href: "/admin/dispatch", label: t.nav.dispatch },
          { href: "/admin/fleet", label: t.nav.fleet },
          { href: "/admin/drivers", label: t.nav.drivers },
          { href: "/admin/products", label: t.nav.products },
          { href: "/admin/categories", label: t.nav.categories },
          { href: "/admin/stores", label: t.nav.stores },
          { href: "/admin/notifications", label: t.nav.notifications },
          { href: "/admin/photos", label: t.nav.photos },
          { href: "/admin/weekly-baskets", label: t.nav.weekly },
          { href: "/admin/zones", label: t.nav.zones },
          { href: "/admin/settings", label: t.nav.settings },
        ]}
      />
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  );
}
