export interface SearchEntry {
  id: string
  title: string
  subtitle?: string
  tag: string
  type: 'section' | 'endpoint'
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  path?: string
  keywords?: string[]
}

export const SEARCH_DATA: SearchEntry[] = [
  // ── Getting Started ──────────────────────────────────────────────────
  {
    id: 'overview-intro',
    tag: 'Getting Started',
    title: 'Introduction',
    subtitle: 'Unified payment aggregation layer for Vietnam and beyond.',
    type: 'section',
    keywords: ['overview', 'intro', 'unified api', 'fiat', 'blockchain'],
  },
  {
    id: 'overview-quickstart',
    tag: 'Getting Started',
    title: 'Quick Start',
    subtitle: 'Make your first payment in under 5 minutes.',
    type: 'section',
    keywords: ['quickstart', 'first request', 'curl', 'sandbox key'],
  },
  {
    id: 'overview-environments',
    tag: 'Getting Started',
    title: 'Environments',
    subtitle: 'Sandbox vs Production — separate keys, fully isolated.',
    type: 'section',
    keywords: ['sandbox', 'production', 'environment', 'base url'],
  },
  {
    id: 'overview-versioning',
    tag: 'Getting Started',
    title: 'API Versioning',
    subtitle: 'All endpoints are prefixed with /v1/.',
    type: 'section',
    keywords: ['versioning', 'v1', 'deprecation', 'breaking changes'],
  },

  // ── Authentication ───────────────────────────────────────────────────
  {
    id: 'auth-apikeys',
    tag: 'Authentication',
    title: 'API Keys',
    subtitle: 'Secret keys scoped per environment. Never expose in client-side code.',
    type: 'section',
    keywords: ['api key', 'dfl_sk_sandbox', 'dfl_sk_live', 'restricted key', 'kyc'],
  },
  {
    id: 'auth-bearer',
    tag: 'Authentication',
    title: 'Bearer Token',
    subtitle: 'Pass your API key in the Authorization header on every request.',
    type: 'section',
    keywords: ['bearer', 'authorization header', 'token'],
  },
  {
    id: 'auth-idempotency',
    tag: 'Authentication',
    title: 'Idempotency',
    subtitle: 'Idempotency-Key header — safe retries, 24h window.',
    type: 'section',
    keywords: ['idempotency', 'idempotency-key', 'retry', 'uuid'],
  },
  {
    id: 'auth-ratelimit',
    tag: 'Authentication',
    title: 'Rate Limiting',
    subtitle: 'Per-key limits. HTTP 429 when exceeded.',
    type: 'section',
    keywords: ['rate limit', '429', 'retry-after', 'quota', 'throttle'],
  },

  // ── Payments — sections ──────────────────────────────────────────────
  {
    id: 'payments-create',
    tag: 'Payments',
    title: 'Create a Payment',
    subtitle: 'Initialize a payment and get a payment_url to redirect the user.',
    type: 'section',
    keywords: ['create payment', 'initiate', 'payment url', 'momo', 'vnpay'],
  },
  {
    id: 'payments-get',
    tag: 'Payments',
    title: 'Get a Payment',
    subtitle: 'Retrieve current state of a payment by ID.',
    type: 'section',
    keywords: ['get payment', 'retrieve', 'status', 'payment id'],
  },
  {
    id: 'payments-list',
    tag: 'Payments',
    title: 'List Payments',
    subtitle: 'Paginated list of payments for your account.',
    type: 'section',
    keywords: ['list payments', 'paginate', 'cursor', 'filter'],
  },
  {
    id: 'payments-refund',
    tag: 'Payments',
    title: 'Refund a Payment',
    subtitle: 'Full or partial refund on COMPLETED payments.',
    type: 'section',
    keywords: ['refund', 'partial refund', 'reverse', 'chargeback'],
  },
  {
    id: 'payments-status',
    tag: 'Payments',
    title: 'Payment Status Flow',
    subtitle: 'State machine: CREATED → PROCESSING → COMPLETED / FAILED.',
    type: 'section',
    keywords: ['status', 'state machine', 'completed', 'failed', 'cancelled', 'refunded'],
  },
  {
    id: 'payments-routing',
    tag: 'Payments',
    title: 'Routing Rules',
    subtitle: 'Auto-routing by amount and currency. Override with provider field.',
    type: 'section',
    keywords: ['routing', 'auto route', 'provider', 'momo', 'bidv', 'circle'],
  },

  // ── Payments — endpoints ─────────────────────────────────────────────
  {
    id: 'payments-create',
    tag: 'Payments',
    title: 'POST /v1/payments',
    subtitle: 'Create payment',
    type: 'endpoint',
    method: 'POST',
    path: '/v1/payments',
    keywords: ['create', 'initiate'],
  },
  {
    id: 'payments-get',
    tag: 'Payments',
    title: 'GET /v1/payments/:id',
    subtitle: 'Retrieve payment',
    type: 'endpoint',
    method: 'GET',
    path: '/v1/payments/:id',
  },
  {
    id: 'payments-list',
    tag: 'Payments',
    title: 'GET /v1/payments',
    subtitle: 'List payments',
    type: 'endpoint',
    method: 'GET',
    path: '/v1/payments',
  },
  {
    id: 'payments-refund',
    tag: 'Payments',
    title: 'POST /v1/payments/:id/refund',
    subtitle: 'Refund payment',
    type: 'endpoint',
    method: 'POST',
    path: '/v1/payments/:id/refund',
  },

  // ── Fiat Adapters ────────────────────────────────────────────────────
  {
    id: 'fiat-vnpay',
    tag: 'Fiat Adapters',
    title: 'Fiat Providers Overview',
    subtitle: 'VNPay, MoMo, ZaloPay, BIDV, SePay, VietQR limits and currencies.',
    type: 'section',
    keywords: ['fiat', 'vnpay', 'momo', 'zalopay', 'bidv', 'sepay', 'vietqr', 'vnd', 'adapter'],
  },

  // ── Blockchain ───────────────────────────────────────────────────────
  {
    id: 'blockchain-usdc',
    tag: 'Blockchain',
    title: 'Circle USDC',
    subtitle: 'Send and receive USDC on Ethereum, Base, and Polygon.',
    type: 'section',
    keywords: ['usdc', 'circle', 'stablecoin', 'ethereum', 'base', 'polygon'],
  },
  {
    id: 'blockchain-wallet',
    tag: 'Blockchain',
    title: 'HD Wallet Service',
    subtitle: 'Deterministic HD wallet per client. Retrieve deposit addresses.',
    type: 'section',
    keywords: ['wallet', 'hd wallet', 'deposit address', 'ethereum', 'bsc', 'solana'],
  },
  {
    id: 'blockchain-testnet',
    tag: 'Blockchain',
    title: 'Testnet Guide',
    subtitle: 'Goerli, BSC Testnet, Solana Devnet faucets.',
    type: 'section',
    keywords: ['testnet', 'goerli', 'sepolia', 'faucet', 'devnet'],
  },
  {
    id: 'blockchain-wallet',
    tag: 'Blockchain',
    title: 'GET /v1/wallets/:chain',
    subtitle: 'Get deposit address',
    type: 'endpoint',
    method: 'GET',
    path: '/v1/wallets/:chain',
  },

  // ── Webhooks ─────────────────────────────────────────────────────────
  {
    id: 'webhooks-events',
    tag: 'Webhooks',
    title: 'Event Types',
    subtitle: 'payment.completed, payment.failed, refund.completed, kyc.approved…',
    type: 'section',
    keywords: ['webhook', 'events', 'payment.completed', 'payment.failed', 'refund'],
  },
  {
    id: 'webhooks-payload',
    tag: 'Webhooks',
    title: 'Payload Schema',
    subtitle: 'Consistent JSON envelope for all webhook events.',
    type: 'section',
    keywords: ['payload', 'body', 'schema', 'json'],
  },
  {
    id: 'webhooks-verify',
    tag: 'Webhooks',
    title: 'Signature Verification',
    subtitle: 'HMAC-SHA256 via dfl-signature header. Always verify before processing.',
    type: 'section',
    keywords: ['signature', 'hmac', 'sha256', 'dfl-signature', 'verify', 'security'],
  },
  {
    id: 'webhooks-retry',
    tag: 'Webhooks',
    title: 'Retry Logic',
    subtitle: 'Exponential backoff — 30s, 5min, 30min. Dead letter after 3 failures.',
    type: 'section',
    keywords: ['retry', 'backoff', 'dead letter', 'delivery', 'guarantee'],
  },

  // ── KYC / KYB ────────────────────────────────────────────────────────
  {
    id: 'kyc-sumsub',
    tag: 'KYC / KYB',
    title: 'Sumsub Integration',
    subtitle: 'Identity verification webhooks — approved, rejected, resubmit.',
    type: 'section',
    keywords: ['kyc', 'kyb', 'sumsub', 'identity', 'verification', 'approved', 'rejected'],
  },

  // ── Sandbox ──────────────────────────────────────────────────────────
  {
    id: 'sandbox-setup',
    tag: 'Sandbox',
    title: 'Sandbox Setup',
    subtitle: 'Base URL, environment variables, sandbox credentials.',
    type: 'section',
    keywords: ['sandbox', 'setup', 'test', 'credentials', 'env'],
  },
  {
    id: 'sandbox-scenarios',
    tag: 'Sandbox',
    title: 'Test Scenarios',
    subtitle: 'Magic amounts to trigger COMPLETED, FAILED, timeout, delay.',
    type: 'section',
    keywords: ['test', 'scenario', 'magic amount', 'simulate', 'mock'],
  },
  {
    id: 'sandbox-cards',
    tag: 'Sandbox',
    title: 'Test Credentials',
    subtitle: 'Per-provider sandbox URLs and registration time.',
    type: 'section',
    keywords: ['test credentials', 'momo sandbox', 'vnpay demo', 'circle testnet'],
  },

  // ── Error Reference ──────────────────────────────────────────────────
  {
    id: 'errors-codes',
    tag: 'Error Reference',
    title: 'Error Codes',
    subtitle: 'INVALID_API_KEY, RATE_LIMIT_EXCEEDED, PAYMENT_NOT_FOUND…',
    type: 'section',
    keywords: [
      'error', 'errors', '401', '404', '422', '429', '500', '503',
      'invalid_api_key', 'rate_limit', 'payment_not_found', 'provider_unavailable',
      'kyc_required', 'validation_error',
    ],
  },

  // ── SDKs & Tools ─────────────────────────────────────────────────────
  {
    id: 'sdks-node',
    tag: 'SDKs & Tools',
    title: 'Node.js SDK',
    subtitle: 'Official TypeScript SDK — @dfl/payments-sdk.',
    type: 'section',
    keywords: ['sdk', 'node', 'nodejs', 'typescript', 'javascript', 'npm'],
  },
  {
    id: 'sdks-python',
    tag: 'SDKs & Tools',
    title: 'Python SDK',
    subtitle: 'Official Python client for DFL Payments.',
    type: 'section',
    keywords: ['sdk', 'python', 'pip'],
  },
  {
    id: 'sdks-postman',
    tag: 'SDKs & Tools',
    title: 'Postman Collection',
    subtitle: 'Import all endpoints pre-configured for sandbox.',
    type: 'section',
    keywords: ['postman', 'collection', 'import', 'testing'],
  },

  // ── Changelog ────────────────────────────────────────────────────────
  {
    id: 'changelog-v1',
    tag: 'Changelog',
    title: 'v1.0 — April 2026',
    subtitle: 'Initial public release — payments, webhooks, sandbox, USDC.',
    type: 'section',
    keywords: ['changelog', 'release', 'v1', 'april 2026'],
  },
]
