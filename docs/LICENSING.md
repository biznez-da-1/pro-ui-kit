# Pro UI Kit license generation

The server-side helper in `src/lib/license.ts` creates and verifies signed Pro UI Kit license keys using the Web Crypto API (HMAC-SHA-256). It is compatible with Cloudflare Workers runtimes and does not require Node.js crypto APIs.

## Key behavior

- A key is issued only when the caller supplies an order whose payment status is exactly `paid`.
- Each key contains a signed version, provider order ID, and product ID.
- The signature prevents customers from editing order or product claims.
- Reprocessing the same order/product with the same signing secret produces the same key. This makes key generation stable across webhook retries.
- Verification returns the signed claims or `null` for an invalid key.

## Secret configuration

Create a high-entropy secret of at least 32 bytes and configure it as the Cloudflare Worker secret named `LICENSE_SIGNING_SECRET`. Do not put the secret in source control, frontend code, build-time public variables, or chat messages.

Example generation command (run locally):

```bash
openssl rand -base64 48
```

Use the generated value as a Worker secret through the Cloudflare dashboard or Wrangler secret management. Never commit the value.

## Example

```ts
import { issueLicense, verifyLicense } from "@/lib/license";

const license = await issueLicense(
  {
    orderId: verifiedPolarOrder.id,
    productId: "pro-ui-kit",
    paymentStatus: "paid",
  },
  env.LICENSE_SIGNING_SECRET,
);

const claims = await verifyLicense(license, env.LICENSE_SIGNING_SECRET);
```

The caller must independently verify the payment provider's webhook signature before treating an order as paid. Never accept a client-submitted `paymentStatus` as proof of payment.

## Important current limitations

This is the license-key cryptography layer, not the complete paid-order system. The repository does not yet have a verified durable order/license database, Polar webhook endpoint, revocation state, or authenticated customer license lookup. Until those pieces are implemented, this helper must not be exposed as a public endpoint or used to fulfill real purchases. A valid signature proves that this app generated the claims; it does not prove that an order has not later been refunded or disputed. Those checks require durable order state.

## Tests

Run with Node.js 24:

```bash
node --experimental-strip-types --test tests/license.test.ts
```
