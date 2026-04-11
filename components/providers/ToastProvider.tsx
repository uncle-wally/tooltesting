'use client'

import { Toaster } from 'react-hot-toast'

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1a1a1f',
          color: '#fafafa',
          border: '1px solid #27272a',
          fontSize: '14px',
        },
        success: {
          iconTheme: { primary: '#34d399', secondary: '#1a1a1f' },
        },
        error: {
          iconTheme: { primary: '#f87171', secondary: '#1a1a1f' },
        },
      }}
    />
  )
}
