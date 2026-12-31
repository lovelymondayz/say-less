import { Track } from './types'

export interface Segment {
  text: string
  /** Positions in the track list. Usually one; two when a song starts inside a word like "don't". */
  tracks: number[]
}

/** The same expansion as Normalize in the backend's matcher. */
const CONTRACTIONS: [string, string][] = [
  ["DON'T", 'DO NOT'], ["WON'T", 'WILL NOT'], ["CAN'T", 'CANNOT'], ["ISN'T", 'IS NOT'],
  ["AREN'T", 'ARE NOT'], ["WASN'T", 'WAS NOT'], ["WEREN'T", 'WERE NOT'], ["HAVEN'T", 'HAVE NOT'],
  ["HASN'T", 'HAS NOT'], ["HADN'T", 'HAD NOT'], ["DOESN'T", 'DOES NOT'], ["DIDN'T", 'DID NOT'],
  ["I'M", 'I AM'], ["I'VE", 'I HAVE'], ["I'LL", 'I WILL'], ["I'D", 'I WOULD'],
  ["YOU'RE", 'YOU ARE'], ["YOU'VE", 'YOU HAVE'], ["YOU'LL", 'YOU WILL'],
  ["HE'S", 'HE IS'], ["SHE'S", 'SHE IS'], ["IT'S", 'IT IS'],
  ["WE'RE", 'WE ARE'], ["THEY'RE", 'THEY ARE'],
]

const splitWords = (text: string) => text.split(/\s+/).filter(Boolean)

function normalize(text: string): string[] {
  let s = text.toUpperCase()
  for (const [from, to] of CONTRACTIONS) s = s.split(from).join(to)
  return splitWords(s.replace(/[^\p{L}\p{N}\s]/gu, ''))
}

/**
 * Cuts the sentence, as typed, into the phrases the songs were found for.
 * Returns null when they do not line up, for example after the backend
 * translated an Indonesian sentence.
 */
export function cutSentence(sentence: string, tracks: Track[]): Segment[] | null {
  const tokens = splitWords(sentence)
  const typed = tokens.flatMap((token, at) => normalize(token).map((word) => ({ word, at })))
  const sung = tracks.flatMap((track, i) => splitWords(track.matched_phrase).map((word) => ({ word, i })))
  if (!sung.length || typed.length !== sung.length || typed.some((t, n) => t.word !== sung[n].word)) return null

  const segments: Segment[] = []
  const placed = new Set<number>()
  tokens.forEach((token, at) => {
    const owners = sung.filter((_, n) => typed[n].at === at).map((s) => s.i)
    const last = segments[segments.length - 1]
    // Every phrase is a run of words, so a new first owner starts a new segment.
    // Loose punctuation at the start joins the first phrase.
    if (!last || (last.tracks.length > 0 && owners.length > 0 && !placed.has(owners[0]))) {
      segments.push({ text: token, tracks: [] })
    } else {
      last.text += ` ${token}`
    }
    for (const i of owners) {
      if (!placed.has(i)) segments[segments.length - 1].tracks.push(i)
      placed.add(i)
    }
  })
  return segments
}

/** Share of the different words in the sentence that occur in a song title. */
export function coverageOf(normalized: string, tracks: Track[]): number {
  const words = [...new Set(splitWords(normalized))]
  if (!words.length) return 0
  const titles = tracks.map((t) => t.title.toUpperCase())
  return (words.filter((w) => titles.some((t) => t.includes(w))).length / words.length) * 100
}

/** Same rule as the backend, for songs that arrive without a match type. */
export function matchTypeOf(phrase: string, title: string): Track['match_type'] {
  const p = phrase.toUpperCase()
  const t = title.toUpperCase()
  if (p === t) return 'exact'
  return t.includes(p) || p.includes(t) ? 'phrase' : 'partial'
}

/** The sentence keeps one size from typing to result. Longer ones step down. */
export function sentenceSize(text: string): string {
  if (text.length <= 45) return 'text-4xl md:text-sentence-lg'
  if (text.length <= 110) return 'text-3xl md:text-sentence'
  return 'text-2xl md:text-sentence-sm'
}
