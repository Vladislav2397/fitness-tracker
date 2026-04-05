export const SOUND_PREF_KEY = 'fitness-tracker-sound-enabled'

export function loadSoundEnabled(): boolean {
  try {
    const v = localStorage.getItem(SOUND_PREF_KEY)
    if (v === null) return true
    return v === '1' || v === 'true'
  } catch {
    return true
  }
}

export function saveSoundEnabled(on: boolean): void {
  localStorage.setItem(SOUND_PREF_KEY, on ? '1' : '0')
}
