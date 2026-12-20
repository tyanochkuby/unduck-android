import { useEffect, useMemo, useRef } from 'react'
import { AnimationCurve, GestureRecognizerState, LongPressGestureRecognizer } from 'nitro-ui-renderer'

/** A recognizer that dims its view while pressed and calls `action` on release. */
export function usePress(action: () => void) {
  const latest = useRef(action)
  useEffect(() => {
    latest.current = action
  })
  return useMemo(() => {
    const recognizer = new LongPressGestureRecognizer()
    recognizer.minimumPressDuration = 0
    recognizer.allowableMovement = 12
    recognizer.onLongPress = ({ state }, view) => {
      if (state === GestureRecognizerState.Began) {
        view.animate(0.08, AnimationCurve.EaseOut, () => {
          view.opacity = 0.55
        }).startAnimation()
        return
      }
      if (state !== GestureRecognizerState.Ended && state !== GestureRecognizerState.Cancelled && state !== GestureRecognizerState.Failed) return
      view.animate(0.18, AnimationCurve.EaseOut, () => {
        view.opacity = 1
      }).startAnimation()
      if (state === GestureRecognizerState.Ended) latest.current()
    }
    return [recognizer]
  }, [])
}
