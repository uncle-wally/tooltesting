/** Format a 0–1 ratio as a percentage, or an em dash when there is no data. */
export function pct(ratio: number | null, decimals = 1): string {
  return ratio === null ? '—' : `${(ratio * 100).toFixed(decimals)}%`
}

export function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
