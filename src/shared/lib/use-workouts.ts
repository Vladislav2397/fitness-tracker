import { computed, ref, watch } from 'vue'
import type { Workout } from '@/entities/workout'
import { loadWorkouts, saveWorkouts } from '@/shared/lib/workouts-storage'

export function useWorkouts() {
  const workouts = ref<Workout[]>([])

  function hydrate(): void {
    workouts.value = loadWorkouts()
  }

  function persist(): void {
    saveWorkouts(workouts.value)
  }

  hydrate()

  watch(
    workouts,
    () => {
      persist()
    },
    { deep: true },
  )

  const sorted = computed(() =>
    [...workouts.value].sort((a, b) => b.createdAt - a.createdAt),
  )

  function addWorkout(w: Omit<Workout, 'id' | 'createdAt'>): Workout {
    const item: Workout = {
      ...w,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    workouts.value = [item, ...workouts.value]
    return item
  }

  function removeWorkout(id: string): void {
    workouts.value = workouts.value.filter((w) => w.id !== id)
  }

  function getById(id: string): Workout | undefined {
    return workouts.value.find((w) => w.id === id)
  }

  return {
    workouts: sorted,
    hydrate,
    addWorkout,
    removeWorkout,
    getById,
  }
}
