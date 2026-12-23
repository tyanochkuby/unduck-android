import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { Image, ScrollView, ScrollViewContent, Text, TextInput, View, useKeyboardInset, useSafeAreaInsets } from 'nitro-ui-renderer'
import addIcon from './assets/icons/add.svg'
import backIcon from './assets/icons/back.svg'
import checkIcon from './assets/icons/check.svg'
import closeIcon from './assets/icons/close.svg'
import editIcon from './assets/icons/edit.svg'
import forwardIcon from './assets/icons/forward.svg'
import resetIcon from './assets/icons/reset.svg'
import { BangForm } from './BangForm'
import { BangRow } from './BangRow'
import { defaultChoices, draftOf, type Bang } from './bangs'
import { IconButton } from './IconButton'
import { TextButton } from './TextButton'
import { host, usePalette, type Palette } from './theme'
import { usePress } from './usePress'

type Page = { name: 'main' | 'pickDefault' | 'builtIn' } | { name: 'form'; bang?: Bang }

const emptyDraft = { trigger: '', name: '', link: '' }

function titleOf(page: Page) {
  if (page.name === 'form') return page.bang ? `Edit !${page.bang.trigger}` : 'New bang'
  return { main: 'Bangs', pickDefault: 'Default search', builtIn: 'Built-in bangs' }[page.name]
}

/** Bang settings: where searches without a bang go, the user's own bangs, and changes to the built-in ones. */
export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const colors = usePalette()
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()
  const [pages, setPages] = useState<Page[]>([{ name: 'main' }])
  const [defaultTrigger, setDefaultTrigger] = useState(host.defaultTrigger)
  const [custom, setCustom] = useState(() => host.customBangs)
  const [builtInFilter, setBuiltInFilter] = useState('')
  const page = pages[pages.length - 1]!

  const open = (next: Page) => setPages([...pages, next])
  const back = () => (pages.length === 1 ? onClose() : setPages(pages.slice(0, -1)))
  useEffect(() => host.setOnBack(back))
  useEffect(() => () => host.setOnBack(undefined), [])

  // Reopening the app starts at the search screen, but keeps a half-filled form: its link is often copied from the browser.
  const isEditing = page.name === 'form'
  useLayoutEffect(() => {
    host.setOnVisibilityChanged((visible) => {
      if (visible && !isEditing) onClose()
    })
    return () => host.setOnVisibilityChanged(undefined)
  }, [isEditing, onClose])

  const makeDefault = (trigger: string) => {
    host.defaultTrigger = trigger
    setDefaultTrigger(trigger)
  }
  const save = (bang: Bang, replaced?: Bang) => {
    if (replaced && replaced.trigger !== bang.trigger) {
      host.removeCustomBang(replaced.trigger)
      if (replaced.trigger === defaultTrigger) makeDefault(bang.trigger)
    }
    host.saveCustomBang(bang)
    setCustom(host.customBangs)
    back()
  }
  /** Removes the user's own bangs and resets edited ones. */
  const remove = (bangs: Bang[]) => {
    for (const { trigger } of bangs) host.removeCustomBang(trigger)
    setCustom(host.customBangs)
    if (!host.findBang(defaultTrigger)) makeDefault('g')
  }
  const edit = (bang: Bang) => open({ name: 'form', bang })

  return (
    <View layout={{ flex: 1, paddingTop: insets.top + 8, paddingBottom: insets.bottom + keyboardInset, paddingHorizontal: 10 }} style={{ background: colors.surface }}>
      <View layout={{ flexDirection: 'row', alignItems: 'center', height: 60, marginBottom: 8 }}>
        <IconButton icon={backIcon} colors={colors} onPress={back} />
        <Text fontSize={22} fontWeight="semibold" color={colors.onSurface} layout={{ marginLeft: 6 }}>{titleOf(page)}</Text>
      </View>
      {page.name === 'main' ? (
        <MainPage
          colors={colors}
          defaultTrigger={defaultTrigger}
          custom={custom}
          onMakeDefault={(bang) => makeDefault(bang.trigger)}
          onPickDefault={() => open({ name: 'pickDefault' })}
          onAdd={() => open({ name: 'form' })}
          onBrowse={() => {
            setBuiltInFilter('')
            open({ name: 'builtIn' })
          }}
          onEdit={edit}
          onRemove={remove}
        />
      ) : null}
      {page.name === 'pickDefault' ? <DefaultPicker colors={colors} selected={defaultTrigger} onPick={(bang) => {
        makeDefault(bang.trigger)
        back()
      }} /> : null}
      {page.name === 'builtIn' ? <BuiltInBangs colors={colors} custom={custom} filter={builtInFilter} onFilter={setBuiltInFilter} onEdit={edit} onRemove={remove} /> : null}
      {page.name === 'form' ? (
        <Scroll>
          <BangForm
            initial={page.bang ? draftOf(page.bang) : emptyDraft}
            colors={colors}
            hasFixedTrigger={page.bang !== undefined && page.bang.kind !== 'custom'}
            onSave={(bang) => save(bang, page.bang)}
            onReset={page.bang?.kind === 'edited' ? () => {
              remove([page.bang!])
              back()
            } : undefined}
          />
        </Scroll>
      ) : null}
    </View>
  )
}

