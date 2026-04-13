import React from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'

const BEARER_EXAMPLE = `curl https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxxxxxxxxxxxxxxxxxxxxxx"`

const IDEMPOTENCY_EXAMPLE = `curl -X POST https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx" \\
  -H "Idempotency-Key: a8098c1a-f86e-11da-bd1a-00112444be1e" \\
  -H "Content-Type: application/json" \\
  -d '{ "amount": 50000, "currency": "VND", "provider": "vnpay" }'`

const RATE_LIMIT_RESPONSE = `HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1713000000
Retry-After: 60

{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Retry after 60 seconds."
  }
}`

export const AuthSection: React.FC = () => (
  <div className="space-y-14">
    {/* API Keys */}
    <div id="auth-apikeys">
      <SectionHeader
        tag="Authentication"
        title="API Keys"
        subtitle="API keys are provisioned automatically after your KYC/KYB application is approved in the Customer Portal. Keys are scoped per environment and never shared."
      />

      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Key type</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Prefix</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Scope</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {[
              { type: 'Sandbox secret key', prefix: 'dfl_sk_sandbox_', scope: 'Full API access (sandbox)' },
              { type: 'Production secret key', prefix: 'dfl_sk_live_', scope: 'Full API access (production)' },
              { type: 'Restricted key', prefix: 'dfl_rk_', scope: 'Read-only or specific resources' },
            ].map((row) => (
              <tr key={row.type} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-sm text-slate-700">{row.type}</td>
                <td className="px-4 py-3">
                  <code className="text-xs text-brand-600 font-mono bg-brand-50 px-1.5 py-0.5 rounded">{row.prefix}</code>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{row.scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
        <p className="text-xs text-amber-700">
          <strong>Security:</strong> Never expose secret keys in client-side code or version control.
          Use environment variables and rotate keys immediately if compromised.
        </p>
      </div>
    </div>

    {/* Bearer token */}
    <div id="auth-bearer">
      <SectionHeader
        title="Bearer Token"
        subtitle="Pass your API key as a Bearer token in the Authorization header on every request."
      />
      <CodeBlock code={BEARER_EXAMPLE} language="bash" title="Authorization header" />
    </div>

    {/* Idempotency */}
    <div id="auth-idempotency">
      <SectionHeader
        title="Idempotency"
        subtitle="All POST requests support the Idempotency-Key header. Duplicate requests within 24 hours return the original cached response without re-processing the payment."
      />
      <CodeBlock code={IDEMPOTENCY_EXAMPLE} language="bash" title="Idempotent request" />

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Key format', value: 'UUID v4 recommended' },
          { label: 'TTL window', value: '24 hours' },
          { label: 'Header name', value: 'Idempotency-Key' },
        ].map((item) => (
          <div key={item.label} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-400 mb-1">{item.label}</p>
            <p className="text-sm font-mono text-slate-800">{item.value}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Rate limiting */}
    <div id="auth-ratelimit">
      <SectionHeader
        title="Rate Limiting"
        subtitle="Limits are enforced per API key. Exceeding the limit returns HTTP 429. Check the response headers to know your current quota."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {[
          { tier: 'Sandbox', limit: '100 req / min' },
          { tier: 'Production Standard', limit: '500 req / min' },
          { tier: 'Production Business', limit: '2,000 req / min' },
          { tier: 'Production Enterprise', limit: 'Custom — contact sales' },
        ].map((t) => (
          <div key={t.tier} className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 bg-white shadow-sm">
            <span className="text-sm text-slate-700">{t.tier}</span>
            <span className="text-xs font-mono text-brand-600 font-semibold">{t.limit}</span>
          </div>
        ))}
      </div>
      <CodeBlock code={RATE_LIMIT_RESPONSE} language="http" title="429 Rate limit response" />
    </div>
  </div>
)
