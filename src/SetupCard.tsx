import { Text, View } from 'nitro-ui-renderer'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = { colors: Palette; title: string; body: string; action: string; onPress: () => void }

/** A one-line setup suggestion with a single action, shown at the bottom of the search screen. */
export function SetupCard({ colors, title, body, action, onPress }: Props) {
  const press = usePress(onPress)
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', padding: 18, marginHorizontal: 4, marginTop: 8 }} style={{ background: colors.primaryContainer, cornerRadius: 24 }}>
      <View layout={{ flex: 1, marginRight: 12 }}>
        <Text fontSize={16} fontWeight="semibold" color={colors.onPrimaryContainer}>{title}</Text>
        <Text fontSize={14} lineHeight={20} color={colors.onPrimaryContainer} layout={{ marginTop: 4 }}>{body}</Text>
      </View>
      <View layout={{ paddingHorizontal: 18, height: 40, justifyContent: 'center' }} style={{ background: colors.primary, cornerRadius: 20 }} gestureRecognizers={press}>
        <Text fontSize={14} fontWeight="semibold" color={colors.surface}>{action}</Text>
      </View>
    </View>
  )
}
