import { useEffect, useState } from 'react'
import type { ContextProfile, ExtensionSettings } from '@/shared/types'
import { getStorageData, saveSettings } from '@/shared/storage'
import { buildContextText, hasContent } from '@/shared/context-builder'

const SUPPORTED_HOSTS = [
  'claude.ai',
  'chat.openai.com',
  'chatgpt.com',
  'gemini.google.com',
  'perplexity.ai',
  'copilot.microsoft.com',
]

export default function Popup() {
  const [profile, setProfile] = useState<ContextProfile | null>(null)
  const [settings, setSettings] = useState<ExtensionSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [injectStatus, setInjectStatus] = useState<'idle' | 'ok' | 'error' | 'nopage'>('idle')

  useEffect(() => {
    getStorageData().then(({ profiles, settings }) => {
      const active =
        profiles.find(p => p.id === settings.activeProfileId) ||
        profiles.find(p => p.isDefault) ||
        profiles[0] ||
        null
      setProfile(active)
      setSettings(settings)
      setLoading(false)
    })
  }, [])

  const handleInject = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab.id || !tab.url) return

    const isSupported = SUPPORTED_HOSTS.some(h => tab.url!.includes(h))
    if (!isSupported) {
      setInjectStatus('nopage')
      setTimeout(() => setInjectStatus('idle'), 2500)
      return
    }

    try {
      await chrome.tabs.sendMessage(tab.id, { type: 'INJECT_CONTEXT' })
      setInjectStatus('ok')
    } catch {
      setInjectStatus('error')
    }
    setTimeout(() => setInjectStatus('idle'), 2000)
  }

  const toggleAutoInject = async () => {
    if (!settings) return
    const updated = { ...settings, autoInject: !settings.autoInject }
    setSettings(updated)
    await saveSettings(updated)
  }

  const openOptions = () => chrome.runtime.openOptionsPage()

  if (loading) {
    return (
      <div className="w-72 h-24 flex items-center justify-center bg-white">
        <div className="text-gray-400 text-sm">Loading…</div>
      </div>
    )
  }

  const contextReady = profile && hasContent(profile)
  const contextText = contextReady ? buildContextText(profile) : ''

  return (
    <div className="w-72 bg-white select-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <span className="font-semibold text-gray-900 text-sm">ContextMe</span>
        </div>
        <button onClick={openOptions} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
          Settings
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Profile card */}
        {contextReady ? (
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-0.5">Active profile</div>
            <div className="text-sm font-medium text-gray-800">{profile.name}</div>
            <div className="mt-1.5 text-xs text-gray-500 line-clamp-2 leading-relaxed font-mono bg-white rounded px-2 py-1.5 border border-gray-100">
              {contextText.split('\n').filter(Boolean).slice(1).join(' · ')}
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-center">
            <p className="text-xs text-amber-700">
              {profile ? 'Profile has no content yet.' : 'No profile created.'}
            </p>
            <button onClick={openOptions} className="mt-1 text-xs font-semibold text-amber-600 hover:text-amber-700">
              Set up your context →
            </button>
          </div>
        )}

        {/* Inject button */}
        {contextReady && (
          <button
            onClick={handleInject}
            className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
              injectStatus === 'ok'
                ? 'bg-green-500 text-white'
                : injectStatus === 'error' || injectStatus === 'nopage'
                ? 'bg-red-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {injectStatus === 'ok' && '✓ Context injected!'}
            {injectStatus === 'error' && 'Failed — reload the page'}
            {injectStatus === 'nopage' && 'Open an AI chat first'}
            {injectStatus === 'idle' && 'Inject Context Now'}
          </button>
        )}

        {/* Auto-inject toggle */}
        {contextReady && settings && (
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-700">Auto-inject</div>
              <div className="text-xs text-gray-400">On new conversations</div>
            </div>
            <button
              onClick={toggleAutoInject}
              aria-label="Toggle auto-inject"
              className={`relative w-10 h-6 rounded-full transition-colors ${
                settings.autoInject ? 'bg-indigo-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  settings.autoInject ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-100">
        <button
          onClick={openOptions}
          className="w-full text-xs text-center text-gray-400 hover:text-gray-500"
        >
          Manage profiles →
        </button>
      </div>
    </div>
  )
}
