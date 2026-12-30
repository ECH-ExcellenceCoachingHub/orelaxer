import Form from "next/form";
import Link from "next/link";
import { UiIcon } from "@/components/orx";
import { mallText } from "@/lib/mall/text";
import { BasketLink } from "./BasketLink";

/**
 * The Mall's own bar under the site header: name, search and basket.
 * Shoppers never sign in on the web: orders go to ORELAXER on WhatsApp.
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
          <BasketLink />
        </nav>
      </div>
    </div>
  );
}
