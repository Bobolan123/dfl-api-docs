/**
 * ============================================================
 * UNIFIED PAYMENT GATEWAY — Node.js / TypeScript
 * Providers: MoMo · VNPay · BIDV · SePay · Casso · VietQR
 *            Circle (USDC) · Sumsub
 * ============================================================
 *
 * PHẦN 1 — Integration Spec (tóm tắt từng provider)
 * PHẦN 2 — Unified Types & Interface
 * PHẦN 3 — Provider Adapters (MoMo, VNPay, BIDV skeleton)
 * PHẦN 4 — Gateway Router
 * PHẦN 5 — Webhook Handler
 * PHẦN 6 — Integration Spec Template (để điền cho provider mới)
 */

// ─────────────────────────────────────────────────────────────
// PHẦN 1 — INTEGRATION SPEC REFERENCE
// ─────────────────────────────────────────────────────────────

/**
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: MoMo (Ví điện tử)                                  │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://developers.momo.vn/v3/                   │
 * │ Sandbox   : https://test-payment.momo.vn                     │
 * │ Auth      : HMAC-SHA256 (accessKey + secretKey)              │
 * │ Flow      : POST /v2/gateway/api/create → trả payUrl         │
 * │             User redirect đến payUrl → MoMo xử lý            │
 * │             MoMo callback về ipnUrl (IPN) + redirectUrl       │
 * │ Signature : accessKey=...&amount=...&...&requestType=...      │
 * │             HMAC-SHA256(rawHash, secretKey)                   │
 * │ Creds     : partnerCode, accessKey, secretKey                │
 * │ Endpoint  :                                                   │
 * │   Sandbox : https://test-payment.momo.vn/v2/gateway/api/create│
 * │   Prod    : https://payment.momo.vn/v2/gateway/api/create    │
 * │ Key fields: orderId, requestId, amount (VND), ipnUrl,         │
 * │             redirectUrl, requestType=captureWallet            │
 * │ Response  : resultCode=0 = success, payUrl để redirect        │
 * │ Webhook   : Verify HMAC từ IPN payload                       │
 * │ Rate limit: Không công bố, dùng retry với backoff             │
 * │ Test creds: Đăng ký tại https://developers.momo.vn/v3/       │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: VNPay (Payment Gateway)                            │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://sandbox.vnpayment.vn/apis/               │
 * │ Sandbox   : https://sandbox.vnpayment.vn/paymentv2/vpcpay.html│
 * │ Auth      : HMAC-SHA512 (vnp_HashSecret)                     │
 * │ Flow      : Build URL params → sort theo key → HMAC-SHA512    │
 * │             Redirect user đến URL đó                         │
 * │             VNPay redirect về returnUrl với params            │
 * │             VNPay POST về ipnUrl                             │
 * │ Creds     : vnp_TmnCode, vnp_HashSecret                      │
 * │ Endpoint  :                                                   │
 * │   Sandbox : https://sandbox.vnpayment.vn/paymentv2/vpcpay.html│
 * │   Prod    : https://pay.vnpay.vn/vpcpay/vpcpay.op            │
 * │ Key params: vnp_Amount (×100 VND), vnp_TxnRef, vnp_OrderInfo,│
 * │             vnp_ReturnUrl, vnp_IpnUrl, vnp_CreateDate         │
 * │ Response  : vnp_ResponseCode=00 = success                    │
 * │ Webhook   : Verify vnp_SecureHash từ IPN                     │
 * │ Note      : Amount phải nhân 100 (10000 VND → 1000000)       │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: BIDV Open API                                      │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://openapi.bidv.com.vn/devportal/           │
 * │ Sandbox   : Có (đăng ký tại portal, gọi 1900 9247)           │
 * │ Auth      : OAuth2 (client_credentials grant)                │
 * │ Flow      : POST /oauth/token → access_token                 │
 * │             Gọi API với Bearer token                         │
 * │             BIDV hỗ trợ: QR payment, Transfer, Collection    │
 * │ Creds     : client_id, client_secret (đăng ký partner)       │
 * │ Endpoint  :                                                   │
 * │   Sandbox : https://sandbox.openapi.bidv.com.vn              │
 * │   Prod    : https://openapi.bidv.com.vn                      │
 * │ Products  : BIDV QRCode (2 APIs), Payment Gateway,           │
 * │             Domestic Transfer (11 APIs), Collection          │
 * │ Note      : Cần ký hợp đồng partner, IP whitelist           │
 * │ Contact   : 1900 9247 hoặc portal để request sandbox access  │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: SePay                                              │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://sepay.vn/tai-lieu-api.html               │
 * │ Auth      : API Key (header)                                 │
 * │ Flow      : Tạo virtual account → khách chuyển khoản         │
 * │             SePay webhook khi nhận tiền                      │
 * │ Webhook   : POST webhook khi có giao dịch                    │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: Casso                                              │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://docs.casso.vn/                           │
 * │ Auth      : API Key                                          │
 * │ Flow      : Polling GET /transactions hoặc webhook           │
 * │ Webhook   : POST khi có giao dịch mới                        │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: VietQR.io                                          │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://api.vietqr.io/                           │
 * │ Auth      : x-client-id + x-api-key                         │
 * │ Flow      : POST /v2/generate → QR image/base64              │
 * │ Note      : Chỉ generate QR, không track payment status      │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: Circle (USDC)                                      │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://developers.circle.com/                   │
 * │ Auth      : Bearer API Key                                   │
 * │ Sandbox   : https://api-sandbox.circle.com                   │
 * │ Flow      : Tạo payment intent → customer gửi USDC           │
 * │ Note      : Cần KYB/KYC, US regulations                     │
 * └──────────────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: Sumsub (KYC/AML)                                  │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : https://developers.sumsub.com/                   │
 * │ Auth      : HMAC-SHA256 (appToken + secretKey)               │
 * │ Sandbox   : https://api.sumsub.com (dùng test token)         │
 * │ Flow      : Tạo applicant → generate SDK token               │
 * │             Embed WebSDK → user upload ID                    │
 * │             Sumsub webhook khi verify xong                   │
 * │ Note      : Không phải payment, là KYC provider              │
 * └──────────────────────────────────────────────────────────────┘
 */

