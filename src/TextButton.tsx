import { Text, View } from 'nitro-ui-renderer'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = { label: string; colors: Palette; onPress: () => void }

export function TextButton({ label, colors, onPress }: Props) {
  return (
    <View layout={{ height: 44, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={usePress(onPress)}>
      <Text fontSize={14} fontWeight="semibold" color={colors.primary}>{label}</Text>
    </View>
  )
}
