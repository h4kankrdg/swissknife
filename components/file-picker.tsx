'use client'

import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * A file input styled as a drop zone. Click or keyboard-activate it to
 * browse, or drop files onto it. Files are only read in the browser.
 */
export function FilePicker({
  id,
  label,
  hint,
  accept,
  multiple = false,
  onFiles,
  describedBy,
}: {
  id: string
  label: string
  hint: string
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  describedBy?: string
}) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handle(list: FileList | null) {
    const files = list ? Array.from(list) : []
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1))
    // Allow choosing the same file again after a reset.
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handle(e.dataTransfer.files)
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
        dragging ? 'border-primary bg-muted' : 'border-border bg-card hover:bg-muted/40',
      )}
    >
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="text-sm text-muted-foreground">{hint}</span>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        aria-describedby={describedBy}
        onChange={(e) => handle(e.target.files)}
        className="sr-only"
      />
    </label>
  )
}
