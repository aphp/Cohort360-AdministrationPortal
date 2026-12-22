import React, { useEffect, useState } from 'react'

import {
  Button,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography
} from '@mui/material'

import useStyles from './styles'
import useDebounce from 'components/Console-Admin/Perimeter/use-debounce'
import {
  FeatureFlag,
  FeatureFlagUser,
  UserSearchResults,
  addFeatureFlagUser,
  getFeatureFlagUsers,
  isConflictError,
  removeFeatureFlagUser,
  searchUsersWithAccess
} from 'services/Console-Admin/featureFlagsService'
import {
  ALREADY_IN_LIST_MESSAGE,
  EMPTY_LIST_MESSAGE,
  LIST_ERROR_MESSAGE,
  MORE_RESULTS_MESSAGE,
  NO_SEARCH_RESULT_MESSAGE,
  SEARCH_ERROR_MESSAGE,
  Notify
} from './messages'

const SEARCH_DEBOUNCE_MS = 500

type FeatureFlagUsersProps = {
  flag: FeatureFlag
  notify: Notify
  /** Called after the list changed, so that the flag's last change is read again */
  onListChange: () => void
}

type AccessChipProps = {
  active: boolean
}

const AccessChip = ({ active }: AccessChipProps) => (
  <Chip
    label={active ? 'Accès actif' : 'Aucun accès actif'}
    color={active ? 'success' : 'default'}
    size="small"
    sx={{ fontWeight: 500 }}
  />
)

const FeatureFlagUsers = ({ flag, notify, onListChange }: FeatureFlagUsersProps) => {
  const { classes } = useStyles()

  const [users, setUsers] = useState<FeatureFlagUser[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(SEARCH_DEBOUNCE_MS, searchInput)
  const [searchResults, setSearchResults] = useState<UserSearchResults | null>(null)
  const [searching, setSearching] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadUsers = async () => {
    try {
      setUsers(await getFeatureFlagUsers(flag.id))
    } catch (error) {
      console.error('Error while fetching the users of the feature flag', error)
      notify('error', "La liste d'utilisateurs n'a pas pu être chargée.")
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [flag.id])

  useEffect(() => {
    const search = debouncedSearch?.trim() ?? ''
    if (!search) {
      // a search still running when the field was cleared is cancelled below and resets nothing
      setSearching(false)
      setSearchResults(null)
      return
    }
    let cancelled = false
    const runSearch = async () => {
      setSearching(true)
      try {
        const results = await searchUsersWithAccess(search)
        if (!cancelled) {
          setSearchResults(results)
        }
      } catch (error) {
        console.error('Error while searching users', error)
        if (!cancelled) {
          setSearchResults(null)
          notify('error', SEARCH_ERROR_MESSAGE)
        }
      } finally {
        if (!cancelled) {
          setSearching(false)
        }
      }
    }
    void runSearch()
    return () => {
      cancelled = true
    }
  }, [debouncedSearch])

  /** Returns whether the change was saved */
  const changeList = async (change: () => Promise<unknown>): Promise<boolean> => {
    setSaving(true)
    try {
      await change()
      await loadUsers()
      onListChange()
      return true
    } catch (error) {
      if (isConflictError(error)) {
        notify('info', ALREADY_IN_LIST_MESSAGE)
        await loadUsers()
      } else {
        console.error('Error while changing the users of the feature flag', error)
        notify('error', LIST_ERROR_MESSAGE)
      }
      return false
    } finally {
      setSaving(false)
    }
  }

  const onAdd = async (username: string) => {
    if (users.some((user) => user.username === username)) {
      notify('info', ALREADY_IN_LIST_MESSAGE)
      return
    }
    const added = await changeList(() => addFeatureFlagUser(flag.id, username))
    if (added) {
      // the added user now shows in the list only, not a second time among the results
      setSearchInput('')
      setSearchResults(null)
    }
  }

  const onRemove = (username: string) => changeList(() => removeFeatureFlagUser(flag.id, username))

  const renderSearchResults = () => {
    if (searching) {
      return <CircularProgress size={20} />
    }
    if (searchResults === null) {
      return null
    }
    if (searchResults.users.length === 0) {
      return <Typography variant="body2">{NO_SEARCH_RESULT_MESSAGE}</Typography>
    }
    return (
      <>
        <List dense className={classes.usersList} aria-label="Résultats de la recherche">
          {searchResults.users.map((result) => (
            <ListItem key={result.username} className={classes.userRow}>
              <ListItemText primary={`${result.username} — ${result.display_name}`} />
              <AccessChip active />
              <Button size="small" variant="outlined" disabled={saving} onClick={() => onAdd(result.username)}>
                Ajouter
              </Button>
            </ListItem>
          ))}
        </List>
        {searchResults.hasMore && <Typography variant="body2">{MORE_RESULTS_MESSAGE}</Typography>}
      </>
    )
  }

  const renderUsers = () => {
    if (loadingUsers) {
      return <CircularProgress size={20} />
    }
    if (users.length === 0) {
      return <Typography variant="body2">{EMPTY_LIST_MESSAGE}</Typography>
    }
    return (
      <List dense className={classes.usersList} aria-label="Utilisateurs autorisés">
        {users.map((user) => (
          <ListItem key={user.username} className={classes.userRow}>
            <ListItemText primary={`${user.username} — ${user.display_name}`} />
            <AccessChip active={user.has_active_access} />
            <Button
              size="small"
              color="secondary"
              variant="outlined"
              disabled={saving}
              onClick={() => onRemove(user.username)}
            >
              Retirer
            </Button>
          </ListItem>
        ))}
      </List>
    )
  }

  return (
    <Grid container direction="column" spacing={2}>
      <Grid item>
        <Typography variant="h6">Liste d'utilisateurs</Typography>
      </Grid>
      <Grid item>
        <TextField
          size="small"
          label="Rechercher un utilisateur par APH ou par nom"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          sx={{ minWidth: 400 }}
        />
      </Grid>
      <Grid item>{renderSearchResults()}</Grid>
      <Grid item>{renderUsers()}</Grid>
    </Grid>
  )
}

export default FeatureFlagUsers