// ─────────────────────────────────────────────────────────────
// PHẦN 2 — UNIFIED TYPES & INTERFACE
// ─────────────────────────────────────────────────────────────

export type ProviderName =
  | 'momo'
  | 'vnpay'
  | 'bidv'
  | 'sepay'
  | 'casso'
  | 'vietqr'
  | 'circle'
  | 'sumsub';

export type PaymentStatus =
  | 'pending'
  | 'success'
  | 'failed'
  | 'refunded'
  | 'cancelled';

export interface CreatePaymentRequest {
  provider: ProviderName;
  orderId: string;        // unique per order
  amount: number;         // VND (or USD for Circle)
  currency?: string;      // default 'VND'
  orderInfo?: string;     // mô tả đơn hàng
  returnUrl: string;      // redirect sau khi thanh toán
  ipnUrl: string;         // webhook nhận kết quả
  extraData?: Record<string, unknown>;
}

export interface CreatePaymentResponse {
  provider: ProviderName;
  orderId: string;
  paymentUrl?: string;    // URL để redirect user
  qrCode?: string;        // base64 QR hoặc URL
  deeplink?: string;      // mobile deeplink
  rawResponse: unknown;   // raw response từ provider
}

export interface PaymentStatusResponse {
  provider: ProviderName;
  orderId: string;
  transactionId?: string;
  status: PaymentStatus;
  amount: number;
  paidAt?: Date;
  rawResponse: unknown;
}

export interface WebhookPayload {
  provider: ProviderName;
  rawBody: string;        // raw body để verify signature
  headers: Record<string, string>;
  parsedData?: unknown;
}

