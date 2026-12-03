import { expect, test } from "bun:test"
import { tangmoShipping } from "../lib/tangmo-price"

test("online payments qualify until midnight following TIBM in Bangkok", () => {
  expect(tangmoShipping(Date.parse("2026-12-13T23:59:59.999+07:00"))).toBe(0)
  expect(tangmoShipping(Date.parse("2026-12-14T00:00:00+07:00"))).toBe(30)
})
