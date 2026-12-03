export const shippingStarts = Date.parse("2026-12-14T00:00:00+07:00")

export function tangmoShipping(paymentTime: number) {
  return paymentTime < shippingStarts ? 0 : 30
}
