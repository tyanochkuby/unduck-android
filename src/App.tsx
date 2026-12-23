import { useState } from 'react'
import { SearchScreen } from './SearchScreen'
import { SettingsScreen } from './SettingsScreen'

export function App() {
  const [isInSettings, setIsInSettings] = useState(false)
  return isInSettings
    ? <SettingsScreen onClose={() => setIsInSettings(false)} />
    : <SearchScreen onOpenSettings={() => setIsInSettings(true)} />
}
