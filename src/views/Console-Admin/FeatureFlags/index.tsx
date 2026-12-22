import React, { useEffect, useState } from 'react'
import { CircularProgress, Grid, Typography } from '@mui/material'

import useStyles from './styles'
import FeatureFlagsTable from 'components/Console-Admin/FeatureFlagsTable'
import { Notify, RELOAD_ERROR_MESSAGE } from 'components/Console-Admin/FeatureFlagsTable/messages'
import CommonSnackbar from 'components/Snackbar/Snackbar'
import { FeatureFlag, getFeatureFlags } from 'services/Console-Admin/featureFlagsService'

type SnackbarMessage = { severity: 'success' | 'error' | 'info'; message: string }

const FeatureFlags = () => {
  const { classes } = useStyles()
  const [flags, setFlags] = useState<FeatureFlag[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingError, setLoadingError] = useState(false)
  const [snackbar, setSnackbar] = useState<SnackbarMessage | null>(null)

  const notify: Notify = (severity, message) => setSnackbar({ severity, message })

  const loadFlags = async () => {
    try {
      setFlags(await getFeatureFlags())
    } catch (error) {
      console.error('Error while fetching the feature flags', error)
      setLoadingError(true)
    } finally {
      setLoading(false)
    }
  }

  // A reload keeps the table, and the user lists open under it, even when it fails: the change it follows succeeded
  const reloadFlags = async () => {
    try {
      setFlags(await getFeatureFlags())
    } catch (error) {
      console.error('Error while reloading the feature flags', error)
      notify('error', RELOAD_ERROR_MESSAGE)
    }
  }

  useEffect(() => {
    void loadFlags()
  }, [])

  const onFlagUpdated = (updated: FeatureFlag) =>
    setFlags((current) => current.map((flag) => (flag.id === updated.id ? updated : flag)))

  const renderContent = () => {
    if (loading) {
      return (
        <Grid container justifyContent="center">
          <CircularProgress />
        </Grid>
      )
    }
    if (loadingError) {
      return <Typography>Les fonctionnalités n'ont pas pu être chargées.</Typography>
    }
    return <FeatureFlagsTable flags={flags} notify={notify} onFlagUpdated={onFlagUpdated} onReload={reloadFlags} />
  }

  return (
    <Grid container direction="column">
      <Grid container justifyContent="center">
        <Grid container item xs={12} sm={10}>
          <Typography variant="h1" align="center" className={classes.title}>
            Fonctionnalités de Cohort360
          </Typography>
          <Typography className={classes.subtitle}>
            Ouvrez, fermez ou réservez à certains utilisateurs une fonctionnalité. Les changements s'appliquent au
            prochain chargement de page des utilisateurs, sans mise en production.
          </Typography>
          <Grid container item>
            {renderContent()}
          </Grid>
        </Grid>
      </Grid>
      {snackbar && (
        <CommonSnackbar severity={snackbar.severity} message={snackbar.message} onClose={() => setSnackbar(null)} />
      )}
    </Grid>
  )
}

export default FeatureFlags
