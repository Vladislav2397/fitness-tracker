<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppField from '@/shared/ui/AppField.vue'
import AppTextInput from '@/shared/ui/AppTextInput.vue'

const emit = defineEmits<{
  create: [
    data: {
      name: string
      sets: number
      reps: number
      restDurationBetweenSets: number
      prepDurationBeforeSet: number
    },
  ]
}>()

const name = ref('')
const sets = ref('5')
const reps = ref('30')
const restDurationBetweenSets = ref('5')
const prepDurationBeforeSet = ref('5')
const error = ref('')

function submit(): void {
  error.value = ''
  const n = name.value.trim()
  const s = Number.parseInt(sets.value, 10)
  const r = Number.parseInt(reps.value, 10)
  const rest = Number.parseInt(restDurationBetweenSets.value, 10)
  const prep = Number.parseInt(prepDurationBeforeSet.value, 10)
  if (!n) {
    error.value = 'Введите название упражнения'
    return
  }
  if (!Number.isFinite(s) || s < 1 || s > 999) {
    error.value = 'Подходы: число от 1 до 999'
    return
  }
  if (!Number.isFinite(r) || r < 1 || r > 999) {
    error.value = 'Повторения: число от 1 до 999'
    return
  }
  if (!Number.isFinite(rest) || rest < 0 || rest > 999) {
    error.value = 'Перерыв между подходами: число от 0 до 999 секунд'
    return
  }
  if (!Number.isFinite(prep) || prep < 1 || prep > 999) {
    error.value = 'Подготовка к подходу: число от 1 до 999 секунд'
    return
  }
  emit('create', {
    name: n,
    sets: s,
    reps: r,
    restDurationBetweenSets: rest,
    prepDurationBeforeSet: prep,
  })
  name.value = ''
  sets.value = '5'
  reps.value = '30'
  restDurationBetweenSets.value = '5'
  prepDurationBeforeSet.value = '5'
}
</script>

<template>
  <form class="form" @submit.prevent="submit">
    <h2 class="title">Новая тренировка</h2>
    <AppField id="wf-name" label="Упражнение">
      <AppTextInput id="wf-name" v-model="name" placeholder="Например, подтягивания" autocomplete="off" />
    </AppField>
    <div class="row">
      <AppField id="wf-sets" label="Подходы">
        <AppTextInput id="wf-sets" v-model="sets" inputmode="numeric" autocomplete="off" />
      </AppField>
      <AppField id="wf-reps" label="Повторения">
        <AppTextInput id="wf-reps" v-model="reps" inputmode="numeric" autocomplete="off" />
      </AppField>
    </div>
    <div class="row">
      <AppField id="wf-rest" label="Перерыв между подходами (с)">
        <AppTextInput id="wf-rest" v-model="restDurationBetweenSets" inputmode="numeric" autocomplete="off" />
      </AppField>
      <AppField id="wf-prep" label="Подготовка к подходу (с)">
        <AppTextInput id="wf-prep" v-model="prepDurationBeforeSet" inputmode="numeric" autocomplete="off" />
      </AppField>
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <AppButton type="submit">Сохранить</AppButton>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.1rem;
  background: var(--color-surface);
  border-radius: var(--radius);
  border: 1px solid var(--color-surface-elevated);
}

.title {
  margin: 0;
  font-size: 1.15rem;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.error {
  margin: 0;
  font-size: 0.9rem;
  color: var(--color-warning);
}
</style>
