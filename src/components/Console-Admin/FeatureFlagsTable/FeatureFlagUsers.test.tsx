import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('services/Console-Admin/featureFlagsService', async () => {
  const actual = await vi.importActual<object>('services/Console-Admin/featureFlagsService')
  return {
    ...actual,
    getFeatureFlagUsers: vi.fn(),
    addFeatureFlagUser: vi.fn(),
    removeFeatureFlagUser: vi.fn(),
    searchUsersWithAccess: vi.fn()
  }
})

import FeatureFlagUsers from './FeatureFlagUsers'
import { renderWithProviders } from 'test/renderWithProviders'
import {
  FeatureFlag,
  addFeatureFlagUser,
  getFeatureFlagUsers,
  removeFeatureFlagUser,
  searchUsersWithAccess
} from 'services/Console-Admin/featureFlagsService'

const getUsers = getFeatureFlagUsers as ReturnType<typeof vi.fn>
const addUser = addFeatureFlagUser as ReturnType<typeof vi.fn>
const removeUser = removeFeatureFlagUser as ReturnType<typeof vi.fn>
const search = searchUsersWithAccess as ReturnType<typeof vi.fn>

const flag = { id: 2, label: 'Finalité export', audience: 'USER_LIST' } as FeatureFlag
const john = { username: '1234567', display_name: 'John DOE (1234567)', has_active_access: true, added_at: '' }
const johnFound = { username: '1234567', firstname: 'John', lastname: 'DOE', display_name: john.display_name }
const jane = { username: '7654321', display_name: 'Jane DOE (7654321)', has_active_access: false, added_at: '' }

const setup = () => {
  const notify = vi.fn()
  const onListChange = vi.fn()
  renderWithProviders(<FeatureFlagUsers flag={flag} notify={notify} onListChange={onListChange} />)
  return { notify, onListChange }
}

const typeSearch = (text: string) =>
  userEvent.type(screen.getByLabelText('Rechercher un utilisateur par APH ou par nom'), text)

const searchResults = async () => screen.findByRole('list', { name: 'Résultats de la recherche' }, { timeout: 2000 })

beforeEach(() => {
  getUsers.mockReset()
  addUser.mockReset()
  removeUser.mockReset()
  search.mockReset()
})

