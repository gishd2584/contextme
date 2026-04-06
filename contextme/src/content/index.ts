import { getStorageData, getActiveProfile } from '@/shared/storage'
import { buildContextText, hasContent } from '@/shared/context-builder'
import { getPlatformAdapter } from './adapters'
import { createFloatingUI } from './ui'

let floatingUI: ReturnType<typeof createFloatingUI> | null = null

async function performInjection() {
  const adapter = getPlatformAdapter()
  if (!adapter) return

  const profile = await getActiveProfile()
  if (!profile || !hasContent(profile)) {
    floatingUI?.notify('No context set up yet', 'error')
    return
  }

  const contextText = buildContextText(profile)

  const input = await adapter.waitForInput()
  if (!input) {
    floatingUI?.notify('Input not found — try again', 'error')
    return
  }

  adapter.injectText(input, contextText)
  floatingUI?.notify(`Context injected (${adapter.name})`, 'success')
}

async function init() {
  const adapter = getPlatformAdapter()
  if (!adapter) return

  const { settings } = await getStorageData()

  if (settings.showFloatingButton) {
    floatingUI = createFloatingUI(performInjection)
    document.body.appendChild(floatingUI.element)
  }

  if (settings.autoInject && adapter.isNewConversation()) {
    setTimeout(performInjection, 1200)
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'INJECT_CONTEXT') {
    performInjection().then(() => sendResponse({ ok: true }))
    return true // keep channel open for async response
  }
})

init()
