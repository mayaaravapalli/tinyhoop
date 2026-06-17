export const SWISH_QUIPS = [
  'swish!',
  'nothing but net.',
  'chef\'s kiss.',
  'automatic.',
  'too easy.',
  'from downtown? almost.',
  'heating up.',
  'pure buckets.',
]

export const MISS_QUIPS = [
  'short.',
  'long.',
  'rim rejected you.',
  'brick city.',
  'back to the lab.',
  'close though.',
]

export function pickSwish(): string {
  return SWISH_QUIPS[Math.floor(Math.random() * SWISH_QUIPS.length)]!
}

export function pickMiss(): string {
  return MISS_QUIPS[Math.floor(Math.random() * MISS_QUIPS.length)]!
}

let audioCtx: AudioContext | null = null

function getAudio() {
  if (!audioCtx) audioCtx = new AudioContext()
  return audioCtx
}

export function playShootSound() {
  try {
    const ctx = getAudio()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(180, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.08)
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.11)
  } catch {
    // audio optional
  }
}

export function playSwishSound() {
  try {
    const ctx = getAudio()
    const now = ctx.currentTime
    ;[523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = now + i * 0.06
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.1, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.23)
    })
  } catch {
    // audio optional
  }
}

export function playRimSound() {
  try {
    const ctx = getAudio()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(320, now)
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.08)
    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.13)
  } catch {
    // audio optional
  }
}

export function playBounceSound() {
  try {
    const ctx = getAudio()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(140, now)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.09)
  } catch {
    // audio optional
  }
}
