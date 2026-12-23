import { Text, View } from 'nitro-ui-renderer'
import { siteOf, type Bang } from './bangs'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = { bangs: Bang[]; colors: Palette; onPick: (bang: Bang) => void }

/** Bang suggestions: the best match as a wide card, the rest as a two-column grid. */
export function BangTiles({ bangs, colors, onPick }: Props) {
  const [best, ...rest] = bangs
  if (!best) return null
  return (
    <View layout={{ paddingHorizontal: 4, gap: 8, marginTop: 4 }}>
      <Tile bang={best} colors={colors} isBest onPick={onPick} />
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {rest.map((bang) => <Tile key={bang.trigger} bang={bang} colors={colors} onPick={onPick} />)}
      </View>
    </View>
  )
}

type TileProps = { bang: Bang; colors: Palette; isBest?: boolean; onPick: (bang: Bang) => void }

function Tile({ bang, colors, isBest, onPick }: TileProps) {
  const color = isBest ? colors.onPrimaryContainer : colors.onSurface
  return (
    <View
      layout={{ width: isBest ? '100%' : '48.8%', height: isBest ? 84 : 72, paddingHorizontal: 16, justifyContent: 'center' }}
      style={{ background: isBest ? colors.primaryContainer : colors.surfaceContainer, cornerRadius: 20 }}
      gestureRecognizers={usePress(() => onPick(bang))}
    >
      <Text numberOfLines={1} fontSize={isBest ? 20 : 16} fontWeight="semibold" color={color}>{bang.name}</Text>
      <Text numberOfLines={1} fontSize={14} color={isBest ? color : colors.onSurfaceVariant} layout={{ marginTop: 3 }}>{`!${bang.trigger}  ·  ${siteOf(bang)}`}</Text>
    </View>
  )
}
