import type { Bang } from 'app-searchhost'
import { host } from './theme'

export type { Bang }

/** The bang being typed at the end of the query, without its `!`, or undefined. */
export const typedBang = (query: string) => query.match(/(?:^|\s)!(\S*)$/)?.[1]

/** The query with the bang being typed replaced by `trigger`. */
export const completeBang = (query: string, trigger: string) => query.replace(/!\S*$/, `!${trigger} `)

export const siteOf = (bang: Bang) => bang.domain.replace(/^www\./, '')

const engines = ['g', 'ddg', 'brave', 'b', 'sp', 'ecosia', 'qwant']

/** Well-known search engines, plus the current default when it is another bang. */
export function defaultChoices(): Bang[] {
  const triggers = new Set([...engines, host.defaultTrigger])
  return [...triggers].map((trigger) => host.findBang(trigger)).filter((bang) => bang !== undefined)
}

export type BangDraft = { trigger: string; name: string; link: string }

/** Links are edited with `%s` where the search goes, as in browser settings. */
export const draftOf = ({ trigger, name, url }: Bang): BangDraft => ({ trigger, name, link: url.replace('{{{s}}}', '%s') })

/** Turns a draft into a bang to save, or returns what is wrong with it. */
export function parseDraft({ trigger, name, link }: BangDraft): Bang | string {
  const key = trigger.trim().replace(/^!/, '').toLowerCase()
  if (!key || /\s/.test(key)) return 'Enter a bang without spaces, like jira.'
  const url = /^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`
  const domain = url.match(/^https?:\/\/([^/?#\s]+\.[^/?#\s]+)/i)?.[1]
  if (!domain || /\s/.test(url)) return 'Enter the link of a search page.'
  if (!url.includes('%s')) return 'Put %s in the link where the search goes.'
  return { trigger: key, name: name.trim() || domain.replace(/^www\./, ''), domain, url: url.replace('%s', '{{{s}}}'), kind: 'custom' }
}
