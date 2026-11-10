'use client'

import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FIELD_LABELS, MAPPABLE_FIELDS, autoMap, buildRows, parseSheet, type ParsedSheet } from '@/lib/tracker/csv'
import type { ColumnMapping, TrackerField } from '@/lib/tracker/types'
import { useTrackerStore } from '@/store/tracker'

const REQUIRED: TrackerField[] = ['name', 'spend']

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const importRows = useTrackerStore((s) => s.importRows)
  const [text, setText] = useState('')
  const [sheet, setSheet] = useState<ParsedSheet | null>(null)
  const [mapping, setMapping] = useState<ColumnMapping>({})

  function load(raw: string) {
    const parsed = parseSheet(raw)
    if (parsed.headers.length < 2 || parsed.rows.length === 0) {
      toast.error('Could not find a header row and data. Copy the header row along with the data.')
      return
    }
    setSheet(parsed)
    setMapping(autoMap(parsed.headers))
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) load(await file.text())
  }

  const preview = useMemo(() => (sheet ? buildRows(sheet, mapping) : null), [sheet, mapping])
  const missing = REQUIRED.filter((f) => !mapping[f])
  const hasResults = !!(mapping.conversions || mapping.cpa)

  function handleImport() {
    if (!preview) return
    const { added, updated, newTasks } = importRows(preview.rows)
    toast.success(
      `${added} new row${added === 1 ? '' : 's'}, ${updated} updated, ${newTasks} task${newTasks === 1 ? '' : 's'} created`
    )
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Import creative data"
      description="Export from Meta Ads Manager, Motion or Looker Studio, or copy rows straight out of your Google Sheet."
    >
      {!sheet ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Upload a CSV</label>
            <input
              type="file"
              accept=".csv,.tsv,.txt"
              onChange={handleFile}
              className="block w-full text-sm text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-[var(--bg-elevated)] file:text-[var(--text-primary)] hover:file:bg-[var(--bg-hover)] cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="paste" className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Or paste from a spreadsheet
            </label>
            <textarea
              id="paste"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder="Select the cells in Google Sheets, including the header row, then paste here."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            One row per creative, or one row per creative per day or week. Re-importing the same creative and
            period updates it instead of duplicating it. Data stays in this browser.
          </p>
          <div className="flex gap-3">
            <Button variant="primary" disabled={!text.trim()} onClick={() => load(text)}>
              Continue
            </Button>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Check the column matches. Only the name and spend are required; map results (or CPA) to get verdicts.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 max-h-[45vh] overflow-y-auto pr-1">
            {MAPPABLE_FIELDS.map((field) => (
              <label key={field} className="flex items-center justify-between gap-3 text-xs">
                <span className="text-[var(--text-secondary)]">
                  {FIELD_LABELS[field]}
                  {REQUIRED.includes(field) && <span className="text-red-400"> *</span>}
                </span>
                <select
                  value={mapping[field] ?? ''}
                  onChange={(e) => setMapping({ ...mapping, [field]: e.target.value || undefined })}
                  className="w-44 rounded-md border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="">Not in this sheet</option>
                  {sheet.headers.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-muted)]">
            {missing.length > 0 ? (
              <span className="text-amber-400">
                Choose a column for: {missing.map((f) => FIELD_LABELS[f]).join(', ')}
              </span>
            ) : (
              <>
                {preview?.rows.length ?? 0} rows ready
                {preview && preview.skipped > 0 && `, ${preview.skipped} blank or total rows skipped`}
                {!hasResults && (
                  <span className="text-amber-400"> · No results or CPA column mapped, so nothing can be judged against target.</span>
                )}
              </>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="primary"
              disabled={missing.length > 0 || !preview?.rows.length}
              onClick={handleImport}
            >
              Import {preview?.rows.length ?? 0} rows
            </Button>
            <Button variant="ghost" onClick={() => setSheet(null)}>Back</Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}