type EditProps = { colors: Palette; onEdit: (bang: Bang) => void; onRemove: (bangs: Bang[]) => void }

type MainPageProps = EditProps & {
  defaultTrigger: string
  custom: Bang[]
  onMakeDefault: (bang: Bang) => void
  onPickDefault: () => void
  onAdd: () => void
  onBrowse: () => void
}

function MainPage({ colors, defaultTrigger, custom, onMakeDefault, onPickDefault, onAdd, onBrowse, onEdit, onRemove }: MainPageProps) {
  const own = custom.filter((bang) => bang.kind === 'custom')
  const edited = custom.filter((bang) => bang.kind === 'edited')
  return (
    <Scroll>
      <SectionTitle colors={colors} title="Searches without a bang go to" />
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 4 }}>
        {defaultChoices().map((bang) => <Choice key={bang.trigger} label={bang.name} colors={colors} selected={bang.trigger === defaultTrigger} onPress={() => onMakeDefault(bang)} />)}
        <Choice label="Other…" colors={colors} onPress={onPickDefault} />
      </View>
      <SectionTitle colors={colors} title="Your bangs" />
      <View layout={{ gap: 8, paddingHorizontal: 4 }}>
        {own.map((bang) => <Card key={bang.trigger} colors={colors}><EditableRow bang={bang} colors={colors} onEdit={onEdit} onRemove={onRemove} /></Card>)}
        <ActionCard label="Add a bang" icon={addIcon} colors={colors} onPress={onAdd} />
      </View>
      <SectionTitle colors={colors} title="Built-in bangs">
        {edited.length ? <ResetAll key={edited.length} count={edited.length} colors={colors} onReset={() => onRemove(edited)} /> : null}
      </SectionTitle>
      <View layout={{ gap: 8, paddingHorizontal: 4 }}>
        {edited.map((bang) => <Card key={bang.trigger} colors={colors}><EditableRow bang={bang} colors={colors} onEdit={onEdit} onRemove={onRemove} /></Card>)}
        <ActionCard label="See and edit all" icon={forwardIcon} colors={colors} onPress={onBrowse} />
      </View>
    </Scroll>
  )
}

type BuiltInBangsProps = EditProps & { custom: Bang[]; filter: string; onFilter: (text: string) => void }

/** The built-in bangs, edited ones first. Tap one to change it. */
function BuiltInBangs({ colors, custom, filter, onFilter, onEdit, onRemove }: BuiltInBangsProps) {
  const text = bangFilter(filter)
  const edited = text ? [] : custom.filter((bang) => bang.kind === 'edited')
  const bangs = [...edited, ...without(host.suggestBangs(text, 40), edited).filter((bang) => bang.kind !== 'custom')]
  return (
    <>
      <FilterField colors={colors} initial={filter} onChange={onFilter} />
      <Scroll>
        {bangs.map((bang) => <EditableRow key={bang.trigger} bang={bang} colors={colors} onEdit={onEdit} onRemove={onRemove} />)}
      </Scroll>
    </>
  )
}

/** Every bang, to choose where searches without one go. The current choice and the user's bangs are on top until something is typed. */
function DefaultPicker({ colors, selected, onPick }: { colors: Palette; selected: string; onPick: (bang: Bang) => void }) {
  const [filter, setFilter] = useState('')
  const text = bangFilter(filter)
  const current = host.findBang(selected)
  const pinned = text || !current ? [] : [current, ...without(host.customBangs, [current])]
  return (
    <>
      <FilterField colors={colors} initial="" onChange={setFilter} />
      <Scroll>
        {[...pinned, ...without(host.suggestBangs(text, 40), pinned)].map((bang) => (
          <BangRow key={bang.trigger} bang={bang} colors={colors} selected={bang.trigger === selected} onPress={() => onPick(bang)}>
            {bang.trigger === selected ? <DefaultBadge colors={colors} /> : null}
          </BangRow>
        ))}
      </Scroll>
    </>
  )
}

