'use client'

import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

type CsvExportButtonProps = {
  filename: string
  headers: string[]
  rows: Array<Array<string | number>>
  summaryRow?: Array<string | number>
  label?: string
  disabled?: boolean
  size?: 'default' | 'sm'
  className?: string
}

const escapeCell = (cell: string | number) => {
  const raw = String(cell ?? '')
  const safe = /^[=+@\t\r-]/.test(raw) ? `'${raw}` : raw

  return `"${safe.replaceAll('"', '""')}"`
}

const sanitizeFilename = (name: string) => {
  const cleaned = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim()

  if (!cleaned) return 'windseal_export.csv'

  return cleaned.endsWith('.csv') ? cleaned : `${cleaned}.csv`
}

export function CsvExportButton({
  filename,
  headers,
  rows,
  summaryRow,
  label = 'Export CSV',
  disabled = false,
  size = 'default',
  className
}: CsvExportButtonProps) {
  const handleExport = () => {
    if (!rows.length) {
      toast.warning('No rows available to export for the current filters.')

      return
    }

    const lines = [headers, ...rows]

    if (summaryRow) {
      lines.push(summaryRow)
    }

    const csv = lines.map(row => row.map(escapeCell).join(',')).join('\r\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const safeName = sanitizeFilename(filename)

    link.href = url
    link.download = safeName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success(`Exported ${rows.length} ${rows.length === 1 ? 'row' : 'rows'} to ${safeName}`)
  }

  return (
    <Button
      variant='outline'
      size={size}
      disabled={disabled || !rows.length}
      onClick={handleExport}
      className={className}
      aria-label={`${label} (${rows.length} rows)`}
    >
      <DownloadIcon data-icon='inline-start' />
      {label}
    </Button>
  )
}
