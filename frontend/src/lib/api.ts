import { GenerateResult, SharedResult, Track } from './types'

const API_BASE = import.meta.env.VITE_API_BASE || ''

/** The server refused the search and says why: too many in a minute, or too many words. */
export class SearchRefused extends Error {}

async function searchError(res: Response, fallback: string): Promise<Error> {
  const { error } = await res.json().catch(() => ({ error: '' }))
  return (res.status === 429 || res.status === 400) && error ? new SearchRefused(error) : new Error(error || fallback)
}

export const whyFailed = (err: unknown, fallback: string) => (err instanceof SearchRefused ? err.message : fallback)

/** Phones type a curly apostrophe, but the backend only expands "don't" with a straight one. */
const straighten = (text: string) => text.replace(/[\u2018\u2019]/g, "'")

export async function generatePlaylist(text: string, mode: string): Promise<GenerateResult> {
  const res = await fetch(`${API_BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: straighten(text), mode }),
  })
  if (!res.ok) throw await searchError(res, 'Failed to generate playlist')
  return res.json()
}

export async function saveShare(data: any): Promise<{ share_id: string; url: string }> {
  const res = await fetch(`${API_BASE}/api/share`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to save share')
  return res.json()
}

/** Resolves to null when there is no share with this id. */
export async function getShare(id: string): Promise<SharedResult | null> {
  const res = await fetch(`${API_BASE}/api/share/${id}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to load share')
  // The share endpoint calls the coverage "accuracy".
  const { accuracy, ...share } = await res.json()
  return { ...share, tracks: share.tracks ?? [], coverage: accuracy }
}

export async function spotifyLogin(): Promise<string> {
  const res = await fetch(`${API_BASE}/api/spotify/login`)
  if (!res.ok) throw new Error('Failed to initiate login')
  const data = await res.json()
  return data.url
}

export async function createPlaylist(token: string, name: string, trackIDs: string[]): Promise<{ playlist_url: string }> {
  const res = await fetch(`${API_BASE}/api/spotify/playlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Spotify-Token': token },
    body: JSON.stringify({ name, track_ids: trackIDs }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Failed to create playlist')
  }
  return res.json()
}

/** Songs for one phrase. They come without match type, score and phrase. */
export async function searchTrack(phrase: string): Promise<Track[]> {
  const res = await fetch(`${API_BASE}/api/search-track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: phrase }),
  })
  if (!res.ok) throw await searchError(res, 'Failed to search track')
  return (await res.json()).tracks ?? []
}

export async function regeneratePlaylist(text: string, mode: string): Promise<GenerateResult> {
  const res = await fetch(`${API_BASE}/api/regenerate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ original_text: text, mode }),
  })
  if (!res.ok) throw await searchError(res, 'Failed to regenerate')
  return res.json()
}
