import React from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'

const SANDBOX_CREDS = `# MoMo sandbox credentials
MOMO_PARTNER_CODE=MOMO_SANDBOX
MOMO_ACCESS_KEY=F8BBA842ECF85
MOMO_SECRET_KEY=K951B6PE1waDMi640xX08PD3vg6EkVlz

# VNPay sandbox credentials
VNPAY_TMN_CODE=DEMO
VNPAY_HASH_SECRET=RAOEXHYVSDDIIENXVIETNAM

# Circle USDC testnet
CIRCLE_API_KEY=TEST_API_KEY_xxx
CIRCLE_WALLET_ID=1000005566`

const TEST_SCENARIOS = [
  {
    scenario: 'Successful payment',
    trigger: 'Use amount: 100000',
    result: 'COMPLETED',
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    scenario: 'Payment failure',
    trigger: 'Use amount: 9999',
    result: 'FAILED',
    color: 'text-rose-700 bg-rose-50 border-rose-200',
  },
  {
    scenario: 'Payment timeout',
    trigger: 'Use amount: 8888',
    result: 'FAILED (timeout)',
    color: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  {
    scenario: 'Processing delay',
    trigger: 'Use amount: 7777',
    result: 'PROCESSING → COMPLETED (5s delay)',
    color: 'text-violet-700 bg-violet-50 border-violet-200',
  },
]

export const SandboxSection: React.FC = () => (
  <div className="space-y-14">
    <div id="sandbox-setup">
      <SectionHeader
        tag="Sandbox"
        title="Sandbox Setup"
        subtitle="The sandbox environment uses real provider sandbox credentials. No real money moves — all transactions are simulated."
      />
      <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 mb-6">
        <p className="text-xs text-brand-700">
          <strong>Base URL:</strong>{' '}
          <code className="font-mono bg-brand-100 px-1 rounded">https://sandbox-api.dfl.vn</code> — use this for all sandbox calls.
          Switch to <code className="font-mono bg-brand-100 px-1 rounded">https://api.dfl.vn</code> only when going live.
        </p>
      </div>
      <CodeBlock code={SANDBOX_CREDS} language="bash" title="Sandbox credentials (.env)" />
    </div>

    <div id="sandbox-scenarios">
      <SectionHeader
        title="Test Scenarios"
        subtitle="Trigger specific payment outcomes by using magic amounts in sandbox requests."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {TEST_SCENARIOS.map((s) => (
          <div key={s.scenario} className={`p-4 rounded-xl border ${s.color}`}>
            <p className="text-sm font-semibold mb-1">{s.scenario}</p>
            <p className="text-xs opacity-80 font-mono mb-2">{s.trigger}</p>
            <span className="text-xs opacity-70">→ {s.result}</span>
          </div>
        ))}
      </div>
    </div>

    <div id="sandbox-cards">
      <SectionHeader
        title="Test Credentials"
        subtitle="Provider-specific sandbox accounts. Register each provider's sandbox portal using the Integration Roadmap credentials."
      />
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Provider</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Sandbox URL</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Setup time</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {[
              { p: 'VNPay',        url: 'sandbox.vnpayment.vn/devreg', time: '< 1 day',   priority: 'P0' },
              { p: 'MoMo',         url: 'developers.momo.vn',           time: '< 1 day',   priority: 'P0' },
              { p: 'BIDV',         url: 'openapi.bidv.com.vn/devportal', time: '< 1 day',  priority: 'P0' },
              { p: 'SePay',        url: 'github.com/sepayvn + SDK',      time: '< 2 hours', priority: 'P0' },
              { p: 'Circle USDC',  url: 'developers.circle.com',         time: '< 1 hour',  priority: 'P0' },
              { p: 'ZaloPay',      url: 'sbmc.zalopay.vn',              time: '1-3 days',  priority: 'P1' },
              { p: 'VietQR',       url: 'vietqr.io',                    time: '< 1 hour',  priority: 'P1' },
            ].map((r) => (
              <tr key={r.p} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-sm text-slate-800 font-medium">{r.p}</td>
                <td className="px-4 py-3"><code className="text-xs text-slate-500 font-mono">{r.url}</code></td>
                <td className="px-4 py-3 text-xs text-slate-500">{r.time}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full ${
                    r.priority === 'P0'
                      ? 'text-rose-700 bg-rose-50'
                      : 'text-amber-700 bg-amber-50'
                  }`}>
                    {r.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)
