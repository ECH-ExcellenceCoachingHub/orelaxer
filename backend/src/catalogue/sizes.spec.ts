import { describe, expect, it } from 'vitest';
import { sizeSlug } from '../admin/admin.controller.js';
import type { Category, Product } from '../generated/prisma/client.js';
import { toProductDto } from './catalogue.dto.js';

const category = { slug: 'pantry' } as Category;
function product(over: Partial<Product>): Product {
  return {
    id: 'p',
    slug: 'cooking-oil',
    name: 'Cooking oil',
    nameRw: 'Amavuta yo guteka',
    description: null,
    descriptionRw: null,
    unit: '3 L',
    unitRw: null,
    priceRwf: 8000,
    imageUrl: null,
    active: true,
    inStock: true,
    categoryId: 'c',
    supplierId: 's',
    parentId: null,
    createdAt: new Date(0),
    updatedAt: new Date(0),
    ...over,
  };
}

describe('product sizes', () => {
  it('lists every size on sale, cheapest first, in the chosen language', () => {
    const main = product({});
    const big = product({
      id: 'b',
      slug: 'cooking-oil-5l',
      unit: '5 L',
      unitRw: 'litiro 5',
      priceRwf: 12500,
      parentId: 'p',
    });
    const small = product({
      id: 's',
      slug: 'cooking-oil-1l',
      unit: '1 L',
      priceRwf: 3000,
      parentId: 'p',
      inStock: false,
    });
    const hidden = product({
      id: 'h',
      unit: '20 L',
      priceRwf: 40000,
      parentId: 'p',
      active: false,
    });

    const dto = toProductDto({ ...main, category }, 'rw', [
      main,
      big,
      small,
      hidden,
    ]);
    expect(dto.name).toBe('Amavuta yo guteka');
    expect(dto.sizes.map((s) => [s.unit, s.priceRwf, s.inStock])).toEqual([
      ['1 L', 3000, false],
      ['3 L', 8000, true],
      ['litiro 5', 12500, true],
    ]);
  });

  it('has a single size when there are no others', () => {
    const p = product({});
    expect(toProductDto({ ...p, category }).sizes).toHaveLength(1);
  });

  it('makes short web addresses from sizes', () => {
    expect(sizeSlug('5 L')).toBe('5l');
    expect(sizeSlug('500 g')).toBe('500g');
    expect(sizeSlug('Tray of 30')).toBe('tray-of-30');
    expect(sizeSlug('½ kg')).toBe('1-2kg');
    expect(sizeSlug('!!')).toBe('size');
  });
});
