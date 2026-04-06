import { useEffect, useState } from 'react'
import type { ContextProfile, ExtensionSettings, ProfileFields } from '@/shared/types'
import { EMPTY_FIELDS, DEFAULT_SETTINGS } from '@/shared/types'
import {
  getStorageData,
  saveProfiles,
  saveSettings,
  generateId,
} from '@/shared/storage'
import { buildContextText, hasContent } from '@/shared/context-builder'

function createProfile(name: string): ContextProfile {
  return {
    id: generateId(),
    name,
    isDefault: false,
    fields: { ...EMPTY_FIELDS },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

export default function Options() {
  const [profiles, setProfiles] = useState<ContextProfile[]>([])
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draftFields, setDraftFields] = useState<ProfileFields>({ ...EMPTY_FIELDS })
  const [draftName, setDraftName] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStorageData().then(({ profiles, settings }) => {
      setProfiles(profiles)
      setSettings(settings)
      if (profiles.length > 0) {
        const active =
          profiles.find(p => p.id === settings.activeProfileId) ||
          profiles.find(p => p.isDefault) ||
          profiles[0]
        selectProfile(active)
      }
      setLoading(false)
    })
  }, [])

  function selectProfile(p: ContextProfile) {
    setSelectedId(p.id)
    setDraftFields({ ...p.fields })
    setDraftName(p.name)
  }

  const selectedProfile = profiles.find(p => p.id === selectedId) || null

  const handleAddProfile = async () => {
    const newProfile = createProfile(`Profile ${profiles.length + 1}`)
    if (profiles.length === 0) newProfile.isDefault = true
    const updated = [...profiles, newProfile]
    setProfiles(updated)
    await saveProfiles(updated)
    selectProfile(newProfile)
  }

  const handleDeleteProfile = async (id: string) => {
    const updated = profiles.filter(p => p.id !== id)
    if (updated.length > 0 && !updated.find(p => p.isDefault)) {
      updated[0].isDefault = true
    }
    setProfiles(updated)
    await saveProfiles(updated)
    if (selectedId === id) {
      if (updated.length > 0) selectProfile(updated[0])
      else setSelectedId(null)
    }
  }

  const handleSaveProfile = async () => {
    if (!selectedId) return
    const updated = profiles.map(p =>
      p.id === selectedId
        ? { ...p, name: draftName, fields: { ...draftFields }, updatedAt: Date.now() }
        : p
    )
    setProfiles(updated)
    await saveProfiles(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSetActive = async (id: string) => {
    const updated = { ...settings, activeProfileId: id }
    setSettings(updated)
    await saveSettings(updated)
  }

  const handleToggleSetting = async (key: keyof ExtensionSettings) => {
    const updated = { ...settings, [key]: !settings[key] }
    setSettings(updated)
    await saveSettings(updated)
  }

  const previewText = selectedProfile
    ? buildContextText({ ...selectedProfile, name: draftName, fields: draftFields })
    : ''

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Loading…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <h1 className="text-lg font-semibold text-gray-900">ContextMe</h1>
        <span className="text-sm text-gray-400 ml-1">Settings</span>
      </header>

      <div className="max-w-4xl mx-auto p-6 grid grid-cols-[220px_1fr] gap-6">
        {/* Sidebar — profile list */}
        <aside>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Profiles</span>
              <button
                onClick={handleAddProfile}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold"
              >
                + New
              </button>
            </div>
            {profiles.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-gray-400">
                No profiles yet
              </div>
            ) : (
              <ul>
                {profiles.map(p => (
                  <li key={p.id}>
                    <button
                      onClick={() => selectProfile(p)}
                      className={`w-full text-left px-3 py-2.5 flex items-center justify-between group hover:bg-gray-50 transition-colors ${
                        selectedId === p.id ? 'bg-indigo-50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm font-medium truncate ${selectedId === p.id ? 'text-indigo-700' : 'text-gray-800'}`}>
                          {p.name}
                        </div>
                        {settings.activeProfileId === p.id || (!settings.activeProfileId && p.isDefault) ? (
                          <span className="text-xs text-indigo-500 font-medium">Active</span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            {hasContent(p) ? 'Has content' : 'Empty'}
                          </span>
                        )}
                      </div>
                      {profiles.length > 1 && (
                        <button
                          onClick={e => { e.stopPropagation(); handleDeleteProfile(p.id) }}
                          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity ml-2 shrink-0"
                          aria-label="Delete profile"
                        >
                          ×
                        </button>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Global settings */}
          <div className="mt-4 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-gray-100">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Global</span>
            </div>
            <div className="p-3 space-y-3">
              <ToggleRow
                label="Auto-inject"
                description="On new conversations"
                checked={settings.autoInject}
                onChange={() => handleToggleSetting('autoInject')}
              />
              <ToggleRow
                label="Floating button"
                description="Show on AI chat pages"
                checked={settings.showFloatingButton}
                onChange={() => handleToggleSetting('showFloatingButton')}
              />
            </div>
          </div>
        </aside>

        {/* Main — profile editor */}
        <main>
          {selectedProfile ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900">Edit Profile</h2>
                <button
                  onClick={() => handleSetActive(selectedProfile.id)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                    settings.activeProfileId === selectedProfile.id || (!settings.activeProfileId && selectedProfile.isDefault)
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
                  }`}
                >
                  {settings.activeProfileId === selectedProfile.id || (!settings.activeProfileId && selectedProfile.isDefault)
                    ? '✓ Active profile'
                    : 'Set as active'}
                </button>
              </div>

              <Field
                label="Profile Name"
                value={draftName}
                onChange={v => setDraftName(v)}
                placeholder="e.g. Main Profile"
              />

              <div className="border-t border-gray-100 pt-4 space-y-4">
                <p className="text-xs text-gray-400">This information will be injected into AI chats as context.</p>

                <Field
                  label="Your Name"
                  value={draftFields.displayName}
                  onChange={v => setDraftFields(f => ({ ...f, displayName: v }))}
                  placeholder="e.g. Alex Chen"
                />
                <Field
                  label="Role / Occupation"
                  value={draftFields.role}
                  onChange={v => setDraftFields(f => ({ ...f, role: v }))}
                  placeholder="e.g. PhD Researcher, Software Engineer"
                />
                <Field
                  label="Research / Work Area"
                  value={draftFields.researchArea}
                  onChange={v => setDraftFields(f => ({ ...f, researchArea: v }))}
                  placeholder="e.g. Machine Learning, NLP, Remote Sensing"
                />
                <Field
                  label="Background"
                  value={draftFields.background}
                  onChange={v => setDraftFields(f => ({ ...f, background: v }))}
                  placeholder="e.g. 3rd year PhD at Tsinghua, previously at..."
                  multiline
                />
                <Field
                  label="Additional Context"
                  value={draftFields.customNotes}
                  onChange={v => setDraftFields(f => ({ ...f, customNotes: v }))}
                  placeholder="e.g. I prefer technical depth, I work in Python, I'm a morning person..."
                  multiline
                />
              </div>

              {/* Preview */}
              {previewText && (
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-500">
                    Preview — what gets injected
                  </div>
                  <pre className="px-3 py-3 text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
                    {previewText}
                  </pre>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={handleSaveProfile}
                  className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    saved
                      ? 'bg-green-500 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {saved ? '✓ Saved!' : 'Save Profile'}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="text-gray-400 text-sm mb-3">No profile selected</div>
              <button
                onClick={handleAddProfile}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg font-medium"
              >
                Create your first profile
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  multiline?: boolean
}) {
  const base =
    'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all'
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${base} resize-none`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={base}
        />
      )}
    </div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-sm text-gray-700">{label}</div>
        <div className="text-xs text-gray-400">{description}</div>
      </div>
      <button
        onClick={onChange}
        aria-label={label}
        className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-indigo-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
