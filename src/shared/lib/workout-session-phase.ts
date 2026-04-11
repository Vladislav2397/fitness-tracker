export type RepPhase = 'eccentric' | 'pause' | 'concentric'

const ECCENTRIC_MS = 2000
const PAUSE_MS = 1000

export const REP_DURATION_MS = ECCENTRIC_MS + PAUSE_MS + 2000

/** Пауза перед первым повтором после «Начать» */
export const PRE_EXERCISE_WAIT_MS = 5000

export function phaseAtRepOffsetMs(ms: number): RepPhase {
  const t = Math.max(0, ms)
  if (t < ECCENTRIC_MS) return 'eccentric'
  if (t < ECCENTRIC_MS + PAUSE_MS) return 'pause'
  return 'concentric'
}

export function progressInCurrentPhase(ms: number): number {
  const t = Math.max(0, Math.min(ms, REP_DURATION_MS))
  const p = phaseAtRepOffsetMs(t)
  if (p === 'eccentric') return t / ECCENTRIC_MS
  if (p === 'pause') return (t - ECCENTRIC_MS) / PAUSE_MS
  return (t - ECCENTRIC_MS - PAUSE_MS) / 2000
}

export function phaseLabelRu(phase: RepPhase): string {
  switch (phase) {
    case 'eccentric':
      return 'Старт'
    case 'pause':
      return 'Пауза'
    case 'concentric':
      return 'Финиш'
  }
}
