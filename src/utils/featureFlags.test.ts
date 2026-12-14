import { describe, it, expect } from 'vitest'
import { isFeatureEnabled, parseAphCodes } from './featureFlags'

describe('parseAphCodes', () => {
  it('splits a comma separated list and trims the codes', () => {
    expect(parseAphCodes('111, 222 ,333')).toEqual(['111', '222', '333'])
  })

  it('drops the empty items', () => {
    expect(parseAphCodes('111,, ,222,')).toEqual(['111', '222'])
  })

  it('returns an empty list for an empty value', () => {
    expect(parseAphCodes('')).toEqual([])
  })
})

describe('isFeatureEnabled', () => {
  it('is on for everyone when enabled', () => {
    expect(isFeatureEnabled(true, [], 'any')).toBe(true)
    expect(isFeatureEnabled(true, [], undefined)).toBe(true)
  })

  it('is on only for the listed APH codes when not enabled', () => {
    expect(isFeatureEnabled(false, ['111'], '111')).toBe(true)
    expect(isFeatureEnabled(false, ['111'], '222')).toBe(false)
    expect(isFeatureEnabled(false, ['111'], null)).toBe(false)
  })

  it('is off for everyone when not enabled and the list is empty', () => {
    expect(isFeatureEnabled(false, [], 'any')).toBe(false)
  })
})
