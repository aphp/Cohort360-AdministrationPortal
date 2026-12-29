import React from 'react'
import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'

import RightRoute from './RightRoute'
import { renderWithProviders } from 'test/renderWithProviders'
import { canManageFeatureFlags, userDefaultRoles } from 'utils/userRoles'
import { UserRole } from 'types'

const me = (overrides: Partial<UserRole>) => ({
  username: 'jdoe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'j@d.com',
  displayName: 'JD',
  userRights: { ...userDefaultRoles, ...overrides }
})

const renderAt = (preloadedState: object) =>
  renderWithProviders(
    <Routes>
      <Route path="/homepage" element={<div>Accueil</div>} />
      <Route
        path="/console-admin/feature-flags"
        element={
          <RightRoute rightsToSee={canManageFeatureFlags}>
            <div>Page protégée</div>
          </RightRoute>
        }
      />
    </Routes>,
    { route: '/console-admin/feature-flags', preloadedState }
  )

describe('RightRoute', () => {
  it('renders the page for a user with the right', () => {
    renderAt({ me: me({ right_manage_feature_flags: true }) })
    expect(screen.getByText('Page protégée')).toBeInTheDocument()
  })

  it('renders the page for a full admin', () => {
    renderAt({ me: me({ right_full_admin: true }) })
    expect(screen.getByText('Page protégée')).toBeInTheDocument()
  })

  it('sends a user without the right back to the home page', () => {
    renderAt({ me: me({ right_read_logs: true }) })
    expect(screen.queryByText('Page protégée')).not.toBeInTheDocument()
    expect(screen.getByText('Accueil')).toBeInTheDocument()
  })

  it('sends a user without any rights in the state back to the home page', () => {
    renderAt({ me: null })
    expect(screen.getByText('Accueil')).toBeInTheDocument()
  })
})
