export type WorkoutId = string

export interface Workout {
  id: WorkoutId
  name: string
  sets: number
  reps: number
  createdAt: number
}
