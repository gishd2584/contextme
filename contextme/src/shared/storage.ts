import type { ContextProfile, ExtensionSettings, StorageData } from './types'
import { DEFAULT_SETTINGS } from './types'

export async function getStorageData(): Promise<StorageData> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['profiles', 'settings'], (result) => {
      resolve({
        profiles: (result.profiles as ContextProfile[]) || [],
        settings: { ...DEFAULT_SETTINGS, ...(result.settings as Partial<ExtensionSettings> || {}) },
      })
    })
  })
}

export async function saveProfiles(profiles: ContextProfile[]): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ profiles }, resolve)
  })
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set({ settings }, resolve)
  })
}

export async function getActiveProfile(): Promise<ContextProfile | null> {
  const { profiles, settings } = await getStorageData()
  if (settings.activeProfileId) {
    const found = profiles.find(p => p.id === settings.activeProfileId)
    if (found) return found
  }
  return profiles.find(p => p.isDefault) || profiles[0] || null
}

export function generateId(): string {
  return `profile_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}
