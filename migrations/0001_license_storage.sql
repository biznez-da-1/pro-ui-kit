CREATE TABLE IF NOT EXISTS license_orders (
  provider_order_id TEXT PRIMARY KEY NOT NULL,
  provider_customer_id TEXT,
  customer_email TEXT,
  product_id TEXT NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'refunded', 'disputed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider_order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  license_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  revoked_at TEXT,
  FOREIGN KEY (provider_order_id) REFERENCES license_orders(provider_order_id) ON DELETE RESTRICT,
  UNIQUE (provider_order_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_license_orders_email ON license_orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_licenses_order_product ON licenses(provider_order_id, product_id);
