import { useState } from 'react'
import { Text, TextInput, View } from 'nitro-ui-renderer'
import { parseDraft, type Bang, type BangDraft } from './bangs'
import { TextButton } from './TextButton'
import type { Palette } from './theme'
import { usePress } from './usePress'

type Props = { initial: BangDraft; colors: Palette; hasFixedTrigger: boolean; onSave: (bang: Bang) => void; onReset?: () => void }

/** The fields of a bang, with a reset button when `onReset` is set. Saving is refused, with a reason, until they make a working link. */
export function BangForm({ initial, colors, hasFixedTrigger, onSave, onReset }: Props) {
  const [draft, setDraft] = useState(initial)
  const [error, setError] = useState<string>()
  const change = (patch: Partial<BangDraft>) => {
    setDraft((current) => ({ ...current, ...patch }))
    setError(undefined)
  }
  const save = usePress(() => {
    const bang = parseDraft(draft)
    if (typeof bang === 'string') setError(bang)
    else onSave(bang)
  })
  return (
    <View layout={{ paddingHorizontal: 6, gap: 16 }}>
      {hasFixedTrigger ? null : <Field label="Bang" placeholder="jira" initial={initial.trigger} colors={colors} onChange={(trigger) => change({ trigger })} />}
      <Field label="Name" placeholder="Jira" initial={initial.name} colors={colors} onChange={(name) => change({ name })} />
      <Field label="Link, with %s where the search goes" placeholder="example.com/search?q=%s" initial={initial.link} colors={colors} onChange={(link) => change({ link })} />
      {error ? <Text fontSize={14} lineHeight={20} color={colors.primary} layout={{ marginHorizontal: 12 }}>{error}</Text> : null}
      <View layout={{ height: 52, justifyContent: 'center', alignItems: 'center' }} style={{ background: colors.primary, cornerRadius: 26 }} gestureRecognizers={save}>
        <Text fontSize={16} fontWeight="semibold" color={colors.surface}>Save</Text>
      </View>
      {onReset ? <TextButton label="Reset to default" colors={colors} onPress={onReset} /> : null}
    </View>
  )
}

type FieldProps = { label: string; placeholder: string; initial: string; colors: Palette; onChange: (text: string) => void }

function Field({ label, placeholder, initial, colors, onChange }: FieldProps) {
  return (
    <View>
      <Text fontSize={14} fontWeight="medium" color={colors.onSurfaceVariant} layout={{ marginLeft: 12, marginBottom: 6 }}>{label}</Text>
      <View layout={{ height: 52, paddingHorizontal: 16, justifyContent: 'center' }} style={{ background: colors.surfaceContainer, cornerRadius: 16 }}>
        <TextInput defaultValue={initial} placeholder={placeholder} layout={{ height: 52 }} onTextChanged={({ text }) => onChange(text)} />
      </View>
    </View>
  )
}
