import { useMemo } from 'react'
import { SearchHost, type Palette } from 'app-searchhost'
import { useColorScheme } from 'nitro-ui-renderer'

export type { Palette }

export const host = new SearchHost()

/** The Material You palette for the current light or dark theme. */
export function usePalette(): Palette {
  const dark = useColorScheme() === 'dark'
  return useMemo(() => host.getPalette(dark), [dark])
}
