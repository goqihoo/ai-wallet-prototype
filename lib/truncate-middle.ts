/**
 * Truncate text in the middle with ellipsis
 * @param text - The text to truncate
 * @param maxLength - Maximum display length (default: 20)
 * @returns Truncated text with ellipsis in the middle
 * @example
 * truncateMiddle("Wrapped Ethereum", 12) // "Wrapped E..."
 * truncateMiddle("Bitcoin", 10) // "Bitcoin" (no truncation needed)
 */
export function truncateMiddle(text: string, maxLength: number = 20): string {
  if (text.length <= maxLength) {
    return text
  }

  const charsToShow = maxLength - 3 // -3 for the ellipsis "..."
  const frontChars = Math.ceil(charsToShow / 2)
  const backChars = Math.floor(charsToShow / 2)

  return text.substring(0, frontChars) + "..." + text.substring(text.length - backChars)
}
