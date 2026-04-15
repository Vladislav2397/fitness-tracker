export type WorkoutId = string

export interface Workout {
  id: WorkoutId
  name: string
  sets: number
  reps: number
  restDurationBetweenSets: number
  prepDurationBeforeSet: number
  createdAt: number
}
