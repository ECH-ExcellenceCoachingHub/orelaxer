import { maskPhone, mobileNetwork, normalizeRwandaPhone } from './phone.js';

describe('mobileNetwork', () => {
  it.each([
    ['+250788123456', 'mtn'],
    ['+250791234567', 'mtn'],
    ['+250722123456', 'airtel'],
    ['+250731234567', 'airtel'],
  ])('%s is %s', (phone, network) => {
    expect(mobileNetwork(phone)).toBe(network);
  });
});

describe('normalizeRwandaPhone', () => {
  it.each([
    ['0788123456', '+250788123456'],
    ['788123456', '+250788123456'],
    ['250788123456', '+250788123456'],
    ['+250788123456', '+250788123456'],
    ['+250 788 123 456', '+250788123456'],
    ['(078) 812-3456', '+250788123456'],
    ['0722123456', '+250722123456'],
    ['0731234567', '+250731234567'],
    ['0791234567', '+250791234567'],
  ])('accepts %s', (input, expected) => {
    expect(normalizeRwandaPhone(input)).toBe(expected);
  });

  it.each([
    '',
    '0252123456', // landline
    '0748123456', // not a mobile prefix
    '078812345', // too short
    '07881234567', // too long
    '+254788123456', // Kenya
    '07881234ab',
  ])('rejects %s', (input) => {
    expect(normalizeRwandaPhone(input)).toBeNull();
  });
});

describe('maskPhone', () => {
  it('keeps the prefix and last three digits', () => {
    expect(maskPhone('+250788123456')).toBe('+250788***456');
  });
});
