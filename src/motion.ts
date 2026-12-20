import { AnimationCurve, type ViewRef } from 'nitro-ui-renderer'
import type { Bounds } from 'app-searchhost'
import { host } from './theme'

export type Scene = { backdrop: ViewRef; bar: ViewRef; content: ViewRef }

const backdropOpacity = 0.96
const exitDuration = 0.26

/** The bar's translation and scale that put it exactly over `source`. */
function collapsedTo(bar: ViewRef, source: Bounds) {
  // The frame includes the current transform, so measure the bar where layout put it.
  bar.setTranslation(0, 0, 0)
  bar.setScale(1, 1, 1)
  const frame = bar.getFrameInWindow()
  if (frame.width === 0 || frame.height === 0) return undefined
  return {
    dx: source.x + source.width / 2 - (frame.x + frame.width / 2),
    dy: source.y + source.height / 2 - (frame.y + frame.height / 2),
    sx: source.width / frame.width,
    sy: Math.min(source.height / frame.height, source.width / frame.width),
  }
}

/** Makes the overlay fully transparent, so the system's window animation and the launcher behind show nothing of it. */
export function conceal({ backdrop, bar, content }: Scene) {
  backdrop.opacity = 0
  bar.opacity = 0
  content.opacity = 0
}

/** Puts every layer where the open animation starts: bar over the widget, backdrop and content invisible. */
function collapse({ backdrop, bar, content }: Scene, source: Bounds | undefined) {
  backdrop.opacity = 0
  content.opacity = 0
  content.setTranslation(0, -16, 0)
  const start = source && collapsedTo(bar, source)
  if (start) {
    bar.setTranslation(start.dx, start.dy, 0)
    bar.setScale(start.sx, start.sy, 1)
    bar.opacity = 1
  } else {
    bar.setTranslation(0, 24, 0)
    bar.setScale(0.92, 0.92, 1)
    bar.opacity = 0
  }
}

/** Morphs the bar out of the launcher's widget into place while the backdrop and suggestions fade in. */
export function expand(scene: Scene, source: Bounds | undefined) {
  const { backdrop, bar, content } = scene
  collapse(scene, source)
  host.animateBackdrop(true, 0.35)
  bar.animateSpring(0.5, 0.84, () => {
    bar.setTranslation(0, 0, 0)
    bar.setScale(1, 1, 1)
    bar.opacity = 1
  }).startAnimation()
  backdrop.animate(0.3, AnimationCurve.EaseOut, () => {
    backdrop.opacity = backdropOpacity
  }).startAnimation()
  content.animate(0.28, AnimationCurve.EaseOut, () => {
    content.opacity = 1
    content.setTranslation(0, 0, 0)
  }).startAnimation(0.12)
}

/** The reverse of `expand`. Once the bar is back over the widget it gives way to the real one, and the overlay hides. */
export function shrink(scene: Scene, source: Bounds | undefined) {
  const { backdrop, bar, content } = scene
  const end = source && collapsedTo(bar, source)
  host.animateBackdrop(false, exitDuration)
  content.animate(0.12, AnimationCurve.EaseIn, () => {
    content.opacity = 0
    content.setTranslation(0, -16, 0)
  }).startAnimation()
  backdrop.animate(exitDuration, AnimationCurve.EaseInOut, () => {
    backdrop.opacity = 0
  }).startAnimation()
  bar.animate(exitDuration, AnimationCurve.EaseInOut, () => {
    if (end) {
      bar.setTranslation(end.dx, end.dy, 0)
      bar.setScale(end.sx, end.sy, 1)
    } else {
      bar.setScale(0.92, 0.92, 1)
      bar.opacity = 0
    }
  }).startAnimation()
  setTimeout(() => {
    bar.opacity = 0
    // A frame later, so the system's window animation starts from a transparent window.
    setTimeout(() => host.hide(), 32)
  }, exitDuration * 1000)
}
