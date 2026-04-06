export interface PlatformAdapter {
  name: string
  isNewConversation(): boolean
  waitForInput(): Promise<HTMLElement | null>
  injectText(element: HTMLElement, text: string): void
}

function waitForElement(selector: string, timeout = 5000): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const el = document.querySelector<HTMLElement>(selector)
    if (el) return resolve(el)

    const observer = new MutationObserver(() => {
      const found = document.querySelector<HTMLElement>(selector)
      if (found) {
        observer.disconnect()
        resolve(found)
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
    setTimeout(() => {
      observer.disconnect()
      resolve(null)
    }, timeout)
  })
}

function injectIntoContentEditable(element: HTMLElement, text: string) {
  element.focus()
  // Move caret to start so context is prepended
  const sel = window.getSelection()
  if (sel) {
    const range = document.createRange()
    range.setStart(element, 0)
    range.collapse(true)
    sel.removeAllRanges()
    sel.addRange(range)
  }
  // execCommand works for contenteditable in most browsers
  const ok = document.execCommand('insertText', false, text)
  if (!ok) {
    // Fallback for browsers that removed execCommand
    const existing = element.innerText
    element.innerText = text + existing
    element.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }))
  }
}

function injectIntoTextarea(element: HTMLTextAreaElement, text: string) {
  const proto = window.HTMLTextAreaElement.prototype
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  setter?.call(element, text + element.value)
  element.dispatchEvent(new Event('input', { bubbles: true }))
  element.dispatchEvent(new Event('change', { bubbles: true }))
}

// --- Platform adapters ---

const claudeAdapter: PlatformAdapter = {
  name: 'Claude',
  isNewConversation() {
    const p = window.location.pathname
    return p === '/' || p === '/new' || p.startsWith('/new')
  },
  async waitForInput() {
    const el = await waitForElement('.ProseMirror[contenteditable="true"]')
    if (el) return el
    return waitForElement('[data-testid="user-input"]')
  },
  injectText(element, text) {
    injectIntoContentEditable(element, text)
  },
}

const chatgptAdapter: PlatformAdapter = {
  name: 'ChatGPT',
  isNewConversation() {
    const p = window.location.pathname
    return p === '/' || p === '/c/new'
  },
  async waitForInput() {
    const el = await waitForElement('#prompt-textarea')
    if (el) return el
    return waitForElement('[contenteditable="true"][data-id]')
  },
  injectText(element, text) {
    if (element.tagName === 'TEXTAREA') {
      injectIntoTextarea(element as HTMLTextAreaElement, text)
    } else {
      injectIntoContentEditable(element, text)
    }
  },
}

const geminiAdapter: PlatformAdapter = {
  name: 'Gemini',
  isNewConversation() {
    return !window.location.pathname.includes('/c/')
  },
  async waitForInput() {
    const el = await waitForElement('.ql-editor[contenteditable="true"]')
    if (el) return el
    return waitForElement('rich-textarea [contenteditable="true"]')
  },
  injectText(element, text) {
    injectIntoContentEditable(element, text)
  },
}

const perplexityAdapter: PlatformAdapter = {
  name: 'Perplexity',
  isNewConversation() {
    return window.location.pathname === '/'
  },
  async waitForInput() {
    const el = await waitForElement('textarea[placeholder]')
    if (el) return el
    return waitForElement('[contenteditable="true"]')
  },
  injectText(element, text) {
    if (element.tagName === 'TEXTAREA') {
      injectIntoTextarea(element as HTMLTextAreaElement, text)
    } else {
      injectIntoContentEditable(element, text)
    }
  },
}

const copilotAdapter: PlatformAdapter = {
  name: 'Copilot',
  isNewConversation() {
    return true
  },
  async waitForInput() {
    const el = await waitForElement('textarea')
    if (el) return el
    return waitForElement('[contenteditable="true"]')
  },
  injectText(element, text) {
    if (element.tagName === 'TEXTAREA') {
      injectIntoTextarea(element as HTMLTextAreaElement, text)
    } else {
      injectIntoContentEditable(element, text)
    }
  },
}

const ADAPTERS: Record<string, PlatformAdapter> = {
  'claude.ai': claudeAdapter,
  'chat.openai.com': chatgptAdapter,
  'chatgpt.com': chatgptAdapter,
  'gemini.google.com': geminiAdapter,
  'perplexity.ai': perplexityAdapter,
  'copilot.microsoft.com': copilotAdapter,
}

export function getPlatformAdapter(): PlatformAdapter | null {
  return ADAPTERS[window.location.hostname] || null
}
