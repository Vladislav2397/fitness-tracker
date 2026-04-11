<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useRouter } from 'vue-router'
import type { Workout } from '@/entities/workout'
import { useWorkoutSession } from '@/shared/lib/use-workout-session'
import { PRE_EXERCISE_WAIT_MS, REP_DURATION_MS } from '@/shared/lib/workout-session-phase'
import AppButton from '@/shared/ui/AppButton.vue'

const props = defineProps<{
    workout: Workout
}>()

const soundEnabled = defineModel<boolean>('soundEnabled', { required: true })

const workoutRef = toRef(props, 'workout')
const router = useRouter()

const {
    isRunning,
    isPaused,
    betweenSets,
    finished,
    currentSet,
    currentRep,
    elapsedInRepMs,
    phaseLabel,
    inCountdown,
    countdownElapsedMs,
    start,
    pause,
    resume,
    stop,
    nextSet,
} = useWorkoutSession(workoutRef, soundEnabled)

const circumference = 2 * Math.PI * 42

/** 0 → 1 за полные 5 с повтора; название фазы меняется отдельно */
const repProgress = computed(() => {
    const t = Math.min(Math.max(elapsedInRepMs.value, 0), REP_DURATION_MS)
    return t / REP_DURATION_MS
})

const countdownProgress = computed(() => {
    const t = Math.min(Math.max(countdownElapsedMs.value, 0), PRE_EXERCISE_WAIT_MS)
    return t / PRE_EXERCISE_WAIT_MS
})

const ringDashoffset = computed(() => {
    if (betweenSets.value || (!isRunning.value && !finished.value)) {
        return circumference
    }
    if (inCountdown.value) {
        return circumference * (1 - countdownProgress.value)
    }
    return circumference * (1 - repProgress.value)
})

const statusLine = computed(() => {
    if (finished.value) return 'Тренировка завершена'
    if (betweenSets.value) return 'Отдых между подходами'
    if (!isRunning.value) return 'Нажмите «Начать»'
    if (isPaused.value) return 'Пауза'
    if (inCountdown.value) return 'Подготовка к упражнению'
    return 'Идёт повтор'
})

const repSecondsLeft = computed(() =>
    Math.max(0, Math.ceil((REP_DURATION_MS - elapsedInRepMs.value) / 1000)),
)

const countdownSecondsLeft = computed(() =>
    Math.max(0, Math.ceil((PRE_EXERCISE_WAIT_MS - countdownElapsedMs.value) / 1000)),
)

async function onStart(): Promise<void> {
    await start()
}

function goHome(): void {
    stop()
    void router.push('/')
}
</script>

<template>
    <div class="player">
        <header class="head">
            <h1 class="ex-title">{{ workout.name }}</h1>
            <label class="sound">
                <input v-model="soundEnabled" type="checkbox" />
                <span>Звук</span>
            </label>
        </header>

        <p class="status">{{ statusLine }}</p>

        <div v-if="!finished" class="counters">
            <div class="pill">Подход {{ currentSet }} / {{ workout.sets }}</div>
            <div class="pill">Повтор {{ currentRep }} / {{ workout.reps }}</div>
        </div>

        <div v-if="finished" class="done" aria-live="polite">
            <p class="done-text">Отличная работа.</p>
        </div>

        <div v-else class="ring-wrap" aria-hidden="true">
            <svg class="ring" viewBox="0 0 100 100">
                <circle class="ring-bg" cx="50" cy="50" r="42" />
                <circle
                    class="ring-fg"
                    cx="50"
                    cy="50"
                    r="42"
                    :stroke-dasharray="circumference"
                    :stroke-dashoffset="ringDashoffset"
                    transform="rotate(-90 50 50)"
                />
            </svg>
            <div class="ring-label">
                <template v-if="betweenSets">
                    <span class="phase">Перерыв</span>
                </template>
                <template v-else-if="!isRunning">
                    <span class="phase">Готовы?</span>
                </template>
                <template v-else-if="inCountdown">
                    <span class="phase">До старта</span>
                    <span class="sub">{{ countdownSecondsLeft }} с</span>
                </template>
                <template v-else>
                    <span class="phase">{{ phaseLabel }}</span>
                    <span class="sub">{{ repSecondsLeft }} с</span>
                </template>
            </div>
        </div>

        <div class="controls">
            <template v-if="betweenSets">
                <AppButton variant="primary" @click="nextSet">Следующий подход</AppButton>
                <AppButton variant="ghost" @click="stop">Стоп</AppButton>
            </template>
            <template v-else-if="!isRunning && !finished">
                <AppButton variant="primary" @click="onStart">Начать</AppButton>
            </template>
            <template v-else-if="isRunning && !finished">
                <AppButton v-if="!isPaused" variant="secondary" @click="pause">Пауза</AppButton>
                <AppButton v-else variant="primary" @click="resume">Продолжить</AppButton>
                <AppButton variant="danger" @click="stop">Стоп</AppButton>
            </template>
            <template v-else>
                <AppButton variant="secondary" @click="goHome">К списку</AppButton>
            </template>
        </div>

        <p class="hint">
            Перед первым повтором — пауза {{ PRE_EXERCISE_WAIT_MS / 1000 }} с. Темп: 2 с старт · 1 с пауза ·
            2 с финиш
        </p>
    </div>
</template>

<style scoped>
.player {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-width: 28rem;
    margin: 0 auto;
}

.head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
}

.ex-title {
    margin: 0;
    font-size: 1.35rem;
    line-height: 1.2;
}

.sound {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
    color: var(--color-text-muted);
    white-space: nowrap;
}

.sound input {
    width: 1.1rem;
    height: 1.1rem;
    accent-color: var(--color-accent);
}

.status {
    margin: 0;
    font-size: 0.95rem;
    color: var(--color-text-muted);
}

.counters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.pill {
    padding: 0.4rem 0.75rem;
    border-radius: 999px;
    background: var(--color-surface);
    border: 1px solid var(--color-surface-elevated);
    font-size: 0.88rem;
    font-weight: 600;
}

.ring-wrap {
    position: relative;
    width: min(72vw, 280px);
    height: min(72vw, 280px);
    margin: 0.5rem auto;
}

.ring {
    width: 100%;
    height: 100%;
}

.ring-bg {
    fill: none;
    stroke: var(--color-surface-elevated);
    stroke-width: 8;
}

.ring-fg {
    fill: none;
    stroke: var(--color-accent);
    stroke-width: 8;
    stroke-linecap: round;
}

.ring-label {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    pointer-events: none;
}

.phase {
    font-size: clamp(1.2rem, 5vw, 1.5rem);
    font-weight: 800;
}

.sub {
    margin-top: 0.25rem;
    font-size: 1rem;
    color: var(--color-text-muted);
}

.done {
    padding: 2rem 1rem;
    text-align: center;
}

.done-text {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 700;
}

.controls {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.hint {
    margin: 0;
    font-size: 0.8rem;
    color: var(--color-text-muted);
    line-height: 1.4;
}
</style>
