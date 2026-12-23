import { Linking } from 'nitro-links'
import { remember } from './history'
import { host } from './theme'

export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Saves the query to history and opens its bang's destination in the default browser. Blank queries are ignored. */
export function search(text: string) {
  const query = normalize(text)
  if (!query) return
  remember(query)
  Linking.openURL(host.resolveSearch(query)).catch(console.error)
}
