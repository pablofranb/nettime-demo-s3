import { describe, expect, it } from 'vitest'
import { DEFAULT_TEMPLATES, emptyData } from './seed'
import { validateData } from './storage'

describe('plantilla de gastos', () => {
  it('los datos vacíos traen la plantilla de partida y son válidos', () => {
    const d = emptyData('2026-11-29')
    expect(d.templates).toHaveLength(DEFAULT_TEMPLATES.length)
    expect(validateData(d)).toBe(true)
  })

  it('rechaza una plantilla con importe no válido', () => {
    const d = { ...emptyData('2026-11-29'), templates: [{ id: 'x', concept: 'Café', category: 'Otros', amount: 0 }] }
    expect(validateData(d)).toBe(false)
  })

  it('rechaza datos sin plantilla (versión antigua sin migrar)', () => {
    const { templates: _omit, ...old } = emptyData('2026-11-29')
    expect(validateData(old)).toBe(false)
  })
})
