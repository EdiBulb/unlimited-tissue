// Dependency-free "tissue pull" sound, synthesized with the Web Audio API.
// A short burst of filtered white noise reads as a paper/fabric rustle --
// much closer to a real pull than a musical tone would be.

let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  if (!audioCtx) audioCtx = new AudioCtx()
  return audioCtx
}

/** Plays one short "shhhk" -- call this once per tissue pulled. */
export function playPull() {
  const ctx = getContext()
  if (!ctx) return

  const duration = 0.18
  const bufferSize = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    // White noise, fading out so it doesn't click at the end.
    const fade = 1 - i / bufferSize
    data[i] = (Math.random() * 2 - 1) * fade
  }

  const noise = ctx.createBufferSource()
  noise.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1800, ctx.currentTime)
  filter.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + duration)
  filter.Q.value = 0.7

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.35, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start()
  noise.stop(ctx.currentTime + duration)
}