describe('FeatureFlagUsers', () => {
  it('lists the users with their access tag', async () => {
    getUsers.mockResolvedValue([john, jane])
    setup()
    const list = await screen.findByRole('list', { name: 'Utilisateurs autorisés' })
    expect(within(list).getByText('1234567 — John DOE (1234567)')).toBeInTheDocument()
    expect(within(list).getByText('Accès actif')).toBeInTheDocument()
    expect(within(list).getByText('Aucun accès actif')).toBeInTheDocument()
  })

  it('shows the empty state for an empty list', async () => {
    getUsers.mockResolvedValue([])
    setup()
    expect(
      await screen.findByText("Aucun utilisateur n'a accès à cette fonctionnalité pour le moment.")
    ).toBeInTheDocument()
  })

  it('shows an error when the list cannot be loaded', async () => {
    getUsers.mockRejectedValue(new Error('500'))
    const { notify } = setup()
    await waitFor(() => expect(notify).toHaveBeenCalledWith('error', "La liste d'utilisateurs n'a pas pu être chargée."))
  })

  it('shows the empty state of a search without result', async () => {
    getUsers.mockResolvedValue([])
    search.mockResolvedValue({ users: [], hasMore: false })
    setup()
    await typeSearch('nobody')
    expect(
      await screen.findByText('Aucun utilisateur ne correspond à cette recherche.', {}, { timeout: 2000 })
    ).toBeInTheDocument()
    expect(search).toHaveBeenCalledWith('nobody')
  })

  it('shows an error, not an empty result, when the search fails', async () => {
    getUsers.mockResolvedValue([])
    search.mockImplementation(async () => {
      throw new Error('500')
    })
    const { notify } = setup()
    await typeSearch('doe')
    await waitFor(() => expect(notify).toHaveBeenCalledWith('error', "La recherche d'utilisateurs n'a pas pu aboutir."), {
      timeout: 2000
    })
    expect(screen.queryByText('Aucun utilisateur ne correspond à cette recherche.')).not.toBeInTheDocument()
  })

  it('asks to refine a search with more results than shown', async () => {
    getUsers.mockResolvedValue([])
    search.mockResolvedValue({ users: [johnFound], hasMore: true })
    setup()
    await typeSearch('martin')
    await searchResults()
    expect(screen.getByText(/D'autres utilisateurs correspondent : affinez la recherche/)).toBeInTheDocument()
  })

  it('stops the spinner when the field is cleared during a search', async () => {
    getUsers.mockResolvedValue([])
    search.mockReturnValue(new Promise(() => {}))
    setup()
    await typeSearch('doe')
    await screen.findByRole('progressbar', {}, { timeout: 2000 })
    await userEvent.clear(screen.getByLabelText('Rechercher un utilisateur par APH ou par nom'))
    await waitFor(() => expect(screen.queryByRole('progressbar')).not.toBeInTheDocument(), { timeout: 2000 })
  })

  it('adds a user found by the search, then reloads the list', async () => {
    getUsers.mockResolvedValueOnce([]).mockResolvedValueOnce([john])
    search.mockResolvedValue({ users: [johnFound], hasMore: false })
    addUser.mockResolvedValue(john)
    const { onListChange } = setup()
    await typeSearch('doe')
    const results = await searchResults()
    expect(within(results).getByText('Accès actif')).toBeInTheDocument()
    await userEvent.click(within(results).getByRole('button', { name: 'Ajouter' }))
    expect(addUser).toHaveBeenCalledWith(2, '1234567')
    await waitFor(() => expect(onListChange).toHaveBeenCalled())
    const list = await screen.findByRole('list', { name: 'Utilisateurs autorisés' })
    expect(within(list).getByText('1234567 — John DOE (1234567)')).toBeInTheDocument()
    // the search is cleared, so the added user is not shown twice
    expect(screen.getByLabelText('Rechercher un utilisateur par APH ou par nom')).toHaveValue('')
    expect(screen.queryByRole('list', { name: 'Résultats de la recherche' })).not.toBeInTheDocument()
  })

  it('refuses a user already in the list without calling the backend', async () => {
    getUsers.mockResolvedValue([john])
    search.mockResolvedValue({ users: [johnFound], hasMore: false })
    const { notify } = setup()
    await screen.findByRole('list', { name: 'Utilisateurs autorisés' })
    await typeSearch('1234567')
    await userEvent.click(within(await searchResults()).getByRole('button', { name: 'Ajouter' }))
    expect(addUser).not.toHaveBeenCalled()
    expect(notify).toHaveBeenCalledWith('info', 'Cet utilisateur a déjà accès à cette fonctionnalité.')
  })

  it('shows the same information when the backend answers that the user is already in the list', async () => {
    getUsers.mockResolvedValue([])
    search.mockResolvedValue({ users: [johnFound], hasMore: false })
    addUser.mockRejectedValue({ response: { status: 409 } })
    const { notify, onListChange } = setup()
    await typeSearch('doe')
    await userEvent.click(within(await searchResults()).getByRole('button', { name: 'Ajouter' }))
    await waitFor(() => expect(notify).toHaveBeenCalledWith('info', 'Cet utilisateur a déjà accès à cette fonctionnalité.'))
    expect(onListChange).not.toHaveBeenCalled()
    // nothing was added: the search stays as typed
    expect(screen.getByLabelText('Rechercher un utilisateur par APH ou par nom')).toHaveValue('doe')
  })

  it('removes a user', async () => {
    getUsers.mockResolvedValueOnce([john]).mockResolvedValueOnce([])
    removeUser.mockResolvedValue(undefined)
    const { onListChange } = setup()
    const list = await screen.findByRole('list', { name: 'Utilisateurs autorisés' })
    await userEvent.click(within(list).getByRole('button', { name: 'Retirer' }))
    expect(removeUser).toHaveBeenCalledWith(2, '1234567')
    await waitFor(() => expect(onListChange).toHaveBeenCalled())
    expect(
      await screen.findByText("Aucun utilisateur n'a accès à cette fonctionnalité pour le moment.")
    ).toBeInTheDocument()
  })

  it('shows an error when a change of the list fails', async () => {
    getUsers.mockResolvedValue([john])
    removeUser.mockRejectedValue(new Error('500'))
    const { notify, onListChange } = setup()
    const list = await screen.findByRole('list', { name: 'Utilisateurs autorisés' })
    await userEvent.click(within(list).getByRole('button', { name: 'Retirer' }))
    await waitFor(() => expect(notify).toHaveBeenCalledWith('error', "La modification n'a pas pu être enregistrée."))
    expect(onListChange).not.toHaveBeenCalled()
  })
})
