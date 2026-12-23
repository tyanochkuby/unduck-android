import { Image, View } from 'nitro-ui-renderer'
import type closeIcon from './assets/icons/close.svg'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = { icon: typeof closeIcon; colors: Palette; width?: number; height?: number; onPress: () => void }

/** A borderless icon button. Place it next to other pressable views, not inside them. */
export function IconButton({ icon, colors, width = 48, height = 52, onPress }: Props) {
  return (
    <View layout={{ width, height, justifyContent: 'center', alignItems: 'center' }} gestureRecognizers={usePress(onPress)}>
      <Image image={icon} resizeMode="contain" layout={{ width: 20, height: 20 }} style={{ tintColor: colors.onSurfaceVariant }} />
    </View>
  )
}