export interface WebhookResult {
  valid: boolean;
  orderId?: string;
  status?: PaymentStatus;
  amount?: number;
  transactionId?: string;
}

/** Mỗi provider implement interface này */
export interface PaymentProviderAdapter {
  readonly name: ProviderName;
  createPayment(req: CreatePaymentRequest): Promise<CreatePaymentResponse>;
  getPaymentStatus(orderId: string): Promise<PaymentStatusResponse>;
  verifyWebhook(payload: WebhookPayload): Promise<WebhookResult>;
  refund?(orderId: string, amount?: number): Promise<void>;
}

/** Config cho từng provider (lấy từ env / secrets store) */
export interface ProviderConfig {
  momo?: {
    partnerCode: string;
    accessKey: string;
    secretKey: string;
    env: 'sandbox' | 'production';
  };
  vnpay?: {
    tmnCode: string;
    hashSecret: string;
    env: 'sandbox' | 'production';
  };
  bidv?: {
    clientId: string;
    clientSecret: string;
    env: 'sandbox' | 'production';
  };
  sepay?: { apiKey: string };
  casso?: { apiKey: string };
  vietqr?: { clientId: string; apiKey: string };
  circle?: { apiKey: string; env: 'sandbox' | 'production' };
  sumsub?: { appToken: string; secretKey: string };
}

// ─────────────────────────────────────────────────────────────
// PHẦN 3 — PROVIDER ADAPTERS
// ─────────────────────────────────────────────────────────────

import crypto from 'crypto';

// ── 3A. MoMo Adapter ─────────────────────────────────────────

type MomoConfig = NonNullable<ProviderConfig['momo']>;

export class MomoAdapter implements PaymentProviderAdapter {
  readonly name: ProviderName = 'momo';

  private readonly baseUrl: string;

  constructor(private config: MomoConfig) {
    this.baseUrl =
      config.env === 'sandbox'
        ? 'https://test-payment.momo.vn'
        : 'https://payment.momo.vn';
  }

  private signRequest(params: Record<string, string>): string {
    // MoMo signature: HMAC-SHA256 của chuỗi key=value sorted theo key
    const rawHash = [
      `accessKey=${this.config.accessKey}`,
      `amount=${params.amount}`,
      `extraData=${params.extraData ?? ''}`,
      `ipnUrl=${params.ipnUrl}`,
      `orderId=${params.orderId}`,
      `orderInfo=${params.orderInfo}`,
      `partnerCode=${this.config.partnerCode}`,
      `redirectUrl=${params.redirectUrl}`,
      `requestId=${params.requestId}`,
      `requestType=${params.requestType}`,
    ].join('&');

    return crypto
      .createHmac('sha256', this.config.secretKey)
      .update(rawHash)
      .digest('hex');
  }

