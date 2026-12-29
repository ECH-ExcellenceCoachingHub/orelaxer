import { describe, expect, it } from 'vitest';
import { languageOf, pick, pickOptional } from './language.js';

describe('languageOf', () => {
  it('reads Kinyarwanda from the first tag only', () => {
    expect(languageOf('rw')).toBe('rw');
    expect(languageOf('rw-RW,en;q=0.8')).toBe('rw');
    expect(languageOf('en-GB,rw;q=0.5')).toBe('en');
    expect(languageOf('fr')).toBe('en');
    expect(languageOf(undefined)).toBe('en');
    expect(languageOf('')).toBe('en');
  });
});

describe('pick', () => {
  it('uses the Kinyarwanda copy only when asked for and filled in', () => {
    expect(pick('rw', 'Rice', 'Umuceri')).toBe('Umuceri');
    expect(pick('rw', 'Rice', '  ')).toBe('Rice');
    expect(pick('rw', 'Rice', null)).toBe('Rice');
    expect(pick('en', 'Rice', 'Umuceri')).toBe('Rice');
    expect(pickOptional('rw', null, 'Ibisobanuro')).toBe('Ibisobanuro');
    expect(pickOptional('rw', 'About', null)).toBe('About');
  });
});
