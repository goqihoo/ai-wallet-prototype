// Token logo cache management
const TOKEN_LOGOS: Record<string, string> = {
  paxg: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ZhEAqaVXFxD5ISh33toNcNI1Nok1DQ.png",
  aave: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-thP386SpjOaIEBKNPV859Ij3ExWTce.png",
  usdy: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-FzeWzTo8MDipcFDn4cuBrC2oVeKdwJ.png",
  uni: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-C5AchrwAAxvuKcb0xAKZ7D6I1w8anV.png",
  link: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-5KMWtAzs5o71Bg2WjISEuoBvLiNMoC.png",
  cbbtc: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-y6iw39r45rL7UpQWEu3tH0BDZ0vzk5.png",
}

const CACHE_NAME = "omniporta-token-logos-v1"
const CACHE_KEY_PREFIX = "token-logo:"

export async function initializeTokenCache() {
  if (typeof window === "undefined" || !("indexedDB" in window)) return

  try {
    // Use IndexedDB for efficient binary storage
    const db = await openTokenDB()
    await cacheAllTokenLogos(db)
  } catch (error) {
    console.error("[v0] Token cache initialization failed:", error)
  }
}

function openTokenDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("omniporta", 1)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains("tokens")) {
        db.createObjectStore("tokens", { keyPath: "id" })
      }
    }
  })
}

async function cacheAllTokenLogos(db: IDBDatabase) {
  const tx = db.transaction("tokens", "readonly")
  const store = tx.objectStore("tokens")

  const cached = await new Promise<Set<string>>((resolve) => {
    const request = store.getAll()
    request.onsuccess = () => {
      resolve(new Set((request.result as any[]).map((item) => item.id)))
    }
  })

  // Download and cache missing logos
  for (const [symbol, url] of Object.entries(TOKEN_LOGOS)) {
    if (!cached.has(symbol)) {
      await downloadAndCacheLogo(db, symbol, url)
    }
  }
}

async function downloadAndCacheLogo(
  db: IDBDatabase,
  symbol: string,
  url: string
) {
  try {
    const response = await fetch(url)
    const blob = await response.blob()

    const tx = db.transaction("tokens", "readwrite")
    const store = tx.objectStore("tokens")

    await new Promise<void>((resolve, reject) => {
      const request = store.put({
        id: symbol,
        blob,
        timestamp: Date.now(),
      })
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  } catch (error) {
    console.error(`[v0] Failed to cache logo for ${symbol}:`, error)
  }
}

export async function getTokenLogoUrl(symbol: string): Promise<string> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return `/tokens/${symbol.toLowerCase()}.png`
  }

  try {
    const db = await openTokenDB()
    const tx = db.transaction("tokens", "readonly")
    const store = tx.objectStore("tokens")

    const cachedItem = await new Promise<any>((resolve, reject) => {
      const request = store.get(symbol)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })

    if (cachedItem?.blob) {
      return URL.createObjectURL(cachedItem.blob)
    }
  } catch (error) {
    console.error(`[v0] Failed to retrieve cached logo for ${symbol}:`, error)
  }

  // Fallback to local or remote URL
  return `/tokens/${symbol.toLowerCase()}.png`
}
