import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }
}))

import api from 'services/api'
import {
  addFeatureFlagUser,
  getFeatureFlagUsers,
  getFeatureFlags,
  isConflictError,
  removeFeatureFlagUser,
  searchUsersWithAccess,
  updateFeatureFlag
} from './featureFlagsService'

const get = api.get as ReturnType<typeof vi.fn>
const post = api.post as ReturnType<typeof vi.fn>
const patch = api.patch as ReturnType<typeof vi.fn>
const del = api.delete as ReturnType<typeof vi.fn>

beforeEach(() => {
  get.mockReset()
  post.mockReset()
  patch.mockReset()
  del.mockReset()
})

const flag = (id: number) => ({
  id,
  key: `FLAG_${id}`,
  label: `Flag ${id}`,
  description: 'd',
  is_temporary: true,
  enabled: false,
  audience: 'ALL_USERS',
  last_change: null
})

describe('getFeatureFlags', () => {
  it('reads every page until there is no next one', async () => {
    get
      .mockResolvedValueOnce({ status: 200, data: { next: 'http://back/feature-flags/?page=2', results: [flag(1)] } })
      .mockResolvedValueOnce({ status: 200, data: { next: null, results: [flag(2)] } })
    const flags = await getFeatureFlags()
    expect(get).toHaveBeenNthCalledWith(1, '/feature-flags/', { params: { page: 1 } })
    expect(get).toHaveBeenNthCalledWith(2, '/feature-flags/', { params: { page: 2 } })
    expect(flags.map((f) => f.id)).toEqual([1, 2])
  })

  it('returns an empty list when the page has no data', async () => {
    get.mockResolvedValue({ status: 200, data: undefined })
    expect(await getFeatureFlags()).toEqual([])
  })

  it('throws when the status is not 200', async () => {
    get.mockResolvedValue({ status: 500 })
    await expect(getFeatureFlags()).rejects.toThrow('Error while fetching /feature-flags/')
  })
})

describe('getFeatureFlagUsers', () => {
  it('reads the users of the flag', async () => {
    const user = { username: '1234567', display_name: 'John DOE (1234567)', has_active_access: true, added_at: '' }
    get.mockResolvedValue({ status: 200, data: { next: null, results: [user] } })
    expect(await getFeatureFlagUsers(3)).toEqual([user])
    expect(get).toHaveBeenCalledWith('/feature-flags/3/users/', { params: { page: 1 } })
  })
})

describe('updateFeatureFlag', () => {
  it('sends the change and returns the updated flag', async () => {
    patch.mockResolvedValue({ status: 200, data: { ...flag(1), enabled: true } })
    const updated = await updateFeatureFlag(1, { enabled: true })
    expect(patch).toHaveBeenCalledWith('/feature-flags/1/', { enabled: true })
    expect(updated.enabled).toBe(true)
  })

  it('throws when the status is not 200', async () => {
    patch.mockResolvedValue({ status: 204 })
    await expect(updateFeatureFlag(1, { audience: 'USER_LIST' })).rejects.toThrow(
      'Error while updating the feature flag'
    )
  })
})

describe('addFeatureFlagUser', () => {
  it('adds the user', async () => {
    post.mockResolvedValue({ status: 201, data: { username: '1234567' } })
    expect(await addFeatureFlagUser(1, '1234567')).toEqual({ username: '1234567' })
    expect(post).toHaveBeenCalledWith('/feature-flags/1/users/', { username: '1234567' })
  })

  it('throws when the status is not 201', async () => {
    post.mockResolvedValue({ status: 200 })
    await expect(addFeatureFlagUser(1, '1234567')).rejects.toThrow('Error while adding the user to the feature flag')
  })

  it('passes a 409 through to the caller', async () => {
    const conflict = { response: { status: 409 } }
    post.mockRejectedValue(conflict)
    await expect(addFeatureFlagUser(1, '1234567')).rejects.toBe(conflict)
  })
})

describe('removeFeatureFlagUser', () => {
  it('removes the user, with the username encoded in the URL', async () => {
    del.mockResolvedValue({ status: 204 })
    await removeFeatureFlagUser(1, 'a/b')
    expect(del).toHaveBeenCalledWith('/feature-flags/1/users/a%2Fb/')
  })

  it('throws when the status is not 204', async () => {
    del.mockResolvedValue({ status: 200 })
    await expect(removeFeatureFlagUser(1, '1234567')).rejects.toThrow(
      'Error while removing the user from the feature flag'
    )
  })
})

describe('searchUsersWithAccess', () => {
  it('searches only the users with an access', async () => {
    get.mockResolvedValue({ status: 200, data: { next: null, results: [{ username: '1234567' }] } })
    expect(await searchUsersWithAccess('doe')).toEqual({ users: [{ username: '1234567' }], hasMore: false })
    expect(get).toHaveBeenCalledWith('/users/', { params: { search: 'doe', with_access: true } })
  })

  it('tells when more users match than the first page', async () => {
    get.mockResolvedValue({ status: 200, data: { next: 'http://back/users/?page=2', results: [] } })
    expect((await searchUsersWithAccess('martin')).hasMore).toBe(true)
  })

  it('returns an empty list when there is no data', async () => {
    get.mockResolvedValue({ status: 200, data: undefined })
    expect(await searchUsersWithAccess('doe')).toEqual({ users: [], hasMore: false })
  })

  it('throws when the status is not 200', async () => {
    get.mockResolvedValue({ status: 500 })
    await expect(searchUsersWithAccess('doe')).rejects.toThrow('Error while searching users')
  })
})

describe('isConflictError', () => {
  it('tells a 409 from any other error', () => {
    expect(isConflictError({ response: { status: 409 } })).toBe(true)
    expect(isConflictError({ response: { status: 500 } })).toBe(false)
    expect(isConflictError(new Error('network'))).toBe(false)
    expect(isConflictError(undefined)).toBe(false)
  })
})
