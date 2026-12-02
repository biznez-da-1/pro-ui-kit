# Durable license storage (Cloudflare D1)

This change adds a D1 schema and a small persistence layer for signed Pro UI Kit licenses. It is intentionally separate from checkout and does not create a D1 database, configure a Worker binding, or deploy anything.

## Apply the migration

After a D1 database has been created in the Cloudflare account, configure a `DB` binding in the Worker/Vinext runtime and apply:

```sh
wrangler d1 migrations apply <DATABASE_NAME> --local
wrangler d1 migrations apply <DATABASE_NAME> --remote
```

Do not run the remote migration until the database, binding, and target environment have been reviewed and approved.

## Tables

- `license_orders`: provider order ID, product ID, payment status, and optional customer references.
- `licenses`: one unique license key per provider order/product pair, with active/revoked state.
- Foreign key and unique constraints protect order association and duplicate issuance.

Customer email is optional and should be stored only if required for customer support or authenticated license lookup. Never store payment card data.

## Server-side usage

1. Verify the provider webhook signature using the provider's documented algorithm.
2. Confirm the order status from the authenticated event or provider API.
3. Call `issueLicense` from `src/lib/license.ts` with the verified paid order and the Worker secret.
4. Call `persistPaidLicense` with the D1 binding and signed key.
5. On a trusted refund/dispute event, call `updateOrderPaymentStatus` to revoke the license.
6. Before authorizing downloads or license validation, check the stored license status and order payment status.

Never accept a client-submitted paid status, order ID, or license key as authorization by itself.

## Current limitations

- No Polar webhook route or provider signature verification is included.
- No D1 database/binding has been created or configured.
- No authenticated customer portal or download delivery is included.
- The lookup helper is internal only; do not expose it through a public endpoint without customer authentication and rate limiting.
- This persistence layer must be integrated with the license-generation branch before it can be used end-to-end.

## Local verification

The repository's license crypto tests remain in `npm run test:license`. D1 integration tests require a configured local D1 database and are not claimed as passing by this change.
