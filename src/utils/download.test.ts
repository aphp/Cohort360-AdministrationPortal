import { describe, it, expect, vi } from 'vitest'
import { downloadBlob, extractFilename } from './download'

describe('extractFilename', () => {
  it('extracts a quoted filename', () => {
    expect(extractFilename('attachment; filename="report.csv"')).toBe('report.csv')
  })

  it('extracts a single-quoted filename', () => {
    expect(extractFilename("attachment; filename='report.csv'")).toBe('report.csv')
  })

  it('extracts an unquoted filename', () => {
    expect(extractFilename('attachment; filename=report.csv')).toBe('report.csv')
  })

  it('falls back to the default filename when no filename token is present', () => {
    expect(extractFilename('attachment')).toBe('export_logs.json')
  })

  it('falls back to the default filename for an empty header', () => {
    expect(extractFilename('')).toBe('export_logs.json')
  })
})

describe('extractFilename with a default filename', () => {
  it('uses the given default filename when no filename token is present', () => {
    expect(extractFilename('attachment', 'export_purposes.csv')).toBe('export_purposes.csv')
  })
})

describe('downloadBlob', () => {
  it('downloads the blob under the given filename and releases its URL', () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:url')
    const revokeObjectURL = vi.fn()
    globalThis.URL.createObjectURL = createObjectURL
    globalThis.URL.revokeObjectURL = revokeObjectURL
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    const blob = new Blob(['csv'])
    downloadBlob(blob, 'export_purposes.csv')

    expect(createObjectURL).toHaveBeenCalledWith(blob)
    const link = click.mock.instances[0] as unknown as HTMLAnchorElement
    expect(link.getAttribute('download')).toBe('export_purposes.csv')
    expect(document.querySelector('a[download]')).toBeNull()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:url')
    click.mockRestore()
  })
})
