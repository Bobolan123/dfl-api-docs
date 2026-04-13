import React from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { EndpointCard } from '../../components/EndpointCard'
import { STATUS_COLORS } from '../../utils/helpers'
import { cn } from '../../utils/helpers'

const CREATE_REQUEST = `{
  "amount": 100000,
  "currency": "VND",
  "provider": "momo",
  "description": "Order #1234",
  "return_url": "https://yourapp.com/payment/callback",
  "webhook_url": "https://yourapp.com/webhooks/dfl",
  "metadata": {
    "order_id": "1234",
    "customer_id": "cus_abc"
  }
}`

const CREATE_RESPONSE = `{
  "id": "pay_01HW2XKZJ3N4P5Q6R7S8T",
  "status": "CREATED",
  "amount": 100000,
  "currency": "VND",
  "provider": "momo",
  "payment_url": "https://payment.momo.vn/pay/abc123",
  "idempotency_key": "a8098c1a-f86e-11da-bd1a",
  "created_at": "2026-04-13T03:00:00Z",
  "expires_at": "2026-04-13T03:15:00Z"
}`

const GET_RESPONSE = `{
  "id": "pay_01HW2XKZJ3N4P5Q6R7S8T",
  "status": "COMPLETED",
  "amount": 100000,
  "currency": "VND",
  "provider": "momo",
  "provider_transaction_id": "MOMO_TX_9988776",
  "completed_at": "2026-04-13T03:02:31Z",
  "metadata": { "order_id": "1234" }
}`

const REFUND_REQUEST = `{
  "amount": 50000,
  "reason": "Customer requested partial refund"
}`

const REFUND_RESPONSE = `{
  "id": "ref_01HW3ABCDEF",
  "payment_id": "pay_01HW2XKZJ3N4P5Q6R7S8T",
  "status": "PROCESSING",
  "amount": 50000,
  "currency": "VND",
  "created_at": "2026-04-13T04:00:00Z"
}`

const CREATE_CURL = `curl -X POST https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '${CREATE_REQUEST}'`

const STATUS_FLOW = [
  { status: 'CREATED', desc: 'Payment initialized, awaiting user action' },
  { status: 'PROCESSING', desc: 'User completed checkout, provider processing' },
  { status: 'COMPLETED', desc: 'Payment confirmed and settled' },
  { status: 'FAILED', desc: 'Payment failed or timed out' },
  { status: 'REFUNDED', desc: 'Full or partial refund processed' },
  { status: 'CANCELLED', desc: 'Cancelled before processing' },
]

const ROUTING_RULES = [
  { condition: 'VND ≤ 2,000,000', defaultRoute: 'MoMo', reason: 'Lower fee for micro-payments' },
  { condition: 'VND > 2,000,000', defaultRoute: 'BIDV / VNPay', reason: 'Bank transfer for large amounts' },
  { condition: 'USD or USDC', defaultRoute: 'Circle', reason: 'Stablecoin route' },
  { condition: 'Client-specified provider', defaultRoute: 'As specified', reason: 'Provider override' },
]

