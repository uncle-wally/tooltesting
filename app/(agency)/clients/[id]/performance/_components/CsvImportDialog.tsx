'use client'

import { useState } from 'react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

interface CsvImportDialogProps {
  clientId: string
  onClose: () => void
  onSuccess: () => void
}

export function CsvImportDialog({ clientId, onClose, onSuccess }: CsvImportDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)

    // Show first few lines as preview
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const lines = text.split('\n').slice(0, 4).join('\n')
      setPreview(lines)
    }
    reader.readAsText(f)
  }

  async function handleUpload() {
    if (!file) return
    setUploading(true)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('clientId', clientId)

    const res = await fetch('/api/performance/import', {
      method: 'POST',
      body: formData,
    })
    const data = await res.json()

    if (data.error) {
      toast.error(data.error)
    } else {
      toast.success(`Imported ${data.inserted} performance records`)
      onSuccess()
    }
    setUploading(false)
  }

  return (
    <Dialog
      open
      title="Import Performance CSV"
      description="Upload a Looker Studio or Meta Ads Manager export."
      onClose={onClose}
      size="md"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
            Select CSV File
          </label>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[var(--bg-elevated)] file:text-[var(--text-primary)] hover:file:bg-[var(--bg-hover)] cursor-pointer"
          />
          <p className="text-xs text-[var(--text-muted)] mt-1.5">
            Supports Looker Studio and Meta Ads Manager CSV exports. Headers are auto-mapped.
          </p>
        </div>

        {preview && (
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)] mb-1.5">Preview (first 4 rows)</p>
            <pre className="text-xs bg-[var(--bg-base)] border border-[var(--border)] rounded-lg p-3 overflow-x-auto text-[var(--text-muted)] leading-relaxed">
              {preview}
            </pre>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <Button
            variant="primary"
            loading={uploading}
            disabled={!file}
            onClick={handleUpload}
          >
            Import {file ? `"${file.name}"` : ''}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Dialog>
  )
}
