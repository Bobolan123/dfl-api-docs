# Integration Spec — Payment Gateway Aggregator
> Stack: Node.js / TypeScript | Updated: 2025

---

## Provider Matrix

| Provider | Auth | Flow | Sandbox | Độ phức tạp | Trạng thái |
|----------|------|------|---------|-------------|-----------|
| MoMo | HMAC-SHA256 | Redirect + IPN | ✅ Có | Trung bình | 🔵 Ưu tiên cao |
| VNPay | HMAC-SHA512 | Redirect + IPN | ✅ Có | Trung bình | 🔵 Ưu tiên cao |
| BIDV Open API | OAuth2 | QR + Transfer | ✅ Có | Cao | 🟠 Cần đăng ký partner |
| SePay | API Key | Webhook | ✅ Có | Thấp | ⚪ Webhook-based |
| Casso | API Key | Polling/Webhook | ✅ Có | Thấp | ⚪ Webhook-based |
| VietQR.io | API Key | Generate QR | ✅ Có | Thấp | ⚪ Chỉ tạo QR |
| Circle (USDC) | Bearer | Payment Intent | ✅ Có | Cao | 🟡 Crypto, cần KYB |
| Sumsub | HMAC-SHA256 | WebSDK + Webhook | ✅ Có | Cao | 🟡 KYC, không phải payment |

---

## MoMo

**Docs:** https://developers.momo.vn/v3/  
**Sandbox URL:** https://test-payment.momo.vn  
**Production URL:** https://payment.momo.vn

### Auth
- Loại: HMAC-SHA256
- Cần: `partnerCode`, `accessKey`, `secretKey`
- Signature string (sort theo thứ tự cố định, KHÔNG sort theo key):
  ```
  accessKey=...&amount=...&extraData=...&ipnUrl=...&orderId=...&orderInfo=...&partnerCode=...&redirectUrl=...&requestId=...&requestType=...
  ```
- Hash: `HMAC-SHA256(rawHash, secretKey)` → hex

### Create Payment
- **Endpoint:** `POST /v2/gateway/api/create`
- **Request:**
  ```json
  {
    "partnerCode": "MOMO_PARTNER",
    "requestType": "captureWallet",
    "ipnUrl": "https://yoursite.com/webhook/momo",
    "redirectUrl": "https://yoursite.com/payment/return",
    "orderId": "ORDER_001",
    "amount": 50000,
    "orderInfo": "Thanh toán đơn #001",
    "requestId": "REQUEST_001",
    "extraData": "",
    "signature": "...",
    "lang": "vi"
  }
  ```
- **Response thành công:** `resultCode = 0`
- **Response fields:** `payUrl`, `deeplink`, `qrCodeUrl`

### Check Status
- **Endpoint:** `POST /v2/gateway/api/query`
- Signature: `accessKey=...&orderId=...&partnerCode=...&requestId=...`

### Webhook (IPN)
- MoMo POST đến `ipnUrl`
- Verify signature từ payload
- Response về MoMo: `{ "status": 0, "message": "Success" }`

### Test Credentials
- Đăng ký tại: https://developers.momo.vn/v3/
- Test app: https://test-payment.momo.vn/download/

### Lưu ý
- `amount` là VND, không nhân 100
- `orderId` phải unique mỗi request
- Expire order mặc định: 10 phút
- Production cần request thêm quyền `qrCodeUrl`, `deeplink`

---

## VNPay

**Docs:** https://sandbox.vnpayment.vn/apis/  
**Sandbox URL:** https://sandbox.vnpayment.vn/paymentv2/vpcpay.html  
**Production URL:** https://pay.vnpay.vn/vpcpay/vpcpay.op

### Auth
- Loại: HMAC-SHA512
- Cần: `vnp_TmnCode`, `vnp_HashSecret`
- Signature: sort tất cả `vnp_*` params theo key, join `key=value&key=value`, HMAC-SHA512

### Create Payment
- **Phương pháp:** Build redirect URL (không POST)
- **Key params:**
  ```
  vnp_Version = 2.1.0
  vnp_Command = pay
  vnp_TmnCode = [TmnCode]
  vnp_Amount = [amount × 100]   ← QUAN TRỌNG
  vnp_TxnRef = [orderId]
  vnp_OrderInfo = [mô tả]
  vnp_OrderType = other
  vnp_ReturnUrl = [returnUrl]
  vnp_CreateDate = yyyyMMddHHmmss
  vnp_ExpireDate = yyyyMMddHHmmss
  vnp_Locale = vn
  vnp_CurrCode = VND
  vnp_IpAddr = [client IP]
  vnp_SecureHash = [signature]
  ```
