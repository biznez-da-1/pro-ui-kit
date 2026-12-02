import test from "node:test";
import assert from "node:assert/strict";
import { issueLicense, verifyLicense } from "../src/lib/license.ts";

const secret = "test-only-secret-with-at-least-32-bytes";
const paidOrder = {
  orderId: "polar-order-123",
  productId: "pro-ui-kit",
  paymentStatus: "paid" as const,
};

test("issues a verifiable license for a paid order", async () => {
  const license = await issueLicense(paidOrder, secret);
  const claims = await verifyLicense(license, secret);

  assert.deepEqual(claims, {
    version: 1,
    orderId: paidOrder.orderId,
    productId: paidOrder.productId,
  });
});

test("returns the same license when the same order is retried", async () => {
  const first = await issueLicense(paidOrder, secret);
  const retry = await issueLicense(paidOrder, secret);

  assert.equal(retry, first);
});

test("rejects unpaid orders", async () => {
  await assert.rejects(
    issueLicense({ ...paidOrder, paymentStatus: "pending" }, secret),
    /only be issued for a paid order/,
  );
});

test("rejects a modified license", async () => {
  const license = await issueLicense(paidOrder, secret);
  const tampered = license.slice(0, -1) + (license.endsWith("A") ? "B" : "A");

  assert.equal(await verifyLicense(tampered, secret), null);
});

test("rejects a license signed with another secret", async () => {
  const license = await issueLicense(paidOrder, secret);

  assert.equal(
    await verifyLicense(license, "another-test-secret-with-32-bytes-minimum"),
    null,
  );
});

test("rejects secrets shorter than 32 bytes", async () => {
  await assert.rejects(issueLicense(paidOrder, "too-short"), /at least 32 bytes/);
});
