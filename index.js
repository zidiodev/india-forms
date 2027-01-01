// India Forms: checks and formatting for Indian business forms.
// No dependencies. Runs in the browser and in Node.js 18 or later.

const clean = (value) => String(value ?? '').trim().toUpperCase().replace(/[\s-]/g, '');

const PAN_TYPES = {
  A: 'Association of persons',
  B: 'Body of individuals',
  C: 'Company',
  F: 'Firm or LLP',
  G: 'Government',
  H: 'Hindu undivided family',
  J: 'Artificial juridical person',
  L: 'Local authority',
  P: 'Individual',
  T: 'Trust',
};

const STATES = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur',
  '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal',
  '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '25': 'Daman and Diu', '26': 'Dadra and Nagar Haveli and Daman and Diu', '27': 'Maharashtra',
  '28': 'Andhra Pradesh (before 2014)', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep',
  '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other territory',
};

/** Checks the format of a PAN and reads the holder type from its 4th letter. */
export function checkPan(value) {
  const pan = clean(value);
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return { valid: false, reason: 'format' };
  const holder = PAN_TYPES[pan[3]];
  return holder ? { valid: true, pan, holder } : { valid: false, reason: 'holder-type' };
}

const BASE36 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Works out the last character of a GSTIN from its first 14. */
export function gstinCheckDigit(first14) {
  const text = clean(first14);
  if (!/^[0-9A-Z]{14}$/.test(text)) throw new TypeError('Pass the first 14 characters of a GSTIN');
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const product = BASE36.indexOf(text[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return BASE36[(36 - (sum % 36)) % 36];
}

/** Checks a regular taxpayer's GSTIN: state code, PAN inside it, and check digit. */
export function checkGstin(value) {
  const gstin = clean(value);
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return { valid: false, reason: 'format' };
  const state = STATES[gstin.slice(0, 2)];
  if (!state) return { valid: false, reason: 'state-code' };
  const pan = checkPan(gstin.slice(2, 12));
  if (!pan.valid) return { valid: false, reason: 'pan' };
  if (gstinCheckDigit(gstin.slice(0, 14)) !== gstin[14]) return { valid: false, reason: 'check-digit' };
  return { valid: true, gstin, state, pan: pan.pan, holder: pan.holder };
}

/** Checks the format of a bank IFSC. */
export const isIfsc = (value) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(clean(value));

/** Checks the format of a 6-digit PIN code. */
export const isPinCode = (value) => /^[1-9][0-9]{5}$/.test(clean(value));

/** Returns an Indian mobile number as +91XXXXXXXXXX, or null if it is not one. */
export function normaliseMobile(value) {
  const match = /^(?:\+?91|0)?([6-9][0-9]{9})$/.exec(String(value ?? '').replace(/[\s().-]/g, ''));
  return match ? `+91${match[1]}` : null;
}

function toPaise(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) throw new TypeError('Amount must be a number');
  const size = Math.abs(amount);
  const paise = Math.round(Number(`${size}e2`));
  if (!Number.isSafeInteger(paise)) throw new RangeError('Amount is too large or too small to handle exactly');
  return amount < 0 ? -paise : paise;
}

function groupIndian(digits) {
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3);
  return rest ? `${rest.replace(/\B(?=([0-9]{2})+$)/g, ',')},${last3}` : last3;
}

/** 1234567.5 becomes ₹12,34,567.50. Whole rupees have no decimals unless you ask for them. */
export function formatRupees(amount, { paise = 'auto', symbol = '₹' } = {}) {
  const total = toPaise(amount);
  const size = Math.abs(total);
  const part = size % 100;
  const showPaise = paise === 'always' || (paise === 'auto' && part > 0);
  const tail = showPaise ? `.${String(part).padStart(2, '0')}` : '';
  const rupees = paise === 'never' ? Math.round(size / 100) : Math.floor(size / 100);
  const sign = total < 0 && (rupees > 0 || showPaise) ? '-' : '';
  return `${sign}${symbol}${groupIndian(String(rupees))}${tail}`;
}

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
  'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join('-');
  for (const [size, name] of [[1e7, 'crore'], [1e5, 'lakh'], [1e3, 'thousand'], [100, 'hundred']]) {
    if (n >= size) return [words(Math.floor(n / size)), name, words(n % size)].filter(Boolean).join(' ');
  }
  return '';
}

/** 150000 becomes "One lakh fifty thousand rupees only", as written on invoices and cheques. */
export function rupeesInWords(amount) {
  const total = toPaise(amount);
  const size = Math.abs(total);
  const rupees = Math.floor(size / 100);
  const paise = size % 100;
  const parts = [];
  if (rupees || !paise) parts.push(`${words(rupees) || 'zero'} ${rupees === 1 ? 'rupee' : 'rupees'}`);
  if (paise) parts.push(`${words(paise)} paise`);
  const text = `${total < 0 ? 'minus ' : ''}${parts.join(' and ')} only`;
  return text[0].toUpperCase() + text.slice(1);
}

/**
 * Splits GST on an amount. Same state gives CGST and SGST, another state gives IGST.
 * Set inclusive to true when the amount already has GST in it.
 */
export function splitGst(amount, rate, { sameState = true, inclusive = false } = {}) {
  if (typeof rate !== 'number' || !(rate >= 0 && rate <= 100)) throw new RangeError('Rate must be from 0 to 100');
  const given = toPaise(amount);
  if (given < 0) throw new RangeError('Amount cannot be negative');
  const money = (paise) => paise / 100;
  let base;
  let half = 0;
  let igst = 0;
  if (inclusive) {
    base = Math.round((given * 100) / (100 + rate));
    if (sameState) {
      // CGST and SGST must be equal, so any odd paisa stays in the base.
      half = Math.floor((given - base) / 2);
      base = given - 2 * half;
    } else {
      igst = given - base;
    }
  } else {
    base = given;
    if (sameState) half = Math.round((base * rate) / 200);
    else igst = Math.round((base * rate) / 100);
  }
  return {
    base: money(base), cgst: money(half), sgst: money(half), igst: money(igst),
    tax: money(2 * half + igst), total: money(base + 2 * half + igst),
  };
}
