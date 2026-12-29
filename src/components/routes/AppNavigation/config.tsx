import React from 'react'
import { RouteObject } from 'react-router'
import { UserRole } from 'types'
import { canManageFeatureFlags } from 'utils/userRoles'
import Login from 'views/Login/Login'
import HomePage from 'views/HomePage/HomePage'
import HealthCheck from 'views/HealthCheck/HealthCheck'

import Users from 'views/Console-Admin/Users/Users'
import ProfilesView from 'views/Console-Admin/Profiles/Profiles'
import Perimeters from 'views/Console-Admin/Perimeters/Perimeters'
import PerimeterHistory from 'views/Console-Admin/PerimeterHistory/PerimeterHistory'
import Habilitations from 'views/Console-Admin/Habilitations/Habilitations'
import HabilitationUsers from 'views/Console-Admin/HabilitationUsers/HabilitationUsers'
import Logs from 'views/Console-Admin/Logs/Logs'

import TransfertDatalab from 'views/Jupyter/Transfert/TransfertDatalab'
import ContentManagement from 'views/Console-Admin/ContentManagement'
import MaintenanceManagement from 'views/Console-Admin/Maintenance'
import FeatureFlags from 'views/Console-Admin/FeatureFlags'
import Datalabs from 'views/Jupyter/Datalabs/Datalabs'

type configRoute = RouteObject & {
  exact?: boolean
  displayPortailTopBar?: boolean
  isPrivate?: boolean
  name?: string
  /** When set, a user without these rights is sent back to the home page, even when typing the URL */
  rightsToSee?: (userRights: UserRole) => boolean | null
}

const configRoutes: configRoute[] = [
  /************************************************************** Portail View ************************************************************************ */

  /**
   * Portail Connexion View
   */

  {
    exact: true,
    path: '/',
    name: 'Login',
    element: <Login />
  },

  /**
   * Portail HomePage View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/homepage',
    name: 'HomePage',
    isPrivate: true,
    element: <HomePage />
  },

  {
    exact: true,
    path: '/health-check',
    name: 'health-check',
    element: <HealthCheck />
  },

  /*************************************************************** Console-admin View ***************************************************************** */

  /**
   * Console-Admin Users View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/users',
    name: 'Users',
    isPrivate: true,
    element: <Users />
  },

  /**
   * Console-Admin Profiles View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/user-profile/:user_id',
    isPrivate: true,
    element: <ProfilesView />
  },

  /**
   * Console-Admin Perimeters View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/perimeters',
    name: 'Perimeters',
    isPrivate: true,
    element: <Perimeters />
  },

  /**
   * Console-Admin Perimeter View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/perimeter/:perimeterId',
    name: 'Perimeter',
    isPrivate: true,
    element: <PerimeterHistory />
  },

  /**
   * Console-Admin Habilitations View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/habilitations',
    name: 'Habilitations',
    isPrivate: true,
    element: <Habilitations />
  },

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/habilitations/:habilitationId/users',
    name: 'Habilitation',
    isPrivate: true,
    element: <HabilitationUsers />
  },

  /**
   * Console-Admin Logs View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/logs',
    name: 'Logs',
    isPrivate: true,
    element: <Logs />
  },

  /**
   * Console-Admin Logs View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/maintenance',
    name: 'Maintenance',
    isPrivate: true,
    element: <MaintenanceManagement />
  },

  /**
   * Console-Admin Feature flags View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/feature-flags',
    name: 'Fonctionnalités',
    isPrivate: true,
    rightsToSee: canManageFeatureFlags,
    element: <FeatureFlags />
  },

  /**
   * Console-Admin Logs View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/console-admin/contents',
    name: 'Contenus',
    isPrivate: true,
    element: <ContentManagement />
  },

  /*************************************************************** Jupyter View ********************************************************************** */

  /**
   * Jupyter - Datalab Transfer View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/espace-jupyter/export',
    name: 'Transfert Datalab',
    isPrivate: true,
    element: <TransfertDatalab />
  },

  /**
   * Jupyter Working Environments View
   */

  {
    exact: true,
    displayPortailTopBar: true,
    path: '/espace-jupyter/datalabs',
    name: 'Datalabs',
    isPrivate: true,
    element: <Datalabs />
  }
]

export default configRoutes
