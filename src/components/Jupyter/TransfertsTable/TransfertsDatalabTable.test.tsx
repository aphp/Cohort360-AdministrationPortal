import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'

vi.mock('services/Jupyter/jupyterExportService', () => ({
  getDatalabExportsList: vi.fn().mockResolvedValue({
    list: [{ uuid: 'x', request_job_status: 'validated', created_at: '2026-01-01T00:00:00Z' }],
    total: 1
  }),
  getExportLogs: vi.fn(),
  retryExportRequest: vi.fn(),
  extractExportPurposes: vi.fn()
}))
vi.mock('components/Jupyter/TransfertForm/TransfertDatalabForm', () => ({
  default: () => <div data-testid="transfert-form" />
}))
vi.mock('components/Jupyter/TransfertsFilters/TransfertsFilters', () => ({
  default: () => <div data-testid="transferts-filters" />
}))

vi.mock('components/Jupyter/ExportPurposesExtraction/ExportPurposesExtraction', () => ({
  default: () => <div data-testid="export-purposes-extraction" />
}))
vi.mock('hooks/useExportPurposesExtractionEnabled', () => ({ default: vi.fn() }))

import TransfertsDatalabTable from './TransfertsDatalabTable'
import { renderWithProviders } from 'test/renderWithProviders'
import { userDefaultRoles } from 'utils/userRoles'
import useExportPurposesExtractionEnabled from 'hooks/useExportPurposesExtractionEnabled'

const extractionEnabled = useExportPurposesExtractionEnabled as ReturnType<typeof vi.fn>
const extractButtonName = /Extraire les motivations des exports locaux/

beforeEach(() => {
  localStorage.clear()
  extractionEnabled.mockReturnValue(true)
})

describe('TransfertsDatalabTable', () => {
  it('renders the export list with a status chip matching the fetched data', async () => {
    renderWithProviders(<TransfertsDatalabTable userRights={userDefaultRoles} />)
    await waitFor(() => expect(screen.getByText('Confirmé')).toBeInTheDocument())
  })

  it('hides the purposes extraction button without the right', async () => {
    renderWithProviders(<TransfertsDatalabTable userRights={userDefaultRoles} />)
    await waitFor(() => expect(screen.getByText('Confirmé')).toBeInTheDocument())
    expect(
      screen.queryByRole('button', { name: /Extraire les motivations des exports locaux/ })
    ).not.toBeInTheDocument()
  })

  it('hides the purposes extraction button with the right when the feature flag is off', async () => {
    extractionEnabled.mockReturnValue(false)
    renderWithProviders(
      <TransfertsDatalabTable userRights={{ ...userDefaultRoles, right_extract_export_purposes: true }} />
    )
    await waitFor(() => expect(screen.getByText('Confirmé')).toBeInTheDocument())
    expect(screen.queryByRole('button', { name: extractButtonName })).not.toBeInTheDocument()
  })

  it('shows the purposes extraction button with the right and the feature flag on, and opens the dialog', async () => {
    renderWithProviders(
      <TransfertsDatalabTable userRights={{ ...userDefaultRoles, right_extract_export_purposes: true }} />
    )
    await waitFor(() => expect(screen.getByText('Confirmé')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: /Extraire les motivations des exports locaux/ }))
    expect(screen.getByTestId('export-purposes-extraction')).toBeInTheDocument()
  })
})
