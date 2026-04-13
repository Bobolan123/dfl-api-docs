import React, { useState } from 'react'
import { SectionHeader } from '../../components/SectionHeader'
import { CodeBlock } from '../../components/CodeBlock'
import { EndpointCard } from '../../components/EndpointCard'
import { cn } from '../../utils/helpers'

// ─── Fiat Adapters ───────────────────────────────────────────────────────────

const FIAT_PROVIDERS = [
  { id: 'fiat-momo',    name: 'MoMo',        type: 'E-Wallet',        currencies: 'VND', min: '1,000',  max: '50,000,000',  slug: 'momo',    auth: 'HMAC-SHA256' },
  { id: 'fiat-sepay',   name: 'SePay',        type: 'Bank Aggregator', currencies: 'VND', min: '1,000',  max: 'Bank limits', slug: 'sepay',   auth: 'API Key / OAuth 2.0' },
  { id: 'fiat-casso',   name: 'Casso',        type: 'Bank Aggregator', currencies: 'VND', min: '1,000',  max: 'Bank limits', slug: 'casso',   auth: 'API Key / OAuth 2.0' },
  { id: 'fiat-vietqr',  name: 'VietQR',       type: 'QR Rails',        currencies: 'VND', min: '1,000',  max: 'Bank limits', slug: 'vietqr',  auth: 'x-client-id + x-api-key' },
  { id: 'fiat-bidv',    name: 'BIDV Open API', type: 'Banking',         currencies: 'VND', min: '10,000', max: '500,000,000', slug: 'bidv',    auth: 'OAuth 2.0 (portal)' },
  { id: 'fiat-vnpay',   name: 'VNPay',        type: 'Payment Gateway', currencies: 'VND', min: '1,000',  max: '500,000,000', slug: 'vnpay',   auth: 'HMAC-SHA512' },
  { id: 'fiat-zalopay', name: 'ZaloPay',      type: 'E-Wallet',        currencies: 'VND', min: '1,000',  max: '100,000,000', slug: 'zalopay', auth: 'HMAC-SHA256' },
]

// ── MoMo ─────────────────────────────────────────────────────────────────────

const MOMO_REQUEST = `curl -X POST https://test-payment.momo.vn/v2/gateway/api/create \\
  -H "Content-Type: application/json" \\
  --max-time 30 \\
  -d '{
    "partnerCode": "<YOUR_PARTNER_CODE>",
    "partnerName": "DFL",
    "storeId": "DFL_STORE",
    "requestType": "captureWallet",
    "ipnUrl": "https://yourapp.com/webhooks/momo",
    "redirectUrl": "https://yourapp.com/payment/callback",
    "orderId": "ORDER_1234",
    "amount": 100000,
    "orderInfo": "Order #1234",
    "requestId": "REQ_UUID_v4_001",
    "extraData": "",
    "lang": "vi",
    "signature": "<hmac_sha256_signature>"
  }'`

const MOMO_RESPONSE = `{
  "partnerCode": "MOMOT5BZ20231213_TEST",
  "orderId": "ORDER_1234",
  "requestId": "REQ_UUID_001",
  "amount": 100000,
  "responseTime": 1713000000000,
  "message": "Thành công.",
  "resultCode": 0,
  "payUrl": "https://test-payment.momo.vn/v2/gateway/pay?t=...",
  "deeplink": "momo://...",
  "qrCodeUrl": "https://test-payment.momo.vn/v2/qr/..."
}`

const MOMO_SIGNATURE = `const crypto = require('crypto')

const rawSignature =
  "accessKey=" + accessKey +
  "&amount=" + amount +
  "&extraData=" + extraData +
  "&ipnUrl=" + ipnUrl +
  "&orderId=" + orderId +
  "&orderInfo=" + orderInfo +
  "&partnerCode=" + partnerCode +
  "&redirectUrl=" + redirectUrl +
  "&requestId=" + requestId +
  "&requestType=" + requestType

const signature = crypto
  .createHmac('sha256', secretKey)
  .update(rawSignature)
  .digest('hex')`

// ── SePay ─────────────────────────────────────────────────────────────────────

const SEPAY_WEBHOOK_PAYLOAD = `{
  "id": 12345,
  "gateway": "Vietcombank",
  "transactionDate": "2026-04-13 10:30:00",
  "accountNumber": "1234567890",
  "code": "DFL_ORDER_1234",
  "content": "DFL_ORDER_1234 thanh toan don hang",
  "transferType": "in",
  "transferAmount": 100000,
  "accumulated": 5000000,
  "referenceCode": "FT26103A1B2C",
  "description": "MBVCB.1234567.DFL_ORDER_1234 thanh toan don hang"
}`

const SEPAY_WEBHOOK_VERIFY = `// Express.js — SePay webhook handler
app.post('/webhooks/sepay', (req, res) => {
  // SePay sends Apikey in Authorization header
  const apiKey = req.headers['authorization']?.replace('Apikey ', '')
  if (apiKey !== process.env.SEPAY_API_KEY) {
    return res.status(401).json({ success: false })
  }

  const tx = req.body
  // tx.transferType === 'in' means incoming payment
  if (tx.transferType === 'in' && tx.code) {
    await fulfillOrder(tx.code, tx.transferAmount)
  }

  // SePay retries up to 7 times (Fibonacci intervals) if not 200
  res.status(200).json({ success: true })
})`

// ── Casso ─────────────────────────────────────────────────────────────────────

const CASSO_SETUP_WEBHOOK = `curl -X POST https://oauth.casso.vn/v2/webhooks \\
  -H "Authorization: Apikey YOUR_CASSO_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "webhook": "https://yourapp.com/webhooks/casso",
    "secure_token": "your_secret_token",
    "income_only": true
  }'`

