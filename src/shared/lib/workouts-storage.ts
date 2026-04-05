import type { Workout } from '@/entities/workout'

export const WORKOUTS_STORAGE_KEY = 'fitness-tracker-workouts'

function isWorkout(x: unknown): x is Workout {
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

export function loadWorkouts(): Workout[] {
  try {
    const raw = localStorage.getItem(WORKOUTS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isWorkout)
  } catch {
    return []
  }
}

export function saveWorkouts(workouts: Workout[]): void {
  localStorage.setItem(WORKOUTS_STORAGE_KEY, JSON.stringify(workouts))
}
