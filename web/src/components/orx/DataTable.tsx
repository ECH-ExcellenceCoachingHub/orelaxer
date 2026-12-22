import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Column<Row> = {
  key: string;
  header: string;
  align?: "start" | "end";
  /** Hide on narrow screens (the first column always shows). */
  hideBelowTablet?: boolean;
  render: (row: Row) => ReactNode;
};

/** Admin and supplier tables. Scrolls sideways on small screens; numbers align to the end. */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  empty,
  className,
}: {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  empty?: ReactNode;
  className?: string;
}) {
  const cell = (c: Column<Row>) =>
    cn("px-4 py-3", c.align === "end" ? "text-end tabular-nums" : "text-start", c.hideBelowTablet && "hidden tablet:table-cell");
  return (
    <div className={cn("overflow-x-auto rounded-md border border-hairline bg-card", className)}>
      <table className="w-full border-collapse text-body-small text-fg">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-mist-white">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn(cell(c), "text-label font-semibold text-fg-muted uppercase")}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-fg-muted">
                {empty ?? "Nothing to show yet."}
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={rowKey(r)} className="border-t border-hairline hover:bg-mist-white">
                {columns.map((c) => (
                  <td key={c.key} className={cell(c)}>
                    {c.render(r)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
