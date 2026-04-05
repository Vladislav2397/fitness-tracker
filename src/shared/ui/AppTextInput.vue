<script setup lang="ts">
const model = defineModel<string>({ required: true })

defineProps<{
  id: string
  inputmode?: 'text' | 'numeric' | 'decimal'
  autocomplete?: string
  placeholder?: string
}>()
</script>

<template>
  <input
    :id="id"
    v-model="model"
    class="input"
    type="text"
    :inputmode="inputmode"
    :autocomplete="autocomplete"
    :placeholder="placeholder"
  />
</template>

<style scoped>
.input {
  width: 100%;
  min-height: 48px;
  padding: 0.65rem 0.85rem;
  border: 1px solid var(--color-surface-elevated);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-text);
}

.input:focus {
  outline: 2px solid var(--color-accent-dim);
  outline-offset: 1px;
}
</style>
