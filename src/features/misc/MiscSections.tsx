import React from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'
import { EndpointCard } from '../../components/EndpointCard'

// ─── Fiat Adapters ───────────────────────────────────────────────────────────

const FIAT_PROVIDERS = [
  { id: 'fiat-vnpay',   name: 'VNPay',       type: 'Payment Gateway', currencies: 'VND',       min: '1,000',    max: '500,000,000' },
  { id: 'fiat-momo',    name: 'MoMo',        type: 'E-Wallet',        currencies: 'VND',       min: '1,000',    max: '50,000,000' },
  { id: 'fiat-zalopay', name: 'ZaloPay',     type: 'E-Wallet',        currencies: 'VND',       min: '1,000',    max: '100,000,000' },
  { id: 'fiat-bidv',    name: 'BIDV',        type: 'Banking',         currencies: 'VND',       min: '10,000',   max: '500,000,000' },
  { id: 'fiat-sepay',   name: 'SePay',       type: 'Bank Aggregator', currencies: 'VND',       min: '1,000',    max: 'Bank limits' },
  { id: 'fiat-vietqr',  name: 'VietQR',      type: 'QR Rails',        currencies: 'VND',       min: '1,000',    max: 'Bank limits' },
]

export const FiatSection: React.FC = () => (
  <div className="space-y-14">
    <div id="fiat-vnpay">
      <SectionHeader
        tag="Fiat Adapters"
        title="Fiat Payment Providers"
        subtitle="Each fiat adapter normalizes provider-specific quirks behind the standard DFL payment interface. Pass the provider slug to route to a specific adapter."
      />
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-8">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              {['Provider', 'Type', 'Currencies', 'Min (VND)', 'Max (VND)'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs text-slate-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {FIAT_PROVIDERS.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{p.type}</td>
                <td className="px-4 py-3 text-xs font-mono text-brand-600">{p.currencies}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{p.min}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{p.max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-400">Each provider section below documents adapter-specific fields, webhook formats, and known quirks.</p>
    </div>
  </div>
)

// ─── Blockchain ──────────────────────────────────────────────────────────────

const USDC_REQUEST = `{
  "amount": 10000000,
  "currency": "USDC",
  "provider": "circle",
  "blockchain": "ethereum",
  "destination_address": "0xAbCd...1234"
}`

export const BlockchainSection: React.FC = () => (
  <div className="space-y-14">
    <div id="blockchain-usdc">
      <SectionHeader
        tag="Blockchain"
        title="Circle USDC"
        subtitle="Send and receive USDC on Ethereum, Base, and Polygon. Amounts are in USDC micro-units (1 USDC = 1,000,000)."
      />
      <EndpointCard
        method="POST"
        path="/v1/payments"
        summary="USDC transfer"
        description="Uses the same /v1/payments endpoint. Pass currency: USDC and provider: circle. On testnet, amounts are fake USDC."
        params={[
          { name: 'currency', type: 'string', required: true, description: 'Must be USDC or USDT' },
          { name: 'provider', type: 'string', required: true, description: 'circle' },
          { name: 'blockchain', type: 'string', required: true, description: 'ethereum, base, or polygon' },
          { name: 'destination_address', type: 'string', required: true, description: 'On-chain recipient address' },
        ]}
        requestBody={USDC_REQUEST}
        curlExample={`curl -X POST https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx" \\
  -H "Content-Type: application/json" \\
  -d '${USDC_REQUEST}'`}
      />
    </div>

    <div id="blockchain-wallet">
      <SectionHeader title="HD Wallet Service" subtitle="Each approved client account receives a deterministic HD wallet. Use /v1/wallets to retrieve deposit addresses." />
      <EndpointCard
        method="GET"
        path="/v1/wallets/:chain"
        summary="Get deposit address"
        params={[
          { name: 'chain', type: 'string', required: true, description: 'ethereum, bsc, or solana' },
        ]}
        curlExample={`curl https://sandbox-api.dfl.vn/v1/wallets/ethereum \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx"`}
      />
    </div>

    <div id="blockchain-testnet">
      <SectionHeader title="Testnet Guide" subtitle="All blockchain sandbox calls route to public testnets — no real funds required." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { chain: 'Ethereum', network: 'Goerli / Sepolia', faucet: 'faucet.sepolia.dev' },
          { chain: 'BSC', network: 'BSC Testnet', faucet: 'testnet.binance.org/faucet-smart' },
          { chain: 'Solana', network: 'Devnet', faucet: 'faucet.solana.com' },
        ].map((n) => (
          <div key={n.chain} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
            <p className="text-sm font-semibold text-slate-900 mb-1">{n.chain}</p>
            <p className="text-xs text-slate-500 mb-2">{n.network}</p>
            <code className="text-xs text-brand-600 font-mono">{n.faucet}</code>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ─── KYC / KYB ───────────────────────────────────────────────────────────────

export const KycSection: React.FC = () => (
  <div className="space-y-14">
    <div id="kyc-sumsub">
      <SectionHeader
        tag="KYC / KYB"
        title="Sumsub Integration"
        subtitle="DFL uses Sumsub for identity verification. Webhooks fire when an applicant's status changes."
      />
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Webhook event</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {[
              { ev: 'kyc.submitted',  desc: 'Applicant submitted their documents' },
              { ev: 'kyc.pending',    desc: 'Under manual review' },
              { ev: 'kyc.approved',   desc: 'Identity verified — API key provisioned' },
              { ev: 'kyc.rejected',   desc: 'Application rejected — reason in payload' },
              { ev: 'kyc.resubmit',   desc: 'Additional documents requested' },
            ].map((r) => (
              <tr key={r.ev} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <code className="text-xs text-brand-600 font-mono bg-brand-50 px-1.5 py-0.5 rounded">{r.ev}</code>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{r.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)

// ─── SDKs ────────────────────────────────────────────────────────────────────

const NODE_INSTALL = `npm install @dfl/payments-sdk`
const NODE_EXAMPLE = `import { DFLClient } from '@dfl/payments-sdk'

const dfl = new DFLClient({
  apiKey: process.env.DFL_API_KEY,
  environment: 'sandbox',
})

const payment = await dfl.payments.create({
  amount: 100000,
  currency: 'VND',
  provider: 'momo',
  description: 'Order #1234',
})`

const PYTHON_EXAMPLE = `import dfl

client = dfl.Client(
    api_key=os.environ["DFL_API_KEY"],
    environment="sandbox"
)

payment = client.payments.create(
    amount=100000,
    currency="VND",
    provider="momo",
    description="Order #1234",
)`

export const SdksSection: React.FC = () => (
  <div className="space-y-14">
    <div id="sdks-node">
      <SectionHeader
        tag="SDKs & Tools"
        title="Node.js SDK"
        subtitle="Official TypeScript/JavaScript SDK with full type support. Available from Phase 4 (June 2026)."
      />
      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 mb-4">
        <p className="text-xs text-amber-700">SDK is in development — targeted for Phase 4 (June 2026). Use the REST API directly in the meantime.</p>
      </div>
      <CodeBlock code={NODE_INSTALL} language="bash" title="Install" />
      <div className="mt-4">
        <CodeBlock code={NODE_EXAMPLE} language="typescript" title="Usage" />
      </div>
    </div>

    <div id="sdks-python">
      <SectionHeader title="Python SDK" />
      <CodeBlock code={PYTHON_EXAMPLE} language="python" title="Python example" />
    </div>

    <div id="sdks-postman">
      <SectionHeader title="Postman Collection" subtitle="Import the DFL API collection directly into Postman to test all endpoints interactively." />
      <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 mb-1">DFL API v1 Collection</p>
          <p className="text-xs text-slate-500">All endpoints pre-configured with sandbox environment variables</p>
        </div>
        <a
          href="https://www.postman.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 transition-colors shadow-sm"
        >
          Import to Postman →
        </a>
      </div>
    </div>
  </div>
)

// ─── Changelog ───────────────────────────────────────────────────────────────

export const ChangelogSection: React.FC = () => (
  <div className="space-y-14">
    <div id="changelog-v1">
      <SectionHeader
        tag="Changelog"
        title="v1.0 — April 2026"
        subtitle="Initial public release of the DFL API Hub."
      />
      <div className="space-y-3">
        {[
          { type: 'new', text: 'POST /v1/payments — Create unified payment across fiat and blockchain providers' },
          { type: 'new', text: 'GET /v1/payments/:id — Real-time payment status retrieval' },
          { type: 'new', text: 'POST /v1/payments/:id/refund — Full and partial refunds' },
          { type: 'new', text: 'Webhook system with guaranteed delivery and retry logic' },
          { type: 'new', text: 'Idempotency-Key support on all POST endpoints (24h window)' },
          { type: 'new', text: 'Sandbox environment with simulated provider responses' },
          { type: 'new', text: 'Adapters: VNPay, MoMo, BIDV, SePay, Circle USDC (Phase 1)' },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 mt-0.5 font-medium">
              {item.type}
            </span>
            <p className="text-xs text-slate-600">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
)
