import { describe, it, expect } from 'vitest'
import { confirmChangeMessage, saveSuccessMessage } from './messages'
import { FeatureFlag } from 'services/Console-Admin/featureFlagsService'

const flag = { label: 'Finalité export' } as FeatureFlag
const suffix = " la fonctionnalité « Finalité export » ? Le changement s'applique aux utilisateurs concernés dès leur prochain chargement de page."

describe('confirmChangeMessage', () => {
  it('names the action of each change', () => {
    expect(confirmChangeMessage(flag, { enabled: true })).toBe(`Activer${suffix}`)
    expect(confirmChangeMessage(flag, { enabled: false })).toBe(`Désactiver${suffix}`)
    expect(confirmChangeMessage(flag, { audience: 'ALL_USERS' })).toBe(`Ouvrir à tous les utilisateurs${suffix}`)
    expect(confirmChangeMessage(flag, { audience: 'USER_LIST' })).toBe(`Réserver à une liste d'utilisateurs${suffix}`)
  })
})

describe('saveSuccessMessage', () => {
  it('names the flag', () => {
    expect(saveSuccessMessage(flag)).toBe('La modification de la fonctionnalité « Finalité export » est enregistrée.')
  })
})