  async createPayment(req: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    const requestId = `${req.orderId}_${Date.now()}`;
    const params = {
      amount: String(req.amount),
      extraData: '',
      ipnUrl: req.ipnUrl,
      orderId: req.orderId,
      orderInfo: req.orderInfo ?? `Payment ${req.orderId}`,
      redirectUrl: req.returnUrl,
      requestId,
      requestType: 'captureWallet',
    };

    const body = {
      partnerCode: this.config.partnerCode,
      partnerName: 'Partner',
      storeId: this.config.partnerCode,
      requestId,
      amount: req.amount,
      orderId: req.orderId,
      orderInfo: params.orderInfo,
      redirectUrl: req.returnUrl,
      ipnUrl: req.ipnUrl,
      lang: 'vi',
      extraData: '',
      requestType: 'captureWallet',
      signature: this.signRequest(params),
    };

    const response = await fetch(
      `${this.baseUrl}/v2/gateway/api/create`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json() as {
      resultCode: number;
      payUrl?: string;
      deeplink?: string;
      qrCodeUrl?: string;
    };

    if (data.resultCode !== 0) {
      throw new Error(`MoMo error: resultCode=${data.resultCode}`);
    }

    return {
      provider: 'momo',
      orderId: req.orderId,
      paymentUrl: data.payUrl,
      deeplink: data.deeplink,
      qrCode: data.qrCodeUrl,
      rawResponse: data,
    };
  }

  async getPaymentStatus(orderId: string): Promise<PaymentStatusResponse> {
    const requestId = `${orderId}_query_${Date.now()}`;
    const rawHash = [
      `accessKey=${this.config.accessKey}`,
      `orderId=${orderId}`,
      `partnerCode=${this.config.partnerCode}`,
      `requestId=${requestId}`,
    ].join('&');

    const signature = crypto
      .createHmac('sha256', this.config.secretKey)
      .update(rawHash)
      .digest('hex');

    const body = {
      partnerCode: this.config.partnerCode,
      requestId,
      orderId,
      signature,
      lang: 'vi',
    };

    const response = await fetch(
      `${this.baseUrl}/v2/gateway/api/query`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json() as {
      resultCode: number;
      amount: number;
      transId?: number;
      responseTime?: number;
    };

    return {
      provider: 'momo',
      orderId,
      transactionId: data.transId ? String(data.transId) : undefined,
      status: data.resultCode === 0 ? 'success' : 'failed',
      amount: data.amount,
      paidAt: data.responseTime ? new Date(data.responseTime) : undefined,
      rawResponse: data,
    };
  }

  async verifyWebhook(payload: WebhookPayload): Promise<WebhookResult> {
    const data = JSON.parse(payload.rawBody) as {
      signature?: string;
      orderId?: string;
      amount?: number;
      resultCode?: number;
      transId?: number;
      accessKey?: string;
      partnerCode?: string;
      requestId?: string;
      orderInfo?: string;
      orderType?: string;
      extraData?: string;
      message?: string;
      payType?: string;
      responseTime?: number;
    };

    // Reconstruct signature string từ IPN payload
    const rawHash = [
      `accessKey=${data.accessKey}`,
      `amount=${data.amount}`,
      `extraData=${data.extraData ?? ''}`,
      `message=${data.message}`,
      `orderId=${data.orderId}`,
      `orderInfo=${data.orderInfo}`,
      `orderType=${data.orderType}`,
      `partnerCode=${data.partnerCode}`,
      `payType=${data.payType}`,
      `requestId=${data.requestId}`,
      `responseTime=${data.responseTime}`,
      `resultCode=${data.resultCode}`,
      `transId=${data.transId}`,
    ].join('&');

    const expectedSig = crypto
      .createHmac('sha256', this.config.secretKey)
      .update(rawHash)
      .digest('hex');

    if (expectedSig !== data.signature) {
      return { valid: false };
    }

    return {
      valid: true,
      orderId: data.orderId,
      status: data.resultCode === 0 ? 'success' : 'failed',
      amount: data.amount,
      transactionId: data.transId ? String(data.transId) : undefined,
    };
  }
}

// ── 3B. VNPay Adapter ─────────────────────────────────────────

type VNPayConfig = NonNullable<ProviderConfig['vnpay']>;

export class VNPayAdapter implements PaymentProviderAdapter {
  readonly name: ProviderName = 'vnpay';

  private readonly paymentUrl: string;
  private readonly queryUrl: string;

  constructor(private config: VNPayConfig) {
    const isSandbox = config.env === 'sandbox';
    this.paymentUrl = isSandbox
      ? 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
      : 'https://pay.vnpay.vn/vpcpay/vpcpay.op';
    this.queryUrl = isSandbox
      ? 'https://sandbox.vnpayment.vn/merchant_webapi/merchant.html'
      : 'https://vnpay.vn/merchant_webapi/merchant.html';
  }

  private buildSecureHash(params: Record<string, string>): string {
    // Sort theo key, join thành query string, HMAC-SHA512
    const sorted = Object.keys(params)
      .filter((k) => k.startsWith('vnp_') && params[k])
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join('&');

    return crypto
      .createHmac('sha512', this.config.hashSecret)
      .update(sorted)
      .digest('hex');
  }

  private formatDate(date: Date): string {
    // VNPay format: yyyyMMddHHmmss
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      date.getFullYear() +
      pad(date.getMonth() + 1) +
      pad(date.getDate()) +
      pad(date.getHours()) +
      pad(date.getMinutes()) +
      pad(date.getSeconds())
    );
  }

  async createPayment(req: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    const now = new Date();
    const expire = new Date(now.getTime() + 15 * 60 * 1000); // 15 phút

    const params: Record<string, string> = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: this.config.tmnCode,
      vnp_Locale: 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: req.orderId,
      vnp_OrderInfo: req.orderInfo ?? `Thanh toan ${req.orderId}`,
      vnp_OrderType: 'other',
      vnp_Amount: String(req.amount * 100), // VNPay nhân 100
      vnp_ReturnUrl: req.returnUrl,
      vnp_IpAddr: '127.0.0.1',
      vnp_CreateDate: this.formatDate(now),
      vnp_ExpireDate: this.formatDate(expire),
    };

    const secureHash = this.buildSecureHash(params);
    const urlParams = new URLSearchParams({
      ...params,
      vnp_SecureHash: secureHash,
    });

    return {
      provider: 'vnpay',
      orderId: req.orderId,
      paymentUrl: `${this.paymentUrl}?${urlParams.toString()}`,
      rawResponse: params,
    };
  }

