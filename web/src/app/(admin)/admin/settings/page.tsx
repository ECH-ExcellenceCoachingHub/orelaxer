import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Skeleton } from "@/components/orx";
import { getAdminSettings } from "@/lib/mall/account";
import { adminText, fill, formatDateTime } from "@/lib/mall/text";

const t = adminText();

export const metadata: Metadata = { title: t.settings.title };

/** ADM-053 settings. */
export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <SettingsBody />
    </Suspense>
  );
}

async function SettingsBody() {
  const settings = await getAdminSettings();
  if (!settings) return null;
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{t.settings.title}</h1>
        <p className="text-body-small text-fg-muted">{t.settings.intro}</p>
        <p className="text-caption text-fg-muted">{fill(t.settings.updated, { date: formatDateTime(settings.updatedAt) })}</p>
      </header>
      <SettingsForm settings={settings} t={t} />
    </>
  );
}
