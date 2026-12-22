import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('services/Console-Admin/featureFlagsService', () => ({ getFeatureFlags: vi.fn() }))
vi.mock('components/Console-Admin/FeatureFlagsTable', () => ({
  default: ({ flags, notify, onFlagUpdated, onReload }: any) => (
    <div>
      <span>{flags.map((flag: any) => `${flag.key}:${flag.enabled}`).join(',')}</span>
      <button onClick={() => onFlagUpdated({ ...flags[0], enabled: true })}>update</button>
      <button onClick={() => notify('success', 'Enregistré')}>notify</button>
      <button onClick={onReload}>reload</button>
    </div>
  )
}))

import FeatureFlags from '.'
import { renderWithProviders } from 'test/renderWithProviders'
import { getFeatureFlags } from 'services/Console-Admin/featureFlagsService'

const getFlags = getFeatureFlags as ReturnType<typeof vi.fn>

beforeEach(() => {
  getFlags.mockReset()
})

describe('FeatureFlags view', () => {
  it('shows the title, the subtitle and the flags', async () => {
    getFlags.mockResolvedValue([{ id: 1, key: 'A', enabled: false }])
    renderWithProviders(<FeatureFlags />)
    expect(screen.getByText('Fonctionnalités de Cohort360')).toBeInTheDocument()
    expect(screen.getByText(/Ouvrez, fermez ou réservez à certains utilisateurs une fonctionnalité/)).toBeInTheDocument()
    expect(await screen.findByText('A:false')).toBeInTheDocument()
  })

  it('replaces an updated flag, shows a message and reloads', async () => {
    getFlags.mockResolvedValue([{ id: 1, key: 'A', enabled: false }])
    renderWithProviders(<FeatureFlags />)
    await userEvent.click(await screen.findByRole('button', { name: 'update' }))
    expect(screen.getByText('A:true')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'notify' }))
    expect(screen.getByText('Enregistré')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'reload' }))
    expect(getFlags).toHaveBeenCalledTimes(2)
  })

  it('keeps the table and shows a message when a reload fails', async () => {
    getFlags.mockResolvedValueOnce([{ id: 1, key: 'A', enabled: false }]).mockImplementationOnce(async () => {
      throw new Error('500')
    })
    renderWithProviders(<FeatureFlags />)
    await userEvent.click(await screen.findByRole('button', { name: 'reload' }))
    expect(await screen.findByText("Les fonctionnalités n'ont pas pu être rechargées.")).toBeInTheDocument()
    expect(screen.getByText('A:false')).toBeInTheDocument()
  })

  it('shows an error when the flags cannot be loaded', async () => {
    getFlags.mockImplementation(async () => {
      throw new Error('500')
    })
    renderWithProviders(<FeatureFlags />)
    expect(await screen.findByText("Les fonctionnalités n'ont pas pu être chargées.")).toBeInTheDocument()
  })
})
