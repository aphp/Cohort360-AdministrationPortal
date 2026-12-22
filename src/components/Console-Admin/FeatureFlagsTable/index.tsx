import React, { Fragment, useState } from 'react'
import moment from 'moment'

import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Paper,
  Radio,
  RadioGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'

import useStyles from './styles'
import FeatureFlagUsers from './FeatureFlagUsers'
import {
  FeatureFlag,
  FeatureFlagAudience,
  FeatureFlagPatch,
  updateFeatureFlag
} from 'services/Console-Admin/featureFlagsService'
import { Notify, SAVE_ERROR_MESSAGE, confirmChangeMessage, saveSuccessMessage } from './messages'

const COLUMNS = ['Libellé', 'Description', 'Clé', 'Type', 'État', "Mode d'ouverture", 'Dernière modification']

type FeatureFlagsTableProps = {
  flags: FeatureFlag[]
  notify: Notify
  onFlagUpdated: (flag: FeatureFlag) => void
  /** Reads the flags again, e.g. after a change of a user list, for the last change column */
  onReload: () => void
}

type PendingChange = { flag: FeatureFlag; patch: FeatureFlagPatch }

const formatLastChange = (flag: FeatureFlag) =>
  flag.last_change
    ? `${moment(flag.last_change.datetime).format('DD/MM/YYYY HH:mm')} — ${flag.last_change.author.display_name}`
    : '—'

const FeatureFlagsTable = ({ flags, notify, onFlagUpdated, onReload }: FeatureFlagsTableProps) => {
  const { classes } = useStyles()
  // The radios stay bound to the saved values: a change only becomes pending until it is confirmed,
  // so cancelling it leaves the previous value displayed
  const [pending, setPending] = useState<PendingChange | null>(null)
  const [saving, setSaving] = useState(false)

  const onConfirm = async () => {
    if (!pending) {
      return
    }
    setSaving(true)
    try {
      const updated = await updateFeatureFlag(pending.flag.id, pending.patch)
      onFlagUpdated(updated)
      notify('success', saveSuccessMessage(pending.flag))
    } catch (error) {
      console.error('Error while updating the feature flag', error)
      notify('error', SAVE_ERROR_MESSAGE)
    } finally {
      setSaving(false)
      setPending(null)
    }
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table className={classes.table}>
          <TableHead>
            <TableRow className={classes.tableHead}>
              {COLUMNS.map((column) => (
                <TableCell key={column} className={classes.tableHeadCell}>
                  {column}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {flags.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length}>
                  <Typography align="center">Aucune fonctionnalité</Typography>
                </TableCell>
              </TableRow>
            )}
            {flags.map((flag) => (
              <Fragment key={flag.id}>
                <TableRow>
                  <TableCell>
                    <Typography fontWeight={600}>{flag.label}</Typography>
                  </TableCell>
                  <TableCell>{flag.description}</TableCell>
                  <TableCell>
                    <Typography variant="body2" className={classes.key}>
                      {flag.key}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={flag.is_temporary ? 'Temporaire' : 'Permanent'}
                      color={flag.is_temporary ? 'warning' : 'primary'}
                      size="small"
                      sx={{ fontWeight: 500 }}
                    />
                  </TableCell>
                  <TableCell>
                    <RadioGroup
                      className={classes.radioGroup}
                      aria-label={`État de ${flag.label}`}
                      value={flag.enabled ? 'enabled' : 'disabled'}
                      onChange={(event) => setPending({ flag, patch: { enabled: event.target.value === 'enabled' } })}
                    >
                      <FormControlLabel value="enabled" control={<Radio size="small" />} label="Activée" />
                      <FormControlLabel value="disabled" control={<Radio size="small" />} label="Désactivée" />
                    </RadioGroup>
                  </TableCell>
                  <TableCell>
                    <RadioGroup
                      className={classes.radioGroup}
                      aria-label={`Mode d'ouverture de ${flag.label}`}
                      value={flag.audience}
                      onChange={(event) =>
                        setPending({ flag, patch: { audience: event.target.value as FeatureFlagAudience } })
                      }
                    >
                      <FormControlLabel
                        value="ALL_USERS"
                        control={<Radio size="small" />}
                        label="Tous les utilisateurs"
                      />
                      <FormControlLabel
                        value="USER_LIST"
                        control={<Radio size="small" />}
                        label="Liste d'utilisateurs"
                      />
                    </RadioGroup>
                  </TableCell>
                  <TableCell>{formatLastChange(flag)}</TableCell>
                </TableRow>
                {flag.audience === 'USER_LIST' && (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length} className={classes.usersCell}>
                      <FeatureFlagUsers flag={flag} notify={notify} onListChange={onReload} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {pending && (
        <Dialog open onClose={() => !saving && setPending(null)}>
          <DialogContent>
            <Typography>{confirmChangeMessage(pending.flag, pending.patch)}</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPending(null)} color="secondary" disabled={saving}>
              Annuler
            </Button>
            <Button onClick={onConfirm} disabled={saving}>
              Confirmer
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}

export default FeatureFlagsTable
