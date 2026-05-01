import { Language } from "./translations"

/**
 * Format trading volume based on language
 * Chinese: 万 (10K), 亿 (100M)
 * Other: K, M, B
 */
export function formatVolume(volume: string | number, language: Language): string {
  // Parse volume string that might be in format like "$619.62M" or "0.9044亿"
  let numValue = 0

  if (typeof volume === "number") {
    numValue = volume
  } else if (typeof volume === "string") {
    // Extract number from strings like "$619.62M", "$468.82M", etc.
    const match = volume.match(/([\d.]+)\s*([KMB亿万])?/)
    if (!match) return "0"

    numValue = parseFloat(match[1])
    const unit = match[2]

    // Convert back to base number if it has a unit
    if (unit === "K") numValue *= 1000
    else if (unit === "M") numValue *= 1000000
    else if (unit === "B") numValue *= 1000000000
    else if (unit === "万") numValue *= 10000
    else if (unit === "亿") numValue *= 100000000
  }

  if (isNaN(numValue) || numValue === 0) return "0"

  if (language === "zh-CN") {
    // Chinese: 万 (10,000), 亿 (100,000,000)
    if (numValue >= 100000000) {
      return (numValue / 100000000).toFixed(2).replace(/\.?0+$/, "") + "亿"
    }
    if (numValue >= 10000) {
      return (numValue / 10000).toFixed(2).replace(/\.?0+$/, "") + "万"
    }
    return numValue.toFixed(0)
  }

  // English and other languages: K, M, B
  if (numValue >= 1000000000) {
    return (numValue / 1000000000).toFixed(2).replace(/\.?0+$/, "") + "B"
  }
  if (numValue >= 1000000) {
    return (numValue / 1000000).toFixed(2).replace(/\.?0+$/, "") + "M"
  }
  if (numValue >= 1000) {
    return (numValue / 1000).toFixed(2).replace(/\.?0+$/, "") + "K"
  }

  return numValue.toFixed(0)
}
