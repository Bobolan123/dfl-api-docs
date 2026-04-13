import React from 'react'
import { Layers, Shield, Zap, Globe } from 'lucide-react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'

const BASE_URL_EXAMPLE = `https://sandbox-api.dfl.vn/v1/payments`

const QUICK_START_CODE = `curl -X POST https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '{
    "amount": 100000,
    "currency": "VND",
    "provider": "momo",
    "description": "Order #1234",
    "metadata": { "order_id": "1234" }
  }'`

const QUICK_START_RESPONSE = `{
  "id": "pay_01HW2XKZJ3N4P5Q6R7S8T",
  "status": "CREATED",
  "amount": 100000,
  "currency": "VND",
  "provider": "momo",
  "payment_url": "https://payment.momo.vn/pay/...",
  "created_at": "2026-04-13T03:00:00Z"
}`

const FEATURES = [
  {
    icon: <Layers size={18} />,
    title: 'Unified API',
    desc: 'One API for all payment methods — fiat (banks, e-wallets) and blockchain (stablecoins, multi-chain) via a single interface.',
    color: 'text-brand-600 bg-brand-50',
  },
  {
    icon: <Shield size={18} />,
    title: 'Idempotent by design',
    desc: 'Every mutating request supports an Idempotency-Key header. Safe to retry — duplicate requests return the cached response.',
    color: 'text-violet-600 bg-violet-50',
  },
  {
    icon: <Zap size={18} />,
    title: 'Real-time webhooks',
    desc: 'Guaranteed delivery with automatic retry and dead-letter queue. Know instantly when a payment completes, fails, or is refunded.',
    color: 'text-amber-600 bg-amber-50',
  },
  {
    icon: <Globe size={18} />,
    title: 'Multi-currency & FX',
    desc: 'Accept VND, USD, USDC, USDT, and more. Built-in FX engine locks rates at initiation time to eliminate slippage.',
    color: 'text-emerald-600 bg-emerald-50',
  },
]

export const OverviewSection: React.FC = () => (
  <div className="space-y-14">
    {/* Intro */}
    <div id="overview-intro">
      <SectionHeader
        tag="Getting Started"
        title="DFL API Hub"
        subtitle="A unified payment aggregation layer for Vietnam and beyond. Integrate once, access fiat banks, e-wallets, and blockchain networks through a single REST API."
      />

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="p-5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all"
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${f.color}`}>
              {f.icon}
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">{f.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Quick start */}
    <div id="overview-quickstart">
      <SectionHeader
        tag="Quick Start"
        title="Make your first payment"
        subtitle="Get a sandbox API key from the Customer Portal after KYC approval, then fire your first request in under 5 minutes."
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CodeBlock code={QUICK_START_CODE} language="bash" title="Request" />
        <CodeBlock code={QUICK_START_RESPONSE} language="json" title="Response" isJson />
      </div>
    </div>

    {/* Environments */}
    <div id="overview-environments">
      <SectionHeader
        tag="Environments"
        title="Sandbox & Production"
        subtitle="Use separate API keys per environment. The sandbox is fully isolated — no real money moves."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <EnvCard
          label="Sandbox"
          url="https://sandbox-api.dfl.vn"
          color="border-brand-200 bg-brand-50"
          badge="bg-brand-100 text-brand-700"
          notes={['Simulated providers', 'Free test credentials', 'No real transactions']}
        />
        <EnvCard
          label="Production"
          url="https://api.dfl.vn"
          color="border-emerald-200 bg-emerald-50"
          badge="bg-emerald-100 text-emerald-700"
          notes={['Live payment providers', 'Requires KYC approval', 'Real transactions']}
        />
      </div>
    </div>

    {/* Versioning */}
    <div id="overview-versioning">
      <SectionHeader
        tag="Versioning"
        title="API versioning"
        subtitle="All endpoints are prefixed with /v1/. Breaking changes are released in new major versions with a deprecation notice period of 90 days."
      />
      <CodeBlock code={BASE_URL_EXAMPLE} language="url" title="Base URL pattern" />
    </div>
  </div>
)

// ─── EnvCard ─────────────────────────────────────────────────────────────────

interface EnvCardProps {
  label: string
  url: string
  color: string
  badge: string
  notes: string[]
}

const EnvCard: React.FC<EnvCardProps> = ({ label, url, color, badge, notes }) => (
  <div className={`p-5 rounded-xl border ${color}`}>
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm font-semibold text-slate-900">{label}</span>
      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge}`}>{label}</span>
    </div>
    <code className="text-xs text-slate-500 font-mono block mb-3">{url}</code>
    <ul className="space-y-1">
      {notes.map((n) => (
        <li key={n} className="text-xs text-slate-500 flex items-center gap-2">
          <span className="w-1 h-1 rounded-full bg-slate-300 shrink-0" />
          {n}
        </li>
      ))}
    </ul>
  </div>
)