const bangFilter = (text: string) => text.trim().replace(/^!/, '')

const without = (bangs: Bang[], excluded: Bang[]) => bangs.filter((bang) => excluded.every((other) => other.trigger !== bang.trigger))

/** A bang to edit. Own bangs can be removed, edited built-in ones reset. */
function EditableRow({ bang, colors, onEdit, onRemove }: EditProps & { bang: Bang }) {
  return (
    <BangRow bang={bang} colors={colors} selected={bang.kind === 'edited'} onPress={() => onEdit(bang)}>
      {bang.kind === 'builtIn' ? null : <IconButton icon={bang.kind === 'edited' ? resetIcon : closeIcon} colors={colors} width={44} onPress={() => onRemove([bang])} />}
      <IconButton icon={editIcon} colors={colors} width={44} onPress={() => onEdit(bang)} />
    </BangRow>
  )
}

/** Resets on the second tap, because the edits can't be brought back. */
function ResetAll({ count, colors, onReset }: { count: number; colors: Palette; onReset: () => void }) {
  const [isConfirming, setIsConfirming] = useState(false)
  return <TextButton label={isConfirming ? `Tap again to reset ${count}` : 'Reset to default'} colors={colors} onPress={() => (isConfirming ? onReset() : setIsConfirming(true))} />
}

function FilterField({ colors, initial, onChange }: { colors: Palette; initial: string; onChange: (text: string) => void }) {
  return (
    <View layout={{ height: 52, paddingHorizontal: 18, marginHorizontal: 4, marginBottom: 8, justifyContent: 'center' }} style={{ background: colors.surfaceContainer, cornerRadius: 26 }}>
      <TextInput defaultValue={initial} placeholder="Find a site or !bang" layout={{ height: 52 }} onTextChanged={({ text }) => onChange(text)} />
    </View>
  )
}

function Scroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <ScrollViewContent layout={{ paddingBottom: 32 }}>{children}</ScrollViewContent>
    </ScrollView>
  )
}

/** A section heading. `children` is a button at its end. */
function SectionTitle({ colors, title, children }: { colors: Palette; title: string; children?: ReactNode }) {
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', height: 44, marginTop: 10, paddingLeft: 18 }}>
      <Text fontSize={14} fontWeight="semibold" color={colors.primary} layout={{ flex: 1 }}>{title}</Text>
      {children}
    </View>
  )
}

function Card({ colors, children }: { colors: Palette; children: ReactNode }) {
  return <View layout={{ paddingVertical: 4 }} style={{ background: colors.surfaceContainer, cornerRadius: 20 }}>{children}</View>
}

function ActionCard({ label, icon, colors, onPress }: { label: string; icon: typeof addIcon; colors: Palette; onPress: () => void }) {
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 20, gap: 14 }} style={{ background: colors.primaryContainer, cornerRadius: 20 }} gestureRecognizers={usePress(onPress)}>
      <Image image={icon} resizeMode="contain" layout={{ width: 22, height: 22 }} style={{ tintColor: colors.primary }} />
      <Text fontSize={16} fontWeight="medium" color={colors.primary}>{label}</Text>
    </View>
  )
}

function DefaultBadge({ colors }: { colors: Palette }) {
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 14 }}>
      <Image image={checkIcon} resizeMode="contain" layout={{ width: 18, height: 18 }} style={{ tintColor: colors.primary }} />
      <Text fontSize={14} fontWeight="medium" color={colors.primary}>Default</Text>
    </View>
  )
}

function Choice({ label, colors, selected, onPress }: { label: string; colors: Palette; selected?: boolean; onPress: () => void }) {
  return (
    <View layout={{ height: 44, paddingHorizontal: 18, justifyContent: 'center' }} style={{ background: selected ? colors.primary : colors.surfaceContainer, cornerRadius: selected ? 22 : 14 }} gestureRecognizers={usePress(onPress)}>
      <Text fontSize={15} fontWeight={selected ? 'semibold' : 'medium'} color={selected ? colors.surface : colors.onSurface}>{label}</Text>
    </View>
  )
}
