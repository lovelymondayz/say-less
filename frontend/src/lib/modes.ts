/** What the three modes do in the backend's matcher. */
export const MODES = [
  { id: 'exact', label: 'Exact', desc: 'First looks for one song with your whole sentence in its title.' },
  { id: 'smart', label: 'Smart', desc: 'One song for most of the sentence, or one song per phrase.' },
  { id: 'chaos', label: 'Chaos', desc: 'Like Smart, but less picky about how close a title is.' },
]
