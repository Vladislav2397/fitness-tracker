import { computed, onUnmounted, ref, shallowRef, watch, type Ref } from 'vue'
import type { Workout } from '@/entities/workout'
import {
    getOrCreateAudioContext,
    playMetronomeTick,
    playRepComplete,
    playSetComplete,
    resumeAudioContext,
} from '@/shared/lib/workout-audio'
import {
    phaseAtRepOffsetMs,
    phaseLabelRu,
    progressInCurrentPhase,
    REP_DURATION_MS,
    type RepPhase,
} from '@/shared/lib/workout-session-phase'

type CountdownMode = 'prep' | 'rest'

export function useWorkoutSession(workout: Ref<Workout | undefined>, soundEnabled: Ref<boolean>) {
    const isRunning = ref(false)
    const isPaused = ref(false)
    const betweenSets = ref(false)
    const finished = ref(false)

    const currentSet = ref(1)
    const currentRep = ref(1)

    const repStartPerformanceNow = ref(0)
    const totalPausedDuringRepMs = ref(0)
    const pauseBeganAt = ref<number | null>(null)

    const elapsedInRepMs = ref(0)
    const phase = ref<RepPhase>('eccentric')
    const phaseProgress = ref(0)

    const inCountdown = ref(false)
    const countdownMode = ref<CountdownMode>('prep')
    const countdownStartPerformanceNow = ref(0)
    const totalPausedDuringCountdownMs = ref(0)
    const countdownElapsedMs = ref(0)

    let rafId = 0
    let lastMetronomeSecond = -1
    const audioCtx = shallowRef<AudioContext | null>(null)

    const phaseLabel = computed(() => phaseLabelRu(phase.value))
    const countdownDurationMs = computed(() => {
        const w = workout.value
        if (!w) return 0
        if (countdownMode.value === 'rest') {
            return Math.max(0, Math.floor(w.restDurationBetweenSets)) * 1000
        }
        return Math.max(1, Math.floor(w.prepDurationBeforeSet)) * 1000
    })

    function stopRaf(): void {
        if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
        }
    }

    function resetSession(): void {
        stopRaf()
        isRunning.value = false
        isPaused.value = false
        betweenSets.value = false
        finished.value = false
        currentSet.value = 1
        currentRep.value = 1
        totalPausedDuringRepMs.value = 0
        pauseBeganAt.value = null
        elapsedInRepMs.value = 0
        phase.value = 'eccentric'
        phaseProgress.value = 0
        lastMetronomeSecond = -1
        inCountdown.value = false
        countdownMode.value = 'prep'
        countdownStartPerformanceNow.value = 0
        totalPausedDuringCountdownMs.value = 0
        countdownElapsedMs.value = 0
    }

    function effectiveRepElapsedMs(now: number): number {
        let extraPause = 0
        if (isPaused.value && pauseBeganAt.value !== null) {
            extraPause = now - pauseBeganAt.value
        }
        return now - repStartPerformanceNow.value - totalPausedDuringRepMs.value - extraPause
    }

    function effectiveCountdownElapsedMs(now: number): number {
        let extraPause = 0
        if (isPaused.value && pauseBeganAt.value !== null) {
            extraPause = now - pauseBeganAt.value
        }
        return (
            now -
            countdownStartPerformanceNow.value -
            totalPausedDuringCountdownMs.value -
            extraPause
        )
    }

    function startCountdown(mode: CountdownMode): void {
        inCountdown.value = true
        countdownMode.value = mode
        countdownStartPerformanceNow.value = performance.now()
        totalPausedDuringCountdownMs.value = 0
        countdownElapsedMs.value = 0
        repStartPerformanceNow.value = 0
        totalPausedDuringRepMs.value = 0
        pauseBeganAt.value = null
        elapsedInRepMs.value = 0
        phase.value = 'eccentric'
        phaseProgress.value = 0
        lastMetronomeSecond = -1
    }

    function finishCountdownAndBeginRep(): void {
        inCountdown.value = false
        countdownMode.value = 'prep'
        betweenSets.value = false
        repStartPerformanceNow.value = performance.now()
        totalPausedDuringRepMs.value = 0
        pauseBeganAt.value = null
        elapsedInRepMs.value = 0
        phase.value = 'eccentric'
        phaseProgress.value = 0
        lastMetronomeSecond = -1
        countdownElapsedMs.value = 0
        if (soundEnabled.value && audioCtx.value) {
            playMetronomeTick(audioCtx.value)
            lastMetronomeSecond = 0
        }
    }

    function playMetronomeIfNeeded(elapsed: number): void {
        if (!soundEnabled.value || !audioCtx.value) return
        const sec = Math.min(Math.floor(elapsed / 1000), 4)
        if (sec < 0) return
        if (sec > lastMetronomeSecond) {
            for (let s = lastMetronomeSecond + 1; s <= sec; s++) {
                if (s <= 4) playMetronomeTick(audioCtx.value)
            }
            lastMetronomeSecond = sec
        }
    }

    function advanceAfterRep(w: Workout): void {
        lastMetronomeSecond = -1
        if (soundEnabled.value && audioCtx.value) {
            playRepComplete(audioCtx.value)
        }

        if (currentRep.value < w.reps) {
            currentRep.value += 1
            repStartPerformanceNow.value = performance.now()
            totalPausedDuringRepMs.value = 0
            pauseBeganAt.value = null
            return
        }

        if (soundEnabled.value && audioCtx.value) {
            playSetComplete(audioCtx.value)
        }

        if (currentSet.value < w.sets) {
            betweenSets.value = true
            startCountdown('rest')
            return
        }

        finished.value = true
        isRunning.value = false
        stopRaf()
    }

    function tick(): void {
        const w = workout.value
        if (!w || !isRunning.value || finished.value) {
            return
        }

        if (isPaused.value) {
            rafId = requestAnimationFrame(tick)
            return
        }

        const now = performance.now()

        if (inCountdown.value) {
            const cdElapsed = effectiveCountdownElapsedMs(now)
            const durationMs = countdownDurationMs.value
            if (cdElapsed >= durationMs) {
                if (countdownMode.value === 'rest') {
                    betweenSets.value = false
                    currentSet.value += 1
                    currentRep.value = 1
                    startCountdown('prep')
                    // После отдыха ждём явного действия пользователя.
                    pauseBeganAt.value = performance.now()
                    isPaused.value = true
                } else {
                    finishCountdownAndBeginRep()
                }
            } else {
                countdownElapsedMs.value = Math.min(
                    Math.max(cdElapsed, 0),
                    Math.max(0, durationMs - 1),
                )
            }
            rafId = requestAnimationFrame(tick)
            return
        }

        const elapsed = effectiveRepElapsedMs(now)

        if (elapsed >= REP_DURATION_MS) {
            advanceAfterRep(w)
            rafId = requestAnimationFrame(tick)
            return
        }

        const clamped = Math.min(Math.max(elapsed, 0), REP_DURATION_MS - 1)
        elapsedInRepMs.value = clamped
        phase.value = phaseAtRepOffsetMs(clamped)
        phaseProgress.value = progressInCurrentPhase(clamped)

        playMetronomeIfNeeded(Math.min(elapsed, REP_DURATION_MS - 0.001))

        rafId = requestAnimationFrame(tick)
    }

    function startRaf(): void {
        stopRaf()
        rafId = requestAnimationFrame(tick)
    }

    async function start(): Promise<void> {
        const w = workout.value
        if (!w || finished.value) return

        try {
            const ctx = getOrCreateAudioContext()
            await resumeAudioContext(ctx)
            audioCtx.value = ctx
        } catch {
            audioCtx.value = null
        }

        resetSession()
        isRunning.value = true
        betweenSets.value = false
        startCountdown('prep')
        startRaf()
    }

    function pause(): void {
        if (!isRunning.value || isPaused.value || finished.value) return
        pauseBeganAt.value = performance.now()
        isPaused.value = true
    }

    function resume(): void {
        if (!isRunning.value || !isPaused.value) return
        if (pauseBeganAt.value !== null) {
            const delta = performance.now() - pauseBeganAt.value
            if (inCountdown.value) {
                totalPausedDuringCountdownMs.value += delta
            } else {
                totalPausedDuringRepMs.value += delta
            }
            pauseBeganAt.value = null
        }
        isPaused.value = false
    }

    function stop(): void {
        resetSession()
    }

    function nextSet(): void {
        // Переход между подходами теперь выполняется автоматически по окончанию таймера отдыха.
    }

    watch(
        () => workout.value?.id,
        () => {
            resetSession()
        },
    )

    onUnmounted(() => {
        stopRaf()
    })

    return {
        isRunning,
        isPaused,
        betweenSets,
        finished,
        currentSet,
        currentRep,
        elapsedInRepMs,
        phase,
        phaseLabel,
        phaseProgress,
        inCountdown,
        countdownMode,
        countdownDurationMs,
        countdownElapsedMs,
        start,
        pause,
        resume,
        stop,
        nextSet,
    }
}
