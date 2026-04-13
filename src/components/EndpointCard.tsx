import React, { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { cn, METHOD_COLORS } from '../utils/helpers'
import { CodeBlock } from './CodeBlock'
import { Badge } from './Badge'

interface Param {
  name: string
  type: string
  required?: boolean
  description: string
}

interface EndpointCardProps {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path: string
  summary: string
  description?: string
  params?: Param[]
  requestBody?: string
  responseBody?: string
  /** curl example */
  curlExample?: string
}

export const EndpointCard: React.FC<EndpointCardProps> = ({
  method,
  path,
  summary,
  description,
  params = [],
  requestBody,
  responseBody,
  curlExample,
}) => {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden mb-4 shadow-sm bg-white">
      {/* Header row — always visible */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 px-5 py-4 bg-white hover:bg-slate-50 transition-colors text-left"
      >
        <Badge
          label={method}
          className={cn('w-16 text-center', METHOD_COLORS[method])}
        />
        <code className="text-base font-mono text-slate-800 flex-1">{path}</code>
        <span className="text-sm text-slate-500 hidden sm:block">{summary}</span>
        {expanded ? (
          <ChevronDown size={16} className="text-slate-400 shrink-0" />
        ) : (
          <ChevronRight size={16} className="text-slate-400 shrink-0" />
        )}
      </button>

      {/* Expanded body */}
      {expanded && (
        <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-5 fade-in">
          {description && (
            <p className="text-base text-slate-500 leading-relaxed">{description}</p>
          )}

          {/* Parameters table */}
          {params.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                Parameters
              </h4>
              <div className="rounded-lg border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="text-left px-4 py-2.5 text-sm text-slate-500 font-medium">Name</th>
                      <th className="text-left px-4 py-2.5 text-sm text-slate-500 font-medium">Type</th>
                      <th className="text-left px-4 py-2.5 text-sm text-slate-500 font-medium">Required</th>
                      <th className="text-left px-4 py-2.5 text-sm text-slate-500 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {params.map((p) => (
                      <tr key={p.name} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <code className="text-brand-600 text-sm">{p.name}</code>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-mono text-violet-600">{p.type}</span>
                        </td>
                        <td className="px-4 py-3">
                          {p.required ? (
                            <span className="text-sm text-rose-600 font-medium">required</span>
                          ) : (
                            <span className="text-sm text-slate-400">optional</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Request / Response side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {requestBody && (
              <CodeBlock
                code={requestBody}
                language="json"
                title="Request body"
                isJson
              />
            )}
            {responseBody && (
              <CodeBlock
                code={responseBody}
                language="json"
                title="Response"
                isJson
              />
            )}
          </div>

          {/* cURL example */}
          {curlExample && (
            <CodeBlock code={curlExample} language="bash" title="cURL example" />
          )}
        </div>
      )}
    </div>
  )
}
