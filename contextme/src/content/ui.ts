type NotifyType = 'success' | 'error'

interface FloatingUI {
  element: HTMLElement
  notify: (msg: string, type: NotifyType) => void
  destroy: () => void
}

export function createFloatingUI(onInject: () => Promise<void>): FloatingUI {
  const host = document.createElement('div')
  host.id = 'contextme-host'
  host.style.cssText = [
    'position:fixed',
    'bottom:20px',
    'right:20px',
    'z-index:2147483647',
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
  ].join(';')

  const shadow = host.attachShadow({ mode: 'open' })

  const style = document.createElement('style')
  style.textContent = `
    :host { all: initial; }
    .wrap { display:flex; flex-direction:column; align-items:flex-end; gap:8px; }
    .btn {
      display:flex; align-items:center; gap:6px;
      padding:7px 13px;
      background:#6366f1; color:#fff;
      border:none; border-radius:999px;
      font-size:13px; font-weight:500; cursor:pointer;
      box-shadow:0 2px 12px rgba(99,102,241,.35);
      transition:background .15s, transform .15s, box-shadow .15s;
      white-space:nowrap;
    }
    .btn:hover { background:#4f46e5; transform:translateY(-1px); box-shadow:0 4px 16px rgba(99,102,241,.45); }
    .btn:active { transform:translateY(0); }
    .toast {
      padding:7px 13px; border-radius:8px;
      font-size:12px; font-weight:500; color:#fff;
      animation:fadeup .2s ease;
    }
    .toast.success { background:#10b981; }
    .toast.error   { background:#ef4444; }
    @keyframes fadeup {
      from { opacity:0; transform:translateY(4px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `

  const wrap = document.createElement('div')
  wrap.className = 'wrap'

  const btn = document.createElement('button')
  btn.className = 'btn'
  btn.innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2.5"
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
    Inject Context
  `

  let busy = false
  btn.addEventListener('click', async () => {
    if (busy) return
    busy = true
    btn.style.opacity = '0.7'
    await onInject()
    btn.style.opacity = ''
    busy = false
  })

  wrap.appendChild(btn)
  shadow.appendChild(style)
  shadow.appendChild(wrap)

  function notify(msg: string, type: NotifyType) {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = msg
    wrap.insertBefore(toast, btn)
    setTimeout(() => toast.remove(), 2200)
  }

  function destroy() {
    host.remove()
  }

  return { element: host, notify, destroy }
}
