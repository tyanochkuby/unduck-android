import { Android, type HybridObject } from 'nitro-core'

export * from '#nitro/SearchHost'

/** Material You colors as `0xRRGGBBAA` numbers, ready for NitroUI color props. */
export interface Palette {
  surface: number
  surfaceContainer: number
  onSurface: number
  onSurfaceVariant: number
  primary: number
  primaryContainer: number
  onPrimaryContainer: number
  outline: number
}

/** The Android host of the search screen: theme colors, the search role and screen visibility. */
@Android({ language: 'kotlin', implementation: { className: 'HybridSearchHost' } })
export declare class SearchHost extends HybridObject {
  public constructor()
  /** The wallpaper-based palette on Android 12+, or a fixed fallback below it. */
  getPalette(dark: boolean): Palette
  /** Whether one of the app's widgets is on the home screen. */
  readonly hasWidget: boolean
  /** Asks the launcher to pin the app's widget. Returns false when the launcher doesn't support it. */
  pinWidget(): boolean
  /** Called each time the search screen comes to the foreground. Pass undefined to stop. */
  setOnShown(listener: (() => void) | undefined): void
}
