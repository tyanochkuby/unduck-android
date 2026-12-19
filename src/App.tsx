import { useEffect, useRef } from 'react'
import { Text, TextInput, View, useColorScheme, useSafeAreaInsets, type TextInputEdit, type TextInputRef } from 'nitro-ui-renderer'
import { search } from './unduck'

const light = { background: 0xfafaf7ff, field: 0xecebe6ff, text: 0x1c1c1aff, hint: 0x6b6b66ff }
const dark = { background: 0x121211ff, field: 0x262624ff, text: 0xf2f2eeff, hint: 0x9a9a94ff }

// NitroUI inputs have no submit event, so Enter arrives as a newline in a multiline field.
function submitOnEnter(edit: TextInputEdit) {
  if (!edit.proposedText.includes('\n')) return edit.proposedText
  search(edit.proposedText)
  return ''
}

export function App() {
  const input = useRef<TextInputRef>(null)
  const insets = useSafeAreaInsets()
  const colors = useColorScheme() === 'dark' ? dark : light

  useEffect(() => {
    input.current?.focus()
  }, [])

  return (
    <View layout={{ flex: 1, paddingTop: insets.top + 32, paddingHorizontal: 20 }} style={{ background: colors.background }}>
      <Text fontSize={32} fontWeight="bold" color={colors.text}>UnDuck</Text>
      <TextInput
        ref={input}
        multiline
        placeholder="Search or !bang"
        layout={{ marginTop: 16, paddingHorizontal: 14, paddingTop: 14, height: 52 }}
        style={{ background: colors.field, cornerRadius: 14 }}
        onBeforeTextChange={submitOnEnter}
      />
      <Text color={colors.hint} lineHeight={22} layout={{ marginTop: 24 }}>
        Use it as the default search everywhere: set UnDuck under Settings › Apps › Default apps › Digital assistant app, pick "Search with UnDuck" when you select or share text, or choose it in your launcher's search settings.
      </Text>
    </View>
  )
}
