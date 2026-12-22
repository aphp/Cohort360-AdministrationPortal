import api from '../api'

export type FeatureFlagAudience = 'ALL_USERS' | 'USER_LIST'

export type FeatureFlagChange = {
  action: string
  datetime: string
  author: { username: string; display_name: string }
}

export type FeatureFlag = {
  id: number
  key: string
  label: string
  description: string
  is_temporary: boolean
  enabled: boolean
  audience: FeatureFlagAudience
  last_change: FeatureFlagChange | null
}

export type FeatureFlagPatch = Partial<Pick<FeatureFlag, 'enabled' | 'audience'>>

export type FeatureFlagUser = {
  username: string
  display_name: string
  has_active_access: boolean
  added_at: string
}

export type UserSearchResult = {
  username: string
  firstname: string | null
  lastname: string | null
  display_name: string
}

type Page<T> = { next: string | null; results: T[] }

/** The backend paginates by 20 and ignores any page size sent: read the pages until the last one */
const getAllPages = async <T>(url: string): Promise<T[]> => {
  const results: T[] = []
  let page = 1
  let hasNext = true
  while (hasNext) {
    const response = await api.get<Page<T>>(url, { params: { page } })
    if (response.status !== 200) {
      throw new Error(`Error while fetching ${url}`)
    }
    results.push(...(response.data?.results ?? []))
    hasNext = !!response.data?.next
    page += 1
  }
  return results
}

export const getFeatureFlags = (): Promise<FeatureFlag[]> => getAllPages<FeatureFlag>('/feature-flags/')

export const getFeatureFlagUsers = (flagId: number): Promise<FeatureFlagUser[]> =>
  getAllPages<FeatureFlagUser>(`/feature-flags/${flagId}/users/`)

export const updateFeatureFlag = async (flagId: number, patch: FeatureFlagPatch): Promise<FeatureFlag> => {
  const response = await api.patch<FeatureFlag>(`/feature-flags/${flagId}/`, patch)
  if (response.status !== 200) {
    throw new Error('Error while updating the feature flag')
  }
  return response.data
}

/** Throws the axios error as is: a 409 means the user is already in the list */
export const addFeatureFlagUser = async (flagId: number, username: string): Promise<FeatureFlagUser> => {
  const response = await api.post<FeatureFlagUser>(`/feature-flags/${flagId}/users/`, { username })
  if (response.status !== 201) {
    throw new Error('Error while adding the user to the feature flag')
  }
  return response.data
}

export const removeFeatureFlagUser = async (flagId: number, username: string): Promise<void> => {
  const response = await api.delete(`/feature-flags/${flagId}/users/${encodeURIComponent(username)}/`)
  if (response.status !== 204) {
    throw new Error('Error while removing the user from the feature flag')
  }
}

export type UserSearchResults = { users: UserSearchResult[]; hasMore: boolean }

/** Only users with an active access can be found, so every result has one. Only the first page is read */
export const searchUsersWithAccess = async (search: string): Promise<UserSearchResults> => {
  const response = await api.get<Page<UserSearchResult>>('/users/', { params: { search, with_access: true } })
  if (response.status !== 200) {
    throw new Error('Error while searching users')
  }
  return { users: response.data?.results ?? [], hasMore: !!response.data?.next }
}

export const isConflictError = (error: unknown): boolean =>
  (error as { response?: { status?: number } })?.response?.status === 409
