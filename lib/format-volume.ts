import { Language } from "./translations"

/**
 * Format trading volume based on language
 * Chinese: 万 (10K), 亿 (100M)
 * Other: K, M, B
 */
export function formatVolume(volume: string | number, language: Language): string {
  const num = typeof volume === "string" ? parseFloat(volume) : volume

  if (isNaN(num)) return "0"

  if (language === "zh-CN") {
    // Chinese: 万 (10,000), 亿 (100,000,000)
    if (num >= 100000000) {
      return (num / 100000000).toFixed(2).replace(/\.?0+$/, "") + "亿"
    }
    if (num >= 10000) {
      return (num / 10000).toFixed(2).replace(/\.?0+$/, "") + "万"
    }
    return num.toFixed(0)
  }

  // English and other languages: K, M, B
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(2).replace(/\.?0+$/, "") + "B"
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(2).replace(/\.?0+$/, "") + "M"
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(2).replace(/\.?0+$/, "") + "K"
  }

  return num.toFixed(0)
}
