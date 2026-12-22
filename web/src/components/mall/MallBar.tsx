import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { UiIcon } from "@/components/orx";
import { getBasket, getMe } from "@/lib/mall/account";
import { fill, mallText } from "@/lib/mall/text";

/**
 * The Mall's own bar under the site header: name, search, orders and basket.
 * The account and basket parts depend on the session, so they stream in.
 */
export function MallBar() {
  const t = mallText();
  return (
    <div className="sticky top-[var(--header-h)] z-30 border-b border-hairline bg-card">
      <div className="container-x flex flex-wrap items-center gap-x-3 gap-y-3 py-3 md:gap-x-6">
        <Link href="/shop" className="text-subtitle font-semibold text-fg">
          {t.name}
        </Link>
        <Form action="/shop" role="search" className="order-last flex w-full min-w-0 items-center gap-2 md:order-none md:w-auto md:flex-1">
          <label htmlFor="mall-search" className="sr-only">
            {t.nav.search}
          </label>
          <div className="relative flex-1">
            <UiIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-fg-muted" />
            <input
              id="mall-search"
              name="q"
              type="search"
              placeholder={t.nav.searchPlaceholder}
              className="min-h-touch w-full rounded-full border border-control-border bg-page py-2 pr-4 pl-10 text-body text-fg placeholder:text-fg-muted focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
            />
          </div>
          <button type="submit" className="sr-only">
            {t.nav.searchButton}
          </button>
        </Form>
        <nav aria-label={t.name} className="ml-auto flex items-center gap-1">
          <Link
            href="/weekly-basket"
            className="inline-flex min-h-touch items-center gap-1.5 rounded-full px-3 text-body-small font-semibold text-action hover:bg-info-tint"
          >
            <UiIcon name="repeat" className="size-4" />
            <span className="hidden sm:inline">{t.nav.weekly}</span>
            <span className="sr-only sm:hidden">{t.nav.weekly}</span>
          </Link>
          <Suspense fallback={<AccountLinkView signedIn={false} />}>
            <AccountLink />
          </Suspense>
          <Suspense fallback={<BasketLinkView count={0} />}>
            <BasketLink />
          </Suspense>
        </nav>
      </div>
    </div>
  );
}

async function AccountLink() {
  const me = await getMe().catch(() => null);
  return <AccountLinkView signedIn={!!me} />;
}

function AccountLinkView({ signedIn }: { signedIn: boolean }) {
  const t = mallText().nav;
  return (
    <Link
      href={signedIn ? "/orders" : "/sign-in"}
      className="inline-flex min-h-touch items-center rounded-full px-3 text-body-small font-semibold text-action hover:bg-info-tint"
    >
      {signedIn ? t.orders : t.signIn}
    </Link>
  );
}

async function BasketLink() {
  const basket = await getBasket().catch(() => null);
  return <BasketLinkView count={basket?.itemCount ?? 0} />;
}

function BasketLinkView({ count }: { count: number }) {
  const t = mallText().nav;
  return (
    <Link
      href="/basket"
      aria-label={fill(t.basketCount, { count })}
      className="relative inline-flex min-h-touch items-center gap-2 rounded-full bg-action px-3 text-button sm:px-4 text-fg-inverse hover:bg-action-pressed"
    >
      <UiIcon name="basket" className="size-5" />
      <span aria-hidden="true" className="hidden sm:inline">
        {t.basket}
      </span>
      <span aria-hidden="true" className="min-w-6 rounded-full bg-card px-1.5 text-center text-caption font-semibold text-action tabular-nums">
        {count}
      </span>
    </Link>
  );
}
