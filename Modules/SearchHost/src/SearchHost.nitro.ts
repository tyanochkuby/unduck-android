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

/** `edited` is a built-in bang that the user changed. Removing the change brings the original back. */
export type BangKind = 'builtIn' | 'edited' | 'custom'

/** A `!trigger` and the site it searches. `url` has `{{{s}}}` where the search goes. */
export interface Bang {
  trigger: string
  name: string
  domain: string
  url: string
  kind: BangKind
}

/** How `makeDefaultSearchEngine` ended. */
export type DefaultSearchEngineResult = 'done' | 'shizukuNotRunning' | 'denied' | 'failed'

/** The Android host of the search screen: theme colors, visibility, the home-screen widget and the search engine role. */
@Android({ language: 'kotlin', implementation: { className: 'HybridSearchHost' } })
export declare class SearchHost extends HybridObject {
  public constructor()
  /** The wallpaper-based palette on Android 12+, or a fixed fallback below it. */
  getPalette(dark: boolean): Palette
  /** Returns the URL that a search opens, and counts its bang as used so `suggestBangs` ranks it higher. */
  resolveSearch(query: string): string
  /** Bangs whose trigger, name or domain matches the text, best first. An empty text gives the most used ones. */
  suggestBangs(text: string, limit: number): Bang[]
  findBang(trigger: string): Bang | undefined
  /** The trigger that searches without a bang use. */
  defaultTrigger: string
  /** The user's own and edited bangs, newest first. They win over built-in ones with the same trigger. */
  readonly customBangs: Bang[]
  /** Adds a custom bang, or replaces the one with the same trigger. Its `kind` is ignored. */
  saveCustomBang(bang: Bang): void
  /** Removes a custom bang, or resets an edited one to the built-in original. */
  removeCustomBang(trigger: string): void
  /**
   * Replaces the focused input's text and puts the cursor at its end. Unlike `TextInput.setText`, it emits a text
   * change and doesn't wait for the keyboard to finish the word being typed.
   */
  replaceFocusedText(text: string): void
  /** Called on Back. While it is unset, Back leaves the app. */
  setOnBack(listener: (() => void) | undefined): void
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
