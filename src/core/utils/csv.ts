export interface CsvColumn<T> {
  header: string
  accessor: (row: T, index: number) => string | number | boolean | null | undefined
}

export interface CsvExportOptions<T> {
  filename: string
  metadataLines?: string[]
  columns: CsvColumn<T>[]
  rows: T[]
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`
  }
  return str
}

export function buildCsvContent<T>({
  metadataLines = [],
  columns,
  rows,
}: Omit<CsvExportOptions<T>, 'filename'>): string {
  const lines: string[] = []
  for (const line of metadataLines) {
    lines.push(`# ${line}`)
  }
  if (metadataLines.length > 0) {
    lines.push('')
  }
  lines.push(columns.map((c) => escapeCsvCell(c.header)).join(','))
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    lines.push(columns.map((c) => escapeCsvCell(c.accessor(row, i))).join(','))
  }
  return lines.join('\r\n')
}

export function downloadCsvFile<T>(options: CsvExportOptions<T>): void {
  const content = buildCsvContent(options)
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', options.filename)
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
