import { Linking } from 'nitro-links'

/** Keep in sync with `unduckUri` in android/.../SearchActivity.kt. */
export const unduckUrl = (query: string) => `https://unduck.link?q=${encodeURIComponent(query)}`

/** Opens the query on UnDuck in the default browser. Blank queries are ignored. */
export function search(text: string) {
  const query = text.replace(/\s+/g, ' ').trim()
  if (query) Linking.openURL(unduckUrl(query)).catch(console.error)
}
