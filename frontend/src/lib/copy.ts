import { toast } from './toast'
import { Track } from './types'

export async function copyText(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(done)
  } catch {
    toast.error('Copying was blocked by the browser')
  }
}

export function songList(sentence: string, tracks: Track[]): string {
  return [`I typed "${sentence}" and got this playlist:`, ...tracks.map((t, i) => `${i + 1}. ${t.title}, ${t.artist}`)].join('\n')
}
