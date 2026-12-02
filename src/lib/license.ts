const LICENSE_PREFIX = "PUK1";
const encoder = new TextEncoder();

export type PaidOrder = {
  orderId: string;
  productId: string;
  paymentStatus: "paid" | "pending" | "refunded" | "disputed";
};

export type LicenseClaims = {
  version: 1;
  orderId: string;
  productId: string;
};

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("Malformed license key.");
  }

  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signingKey(secret: string): Promise<CryptoKey> {
  if (encoder.encode(secret).byteLength < 32) {
    throw new Error("LICENSE_SIGNING_SECRET must contain at least 32 bytes.");
  }

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/**
 * Issues a deterministic, signed license for a confirmed paid order.
 * Reprocessing the same order with the same product and secret returns
 * the same key, making webhook retries safe at the key-generation layer.
 */
export async function issueLicense(
  order: PaidOrder,
  secret: string,
): Promise<string> {
  if (order.paymentStatus !== "paid") {
    throw new Error("A license can only be issued for a paid order.");
  }
  if (!order.orderId.trim() || !order.productId.trim()) {
    throw new Error("orderId and productId are required.");
  }

  const claims: LicenseClaims = {
    version: 1,
    orderId: order.orderId,
    productId: order.productId,
  };
  const payload = toBase64Url(encoder.encode(JSON.stringify(claims)));
  const key = await signingKey(secret);
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(payload)),
  );

  return `${LICENSE_PREFIX}.${payload}.${toBase64Url(signature)}`;
}

/** Validates authenticity and returns the order claims, or null if invalid. */
export async function verifyLicense(
  license: string,
  secret: string,
): Promise<LicenseClaims | null> {
  try {
    const parts = license.split(".");
    if (parts.length !== 3 || parts[0] !== LICENSE_PREFIX) return null;

    const [, payload, encodedSignature] = parts;
    const key = await signingKey(secret);
    const signatureBytes = fromBase64Url(encodedSignature);
    const signatureBuffer = new ArrayBuffer(signatureBytes.byteLength);
    new Uint8Array(signatureBuffer).set(signatureBytes);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBuffer,
      encoder.encode(payload),
    );
    if (!valid) return null;

    const decoded = new TextDecoder().decode(fromBase64Url(payload));
    const claims = JSON.parse(decoded) as Partial<LicenseClaims>;
    if (
      claims.version !== 1 ||
      typeof claims.orderId !== "string" ||
      !claims.orderId.trim() ||
      typeof claims.productId !== "string" ||
      !claims.productId.trim()
    ) {
      return null;
    }

    return {
      version: 1,
      orderId: claims.orderId,
      productId: claims.productId,
    };
  } catch {
    return null;
  }
}
