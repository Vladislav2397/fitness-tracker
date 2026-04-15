import { computed, ref, watch } from 'vue'
import type { Workout } from '@/entities/workout'
import { loadWorkouts, saveWorkouts } from '@/shared/lib/workouts-storage'

const DEFAULT_REST_DURATION_BETWEEN_SETS_SEC = 5
const DEFAULT_PREP_DURATION_BEFORE_SET_SEC = 5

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

    const sorted = computed(() => [...workouts.value].sort((a, b) => b.createdAt - a.createdAt))

    function addWorkout(w: Omit<Workout, 'id' | 'createdAt'>): Workout {
        const item: Workout = {
            ...w,
            restDurationBetweenSets:
                Number.isFinite(w.restDurationBetweenSets) && w.restDurationBetweenSets >= 0
                    ? Math.floor(w.restDurationBetweenSets)
                    : DEFAULT_REST_DURATION_BETWEEN_SETS_SEC,
            prepDurationBeforeSet:
                Number.isFinite(w.prepDurationBeforeSet) && w.prepDurationBeforeSet >= 1
                    ? Math.floor(w.prepDurationBeforeSet)
                    : DEFAULT_PREP_DURATION_BEFORE_SET_SEC,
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
