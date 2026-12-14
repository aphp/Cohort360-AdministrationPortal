import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import moment from 'moment'

vi.mock('services/Jupyter/jupyterExportService', () => ({
  extractExportPurposes: vi.fn()
}))
vi.mock('utils/download', () => ({
  extractFilename: vi.fn((header: string, defaultFilename: string) => header ?? defaultFilename),
  downloadBlob: vi.fn()
}))

import ExportPurposesExtraction, { EXTRACTION_ERROR_MESSAGE, NO_EXPORT_MESSAGE } from './ExportPurposesExtraction'
import { renderWithProviders } from 'test/renderWithProviders'
import { extractExportPurposes } from 'services/Jupyter/jupyterExportService'
import { downloadBlob } from 'utils/download'

const extract = extractExportPurposes as ReturnType<typeof vi.fn>
const download = downloadBlob as ReturnType<typeof vi.fn>

const extractButton = () => screen.getByRole('button', { name: 'Extraire' })

beforeEach(() => {
  extract.mockReset()
  download.mockReset()
})

describe('ExportPurposesExtraction', () => {
  it('shows the help and information texts', () => {
    renderWithProviders(<ExportPurposesExtraction onClose={vi.fn()} />)
    expect(screen.getByText('Extraire les motivations des exports locaux')).toBeInTheDocument()
    expect(screen.getByText(/Cette liste permet d'identifier les projets de recherche/)).toBeInTheDocument()
    expect(screen.getByText(/Seuls les exports locaux au format CSV ou XLSX sont inclus/)).toBeInTheDocument()
  })

  it('does not offer to include the protocols', () => {
    renderWithProviders(<ExportPurposesExtraction onClose={vi.fn()} />)
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('preselects CSV and XLSX and the current month', async () => {
    extract.mockResolvedValue({ status: 204 })
    renderWithProviders(<ExportPurposesExtraction onClose={vi.fn()} />)
    expect(screen.getByText('CSV')).toBeInTheDocument()
    expect(screen.getByText('XLSX')).toBeInTheDocument()

    fireEvent.click(extractButton())

    await waitFor(() =>
      expect(extract).toHaveBeenCalledWith(
        ['csv', 'xlsx'],
        moment().startOf('month').format('YYYY-MM-DD'),
        moment().endOf('month').format('YYYY-MM-DD')
      )
    )
  })

  it('disables the extraction while no output format is selected', () => {
    renderWithProviders(<ExportPurposesExtraction onClose={vi.fn()} />)
    for (const label of ['CSV', 'XLSX']) {
      const chip = screen.getByText(label).closest('.MuiChip-root') as HTMLElement
      fireEvent.click(within(chip).getByTestId('CancelIcon'))
    }
    expect(extractButton()).toBeDisabled()
  })

  it('refuses an end date earlier than the start date', () => {
    renderWithProviders(<ExportPurposesExtraction onClose={vi.fn()} />)
    const [startInput] = screen.getAllByRole('textbox').filter((input) => input.getAttribute('placeholder') !== null)
    const endOfMonth = moment().endOf('month').add(1, 'day').format('DD/MM/YYYY')
    fireEvent.change(startInput, { target: { value: endOfMonth } })
    expect(screen.getByText(/Vous ne pouvez pas sélectionner de date de début supérieure/)).toBeInTheDocument()
    expect(extractButton()).toBeDisabled()
  })

  it('shows a message and produces no file when no export matches', async () => {
    extract.mockResolvedValue({ status: 204 })
    const onClose = vi.fn()
    renderWithProviders(<ExportPurposesExtraction onClose={onClose} />)

    fireEvent.click(extractButton())

    expect(await screen.findByText(NO_EXPORT_MESSAGE)).toBeInTheDocument()
    expect(download).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('downloads the file and closes the dialog', async () => {
    const blob = new Blob(['csv'])
    extract.mockResolvedValue({
      status: 200,
      data: blob,
      headers: { 'content-disposition': 'export_purposes_20261211.csv' }
    })
    const onClose = vi.fn()
    renderWithProviders(<ExportPurposesExtraction onClose={onClose} />)

    fireEvent.click(extractButton())

    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(download).toHaveBeenCalledWith(blob, 'export_purposes_20261211.csv')
  })

  it('shows an error when the extraction fails', async () => {
    extract.mockRejectedValue(new Error('boom'))
    const onClose = vi.fn()
    renderWithProviders(<ExportPurposesExtraction onClose={onClose} />)

    fireEvent.click(extractButton())

    expect(await screen.findByText(EXTRACTION_ERROR_MESSAGE)).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes without extracting on cancel', () => {
    const onClose = vi.fn()
    renderWithProviders(<ExportPurposesExtraction onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(onClose).toHaveBeenCalled()
    expect(extract).not.toHaveBeenCalled()
  })
})
