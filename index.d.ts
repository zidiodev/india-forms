export type PanResult =
  | { valid: true; pan: string; holder: string }
  | { valid: false; reason: 'format' | 'holder-type' };

export type GstinResult =
  | { valid: true; gstin: string; state: string; pan: string; holder: string }
  | { valid: false; reason: 'format' | 'state-code' | 'pan' | 'check-digit' };

export interface GstSplit {
  base: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  total: number;
}

export function checkPan(value: string): PanResult;
export function checkGstin(value: string): GstinResult;
export function gstinCheckDigit(first14: string): string;
export function isIfsc(value: string): boolean;
export function isPinCode(value: string): boolean;
export function normaliseMobile(value: string): string | null;
export function formatRupees(
  amount: number,
  options?: { paise?: 'auto' | 'always' | 'never'; symbol?: string },
): string;
export function rupeesInWords(amount: number): string;
export function splitGst(
  amount: number,
  rate: number,
  options?: { sameState?: boolean; inclusive?: boolean },
): GstSplit;
