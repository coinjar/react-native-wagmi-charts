import assert from 'node:assert/strict';
import test from 'node:test';

import formatPriceModule from '../lib/commonjs/utils/formatPrice.js';

const { formatPrice } = formatPriceModule;

test('preserves positive price formatting', () => {
  assert.equal(formatPrice({ value: '1234.50' }), '1,234.50');
  assert.equal(formatPrice({ value: '0.000400' }), '0.000400');
});

test('formats negative prices with the same precision as positive values', () => {
  assert.equal(formatPrice({ value: '-1234.50' }), '-1,234.50');
  assert.equal(formatPrice({ value: '-50000.00' }), '-50,000.00');
  assert.equal(formatPrice({ value: '-0.000400' }), '-0.000400');
});

test('preserves significant digits for exponential values', () => {
  assert.equal(formatPrice({ value: '1e-7' }), '0.00000010');
  assert.equal(formatPrice({ value: '', defaultPrice: 1e-7 }), '0.00000010');
});

test('strips all thousands separators from defaultPrice', () => {
  assert.equal(
    formatPrice({ value: '', defaultPrice: '1,234,567.89' }),
    '1,234,567.89'
  );
});
