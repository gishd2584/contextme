# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ContextMe** — A Chrome Extension (Manifest V3) that lets users maintain a personal context profile and inject it into any AI assistant chat (Claude, ChatGPT, Gemini, Perplexity, Copilot) at the start of a conversation. Built with React 18 + TypeScript + Vite + Tailwind CSS.

## Commands

```bash
# All npm commands require sudo on this machine (password: 299666)
echo "299666" | sudo -S npm install
npm run dev      # watch mode build → dist/
npm run build    # production build → dist/
npm run lint     # TypeScript type check only
```

**Load extension in Chrome:** go to `chrome://extensions`, enable Developer Mode, click "Load unpacked", select the `dist/` folder.

## Architecture

```
contextme/
├── manifest.json              # Chrome MV3 manifest (entry point for build)
├── public/icons/icon.svg      # Extension icon (copied to dist/ by Vite)
├── src/
│   ├── shared/
│   │   ├── types.ts           # ContextProfile, ExtensionSettings, ProfileFields
│   │   ├── storage.ts         # chrome.storage.sync wrappers + generateId()
│   │   └── context-builder.ts # buildContextText(), hasContent()
│   ├── popup/                 # Extension popup (288px wide React app)
│   │   └── Popup.tsx          # Shows active profile, inject button, auto-inject toggle
│   ├── options/               # Full settings page (React app)
│   │   └── Options.tsx        # Profile CRUD, field editor, live preview, global toggles
│   ├── content/               # Injected into supported AI chat pages
│   │   ├── index.ts           # Init, message listener, auto-inject on new conversation
│   │   ├── adapters.ts        # Per-platform injection logic (Claude, ChatGPT, Gemini…)
│   │   └── ui.ts              # Floating button via Shadow DOM (style-isolated)
│   └── background.ts          # Service worker: opens options on install, handles messages
├── vite.config.ts             # Uses vite-plugin-web-extension@^4.5.1
├── tailwind.config.js
└── tsconfig.json
```

## Data Model

```typescript
ContextProfile {
  id, name, isDefault, createdAt, updatedAt,
  fields: { displayName, role, researchArea, background, customNotes }
}
ExtensionSettings { autoInject, activeProfileId, showFloatingButton }
```
All data stored in `chrome.storage.sync` (syncs across devices).

## Supported Platforms & Injection

Each platform has an adapter in `src/content/adapters.ts`:

| Platform | Hostname | Input selector |
|---|---|---|
| Claude | claude.ai | `.ProseMirror[contenteditable]` |
| ChatGPT | chat.openai.com / chatgpt.com | `#prompt-textarea` |
| Gemini | gemini.google.com | `.ql-editor[contenteditable]` |
| Perplexity | perplexity.ai | `textarea[placeholder]` |
| Copilot | copilot.microsoft.com | `textarea` |

Injection strategy: `document.execCommand('insertText')` for contenteditable divs (ProseMirror-based); native value setter + React event dispatch for textareas.

## Current Status (as of last session)

All source files are written. **Next step: get the build working.**

Known issue: `npm install` fails due to `/Users/cenzx/.npm` cache owned by root.
Fix already done (`sudo chown -R 501:20 /Users/cenzx/.npm`) but may need re-running.

```bash
# If npm install fails with EACCES:
echo "299666" | sudo -S chown -R 501:20 "/Users/cenzx/.npm"
npm install
npm run build
```

If the build succeeds, remaining work:
1. Verify `dist/` output loads correctly in Chrome
2. Test injection on each platform
3. Polish UI / fix any TypeScript errors
