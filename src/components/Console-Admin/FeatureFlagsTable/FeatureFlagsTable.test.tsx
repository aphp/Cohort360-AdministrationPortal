import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('services/Console-Admin/featureFlagsService', async () => {
  const actual = await vi.importActual<object>('services/Console-Admin/featureFlagsService')
  return { ...actual, updateFeatureFlag: vi.fn() }
})
vi.mock('./FeatureFlagUsers', () => ({
  default: ({ flag }: { flag: { key: string } }) => <div>Liste de {flag.key}</div>
}))

import FeatureFlagsTable from '.'
import { renderWithProviders } from 'test/renderWithProviders'
import { FeatureFlag, updateFeatureFlag } from 'services/Console-Admin/featureFlagsService'

const update = updateFeatureFlag as ReturnType<typeof vi.fn>

const permanentFlag: FeatureFlag = {
  id: 1,
  key: 'RESET_ONBOARDING',
  label: "Réinitialiser l'onboarding",
  description: "Bouton qui relance l'onboarding",
  is_temporary: false,
  enabled: false,
  audience: 'ALL_USERS',
  last_change: null
}
const listFlag: FeatureFlag = {
  id: 2,
  key: 'EXPORT_PURPOSE',
  label: 'Finalité export',
  description: "Saisie de la finalité à l'export",
  is_temporary: true,
  enabled: true,
  audience: 'USER_LIST',
  last_change: {
    action: 'RESTRICTED_TO_LIST',
    datetime: '2026-12-15T14:31:55',
    author: { username: '1234567', display_name: 'John DOE (1234567)' }
  }
}

const setup = (flags: FeatureFlag[] = [permanentFlag, listFlag]) => {
  const notify = vi.fn()
  const onFlagUpdated = vi.fn()
  const onReload = vi.fn()
  renderWithProviders(
    <FeatureFlagsTable flags={flags} notify={notify} onFlagUpdated={onFlagUpdated} onReload={onReload} />
  )
  return { notify, onFlagUpdated, onReload }
}

const stateOf = (label: string) => screen.getByRole('radiogroup', { name: `État de ${label}` })

beforeEach(() => {
  update.mockReset()
})

describe('FeatureFlagsTable', () => {
  it('shows the 7 fields of each flag', () => {
    setup()
    for (const header of ['Libellé', 'Description', 'Clé', 'Type', 'État', "Mode d'ouverture", 'Dernière modification']) {
      expect(screen.getByRole('columnheader', { name: header })).toBeInTheDocument()
    }
    expect(screen.getByText("Réinitialiser l'onboarding")).toBeInTheDocument()
    expect(screen.getByText("Bouton qui relance l'onboarding")).toBeInTheDocument()
    expect(screen.getByText('RESET_ONBOARDING')).toBeInTheDocument()
    expect(screen.getByText('Permanent')).toBeInTheDocument()
    expect(screen.getByText('Temporaire')).toBeInTheDocument()
    expect(screen.getByText('15/12/2026 14:31 — John DOE (1234567)')).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(within(stateOf("Réinitialiser l'onboarding")).getByLabelText('Désactivée')).toBeChecked()
    expect(within(stateOf('Finalité export')).getByLabelText('Activée')).toBeChecked()
  })

  it('shows the user list only under a flag open to a user list', () => {
    setup()
    expect(screen.getByText('Liste de EXPORT_PURPOSE')).toBeInTheDocument()
    expect(screen.queryByText('Liste de RESET_ONBOARDING')).not.toBeInTheDocument()
  })

  it('shows an empty state without flags', () => {
    setup([])
    expect(screen.getByText('Aucune fonctionnalité')).toBeInTheDocument()
  })

  it('keeps the previous value when the change is cancelled', async () => {
    setup()
    await userEvent.click(within(stateOf("Réinitialiser l'onboarding")).getByLabelText('Activée'))
    expect(screen.getByText(/^Activer la fonctionnalité « Réinitialiser l'onboarding » \?/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(update).not.toHaveBeenCalled()
    expect(within(stateOf("Réinitialiser l'onboarding")).getByLabelText('Désactivée')).toBeChecked()
  })

  it('saves the change once confirmed', async () => {
    const { notify, onFlagUpdated } = setup()
    const updated = { ...permanentFlag, enabled: true }
    update.mockResolvedValue(updated)
    await userEvent.click(within(stateOf("Réinitialiser l'onboarding")).getByLabelText('Activée'))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    expect(update).toHaveBeenCalledWith(1, { enabled: true })
    expect(onFlagUpdated).toHaveBeenCalledWith(updated)
    expect(notify).toHaveBeenCalledWith(
      'success',
      "La modification de la fonctionnalité « Réinitialiser l'onboarding » est enregistrée."
    )
  })

  it('asks to confirm a change of audience', async () => {
    setup()
    await userEvent.click(
      within(screen.getByRole('radiogroup', { name: "Mode d'ouverture de Finalité export" })).getByLabelText(
        'Tous les utilisateurs'
      )
    )
    expect(screen.getByText(/^Ouvrir à tous les utilisateurs la fonctionnalité « Finalité export » \?/)).toBeInTheDocument()
    update.mockResolvedValue({ ...listFlag, audience: 'ALL_USERS' })
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    expect(update).toHaveBeenCalledWith(2, { audience: 'ALL_USERS' })
  })

  it('shows an error and keeps the flag when the save fails', async () => {
    const { notify, onFlagUpdated } = setup()
    update.mockImplementation(async () => {
      throw new Error('500')
    })
    await userEvent.click(within(stateOf('Finalité export')).getByLabelText('Désactivée'))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    expect(onFlagUpdated).not.toHaveBeenCalled()
    expect(notify).toHaveBeenCalledWith(
      'error',
      "La modification n'a pas pu être enregistrée. La fonctionnalité conserve son état précédent."
    )
  })
})
