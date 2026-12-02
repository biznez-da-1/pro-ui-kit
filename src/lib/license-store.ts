import type { PaidOrder } from "./license";

export type LicenseOrderStatus = PaidOrder["paymentStatus"];
export type StoredLicenseStatus = "active" | "revoked";

export interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
  meta?: { changes?: number };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run<T = unknown>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

export interface StoredLicense {
  provider_order_id: string;
  product_id: string;
  license_key: string;
  status: StoredLicenseStatus;
  created_at: string;
  revoked_at: string | null;
}

export interface PaidOrderRecord {
  orderId: string;
  productId: string;
  paymentStatus: LicenseOrderStatus;
  customerId?: string | null;
  customerEmail?: string | null;
}

/**
 * Persist a trusted provider order and its already-signed license.
 * Call only after the payment provider webhook has been authenticated and
 * the provider API/event confirms the order is paid. The UNIQUE constraint
 * makes retries idempotent; the stored key is returned on duplicate events.
 */
export async function persistPaidLicense(
  db: D1Database,
  order: PaidOrderRecord,
  licenseKey: string,
): Promise<StoredLicense> {
  if (order.paymentStatus !== "paid") {
    throw new Error("Only paid orders can receive a stored license.");
  }
  if (!order.orderId.trim() || !order.productId.trim() || !licenseKey.trim()) {
    throw new Error("Order ID, product ID, and license key are required.");
  }

  await db.batch([
    db.prepare(`
      INSERT INTO license_orders (
        provider_order_id, provider_customer_id, customer_email,
        product_id, payment_status
      ) VALUES (?, ?, ?, ?, 'paid')
      ON CONFLICT(provider_order_id) DO UPDATE SET
        provider_customer_id = excluded.provider_customer_id,
        customer_email = excluded.customer_email,
        product_id = excluded.product_id,
        payment_status = 'paid',
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    `).bind(
      order.orderId,
      order.customerId ?? null,
      order.customerEmail ?? null,
      order.productId,
    ),
    db.prepare(`
      INSERT INTO licenses (provider_order_id, product_id, license_key)
      VALUES (?, ?, ?)
      ON CONFLICT(provider_order_id, product_id) DO NOTHING
    `).bind(order.orderId, order.productId, licenseKey),
  ]);

  const stored = await db.prepare(`
    SELECT provider_order_id, product_id, license_key, status, created_at, revoked_at
    FROM licenses
    WHERE provider_order_id = ? AND product_id = ?
  `).bind(order.orderId, order.productId).first<StoredLicense>();

  if (!stored) throw new Error("License persistence failed; no stored license was returned.");
  return stored;
}

/** Apply a trusted provider status update; refunds and disputes revoke the license. */
export async function updateOrderPaymentStatus(
  db: D1Database,
  orderId: string,
  status: LicenseOrderStatus,
): Promise<void> {
  if (!orderId.trim()) throw new Error("Order ID is required.");

  await db.batch([
    db.prepare(`
      UPDATE license_orders
      SET payment_status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE provider_order_id = ?
    `).bind(status, orderId),
    db.prepare(`
      UPDATE licenses
      SET status = CASE WHEN ? IN ('refunded', 'disputed') THEN 'revoked' ELSE status END,
          revoked_at = CASE
            WHEN ? IN ('refunded', 'disputed') THEN strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            ELSE revoked_at
          END
      WHERE provider_order_id = ?
    `).bind(status, status, orderId),
  ]);
}

/** Internal lookup only. Do not expose by order ID without customer authentication. */
export async function findStoredLicense(
  db: D1Database,
  orderId: string,
  productId: string,
): Promise<StoredLicense | null> {
  return db.prepare(`
    SELECT provider_order_id, product_id, license_key, status, created_at, revoked_at
    FROM licenses
    WHERE provider_order_id = ? AND product_id = ?
  `).bind(orderId, productId).first<StoredLicense>();
}