- **Flow:** Append `vnp_SecureHash` vào URL, redirect user

### Check Status
- **Endpoint:** POST `merchant_webapi/merchant.html`
- Params: `vnp_Command=querydr`

### Webhook (IPN)
- VNPay POST đến `vnp_IpnUrl`
- Verify `vnp_SecureHash` từ query params
- Response về VNPay: `{ "RspCode": "00", "Message": "Confirm Success" }`

### Test
- Đăng ký: https://sandbox.vnpayment.vn/apis/
- Thẻ test: Xem trong sandbox portal sau khi đăng ký

### Lưu ý
- **Amount × 100**: 50,000 VND → `vnp_Amount = 5000000`
- Phải pass testing trước khi lấy production keys
- Website cần accessible từ internet cho IPN

---

## BIDV Open API

**Docs:** https://openapi.bidv.com.vn/devportal/  
**Sandbox URL:** https://sandbox.openapi.bidv.com.vn  
**Production URL:** https://openapi.bidv.com.vn  
**Contact:** 1900 9247

### Auth
- Loại: OAuth2 (client_credentials)
- Cần: `client_id`, `client_secret`
- Token URL: `POST /oauth/token`
  ```
  grant_type=client_credentials
  client_id=...
  client_secret=...
  scope=payment
  ```
- Dùng: `Authorization: Bearer {access_token}`

### API Products
| Nhóm | Số API | Dùng cho |
|------|--------|---------|
| BIDV QRCode | 2 | Tạo QR payment cho merchant |
| Payment Gateway | N | Cổng thanh toán, thu hộ |
| Domestic Transfer | 11 | Chuyển khoản trong/ngoài BIDV |
| Collection | N | Thu hộ qua virtual account |
| Info APIs | N | Tỉ giá, lãi suất, ATM, chi nhánh |

### Webhook
- BIDV POST về `callbackUrl` khi có giao dịch
- Verify signature từ header `X-BIDV-Signature`

### Đăng ký
1. Đăng ký tại https://openapi.bidv.com.vn/devportal/
2. Chọn API packages cần dùng
3. BIDV review và cấp sandbox credentials
4. Test, sau đó request production access
5. IP whitelist bắt buộc cho production

### Lưu ý
- Cần ký hợp đồng partner
- Sandbox có thể test qua portal ("Try it" feature hoặc Postman)
- Disbursement cần IP whitelist

---

## SePay

**Docs:** https://sepay.vn/tai-lieu-api.html

### Auth
- Header: `Authorization: ApiKey {apiKey}`

### Flow
1. Tạo virtual account (VA) cho merchant
2. Khách chuyển khoản vào VA với nội dung chứa `orderId`
3. SePay detect → POST webhook về hệ thống

### Webhook Payload
```json
{
  "gateway": "BIDV",
  "transactionDate": "2024-01-01 10:00:00",
  "accountNumber": "...",
  "code": "ORDER_001",
  "content": "CK ORDER_001",
  "transferType": "in",
  "transferAmount": 50000,
  "accumulated": 50000,
  "referenceCode": "FT2400000001",
  "description": "..."
}
```

### Lưu ý
- Không có redirect flow — pure webhook
- Cần parse `content` để lấy `orderId`
- Verify bằng `apiKey` trong header

---

## Casso

**Docs:** https://docs.casso.vn/

### Auth
- Header: `Authorization: apikey {apiKey}`

### Methods
- **Polling:** `GET /v2/transactions?page=1&pageSize=20`
- **Webhook:** Config trong dashboard

### Webhook Payload
```json
{
  "error": 0,
  "data": [
    {
      "id": 123,
      "tid": "FT24...",
      "description": "CK ORDER_001",
      "amount": 50000,
      "cusumAmount": 50000,
      "when": "2024-01-01 10:00:00",
      "bank_sub_acc_id": "...",
      "corresponsiveAccount": "...",
      "corresponsiveName": "NGUYEN VAN A",
      "bankName": "BIDV"
    }
  ]
}
```

