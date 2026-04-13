import { type ClassValue, clsx } from 'clsx'

// Merge Tailwind classes safely
export const cn = (...inputs: ClassValue[]) => clsx(inputs)

// HTTP method color mapping — light mode
export const METHOD_COLORS: Record<string, string> = {
  GET:    'bg-emerald-50 text-emerald-700 border border-emerald-200',
  POST:   'bg-brand-50 text-brand-700 border border-brand-200',
  PUT:    'bg-amber-50 text-amber-700 border border-amber-200',
  PATCH:  'bg-violet-50 text-violet-700 border border-violet-200',
  DELETE: 'bg-rose-50 text-rose-700 border border-rose-200',
}

// Payment status colors — light mode
export const STATUS_COLORS: Record<string, string> = {
  CREATED:    'bg-slate-100 text-slate-600',
  PROCESSING: 'bg-amber-50 text-amber-700',
  COMPLETED:  'bg-emerald-50 text-emerald-700',
  FAILED:     'bg-rose-50 text-rose-700',
  REFUNDED:   'bg-violet-50 text-violet-700',
  CANCELLED:  'bg-slate-100 text-slate-400',
}

// Base URLs per environment
export const BASE_URLS = {
  sandbox:    'https://sandbox-api.dfl.vn',
  production: 'https://api.dfl.vn',
}

// Copy text to clipboard
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Simple JSON syntax highlighter — returns HTML string
export const highlightJson = (json: string): string =>
  json
    .replace(/"([^"]+)":/g, '<span class="token-key">"$1"</span>:')
    .replace(/: "([^"]*)"/g, ': <span class="token-string">"$1"</span>')
    .replace(/: (\d+\.?\d*)/g, ': <span class="token-number">$1</span>')
    .replace(/: (true|false)/g, ': <span class="token-bool">$1</span>')
    .replace(/: null/g, ': <span class="token-null">null</span>')
