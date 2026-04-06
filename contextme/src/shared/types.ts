export interface ProfileFields {
  displayName: string
  role: string
  researchArea: string
  background: string
  customNotes: string
}

export interface ContextProfile {
  id: string
  name: string
  isDefault: boolean
  fields: ProfileFields
  createdAt: number
  updatedAt: number
}

export interface ExtensionSettings {
  autoInject: boolean
  activeProfileId: string | null
  showFloatingButton: boolean
}

export interface StorageData {
  profiles: ContextProfile[]
  settings: ExtensionSettings
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  autoInject: false,
  activeProfileId: null,
  showFloatingButton: true,
}

export const EMPTY_FIELDS: ProfileFields = {
  displayName: '',
  role: '',
  researchArea: '',
  background: '',
  customNotes: '',
}
