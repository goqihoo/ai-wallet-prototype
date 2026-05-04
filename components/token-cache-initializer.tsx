'use client'

import { useEffect } from 'react'
import { initializeTokenCache } from '@/lib/token-cache'

export function TokenCacheInitializer() {
  useEffect(() => {
    initializeTokenCache()
  }, [])

  return null
}
