function beep(
  ctx: AudioContext,
  frequency: number,
  durationMs: number,
  gain = 0.12,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, ctx.currentTime)
  g.gain.setValueAtTime(0.0001, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000)
  osc.connect(g)
  g.connect(ctx.destination)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + durationMs / 1000 + 0.05)
}

export function ensureAudioContext(): AudioContext {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) {
    throw new Error('Web Audio API не поддерживается')
  }
  const ctx = new Ctx()
  return ctx
}

export async function resumeAudioContext(ctx: AudioContext): Promise<void> {
  if (ctx.state === 'suspended') {
    await ctx.resume()
  }
}

let sharedCtx: AudioContext | null = null

export function getOrCreateAudioContext(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = ensureAudioContext()
  }
  return sharedCtx
}

export function playMetronomeTick(ctx: AudioContext): void {
  beep(ctx, 880, 45, 0.1, 'square')
}

export function playRepComplete(ctx: AudioContext): void {
  beep(ctx, 523.25, 80, 0.14, 'sine')
  window.setTimeout(() => beep(ctx, 659.25, 100, 0.12, 'sine'), 90)
}

export function playSetComplete(ctx: AudioContext): void {
  beep(ctx, 392, 120, 0.15, 'triangle')
  window.setTimeout(() => beep(ctx, 523.25, 140, 0.14, 'triangle'), 130)
  window.setTimeout(() => beep(ctx, 659.25, 180, 0.12, 'triangle'), 290)
}
