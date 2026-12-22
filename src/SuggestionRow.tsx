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

/** One suggestion: tap to search, or copy it into the field to edit it first. History rows can also be removed. */
export function SuggestionRow({ suggestion, colors, onSearch, onFill, onForget }: Props) {
  const { text, kind } = suggestion
  const isHistory = kind === 'history'
  const press = usePress(() => onSearch(text))

  // The search area and the buttons are siblings: a tap on a nested button would also reach the row behind it.
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', height: 52 }}>
      <View layout={{ flex: 1, flexDirection: 'row', alignItems: 'center', height: 52, paddingLeft: 18 }} gestureRecognizers={press}>
        <Image image={isHistory ? historyIcon : searchIcon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
        <Text numberOfLines={1} fontSize={17} color={colors.onSurface} layout={{ flex: 1, marginLeft: 18 }}>
          {text}
        </Text>
      </View>
      {isHistory ? <RowButton icon={closeIcon} colors={colors} onPress={() => onForget(text)} /> : null}
      <RowButton icon={fillIcon} colors={colors} onPress={() => onFill(text)} />
    </View>
  )
}

type RowButtonProps = { icon: typeof fillIcon; colors: Palette; onPress: () => void }

function RowButton({ icon, colors, onPress }: RowButtonProps) {
  return (
    <View layout={{ width: 48, height: 52, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={usePress(onPress)}>
      <Image image={icon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
    </View>
  )
}