const CASSO_WEBHOOK_PAYLOAD = `// POST to your webhook URL
// Header: secure-token: your_secret_token
{
  "error": 0,
  "data": {
    "records": [
      {
        "id": 987654,
        "tid": "VCB.20260413.100001",
        "description": "DFL ORDER 1234 thanh toan",
        "amount": 100000,
        "cusum_balance": 5000000,
        "when": "2026-04-13 10:30:00",
        "bank_sub_acc_id": "1234567890",
        "subAccId": "ACC_001",
        "bankName": "Vietcombank",
        "bankAbbreviation": "VCB"
      }
    ]
  }
}`

const CASSO_VERIFY = `// Express.js — Casso webhook handler
app.post('/webhooks/casso', (req, res) => {
  // Verify secure-token header
  const token = req.headers['secure-token']
  if (token !== process.env.CASSO_SECURE_TOKEN) {
    return res.status(401).json({ code: 401, message: 'Missing secure-token or wrong secure-token' })
  }

  const { records } = req.body.data
  for (const tx of records) {
    // Parse order ID from description
    const orderId = parseOrderId(tx.description)
    if (orderId) await fulfillOrder(orderId, tx.amount)
  }

  // Must respond 200 within 5 seconds
  // Casso expects: { "code": 200, "message": "success", "data": null }
  res.status(200).json({ code: 200, message: 'success', data: null })
})`

// ── VietQR ────────────────────────────────────────────────────────────────────

const VIETQR_REQUEST = `curl -X POST https://api.vietqr.io/v2/generate \\
  -H "x-client-id: YOUR_CLIENT_ID" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "accountNo": "1234567890",
    "accountName": "NGUYEN VAN A",
    "acqId": 970436,
    "amount": 100000,
    "addInfo": "DFL ORDER 1234",
    "format": "text",
    "template": "compact2"
  }'`

const VIETQR_RESPONSE = `{
  "code": "00",
  "desc": "success",
  "data": {
    "acpId": 970436,
    "accountName": "NGUYEN VAN A",
    "qrCode": "00020101021238570010A000000727...",
    "qrDataURL": "data:image/png;base64,iVBORw0KGgo..."
  }
}`

// ── BIDV ──────────────────────────────────────────────────────────────────────

const MOMO_ERROR_CODES = [
  { code: '0',    message: 'Thành công / Success',                             ok: true  },
  { code: '10',   message: 'System maintenance',                                ok: false },
  { code: '11',   message: 'Access denied',                                     ok: false },
  { code: '12',   message: 'Invalid product/service',                           ok: false },
  { code: '13',   message: 'Invalid authentication',                            ok: false },
  { code: '20',   message: 'Bad format request',                                ok: false },
  { code: '21',   message: 'Invalid transaction amount (range: 1,000–50,000,000 VND)', ok: false },
  { code: '1001', message: 'Payment declined — insufficient funds',             ok: false },
  { code: '1002', message: 'Payment declined by issuer',                        ok: false },
  { code: '1003', message: 'Account suspended',                                 ok: false },
  { code: '7000', message: 'Duplicate requestId — request already processed or in progress (HTTP 422)', ok: false },
  { code: '9000', message: 'Transaction successfully authorized',               ok: true  },
]

// ── VNPay ─────────────────────────────────────────────────────────────────────

const VNPAY_REQUEST = `curl -X POST https://sandbox.vnpayment.vn/paymentv2/vpcpay.html \\
  -d "vnp_Version=2.1.0" \\
  -d "vnp_Command=pay" \\
  -d "vnp_TmnCode=YOUR_TMN_CODE" \\
  -d "vnp_Amount=10000000" \\
  -d "vnp_CurrCode=VND" \\
  -d "vnp_TxnRef=ORDER_1234" \\
  -d "vnp_OrderInfo=Thanh+toan+don+hang+1234" \\
  -d "vnp_OrderType=other" \\
  -d "vnp_Locale=vn" \\
  -d "vnp_ReturnUrl=https://yourapp.com/payment/callback" \\
  -d "vnp_IpAddr=127.0.0.1" \\
  -d "vnp_CreateDate=20260413103000" \\
  -d "vnp_ExpireDate=20260413113000" \\
  -d "vnp_SecureHash=<hmac_sha512_signature>"`

const VNPAY_RESPONSE_CODES = [
  { code: '00', message: 'Thành công / Success',                          ok: true  },
  { code: '24', message: 'Khách hàng hủy giao dịch',                      ok: false },
  { code: '51', message: 'Tài khoản không đủ số dư',                      ok: false },
  { code: '65', message: 'Vượt hạn mức giao dịch ngày',                   ok: false },
  { code: '75', message: 'Ngân hàng thanh toán đang bảo trì',             ok: false },
  { code: '79', message: 'Nhập sai mật khẩu quá số lần quy định',         ok: false },
  { code: '99', message: 'Lỗi không xác định',                             ok: false },
]

// ── ZaloPay ───────────────────────────────────────────────────────────────────

const ZALOPAY_REQUEST = `curl -X POST https://sandbox.zalopay.com.vn/v001/tpe/createorder \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "appid=553" \\
  -d "apptransid=$(date +%y%m%d)_$(uuidgen)" \\
  -d "appuser=user_dfl_1234" \\
  -d "apptime=$(date +%s%3N)" \\
  -d "amount=100000" \\
  -d "item=[]" \\
  -d "embeddata={}" \\
  -d "description=DFL - Thanh toan don hang 1234" \\
  -d "mac=<hmac_sha256_signature>"`

const ZALOPAY_SIGNATURE = `const crypto = require('crypto')

// mac = HMAC-SHA256 of data string using key1
// data = appid|apptransid|appuser|amount|apptime|embeddata|item
const data = [appid, apptransid, appuser, amount, apptime, embeddata, item].join('|')

const mac = crypto
  .createHmac('sha256', key1)
  .update(data)
  .digest('hex')`

