import { Text, View } from 'nitro-ui-renderer'
import { host, type Palette } from './theme'
import { usePress } from './usePress'

/** Offers to pin the search widget. The app hides it once a widget is on the home screen. */
export function SetupCard({ colors }: { colors: Palette }) {
  const press = usePress(() => host.pinWidget())
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', padding: 18, marginHorizontal: 4 }} style={{ background: colors.primaryContainer, cornerRadius: 24 }}>
      <View layout={{ flex: 1, marginRight: 12 }}>
        <Text fontSize={16} fontWeight="semibold" color={colors.onPrimaryContainer}>
          Search from your home screen
        </Text>
        <Text fontSize={14} lineHeight={20} color={colors.onPrimaryContainer} layout={{ marginTop: 4 }}>
          Add the UnDuck search bar widget.
        </Text>
      </View>
      <View layout={{ paddingHorizontal: 18, height: 40, justifyContent: 'center' }} style={{ background: colors.primary, cornerRadius: 20 }} gestureRecognizers={press}>
        <Text fontSize={14} fontWeight="semibold" color={colors.surface}>Add</Text>
      </View>
    </View>
  )
}
