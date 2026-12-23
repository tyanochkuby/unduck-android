import type { ReactNode } from 'react'
import { Text, View } from 'nitro-ui-renderer'
import { siteOf, type Bang } from './bangs'
import type { Palette } from './theme'
import { usePress } from './usePress'

type PillProps = { trigger: string; colors: Palette; selected?: boolean }

function BangPill({ trigger, colors, selected }: PillProps) {
  // Wider than most triggers need: a label that exactly fits its text can lose a pixel to rounding and get cut off.
  const minWidth = Math.max(62, 28 + 8 * trigger.length)
  return (
    <View layout={{ height: 30, minWidth, flexShrink: 0, paddingHorizontal: 10, justifyContent: 'center' }} style={{ background: selected ? colors.primary : colors.primaryContainer, cornerRadius: 10 }}>
      <Text numberOfLines={1} fontSize={15} fontWeight="semibold" textAlign="center" color={selected ? colors.surface : colors.onPrimaryContainer}>{`!${trigger}`}</Text>
    </View>
  )
}

type RowProps = { bang: Bang; colors: Palette; selected?: boolean; onPress: () => void; children?: ReactNode }

/** A bang with its name and site. `children` are buttons after it. */
export function BangRow({ bang, colors, selected, onPress, children }: RowProps) {
  const site = siteOf(bang)
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', height: 58 }}>
      <View layout={{ flex: 1, height: 58, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }} gestureRecognizers={usePress(onPress)}>
        <BangPill trigger={bang.trigger} colors={colors} selected={selected} />
        <View layout={{ flex: 1, marginLeft: 12 }}>
          <Text numberOfLines={1} fontSize={16} color={colors.onSurface}>{bang.name}</Text>
          {bang.name === site ? null : <Text numberOfLines={1} fontSize={13} color={colors.onSurfaceVariant} layout={{ marginTop: 2 }}>{site}</Text>}
        </View>
      </View>
      {children}
    </View>
  )
}