  async getPaymentStatus(orderId: string): Promise<PaymentStatusResponse> {
    const now = new Date();
    const params: Record<string, string> = {
      vnp_Version: '2.1.0',
      vnp_Command: 'querydr',
      vnp_TmnCode: this.config.tmnCode,
      vnp_TxnRef: orderId,
      vnp_OrderInfo: `Query ${orderId}`,
      vnp_TransDate: this.formatDate(now),
      vnp_CreateDate: this.formatDate(now),
      vnp_IpAddr: '127.0.0.1',
    };

    const secureHash = this.buildSecureHash(params);
    const body = new URLSearchParams({
      ...params,
      vnp_SecureHash: secureHash,
    });

    const response = await fetch(this.queryUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    const data = await response.json() as {
      vnp_ResponseCode?: string;
      vnp_Amount?: string;
      vnp_TransactionNo?: string;
      vnp_PayDate?: string;
    };

    return {
      provider: 'vnpay',
      orderId,
      transactionId: data.vnp_TransactionNo,
      status: data.vnp_ResponseCode === '00' ? 'success' : 'failed',
      amount: data.vnp_Amount ? parseInt(data.vnp_Amount, 10) / 100 : 0,
      rawResponse: data,
    };
  }

  async verifyWebhook(payload: WebhookPayload): Promise<WebhookResult> {
    const params = Object.fromEntries(
      new URLSearchParams(payload.rawBody).entries()
    );

    const secureHash = params['vnp_SecureHash'];
    delete params['vnp_SecureHash'];
    delete params['vnp_SecureHashType'];

    const expectedHash = this.buildSecureHash(params);

    if (expectedHash !== secureHash) {
      return { valid: false };
    }

    return {
      valid: true,
      orderId: params['vnp_TxnRef'],
      status: params['vnp_ResponseCode'] === '00' ? 'success' : 'failed',
      amount: params['vnp_Amount']
        ? parseInt(params['vnp_Amount'], 10) / 100
        : 0,
      transactionId: params['vnp_TransactionNo'],
    };
  }
}

// ── 3C. BIDV Adapter (OAuth2) ─────────────────────────────────

type BIDVConfig = NonNullable<ProviderConfig['bidv']>;

export class BIDVAdapter implements PaymentProviderAdapter {
  readonly name: ProviderName = 'bidv';
  private accessToken?: string;
  private tokenExpiry?: number;

  private readonly baseUrl: string;

  constructor(private config: BIDVConfig) {
    this.baseUrl =
      config.env === 'sandbox'
        ? 'https://sandbox.openapi.bidv.com.vn'
        : 'https://openapi.bidv.com.vn';
  }

