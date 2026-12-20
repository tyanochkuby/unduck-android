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

/** A rectangle in points, in window coordinates. */
export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

/** The Android host of the search overlay: theme colors, launch bounds, visibility, Back and the home-screen widget. */
@Android({ language: 'kotlin', implementation: { className: 'HybridSearchHost' } })
export declare class SearchHost extends HybridObject {
  public constructor()
  /** The wallpaper-based palette on Android 12+, or a fixed fallback below it. */
  getPalette(dark: boolean): Palette
  /** Where the tapped widget or icon was on the home screen, or undefined when the launcher didn't say. */
  readonly launchBounds?: Bounds
  /** Whether the overlay's window is on screen and done with the system's window animation. */
  readonly isVisible: boolean
  /**
   * Called with true once the overlay's window is on screen and done with the system's window animation, and false
   * once it is hidden. The overlay stays transparent until then, so the system animation doesn't show.
   */
  setOnVisibilityChanged(listener: ((visible: boolean) => void) | undefined): void
  /** Called on Back instead of hiding right away, so the overlay can animate out and then call `hide`. */
  setOnBack(listener: (() => void) | undefined): void
  /** Sends the overlay to the background, keeping the runtime warm. Make it transparent first: the system animates the window. */
  hide(): void
  /** Fades the blur of the home screen behind the overlay in or out. Does nothing where blur is unsupported. */
  animateBackdrop(visible: boolean, duration: number): void
  /** Whether one of the app's widgets is on the home screen. */
  readonly hasWidget: boolean
  /** Asks the launcher to pin the app's widget. Returns false when the launcher doesn't support it. */
  pinWidget(): boolean
}
