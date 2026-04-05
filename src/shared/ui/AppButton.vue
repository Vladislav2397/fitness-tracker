<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    disabled?: boolean
    type?: 'button' | 'submit'
  }>(),
  { variant: 'primary', type: 'button' },
)
</script>

<template>
  <button
    class="app-btn"
    :class="variant"
    :disabled="disabled"
    :type="type"
  >
    <slot />
  </button>
</template>

<style scoped>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 48px;
  padding: 0.65rem 1.1rem;
  border: none;
  border-radius: var(--radius);
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition:
    background 0.15s,
    opacity 0.15s,
    transform 0.08s;
}

.app-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.app-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.app-btn.primary {
  background: var(--color-accent);
  color: #06261a;
}

.app-btn.secondary {
  background: var(--color-surface-elevated);
  color: var(--color-text);
}

.app-btn.ghost {
  background: transparent;
  color: var(--color-text-muted);
  border: 1px solid var(--color-surface-elevated);
}

.app-btn.danger {
  background: var(--color-danger);
  color: #1a0505;
}
</style>