  /** OAuth2 client_credentials token */
  private async getToken(): Promise<string> {
    if (this.accessToken && Date.now() < (this.tokenExpiry ?? 0)) {
      return this.accessToken;
    }

    const response = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        scope: 'payment',
      }),
    });

    const data = await response.json() as {
      access_token: string;
      expires_in: number;
    };

    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
    return this.accessToken;
  }

  async createPayment(req: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    const token = await this.getToken();

    // BIDV QR Payment API
    const body = {
      merchantCode: this.config.clientId,
      orderId: req.orderId,
      amount: req.amount,
      description: req.orderInfo ?? `Payment ${req.orderId}`,
      callbackUrl: req.ipnUrl,
      returnUrl: req.returnUrl,
    };

    const response = await fetch(`${this.baseUrl}/api/qr/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json() as {
      code?: string;
      qrCode?: string;
      paymentUrl?: string;
    };

    if (data.code !== '00') {
      throw new Error(`BIDV error: code=${data.code}`);
    }

    return {
      provider: 'bidv',
      orderId: req.orderId,
      paymentUrl: data.paymentUrl,
      qrCode: data.qrCode,
      rawResponse: data,
    };
  }

  async getPaymentStatus(orderId: string): Promise<PaymentStatusResponse> {
    const token = await this.getToken();

    const response = await fetch(
      `${this.baseUrl}/api/payment/query?orderId=${orderId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await response.json() as {
      code?: string;
      amount?: number;
      transactionId?: string;
    };

    return {
      provider: 'bidv',
      orderId,
      transactionId: data.transactionId,
      status: data.code === '00' ? 'success' : 'failed',
      amount: data.amount ?? 0,
      rawResponse: data,
    };
  }

  async verifyWebhook(payload: WebhookPayload): Promise<WebhookResult> {
    // BIDV dùng HMAC hoặc signature header — cần check docs cụ thể
    // Placeholder: verify bằng header X-BIDV-Signature
    const signature = payload.headers['x-bidv-signature'];
    if (!signature) return { valid: false };

    const data = JSON.parse(payload.rawBody) as {
      orderId?: string;
      amount?: number;
      status?: string;
      transactionId?: string;
    };

    return {
      valid: true, // TODO: verify actual signature
      orderId: data.orderId,
      status: data.status === 'SUCCESS' ? 'success' : 'failed',
      amount: data.amount,
      transactionId: data.transactionId,
    };
  }
}

// ─────────────────────────────────────────────────────────────
// PHẦN 4 — GATEWAY ROUTER
// ─────────────────────────────────────────────────────────────

export class PaymentGateway {
  private adapters = new Map<ProviderName, PaymentProviderAdapter>();

  constructor(config: ProviderConfig) {
    if (config.momo) this.register(new MomoAdapter(config.momo));
    if (config.vnpay) this.register(new VNPayAdapter(config.vnpay));
    if (config.bidv) this.register(new BIDVAdapter(config.bidv));
    // Thêm adapter khác ở đây
  }

  register(adapter: PaymentProviderAdapter) {
    this.adapters.set(adapter.name, adapter);
  }

  private getAdapter(provider: ProviderName): PaymentProviderAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Provider "${provider}" chưa được cấu hình.`);
    }
    return adapter;
  }

  async createPayment(req: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    const adapter = this.getAdapter(req.provider);
    return adapter.createPayment(req);
  }

  async getStatus(
    provider: ProviderName,
    orderId: string
  ): Promise<PaymentStatusResponse> {
    return this.getAdapter(provider).getPaymentStatus(orderId);
  }

  async handleWebhook(payload: WebhookPayload): Promise<WebhookResult> {
    return this.getAdapter(payload.provider).verifyWebhook(payload);
  }
}

// ─────────────────────────────────────────────────────────────
// PHẦN 5 — WEBHOOK HANDLER (Express example)
// ─────────────────────────────────────────────────────────────

/**
 * Dùng với Express:
 *
 * import express from 'express';
 * const app = express();
 *
 * // Quan trọng: dùng raw body cho webhook verify
 * app.use('/webhook/:provider', express.raw({ type: '*\/*' }));
 * app.post('/webhook/:provider', createWebhookHandler(gateway));
 */
export function createWebhookHandler(gateway: PaymentGateway) {
  return async (req: {
    params: { provider: string };
    body: Buffer | string;
    headers: Record<string, string>;
  }) => {
    const provider = req.params.provider as ProviderName;

    const result = await gateway.handleWebhook({
      provider,
      rawBody: Buffer.isBuffer(req.body)
        ? req.body.toString('utf8')
        : req.body,
      headers: req.headers,
    });

    if (!result.valid) {
      return { status: 400, body: { message: 'Invalid signature' } };
    }

    // TODO: Update order status trong DB
    console.log(
      `[Webhook] ${provider} | orderId=${result.orderId} | status=${result.status}`
    );

    // MoMo cần response { status: 0 } để confirm nhận webhook
    if (provider === 'momo') {
      return {
        status: 200,
        body: { status: 0, message: 'Success' },
      };
    }

    return { status: 200, body: { message: 'OK' } };
  };
}

// ─────────────────────────────────────────────────────────────
// PHẦN 6 — INTEGRATION SPEC TEMPLATE (copy để dùng cho provider mới)
// ─────────────────────────────────────────────────────────────

/**
 * ┌──────────────────────────────────────────────────────────────┐
 * │ PROVIDER: [TÊN PROVIDER]                                     │
 * ├──────────────────────────────────────────────────────────────┤
 * │ Docs      : [URL docs]                                       │
 * │ Sandbox   : [URL sandbox]                                    │
 * │ Auth      : [API Key / HMAC-SHA256 / OAuth2 / JWT]           │
 * │ Flow      :                                                  │
 * │   1. [Bước 1]                                                │
 * │   2. [Bước 2]                                                │
 * │   3. [Bước 3 — callback/webhook]                            │
 * │ Creds     : [Danh sách credentials cần]                      │
 * │ Endpoint  :                                                  │
 * │   Sandbox : [URL]                                            │
 * │   Prod    : [URL]                                            │
 * │ Key fields: [field1, field2, ...]                            │
 * │ Response  : [field thành công = giá trị nào]                 │
 * │ Webhook   : [Cách verify signature]                          │
 * │ Rate limit: [X req/phút hoặc không rõ]                       │
 * │ Note      : [Lưu ý đặc biệt]                                │
 * └──────────────────────────────────────────────────────────────┘
 */

// ─────────────────────────────────────────────────────────────
// USAGE EXAMPLE
// ─────────────────────────────────────────────────────────────

/**
 * const gateway = new PaymentGateway({
 *   momo: {
 *     partnerCode: process.env.MOMO_PARTNER_CODE!,
 *     accessKey: process.env.MOMO_ACCESS_KEY!,
 *     secretKey: process.env.MOMO_SECRET_KEY!,
 *     env: 'sandbox',
 *   },
 *   vnpay: {
 *     tmnCode: process.env.VNPAY_TMN_CODE!,
 *     hashSecret: process.env.VNPAY_HASH_SECRET!,
 *     env: 'sandbox',
 *   },
 *   bidv: {
 *     clientId: process.env.BIDV_CLIENT_ID!,
 *     clientSecret: process.env.BIDV_CLIENT_SECRET!,
 *     env: 'sandbox',
 *   },
 * });
 *
 * // Tạo payment MoMo
 * const result = await gateway.createPayment({
 *   provider: 'momo',
 *   orderId: 'ORDER_001',
 *   amount: 50000,
 *   orderInfo: 'Thanh toán đơn hàng #001',
 *   returnUrl: 'https://yoursite.com/payment/return',
 *   ipnUrl: 'https://yoursite.com/webhook/momo',
 * });
 *
 * // Redirect user
 * console.log(result.paymentUrl);
 */
