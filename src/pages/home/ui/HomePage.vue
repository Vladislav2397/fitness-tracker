<script setup lang="ts">
import { useRouter } from 'vue-router'
import WorkoutCreateForm from '@/features/workout-create/ui/WorkoutCreateForm.vue'
import { useWorkouts } from '@/shared/lib/use-workouts'
import WorkoutListWidget from '@/widgets/workout-list/ui/WorkoutListWidget.vue'

const router = useRouter()
const { workouts, addWorkout, removeWorkout } = useWorkouts()

function onCreate(data: {
    name: string
    sets: number
    reps: number
    restDurationBetweenSets: number
    prepDurationBeforeSet: number
}): void {
    addWorkout(data)
}

function onStart(id: string): void {
    void router.push({ name: 'session', params: { id } })
}

function onRemove(id: string): void {
    removeWorkout(id)
}
</script>

<template>
    <div class="page">
        <header class="hero">
            <h1 class="title">Трекер тренировок</h1>
            <p class="lead">Подходы и повторы под метроном — без регистрации, данные в браузере.</p>
        </header>
        <WorkoutCreateForm @create="onCreate" />
        <WorkoutListWidget :items="workouts" @start="onStart" @remove="onRemove" />
    </div>
</template>

<style scoped>
.page {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: calc(var(--safe-top) + 1rem) calc(var(--safe-right) + 1rem)
        calc(var(--safe-bottom) + 1.25rem) calc(var(--safe-left) + 1rem);
    max-width: 32rem;
    margin: 0 auto;
}

.hero {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.title {
    margin: 0;
    font-size: 1.65rem;
    letter-spacing: -0.02em;
}

.lead {
    margin: 0;
    font-size: 0.95rem;
    color: var(--color-text-muted);
}
</style>