const ZALOPAY_CALLBACK_VERIFY = `// Verify ZaloPay callback using key2
const crypto = require('crypto')

app.post('/webhooks/zalopay', (req, res) => {
  const { data, mac } = req.body
  const expectedMac = crypto
    .createHmac('sha256', process.env.ZALOPAY_KEY2)
    .update(data)
    .digest('hex')

  if (mac !== expectedMac) {
    return res.json({ return_code: -1, return_message: 'mac not equal' })
  }

  const order = JSON.parse(data)
  // order.apptransid — your transaction ref
  await fulfillOrder(order.apptransid, order.amount)

  res.json({ return_code: 1, return_message: 'success' })
})`

// ─────────────────────────────────────────────────────────────────────────────

interface InfoPillProps { label: string; value: string; mono?: boolean }
const InfoPill: React.FC<InfoPillProps> = ({ label, value, mono }) => (
  <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
    <p className="text-xs text-slate-400 mb-0.5">{label}</p>
    <p className={cn('text-sm text-slate-800', mono && 'font-mono')}>{value}</p>
  </div>
)

export const FiatSection: React.FC = () => {
  const [openError, setOpenError] = useState(false)

  return (
    <div className="space-y-16">

      {/* ── Overview table ── */}
      <div id="fiat-overview">
        <SectionHeader
          tag="Fiat Adapters"
          title="Fiat Payment Providers"
          subtitle="Each fiat adapter normalizes provider-specific quirks behind the standard DFL payment interface. Pass the provider slug to force a specific adapter."
        />
        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                {['Provider', 'Type', 'Slug', 'Auth method', 'Min (VND)', 'Max (VND)'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-slate-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {FIAT_PROVIDERS.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.type}</td>
                  <td className="px-4 py-3"><code className="text-xs font-mono text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">{p.slug}</code></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.auth}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.min}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.max}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MoMo ── */}
      <div id="fiat-momo">
        <SectionHeader
          tag="MoMo"
          title="MoMo E-Wallet"
          subtitle="Vietnam's largest e-wallet. Uses captureWallet flow — server calls MoMo API, gets payUrl, redirects user. Auth via HMAC-SHA256 signature."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <InfoPill label="Sandbox host" value="test-payment.momo.vn" mono />
          <InfoPill label="Live host" value="payment.momo.vn" mono />
          <InfoPill label="Auth" value="HMAC-SHA256 signature" />
          <InfoPill label="Idempotency key" value="requestId (body, 31-day TTL)" mono />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-700">
              <strong>partnerCode</strong> là thông tin MoMo cấp sau khi ký hợp đồng. Không tự đặt — liên hệ MoMo để nhận sandbox credentials.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-700">
              <strong>Timeout tối thiểu 30 giây</strong> khi gọi API tạo payment. Duplicate <code className="font-mono">requestId</code> trong 31 ngày trả về HTTP 422 + <code className="font-mono">resultCode: 7000</code>.
            </p>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 mb-6">
          <p className="text-sm text-rose-700">
            <strong>Production only:</strong> Các trường <code className="font-mono">qrCodeUrl</code>, <code className="font-mono">deeplink</code>, và <code className="font-mono">deeplinkMiniApp</code> trong response chỉ hoạt động sau khi được MoMo cấp quyền riêng. Liên hệ MoMo support để kích hoạt — không tự động có khi ký hợp đồng.
          </p>
        </div>

        <CodeBlock code={MOMO_REQUEST} language="bash" title="POST /v2/gateway/api/create" />

        <div className="mt-4">
          <CodeBlock code={MOMO_RESPONSE} language="json" title="Response" isJson />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Signature generation</h4>
          <CodeBlock code={MOMO_SIGNATURE} language="typescript" title="HMAC-SHA256 signature (Node.js)" />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Result codes</h4>
          <button
            onClick={() => setOpenError((v) => !v)}
            className="text-xs text-brand-600 hover:underline mb-3 block"
          >
            {openError ? 'Hide' : 'Show'} MoMo result codes
          </button>
          {openError && (
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200">
                    <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">resultCode</th>
                    <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {MOMO_ERROR_CODES.map((e) => (
                    <tr key={e.code} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <code className={cn(
                          'text-xs font-mono font-semibold px-1.5 py-0.5 rounded',
                          e.ok ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                        )}>{e.code}</code>
                      </td>
                      <td className="px-4 py-2.5 text-sm text-slate-600">{e.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── SePay ── */}
      <div id="fiat-sepay">
        <SectionHeader
          tag="SePay"
          title="SePay Bank Monitor (Bank Aggregator)"
          subtitle="Reads incoming bank transactions and pushes webhooks to your endpoint. Covers 40+ Vietnamese banks. No redirect flow — pure webhook-based confirmation."
        />

        {/* Two-product clarification */}
        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-6">
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">SePay có 2 sản phẩm khác nhau — chọn đúng sản phẩm</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white border-b border-slate-100">
                <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Sản phẩm</th>
                <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Mục đích</th>
                <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Base URL</th>
                <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Auth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr className="bg-brand-50">
                <td className="px-4 py-3 font-semibold text-brand-700">Bank Monitor ← DFL dùng cái này</td>
                <td className="px-4 py-3 text-sm text-slate-600">Đọc giao dịch ngân hàng, push webhook</td>
                <td className="px-4 py-3"><code className="text-xs font-mono text-slate-700">my.sepay.vn/userapi</code></td>
                <td className="px-4 py-3 text-xs text-slate-600"><code className="font-mono">Apikey {'{token}'}</code></td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-500">Payment Gateway</td>
                <td className="px-4 py-3 text-sm text-slate-500">Cổng thanh toán đầy đủ (sandbox)</td>
                <td className="px-4 py-3"><code className="text-xs font-mono text-slate-400">pgapi-sandbox.sepay.vn</code></td>
                <td className="px-4 py-3 text-xs text-slate-500"><code className="font-mono">Basic base64(id:secret)</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <InfoPill label="Bank Monitor base URL" value="my.sepay.vn/userapi" mono />
          <InfoPill label="Auth" value="Apikey {token}" mono />
          <InfoPill label="Rate limit" value="3 req / sec" />
          <InfoPill label="Rate-limit header" value="x-sepay-userapi-retry-after" mono />
        </div>

        <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 mb-6">
          <p className="text-sm text-brand-700">
            <strong>Flow:</strong> Customer transfers to your bank account → SePay detects the transaction →
            SePay POSTs webhook to your <code className="font-mono bg-brand-100 px-1 rounded">webhook URL</code> →
            Your server fulfills the order. No payment URL or redirect needed.
          </p>
        </div>

        <h4 className="text-sm font-semibold text-slate-700 mb-3">Webhook payload</h4>
        <CodeBlock code={SEPAY_WEBHOOK_PAYLOAD} language="json" title="SePay webhook payload" isJson />

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Webhook handler</h4>
          <CodeBlock code={SEPAY_WEBHOOK_VERIFY} language="typescript" title="Verify & handle (Node.js)" />
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Max retries', value: '7 attempts' },
            { label: 'Retry schedule', value: 'Fibonacci (minutes)' },
            { label: 'Max retry window', value: '5 hours' },
          ].map((r) => (
            <div key={r.label} className="p-3 rounded-lg bg-white border border-slate-200 text-center">
              <p className="text-xs text-slate-400 mb-1">{r.label}</p>
              <p className="text-sm font-mono text-amber-600 font-semibold">{r.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <p className="text-sm text-amber-700">
            Your endpoint must respond <strong>HTTP 200 or 201</strong> with <code className="font-mono">{`{"success": true}`}</code> within <strong>8 seconds</strong>, otherwise SePay marks the delivery as failed and retries. (OAuth 2.0 auth requires HTTP 201; API Key / no-auth accepts 200 or 201.)
          </p>
        </div>
        <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <p className="text-sm text-slate-600">
            <strong>API versioning:</strong> SePay <code className="font-mono">developer.sepay.vn</code> đã ra mắt <strong>API v2</strong> (UUID thay numeric ID, chuẩn hóa JSON envelope, thêm Virtual Accounts API, HTTP status codes đúng chuẩn). API v1 không còn được phát triển. Bank Monitor product (<code className="font-mono">my.sepay.vn/userapi</code>) mà DFL dùng là hệ thống riêng — vẫn hoạt động bình thường.
          </p>
        </div>
      </div>

      {/* ── Casso ── */}
      <div id="fiat-casso">
        <SectionHeader
          tag="Casso"
          title="Casso Bank Aggregator"
          subtitle="Similar to SePay — aggregates bank transactions and pushes webhooks. Supports Apikey and OAuth 2.0. Endpoint: oauth.casso.vn/v2"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <InfoPill label="Base URL" value="oauth.casso.vn/v2" mono />
          <InfoPill label="Auth (API key)" value="Apikey {api_key}" mono />
          <InfoPill label="Auth (OAuth)" value="Bearer {token}" mono />
          <InfoPill label="Webhook security" value="secure-token header" mono />
        </div>

        <h4 className="text-sm font-semibold text-slate-700 mb-3">Step 1 — Register webhook</h4>
        <CodeBlock code={CASSO_SETUP_WEBHOOK} language="bash" title="POST /v2/webhooks" />

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Step 2 — Receive & verify</h4>
          <CodeBlock code={CASSO_WEBHOOK_PAYLOAD} language="json" title="Casso webhook payload" isJson />
        </div>

        <div className="mt-4">
          <CodeBlock code={CASSO_VERIFY} language="typescript" title="Handler with secure-token verification (Node.js)" />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Casso API endpoints</h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Method</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Endpoint</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {[
                  { method: 'POST',   path: '/v2/webhooks',          desc: 'Register a webhook URL' },
                  { method: 'GET',    path: '/v2/webhooks/{id}',     desc: 'Get webhook config' },
                  { method: 'PUT',    path: '/v2/webhooks/{id}',     desc: 'Update webhook URL or token' },
                  { method: 'DELETE', path: '/v2/webhooks',          desc: 'Remove webhook' },
                  { method: 'GET',    path: '/v2/userInfo',           desc: 'Fetch account + bank info' },
                  { method: 'GET',    path: '/v2/transactions',      desc: 'List transactions — paginate via page & pageSize; filter via fromDate/toDate (YYYY-MM-DD, default: last 7 days)' },
                  { method: 'POST',   path: '/v2/sync',              desc: 'Force sync latest transactions' },
                ].map((r) => {
                  const color: Record<string, string> = {
                    GET: 'bg-emerald-50 text-emerald-700', POST: 'bg-brand-50 text-brand-700',
                    PUT: 'bg-amber-50 text-amber-700', DELETE: 'bg-rose-50 text-rose-700',
                  }
                  return (
                    <tr key={r.path} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <span className={cn('text-xs font-mono font-semibold px-1.5 py-0.5 rounded', color[r.method])}>{r.method}</span>
                      </td>
                      <td className="px-4 py-2.5"><code className="text-xs font-mono text-slate-700">{r.path}</code></td>
                      <td className="px-4 py-2.5 text-sm text-slate-500">{r.desc}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'SPONSOR plan', value: '2 req / phút' },
              { label: 'PIONEER plan', value: '5 req / phút' },
              { label: 'STANDARD plan', value: '20 req / phút' },
            ].map((r) => (
              <div key={r.label} className="p-3 rounded-lg bg-white border border-slate-200 text-center">
                <p className="text-xs text-slate-400 mb-1">{r.label}</p>
                <p className="text-sm font-mono text-brand-600 font-semibold">{r.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── VietQR ── */}
      <div id="fiat-vietqr">
        <SectionHeader
          tag="VietQR"
          title="VietQR"
          subtitle="NAPAS-standard QR code generator. Returns a base64 QR image that customers scan with any Vietnamese banking app. No redirect needed — embed QR directly in your checkout UI."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <InfoPill label="Endpoint" value="POST /v2/generate" mono />
          <InfoPill label="Base URL" value="api.vietqr.io" mono />
          <InfoPill label="Auth header 1" value="x-client-id" mono />
          <InfoPill label="Auth header 2" value="x-api-key" mono />
        </div>

        <CodeBlock code={VIETQR_REQUEST} language="bash" title="Generate QR code" />
        <div className="mt-4">
          <CodeBlock code={VIETQR_RESPONSE} language="json" title="Response" isJson />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Request fields</h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Field</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Constraint</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {[
                  { f: 'accountNo',   t: 'string',  c: 'Required · 6–19 chars, numeric', d: 'Receiving bank account number' },
                  { f: 'accountName', t: 'string',  c: 'Optional · 5–50 chars, no diacritics, UPPERCASE', d: 'Account holder name' },
                  { f: 'acqId',       t: 'integer', c: 'Required · 6-digit bank BIN', d: 'Bank identifier (lookup via /v2/banks)' },
                  { f: 'amount',      t: 'integer', c: 'Optional · Max 13 digits', d: 'Transfer amount in VND — can generate QR without amount' },
                  { f: 'addInfo',     t: 'string',  c: 'Optional · Max 25 chars', d: 'Payment description — embed order ID here' },
                  { f: 'format',      t: 'string',  c: 'Optional', d: '"text" or "image"' },
                  { f: 'template',    t: 'string',  c: 'Optional', d: '"compact", "compact2", "qr_only", "print"' },
                ].map((r) => (
                  <tr key={r.f} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5"><code className="text-xs font-mono text-brand-600">{r.f}</code></td>
                    <td className="px-4 py-2.5 text-xs font-mono text-violet-600">{r.t}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-400">{r.c}</td>
                    <td className="px-4 py-2.5 text-sm text-slate-500">{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── BIDV ── */}
      <div id="fiat-bidv">
        <SectionHeader
          tag="BIDV Open API"
          title="BIDV SmartConnect"
          subtitle="Open Banking platform launched Nov 2023. 15 API packages across payment, collection, online payment, and utilities. Supports 10M transactions/day."
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <InfoPill label="Portal" value="openapi.bidv.com.vn/devportal" mono />
          <InfoPill label="Auth" value="OAuth 2.0 (registered app)" />
          <InfoPill label="Sandbox" value="Available after portal sign-up" />
        </div>

        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">API group</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Description</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {[
                { group: 'Payment services',        desc: 'Domestic fund transfer, bill payment',         count: '4 APIs' },
                { group: 'Collection services',     desc: 'Receive payments, collection management',      count: '3 APIs' },
                { group: 'Online payment services', desc: 'BIDV QR, e-commerce checkout integration',     count: '4 APIs' },
                { group: 'Utilities',               desc: 'Account inquiry, eKYC, bank info lookup',      count: '4 APIs' },
              ].map((r) => (
                <tr key={r.group} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{r.group}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{r.desc}</td>
                  <td className="px-4 py-3"><span className="text-xs font-mono text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">{r.count}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
          <p className="text-sm text-amber-700">
            <strong>Registration required:</strong> BIDV Open API requires creating an app on their developer portal and completing a partnership agreement before receiving OAuth credentials. Sandbox is available immediately after registration.
          </p>
        </div>
      </div>

      {/* ── VNPay ── */}
      <div id="fiat-vnpay">
        <SectionHeader tag="VNPay" title="VNPay Payment Gateway" subtitle="Vietnam's largest payment gateway. Supports ATM cards, domestic banking, and QR payments. Auth via HMAC-SHA512 sorted alphabetically." />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <InfoPill label="Sandbox payment URL" value="sandbox.vnpayment.vn/paymentv2/vpcpay.html" mono />
          <InfoPill label="Query / Refund API" value="sandbox.vnpayment.vn/merchant_webapi/api/transaction" mono />
          <InfoPill label="Auth" value="HMAC-SHA512 (params sorted A→Z)" />
          <InfoPill label="Sandbox đăng ký" value="sandbox.vnpayment.vn/devreg" mono />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <InfoPill label="Currency" value="VND only" />
          <InfoPill label="Min" value="1,000 VND" />
          <InfoPill label="Max" value="500,000,000 VND" />
          <InfoPill label="Bank list API" value="sandbox.vnpayment.vn/qrpayauth/api/merchant/get_bank_list" mono />
        </div>

        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 mb-6">
          <p className="text-sm text-rose-700">
            <strong>vnp_Amount phải nhân 100:</strong> VNPay không dùng số thập phân — gửi số tiền × 100. Ví dụ: 100,000 VND → gửi <code className="font-mono">10000000</code>. <code className="font-mono">vnp_TxnRef</code> không được trùng trong cùng một ngày.
          </p>
        </div>

        <CodeBlock code={VNPAY_REQUEST} language="bash" title="POST /paymentv2/vpcpay.html — tạo URL thanh toán" />

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Các tham số bắt buộc</h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Tham số</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Mô tả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {[
                  { p: 'vnp_Version',     d: 'Phiên bản API — luôn là "2.1.0"' },
                  { p: 'vnp_Command',     d: '"pay" để tạo giao dịch' },
                  { p: 'vnp_TmnCode',     d: 'Mã merchant — nhận khi đăng ký VNPay' },
                  { p: 'vnp_Amount',      d: 'Số tiền × 100 (VND, không có phần thập phân)' },
                  { p: 'vnp_CurrCode',    d: 'Luôn là "VND"' },
                  { p: 'vnp_TxnRef',      d: 'Mã giao dịch duy nhất trong ngày' },
                  { p: 'vnp_OrderInfo',   d: 'Mô tả đơn hàng (tiếng Việt không dấu)' },
                  { p: 'vnp_OrderType',   d: 'Loại hàng hóa (ví dụ: "other")' },
                  { p: 'vnp_Locale',      d: '"vn" hoặc "en"' },
                  { p: 'vnp_ReturnUrl',   d: 'URL callback sau khi thanh toán' },
                  { p: 'vnp_IpAddr',      d: 'IP của khách hàng' },
                  { p: 'vnp_CreateDate',  d: 'Thời điểm tạo — format yyyyMMddHHmmss (GMT+7)' },
                  { p: 'vnp_ExpireDate',  d: 'Hạn thanh toán — format yyyyMMddHHmmss (GMT+7)' },
                  { p: 'vnp_SecureHash',  d: 'HMAC-SHA512 của tất cả tham số (sorted A→Z), bỏ qua vnp_SecureHashType' },
                ].map((r) => (
                  <tr key={r.p} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5"><code className="text-xs font-mono text-brand-600">{r.p}</code></td>
                    <td className="px-4 py-2.5 text-sm text-slate-500">{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Response codes (vnp_ResponseCode)</h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Code</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Ý nghĩa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {VNPAY_RESPONSE_CODES.map((e) => (
                  <tr key={e.code} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5">
                      <code className={cn('text-xs font-mono font-semibold px-1.5 py-0.5 rounded', e.ok ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50')}>{e.code}</code>
                    </td>
                    <td className="px-4 py-2.5 text-sm text-slate-600">{e.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'IPN max retries', value: '10 lần' },
            { label: 'IPN retry interval', value: '5 phút / lần' },
            { label: 'IPN retry trigger', value: 'RspCode: 01, 04, 97, 99 hoặc timeout' },
          ].map((r) => (
            <div key={r.label} className="p-3 rounded-lg bg-white border border-slate-200 text-center">
              <p className="text-xs text-slate-400 mb-1">{r.label}</p>
              <p className="text-sm font-mono text-amber-600 font-semibold">{r.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── ZaloPay ── */}
      <div id="fiat-zalopay">
        <SectionHeader tag="ZaloPay" title="ZaloPay E-Wallet" subtitle="Zalo's payment platform. Supports ZaloPay wallet and ATM card payments. Auth via HMAC-SHA256 (key1 for request signing, key2 for callback verification)." />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <InfoPill label="Sandbox endpoint" value="sandbox.zalopay.com.vn/v001/tpe/createorder" mono />
          <InfoPill label="Auth (request)" value="HMAC-SHA256 với key1" />
          <InfoPill label="Auth (callback)" value="HMAC-SHA256 với key2" />
          <InfoPill label="Sandbox đăng ký" value="Liên hệ ZaloPay BD để nhận appid + key1/key2" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <InfoPill label="Min" value="1,000 VND" />
          <InfoPill label="Max" value="100,000,000 VND" />
          <InfoPill label="Currency" value="VND only" />
        </div>

        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 mb-6">
          <p className="text-sm text-amber-700">
            <strong>apptransid</strong> phải unique theo ngày: format <code className="font-mono">YYMMDD_&lt;uuid&gt;</code>. <strong>apptime</strong> là Unix timestamp milliseconds. Mỗi sandbox có <code className="font-mono">appid</code> riêng — nhận từ ZaloPay Business Development.
          </p>
        </div>

        <CodeBlock code={ZALOPAY_REQUEST} language="bash" title="POST /v001/tpe/createorder — tạo đơn hàng" />

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Signature (mac) — dùng key1</h4>
          <CodeBlock code={ZALOPAY_SIGNATURE} language="typescript" title="HMAC-SHA256 với key1 (Node.js)" />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Callback verification — dùng key2</h4>
          <CodeBlock code={ZALOPAY_CALLBACK_VERIFY} language="typescript" title="Verify ZaloPay callback (Node.js)" />
        </div>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Các tham số bắt buộc</h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Tham số</th>
                  <th className="text-left px-4 py-2.5 text-xs text-slate-500 font-medium">Mô tả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {[
                  { p: 'appid',       d: 'App ID do ZaloPay cấp cho từng merchant' },
                  { p: 'apptransid',  d: 'Mã giao dịch duy nhất theo ngày — format YYMMDD_<uuid>' },
                  { p: 'appuser',     d: 'Tên hiển thị hoặc ID người dùng' },
                  { p: 'amount',      d: 'Số tiền VND (không nhân 100 — gửi nguyên)' },
                  { p: 'apptime',     d: 'Unix timestamp milliseconds lúc tạo đơn' },
                  { p: 'embeddata',   d: 'JSON string metadata (có thể là "{}")' },
                  { p: 'item',        d: 'JSON array danh sách sản phẩm (có thể là "[]")' },
                  { p: 'description', d: 'Mô tả đơn hàng hiển thị trên ZaloPay' },
                  { p: 'mac',         d: 'HMAC-SHA256 của chuỗi appid|apptransid|appuser|amount|apptime|embeddata|item dùng key1' },
                ].map((r) => (
                  <tr key={r.p} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5"><code className="text-xs font-mono text-brand-600">{r.p}</code></td>
                    <td className="px-4 py-2.5 text-sm text-slate-500">{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  )
}

// ─── Blockchain ──────────────────────────────────────────────────────────────

const USDC_REQUEST = `{
  "amount": 10000000,
  "currency": "USDC",
  "provider": "circle",
  "blockchain": "ethereum",
  "destination_address": "0xAbCd...1234"
}`

const CIRCLE_AUTH = `# Set your Circle API key in the Authorization header as a Bearer token
# (Key format is opaque — copy as-is from the Circle Developer Console)
curl https://api-sandbox.circle.com/v1/payments \\
  -H "Authorization: Bearer YOUR_CIRCLE_API_KEY" \\
  -H "Content-Type: application/json"`

const CIRCLE_TRANSFER = `curl -X POST https://api-sandbox.circle.com/v1/transfers \\
  -H "Authorization: Bearer YOUR_CIRCLE_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "idempotencyKey": "a8098c1a-f86e-11da-bd1a",
    "source": {
      "type": "wallet",
      "id": "1000005566"
    },
    "destination": {
      "type": "blockchain",
      "address": "0xAbCd...1234",
      "chain": "ETH"
    },
    "amount": {
      "amount": "10.00",
      "currency": "USD"
    }
  }'`

export const BlockchainSection: React.FC = () => (
  <div className="space-y-14">
    <div id="blockchain-usdc">
      <SectionHeader
        tag="Blockchain"
        title="Circle USDC"
        subtitle="Send and receive USDC on Ethereum, Base, Polygon, Arbitrum, Avalanche, Optimism, Solana, Aptos, Monad, Unichain, and Near via Circle's Programmable Wallets API (11 mainnet networks)."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Sandbox base URL</p>
          <p className="text-sm font-mono text-slate-800">api-sandbox.circle.com</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Production base URL</p>
          <p className="text-sm font-mono text-slate-800">api.circle.com</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Auth header</p>
          <p className="text-sm font-mono text-slate-800">Authorization: Bearer</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Faucet</p>
          <p className="text-sm font-mono text-slate-800">developers.circle.com</p>
        </div>
      </div>

      <CodeBlock code={CIRCLE_AUTH} language="bash" title="Authentication" />

      <div className="mt-6">
        <EndpointCard
          method="POST"
          path="/v1/payments"
          summary="USDC transfer (DFL unified)"
          description="Uses the DFL unified endpoint. Pass currency: USDC and provider: circle. DFL translates this to a Circle transfer internally."
          params={[
            { name: 'currency', type: 'string', required: true, description: 'Must be USDC or USDT' },
            { name: 'provider', type: 'string', required: true, description: 'circle' },
            { name: 'blockchain', type: 'string', required: true, description: 'ethereum, base, polygon, arbitrum, avalanche, optimism, solana, aptos, monad, unichain, near — maps to Circle chain codes ETH / BASE / MATIC / ARB / AVAX / OP / SOL / APTOS / MONAD / UNI / NEAR' },
            { name: 'destination_address', type: 'string', required: true, description: 'On-chain recipient address (EVM 0x...)' },
          ]}
          requestBody={USDC_REQUEST}
          curlExample={`curl -X POST https://sandbox-api.dfl.vn/v1/payments \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx" \\
  -H "Content-Type: application/json" \\
  -d '${USDC_REQUEST}'`}
        />
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Direct Circle transfer (advanced)</h4>
        <CodeBlock code={CIRCLE_TRANSFER} language="bash" title="POST /v1/transfers — Circle direct API" />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">DFL blockchain param</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Circle chain code</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Testnet</th>
              <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {[
              { dfl: 'ethereum',  circle: 'ETH',   testnet: 'ETH-SEPOLIA',    note: '' },
              { dfl: 'base',      circle: 'BASE',  testnet: 'BASE-SEPOLIA',   note: '' },
              { dfl: 'polygon',   circle: 'MATIC', testnet: 'MATIC-AMOY',     note: '' },
              { dfl: 'arbitrum',  circle: 'ARB',   testnet: 'ARB-SEPOLIA',    note: '' },
              { dfl: 'avalanche', circle: 'AVAX',  testnet: 'AVAX-FUJI',      note: '' },
              { dfl: 'optimism',  circle: 'OP',    testnet: 'OP-SEPOLIA',     note: '' },
              { dfl: 'solana',    circle: 'SOL',   testnet: 'SOL-DEVNET',     note: '' },
              { dfl: 'aptos',     circle: 'APTOS', testnet: 'APTOS-TESTNET',  note: 'Mới — Circle mainnet' },
              { dfl: 'monad',     circle: 'MONAD', testnet: 'MONAD-TESTNET',  note: 'Mới — Circle mainnet' },
              { dfl: 'unichain',  circle: 'UNI',   testnet: 'UNI-SEPOLIA',    note: 'Mới — Circle mainnet' },
              { dfl: 'near',      circle: 'NEAR',  testnet: '—',              note: 'Mới — chỉ developer-controlled wallets' },
            ].map((r) => (
              <tr key={r.dfl} className={cn('hover:bg-slate-50', r.note ? 'bg-brand-50/40' : '')}>
                <td className="px-4 py-3"><code className="text-xs font-mono text-brand-600">{r.dfl}</code></td>
                <td className="px-4 py-3"><code className="text-xs font-mono text-violet-600">{r.circle}</code></td>
                <td className="px-4 py-3 text-sm text-slate-500"><code className="text-xs font-mono">{r.testnet}</code></td>
                <td className="px-4 py-3 text-xs text-amber-600">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div id="blockchain-wallet">
      <SectionHeader title="HD Wallet Service" subtitle="Each approved client account receives a deterministic HD wallet. Use /v1/wallets to retrieve deposit addresses." />
      <EndpointCard
        method="GET"
        path="/v1/wallets/:chain"
        summary="Get deposit address"
        params={[
          { name: 'chain', type: 'string', required: true, description: 'ethereum, base, polygon, arbitrum, avalanche, optimism, or solana' },
        ]}
        curlExample={`curl https://sandbox-api.dfl.vn/v1/wallets/ethereum \\
  -H "Authorization: Bearer dfl_sk_sandbox_xxxx"`}
      />
    </div>

    <div id="blockchain-testnet">
      <SectionHeader title="Testnet Guide" subtitle="All blockchain sandbox calls route to public testnets — no real funds required. Use the faucets below to get test tokens." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { chain: 'Ethereum', network: 'Sepolia', faucet: 'faucet.sepolia.dev', token: 'ETH + USDC' },
          { chain: 'Base', network: 'Base Sepolia', faucet: 'faucet.base.org', token: 'ETH + USDC' },
          { chain: 'Solana', network: 'Devnet', faucet: 'faucet.solana.com', token: 'SOL' },
        ].map((n) => (
          <div key={n.chain} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
            <p className="text-sm font-semibold text-slate-900 mb-1">{n.chain}</p>
            <p className="text-xs text-slate-500 mb-1">{n.network}</p>
            <p className="text-xs text-slate-400 mb-2">Tokens: {n.token}</p>
            <code className="text-xs text-brand-600 font-mono">{n.faucet}</code>
          </div>
        ))}
      </div>
      <div className="mt-4 p-3 rounded-lg bg-brand-50 border border-brand-200">
        <p className="text-sm text-brand-700">
          <strong>Circle Faucet:</strong> Log in to <code className="font-mono bg-brand-100 px-1 rounded">developers.circle.com</code> → Developer Console → Faucet to get testnet USDC directly to your Circle wallet.
        </p>
      </div>
    </div>
  </div>
)

// ─── KYC / KYB ───────────────────────────────────────────────────────────────

const SUMSUB_CREATE_APPLICANT = `curl -X POST https://api.sumsub.com/resources/applicants?levelName=basic-kyc-level \\
  -H "X-App-Token: YOUR_SUMSUB_APP_TOKEN" \\
  -H "X-App-Access-Sig: <hmac_signature>" \\
  -H "X-App-Access-Ts: <unix_timestamp>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "externalUserId": "user_dfl_12345",
    "type": "individual",
    "email": "user@example.com",
    "fixedInfo": {
      "country": "VNM"
    }
  }'`

const SUMSUB_WEBHOOK = `{
  "type": "applicantReviewed",
  "clientId": "your_client_id",
  "applicantId": "5cb56e8e0a975a35f333cb83",
  "externalUserId": "user_dfl_12345",
  "inspectionId": "5cb56e8e0a975a35f333cb84",
  "reviewResult": {
    "reviewAnswer": "GREEN",
    "label": "APPROVED"
  },
  "reviewStatus": "completed",
  "createdAt": "2026-04-13 10:30:00+0000"
}`

export const KycSection: React.FC = () => (
  <div className="space-y-14">
    <div id="kyc-sumsub">
      <SectionHeader
        tag="KYC / KYB"
        title="Sumsub Integration"
        subtitle="DFL uses Sumsub for identity & business verification. Auth via X-App-Token + HMAC request signing. Webhook event: applicantReviewed fires on every status change."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Base URL</p>
          <p className="text-sm font-mono text-slate-800">api.sumsub.com</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Auth header</p>
          <p className="text-sm font-mono text-slate-800">X-App-Token</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Request signing</p>
          <p className="text-sm font-mono text-slate-800">HMAC-SHA256</p>
        </div>
        <div className="px-3 py-2 rounded-lg bg-white border border-slate-200">
          <p className="text-xs text-slate-400 mb-0.5">Webhook event</p>
          <p className="text-sm font-mono text-slate-800">applicantReviewed</p>
        </div>
      </div>

      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
        <p className="text-sm text-amber-700">
          <strong>levelName</strong> is a required query parameter — it must match a verification level configured in your Sumsub dashboard (e.g. <code className="font-mono">basic-kyc-level</code>). Pass it as <code className="font-mono">?levelName=&lt;your-level&gt;</code>.
        </p>
      </div>

      <h4 className="text-sm font-semibold text-slate-700 mb-3">Create applicant</h4>
      <CodeBlock code={SUMSUB_CREATE_APPLICANT} language="bash" title="POST /resources/applicants?levelName=..." />

      <div className="mt-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Webhook payload</h4>
        <CodeBlock code={SUMSUB_WEBHOOK} language="json" title="applicantReviewed event" isJson />
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Applicant review statuses</h4>
        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">reviewAnswer</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">DFL event</th>
                <th className="text-left px-4 py-3 text-xs text-slate-500 font-medium">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {[
                { answer: 'GREEN',  dfl: 'kyc.approved',         label: 'bg-emerald-50 text-emerald-700', meaning: 'Verification passed — API key provisioned automatically' },
                { answer: 'RED',    dfl: 'kyc.rejected',         label: 'bg-rose-50 text-rose-700',      meaning: 'Final rejection for major violations' },
                { answer: 'YELLOW', dfl: 'kyc.resubmit',         label: 'bg-amber-50 text-amber-700',    meaning: 'Resubmission requested — docs unclear or missing' },
                { answer: null,     dfl: 'kyc.requires_action',  label: 'bg-orange-50 text-orange-700',  meaning: 'Requires action — manual compliance review needed (between Pending and Rejected)' },
                { answer: null,     dfl: 'kyc.pending',          label: 'bg-slate-100 text-slate-600',   meaning: 'Documents uploaded, under review' },
                { answer: null,     dfl: 'kyc.submitted',        label: 'bg-brand-50 text-brand-700',    meaning: 'Applicant just submitted documents' },
              ].map((r) => (
                <tr key={r.dfl} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {r.answer
                      ? <span className={cn('text-xs font-mono font-semibold px-1.5 py-0.5 rounded', r.label)}>{r.answer}</span>
                      : <span className="text-xs text-slate-400">—</span>
                    }
                  </td>
                  <td className="px-4 py-3"><code className="text-xs font-mono text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">{r.dfl}</code></td>
                  <td className="px-4 py-3 text-sm text-slate-500">{r.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
        <p className="text-sm text-amber-700">SDK is in development — targeted for Phase 4 (June 2026). Use the REST API directly in the meantime.</p>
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
          <p className="text-sm text-slate-500">All endpoints pre-configured with sandbox environment variables</p>
        </div>
        <a
          href="https://www.postman.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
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
          { type: 'new', text: 'Adapters: VNPay, MoMo, BIDV, SePay, Casso, VietQR, Circle USDC (Phase 1)' },
          { type: 'new', text: 'KYC/KYB via Sumsub — applicantReviewed webhook auto-provisions API keys' },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white border border-slate-200 shadow-sm">
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 mt-0.5 font-medium">
              {item.type}
            </span>
            <p className="text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
)
