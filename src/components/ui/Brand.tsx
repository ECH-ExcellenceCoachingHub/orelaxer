import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Official ORELAXER logo. Uses the outlined master SVGs from 03_LOGO; the
 * lettering is never retyped. The horizontal master includes its own clear
 * space (X = sun-O radius), so no extra padding is required.
 * Minimum width for the horizontal version: 100px (Brand guidelines p.9).
 */
export function Logo({
  variant = "fullcolour",
  width = 168,
  className,
  priority,
}: {
  variant?: "fullcolour" | "reversed" | "white";
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  const w = Math.max(width, 100);
  const h = Math.round((w * 123.96) / 681.21);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- vector master, must not be re-encoded
    <img
      src={`/brand/logo/ORELAXER_Horizontal_${variant}.svg`}
      width={w}
      height={h}
      alt="ORELAXER"
      className={cn("block h-auto select-none", className)}
      style={{ width: w }}
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
    />
  );
}

export function LogoLink({ variant, width, className }: { variant?: "fullcolour" | "reversed" | "white"; width?: number; className?: string }) {
  return (
    <Link href="/" aria-label="ORELAXER, home" className={cn("-mx-3 inline-block", className)}>
      <Logo variant={variant} width={width} priority />
    </Link>
  );
}

/**
 * Reflection bars: three tapering, rounded bars from the sun-O's reflection
 * (graphic language p.15). Used as a section divider, bullet or sign-off.
 */
export function ReflectionBars({ className, animated = false, tone = "teal" }: { className?: string; animated?: boolean; tone?: "teal" | "sand" | "kivu" | "tan" | "mist" }) {
  const colour = { teal: "bg-teal", sand: "bg-sand", kivu: "bg-kivu", tan: "bg-tan", mist: "bg-mist" }[tone];
  const bars = [
    { w: "w-10", d: "0s" },
    { w: "w-7", d: "0.12s" },
    { w: "w-4", d: "0.24s" },
  ];
  return (
    <span className={cn("inline-flex flex-col items-center gap-[3px]", className)} aria-hidden="true">
      {bars.map((b, i) => (
        <span
          key={i}
          className={cn("block h-[3px] rounded-full", b.w, colour, animated && "origin-center")}
          style={animated ? { animation: `bar-in 0.9s var(--ease-calm) ${b.d} both` } : undefined}
        />
      ))}
    </span>
  );
}

/** Horizon rule: a hairline broken by reflection bars at its centre. */
export function HorizonRule({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <div className={cn("flex items-center gap-4", className)} aria-hidden="true">
      <span className={cn("h-px flex-1", tone === "light" ? "bg-line" : "bg-mist/20")} />
      <ReflectionBars tone={tone === "light" ? "teal" : "sand"} />
      <span className={cn("h-px flex-1", tone === "light" ? "bg-line" : "bg-mist/20")} />
    </div>
  );
}

/** Section label: Manrope capitals with wide tracking, preceded by a short horizon bar. */
export function Eyebrow({ children, className, tone = "teal" }: { children: React.ReactNode; className?: string; tone?: "teal" | "sand" | "tan" | "stone" | "mist" }) {
  const colour = { teal: "text-teal", sand: "text-sand", tan: "text-tan", stone: "text-stone", mist: "text-mist/80" }[tone];
  return (
    <p className={cn("t-label flex items-center gap-3", colour, className)}>
      <span className="h-px w-8 bg-current opacity-70" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
