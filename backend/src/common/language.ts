import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

/** Languages the Mall copy can be shown in. English is always complete. */
export type Language = 'en' | 'rw';

/**
 * The customer's language from Accept-Language: Kinyarwanda when the first
 * tag the client asks for is rw (rw, rw-RW), English otherwise.
 */
export function languageOf(header: unknown): Language {
  if (typeof header !== 'string') return 'en';
  const first = header.split(',')[0]?.split(';')[0]?.trim().toLowerCase();
  return first === 'rw' || first?.startsWith('rw-') ? 'rw' : 'en';
}

/** The Kinyarwanda copy when asked for and filled in, otherwise the English. */
export function pick(
  language: Language,
  english: string,
  kinyarwanda: string | null | undefined,
): string {
  return language === 'rw' && kinyarwanda?.trim() ? kinyarwanda : english;
}

export function pickOptional(
  language: Language,
  english: string | null,
  kinyarwanda: string | null | undefined,
): string | null {
  return language === 'rw' && kinyarwanda?.trim() ? kinyarwanda : english;
}

/** Route parameter: the language the client asked for. */
export const Lang = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Language =>
    languageOf(
      ctx.switchToHttp().getRequest<{ headers: Record<string, unknown> }>()
        .headers['accept-language'],
    ),
);