export const PaymentsSection: React.FC = () => (
  <div className="space-y-14">
    {/* Create */}
    <div id="payments-create">
      <SectionHeader
        tag="Payments"
        title="Create a Payment"
        subtitle="Initialize a new payment transaction. Returns a payment_url that you redirect the user to, or an on-chain address for blockchain payments."
      />
      <EndpointCard
        method="POST"
        path="/v1/payments"
        summary="Create payment"
        description="Creates a new payment object. The payment starts in CREATED status. Redirect the user to payment_url to complete checkout."
        params={[
          { name: 'amount', type: 'integer', required: true, description: 'Amount in smallest currency unit (e.g. VND cents, or USDC micro-units)' },
          { name: 'currency', type: 'string', required: true, description: 'ISO 4217 code or crypto ticker: VND, USD, USDC, USDT' },
          { name: 'provider', type: 'string', required: false, description: 'Force a specific adapter: momo, vnpay, zalopay, bidv, sepay, circle. Omit to use routing rules.' },
          { name: 'description', type: 'string', required: false, description: 'Human-readable description shown to the customer' },
          { name: 'return_url', type: 'string', required: false, description: 'URL to redirect after payment completion' },
          { name: 'webhook_url', type: 'string', required: false, description: 'Override default webhook endpoint for this payment' },
          { name: 'metadata', type: 'object', required: false, description: 'Key-value pairs attached to the payment, returned in all responses and webhooks' },
        ]}
        requestBody={CREATE_REQUEST}
        responseBody={CREATE_RESPONSE}
        curlExample={CREATE_CURL}
      />
    </div>

    {/* Get */}
    <div id="payments-get">
      <SectionHeader title="Get a Payment" subtitle="Retrieve the current state of a payment by its ID." />
      <EndpointCard
        method="GET"
        path="/v1/payments/:id"
        summary="Retrieve payment"
        description="Fetch a single payment. Poll this endpoint or use webhooks to track status changes."
        params={[
          { name: 'id', type: 'string', required: true, description: 'Payment ID returned from POST /v1/payments' },
        ]}
        responseBody={GET_RESPONSE}
        curlExample={`curl https://sandbox-api.dfl.vn/v1/payments/pay_01HW2XKZJ3N4P5Q6R7S8T \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx"`}
      />
    </div>

    {/* List */}
    <div id="payments-list">
      <SectionHeader title="List Payments" subtitle="Retrieve a paginated list of payments for your account." />
      <EndpointCard
        method="GET"
        path="/v1/payments"
        summary="List payments"
        params={[
          { name: 'limit', type: 'integer', required: false, description: 'Number of results per page (default: 20, max: 100)' },
          { name: 'cursor', type: 'string', required: false, description: 'Pagination cursor from previous response' },
          { name: 'status', type: 'string', required: false, description: 'Filter by status: CREATED, PROCESSING, COMPLETED, FAILED, REFUNDED' },
          { name: 'provider', type: 'string', required: false, description: 'Filter by provider slug' },
          { name: 'from', type: 'string', required: false, description: 'ISO 8601 start date filter' },
          { name: 'to', type: 'string', required: false, description: 'ISO 8601 end date filter' },
        ]}
        curlExample={`curl "https://sandbox-api.dfl.vn/v1/payments?limit=20&status=COMPLETED" \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx"`}
      />
    </div>

    {/* Refund */}
    <div id="payments-refund">
      <SectionHeader title="Refund a Payment" subtitle="Issue a full or partial refund. Only COMPLETED payments can be refunded." />
      <EndpointCard
        method="POST"
        path="/v1/payments/:id/refund"
        summary="Refund payment"
        description="Creates a refund for a completed payment. Partial refunds are supported — omit amount to refund the full payment."
        params={[
          { name: 'amount', type: 'integer', required: false, description: 'Amount to refund. Defaults to full payment amount if omitted.' },
          { name: 'reason', type: 'string', required: false, description: 'Internal reason for the refund (not shown to customer)' },
        ]}
        requestBody={REFUND_REQUEST}
        responseBody={REFUND_RESPONSE}
        curlExample={`curl -X POST https://sandbox-api.dfl.vn/v1/payments/pay_xxx/refund \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '{ "amount": 50000, "reason": "Partial refund requested" }'`}
      />
    </div>

    {/* Status flow */}
    <div id="payments-status">
      <SectionHeader title="Payment Status Flow" subtitle="Every payment moves through a well-defined state machine. Webhooks fire on every transition." />
      <div className="flex flex-wrap gap-2 items-center mb-4">
        {STATUS_FLOW.map((s, i) => (
          <React.Fragment key={s.status}>
            <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium font-mono', STATUS_COLORS[s.status])}>
              {s.status}
            </span>
            {i < STATUS_FLOW.length - 1 && i !== 2 && (
              <span className="text-slate-400 text-xs">→</span>
            )}
            {i === 2 && <span className="text-slate-400 text-xs w-full mt-1 ml-2 text-[10px]">terminal states ↓</span>}
          </React.Fragment>
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Status</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {STATUS_FLOW.map((s) => (
              <tr key={s.status} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-mono font-medium', STATUS_COLORS[s.status])}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{s.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Routing rules */}
    <div id="payments-routing">
      <SectionHeader
        title="Routing Rules"
        subtitle="When no provider is specified, DFL automatically routes to the most cost-effective adapter. Override at any time by passing a provider field."
      />
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Condition</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Default route</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {ROUTING_RULES.map((r) => (
              <tr key={r.condition} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-xs font-mono text-slate-700">{r.condition}</td>
                <td className="px-4 py-3 text-xs text-brand-600 font-medium">{r.defaultRoute}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{r.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)
