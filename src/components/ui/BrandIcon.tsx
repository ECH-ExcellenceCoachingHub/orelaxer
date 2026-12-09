import type { IconName } from "@/content/types";

/**
 * ORELAXER line icons (Brand guidelines p.16): 48px grid, 2.5px stroke,
 * rounded caps and joins, no fills. Paths copied from 06_GRAPHIC_ELEMENTS/Icons.
 * Colour follows `currentColor`: use Kivu Blue, Volcanic Ink, white, or Teal for small inline icons.
 */
const paths: Record<IconName, React.ReactNode> = {
  calendar: (<><rect x="8" y="11" width="32" height="29" rx="3" /><path d="M8 19 h32 M16 7 v8 M32 7 v8 M15 27 h4 M22 27 h4 M29 27 h4 M15 33 h4 M22 33 h4" /></>),
  culture: (<><ellipse cx="24" cy="12" rx="12" ry="4" /><path d="M12 12 l3 25 a9 3 0 0 0 18 0 l3-25" /><path d="M14 19 l20 9 M34 19 l-20 9" /></>),
  flight: <path d="M24 6 c2 0 3 2 3 5 v9 l14 8 v4 l-14-4 v8 l4 3 v3 l-7-2 l-7 2 v-3 l4-3 v-8 l-14 4 v-4 l14-8 v-9 c0-3 1-5 3-5 Z" />,
  lake: (<><path d="M12 22 a12 12 0 0 1 24 0" /><path d="M6 28 h36 M11 34 h26 M17 40 h14" /></>),
  location: (<><path d="M24 42 s13-12 13-23 a13 13 0 0 0-26 0 c0 11 13 23 13 23 Z" /><circle cx="24" cy="19" r="4.5" /></>),
  mail: (<><rect x="6" y="11" width="36" height="26" rx="3" /><path d="M7 13 l17 13 l17-13" /></>),
  phone: <path d="M14 7 h7 l3 9 l-5 3 a20 20 0 0 0 10 10 l3-5 l9 3 v7 a4 4 0 0 1-4 4 A31 31 0 0 1 10 11 a4 4 0 0 1 4-4 Z" />,
  planning: <path d="M6 12 l11-4 l14 4 l11-4 v28 l-11 4 l-14-4 l-11 4 Z M17 8 v28 M31 12 v28" />,
  safari: (<><circle cx="15" cy="30" r="8" /><circle cx="33" cy="30" r="8" /><path d="M23 30 h2 M11 22 L15 10 h4 l2 12 M37 22 L33 10 h-4 l-2 12" /></>),
  stay: (<><path d="M6 36 V14 M6 28 h36 v8 M6 36 h36 M42 36 v4 M6 36 v4" /><path d="M20 28 v-6 a3 3 0 0 1 3-3 h14 a5 5 0 0 1 5 5 v4" /><circle cx="13" cy="23" r="3.5" /></>),
  support: (<><path d="M8 12 h32 v20 h-18 l-8 7 v-7 h-6 Z" /><path d="M16 22 h.1 M24 22 h.1 M32 22 h.1" /></>),
  transport: (<><path d="M8 30 l4-11 a3 3 0 0 1 3-2 h18 a3 3 0 0 1 3 2 l4 11 v7 h-32 Z" /><path d="M8 30 h32" /><circle cx="15" cy="37" r="3" /><circle cx="33" cy="37" r="3" /></>),
  trekking: (<><path d="M5 40 L17 17 L23 26 L30 14 L43 40 Z" /><path d="M26 21.5 l4 3 l3.5-2.5" /></>),
  web: (<><circle cx="24" cy="24" r="17" /><path d="M7 24 h34 M24 7 c-8 9-8 25 0 34 c8-9 8-25 0-34" /></>),
};

export function BrandIcon({ name, size = 32, className, title }: { name: IconName; size?: number; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      {paths[name]}
    </svg>
  );
}

/** WhatsApp glyph, used only to identify WhatsApp as a channel. */
export function WhatsAppGlyph({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}
