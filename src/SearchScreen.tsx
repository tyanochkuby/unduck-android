import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  Image, Text, TextInput, View, useKeyboardInset, useSafeAreaInsets,
  type TextInputEdit, type TextInputRef,
} from 'nitro-ui-renderer'
import type { DefaultSearchEngineResult } from 'app-searchhost'
import closeIcon from './assets/icons/close.svg'
import logo from './assets/icons/logo.svg'
import settingsIcon from './assets/icons/settings.svg'
import { BangTiles } from './BangTiles'
import { completeBang, typedBang, type Bang } from './bangs'
import { clearHistory, forget, readHistory } from './history'
import { IconButton } from './IconButton'
import { SetupCard } from './SetupCard'
import { SuggestionRow } from './SuggestionRow'
import { useSuggestions } from './suggestions'
import { host, usePalette } from './theme'
import { search } from './unduck'
import { usePress } from './usePress'

// Matches the widget's pill, so the launcher's open animation ends on the same shape.
const barHeight = 56

const defaultSearchEngineNotes: Record<Exclude<DefaultSearchEngineResult, 'done'>, string> = {
  shizukuNotRunning: 'Start Shizuku first, then tap Set again.',
  denied: 'UnDuck needs Shizuku access for this.',
  failed: "Shizuku couldn't change it. The README has the adb commands.",
}

export function SearchScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  const colors = usePalette()
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()
  const input = useRef<TextInputRef>(null)
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState(readHistory)
  const [hasWidget, setHasWidget] = useState(() => host.hasWidget)
  const [canBecomeDefault, setCanBecomeDefault] = useState(() => host.canBecomeDefaultSearchEngine)
  const [defaultNote, setDefaultNote] = useState<string>()
  const suggestions = useSuggestions(query, history)
  const bangText = typedBang(query)
  const bangs = useMemo(() => (bangText === undefined ? undefined : host.suggestBangs(bangText, 7)), [bangText])

  // Runs before the first frame of every opening, so the launcher's animation grows the widget into a clean screen.
  const reset = useCallback(() => {
    input.current?.setText('')
    setQuery('')
    setHistory(readHistory())
    setHasWidget(host.hasWidget)
    setCanBecomeDefault(host.canBecomeDefaultSearchEngine)
    setDefaultNote(undefined)
    input.current?.focus()
  }, [])

  useLayoutEffect(() => {
    if (host.isVisible) reset()
    host.setOnVisibilityChanged((visible) => {
      if (visible) reset()
      else input.current?.blur()
    })
    return () => host.setOnVisibilityChanged(undefined)
  }, [reset])

  const replaceQuery = (text: string) => {
    input.current?.focus()
    host.replaceFocusedText(text)
  }
  const fill = (text: string) => replaceQuery(`${text} `)
  // A bang after the search words completes the search. Before them, it waits for the words.
  const pickBang = (bang: Bang) => {
    const next = completeBang(query, bang.trigger)
    if (next.trim().startsWith('!')) replaceQuery(next)
    else search(next)
  }
  const remove = (text: string) => {
    forget(text)
    setHistory(readHistory())
  }
  const clearAll = usePress(() => {
    clearHistory()
    setHistory([])
  })
  const clearQuery = () => replaceQuery('')
  const makeDefault = () =>
    host.makeDefaultSearchEngine((result) => {
      if (result === 'done') setCanBecomeDefault(false)
      else setDefaultNote(defaultSearchEngineNotes[result])
    })

  // NitroUI inputs have no submit event, so Enter arrives as a newline in a multiline field.
  const submitOnEnter = (edit: TextInputEdit) => {
    if (!edit.proposedText.includes('\n')) return edit.proposedText
    search(edit.proposedText)
    return edit.text
  }

  const showsRecent = query.trim() === '' && suggestions.length > 0

  return (
    <View layout={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + keyboardInset + 10, paddingHorizontal: 10 }} style={{ background: colors.surface }}>
      <View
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
        {query
          ? <IconButton icon={closeIcon} colors={colors} width={barHeight} height={barHeight} onPress={clearQuery} />
          : <IconButton icon={settingsIcon} colors={colors} width={barHeight} height={barHeight} onPress={onOpenSettings} />}
      </View>
      <View layout={{ flex: 1, marginTop: 8, overflow: 'hidden' }}>
        {showsRecent ? (
          <View layout={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 18, height: 40 }}>
            <Text fontSize={14} fontWeight="medium" color={colors.onSurfaceVariant} layout={{ flex: 1 }}>Recent</Text>
            <View layout={{ paddingHorizontal: 18, height: 40, justifyContent: 'center' }} gestureRecognizers={clearAll}>
              <Text fontSize={14} fontWeight="medium" color={colors.primary}>Clear</Text>
            </View>
          </View>
        ) : null}
        {bangs ? <BangTiles bangs={bangs} colors={colors} onPick={pickBang} /> : suggestions.map((suggestion) => (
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
        {canBecomeDefault ? (
          <SetupCard
            colors={colors}
            title="Make UnDuck your search engine"
            body={defaultNote ?? 'Uses Shizuku to set it in Default apps and the home screen search bar.'}
            action="Set"
            onPress={makeDefault}
          />
        ) : null}
        {hasWidget ? null : (
          <SetupCard colors={colors} title="Search from your home screen" body="Add the UnDuck search bar widget." action="Add" onPress={() => host.pinWidget()} />
        )}
      </View>
    </View>
  )
}
