import type { ContextProfile } from './types'

export function buildContextText(profile: ContextProfile): string {
  const { fields } = profile
  const lines: string[] = []

  if (fields.displayName) lines.push(`Name: ${fields.displayName}`)
  if (fields.role) lines.push(`Role: ${fields.role}`)
  if (fields.researchArea) lines.push(`Research/Field: ${fields.researchArea}`)
  if (fields.background) lines.push(`Background: ${fields.background}`)
  if (fields.customNotes) lines.push(`Additional context: ${fields.customNotes}`)

  if (lines.length === 0) return ''

  return [
    '[Context about me — please keep this in mind throughout our conversation]',
    ...lines,
    '',
    '',
  ].join('\n')
}

export function hasContent(profile: ContextProfile): boolean {
  const { fields } = profile
  return !!(
    fields.displayName ||
    fields.role ||
    fields.researchArea ||
    fields.background ||
    fields.customNotes
  )
}