---

## VietQR.io

**Docs:** https://api.vietqr.io/  
**Base URL:** https://api.vietqr.io/v2

### Auth
- Headers: `x-client-id: {clientId}`, `x-api-key: {apiKey}`

### Generate QR
- **Endpoint:** `POST /v2/generate`
- **Request:**
  ```json
  {
    "accountNo": "1234567890",
    "accountName": "CONG TY ABC",
    "acqId": 970418,
    "amount": 50000,
    "addInfo": "ORDER_001",
    "format": "text",
    "template": "compact"
  }
  ```
- **Response:** `qrCode` (base64 image)

### Lưu ý
- Chỉ generate QR image, không track payment
- Kết hợp với Casso/SePay để track giao dịch
- `acqId` = BIN ngân hàng (BIDV = 970418, Vietcombank = 970436, v.v.)

---

## Circle (USDC)

**Docs:** https://developers.circle.com/  
**Sandbox URL:** https://api-sandbox.circle.com  
**Production URL:** https://api.circle.com

### Auth
- Header: `Authorization: Bearer {apiKey}`

### Flow
1. `POST /v1/payments/intent` → tạo payment intent
2. Customer transfer USDC đến wallet address
3. Circle webhook khi confirm

### Lưu ý
- Cần KYB cho doanh nghiệp
- Regulatory requirements phức tạp
- Chỉ dùng nếu thực sự cần USDC

---

## Sumsub (KYC)

**Docs:** https://developers.sumsub.com/  
**Base URL:** https://api.sumsub.com

### Auth
- HMAC-SHA256 per request:
  ```
  X-App-Token: {appToken}
  X-App-Access-Sig: HMAC-SHA256(timestamp + method + url + body, secretKey)
  X-App-Access-Ts: {timestamp}
  ```

### Flow
1. `POST /resources/applicants` → tạo applicant
2. `POST /resources/accessTokens` → lấy SDK token
3. Embed WebSDK với token → user upload ID
4. Sumsub webhook khi verify xong

### Webhook Events
- `applicantReviewed` → kết quả KYC (GREEN/RED)
- `applicantPending`
- `applicantPersonalDataChanged`

### Lưu ý
- Đây là KYC provider, không phải payment gateway
- Dùng trước Circle nếu cần comply với regulations

---

## Environment Variables Template

```env
# MoMo
MOMO_PARTNER_CODE=
MOMO_ACCESS_KEY=
MOMO_SECRET_KEY=
MOMO_ENV=sandbox

# VNPay
VNPAY_TMN_CODE=
VNPAY_HASH_SECRET=
VNPAY_ENV=sandbox

# BIDV
BIDV_CLIENT_ID=
BIDV_CLIENT_SECRET=
BIDV_ENV=sandbox

# SePay
SEPAY_API_KEY=

# Casso
CASSO_API_KEY=

# VietQR
VIETQR_CLIENT_ID=
VIETQR_API_KEY=

# Circle
CIRCLE_API_KEY=
CIRCLE_ENV=sandbox

# Sumsub
SUMSUB_APP_TOKEN=
SUMSUB_SECRET_KEY=

# App
BASE_URL=https://yoursite.com
WEBHOOK_SECRET=
```

---

## Integration Checklist (mỗi provider)

- [ ] Đọc docs, xác định flow (redirect / webhook / polling)
- [ ] Đăng ký sandbox account
- [ ] Lấy sandbox credentials
- [ ] Test create payment
- [ ] Test webhook với ngrok hoặc webhook.site
- [ ] Test query status
- [ ] Test refund (nếu có)
- [ ] Test error cases (sai signature, hết hạn, số tiền sai)
- [ ] Viết unit tests cho signature verification
- [ ] Đăng ký production account
- [ ] IP whitelist (nếu cần)
- [ ] Go live

---

## Thứ tự implementation khuyến nghị

1. **VietQR.io** — Dễ nhất, không cần auth phức tạp
2. **SePay / Casso** — Pure webhook, ít code nhất  
3. **MoMo** — Docs tốt, sandbox đầy đủ
4. **VNPay** — Docs tốt, cần pass testing
5. **BIDV** — Cần đăng ký partner, phức tạp hơn
6. **Sumsub** — Khi cần KYC
7. **Circle** — Khi cần USDC payment
