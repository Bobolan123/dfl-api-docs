import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { SectionHeader } from '../../components/SectionHeader'
import { cn } from '../../utils/helpers'

interface ErrorCode {
  code: string
  http: number
  message: string
  resolution: string
}

const ERROR_CODES: ErrorCode[] = [
  { code: 'INVALID_API_KEY',       http: 401, message: 'The API key is invalid or expired.',                  resolution: 'Regenerate your key in the Customer Portal.' },
  { code: 'MISSING_AUTH',          http: 401, message: 'Authorization header is missing.',                    resolution: 'Add Authorization: Bearer <key> to every request.' },
  { code: 'RATE_LIMIT_EXCEEDED',   http: 429, message: 'Too many requests in the current window.',            resolution: 'Back off and retry after the Retry-After header value.' },
  { code: 'IDEMPOTENCY_CONFLICT',  http: 409, message: 'Idempotency key used with different request params.', resolution: 'Use a new Idempotency-Key or use the original params.' },
  { code: 'PAYMENT_NOT_FOUND',     http: 404, message: 'No payment found for the given ID.',                  resolution: 'Verify the payment ID is correct and belongs to your account.' },
  { code: 'PAYMENT_ALREADY_FINAL', http: 422, message: 'Payment is in a terminal state and cannot be modified.', resolution: 'Terminal states: COMPLETED, FAILED, REFUNDED, CANCELLED.' },
  { code: 'INVALID_AMOUNT',        http: 422, message: 'Amount is zero, negative, or exceeds provider limit.', resolution: 'Check provider min/max limits in the Fiat Adapters section.' },
  { code: 'UNSUPPORTED_CURRENCY',  http: 422, message: 'Currency not supported by the selected provider.',    resolution: 'Check the provider\'s supported currencies or omit provider to auto-route.' },
  { code: 'PROVIDER_UNAVAILABLE',  http: 503, message: 'The payment provider is temporarily unavailable.',    resolution: 'Retry with exponential backoff or specify an alternative provider.' },
  { code: 'PROVIDER_REJECTED',     http: 402, message: 'Provider declined the payment.',                      resolution: 'Check the provider_error field for provider-specific details.' },
  { code: 'INSUFFICIENT_BALANCE',  http: 402, message: 'Wallet or account has insufficient balance.',         resolution: 'Applicable for blockchain payments. Top up the wallet.' },
  { code: 'WEBHOOK_DELIVERY_FAIL', http: 500, message: 'Webhook delivery failed after all retry attempts.',   resolution: 'Check your webhook endpoint is reachable and returns 2xx.' },
  { code: 'KYC_REQUIRED',          http: 403, message: 'Account must complete KYC before live payments.',     resolution: 'Submit KYC via the Customer Portal.' },
  { code: 'VALIDATION_ERROR',      http: 400, message: 'Request body failed schema validation.',              resolution: 'Check the errors array in the response for field-level details.' },
  { code: 'INTERNAL_ERROR',        http: 500, message: 'Unexpected server error.',                            resolution: 'Retry after a short delay. Contact support if it persists.' },
]

const HTTP_COLORS: Record<number, string> = {
  400: 'text-amber-600 bg-amber-50',
  401: 'text-rose-600 bg-rose-50',
  402: 'text-orange-600 bg-orange-50',
  403: 'text-rose-600 bg-rose-50',
  404: 'text-amber-600 bg-amber-50',
  409: 'text-violet-600 bg-violet-50',
  422: 'text-amber-600 bg-amber-50',
  429: 'text-orange-600 bg-orange-50',
  500: 'text-rose-600 bg-rose-50',
  503: 'text-rose-600 bg-rose-50',
}

export const ErrorsSection: React.FC = () => {
  const [query, setQuery] = useState('')

  const filtered = ERROR_CODES.filter(
    (e) =>
      e.code.toLowerCase().includes(query.toLowerCase()) ||
      e.message.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="space-y-14">
      <div id="errors-codes">
        <SectionHeader
          tag="Error Reference"
          title="Error Codes"
          subtitle="All API errors return a JSON body with a machine-readable code field. Provider-specific errors are normalized into DFL codes."
        />

        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white border border-slate-200 shadow-sm text-sm mb-4">
          <Search size={14} className="text-slate-400 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search error codes..."
            className="bg-transparent flex-1 outline-none text-slate-700 placeholder:text-slate-400 text-sm"
          />
        </div>

        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Error code</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">HTTP</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium hidden md:table-cell">Message</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium hidden lg:table-cell">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((e) => (
                <tr key={e.code} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <code className="text-xs text-brand-600 font-mono bg-brand-50 px-1.5 py-0.5 rounded">{e.code}</code>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs font-mono font-semibold px-1.5 py-0.5 rounded', HTTP_COLORS[e.http] ?? 'text-slate-500')}>
                      {e.http}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">{e.message}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 hidden lg:table-cell">{e.resolution}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-400">
                    No error codes matching "{query}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
