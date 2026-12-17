import { MISSING_VALUE_TEXT } from './translations';

/**
 * რიცხვებისა და ტექსტის ფორმატირება ქართული ლოკალის (ka-GE) მიხედვით.
 */

const integerFormatter = new Intl.NumberFormat('ka-GE', {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat('ka-GE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const currencyFormatter = new Intl.NumberFormat('ka-GE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInteger(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return MISSING_VALUE_TEXT;
  return integerFormatter.format(num);
}

export function formatDecimal(value, digits = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return MISSING_VALUE_TEXT;
  if (digits === 1) return decimalFormatter.format(num);
  return new Intl.NumberFormat('ka-GE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(num);
}

export function formatLari(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0,00 ₾';
  return `${currencyFormatter.format(num)} ₾`;
}

export function formatTextOrFallback(value) {
  if (value === null || value === undefined) return MISSING_VALUE_TEXT;
  const trimmed = String(value).trim();
  if (!trimmed || trimmed === '-1' || trimmed.toLowerCase() === 'not rated') {
    return MISSING_VALUE_TEXT;
  }
  return trimmed;
}

/**
 * უსაფრთხოდ აშორებს HTML ტეგებს (მაგ. Wikimedia Commons-ის ავტორის ველიდან)
 * dangerouslySetInnerHTML-ის გამოყენების გარეშე.
 */
export function stripHtmlTags(input) {
  if (!input) return '';
  return String(input)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * FuelEconomy-ის მოდელის სახელიდან აშორებს 2WD/4WD/AWD ბოლოსართს NHTSA-ში ძიებისთვის.
 */
export function extractBaseModelForNhtsa(model) {
  if (!model) return '';
  return String(model)
    .replace(/\s+(2WD|4WD|AWD|FWD|RWD)$/i, '')
    .trim();
}
