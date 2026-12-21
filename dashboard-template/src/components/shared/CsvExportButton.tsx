'use client'

import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

type CsvExportButtonProps = {
  filename: string
  headers: string[]
  rows: Array<Array<string | number>>
}

const escapeCell = (cell: string | number) => {
  const str = String(cell ?? '').replace(/^[=+@-]/, "'$&")

  return `"${str.replaceAll('"', '""')}"`
}

export function CsvExportButton({ filename, headers, rows }: CsvExportButtonProps) {
  const handleExport = () => {
    const csv = [headers, ...rows].map(row => row.map(escapeCell).join(',')).join('\r\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success(`Exported ${rows.length} rows to ${link.download}`)
  }

  return (
    <Button variant='outline' onClick={handleExport}>
      <DownloadIcon data-icon='inline-start' />
      Export CSV
    </Button>
  )
}
