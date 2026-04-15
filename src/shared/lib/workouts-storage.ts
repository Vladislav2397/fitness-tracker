import type { Workout } from '@/entities/workout'

export const WORKOUTS_STORAGE_KEY = 'fitness-tracker-workouts'
const DEFAULT_REST_DURATION_BETWEEN_SETS_SEC = 5
const DEFAULT_PREP_DURATION_BEFORE_SET_SEC = 5

function isWorkoutBase(x: unknown): x is Omit<Workout, 'restDurationBetweenSets' | 'prepDurationBeforeSet'> {
  if (x === null || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return (
    typeof o.id === 'string' &&
    typeof o.name === 'string' &&
    typeof o.sets === 'number' &&
    typeof o.reps === 'number' &&
    typeof o.createdAt === 'number' &&
    Number.isFinite(o.sets) &&
    Number.isFinite(o.reps) &&
    o.sets >= 1 &&
    o.reps >= 1
  )
}

function toOptionalDurationSeconds(value: unknown, min: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  if (value < min) return undefined
  return Math.floor(value)
}

function normalizeWorkout(x: unknown): Workout | null {
  if (!isWorkoutBase(x)) return null
  const o = x as Record<string, unknown>
  const restDurationBetweenSets =
    toOptionalDurationSeconds(o.restDurationBetweenSets, 0) ?? DEFAULT_REST_DURATION_BETWEEN_SETS_SEC
  const prepDurationBeforeSet =
    toOptionalDurationSeconds(o.prepDurationBeforeSet, 1) ?? DEFAULT_PREP_DURATION_BEFORE_SET_SEC

  return {
    id: o.id as string,
    name: o.name as string,
    sets: o.sets as number,
    reps: o.reps as number,
    createdAt: o.createdAt as number,
    restDurationBetweenSets,
    prepDurationBeforeSet,
  }
}

export function loadWorkouts(): Workout[] {
  try {
    const raw = localStorage.getItem(WORKOUTS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item) => normalizeWorkout(item))
      .filter((item): item is Workout => item !== null)
  } catch {
    return []
  }
}

export function saveWorkouts(workouts: Workout[]): void {
  localStorage.setItem(WORKOUTS_STORAGE_KEY, JSON.stringify(workouts))
}
