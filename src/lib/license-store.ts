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

const ORDER_STATUSES: readonly LicenseOrderStatus[] = [
  "pending",
  "paid",
  "refunded",
  "disputed",
];

/**
 * Persist a trusted provider order and its already-signed license.
 * Call only after authenticating the provider webhook and confirming payment.
 * Terminal refunded/disputed states cannot be overwritten by delayed paid events.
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

  const results = await db.batch([
    db.prepare(`
      INSERT INTO license_orders (
        provider_order_id, provider_customer_id, customer_email,
        product_id, payment_status
      ) VALUES (?, ?, ?, ?, 'paid')
      ON CONFLICT(provider_order_id) DO UPDATE SET
        provider_customer_id = COALESCE(excluded.provider_customer_id, license_orders.provider_customer_id),
        customer_email = COALESCE(excluded.customer_email, license_orders.customer_email),
        payment_status = CASE
          WHEN license_orders.payment_status IN ('refunded', 'disputed')
            THEN license_orders.payment_status
          ELSE 'paid'
        END,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE license_orders.product_id = excluded.product_id
    `).bind(
      order.orderId,
      order.customerId ?? null,
      order.customerEmail ?? null,
      order.productId,
    ),
    db.prepare(`
      INSERT INTO licenses (provider_order_id, product_id, license_key)
      SELECT ?, ?, ?
      WHERE EXISTS (
        SELECT 1 FROM license_orders
        WHERE provider_order_id = ? AND product_id = ? AND payment_status = 'paid'
      )
      ON CONFLICT(provider_order_id, product_id) DO NOTHING
    `).bind(
      order.orderId,
      order.productId,
      licenseKey,
      order.orderId,
      order.productId,
    ),
  ]);

  if (results.some((result) => !result.success)) {
    throw new Error("D1 failed to persist the order and license.");
  }

  const stored = await db.prepare(`
    SELECT provider_order_id, product_id, license_key, status, created_at, revoked_at
    FROM licenses
    WHERE provider_order_id = ? AND product_id = ?
  `).bind(order.orderId, order.productId).first<StoredLicense>();

  if (!stored) {
    throw new Error("No license was stored. The order may be refunded, disputed, or inconsistent.");
  }
  return stored;
}

/**
 * Apply a trusted provider status update. Refunds/disputes are terminal and
 * revoke existing licenses. Delayed pending events cannot downgrade paid orders.
 */
export async function updateOrderPaymentStatus(
  db: D1Database,
  orderId: string,
  status: LicenseOrderStatus,
): Promise<void> {
  if (!orderId.trim()) throw new Error("Order ID is required.");
  if (!ORDER_STATUSES.includes(status)) throw new Error("Invalid payment status.");

  const results = await db.batch([
    db.prepare(`
      UPDATE license_orders
      SET payment_status = CASE
            WHEN payment_status IN ('refunded', 'disputed') THEN payment_status
            WHEN payment_status = 'paid' AND ? = 'pending' THEN payment_status
            ELSE ?
          END,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE provider_order_id = ?
    `).bind(status, status, orderId),
    db.prepare(`
      UPDATE licenses
      SET status = 'revoked',
          revoked_at = COALESCE(revoked_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      WHERE provider_order_id = ? AND ? IN ('refunded', 'disputed')
    `).bind(orderId, status),
  ]);

  if (results.some((result) => !result.success)) {
    throw new Error("D1 failed to update the order payment status.");
  }
}

/** Internal lookup only. Do not expose by order ID without customer authentication. */
export async function findStoredLicense(
  db: D1Database,
  orderId: string,
  productId: string,
): Promise<StoredLicense | null> {
  if (!orderId.trim() || !productId.trim()) return null;
  return db.prepare(`
    SELECT provider_order_id, product_id, license_key, status, created_at, revoked_at
    FROM licenses
    WHERE provider_order_id = ? AND product_id = ?
  `).bind(orderId, productId).first<StoredLicense>();
}
