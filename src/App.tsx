import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import {
  Image, Text, TextInput, View, useKeyboardInset, useSafeAreaInsets,
  type TextInputEdit, type TextInputRef, type ViewRef,
} from 'nitro-ui-renderer'
import closeIcon from './assets/icons/close.svg'
import logo from './assets/icons/logo.svg'
import { clearHistory, forget, readHistory } from './history'
import { conceal, expand, shrink, type Scene } from './motion'
import { SetupCard } from './SetupCard'
import { SuggestionRow } from './SuggestionRow'
import { useSuggestions } from './suggestions'
import { host, usePalette } from './theme'
import { search } from './unduck'
import { usePress } from './usePress'

// Matches the widget's pill, so the morph starts and ends on the same shape.
const barHeight = 56

export function App() {
  const colors = usePalette()
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()
  const input = useRef<TextInputRef>(null)
  const backdrop = useRef<ViewRef>(null)
  const bar = useRef<ViewRef>(null)
  const content = useRef<ViewRef>(null)
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState(readHistory)
  const [hasWidget, setHasWidget] = useState(() => host.hasWidget)
  const suggestions = useSuggestions(query, history)

  const scene = (): Scene | undefined => {
    if (!backdrop.current || !bar.current || !content.current) return undefined
    return { backdrop: backdrop.current, bar: bar.current, content: content.current }
  }

  const show = useCallback(() => {
    input.current?.setText('')
    setQuery('')
    setHistory(readHistory())
    setHasWidget(host.hasWidget)
    input.current?.focus()
    const current = scene()
    if (current) expand(current, host.launchBounds)
  }, [])

  useLayoutEffect(() => {
    const current = scene()
    if (host.isVisible) show()
    else if (current) conceal(current)
    host.setOnVisibilityChanged((visible) => {
      const current = scene()
      if (visible) show()
      else if (current) conceal(current)
    })
    host.setOnBack(() => {
      input.current?.blur()
      const current = scene()
      if (current) shrink(current, host.launchBounds)
      else host.hide()
    })
    return () => {
      host.setOnVisibilityChanged(undefined)
      host.setOnBack(undefined)
    }
  }, [show])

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
    <View layout={{ flex: 1 }}>
      <View ref={backdrop} layout={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} style={{ background: colors.surface }} />
      <View layout={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + keyboardInset + 10, paddingHorizontal: 10 }}>
        <View
          ref={bar}
          layout={{ flexDirection: 'row', alignItems: 'center', height: barHeight, paddingLeft: 10 }}
          style={{ background: colors.surfaceContainer, cornerRadius: barHeight / 2 }}
        >
          <View layout={{ width: 36, height: 36, justifyContent: 'center', alignItems: 'center' }} style={{ background: colors.logoBackground, cornerRadius: 18 }}>
            <Image image={logo} resizeMode="contain" layout={{ width: 32, height: 32 }} style={{ tintColor: colors.logoGlyph }} />
          </View>
          <TextInput
            ref={input}
            multiline
            placeholder="Search or type a !bang"
            layout={{ flex: 1, height: barHeight, marginLeft: 12, paddingTop: 16 }}
            onBeforeTextChange={submitOnEnter}
            onTextChanged={(change) => setQuery(change.text)}
          />
          {query ? (
            <View layout={{ width: barHeight, height: barHeight, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={clearQuery}>
              <Image image={closeIcon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
            </View>
          ) : <View layout={{ width: 20 }} />}
        </View>
        <View ref={content} layout={{ flex: 1, marginTop: 8, overflow: 'hidden' }}>
          {showsRecent ? (
            <View layout={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 18, height: 40 }}>
              <Text fontSize={14} fontWeight="medium" color={colors.onSurfaceVariant} layout={{ flex: 1 }}>Recent</Text>
              <View layout={{ paddingHorizontal: 18, height: 40, justifyContent: 'center' }} gestureRecognizers={clearAll}>
                <Text fontSize={14} fontWeight="medium" color={colors.primary}>Clear</Text>
              </View>
            </View>
          ) : null}
          {suggestions.map((suggestion) => (
            <SuggestionRow
              key={`${suggestion.kind}:${suggestion.text}`}
              suggestion={suggestion}
              colors={colors}
              onSearch={search}
              onFill={fill}
              onForget={remove}
            />
          ))}
          <View layout={{ flex: 1 }} />
          {hasWidget ? null : <SetupCard colors={colors} />}
        </View>
      </View>
    </View>
  )
}
