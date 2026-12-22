"use client";

import { Button, EmptyState } from "@/components/orx";
import { mallText } from "@/lib/mall/text";

/** The API is down or answered with an error: say so and offer a retry. */
export default function MallError({ retry }: { error: Error; retry: () => void }) {
  const t = mallText().shop;
  return (
    <EmptyState icon="alert" title={t.unavailableTitle} action={<Button onClick={() => retry()}>{t.retry}</Button>}>
      {t.unavailableHint}
    </EmptyState>
  );
}
