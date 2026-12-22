import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAppSelector } from 'state'
import { UserRole } from 'types'
import { userDefaultRoles } from 'utils/userRoles'

type RightRouteProps = {
  rightsToSee: (userRights: UserRole) => boolean | null
  children: React.ReactNode
}

/**
 * Renders the page only for a user with the rights it requires. Anyone else, including by a typed URL,
 * goes back to the home page. The backend refuses their calls with a 403 anyway.
 */
const RightRoute = ({ rightsToSee, children }: RightRouteProps) => {
  const userRights = useAppSelector((state) => state.me?.userRights) ?? userDefaultRoles

  if (!rightsToSee(userRights)) {
    return <Navigate to="/homepage" replace />
  }
  return <>{children}</>
}

export default RightRoute
