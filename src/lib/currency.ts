/**
 * Formats a number as Philippine Peso currency
 * @param amount - The numeric amount to format
 * @returns Formatted currency string with ₱ symbol
 */
export function formatCurrency(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`
}

/**
 * Parses a currency string and returns the numeric value
 * @param currencyString - String like "₱1,234.56" or "1234.56"
 * @returns Numeric value
 */
export function parseCurrency(currencyString: string): number {
  const cleaned = currencyString.replace(/[₱,]/g, '')
  return parseFloat(cleaned) || 0
}
