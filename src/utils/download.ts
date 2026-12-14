export const extractFilename = (contentDisposition: string, defaultFilename = 'export_logs.json'): string => {
  const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
  const matches = filenameRegex.exec(contentDisposition)
  let filename = defaultFilename
  if (matches?.[1]) {
    filename = matches[1].replaceAll(/['"]/g, '')
  }
  return filename
}

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = globalThis.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  globalThis.URL.revokeObjectURL(url)
}
