import React, { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { cn, highlightJson, copyToClipboard } from '../utils/helpers'

interface CodeBlockProps {
  code: string
  language?: string
  /** If true, apply JSON syntax highlighting */
  isJson?: boolean
  title?: string
  className?: string
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'bash',
  isJson = false,
  title,
  className,
}) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(code)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const displayedHtml = isJson ? highlightJson(code) : undefined

  return (
    <div className={cn('rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm', className)}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
        <span className="text-xs text-slate-400 font-mono">{title ?? language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-500" />
              <span className="text-emerald-600">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code body */}
      <pre className="p-4 overflow-x-auto text-base leading-relaxed font-mono">
        {isJson ? (
          <code dangerouslySetInnerHTML={{ __html: displayedHtml! }} />
        ) : (
          <code className="text-slate-700">{code}</code>
        )}
      </pre>
    </div>
  )
}
