# India Forms

Small JavaScript helpers for Indian business forms. Check a GSTIN, PAN, IFSC, PIN code or mobile number, show rupees in lakhs and crores, write an amount in words, and split GST.

No dependencies. Works in the browser and in Node.js 18 or later. TypeScript types are included.

## Install

```bash
npm install github:zidiodev/india-forms
```

## Use

```js
import { checkGstin, formatRupees, normaliseMobile, rupeesInWords, splitGst } from 'india-forms';

checkGstin('27AAPFU0939F1ZV');
// { valid: true, gstin: '27AAPFU0939F1ZV', state: 'Maharashtra', pan: 'AAPFU0939F', holder: 'Firm or LLP' }

checkGstin('27AAPFU0939F1ZW');
// { valid: false, reason: 'check-digit' }

formatRupees(1234567.5);
// '₹12,34,567.50'

rupeesInWords(150000);
// 'One lakh fifty thousand rupees only'

normaliseMobile('098765 43210');
// '+919876543210'

splitGst(1000, 18);
// { base: 1000, cgst: 90, sgst: 90, igst: 0, tax: 180, total: 1180 }

splitGst(1180, 18, { inclusive: true, sameState: false });
// { base: 1000, cgst: 0, sgst: 0, igst: 180, tax: 180, total: 1180 }
```

## What each function does

| Function | What it does |
| --- | --- |
| `checkGstin(value)` | Checks the format, state code, PAN and check digit of a regular GSTIN |
| `gstinCheckDigit(first14)` | Works out the last character of a GSTIN |
| `checkPan(value)` | Checks the format of a PAN and reads the holder type |
| `isIfsc(value)` | Checks the format of a bank IFSC |
| `isPinCode(value)` | Checks the format of a 6-digit PIN code |
| `normaliseMobile(value)` | Returns `+91XXXXXXXXXX`, or `null` |
| `formatRupees(amount, options)` | Groups digits in lakhs and crores |
| `rupeesInWords(amount)` | Writes an amount the way invoices and cheques do |
| `splitGst(amount, rate, options)` | Splits tax into CGST and SGST, or IGST |

## What it does not do

These checks catch typing mistakes. They do not prove that a number is registered or active, so confirm important ones on the official GST, Income Tax or bank sites. `checkGstin` covers regular taxpayers, not special types such as TDS, TCS or UN body numbers. You choose the GST rate.

## Test

```bash
npm test
```

## Who made this

Built by [Zidio Development](https://zidio.in), a software company in Bengaluru. Found a problem? Open an issue or write to [hello@zidio.in](mailto:hello@zidio.in).

MIT licence.
