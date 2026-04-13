// All navigation sections for the API docs sidebar

export interface NavItem {
  id: string
  label: string
  icon?: string
  children?: NavItem[]
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Getting Started',
    children: [
      { id: 'overview-intro', label: 'Introduction' },
      { id: 'overview-quickstart', label: 'Quick Start' },
      { id: 'overview-environments', label: 'Environments' },
      { id: 'overview-versioning', label: 'Versioning' },
    ],
  },
  {
    id: 'auth',
    label: 'Authentication',
    children: [
      { id: 'auth-apikeys', label: 'API Keys' },
      { id: 'auth-bearer', label: 'Bearer Token' },
      { id: 'auth-idempotency', label: 'Idempotency' },
      { id: 'auth-ratelimit', label: 'Rate Limiting' },
    ],
  },
  {
    id: 'payments',
    label: 'Payments',
    children: [
      { id: 'payments-create', label: 'Create Payment' },
      { id: 'payments-get', label: 'Get Payment' },
      { id: 'payments-list', label: 'List Payments' },
      { id: 'payments-refund', label: 'Refund' },
      { id: 'payments-status', label: 'Status Flow' },
      { id: 'payments-routing', label: 'Routing Rules' },
    ],
  },
  {
    id: 'fiat',
    label: 'Fiat Adapters',
    children: [
      { id: 'fiat-overview', label: 'Overview' },
      { id: 'fiat-momo', label: 'MoMo' },
      { id: 'fiat-sepay', label: 'SePay' },
      { id: 'fiat-casso', label: 'Casso' },
      { id: 'fiat-vietqr', label: 'VietQR' },
      { id: 'fiat-bidv', label: 'BIDV Open API' },
      { id: 'fiat-vnpay', label: 'VNPay' },
      { id: 'fiat-zalopay', label: 'ZaloPay' },
    ],
  },
  {
    id: 'blockchain',
    label: 'Blockchain',
    children: [
      { id: 'blockchain-usdc', label: 'Circle USDC' },
      { id: 'blockchain-wallet', label: 'HD Wallet' },
      { id: 'blockchain-fx', label: 'FX Engine' },
      { id: 'blockchain-testnet', label: 'Testnet Guide' },
    ],
  },
  {
    id: 'webhooks',
    label: 'Webhooks',
    children: [
      { id: 'webhooks-events', label: 'Event Types' },
      { id: 'webhooks-payload', label: 'Payload Schema' },
      { id: 'webhooks-verify', label: 'Signature Verification' },
      { id: 'webhooks-retry', label: 'Retry Logic' },
    ],
  },
  {
    id: 'kyc',
    label: 'KYC / KYB',
    children: [
      { id: 'kyc-sumsub', label: 'Sumsub Integration' },
      { id: 'kyc-fpt', label: 'FPT.AI eKYC' },
      { id: 'kyc-status', label: 'Status Events' },
    ],
  },
  {
    id: 'sandbox',
    label: 'Sandbox',
    children: [
      { id: 'sandbox-setup', label: 'Setup' },
      { id: 'sandbox-scenarios', label: 'Test Scenarios' },
      { id: 'sandbox-cards', label: 'Test Credentials' },
    ],
  },
  {
    id: 'errors',
    label: 'Error Reference',
    children: [
      { id: 'errors-codes', label: 'Error Codes' },
      { id: 'errors-http', label: 'HTTP Status Codes' },
    ],
  },
  {
    id: 'sdks',
    label: 'SDKs & Tools',
    children: [
      { id: 'sdks-node', label: 'Node.js' },
      { id: 'sdks-python', label: 'Python' },
      { id: 'sdks-postman', label: 'Postman Collection' },
    ],
  },
  {
    id: 'changelog',
    label: 'Changelog',
    children: [
      { id: 'changelog-v1', label: 'v1.0 — April 2026' },
    ],
  },
]
