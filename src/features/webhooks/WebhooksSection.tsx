import React from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'

const WEBHOOK_PAYLOAD = `{
  "id": "evt_01HW4XKZJ3N4P5Q6R7S8",
  "type": "payment.completed",
  "created_at": "2026-04-13T03:02:31Z",
  "data": {
    "id": "pay_01HW2XKZJ3N4P5Q6R7S8T",
    "status": "COMPLETED",
    "amount": 100000,
    "currency": "VND",
    "provider": "momo",
    "metadata": { "order_id": "1234" }
  }
}`

const VERIFY_CODE = `import crypto from 'crypto'

// Express.js example
app.post('/webhooks/dfl', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['dfl-signature']
  const secret    = process.env.DFL_WEBHOOK_SECRET

  const expected = crypto
    .createHmac('sha256', secret)
    .update(req.body)
    .digest('hex')

  if (signature !== \`sha256=\${expected}\`) {
    return res.status(400).send('Invalid signature')
  }

  const event = JSON.parse(req.body)

  switch (event.type) {
    case 'payment.completed':
      await fulfillOrder(event.data.metadata.order_id)
      break
    case 'payment.failed':
      await notifyCustomer(event.data.id)
      break
  }

  res.status(200).send('OK')
})`

const EVENT_TYPES = [
  { event: 'payment.created', desc: 'A new payment was initialized' },
  { event: 'payment.processing', desc: 'Provider is processing the payment' },
  { event: 'payment.completed', desc: 'Payment confirmed and settled' },
  { event: 'payment.failed', desc: 'Payment failed or timed out' },
  { event: 'payment.cancelled', desc: 'Payment cancelled before processing' },
  { event: 'refund.created', desc: 'Refund initialized' },
  { event: 'refund.processing', desc: 'Refund sent to provider' },
  { event: 'refund.completed', desc: 'Refund settled to customer' },
  { event: 'kyc.approved', desc: 'KYC application approved' },
  { event: 'kyc.rejected', desc: 'KYC application rejected' },
]

export const WebhooksSection: React.FC = () => (
  <div className="space-y-14">
    <div id="webhooks-events">
      <SectionHeader
        tag="Webhooks"
        title="Event Types"
        subtitle="DFL delivers webhook events for all significant state transitions. Register a webhook_url per payment or set a default in the portal."
      />
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Event</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {EVENT_TYPES.map((e) => (
              <tr key={e.event} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <code className="text-xs text-brand-600 font-mono bg-brand-50 px-1.5 py-0.5 rounded">{e.event}</code>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{e.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div id="webhooks-payload">
      <SectionHeader title="Payload Schema" subtitle="Every webhook POST contains a JSON body with a consistent envelope structure." />
      <CodeBlock code={WEBHOOK_PAYLOAD} language="json" title="Webhook payload" isJson />
    </div>

    <div id="webhooks-verify">
      <SectionHeader
        title="Signature Verification"
        subtitle="Every request includes a dfl-signature header. Always verify it before processing to prevent spoofing."
      />
      <CodeBlock code={VERIFY_CODE} language="typescript" title="Verify signature (Node.js)" />
    </div>

    <div id="webhooks-retry">
      <SectionHeader
        title="Retry Logic"
        subtitle="DFL guarantees at-least-once delivery. Failed deliveries are retried with exponential backoff. Return HTTP 2xx within 10 seconds to acknowledge."
      />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { attempt: '1st retry', delay: '30s' },
          { attempt: '2nd retry', delay: '5 min' },
          { attempt: '3rd retry', delay: '30 min' },
          { attempt: 'Dead letter', delay: 'After 3 failures' },
        ].map((r) => (
          <div key={r.attempt} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm text-center">
            <p className="text-xs text-slate-400 mb-1">{r.attempt}</p>
            <p className="text-sm font-mono text-amber-600 font-semibold">{r.delay}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
)
