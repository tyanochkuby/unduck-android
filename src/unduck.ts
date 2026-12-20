import { Linking } from 'nitro-links'
import { remember } from './history'

/** Keep in sync with `unduckUri` in android/.../SearchActivity.kt. */
export const unduckUrl = (query: string) => `https://unduck.link?q=${encodeURIComponent(query)}`

export const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

/** Saves the query to history and opens it on UnDuck in the default browser. Blank queries are ignored. */
export function search(text: string) {
  const query = normalize(text)
  if (!query) return
  remember(query)
  Linking.openURL(unduckUrl(query)).catch(console.error)
}
