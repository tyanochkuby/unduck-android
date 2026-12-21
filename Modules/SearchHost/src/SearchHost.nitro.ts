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
  logoBackground: number
  logoGlyph: number
}

/** How `makeDefaultSearchEngine` ended. */
export type DefaultSearchEngineResult = 'done' | 'shizukuNotRunning' | 'denied' | 'failed'

/** The Android host of the search screen: theme colors, visibility, the home-screen widget and the search engine role. */
@Android({ language: 'kotlin', implementation: { className: 'HybridSearchHost' } })
export declare class SearchHost extends HybridObject {
  public constructor()
  /** The wallpaper-based palette on Android 12+, or a fixed fallback below it. */
  getPalette(dark: boolean): Palette
  /** The URL that a search opens: the destination of its bang, resolved on the device like unduck.link does. */
  searchUrl(query: string): string
  /** Whether the search screen is on screen. */
  readonly isVisible: boolean
  /** Called with true when the search screen comes on screen, before its first frame, and false once it is hidden. */
  setOnVisibilityChanged(listener: ((visible: boolean) => void) | undefined): void
  /** Whether one of the app's widgets is on the home screen. */
  readonly hasWidget: boolean
  /** Asks the launcher to pin the app's widget. Returns false when the launcher doesn't support it. */
  pinWidget(): boolean
  /** Whether Android has a default search engine app setting (17 QPR2 and later) that UnDuck doesn't hold yet. */
  readonly canBecomeDefaultSearchEngine: boolean
  /** Makes UnDuck the default search engine app through Shizuku, asking for Shizuku access first when needed. */
  makeDefaultSearchEngine(onResult: (result: DefaultSearchEngineResult) => void): void
}
