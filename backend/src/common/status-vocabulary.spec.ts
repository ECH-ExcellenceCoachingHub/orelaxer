import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  BookingStatus,
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
  RecurringDeliveryStatus,
  RecurringStatus,
  TranslationStatus,
  TripStatus,
} from '../generated/prisma/enums.js';

/**
 * The database status enums must use exactly the ids in the shared status
 * vocabulary that web and Flutter render from. If this fails, change
 * packages/tokens/src/statuses.json and prisma/schema.prisma together.
 */
type Vocabulary = {
  kinds: Record<string, { values: { id: string }[] }>;
};

const vocabulary = JSON.parse(
  readFileSync(
    join(import.meta.dirname, '../../../packages/tokens/src/statuses.json'),
    'utf8',
  ),
) as Vocabulary;

const enums: Record<string, Record<string, string>> = {
  order: OrderStatus,
  payment: PaymentStatus,
  delivery: DeliveryStatus,
  booking: BookingStatus,
  recurring: RecurringStatus,
  'recurring-delivery': RecurringDeliveryStatus,
  trip: TripStatus,
  translation: TranslationStatus,
};

describe('status vocabulary', () => {
  it('has a database enum for every status kind', () => {
    expect(Object.keys(enums).sort()).toEqual(
      Object.keys(vocabulary.kinds).sort(),
    );
  });

  it.each(Object.keys(enums))('%s enum matches statuses.json', (kind) => {
    const ids = vocabulary.kinds[kind].values.map((v) => v.id);
    expect(Object.values(enums[kind])).toEqual(ids);
  });
});
