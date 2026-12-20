import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import {
  AnimationCurve, Image, Text, TextInput, View, useKeyboardInset, useSafeAreaInsets,
  type TextInputEdit, type TextInputRef, type ViewRef,
} from 'nitro-ui-renderer'
import closeIcon from './assets/icons/close.svg'
import searchIcon from './assets/icons/search.svg'
import { clearHistory, forget, readHistory } from './history'
import { SetupCard } from './SetupCard'
import { SuggestionRow } from './SuggestionRow'
import { useSuggestions } from './suggestions'
import { host, usePalette } from './theme'
import { search } from './unduck'
import { usePress } from './usePress'

const barHeight = 56

/** Slides the bar up from where the launcher's search bar sits and fades the suggestions in. */
function playEntrance(bar: ViewRef | null, list: ViewRef | null) {
  if (bar) {
    bar.setTranslation(0, 36, 0)
    bar.setScale(0.94, 0.94, 1)
    bar.animateSpring(0.45, 0.82, () => {
      bar.setTranslation(0, 0, 0)
      bar.setScale(1, 1, 1)
    }).startAnimation()
  }
  if (list) {
    list.opacity = 0
    list.setTranslation(0, 20, 0)
    list.animate(0.32, AnimationCurve.EaseOut, () => {
      list.opacity = 1
      list.setTranslation(0, 0, 0)
    }).startAnimation()
  }
}

export function App() {
  const colors = usePalette()
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()
  const input = useRef<TextInputRef>(null)
  const bar = useRef<ViewRef>(null)
  const list = useRef<ViewRef>(null)
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState(readHistory)
  const [hasWidget, setHasWidget] = useState(() => host.hasWidget)
  const suggestions = useSuggestions(query, history)

  const reset = useCallback(() => {
    input.current?.setText('')
    setQuery('')
    setHistory(readHistory())
    setHasWidget(host.hasWidget)
    input.current?.focus()
    playEntrance(bar.current, list.current)
  }, [])

  useLayoutEffect(() => {
    reset()
    host.setOnShown(reset)
    return () => host.setOnShown(undefined)
  }, [reset])

  const fill = (text: string) => {
    input.current?.setText(`${text} `)
    setQuery(`${text} `)
  }
  const remove = (text: string) => {
    forget(text)
    setHistory(readHistory())
  }
  const clearAll = usePress(() => {
    clearHistory()
    setHistory([])
  })
  const clearQuery = usePress(() => {
    input.current?.setText('')
    setQuery('')
  })

  // NitroUI inputs have no submit event, so Enter arrives as a newline in a multiline field.
  const submitOnEnter = (edit: TextInputEdit) => {
    if (!edit.proposedText.includes('\n')) return edit.proposedText
    search(edit.proposedText)
    return edit.text
  }

  const showsRecent = query.trim() === '' && suggestions.length > 0

  return (
    <View
      layout={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + keyboardInset + 10, paddingHorizontal: 10 }}
      style={{ background: colors.surface }}
    >
      {hasWidget ? null : <SetupCard colors={colors} />}
      <View ref={list} layout={{ flex: 1, justifyContent: 'flex-end', overflow: 'hidden', marginBottom: 6 }}>
        {showsRecent ? (
          <View layout={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 18, height: 40 }}>
            <Text fontSize={14} fontWeight="medium" color={colors.onSurfaceVariant} layout={{ flex: 1 }}>Recent</Text>
            <View layout={{ paddingHorizontal: 18, height: 40, justifyContent: 'center' }} gestureRecognizers={clearAll}>
              <Text fontSize={14} fontWeight="medium" color={colors.primary}>Clear</Text>
            </View>
          </View>
        ) : null}
        {suggestions.toReversed().map((suggestion) => (
          <SuggestionRow
            key={`${suggestion.kind}:${suggestion.text}`}
            suggestion={suggestion}
            colors={colors}
            onSearch={search}
            onFill={fill}
            onForget={remove}
          />
        ))}
      </View>
      <View
        ref={bar}
        layout={{ flexDirection: 'row', alignItems: 'center', height: barHeight, paddingLeft: 18 }}
        style={{ background: colors.surfaceContainer, cornerRadius: barHeight / 2 }}
      >
        <Image image={searchIcon} resizeMode="contain" layout={{ width: 22, height: 22 }} style={{ tintColor: colors.primary }} />
        <TextInput
          ref={input}
          multiline
          placeholder="Search or type a !bang"
          layout={{ flex: 1, height: barHeight, marginLeft: 14, paddingTop: 16 }}
          onBeforeTextChange={submitOnEnter}
          onTextChanged={(change) => setQuery(change.text)}
        />
        {query ? (
          <View layout={{ width: barHeight, height: barHeight, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={clearQuery}>
            <Image image={closeIcon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
          </View>
        ) : <View layout={{ width: 18 }} />}
      </View>
    </View>
  )
}
