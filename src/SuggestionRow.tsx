import { Image, Text, View } from 'nitro-ui-renderer'
import closeIcon from './assets/icons/close.svg'
import fillIcon from './assets/icons/fill.svg'
import historyIcon from './assets/icons/history.svg'
import searchIcon from './assets/icons/search.svg'
import type { Suggestion } from './suggestions'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = {
  suggestion: Suggestion
  colors: Palette
  onSearch: (text: string) => void
  onFill: (text: string) => void
  onForget: (text: string) => void
}

/** One suggestion: tap to search. History rows can be removed, others copied into the field. */
export function SuggestionRow({ suggestion, colors, onSearch, onFill, onForget }: Props) {
  const { text, kind } = suggestion
  const isHistory = kind === 'history'
  const press = usePress(() => onSearch(text))
  const secondary = usePress(() => (isHistory ? onForget(text) : onFill(text)))

  // The search area and the button are siblings: a tap on a nested button would also reach the row behind it.
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', height: 52 }}>
      <View layout={{ flex: 1, flexDirection: 'row', alignItems: 'center', height: 52, paddingLeft: 18 }} gestureRecognizers={press}>
        <Image image={isHistory ? historyIcon : searchIcon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
        <Text numberOfLines={1} fontSize={17} color={colors.onSurface} layout={{ flex: 1, marginLeft: 18 }}>
          {text}
        </Text>
      </View>
      <View layout={{ width: 52, height: 52, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={secondary}>
        <Image image={isHistory ? closeIcon : fillIcon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
      </View>
    </View>
  )
}
