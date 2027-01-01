import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkGstin, checkPan, formatRupees, gstinCheckDigit, isIfsc, isPinCode, normaliseMobile, rupeesInWords, splitGst,
} from './index.js';

test('PAN', () => {
  assert.deepEqual(checkPan('aaapa1234a'), { valid: true, pan: 'AAAPA1234A', holder: 'Individual' });
  assert.equal(checkPan('AAACA1234A').holder, 'Company');
  assert.equal(checkPan('AAAXA1234A').reason, 'holder-type');
  assert.equal(checkPan('AAAPA123A').reason, 'format');
  assert.equal(checkPan(null).valid, false);
});

test('GSTIN', () => {
  const good = checkGstin('27 AAPFU0939F 1ZV');
  assert.equal(good.valid, true);
  assert.equal(good.state, 'Maharashtra');
  assert.equal(good.pan, 'AAPFU0939F');
  assert.equal(checkGstin('27AAPFU0939F1ZW').reason, 'check-digit');
  assert.equal(checkGstin('99AAPFU0939F1ZV').reason, 'state-code');
  assert.equal(checkGstin('27AAPFU0939F0ZV').reason, 'format');
  assert.equal(gstinCheckDigit('27AAPFU0939F1Z'), 'V');
  assert.throws(() => gstinCheckDigit('27'), TypeError);
});

test('every single wrong character in a GSTIN is caught', () => {
  const real = '27AAPFU0939F1ZV';
  const all = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < real.length; i += 1) {
    for (const c of all) {
      if (c !== real[i]) assert.equal(checkGstin(real.slice(0, i) + c + real.slice(i + 1)).valid, false);
    }
  }
});

test('IFSC, PIN code and mobile', () => {
  assert.equal(isIfsc('abcd0123456'), true);
  assert.equal(isIfsc('ABCD1123456'), false);
  assert.equal(isPinCode('560 071'), true);
  assert.equal(isPinCode('060071'), false);
  for (const n of ['9876543210', '09876543210', '+91 98765 43210', '91-9876543210']) {
    assert.equal(normaliseMobile(n), '+919876543210');
  }
  for (const n of ['1234567890', '987654321', '', undefined]) assert.equal(normaliseMobile(n), null);
});

test('rupees', () => {
  const cases = [[0, '₹0'], [999, '₹999'], [1000, '₹1,000'], [100000, '₹1,00,000'], [1234567.5, '₹12,34,567.50'],
    [1000000000, '₹1,00,00,00,000'], [-2500, '-₹2,500'], [1.005, '₹1.01']];
  for (const [n, text] of cases) assert.equal(formatRupees(n), text);
  assert.equal(formatRupees(1000, { paise: 'always', symbol: 'Rs ' }), 'Rs 1,000.00');
  assert.equal(formatRupees(999.6, { paise: 'never' }), '₹1,000');
  assert.equal(formatRupees(-0.2, { paise: 'never' }), '₹0');
  assert.throws(() => formatRupees('12'), TypeError);
  assert.throws(() => formatRupees(Infinity), TypeError);
  assert.throws(() => formatRupees(1e20), RangeError);
});

test('words', () => {
  const cases = [[0, 'Zero rupees only'], [1, 'One rupee only'], [21, 'Twenty-one rupees only'],
    [150000, 'One lakh fifty thousand rupees only'], [0.5, 'Fifty paise only'],
    [12345678.9, 'One crore twenty-three lakh forty-five thousand six hundred seventy-eight rupees and ninety paise only'],
    [100000000000, 'Ten thousand crore rupees only'], [-5, 'Minus five rupees only']];
  for (const [n, text] of cases) assert.equal(rupeesInWords(n), text);
});

test('GST', () => {
  assert.deepEqual(splitGst(1000, 18), { base: 1000, cgst: 90, sgst: 90, igst: 0, tax: 180, total: 1180 });
  assert.deepEqual(splitGst(1000, 18, { sameState: false }), { base: 1000, cgst: 0, sgst: 0, igst: 180, tax: 180, total: 1180 });
  assert.deepEqual(splitGst(1180, 18, { inclusive: true }), { base: 1000, cgst: 90, sgst: 90, igst: 0, tax: 180, total: 1180 });
  assert.throws(() => splitGst(100, -1), RangeError);
  assert.throws(() => splitGst(-100, 18), RangeError);
});

test('an inclusive amount always adds back to the same total', () => {
  for (let p = 0; p <= 200000; p += 37) {
    for (const rate of [0, 5, 12, 18, 28, 40]) {
      for (const sameState of [true, false]) {
        const r = splitGst(p / 100, rate, { inclusive: true, sameState });
        assert.equal(r.total, p / 100);
        assert.equal(r.cgst, r.sgst);
        assert.equal(Math.round((r.base + r.cgst + r.sgst + r.igst) * 100), p);
      }
    }
  }
});
