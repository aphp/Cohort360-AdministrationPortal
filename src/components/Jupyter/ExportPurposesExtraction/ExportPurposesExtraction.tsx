import React, { useState } from 'react'
import moment, { Moment } from 'moment'

import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormLabel,
  Grid,
  TextField,
  Typography
} from '@mui/material'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'

// Same design as the "Filtrer par :" dialog of the transfer requests list
import useStyles from 'components/Jupyter/TransfertsFilters/styles'
import { extractExportPurposes } from 'services/Jupyter/jupyterExportService'
import { downloadBlob, extractFilename } from 'utils/download'

type ExportPurposesExtractionProps = {
  onClose: () => void
}

type OutputFormatOption = {
  display: string
  code: string
}

type Message = {
  severity: 'info' | 'error'
  text: string
}

const outputFormatOptions: OutputFormatOption[] = [
  { display: 'CSV', code: 'csv' },
  { display: 'XLSX', code: 'xlsx' }
]

const API_DATE_FORMAT = 'YYYY-MM-DD'
export const NO_EXPORT_MESSAGE = 'Aucun export ne correspond aux critères sélectionnés'
export const EXTRACTION_ERROR_MESSAGE = "Erreur lors de l'extraction des motivations des exports locaux."

const ExportPurposesExtraction: React.FC<ExportPurposesExtractionProps> = ({ onClose }) => {
  const { classes } = useStyles()

  const [outputFormats, setOutputFormats] = useState<OutputFormatOption[]>(outputFormatOptions)
  // Current month by default, both bounds included
  const [startDate, setStartDate] = useState<Moment | null>(() => moment().startOf('month'))
  const [endDate, setEndDate] = useState<Moment | null>(() => moment().endOf('month').startOf('day'))
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  const invalidDate = [startDate, endDate].some((date) => date !== null && !date.isValid())
  const dateError = !invalidDate && startDate !== null && endDate !== null && endDate.isBefore(startDate, 'day')

  const onChangeDate = (setDate: (date: Moment | null) => void, date: Moment | null) => {
    setMessage(null)
    setDate(date)
  }

  const onExtract = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const response = await extractExportPurposes(
        outputFormats.map((outputFormat) => outputFormat.code),
        startDate?.format(API_DATE_FORMAT) ?? null,
        endDate?.format(API_DATE_FORMAT) ?? null
      )
      if (response.status === 204) {
        setMessage({ severity: 'info', text: NO_EXPORT_MESSAGE })
        setLoading(false)
        return
      }
      downloadBlob(response.data, extractFilename(response.headers['content-disposition'], 'export_purposes.csv'))
      onClose()
    } catch (error) {
      console.error("Erreur lors de l'extraction des motivations des exports locaux", error)
      setMessage({ severity: 'error', text: EXTRACTION_ERROR_MESSAGE })
      setLoading(false)
    }
  }

  return (
    <Dialog open>
      <DialogTitle>Extraire les motivations des exports locaux</DialogTitle>
      <DialogContent className={classes.dialog}>
        <Typography style={{ marginBottom: '1em' }}>
          Téléchargez la liste des exports locaux avec la motivation déclarée par l'utilisateur et, pour la recherche
          interne, les informations du projet. Cette liste permet d'identifier les projets de recherche menés sur les
          données de l'EDS.
        </Typography>
        <Alert severity="info" style={{ marginBottom: '1em' }}>
          Seuls les exports locaux au format CSV ou XLSX sont inclus. Les transferts vers un environnement Jupyter n'en
          font pas partie.
        </Alert>

        <Grid container direction="column">
          <Typography variant="h6">Type d'export :</Typography>
          <Autocomplete
            multiple
            getOptionLabel={(option) => option.display}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            options={outputFormatOptions}
            onChange={(event, value) => {
              setMessage(null)
              setOutputFormats(value)
            }}
            renderOption={(props, option) => <li {...props}>{option.display}</li>}
            renderInput={(params) => <TextField {...params} label="Sélectionner un ou plusieurs type d'export" />}
            value={outputFormats}
            style={{ margin: '1em' }}
          />
        </Grid>

        <Grid container direction="column">
          <Typography variant="h6">Date d'export :</Typography>
          <div style={{ marginBottom: '1em' }}>
            <Grid container alignItems="baseline" className={classes.datePickers}>
              <FormLabel component="legend" className={classes.dateLabel}>
                Du :
              </FormLabel>
              <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale={'fr'}>
                <DatePicker
                  onChange={(date: Moment | null) => onChangeDate(setStartDate, date ?? null)}
                  value={startDate}
                  renderInput={(params: any) => (
                    <TextField
                      {...params}
                      variant="standard"
                      error={dateError}
                      helperText={dateError && 'La date doit être au format "JJ/MM/AAAA"'}
                      style={{ width: 'calc(100% - 120px)' }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid container alignItems="baseline" className={classes.datePickers}>
              <FormLabel component="legend" className={classes.dateLabel}>
                Au :
              </FormLabel>
              <LocalizationProvider dateAdapter={AdapterMoment} adapterLocale={'fr'}>
                <DatePicker
                  onChange={(date: Moment | null) => onChangeDate(setEndDate, date ?? null)}
                  value={endDate}
                  renderInput={(params: any) => (
                    <TextField
                      {...params}
                      variant="standard"
                      error={dateError}
                      helperText={dateError && 'La date doit être au format "JJ/MM/AAAA"'}
                      style={{ width: 'calc(100% - 120px)' }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>
            {dateError && (
              <Typography className={classes.dateError}>
                Vous ne pouvez pas sélectionner de date de début supérieure à la date de fin.
              </Typography>
            )}
          </div>
        </Grid>

        {message && <Alert severity={message.severity}>{message.text}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Annuler
        </Button>
        <Button
          disabled={loading || outputFormats.length === 0 || invalidDate || dateError}
          onClick={onExtract}
          color="primary"
        >
          {loading ? <CircularProgress /> : 'Extraire'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ExportPurposesExtraction
